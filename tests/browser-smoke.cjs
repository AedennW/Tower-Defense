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
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  const requested = pathname === '/' ? '/index.html' : pathname;
  const file = path.resolve(root, '.' + requested);
  if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(file, (error, bytes) => {
    if (error) { res.writeHead(404); res.end('Not found: ' + requested); return; }
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(bytes);
  });
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function startMission(page, mode, mapId) {
  await page.evaluate(({ mode, mapId }) => startGame(mode, mapId), { mode, mapId });
  await page.waitForFunction(() => {
    const canvas = document.querySelector('#battlefield');
    return canvas && ['drawn', 'recovered'].includes(canvas.dataset.mapRenderStatus);
  }, null, { timeout: 10000 });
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
    const center = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    const blockingOverlay = center?.closest('.modal-backdrop, .overlay-state, #game-overlay');
    return {
      exists: true,
      mapId: diag.lastMapId,
      status: diag.lastStatus,
      canvasWidth: cv.width,
      canvasHeight: cv.height,
      cssWidth: rect.width,
      cssHeight: rect.height,
      visible: diag.visible && rect.width > 0 && rect.height > 0 &&
        css.display !== 'none' && css.visibility !== 'hidden' && Number(css.opacity || 1) > 0,
      coveredBy: center && center !== cv && !cv.contains(center) ? (center.id || center.className || center.tagName) : null,
      blockingOverlay: blockingOverlay ? (blockingOverlay.id || blockingOverlay.className || blockingOverlay.tagName) : null,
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
      loopLastError: window.TDU_LOOP_DIAGNOSTICS?.lastError || null
    };
  });
  assert(result.exists, 'Canvas is missing for map ' + mapId);
  assert(result.visible, 'Canvas is not visible for map ' + mapId + ': ' + JSON.stringify(result));
  assert(result.cssWidth > 200 && result.cssHeight > 120, 'Canvas is too small for map ' + mapId);
  assert(result.backgroundDrawn && result.decorationsDrawn, 'Ground or environmental decoration was not drawn for ' + mapId);
  assert(result.pathDrawn && result.pathCount > 0, 'Enemy route was not drawn for ' + mapId);
  assert(result.nonTransparentSamples >= 20 && result.uniqueSampleColors >= 5,
    'Canvas pixels are empty or nearly uniform for ' + mapId + ': ' + JSON.stringify(result));
  assert(!result.blockingOverlay, 'A modal or full-screen overlay is covering the battlefield: ' + result.blockingOverlay + ' for ' + mapId);
  // Floating mobile HUD buttons are expected to sit above the map; modal backdrops are not.
  return result;
}

(async () => {
  await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const pageErrors = [];
  const results = [];
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor: 2
    });
    // Exercise the stored-profile edge case that previously could throw before first paint.
    await context.addInitScript(() => localStorage.setItem('tdu-commander', 'commander-from-an-older-build'));
    const page = await context.newPage();
    page.on('pageerror', error => pageErrors.push(error.stack || error.message));
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    await page.locator('[data-action="start"]').click();
    await page.locator('[data-action="adv-launch"]').click();
    await page.waitForSelector('#battlefield', { state: 'visible' });
    await page.waitForTimeout(120);
    assert(await page.locator('#tdu-tutorial').count() === 0,
      'The tutorial modal must not automatically cover the first battlefield.');
    await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());

    // Render every current tower model on the active battlefield without changing map or gameplay code.
    const towerAudit = await page.evaluate(() => {
      const ids = window.TOWER_MODEL_OVERHAUL_AUDIT || [];
      if (ids.length !== 50 || new Set(ids).size !== 50) {
        return { ids, errors: ['Expected 50 unique tower model IDs.'] };
      }
      window.__towerAuditOriginal = { towers: game.towers, selected: game.selectedTowerUid };
      const testTowers = ids.map((type, i) => ({
        uid: 9000 + i, type,
        x: 48 + (i % 10) * 89,
        y: 54 + Math.floor(i / 10) * 111,
        level: [1, 2, 4, 7, 10][i % 5],
        evolved: i % 9 === 0,
        cooldown: 0,
        rotation: ((i % 8) - 4) * Math.PI / 4,
        upgrades: { damage: 1, speed: 1, special: 2 },
        targeting: 'First'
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
        const col = i % 10, row = Math.floor(i / 10);
        const x = col * 150, y = row * 170;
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
    assert(towerAudit.errors.length === 0, 'Tower model render errors: ' + towerAudit.errors.join('\\n'));
    fs.writeFileSync(
      path.join(artifactDir, 'tower-model-gallery.png'),
      Buffer.from(towerAudit.galleryDataUrl.split(',')[1], 'base64')
    );
    await page.waitForTimeout(40);
    await page.locator('#battlefield').screenshot({ path: path.join(artifactDir, 'tower-models-on-battlefield.png') });
    await page.evaluate(() => {
      if (window.__towerAuditOriginal) {
        game.towers = window.__towerAuditOriginal.towers;
        game.selectedTowerUid = window.__towerAuditOriginal.selected;
        delete window.__towerAuditOriginal;
        VFX.draw();
      }
    });

    const officialMaps = await page.evaluate(() => MAPS.map(map => map.id));
    for (const mapId of officialMaps) {
      results.push(await startMission(page, 'campaign', mapId));
      await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());
    }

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
        path: [[0, 250], [165, 250], [165, 410], [390, 410], [390, 145], [640, 145], [640, 350], [900, 350]]
      });
    });
    results.push(await startMission(page, 'campaign', 'browser_smoke_custom'));
    await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());

    await page.screenshot({ path: path.join(artifactDir, 'desktop-game.png'), fullPage: true });
    await page.locator('#battlefield').screenshot({ path: path.join(artifactDir, 'desktop-battlefield.png') });

    // Repeat the visible-canvas assertion at a narrow mobile viewport.
    await page.setViewportSize({ width: 390, height: 844 });
    results.push(await startMission(page, 'campaign', 'meadow'));
    await page.evaluate(() => document.getElementById('toast-region')?.replaceChildren());
    await page.screenshot({ path: path.join(artifactDir, 'mobile-game.png'), fullPage: true });
    await page.locator('#battlefield').screenshot({ path: path.join(artifactDir, 'mobile-battlefield.png') });

    assert(pageErrors.length === 0, 'Browser page errors: ' + pageErrors.join('\n\n'));
    assert(results.every(row => row.loopFrames > 0 && row.loopDraws > 0),
      'Animation loop did not keep drawing every tested map: ' + JSON.stringify(results));
    assert(results.every(row => row.loopUpdateErrors === 0 && row.loopDrawErrors === 0),
      'Game loop reported runtime errors: ' + JSON.stringify(results));
    console.log(JSON.stringify({ passed: true, resultCount: results.length, results, pageErrors }, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
