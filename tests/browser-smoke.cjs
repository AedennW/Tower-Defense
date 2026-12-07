const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const artifactDir = path.join(root, 'browser-artifacts');
fs.mkdirSync(artifactDir, { recursive: true });

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  const requested = pathname === '/' ? '/index.html' : pathname;
  const file = path.resolve(root, '.' + requested);
  if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(file, (error, bytes) => {
    if (error) {
      res.writeHead(404);
      res.end('Not found: ' + requested);
      return;
    }
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(bytes);
  });
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function startMission(page, mode, mapId) {
  await page.evaluate(({ mode, mapId }) => startGame(mode, mapId), { mode, mapId });
  await page.waitForFunction(
    () => {
      const canvas = document.querySelector('#battlefield');
      return canvas && ['drawn', 'recovered'].includes(canvas.dataset.mapRenderStatus);
    },
    null,
    { timeout: 10000 }
  );
  await page.waitForTimeout(90);
  const result = await page.evaluate(() => {
    const cv = document.querySelector('#battlefield');
    const diag = window.TDU_MAP_DIAGNOSTICS;
    if (!cv || !diag) return { exists: !!cv, diag: !!diag };
    const rect = cv.getBoundingClientRect();
    const css = getComputedStyle(cv);
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const colors = new Set();
    let nonTransparent = 0;
    for (let y = 10; y < cv.height; y += Math.max(1, Math.floor(cv.height / 9))) {
      for (let x = 10; x < cv.width; x += Math.max(1, Math.floor(cv.width / 9))) {
        const px = ctx.getImageData(x, y, 1, 1).data;
        if (px[3] > 0) nonTransparent++;
        colors.add(px[0] + ',' + px[1] + ',' + px[2] + ',' + px[3]);
      }
    }
    const center = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
    const blockingOverlay = center?.closest('.modal-backdrop, .overlay-state, #game-overlay');
    return {
      exists: true,
      mapId: diag.lastMapId,
      status: diag.lastStatus,
      canvasWidth: cv.width,
      canvasHeight: cv.height,
      cssWidth: rect.width,
      cssHeight: rect.height,
      visible:
        diag.visible &&
        rect.width > 0 &&
        rect.height > 0 &&
        css.display !== 'none' &&
        css.visibility !== 'hidden' &&
        Number(css.opacity || 1) > 0,
      coveredBy:
        center && center !== cv && !cv.contains(center)
          ? center.id || center.className || center.tagName
          : null,
      blockingOverlay: blockingOverlay
        ? blockingOverlay.id || blockingOverlay.className || blockingOverlay.tagName
        : null,
      backgroundDrawn: diag.backgroundDrawn,
      terrainDrawn: diag.terrainDrawn,
      decorationsDrawn: diag.decorationsDrawn,
      pathDrawn: diag.pathDrawn,
      pathCount: diag.pathCount,
      terrainCount: diag.terrainCount,
      nonTransparentSamples: nonTransparent,
      uniqueSampleColors: colors.size,
      loopFrames: window.TDU_LOOP_DIAGNOSTICS?.frames || 0,
      loopDraws: window.TDU_LOOP_DIAGNOSTICS?.draws || 0,
      loopUpdateErrors: window.TDU_LOOP_DIAGNOSTICS?.updateErrors || 0,
      loopDrawErrors: window.TDU_LOOP_DIAGNOSTICS?.drawErrors || 0,
      loopLastError: window.TDU_LOOP_DIAGNOSTICS?.lastError || null,
    };
  });
  assert(result.exists, 'Canvas is missing for map ' + mapId);
  assert(result.visible, 'Canvas is not visible for map ' + mapId + ': ' + JSON.stringify(result));
  assert(result.cssWidth > 200 && result.cssHeight > 120, 'Canvas is too small for map ' + mapId);
  assert(
    result.backgroundDrawn && result.decorationsDrawn,
    'Ground or environmental decoration was not drawn for ' + mapId
  );
  assert(result.pathDrawn && result.pathCount > 0, 'Enemy route was not drawn for ' + mapId);
  assert(
    result.nonTransparentSamples >= 20 && result.uniqueSampleColors >= 5,
    'Canvas pixels are empty or nearly uniform for ' + mapId + ': ' + JSON.stringify(result)
  );
  assert(
    !result.blockingOverlay,
    'A modal or full-screen overlay is covering the battlefield: ' +
      result.blockingOverlay +
      ' for ' +
      mapId
  );
  // Floating mobile HUD buttons are expected to sit above the map; modal backdrops are not.
  return result;
}

(async () => {
  await new Promise((resolve) => server.listen(4173, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const pageErrors = [];
  const results = [];
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor: 2,
    });
    // Exercise the stored-profile edge case that previously could throw before first paint.
    await context.addInitScript(() =>
      localStorage.setItem('tdu-commander', 'commander-from-an-older-build')
    );
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(error.stack || error.message));
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    await page.locator('[data-action="start"]').click();
    await page.locator('[data-action="adv-launch"]').click();
    await page.waitForSelector('#battlefield', { state: 'visible' });
    await page.waitForTimeout(120);
    assert(
      (await page.locator('#tdu-tutorial').count()) === 0,
      'The tutorial modal must not automatically cover the first battlefield.'
    );
    await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());

    // Camera regression: cover zoom limits, boundaries, cursor anchoring, smooth motion,
    // coordinate conversion, tower placement/selection, and drag-vs-click behavior.
    const cameraResult = await page.evaluate(() => {
      const errors = [];
      const close = (a, b, epsilon = 0.5) => Math.abs(a - b) <= epsilon;
      const cv = document.querySelector('#battlefield');
      if (!cv || typeof VFX === 'undefined')
        return { errors: ['Camera or battlefield canvas missing.'] };
      cv.setPointerCapture = () => {};
      VFX.resetCamera();

      for (const scale of [VFX.zoomLimits.min, 0.86, 1, 1.25, 1.6, VFX.zoomLimits.max]) {
        const state = VFX.clampCamera(scale, 99999, -99999);
        const point = { x: 337, y: 219 };
        const screen = VFX.worldToScreen(point.x, point.y, state);
        const roundTrip = VFX.screenToWorld(screen.x, screen.y, state);
        if (!close(roundTrip.x, point.x) || !close(roundTrip.y, point.y))
          errors.push('World/screen conversion failed at ' + scale);
        const first = VFX.worldToScreen(0, 0, state);
        const last = VFX.worldToScreen(WORLD.width, WORLD.height, state);
        if (
          scale < 1 &&
          (first.x < -0.02 ||
            first.y < -0.02 ||
            last.x > WORLD.width + 0.02 ||
            last.y > WORLD.height + 0.02)
        ) {
          errors.push('Zoom-out boundary failed at ' + scale);
        }
        if (
          scale > 1 &&
          (first.x > 0.02 ||
            first.y > 0.02 ||
            last.x < WORLD.width - 0.02 ||
            last.y < WORLD.height - 0.02)
        ) {
          errors.push('Zoom-in boundary failed at ' + scale);
        }
      }

      VFX.resetCamera();
      const view = VFX.canvasViewport();
      const client = { x: view.left + view.width * 0.72, y: view.top + view.height * 0.34 };
      const screen = VFX.clientToScreen(client.x, client.y);
      const wheelWorld = VFX.screenToWorld(screen.x, screen.y);
      const wheel = (deltaY) => {
        const event = new WheelEvent('wheel', {
          deltaY,
          clientX: client.x,
          clientY: client.y,
          bubbles: true,
          cancelable: true,
        });
        cv.dispatchEvent(event);
        return event.defaultPrevented;
      };
      const firstWheelPrevented = wheel(-120);
      wheel(-120);
      const target = {
        scale: VFX.camera.targetScale,
        x: VFX.camera.targetX,
        y: VFX.camera.targetY,
      };
      const anchored = VFX.worldToScreen(wheelWorld.x, wheelWorld.y, target);
      if (
        !firstWheelPrevented ||
        target.scale <= 1 ||
        !close(anchored.x, screen.x) ||
        !close(anchored.y, screen.y)
      ) {
        errors.push(
          'Repeated wheel zoom did not keep the cursor anchor fixed: ' +
            JSON.stringify({
              firstWheelPrevented,
              target,
              screen,
              wheelWorld,
              anchored,
              view,
              client,
              camera: { scale: VFX.camera.scale, x: VFX.camera.x, y: VFX.camera.y },
            })
        );
      }
      VFX.updateCamera();
      if (!(VFX.camera.scale > 1 && VFX.camera.scale < target.scale))
        errors.push('Zoom interpolation did not move smoothly toward its target.');

      const centerView = VFX.canvasViewport();
      const centerClient = {
        x: centerView.left + centerView.width / 2,
        y: centerView.top + centerView.height / 2,
      };
      let wheelOutPrevented = false;
      for (let i = 0; i < 10; i++) {
        const event = new WheelEvent('wheel', {
          deltaY: 120,
          clientX: centerClient.x,
          clientY: centerClient.y,
          bubbles: true,
          cancelable: true,
        });
        cv.dispatchEvent(event);
        wheelOutPrevented = wheelOutPrevented || event.defaultPrevented;
      }
      const zoomOutScale = VFX.camera.targetScale;
      if (
        !wheelOutPrevented ||
        zoomOutScale > VFX.zoomLimits.min + 0.001 ||
        zoomOutScale < VFX.zoomLimits.min - 0.001
      ) {
        errors.push('Wheel zoom-out did not reach the supported minimum scale: ' + zoomOutScale);
      }
      const zoomOutState = VFX.clampCamera(zoomOutScale, 99999, -99999);
      const zoomOutFirst = VFX.worldToScreen(0, 0, zoomOutState);
      const zoomOutLast = VFX.worldToScreen(WORLD.width, WORLD.height, zoomOutState);
      if (
        zoomOutFirst.x < -0.02 ||
        zoomOutFirst.y < -0.02 ||
        zoomOutLast.x > WORLD.width + 0.02 ||
        zoomOutLast.y > WORLD.height + 0.02
      ) {
        errors.push('Actual wheel zoom-out pushed the battlefield outside the viewport.');
      }
      VFX.resetCamera();

      const saved = {
        towers: game.towers,
        selectedTowerUid: game.selectedTowerUid,
        selectedEnemyUid: game.selectedEnemyUid,
        selectedBuild: game.selectedBuild,
        coins: game.coins,
        unlocked: [...meta.unlocked],
        towersBuilt: meta.stats.towersBuilt,
        creditsSpent: meta.stats.creditsSpent,
        click: onCanvasClick,
      };
      let clicks = 0;
      onCanvasClick = (event) => {
        clicks++;
        saved.click(event);
      };
      game.enemies = [];
      game.towers = [];
      game.selectedTowerUid = null;
      game.selectedEnemyUid = null;
      game.coins = 1000000;
      meta.unlocked = [...new Set([...meta.unlocked, 'scout'])];

      const pointerEvent = (type, id, x, y) =>
        cv.dispatchEvent(
          new PointerEvent(type, {
            pointerId: id,
            pointerType: 'mouse',
            button: 0,
            buttons: type === 'pointerup' ? 0 : 1,
            clientX: x,
            clientY: y,
            bubbles: true,
            cancelable: true,
          })
        );
      for (const scale of [VFX.zoomLimits.min, VFX.zoomLimits.max]) {
        let candidate = null;
        for (let y = 140; y <= 420 && !candidate; y += 10)
          for (let x = 210; x <= 690 && !candidate; x += 10) {
            if (!validPlacement(x, y)) candidate = { x, y };
          }
        if (!candidate) {
          errors.push('Could not find legal tower-placement point.');
          continue;
        }
        const state = VFX.clampCamera(scale, 0, 0);
        Object.assign(VFX.camera, {
          scale: state.scale,
          x: state.x,
          targetScale: state.scale,
          targetX: state.x,
          targetY: state.y,
        });
        VFX.camera.y = state.y;
        const p = VFX.worldToScreen(candidate.x, candidate.y);
        const display = VFX.canvasViewport();
        const clientX = display.left + (p.x / WORLD.width) * display.width;
        const clientY = display.top + (p.y / WORLD.height) * display.height;
        game.towers = [];
        game.selectedBuild = 'scout';
        pointerEvent('pointerdown', 100 + scale, clientX, clientY);
        pointerEvent('pointerup', 100 + scale, clientX, clientY);
        if (
          game.towers.length !== 1 ||
          !close(game.towers[0].x, candidate.x, 1) ||
          !close(game.towers[0].y, candidate.y, 1)
        ) {
          errors.push('Tower placement coordinates failed at zoom ' + scale);
        }
      }

      const tower = {
        uid: 998877,
        type: 'tesla',
        x: 450,
        y: 280,
        level: 1,
        invested: 620,
        upgrades: { damage: 0, speed: 0, special: 0 },
        treeRanks: { path0: 0, path1: 0, path2: 0 },
        targeting: 'First',
        evolved: false,
        cooldown: 0,
        rotation: 0,
      };
      game.towers = [tower];
      game.selectedBuild = null;
      for (const scale of [VFX.zoomLimits.min, 1, VFX.zoomLimits.max]) {
        const state = VFX.clampCamera(scale, 0, 0);
        Object.assign(VFX.camera, {
          scale: state.scale,
          x: state.x,
          y: state.y,
          targetScale: state.scale,
          targetX: state.x,
          targetY: state.y,
        });
        const p = VFX.worldToScreen(tower.x, tower.y),
          display = VFX.canvasViewport();
        const clientX = display.left + (p.x / WORLD.width) * display.width;
        const clientY = display.top + (p.y / WORLD.height) * display.height;
        pointerEvent('pointerdown', 300 + scale, clientX, clientY);
        pointerEvent('pointerup', 300 + scale, clientX, clientY);
        if (game.selectedTowerUid !== tower.uid)
          errors.push('Tower selection failed at zoom ' + scale);
      }

      const display = VFX.canvasViewport(),
        startX = display.left + display.width / 2,
        startY = display.top + display.height / 2;
      Object.assign(VFX.camera, {
        scale: 1.6,
        x: 0,
        y: 0,
        targetScale: 1.6,
        targetX: 0,
        targetY: 0,
      });
      const beforePan = VFX.camera.targetX;
      pointerEvent('pointerdown', 777, startX, startY);
      cv.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 777,
          pointerType: 'mouse',
          button: 0,
          buttons: 1,
          clientX: startX + 35,
          clientY: startY + 4,
          bubbles: true,
          cancelable: true,
        })
      );
      pointerEvent('pointerup', 777, startX + 35, startY + 4);
      if (Math.abs(VFX.camera.targetX - beforePan) < 1)
        errors.push('Desktop map dragging did not pan the camera.');
      if (clicks !== 5)
        errors.push('Dragging caused an unwanted click or a click was missed: ' + clicks);

      game.towers = saved.towers;
      game.selectedTowerUid = saved.selectedTowerUid;
      game.selectedEnemyUid = saved.selectedEnemyUid;
      game.selectedBuild = saved.selectedBuild;
      game.coins = saved.coins;
      meta.unlocked = saved.unlocked;
      meta.stats.towersBuilt = saved.towersBuilt;
      meta.stats.creditsSpent = saved.creditsSpent;
      onCanvasClick = saved.click;
      VFX.resetCamera();
      renderCommandPanel();
      return { errors, clicks, zoomMin: VFX.zoomLimits.min, zoomMax: VFX.zoomLimits.max };
    });
    assert(
      cameraResult.errors.length === 0,
      'Camera regression failed: ' + JSON.stringify(cameraResult)
    );

    // Wave regression: check every campaign mission, every challenge, every official map,
    // named boss waves, and the campaign unlock sequence.
    const systemsResult = await page.evaluate(() => {
      const errors = [];
      const savedGame = game;
      const savedMission = ULT.selectedMission;
      const savedChallenge = ULT.selectedChallenge;
      const savedMode = selectedMode;
      const savedMapId = selectedMapId;
      const savedCampaign = meta.campaignCleared.slice();
      const savedChallengeCleared = meta.challengeCleared.slice();
      const savedMeta = JSON.parse(JSON.stringify(meta));
      const campaignTarget = 20;
      const official = MAPS.filter((map) => !map.custom);
      const missionAudit = [];
      const challengeAudit = [];
      const waveAudit = {};

      if (ULT.missions.length !== 24) {
        errors.push('Expected 24 individual campaign missions, found ' + ULT.missions.length);
      }

      if (ULT.challenges.length !== 10) {
        errors.push('Expected 10 challenge operations, found ' + ULT.challenges.length);
      }

      if (ULT.missions.some((mission) => mission.waves < 20)) {
        errors.push('At least one campaign mission is configured for fewer than 20 waves.');
      }

      if (ULT.challenges.some((challenge) => challenge.waves < 20)) {
        errors.push('At least one challenge is configured for fewer than 20 waves.');
      }

      // Each campaign mission gets its own target and its own 20-wave progression.
      for (const mission of ULT.missions) {
        ULT.selectedMission = mission;
        ULT.selectedChallenge = null;
        selectedMode = 'campaign';
        selectedMapId = mission.mapId;
        startGame('campaign', mission.mapId);

        if (game.targetWaves !== 20) {
          errors.push(mission.id + ' has an incorrect in-game target of ' + game.targetWaves);
        }
        if (game.campaignMission?.id !== mission.id) {
          errors.push(mission.id + ' was not attached to the active game.');
        }
        if (game.waveProgressionKey !== mission.id) {
          errors.push(mission.id + ' does not have an individual progression key.');
        }

        const rows = [];
        const profile = TOWER_IMPROVEMENTS_AUDIT.mapProfile(game.map);

        for (let wave = 1; wave <= 20; wave++) {
          game.waveActive = false;
          startWave();

          const queue = game.spawnQueue;
          const unknown = queue.filter((id) => !ENEMIES[id]);
          if (unknown.length) {
            errors.push(
              mission.id + ' wave ' + wave + ' contains undefined enemies: ' + unknown.join(',')
            );
          }
          if (queue.length === 0) {
            errors.push(mission.id + ' wave ' + wave + ' has no playable enemies.');
          }

          if ([5, 10, 15, 20].includes(wave)) {
            const expected = TOWER_IMPROVEMENTS_AUDIT.getMissionBoss(profile, mission.type, wave);
            const bosses = queue.filter((id) => ENEMIES[id]?.boss);
            if (!queue.includes(expected)) {
              errors.push(mission.id + ' wave ' + wave + ' is missing its named boss ' + expected);
            }
            if (bosses.length !== 1) {
              errors.push(
                mission.id +
                  ' wave ' +
                  wave +
                  ' should contain exactly one boss, found ' +
                  bosses.length
              );
            }
          }

          rows.push(queue.join(','));
        }

        const distinct = new Set(rows).size;
        if (distinct < 18) {
          errors.push(mission.id + ' has only ' + distinct + ' distinct wave compositions.');
        }

        missionAudit.push({
          id: mission.id,
          type: mission.type,
          waves: rows.length,
          distinct,
          target: game.targetWaves,
        });
      }

      // Each challenge must also provide a full progression and its own enemy schedule.
      for (const challenge of ULT.challenges) {
        ULT.selectedMission = null;
        ULT.selectedChallenge = challenge.id;
        selectedMode = 'challenge';
        selectedMapId = 'meadow';
        startGame('challenge', 'meadow');

        if (game.targetWaves !== 20) {
          errors.push(challenge.id + ' has an incorrect in-game target of ' + game.targetWaves);
        }
        if (game.challenge?.id !== challenge.id) {
          errors.push(challenge.id + ' was not attached to the active game.');
        }
        if (game.waveProgressionKey !== challenge.id) {
          errors.push(challenge.id + ' does not have an individual progression key.');
        }

        const rows = [];
        for (let wave = 1; wave <= 20; wave++) {
          game.waveActive = false;
          startWave();

          const queue = game.spawnQueue;
          const unknown = queue.filter((id) => !ENEMIES[id]);
          if (unknown.length) {
            errors.push(
              challenge.id + ' wave ' + wave + ' contains undefined enemies: ' + unknown.join(',')
            );
          }
          if (queue.length === 0) {
            errors.push(challenge.id + ' wave ' + wave + ' has no playable enemies.');
          }
          if ([5, 10, 15, 20].includes(wave) && !queue.some((id) => ENEMIES[id]?.boss)) {
            errors.push(challenge.id + ' wave ' + wave + ' is missing a boss encounter.');
          }

          rows.push(queue.join(','));
        }

        const distinct = new Set(rows).size;
        if (distinct < 18) {
          errors.push(challenge.id + ' has only ' + distinct + ' distinct wave compositions.');
        }

        challengeAudit.push({
          id: challenge.id,
          waves: rows.length,
          distinct,
          target: game.targetWaves,
        });
      }

      // Roguelite is finite too, so it must use the same twenty-wave target.
      ULT.selectedMission = null;
      ULT.selectedChallenge = null;
      startGame('roguelite', 'meadow');
      if (game.targetWaves !== 20) {
        errors.push('Roguelite mode does not have a twenty-wave target.');
      }

      const rogueRows = [];
      for (let wave = 1; wave <= 20; wave++) {
        game.waveActive = false;
        startWave();

        const unknown = game.spawnQueue.filter((id) => !ENEMIES[id]);
        if (unknown.length) {
          errors.push(
            'Roguelite wave ' + wave + ' contains undefined enemies: ' + unknown.join(',')
          );
        }
        if (!game.spawnQueue.length) {
          errors.push('Roguelite wave ' + wave + ' has no enemies.');
        }
        if ([5, 10, 15, 20].includes(wave) && !game.spawnQueue.some((id) => ENEMIES[id]?.boss)) {
          errors.push('Roguelite wave ' + wave + ' is missing a boss encounter.');
        }
        rogueRows.push(game.spawnQueue.join(','));
      }

      const rogueDistinct = new Set(rogueRows).size;
      if (rogueDistinct < 18) {
        errors.push('Roguelite only has ' + rogueDistinct + ' distinct wave compositions.');
      }

      // Test the official maps separately from the campaign mission list.
      ULT.selectedMission = null;
      ULT.selectedChallenge = null;
      for (const map of official) {
        game = createGame('campaign', map.id);
        game.targetWaves = 20;
        const rows = [];

        for (let wave = 1; wave <= 20; wave++) {
          game.waveActive = false;
          startWave();

          const unknown = game.spawnQueue.filter((id) => !ENEMIES[id]);
          if (unknown.length) {
            errors.push(
              map.id + ' wave ' + wave + ' contains undefined enemies: ' + unknown.join(',')
            );
          }
          if (!game.spawnQueue.length) {
            errors.push(map.id + ' wave ' + wave + ' has no enemies');
          }

          if ([5, 10, 15, 20].includes(wave)) {
            const expected =
              TOWER_IMPROVEMENTS_AUDIT.mapBosses[TOWER_IMPROVEMENTS_AUDIT.mapProfile(map)][wave];
            const bosses = game.spawnQueue.filter((id) => ENEMIES[id]?.boss);
            if (!game.spawnQueue.includes(expected)) {
              errors.push(map.id + ' wave ' + wave + ' is missing boss ' + expected);
            }
            if (bosses.length !== 1) {
              errors.push(map.id + ' wave ' + wave + ' should have exactly one boss encounter.');
            }
          }

          rows.push(game.spawnQueue.join(','));
        }

        const distinct = new Set(rows).size;
        if (distinct < 18) {
          errors.push(map.id + ' does not have enough distinct wave compositions.');
        }

        game.wave = 24;
        game.waveActive = false;
        startWave();
        const cycleBoss =
          TOWER_IMPROVEMENTS_AUDIT.mapBosses[TOWER_IMPROVEMENTS_AUDIT.mapProfile(map)][5];
        if (!game.spawnQueue.includes(cycleBoss)) {
          errors.push(map.id + ' endless wave 25 did not cycle to its map boss.');
        }

        waveAudit[map.id] = { waves: rows.length, distinct, cycleWave: 25 };
      }

      // Verify that clearing a mission unlocks the next campaign mission.
      meta.campaignCleared = [];
      if (!ULT.missionUnlocked(ULT.missions[0])) {
        errors.push('The first campaign mission is not unlocked.');
      }
      for (let i = 0; i < ULT.missions.length - 1; i++) {
        meta.campaignCleared.push(ULT.missions[i].id);
        if (!ULT.missionUnlocked(ULT.missions[i + 1])) {
          errors.push(
            'Completing ' + ULT.missions[i].id + ' did not unlock ' + ULT.missions[i + 1].id
          );
        }
      }

      // Verify that the actual final-wave completion path records and unlocks a mission.
      const firstMission = ULT.missions[0];
      meta.campaignCleared = [];
      ULT.selectedMission = firstMission;
      game = createGame('campaign', firstMission.mapId);
      game.campaignMission = firstMission;
      game.targetWaves = 20;
      game.wave = 20;
      game.waveActive = true;
      game.status = 'playing';
      game.spawnQueue = [];
      game.enemies = [];
      game.coins = 500;
      game.energy = 80;
      updateGame(0.016);

      if (game.status !== 'won') {
        errors.push('Clearing the final wave did not show the victory state.');
      }
      if (game.waveActive || game.lastWaveReward !== 168 || game.coins < 668) {
        errors.push('The final wave did not clear and grant its expected wave reward.');
      }
      const victoryTitle = document.querySelector('.overlay-card h2')?.textContent;
      if (victoryTitle !== 'Victory!') {
        errors.push('The final wave did not display the victory screen.');
      }
      if (!meta.campaignCleared.includes(firstMission.id)) {
        errors.push('Winning the first mission did not save campaign completion.');
      }
      if (!ULT.missionUnlocked(ULT.missions[1])) {
        errors.push('Winning a campaign mission did not unlock the next level.');
      }

      // Restore the player's existing local progress before continuing other tests.
      meta.campaignCleared = savedCampaign;
      meta.challengeCleared = savedChallengeCleared;
      ULT.selectedMission = savedMission;
      ULT.selectedChallenge = savedChallenge;
      selectedMode = savedMode;
      selectedMapId = savedMapId;

      const towerTypes = ['sniper', 'cannon', 'rapid', 'missile'];
      const projectileAudit = [];
      game = createGame('campaign', 'meadow');
      game.wave = 6;
      game.time = 0;
      for (const type of towerTypes) {
        const tower = {
          uid: 7000 + towerTypes.indexOf(type),
          type,
          x: 250,
          y: 250,
          level: 1,
          invested: 500,
          cooldown: 0.01,
          upgrades: { damage: 0, speed: 0, special: 0 },
          treeRanks: { path0: 0, path1: 0, path2: 0 },
          targeting: 'First',
          rotation: 0,
        };
        const enemy = {
          uid: 8000 + projectileAudit.length,
          type: 'grunt',
          x: 330,
          y: 280,
          waypoint: 1,
          hp: 300,
          maxHp: 300,
          speed: 50,
          armor: 0,
          shield: 0,
          progress: 80,
          slow: 0,
          burn: 0,
          poison: 0,
          alive: true,
          boss: false,
        };
        game.towers = [tower];
        game.enemies = [enemy];
        game.projectiles = [];
        game.effects = [];
        fireTower(tower, 0.05);
        const projectile = game.projectiles.find((p) => p.from === tower.uid);
        const muzzle = TOWER_IMPROVEMENTS_AUDIT.muzzleFor(tower, tower.rotation);
        if (!projectile) errors.push(type + ' did not create its expected projectile');
        else if (Math.hypot(projectile.x - muzzle.x, projectile.y - muzzle.y) > 0.01)
          errors.push(type + ' projectile did not start at its model muzzle');
        if (projectile && Math.abs(projectile.direction - tower.rotation) > 0.001)
          errors.push(type + ' projectile direction differs from its barrel angle');
        projectileAudit.push({
          type,
          hasProjectile: !!projectile,
          muzzle,
          muzzleMatches:
            !!projectile && Math.hypot(projectile.x - muzzle.x, projectile.y - muzzle.y) < 0.01,
        });
      }
      game = createGame('campaign', 'meadow');
      game.time = 12;
      const frozenTower = {
        uid: 9001,
        type: 'sniper',
        x: 300,
        y: 260,
        level: 1,
        cooldown: 0.4,
        upgrades: { damage: 0, speed: 0, special: 0 },
        treeRanks: { path0: 0, path1: 0, path2: 0 },
        targeting: 'First',
        rotation: 0,
      };
      const frostBoss = {
        uid: 9002,
        type: 'frost_titan',
        x: 320,
        y: 260,
        hp: 2900,
        maxHp: 2900,
        boss: true,
        speed: 15,
        armor: 12,
      };
      game.towers = [frozenTower];
      game.enemies = [frostBoss];
      game.effects = [];
      game.floating = [];
      TOWER_IMPROVEMENTS_AUDIT.activateBossAbility(frostBoss);
      const freezeDuration = frozenTower.frozenUntil - game.time;
      fireTower(frozenTower, 0.2);
      if (freezeDuration < 3.2) errors.push('Frost Titan freeze lasted less than three seconds');
      if (frozenTower.cooldown !== 0.4)
        errors.push('Frozen tower cooldown advanced while disabled');
      const towerIds = TOWER_MODEL_OVERHAUL_AUDIT || [];
      const missingMuzzles = towerIds.filter(
        (id) => !TOWER_IMPROVEMENTS_AUDIT.muzzleTypes.includes(id)
      );
      if (missingMuzzles.length)
        errors.push('Tower models without individual muzzle profiles: ' + missingMuzzles.join(','));

      game.time = frozenTower.frozenUntil + 0.01;
      frozenTower.cooldown = 0.4;
      fireTower(frozenTower, 0.2);
      if (frozenTower.cooldown >= 0.4)
        errors.push('A frozen tower did not recover after its freeze expired.');

      game.time = 20;
      frozenTower.frozenUntil = 0;
      frozenTower.attackSlowUntil = 0;
      frozenTower.jammed = 0;
      TOWER_IMPROVEMENTS_AUDIT.activateBossAbility({
        uid: 9003,
        type: 'cyber_overlord',
        x: 300,
        y: 260,
        hp: 3000,
        maxHp: 3000,
        boss: true,
      });
      if (frozenTower.attackSlowUntil < game.time + 4.4)
        errors.push('Cyber Overlord did not apply its attack-speed disruption.');
      TOWER_IMPROVEMENTS_AUDIT.activateBossAbility({
        uid: 9004,
        type: 'storm_leviathan',
        x: 300,
        y: 260,
        hp: 3000,
        maxHp: 3000,
        boss: true,
      });
      if (frozenTower.jammed < 1.4)
        errors.push('Storm Leviathan did not apply its EMP disruption.');
      const beforeSummon = game.enemies.length;
      TOWER_IMPROVEMENTS_AUDIT.activateBossAbility({
        uid: 9005,
        type: 'swarm_queen',
        x: 300,
        y: 260,
        hp: 2200,
        maxHp: 2200,
        boss: true,
      });
      if (game.enemies.length < beforeSummon + 3)
        errors.push('Swarm Queen did not summon reinforcements.');
      const guardian = {
        uid: 9006,
        type: 'ancient_guardian',
        x: 300,
        y: 260,
        hp: 3500,
        maxHp: 3500,
        boss: true,
        shield: 0,
      };
      TOWER_IMPROVEMENTS_AUDIT.activateBossAbility(guardian);
      if (guardian.shield < 180) errors.push('Ancient Guardian did not recharge its shield.');

      const driveIds = TOWER_ENEMY_DRIVE_AUDIT;
      if (driveIds.length !== Object.keys(ENEMIES).length)
        errors.push('Enemy movement profiles do not cover every enemy definition');
      const allowed = new Set(['walker', 'tracked', 'crawler', 'flight', 'hover']);
      if (driveIds.some((id) => !allowed.has(TOWER_IMPROVEMENTS_AUDIT.enemyDriveProfiles[id])))
        errors.push('An enemy has an invalid movement profile');
      Object.keys(meta).forEach((key) => delete meta[key]);
      Object.assign(meta, savedMeta);
      saveMeta();
      game = savedGame;
      ULT.selectedMission = savedMission;
      ULT.selectedChallenge = savedChallenge;
      selectedMode = savedMode;
      selectedMapId = savedMapId;
      renderGame();
      return {
        errors,
        campaignTarget,
        missionCount: missionAudit.length,
        missionAudit,
        challengeCount: challengeAudit.length,
        challengeAudit,
        waveAudit,
        projectileAudit,
        freezeDuration,
        enemyDriveCount: driveIds.length,
        enemyCount: Object.keys(ENEMIES).length,
      };
    });
    assert(
      systemsResult.errors.length === 0,
      'Gameplay improvements failed: ' + JSON.stringify(systemsResult)
    );

    const enemyVisualResult = await page.evaluate(() => {
      const errors = [],
        ids = Object.keys(ENEMIES),
        canvas = document.createElement('canvas');
      canvas.width = 140;
      canvas.height = 140;
      const ctx = canvas.getContext('2d', { willReadFrequently: true }),
        oldTime = VFX.time,
        oldSelected = game.selectedEnemyUid;
      let visible = 0,
        animated = 0;
      for (let i = 0; i < ids.length; i++) {
        const type = ids[i],
          enemy = {
            uid: 12000 + i,
            type,
            x: 70,
            y: 70,
            hp: 100,
            maxHp: 100,
            radius: ENEMIES[type].radius || 12,
            boss: !!ENEMIES[type].boss,
            progress: 0,
            waypoint: 1,
            hidden: false,
            phased: false,
            flash: 0,
          };
        try {
          ctx.clearRect(0, 0, 140, 140);
          VFX.time = 0.15;
          VFX.drawEnemy(ctx, enemy);
          const first = ctx.getImageData(0, 0, 140, 140).data;
          let pixels = 0;
          for (let p = 3; p < first.length; p += 4) if (first[p] > 0) pixels++;
          if (pixels > 12) visible++;
          else errors.push(type + ' did not render visible pixels.');
          ctx.clearRect(0, 0, 140, 140);
          VFX.time = 1.15;
          VFX.drawEnemy(ctx, enemy);
          const second = ctx.getImageData(0, 0, 140, 140).data;
          let changed = 0;
          for (let p = 0; p < first.length; p += 4)
            if (
              first[p] !== second[p] ||
              first[p + 1] !== second[p + 1] ||
              first[p + 2] !== second[p + 2] ||
              first[p + 3] !== second[p + 3]
            )
              changed++;
          if (changed > 3) animated++;
          else errors.push(type + ' movement animation did not change between frames.');
        } catch (error) {
          errors.push(type + ' render failed: ' + (error.stack || error.message || String(error)));
        }
      }
      VFX.time = oldTime;
      game.selectedEnemyUid = oldSelected;
      return { errors, enemyCount: ids.length, visible, animated };
    });
    assert(
      enemyVisualResult.errors.length === 0 &&
        enemyVisualResult.enemyCount === 48 &&
        enemyVisualResult.visible === 48 &&
        enemyVisualResult.animated === 48,
      'One or more enemy movement models failed rendering or animation checks: ' +
        JSON.stringify(enemyVisualResult)
    );

    // Render every current tower model on the active battlefield without changing map or gameplay code.
    const towerAudit = await page.evaluate(() => {
      const ids = window.TOWER_MODEL_OVERHAUL_AUDIT || [];
      if (ids.length !== 50 || new Set(ids).size !== 50) {
        return { ids, errors: ['Expected 50 unique tower model IDs.'] };
      }
      window.__towerAuditOriginal = { towers: game.towers, selected: game.selectedTowerUid };
      const testTowers = ids.map((type, i) => ({
        uid: 9000 + i,
        type,
        x: 48 + (i % 10) * 89,
        y: 99 + Math.floor(i / 10) * 104,
        level: [1, 2, 4, 7, 10][i % 5],
        evolved: i % 9 === 0,
        cooldown: 0,
        rotation: (((i % 8) - 4) * Math.PI) / 4,
        upgrades: { damage: 1, speed: 1, special: 2 },
        targeting: 'First',
      }));
      game.towers = testTowers;
      game.selectedTowerUid = null;
      const errors = [];
      const gallery = document.createElement('canvas');
      gallery.width = 1500;
      gallery.height = 850;
      const g = gallery.getContext('2d', { willReadFrequently: true });
      g.fillStyle = '#0a1523';
      g.fillRect(0, 0, gallery.width, gallery.height);
      ids.forEach((type, i) => {
        const col = i % 10,
          row = Math.floor(i / 10);
        const x = col * 150,
          y = row * 170;
        g.fillStyle = '#102236';
        g.fillRect(x + 5, y + 5, 140, 160);
        g.strokeStyle = '#29465d';
        g.lineWidth = 1;
        g.strokeRect(x + 5.5, y + 5.5, 139, 159);
        try {
          const tower = { ...testTowers[i], x: 0, y: 0 };
          g.save();
          g.translate(x + 75, y + 88);
          VFX.drawTower(g, tower);
          g.restore();
          const def = getTower(type);
          g.fillStyle = '#e2eef5';
          g.font = '11px system-ui';
          g.textAlign = 'center';
          g.fillText(def?.name || type, x + 75, y + 151, 132);
        } catch (error) {
          errors.push(type + ': ' + (error.stack || error.message || String(error)));
        }
      });
      VFX.draw();
      return { ids, errors, galleryDataUrl: gallery.toDataURL('image/png') };
    });
    assert(towerAudit.ids.length === 50, 'Tower renderer audit did not expose all 50 tower IDs.');
    assert(
      towerAudit.errors.length === 0,
      'Tower model render errors: ' + towerAudit.errors.join('\\n')
    );
    fs.writeFileSync(
      path.join(artifactDir, 'tower-model-gallery.png'),
      Buffer.from(towerAudit.galleryDataUrl.split(',')[1], 'base64')
    );
    await page.waitForTimeout(40);
    await page
      .locator('#battlefield')
      .screenshot({ path: path.join(artifactDir, 'tower-models-on-battlefield.png') });
    await page.evaluate(() => {
      if (window.__towerAuditOriginal) {
        game.towers = window.__towerAuditOriginal.towers;
        game.selectedTowerUid = window.__towerAuditOriginal.selected;
        delete window.__towerAuditOriginal;
        VFX.draw();
      }
    });

    const officialMaps = await page.evaluate(() => MAPS.map((map) => map.id));
    for (const mapId of officialMaps) {
      results.push(await startMission(page, 'campaign', mapId));
      await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());
    }

    // Exercise the desktop Tower Upgrades console with a representative selected platform.
    const upgradeUi = await page.evaluate(() => {
      window.__upgradeUiRestore = { towers: game.towers, selected: game.selectedTowerUid };
      const tower = {
        uid: 987654,
        type: 'tesla',
        x: 280,
        y: 210,
        level: 4,
        invested: 620,
        upgrades: { damage: 1, speed: 1, special: 0 },
        treeRanks: { path0: 1, path1: 1, path2: 0 },
        targeting: 'First',
        evolved: false,
        cooldown: 0,
        rotation: 0,
      };
      game.towers = [...game.towers, tower];
      game.selectedTowerUid = tower.uid;
      renderCommandPanel();
      const panel = document.querySelector('.command-panel');
      const body = panel?.querySelector('.tower-upgrade-console');
      const rect = panel?.getBoundingClientRect();
      const sections = [...(body?.children || [])].map((node) => {
        const r = node.getBoundingClientRect();
        return {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        };
      });
      const overlaps = [];
      for (let a = 0; a < sections.length; a++)
        for (let b = a + 1; b < sections.length; b++) {
          const x =
            Math.min(sections[a].right, sections[b].right) -
            Math.max(sections[a].left, sections[b].left);
          const y =
            Math.min(sections[a].bottom, sections[b].bottom) -
            Math.max(sections[a].top, sections[b].top);
          if (x > 1 && y > 1) overlaps.push([a, b]);
        }
      const preview = body?.querySelector('.upgrade-preview');
      let previewPixels = 0;
      if (preview) {
        const data = preview
          .getContext('2d')
          .getImageData(0, 0, preview.width, preview.height).data;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) previewPixels++;
      }
      return {
        opened: !!body && panel.classList.contains('tower-upgrades-open'),
        title: panel?.querySelector('.panel-heading h3')?.textContent,
        rect: rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null,
        sectionCount: sections.length,
        sections,
        overlaps,
        previewPixels,
        actionCount: body?.querySelectorAll('[data-action]').length || 0,
        vehicleFrames: window.TOWER_VEHICLE_FRAME_AUDIT?.length || 0,
        modelCount: window.TOWER_MODEL_OVERHAUL_AUDIT?.length || 0,
      };
    });
    assert(
      upgradeUi.opened && upgradeUi.title === 'Tower Upgrades',
      'Desktop Tower Upgrades panel did not open or rename correctly: ' + JSON.stringify(upgradeUi)
    );
    assert(
      upgradeUi.sectionCount === 3 && upgradeUi.overlaps.length === 0,
      'Desktop Tower Upgrades sections overlap or are missing: ' + JSON.stringify(upgradeUi)
    );
    assert(
      upgradeUi.rect.width <= 1160 &&
        upgradeUi.rect.width < 1440 &&
        upgradeUi.rect.x >= 0 &&
        upgradeUi.rect.y >= 0,
      'Desktop Tower Upgrades panel exceeds the viewport: ' + JSON.stringify(upgradeUi.rect)
    );
    assert(
      upgradeUi.previewPixels > 100 && upgradeUi.actionCount >= 8,
      'Tower preview or upgrade actions did not render: ' + JSON.stringify(upgradeUi)
    );
    assert(
      upgradeUi.vehicleFrames === 50 && upgradeUi.modelCount === 50,
      'Every tower must have a dedicated vehicle chassis profile: ' + JSON.stringify(upgradeUi)
    );

    const desktopDragStart = await page.evaluate(() => {
      const heading = document.querySelector('.command-panel .panel-heading');
      if (!heading || !heading.querySelector('[data-action="close-upgrades"]')) return null;
      const r = heading.getBoundingClientRect();
      window.__upgradeDragBefore = document
        .querySelector('.command-panel')
        .getBoundingClientRect()
        .toJSON();
      return { x: r.left + 120, y: r.top + 20 };
    });
    assert(!!desktopDragStart, 'Desktop Tower Upgrades header or close button is missing.');
    await page.mouse.move(desktopDragStart.x, desktopDragStart.y);
    await page.mouse.down();
    await page.mouse.move(desktopDragStart.x + 45, desktopDragStart.y + 38, { steps: 5 });
    await page.mouse.up();
    const upgradePanelDesktop = await page.evaluate(() => {
      const panel = document.querySelector('.command-panel'),
        close = panel?.querySelector('[data-action="close-upgrades"]');
      const moved =
        !!panel &&
        Math.hypot(
          panel.getBoundingClientRect().left - window.__upgradeDragBefore.left,
          panel.getBoundingClientRect().top - window.__upgradeDragBefore.top
        ) > 20;
      close?.click();
      const closed = panel?.classList.contains('tower-upgrades-dismissed');
      const tower = game.towers.find((t) => t.uid === game.selectedTowerUid);
      if (tower) {
        const point = VFX.worldToScreen(tower.x, tower.y),
          view = VFX.canvasViewport();
        const x = view.left + (point.x / WORLD.width) * view.width,
          y = view.top + (point.y / WORLD.height) * view.height;
        const cv = document.querySelector('#battlefield');
        cv.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 92,
            pointerType: 'mouse',
            button: 0,
            buttons: 1,
            clientX: x,
            clientY: y,
            bubbles: true,
            cancelable: true,
          })
        );
        cv.dispatchEvent(
          new PointerEvent('pointerup', {
            pointerId: 92,
            pointerType: 'mouse',
            button: 0,
            buttons: 0,
            clientX: x,
            clientY: y,
            bubbles: true,
            cancelable: true,
          })
        );
      }
      const reopened =
        panel?.classList.contains('tower-upgrades-open') &&
        !panel?.classList.contains('tower-upgrades-dismissed');
      return {
        errors: [
          ...(!moved ? ['Mouse dragging did not move the panel'] : []),
          ...(!closed ? ['Close button did not close the panel'] : []),
          ...(!reopened ? ['Selecting the tower again did not reopen the panel'] : []),
        ],
        moved,
        closed,
        reopened,
      };
    });
    assert(
      upgradePanelDesktop.errors.length === 0,
      'Desktop Tower Upgrades controls failed: ' + JSON.stringify(upgradePanelDesktop)
    );

    const allTowerUpgradeUi = await page.evaluate(() => {
      const errors = [];
      const ids = window.TOWER_MODEL_OVERHAUL_AUDIT || [];
      for (const type of ids) {
        try {
          const tower = {
            uid: 980000 + ids.indexOf(type),
            type,
            x: 250,
            y: 190,
            level: 2,
            invested: 300,
            upgrades: { damage: 1, speed: 0, special: 0 },
            treeRanks: { path0: 0, path1: 0, path2: 0 },
            targeting: 'First',
            evolved: false,
            cooldown: 0,
            rotation: 0,
          };
          game.towers = [tower];
          game.selectedTowerUid = tower.uid;
          renderCommandPanel();
          const body = document.querySelector('.command-panel .tower-upgrade-console');
          const branches = body?.querySelectorAll('.mastery-branch').length || 0;
          const preview = body?.querySelector('.upgrade-preview');
          if (!body || branches !== 3 || !preview)
            errors.push(type + ': missing panel, branch cards, or preview');
        } catch (error) {
          errors.push(type + ': ' + (error.stack || error.message || String(error)));
        }
      }
      const tesla = getTower('tesla');
      const finalTower = {
        uid: 987654,
        type: 'tesla',
        x: 280,
        y: 210,
        level: 4,
        invested: 620,
        upgrades: { damage: 1, speed: 1, special: 0 },
        treeRanks: { path0: 1, path1: 1, path2: 0 },
        targeting: 'First',
        evolved: false,
        cooldown: 0,
        rotation: 0,
      };
      game.towers = [finalTower];
      game.selectedTowerUid = finalTower.uid;
      renderCommandPanel();
      return { tested: ids.length, errors };
    });
    assert(
      allTowerUpgradeUi.tested === 50 && allTowerUpgradeUi.errors.length === 0,
      'Tower Upgrades panel failed for one or more tower types: ' +
        JSON.stringify(allTowerUpgradeUi)
    );

    await page.screenshot({
      path: path.join(artifactDir, 'tower-upgrades-desktop.png'),
      fullPage: false,
    });
    for (const viewport of [
      { width: 1024, height: 768 },
      { width: 900, height: 700 },
    ]) {
      await page.setViewportSize(viewport);
      await page.evaluate(() => renderCommandPanel());
      const layout = await page.evaluate(() => {
        const panel = document.querySelector('.command-panel'),
          body = panel?.querySelector('.tower-upgrade-console');
        const r = panel?.getBoundingClientRect();
        const cards = [...(body?.children || [])].map((n) => n.getBoundingClientRect());
        const overlap = cards.some((a, i) =>
          cards
            .slice(i + 1)
            .some(
              (b) =>
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
            )
        );
        return {
          width: innerWidth,
          height: innerHeight,
          panelWidth: r?.width,
          panelLeft: r?.left,
          panelRight: r?.right,
          sections: cards.length,
          overlap,
        };
      });
      assert(
        layout.sections === 3 &&
          !layout.overlap &&
          layout.panelLeft >= 0 &&
          layout.panelRight <= layout.width + 1,
        'Responsive desktop Tower Upgrades layout failed at ' +
          viewport.width +
          'px: ' +
          JSON.stringify(layout)
      );
    }
    await page.evaluate(() => {
      if (window.__upgradeUiRestore) {
        game.towers = window.__upgradeUiRestore.towers;
        game.selectedTowerUid = window.__upgradeUiRestore.selected;
        delete window.__upgradeUiRestore;
        renderCommandPanel();
      }
    });
    await page.setViewportSize({ width: 1440, height: 960 });

    // Verify the same renderer in the other operation modes.
    results.push(await startMission(page, 'endless', 'meadow'));
    await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());
    results.push(await startMission(page, 'challenge', 'frozen'));
    await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());

    // Verify an actual saved-format custom map, not a generated placeholder.
    await page.evaluate(() => {
      MAPS.push({
        id: 'browser_smoke_custom',
        name: 'Browser Smoke Custom',
        biome: 'Custom',
        art: 'meadow',
        color: '#65966a',
        custom: true,
        path: [
          [0, 250],
          [165, 250],
          [165, 410],
          [390, 410],
          [390, 145],
          [640, 145],
          [640, 350],
          [900, 350],
        ],
      });
    });
    results.push(await startMission(page, 'campaign', 'browser_smoke_custom'));
    const customMapTarget = await page.evaluate(() => game?.targetWaves);
    assert(customMapTarget === 20, 'Custom maps must also have twenty playable waves.');
    await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());

    await page.screenshot({ path: path.join(artifactDir, 'desktop-game.png'), fullPage: true });
    await page
      .locator('#battlefield')
      .screenshot({ path: path.join(artifactDir, 'desktop-battlefield.png') });

    // Repeat the visible-canvas assertion at a narrow mobile viewport.
    await page.setViewportSize({ width: 390, height: 844 });
    results.push(await startMission(page, 'campaign', 'meadow'));
    await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());
    await page.screenshot({ path: path.join(artifactDir, 'mobile-game.png'), fullPage: true });
    await page
      .locator('#battlefield')
      .screenshot({ path: path.join(artifactDir, 'mobile-battlefield.png') });

    // Use a real touch-enabled Chromium context to exercise pinch, pan, and tap separation.
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileContext.newPage();
    mobilePage.on('pageerror', (error) =>
      pageErrors.push('mobile: ' + (error.stack || error.message))
    );
    await mobilePage.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    await mobilePage.evaluate(() => startGame('campaign', 'meadow'));
    await mobilePage.waitForSelector('#battlefield', { state: 'visible' });
    await mobilePage.waitForTimeout(160);
    const pinchStart = await mobilePage.evaluate(() => {
      const cv = document.querySelector('#battlefield');
      cv.setPointerCapture = () => {};
      const view = VFX.canvasViewport();
      const first = { x: view.left + view.width * 0.4, y: view.top + view.height * 0.5 };
      const second = { x: view.left + view.width * 0.6, y: view.top + view.height * 0.5 };
      window.__sendCameraTouch = (type, id, p) =>
        cv.dispatchEvent(
          new PointerEvent(type, {
            pointerId: id,
            pointerType: 'touch',
            button: 0,
            buttons: type === 'pointerup' ? 0 : 1,
            clientX: p.x,
            clientY: p.y,
            bubbles: true,
            cancelable: true,
          })
        );
      window.__cameraTapCount = 0;
      window.__cameraOriginalClick = onCanvasClick;
      onCanvasClick = (event) => {
        window.__cameraTapCount++;
        window.__cameraOriginalClick(event);
      };
      const startScale = VFX.camera.scale;
      window.__sendCameraTouch('pointerdown', 31, first);
      window.__sendCameraTouch('pointerdown', 32, second);
      window.__sendCameraTouch('pointermove', 31, { x: first.x - view.width * 0.05, y: first.y });
      window.__sendCameraTouch('pointermove', 32, { x: second.x + view.width * 0.05, y: second.y });
      return { startScale, targetScale: VFX.camera.targetScale, first, second };
    });
    assert(
      pinchStart.targetScale > pinchStart.startScale,
      'Two-finger pinch did not zoom in: ' + JSON.stringify(pinchStart)
    );
    await mobilePage.waitForTimeout(220);
    const pinchEnd = await mobilePage.evaluate(() => {
      window.__sendCameraTouch('pointerup', 31, { x: 0, y: 0 });
      window.__sendCameraTouch('pointerup', 32, { x: 0, y: 0 });
      return {
        scale: VFX.camera.scale,
        targetScale: VFX.camera.targetScale,
        taps: window.__cameraTapCount,
      };
    });
    assert(
      pinchEnd.scale > 1.05 && pinchEnd.taps === 0,
      'Pinch caused an unwanted tap or did not zoom: ' + JSON.stringify(pinchEnd)
    );

    const mobilePan = await mobilePage.evaluate(() => {
      const view = VFX.canvasViewport(),
        start = { x: view.left + view.width * 0.5, y: view.top + view.height * 0.5 };
      const before = VFX.camera.targetX;
      window.__sendCameraTouch('pointerdown', 33, start);
      window.__sendCameraTouch('pointermove', 33, { x: start.x - view.width * 0.05, y: start.y });
      window.__sendCameraTouch('pointerup', 33, { x: start.x - view.width * 0.05, y: start.y });
      return { before, after: VFX.camera.targetX, taps: window.__cameraTapCount };
    });
    assert(
      Math.abs(mobilePan.after - mobilePan.before) > 1 && mobilePan.taps === 0,
      'Single-finger mobile pan failed or triggered a tap: ' + JSON.stringify(mobilePan)
    );

    const mobileTap = await mobilePage.evaluate(() => {
      const view = VFX.canvasViewport(),
        point = { x: view.left + view.width * 0.5, y: view.top + view.height * 0.5 };
      window.__sendCameraTouch('pointerdown', 34, point);
      window.__sendCameraTouch('pointerup', 34, point);
      onCanvasClick = window.__cameraOriginalClick;
      return window.__cameraTapCount;
    });
    assert(mobileTap === 1, 'A normal single-finger tap was not delivered to the battlefield.');

    const mobilePanelStart = await mobilePage.evaluate(() => {
      const tower = {
        uid: 991122,
        type: 'sniper',
        x: 430,
        y: 260,
        level: 2,
        invested: 500,
        cooldown: 0,
        upgrades: { damage: 0, speed: 0, special: 0 },
        treeRanks: { path0: 0, path1: 0, path2: 0 },
        targeting: 'First',
        rotation: 0,
      };
      game.towers = [tower];
      game.selectedTowerUid = tower.uid;
      game.selectedEnemyUid = null;
      game.upgradePanelDismissed = false;
      renderCommandPanel();
      const panel = document.querySelector('.command-panel'),
        heading = panel?.querySelector('.panel-heading');
      if (!panel || !heading || !heading.querySelector('[data-action="close-upgrades"]'))
        return null;
      VFX.resetCamera();
      const r = heading.getBoundingClientRect();
      return {
        x: r.left + 80,
        y: r.top + 18,
        before: panel.getBoundingClientRect().toJSON(),
        towerX: tower.x,
        towerY: tower.y,
      };
    });
    assert(!!mobilePanelStart, 'Mobile Tower Upgrades panel or close button did not open.');
    const mobileDragMoved = await mobilePage.evaluate(({ x, y, before }) => {
      const heading = document.querySelector('.command-panel .panel-heading');
      heading.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 81,
          pointerType: 'touch',
          button: 0,
          clientX: x,
          clientY: y,
          bubbles: true,
          cancelable: true,
        })
      );
      document.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 81,
          pointerType: 'touch',
          button: 0,
          clientX: x - 35,
          clientY: y + 36,
          bubbles: true,
          cancelable: true,
        })
      );
      document.dispatchEvent(
        new PointerEvent('pointerup', {
          pointerId: 81,
          pointerType: 'touch',
          button: 0,
          clientX: x - 35,
          clientY: y + 36,
          bubbles: true,
          cancelable: true,
        })
      );
      const r = document.querySelector('.command-panel').getBoundingClientRect();
      return {
        moved: Math.hypot(r.left - before.left, r.top - before.top) > 15,
        before,
        after: r.toJSON(),
      };
    }, mobilePanelStart);
    await mobilePage.locator('.command-panel [data-action="close-upgrades"]').click();
    const mobileClosed = await mobilePage
      .locator('.command-panel')
      .evaluate((panel) => panel.classList.contains('tower-upgrades-dismissed'));
    const reselectPoint = await mobilePage.evaluate(
      ({ x, y }) => {
        const point = VFX.worldToScreen(x, y),
          view = VFX.canvasViewport();
        return {
          x: view.left + (point.x / WORLD.width) * view.width,
          y: view.top + (point.y / WORLD.height) * view.height,
        };
      },
      { x: mobilePanelStart.towerX, y: mobilePanelStart.towerY }
    );
    await mobilePage.evaluate(
      ({ x, y }) =>
        onCanvasClick({
          clientX: x,
          clientY: y,
          pointerType: 'touch',
          preventDefault() {},
          stopPropagation() {},
        }),
      reselectPoint
    );
    const mobileReopened = await mobilePage
      .locator('.command-panel')
      .evaluate(
        (panel) =>
          panel.classList.contains('tower-upgrades-open') &&
          !panel.classList.contains('tower-upgrades-dismissed')
      );
    const mobileUpgradePanel = {
      errors: [
        ...(!mobileDragMoved.moved
          ? ['Touch dragging did not move the panel: ' + JSON.stringify(mobileDragMoved)]
          : []),
        ...(!mobileClosed ? ['Mobile close button did not close the panel'] : []),
        ...(!mobileReopened ? ['Selecting the tower again did not reopen the panel'] : []),
      ],
      moved: mobileDragMoved,
      closed: mobileClosed,
      reopened: mobileReopened,
    };
    assert(
      mobileUpgradePanel.errors.length === 0,
      'Mobile Tower Upgrades controls failed: ' + JSON.stringify(mobileUpgradePanel)
    );
    await mobileContext.close();

    assert(pageErrors.length === 0, 'Browser page errors: ' + pageErrors.join('\n\n'));
    assert(
      results.every((row) => row.loopFrames > 0 && row.loopDraws > 0),
      'Animation loop did not keep drawing every tested map: ' + JSON.stringify(results)
    );
    assert(
      results.every((row) => row.loopUpdateErrors === 0 && row.loopDrawErrors === 0),
      'Game loop reported runtime errors: ' + JSON.stringify(results)
    );
    console.log(
      JSON.stringify({ passed: true, resultCount: results.length, results, pageErrors }, null, 2)
    );
  } finally {
    await browser.close();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
