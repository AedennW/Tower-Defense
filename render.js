function drawBattlefield() {
  if (!ctx || !game) return;
  const c = ctx,
    w = WORLD.width,
    h = WORLD.height,
    map = game.map;
  c.save();
  if (game.shake > 0 && meta.settings.shake !== false && !meta.settings.reducedMotion) {
    const mag = game.shake * 17;
    c.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  const gradient = c.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(
    0,
    map.id === 'dunes' ? '#765232' : map.id === 'neon' ? '#112f50' : '#1e593c'
  );
  gradient.addColorStop(
    1,
    map.id === 'dunes' ? '#44352c' : map.id === 'neon' ? '#192746' : '#153c38'
  );
  c.fillStyle = gradient;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 0.12;
  c.strokeStyle = '#c4f3e8';
  c.lineWidth = 1;
  for (let x = 0; x < w; x += 45) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, h);
    c.stroke();
  }
  for (let y = 0; y < h; y += 45) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }
  c.globalAlpha = 1;
  drawScenery(c, map);
  c.beginPath();
  map.path.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 58;
  c.strokeStyle = 'rgba(4,13,23,.5)';
  c.stroke();
  c.beginPath();
  map.path.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 47;
  c.strokeStyle = map.id === 'dunes' ? '#b98a57' : map.id === 'neon' ? '#496783' : '#74915b';
  c.stroke();
  c.beginPath();
  map.path.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 2;
  c.setLineDash([9, 11]);
  c.strokeStyle = 'rgba(255,239,195,.35)';
  c.stroke();
  c.setLineDash([]);
  const start = map.path[0],
    end = map.path[map.path.length - 1];
  drawMarker(c, start[0], start[1], 'IN', '#ffd16b');
  drawMarker(c, end[0], end[1], 'CORE', '#ff6d85');
  const selected = game.towers.find((t) => t.uid === game.selectedTowerUid);
  if (selected) {
    const r = getTowerStats(selected).range;
    c.beginPath();
    c.arc(selected.x, selected.y, r, 0, Math.PI * 2);
    c.fillStyle = 'rgba(55,217,232,.075)';
    c.fill();
    c.strokeStyle = 'rgba(55,217,232,.52)';
    c.lineWidth = 1.5;
    c.setLineDash([6, 5]);
    c.stroke();
    c.setLineDash([]);
  }
  for (const t of game.towers) drawTower(c, t);
  for (const p of game.projectiles) {
    c.save();
    c.shadowBlur = 12;
    c.shadowColor = p.color;
    c.fillStyle = p.color;
    c.beginPath();
    c.arc(p.x, p.y, p.type === 'shell' ? 5 : 3.5, 0, Math.PI * 2);
    c.fill();
    if (p.type === 'laser') {
      c.strokeStyle = p.color;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - 12, p.y + 3);
      c.stroke();
    }
    c.restore();
  }
  for (const e of game.enemies) drawEnemy(c, e);
  for (const fx of game.effects) drawEffect(c, fx);
  for (const item of game.floating) drawFloating(c, item);
  if (pointer.inside && game.selectedBuild) {
    const def = getTower(game.selectedBuild),
      error = validPlacement(pointer.x, pointer.y),
      valid = !error;
    c.save();
    c.globalAlpha = 0.75;
    c.beginPath();
    c.arc(pointer.x, pointer.y, def.range, 0, Math.PI * 2);
    c.fillStyle = valid ? 'rgba(99,230,165,.075)' : 'rgba(255,102,126,.08)';
    c.fill();
    c.strokeStyle = valid ? '#63e6a5' : '#ff667e';
    c.setLineDash([7, 5]);
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 1;
    c.beginPath();
    c.arc(pointer.x, pointer.y, 15, 0, Math.PI * 2);
    c.fillStyle = valid ? 'rgba(99,230,165,.22)' : 'rgba(255,102,126,.22)';
    c.fill();
    c.strokeStyle = valid ? '#63e6a5' : '#ff667e';
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }
  if (game.selectedAbility === 'meteor' && pointer.inside) {
    c.save();
    c.beginPath();
    c.arc(pointer.x, pointer.y, 130, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,139,91,.09)';
    c.fill();
    c.strokeStyle = '#ff9a69';
    c.setLineDash([7, 4]);
    c.stroke();
    c.setLineDash([]);
    c.restore();
  }
  c.restore();
}
function drawScenery(c, map) {
  const seed = map.id === 'meadow' ? 1 : map.id === 'dunes' ? 2 : 3;
  for (let i = 0; i < 24; i++) {
    const x = ((i * 137 + seed * 51) % 870) + 15,
      y = ((i * 83 + seed * 37) % 520) + 20;
    if (distanceToPath(x, y) < 48) continue;
    c.save();
    c.globalAlpha = 0.25;
    if (map.id === 'meadow') {
      c.fillStyle = i % 2 ? '#8bbd72' : '#245e4c';
      c.beginPath();
      c.arc(x, y, 8 + (i % 4) * 2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#a2b67b';
      c.fillRect(x - 2, y + 5, 4, 10);
    } else if (map.id === 'dunes') {
      c.fillStyle = i % 2 ? '#dca85e' : '#8a633f';
      c.beginPath();
      c.ellipse(x, y, 16 + (i % 3) * 6, 5, 0, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = i % 2 ? '#46b9d7' : '#956be0';
      c.fillRect(x - 8, y - 10, 16, 22);
      c.fillStyle = '#c9f7ff';
      c.fillRect(x - 4, y - 5, 3, 4);
      c.fillRect(x + 2, y - 5, 3, 4);
    }
    c.restore();
  }
}
function drawMarker(c, x, y, label, color) {
  c.save();
  c.beginPath();
  c.arc(x, y, 14, 0, Math.PI * 2);
  c.fillStyle = 'rgba(3,13,25,.78)';
  c.fill();
  c.strokeStyle = color;
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = color;
  c.font = 'bold 9px system-ui';
  c.textAlign = 'center';
  c.fillText(label, x, y - 22);
  c.restore();
}
function drawTower(c, t) {
  const def = getTower(t.type),
    selected = t.uid === game.selectedTowerUid;
  c.save();
  c.translate(t.x, t.y);
  c.rotate(t.rotation || 0);
  c.shadowColor = 'rgba(0,0,0,.45)';
  c.shadowBlur = 9;
  c.shadowOffsetY = 5;
  c.fillStyle = '#0b1d30';
  c.strokeStyle = selected ? '#efffff' : 'rgba(185,223,239,.5)';
  c.lineWidth = selected ? 2.3 : 1.2;
  c.beginPath();
  c.roundRect(-17, -14, 34, 29, 7);
  c.fill();
  c.stroke();
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.fillStyle = def.color;
  c.globalAlpha = 0.85;
  c.beginPath();
  c.arc(0, 0, 9, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;
  c.fillStyle = '#e4f6ff';
  c.fillRect(2, -3, 18, 6);
  c.fillStyle = def.color;
  c.fillRect(13, -2, 8, 4);
  c.rotate(-(t.rotation || 0));
  c.fillStyle = '#eaf8ff';
  c.font = 'bold 9px system-ui';
  c.textAlign = 'center';
  c.fillText(t.level > 1 ? `L${t.level}` : '', 0, 27);
  if (def.id === 'support') {
    c.strokeStyle = 'rgba(255,211,107,.55)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(0, 0, 24 + Math.sin(game.time * 3) * 2, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
}
function drawEnemy(c, e) {
  const def = ENEMIES[e.type];
  c.save();
  c.translate(e.x, e.y);
  c.shadowColor = def.color;
  c.shadowBlur = e.boss ? 17 : 8;
  c.fillStyle = e.flash > 0 ? '#ffffff' : def.color;
  c.beginPath();
  c.arc(0, 0, e.radius, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = e.boss ? '#ffe4e9' : 'rgba(8,20,37,.85)';
  c.lineWidth = e.boss ? 3 : 2;
  c.stroke();
  if (e.boss) {
    c.strokeStyle = 'rgba(255,224,138,.8)';
    c.beginPath();
    c.arc(0, 0, e.radius + 5, -Math.PI / 2, Math.PI * 1.5);
    c.stroke();
  } else {
    c.fillStyle = 'rgba(6,17,31,.7)';
    c.beginPath();
    c.arc(-3, -2, 2.2, 0, Math.PI * 2);
    c.arc(4, -2, 2.2, 0, Math.PI * 2);
    c.fill();
  }
  if (e.shield > 0) {
    c.strokeStyle = 'rgba(117,220,255,.85)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, e.radius + 4, 0, Math.PI * 2);
    c.stroke();
  }
  if (meta.settings.healthBars && (e.hp < e.maxHp || e.boss)) {
    const width = e.boss ? 58 : 30,
      ratio = Math.max(0, e.hp / e.maxHp);
    c.fillStyle = 'rgba(4,12,23,.8)';
    c.fillRect(-width / 2, -e.radius - 10, width, 4);
    c.fillStyle = e.boss ? '#ff657e' : '#72e7a2';
    c.fillRect(-width / 2, -e.radius - 10, width * ratio, 4);
  }
  c.restore();
}
function drawEffect(c, fx) {
  if (meta.settings.particles === false) return;
  const progress = 1 - fx.life / fx.max;
  c.save();
  c.globalAlpha = Math.max(0, fx.life / fx.max);
  if (fx.type === 'beam') {
    c.strokeStyle = fx.color;
    c.lineWidth = 3;
    c.shadowBlur = 12;
    c.shadowColor = fx.color;
    c.beginPath();
    c.moveTo(fx.x, fx.y);
    c.lineTo(fx.x2, fx.y2);
    c.stroke();
  } else {
    const radius =
      (fx.type === 'meteor' ? 130 : fx.type === 'freeze' ? 75 : fx.type === 'burst' ? 35 : 24) *
      progress;
    c.strokeStyle = fx.color;
    c.lineWidth = 3;
    c.shadowBlur = 12;
    c.shadowColor = fx.color;
    c.beginPath();
    c.arc(fx.x, fx.y, Math.max(4, radius), 0, Math.PI * 2);
    c.stroke();
    if (fx.type === 'build' || fx.type === 'upgrade') {
      c.fillStyle = fx.color;
      c.globalAlpha = 0.16;
      c.beginPath();
      c.arc(fx.x, fx.y, radius, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
}
function drawFloating(c, item) {
  c.save();
  c.globalAlpha = Math.max(0, item.life / item.max);
  c.fillStyle = item.color;
  c.font = `900 ${item.size || 12}px system-ui`;
  c.textAlign = 'center';
  c.shadowColor = '#06111f';
  c.shadowBlur = 4;
  c.fillText(item.text, item.x, item.y);
  c.restore();
}
const TDU_LOOP_DIAGNOSTICS = {
  frames: 0,
  updates: 0,
  draws: 0,
  updateErrors: 0,
  drawErrors: 0,
  lastError: null,
};
window.TDU_LOOP_DIAGNOSTICS = TDU_LOOP_DIAGNOSTICS;
const tduLoopReportedErrors = new Set();
function reportLoopError(phase, error) {
  const message = String(error?.stack || error?.message || error || 'Unknown runtime error');
  TDU_LOOP_DIAGNOSTICS.lastError = { phase, message };
  const key = phase + ':' + message;
  if (!tduLoopReportedErrors.has(key)) {
    tduLoopReportedErrors.add(key);
    console.error('[Tower Defense ' + phase + ' loop error]', error);
  }
  const board = typeof canvas !== 'undefined' ? canvas : document.getElementById('battlefield');
  if (board?.dataset)
    board.dataset[phase === 'update' ? 'gameUpdateStatus' : 'mapDrawStatus'] = 'error';
}
function loop(timestamp) {
  try {
    const raw = lastFrame ? Math.min(0.05, (timestamp - lastFrame) / 1000) : 0;
    lastFrame = timestamp;
    TDU_LOOP_DIAGNOSTICS.frames++;
    if (screen === 'game' && game) {
      if (game.status === 'playing') {
        try {
          updateGame(raw);
          TDU_LOOP_DIAGNOSTICS.updates++;
          if (canvas?.dataset) canvas.dataset.gameUpdateStatus = 'ok';
        } catch (error) {
          TDU_LOOP_DIAGNOSTICS.updateErrors++;
          reportLoopError('update', error);
        }
      }
      // Draw even when an unrelated simulation or interface update fails.
      try {
        drawBattlefield();
        TDU_LOOP_DIAGNOSTICS.draws++;
        if (canvas?.dataset) canvas.dataset.mapDrawStatus = 'ok';
      } catch (error) {
        TDU_LOOP_DIAGNOSTICS.drawErrors++;
        reportLoopError('draw', error);
      }
      try {
        syncHudIfNeeded();
      } catch (error) {
        reportLoopError('hud', error);
      }
    }
  } catch (error) {
    reportLoopError('loop', error);
  } finally {
    requestAnimationFrame(loop);
  }
}
let hudClock = 0;
function syncHudIfNeeded() {
  hudClock += 1;
  if (hudClock % 10 === 0) syncHud();
}
