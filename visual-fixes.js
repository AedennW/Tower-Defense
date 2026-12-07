(() => {
  'use strict';

  const WORLD_SIZE = { width: 900, height: 560 };
  const MODEL_BOUNDS = { minX: -28, maxX: 28, minY: -36, maxY: 18 };

  function validateMapData(map, world = WORLD_SIZE) {
    if (!map || typeof map !== 'object') return 'Map data is missing.';
    if (typeof map.id !== 'string' || !map.id.trim()) return 'Map identifier is missing.';
    const paths = Array.isArray(map.paths) && map.paths.length ? map.paths : [map.path];
    if (!paths.length || paths.some((path) => !Array.isArray(path) || path.length < 2)) {
      return 'The enemy route needs at least two valid waypoints.';
    }
    for (let pathIndex = 0; pathIndex < paths.length; pathIndex++) {
      const path = paths[pathIndex];
      for (let pointIndex = 0; pointIndex < path.length; pointIndex++) {
        const point = path[pointIndex];
        if (
          !Array.isArray(point) ||
          point.length < 2 ||
          !Number.isFinite(point[0]) ||
          !Number.isFinite(point[1])
        ) {
          return 'Route ' + (pathIndex + 1) + ' has an invalid waypoint.';
        }
        if (point[0] < 0 || point[0] > world.width || point[1] < 0 || point[1] > world.height) {
          return 'Route ' + (pathIndex + 1) + ' has a waypoint outside the battlefield.';
        }
      }
    }
    return '';
  }

  function fitTowerIcon(width, height, padding) {
    const w = Math.max(1, Number(width) || 1);
    const h = Math.max(1, Number(height) || 1);
    const pad = Number.isFinite(padding)
      ? Math.max(0, padding)
      : Math.max(2, Math.min(w, h) * 0.08);
    const scale = Math.min(
      Math.max(0.01, (w - pad * 2) / (MODEL_BOUNDS.maxX - MODEL_BOUNDS.minX)),
      Math.max(0.01, (h - pad * 2) / (MODEL_BOUNDS.maxY - MODEL_BOUNDS.minY))
    );
    const modelCenterX = (MODEL_BOUNDS.minX + MODEL_BOUNDS.maxX) / 2;
    const modelCenterY = (MODEL_BOUNDS.minY + MODEL_BOUNDS.maxY) / 2;
    return {
      scale,
      x: w / 2 - modelCenterX * scale,
      y: h / 2 - modelCenterY * scale,
      padding: pad,
      bounds: { ...MODEL_BOUNDS },
    };
  }

  const api = { validateMapData, fitTowerIcon, modelBounds: MODEL_BOUNDS };
  if (typeof window !== 'undefined') window.TDU_VISUAL_FIXES = api;
  else if (typeof globalThis !== 'undefined') globalThis.TDU_VISUAL_FIXES = api;

  if (typeof document === 'undefined' || typeof VFX === 'undefined') return;

  const rendererErrors = new Set();
  const groundCache = new Map();
  const mapDiagnostics = {
    renderCalls: 0,
    successfulFrames: 0,
    recoveryFrames: 0,
    lastStatus: 'not-started',
    lastMapId: null,
    lastError: null,
    canvasPresent: false,
    canvasWidth: 0,
    canvasHeight: 0,
    cssWidth: 0,
    cssHeight: 0,
    visible: false,
    coveredBy: null,
    backgroundDrawn: false,
    terrainDrawn: false,
    decorationsDrawn: false,
    pathDrawn: false,
    pathCount: 0,
    terrainCount: 0,
  };
  window.TDU_MAP_DIAGNOSTICS = mapDiagnostics;
  let battlefieldObserver = null;
  let iconObserver = null;
  let resizeQueued = false;

  function stampMapDiagnostics(status, map, error = null) {
    const element = document.getElementById('battlefield');
    mapDiagnostics.lastStatus = status;
    mapDiagnostics.lastMapId = map?.id || null;
    mapDiagnostics.lastError = error ? String(error.stack || error.message || error) : null;
    mapDiagnostics.canvasPresent = !!element;
    if (element) {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      mapDiagnostics.canvasWidth = element.width;
      mapDiagnostics.canvasHeight = element.height;
      mapDiagnostics.cssWidth = rect.width;
      mapDiagnostics.cssHeight = rect.height;
      mapDiagnostics.visible =
        rect.width > 0 &&
        rect.height > 0 &&
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        Number(style.opacity || 1) > 0;
      if (rect.width > 0 && rect.height > 0) {
        const top = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2
        );
        mapDiagnostics.coveredBy =
          top && top !== element && !element.contains(top)
            ? top.id
              ? '#' + top.id
              : top.className?.toString?.() || top.tagName
            : null;
      }
      element.dataset.mapRenderStatus = status;
      element.dataset.mapRenderMap = map?.id || '';
      element.dataset.mapRenderFrames = String(
        mapDiagnostics.successfulFrames + mapDiagnostics.recoveryFrames
      );
      element.dataset.mapBackgroundDrawn = String(mapDiagnostics.backgroundDrawn);
      element.dataset.mapTerrainDrawn = String(mapDiagnostics.terrainDrawn);
      element.dataset.mapDecorationsDrawn = String(mapDiagnostics.decorationsDrawn);
      element.dataset.mapPathDrawn = String(mapDiagnostics.pathDrawn);
      element.dataset.mapPathCount = String(mapDiagnostics.pathCount);
      element.dataset.mapTerrainCount = String(mapDiagnostics.terrainCount);
      if (error)
        element.dataset.mapRenderError = mapDiagnostics.lastError || 'Unknown render error';
      else delete element.dataset.mapRenderError;
    }
  }

  function mapPaths(map) {
    return Array.isArray(map?.paths) && map.paths.length
      ? map.paths
      : Array.isArray(map?.path)
        ? [map.path]
        : [];
  }

  function validTerrain(terrain) {
    if (!Array.isArray(terrain)) return [];
    return terrain.filter(
      (cell) =>
        cell &&
        Number.isFinite(cell.x) &&
        Number.isFinite(cell.y) &&
        typeof cell.type === 'string' &&
        cell.x >= -50 &&
        cell.x <= WORLD_SIZE.width &&
        cell.y >= -50 &&
        cell.y <= WORLD_SIZE.height
    );
  }

  function stableSeed(value) {
    let seed = 2166136261;
    for (const char of String(value || 'frontier')) {
      seed ^= char.charCodeAt(0);
      seed = Math.imul(seed, 16777619);
    }
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function biomePalette(map) {
    const id = String(map?.id || '').toLowerCase();
    const biome = String(map?.biome || '').toLowerCase();
    if (id === 'dunes' || biome.includes('desert'))
      return ['#62432b', '#9a6538', '#d49a58', '#f0ce8b'];
    if (id === 'frozen' || biome.includes('frozen') || biome.includes('snow'))
      return ['#28495f', '#537f9a', '#8ebdce', '#e1f5fb'];
    if (id === 'volcanic' || biome.includes('volcan'))
      return ['#211d25', '#443137', '#795047', '#ee8051'];
    if (id === 'neon' || id === 'space' || biome.includes('cyber') || biome.includes('space'))
      return ['#0d1c37', '#183b5a', '#28627b', '#70def0'];
    if (id === 'alien' || biome.includes('alien'))
      return ['#153c35', '#27634d', '#679b65', '#b7db8a'];
    if (id === 'haunted' || biome.includes('haunted'))
      return ['#172a2a', '#29443e', '#536d5b', '#9cad86'];
    if (map?.custom) return ['#244b3c', '#3e7255', '#7e9b62', map.color || '#c6d69b'];
    return ['#234b3a', '#397252', '#6f9c63', '#c5d49a'];
  }

  function drawRecoveryGround(map) {
    const id = String(map?.id || 'unknown');
    const cached = groundCache.get(id);
    if (cached) return cached;
    const surface = document.createElement('canvas');
    surface.width = WORLD_SIZE.width;
    surface.height = WORLD_SIZE.height;
    const c = surface.getContext('2d');
    if (!c) throw new Error('A 2D canvas context could not be created for the battlefield.');
    const colors = biomePalette(map);
    const rand = stableSeed(id);
    const gradient = c.createLinearGradient(0, 0, 900, 560);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(0.52, colors[1]);
    gradient.addColorStop(1, colors[2]);
    c.fillStyle = gradient;
    c.fillRect(0, 0, 900, 560);

    // Biome-specific terrain texture and landmarks keep recovery rendering distinct per map.
    const lowerId = id.toLowerCase();
    if (lowerId === 'dunes' || String(map?.biome).toLowerCase().includes('desert')) {
      for (let i = 0; i < 34; i++) {
        const x = rand() * 980 - 40,
          y = rand() * 600 - 20,
          r = 28 + rand() * 95;
        c.strokeStyle = 'rgba(255,220,160,' + (0.08 + rand() * 0.1) + ')';
        c.lineWidth = 2 + rand() * 4;
        c.beginPath();
        c.ellipse(x, y, r, r * 0.2, -0.12, Math.PI, Math.PI * 2);
        c.stroke();
      }
      for (let i = 0; i < 20; i++) {
        const x = 25 + rand() * 850,
          y = 28 + rand() * 500;
        c.fillStyle = '#5d4938';
        c.beginPath();
        c.moveTo(x - 14, y + 10);
        c.lineTo(x - 5, y - 12 - rand() * 12);
        c.lineTo(x + 7, y - 18);
        c.lineTo(x + 18, y + 10);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(240,197,126,.35)';
        c.fillRect(x - 4, y - 8, 3, 10);
      }
      for (let i = 0; i < 8; i++) {
        const x = rand() * 900,
          y = rand() * 560;
        c.strokeStyle = '#d4ad70';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(x, y + 12);
        c.lineTo(x, y - 12);
        c.moveTo(x, y - 3);
        c.lineTo(x - 9, y - 9);
        c.moveTo(x, y - 7);
        c.lineTo(x + 10, y - 14);
        c.stroke();
      }
    } else if (lowerId === 'frozen' || String(map?.biome).toLowerCase().includes('frozen')) {
      for (let i = 0; i < 42; i++) {
        const x = rand() * 900,
          y = rand() * 560;
        c.fillStyle = i % 2 ? 'rgba(229,250,255,.16)' : 'rgba(25,78,107,.28)';
        c.beginPath();
        c.moveTo(x, y - 22 - rand() * 22);
        c.lineTo(x + 19, y + 18);
        c.lineTo(x - 17, y + 18);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(223,250,255,.34)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x, y - 18);
        c.lineTo(x, y + 14);
        c.stroke();
      }
      for (let i = 0; i < 38; i++) {
        const x = rand() * 900,
          y = rand() * 560;
        c.fillStyle = 'rgba(239,252,255,.32)';
        c.beginPath();
        c.ellipse(x, y, 13 + rand() * 24, 3 + rand() * 7, rand(), 0, Math.PI * 2);
        c.fill();
      }
    } else if (lowerId === 'volcanic' || String(map?.biome).toLowerCase().includes('volcan')) {
      for (let i = 0; i < 24; i++) {
        const x = rand() * 900,
          y = rand() * 560;
        c.fillStyle = '#30262a';
        c.beginPath();
        c.ellipse(x, y, 20 + rand() * 45, 10 + rand() * 22, rand(), 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = 'rgba(255,126,76,.68)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x - 12, y - 4);
        c.lineTo(x - 2, y + 4);
        c.lineTo(x + 7, y - 3);
        c.lineTo(x + 18, y + 5);
        c.stroke();
      }
      for (let i = 0; i < 13; i++) {
        const x = rand() * 900,
          y = rand() * 560;
        const g = c.createRadialGradient(x, y, 2, x, y, 26 + rand() * 24);
        g.addColorStop(0, 'rgba(255,207,112,.85)');
        g.addColorStop(0.45, 'rgba(237,94,50,.5)');
        g.addColorStop(1, 'rgba(237,94,50,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, 50, 0, Math.PI * 2);
        c.fill();
      }
    } else if (
      lowerId === 'neon' ||
      lowerId === 'space' ||
      String(map?.biome).toLowerCase().includes('cyber') ||
      String(map?.biome).toLowerCase().includes('space')
    ) {
      c.strokeStyle = 'rgba(95,216,245,.13)';
      c.lineWidth = 1;
      for (let x = 0; x <= 900; x += 45) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 560);
        c.stroke();
      }
      for (let y = 0; y <= 560; y += 45) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(900, y);
        c.stroke();
      }
      for (let i = 0; i < 40; i++) {
        const x = rand() * 900,
          y = rand() * 560,
          h = 22 + rand() * 84,
          w = 18 + rand() * 34;
        c.fillStyle = i % 2 ? 'rgba(11,27,49,.88)' : 'rgba(31,68,92,.8)';
        c.fillRect(x, y, w, h);
        c.strokeStyle = 'rgba(105,226,255,.32)';
        c.strokeRect(x, y, w, h);
        c.fillStyle = 'rgba(110,224,255,.4)';
        for (let wy = y + 8; wy < y + h - 4; wy += 12) c.fillRect(x + 5, wy, 3, 4);
      }
      for (let i = 0; i < 36; i++) {
        const x = rand() * 900,
          y = rand() * 560;
        c.fillStyle = 'rgba(174,143,255,.65)';
        c.beginPath();
        c.arc(x, y, 1 + rand() * 2, 0, Math.PI * 2);
        c.fill();
      }
    } else {
      // Grasslands, alien groves, haunted woodland and custom frontiers.
      for (let i = 0; i < 440; i++) {
        const x = rand() * 900,
          y = rand() * 560,
          size = 2 + rand() * 9;
        c.strokeStyle = 'rgba(203,230,157,' + (0.12 + rand() * 0.2) + ')';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(x, y + size);
        c.lineTo(x - size * 0.35, y);
        c.moveTo(x, y + size);
        c.lineTo(x + size * 0.45, y - size * 0.2);
        c.stroke();
      }
      for (let i = 0; i < 34; i++) {
        const x = rand() * 900,
          y = rand() * 560,
          size = 10 + rand() * 14;
        const haunted =
          lowerId === 'haunted' || String(map?.biome).toLowerCase().includes('haunted');
        c.fillStyle = haunted ? '#253e3b' : lowerId === 'alien' ? '#347d65' : '#315b43';
        c.fillRect(x - 2, y, 4, size * 1.7);
        c.beginPath();
        c.arc(x, y - size * 0.3, size, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = haunted
          ? 'rgba(147,190,172,.35)'
          : lowerId === 'alien'
            ? 'rgba(132,255,198,.45)'
            : 'rgba(142,203,112,.35)';
        c.beginPath();
        c.arc(x - size * 0.35, y - size * 0.55, size * 0.48, 0, Math.PI * 2);
        c.fill();
        if (lowerId === 'alien') {
          c.shadowColor = '#8af5d2';
          c.shadowBlur = 12;
          c.fillStyle = '#9df7c9';
          c.beginPath();
          c.arc(x + size * 0.6, y - size, 2.5, 0, Math.PI * 2);
          c.fill();
          c.shadowBlur = 0;
        }
      }
      if (lowerId === 'space') {
        for (let i = 0; i < 110; i++) {
          const x = rand() * 900,
            y = rand() * 560;
          c.fillStyle = 'rgba(230,246,255,' + (0.2 + rand() * 0.65) + ')';
          c.fillRect(x, y, 1.5, 1.5);
        }
      }
    }

    (Array.isArray(map?.terrain) ? map.terrain : []).forEach((cell) => {
      if (
        !cell ||
        !Number.isFinite(cell.x) ||
        !Number.isFinite(cell.y) ||
        typeof cell.type !== 'string'
      )
        return;
      const colorsByType = {
        lava: ['#5b2925', '#ff9a60'],
        ice: ['#5b9db4', '#e0fbff'],
        water: ['#205d83', '#8ee9f6'],
        electric: ['#342c68', '#d5b1ff'],
        wind: ['#486b7a', '#d6f5f4'],
        energy: ['#755331', '#ffd16b'],
        blocked: ['#111f2c', '#53687c'],
      };
      const terrain = colorsByType[cell.type] || colorsByType.blocked;
      c.fillStyle = terrain[0];
      c.globalAlpha = 0.62;
      c.fillRect(cell.x, cell.y, 50, 50);
      c.globalAlpha = 0.95;
      c.strokeStyle = terrain[1];
      c.lineWidth = 1.5;
      c.strokeRect(cell.x + 2, cell.y + 2, 46, 46);
      c.globalAlpha = 1;
    });
    const vignette = c.createRadialGradient(450, 270, 90, 450, 270, 650);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,.27)');
    c.fillStyle = vignette;
    c.fillRect(0, 0, 900, 560);
    groundCache.set(id, surface);
    if (groundCache.size > 20) groundCache.delete(groundCache.keys().next().value);
    return surface;
  }

  function drawFallbackRoute(c, map) {
    const paths = mapPaths(map);
    paths.forEach((path, index) => {
      if (path.length < 2) return;
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      path.forEach((point, i) => (i ? c.lineTo(point[0], point[1]) : c.moveTo(point[0], point[1])));
      c.strokeStyle = 'rgba(0,0,0,.62)';
      c.lineWidth = 72;
      c.stroke();
      c.strokeStyle = index
        ? '#6c8191'
        : map.id === 'dunes'
          ? '#d8aa6d'
          : map.id === 'frozen'
            ? '#b9e3ec'
            : map.id === 'volcanic'
              ? '#a85b42'
              : map.id === 'neon' || map.id === 'space'
                ? '#3d6889'
                : '#9c9c70';
      c.lineWidth = 54;
      c.stroke();
      c.strokeStyle = 'rgba(255,250,219,.7)';
      c.lineWidth = 2;
      c.setLineDash([9, 12]);
      c.stroke();
      c.setLineDash([]);
      c.restore();
      const start = path[0],
        end = path[path.length - 1];
      [
        [start, 'IN ' + (index + 1), '#ffd16b'],
        [end, 'CORE', '#ff7185'],
      ].forEach(([point, label, color]) => {
        c.save();
        c.fillStyle = 'rgba(4,13,24,.9)';
        c.strokeStyle = color;
        c.lineWidth = 3;
        c.beginPath();
        c.arc(point[0], point[1], 14, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = color;
        c.font = '900 10px system-ui';
        c.textAlign = 'center';
        c.fillText(label, point[0], point[1] - 23);
        c.restore();
      });
    });
  }

  function showRendererError(error) {
    const key = String(error?.message || error || 'render-error');
    if (rendererErrors.has(key)) return;
    rendererErrors.add(key);
    console.error('[Tower Defense battlefield renderer]', error);
    if (typeof toast === 'function')
      toast(
        'A battlefield visual failed to load. Recovery rendering is active; see the browser console for details.',
        'bad'
      );
  }

  const baseCreateGround = VFX.createGround.bind(VFX);
  VFX.createGround = function (map) {
    const issue = validateMapData(map, WORLD_SIZE);
    if (issue) throw new Error('Invalid map "' + (map?.id || 'unknown') + '": ' + issue);
    const safeMap = { ...map, terrain: validTerrain(map.terrain) };
    try {
      return baseCreateGround(safeMap);
    } catch (error) {
      showRendererError(error);
      return drawRecoveryGround(safeMap);
    }
  };

  const baseDraw = VFX.draw.bind(VFX);
  VFX.draw = function () {
    mapDiagnostics.renderCalls++;
    const element = document.getElementById('battlefield');
    if (!element || !ctx || !game) {
      stampMapDiagnostics('waiting-for-canvas-or-game', game?.map || null);
      return;
    }
    const map = game.map;
    const issue = validateMapData(map, WORLD_SIZE);
    if (issue) {
      const error = new Error('Invalid selected map: ' + issue);
      showRendererError(error);
      stampMapDiagnostics('invalid-map', map, error);
      return;
    }
    try {
      baseDraw();
      mapDiagnostics.successfulFrames++;
      mapDiagnostics.backgroundDrawn = true;
      mapDiagnostics.terrainDrawn = true;
      mapDiagnostics.decorationsDrawn = true;
      mapDiagnostics.pathCount = mapPaths(map).length;
      mapDiagnostics.pathDrawn = mapDiagnostics.pathCount > 0;
      mapDiagnostics.terrainCount = validTerrain(map.terrain).length;
      stampMapDiagnostics('drawn', map);
    } catch (error) {
      showRendererError(error);
      try {
        const recovery = drawRecoveryGround({ ...map, terrain: validTerrain(map.terrain) });
        const sx = element.width / WORLD_SIZE.width;
        const sy = element.height / WORLD_SIZE.height;
        ctx.save();
        if (typeof ctx.setTransform === 'function') ctx.setTransform(sx, 0, 0, sy, 0, 0);
        ctx.clearRect(0, 0, WORLD_SIZE.width, WORLD_SIZE.height);
        ctx.drawImage(recovery, 0, 0, WORLD_SIZE.width, WORLD_SIZE.height);
        drawFallbackRoute(ctx, map);
        ctx.restore();
        mapDiagnostics.recoveryFrames++;
        mapDiagnostics.backgroundDrawn = true;
        mapDiagnostics.terrainDrawn = true;
        mapDiagnostics.decorationsDrawn = true;
        mapDiagnostics.pathCount = mapPaths(map).length;
        mapDiagnostics.pathDrawn = mapDiagnostics.pathCount > 0;
        mapDiagnostics.terrainCount = validTerrain(map.terrain).length;
        stampMapDiagnostics('recovered', map, error);
      } catch (recoveryError) {
        showRendererError(recoveryError);
        stampMapDiagnostics('render-failed', map, recoveryError);
      }
    }
  };

  function resizeBattlefieldCanvas() {
    const element = document.getElementById('battlefield');
    if (!element || !WORLD) return;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const contentWidth = element.clientWidth || rect.width;
    const contentHeight = element.clientHeight || rect.height;
    const fitScale = Math.min(contentWidth / WORLD.width, contentHeight / WORLD.height);
    const dpr = Math.max(1, Math.min(2.5, Number(window.devicePixelRatio) || 1));
    const pixelScale = fitScale * dpr;
    const pixelWidth = Math.max(1, Math.round(WORLD.width * pixelScale));
    const pixelHeight = Math.max(1, Math.round(WORLD.height * pixelScale));
    if (element.width !== pixelWidth || element.height !== pixelHeight) {
      element.width = pixelWidth;
      element.height = pixelHeight;
    }
    const drawingContext = element.getContext('2d');
    if (drawingContext && typeof drawingContext.setTransform === 'function') {
      drawingContext.setTransform(
        element.width / WORLD.width,
        0,
        0,
        element.height / WORLD.height,
        0,
        0
      );
    }
  }

  function queueResize() {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      resizeBattlefieldCanvas();
    });
  }

  function installBattlefieldResize() {
    const element = document.getElementById('battlefield');
    if (!element) return;
    resizeBattlefieldCanvas();
    if (typeof ResizeObserver !== 'undefined') {
      if (battlefieldObserver) battlefieldObserver.disconnect();
      battlefieldObserver = new ResizeObserver(queueResize);
      battlefieldObserver.observe(element);
      const shell = document.getElementById('canvas-shell');
      if (shell) battlefieldObserver.observe(shell);
    }
  }

  function towerById(id) {
    if (!id || !Array.isArray(TOWERS)) return null;
    return TOWERS.find((tower) => tower.id === id) || null;
  }

  function towerFromName(name) {
    const normalized = String(name || '')
      .trim()
      .toLowerCase();
    return TOWERS.find((tower) => String(tower.name).trim().toLowerCase() === normalized) || null;
  }

  function drawModelOnCanvas(target, id) {
    const definition = towerById(id);
    if (!definition || !target || typeof VFX.drawTower !== 'function') return false;
    const width = target.width || 144;
    const height = target.height || 144;
    const drawingContext = target.getContext('2d');
    if (!drawingContext) return false;
    const fit = fitTowerIcon(width, height);
    drawingContext.clearRect(0, 0, width, height);
    drawingContext.save();
    const background = drawingContext.createRadialGradient(
      width / 2,
      height / 2,
      2,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.62
    );
    background.addColorStop(0, 'rgba(116,214,233,.11)');
    background.addColorStop(1, 'rgba(8,20,34,0)');
    drawingContext.fillStyle = background;
    drawingContext.fillRect(0, 0, width, height);
    drawingContext.translate(fit.x, fit.y);
    drawingContext.scale(fit.scale, fit.scale);
    VFX.drawTower(drawingContext, {
      type: id,
      x: 0,
      y: 0,
      uid: -100000 - String(id).length,
      level: 3,
      evolved: false,
      rotation: 0,
      upgrades: { damage: 1, speed: 1, special: 1 },
      cooldown: 0,
      _vfx: { recoil: 0, heat: 0, idle: 0 },
    });
    drawingContext.restore();
    target.dataset.towerModelId = id;
    target.setAttribute('role', 'img');
    target.setAttribute('aria-label', definition.name + ' model');
    return true;
  }

  function identifyTowerForIcon(element) {
    const button = element.closest('[data-tower]');
    if (button?.dataset.tower && towerById(button.dataset.tower)) return button.dataset.tower;
    const namedHost = element.closest('.selected-title');
    if (namedHost) {
      const named = towerFromName(namedHost.querySelector('strong')?.textContent);
      if (named) return named.id;
    }
    const card = element.closest('.content-card');
    if (card) {
      const named = towerFromName(card.querySelector('h3')?.textContent);
      if (named) return named.id;
    }
    const parent = element.parentElement;
    if (parent?.dataset?.tower && towerById(parent.dataset.tower)) return parent.dataset.tower;
    return null;
  }

  function syncTowerIcons(root = document) {
    if (!root || !root.querySelectorAll) return;
    // Loadout cards list several tower names in one paragraph; turn those entries into fitted model previews.
    root.querySelectorAll('.content-card').forEach((card) => {
      if (card.querySelector('.loadout-tower-icons')) return;
      const paragraph = card.querySelector(':scope > p');
      if (!paragraph) return;
      const names = paragraph.textContent
        .split(' · ')
        .map((value) => value.trim())
        .filter(Boolean);
      if (!names.length || !names.every((value) => towerFromName(value) || towerById(value)))
        return;
      const strip = document.createElement('div');
      strip.className = 'loadout-tower-icons';
      names.forEach((value) => {
        const tower = towerFromName(value) || towerById(value);
        if (!tower) return;
        const badge = document.createElement('span');
        badge.className = 'mini-icon loadout-mini-icon';
        badge.dataset.tower = tower.id;
        badge.style.color = tower.color || '#6de5ef';
        badge.textContent = tower.icon || '';
        strip.appendChild(badge);
      });
      if (strip.childElementCount) card.insertBefore(strip, paragraph);
    });
    root
      .querySelectorAll('.mini-icon, .tower-badge, canvas.visual-tower-preview')
      .forEach((element) => {
        let id = element.dataset.towerModelId;
        if (!id) {
          if (element.matches('canvas.visual-tower-preview')) {
            const card = element.closest('.content-card');
            id = towerFromName(card?.querySelector('h3')?.textContent)?.id;
          } else {
            id = identifyTowerForIcon(element);
          }
        }
        if (!id || !towerById(id) || element.dataset.towerModelId === id) return;
        if (element.matches('canvas.visual-tower-preview')) {
          drawModelOnCanvas(element, id);
        } else {
          const iconCanvas = document.createElement('canvas');
          iconCanvas.width = 144;
          iconCanvas.height = 144;
          iconCanvas.className = 'tower-model-icon';
          element.replaceChildren(iconCanvas);
          element.dataset.towerModelId = id;
          element.style.setProperty('--tower-icon-color', towerById(id).color || '#6de5ef');
          element.title = towerById(id).name;
          drawModelOnCanvas(iconCanvas, id);
        }
      });
  }

  const originalRenderGame = renderGame;
  renderGame = function (...args) {
    const result = originalRenderGame.apply(this, args);
    installBattlefieldResize();
    // Paint the first frame immediately, rather than waiting for the first simulation tick.
    resizeBattlefieldCanvas();
    VFX.draw();
    requestAnimationFrame(() => {
      installBattlefieldResize();
      VFX.draw();
      syncTowerIcons(document);
    });
    return result;
  };

  for (const name of ['renderTowerList', 'renderCommandPanel', 'renderShop', 'renderCollection']) {
    const original = window[name] || globalThis[name];
    if (typeof original !== 'function') continue;
    const wrapped = function (...args) {
      const result = original.apply(this, args);
      requestAnimationFrame(() => syncTowerIcons(document));
      return result;
    };
    try {
      window[name] = wrapped;
    } catch (_) {}
  }

  function installIconObserver() {
    const root = document.getElementById('app');
    if (!root || typeof MutationObserver === 'undefined') return;
    if (iconObserver) iconObserver.disconnect();
    iconObserver = new MutationObserver((records) => {
      if (records.some((record) => record.addedNodes.length || record.removedNodes.length)) {
        requestAnimationFrame(() => syncTowerIcons(root));
      }
    });
    iconObserver.observe(root, { childList: true, subtree: true });
    syncTowerIcons(root);
  }

  function reportMapProblems() {
    if (!Array.isArray(MAPS)) return;
    MAPS.forEach((map) => {
      const issue = validateMapData(map, WORLD_SIZE);
      if (issue) console.error('[Tower Defense map data]', map?.id || '(missing id)', issue);
    });
  }

  const baseStartGame = startGame;
  startGame = function (mode = selectedMode, mapId = selectedMapId) {
    const requestedId = mapId || selectedMapId || MAPS[0]?.id;
    const selectedMap = MAPS.find((map) => map.id === requestedId);
    if (!selectedMap) {
      const message =
        'The selected map "' + requestedId + '" is not available. Choose another battlefield.';
      console.error('[Tower Defense map selection]', message);
      if (typeof toast === 'function') toast(message, 'bad');
      return null;
    }
    const issue = validateMapData(selectedMap, WORLD_SIZE);
    if (issue) {
      const message = 'The map "' + selectedMap.name + '" could not be loaded: ' + issue;
      console.error('[Tower Defense map selection]', message, selectedMap);
      if (typeof toast === 'function') toast(message, 'bad');
      return null;
    }
    selectedMapId = selectedMap.id;
    const result = baseStartGame.call(this, mode, selectedMap.id);
    if (game && game.map) {
      game.map = selectedMap;
      const title = document.getElementById('battle-title');
      if (title) title.textContent = selectedMap.name;
      installBattlefieldResize();
    }
    return result;
  };

  window.addEventListener('resize', queueResize, { passive: true });
  window.addEventListener('orientationchange', queueResize, { passive: true });
  window.addEventListener('pageshow', queueResize, { passive: true });
  if (typeof window.visualViewport !== 'undefined' && window.visualViewport) {
    window.visualViewport.addEventListener('resize', queueResize, { passive: true });
  }

  reportMapProblems();
  installIconObserver();
  requestAnimationFrame(() => {
    installBattlefieldResize();
    syncTowerIcons(document);
  });
})();
