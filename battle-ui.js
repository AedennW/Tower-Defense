// MAIN GAME UPDATE
// Update the match, move units, and check whether the current wave is complete.
function updateGame(dt) {
  if (!game || game.status !== 'playing') return;
  const step = dt * game.speed;
  game.time += step;
  game.energy = Math.min(game.maxEnergy, game.energy + 2.6 * step);
  if (game.waveActive && game.spawnQueue.length) {
    game.spawnTimer -= step;
    if (game.spawnTimer <= 0) {
      spawnEnemy(game.spawnQueue.shift());
      game.spawnTimer = 0.82 + Math.random() * 0.26;
    }
  }
  for (const tower of game.towers) fireTower(tower, step);
  updateProjectiles(step);
  updateEnemies(step);
  if (game.status !== 'playing') return;
  if (game.mode === 'endless') meta.bestEndless = Math.max(meta.bestEndless, game.wave);
  for (const effect of game.effects) effect.life -= step;
  game.effects = game.effects.filter((e) => e.life > 0);
  for (const item of game.floating) {
    item.life -= step;
    item.y -= step * 18;
  }
  game.floating = game.floating.filter((e) => e.life > 0);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - step);
  if (game.waveActive && game.spawnQueue.length === 0 && game.enemies.length === 0) {
    game.waveActive = false;
    const reward = 28 + game.wave * 7;
    game.coins += reward;
    game.lastWaveReward = reward;
    meta.stats.waves++;
    game.energy = Math.min(game.maxEnergy, game.energy + 12);
    meta.xp += 18 + game.wave * 3;
    checkLevelUp();
    game.floating.push({
      x: 450,
      y: 45,
      text: `WAVE CLEAR +${reward}`,
      color: '#8af0b3',
      life: 1.5,
      max: 1.5,
      size: 18,
    });
    toast(`Wave ${game.wave} cleared · ${reward} bonus credits.`, 'good');
    playTone(560, 0.12, 'triangle');
    if (game.mode !== 'endless' && game.wave >= game.targetWaves) {
      endGame(true);
      return;
    }
    saveMeta();
    checkAchievements();
  }
}
// MATCH RESULTS
// Save the rewards and show the correct victory or defeat screen.
function endGame(won) {
  if (!game || game.status !== 'playing') return;
  game.status = won ? 'won' : 'lost';
  game.speed = 1;
  if (won) {
    const reward = 160 + game.wave * 24 + game.runKills * 2;
    game.runReward = reward;
    meta.credits += reward;
    meta.stats.creditsEarned += reward;
    meta.stats.missions++;
    meta.research += 12 + Math.floor(game.wave / 2);
    meta.xp += 100 + game.wave * 12;
    checkLevelUp();
    if (!meta.mapsWon.includes(game.map.id)) meta.mapsWon.push(game.map.id);
    if (!meta.wins.includes(game.mode)) meta.wins.push(game.mode);
    if (game.lives === game.runStartLives) unlockAchievement('perfect');
    if (game.mode === 'endless') meta.bestEndless = Math.max(meta.bestEndless, game.wave);
    unlockAchievement('win_1');
    if (meta.mapsWon.length >= 3) unlockAchievement('three_maps');
    toast(`Mission complete. ${reward} career credits secured.`, 'good');
  } else {
    const consolation = 20 + game.runKills;
    meta.credits += consolation;
    meta.stats.creditsEarned += consolation;
    game.runReward = consolation;
    meta.xp += Math.floor(game.wave * 5);
    checkLevelUp();
    toast('Mission failed. A small debrief reward was added to your profile.', 'bad');
  }
  if (game.mode === 'endless') meta.bestEndless = Math.max(meta.bestEndless, game.wave);
  saveMeta();
  renderOverlay();
  syncHud();
}
function checkLevelUp() {
  while (meta.xp >= meta.level * 140) {
    meta.xp -= meta.level * 140;
    meta.level++;
    meta.credits += 100 + meta.level * 15;
    meta.research += 5;
    toast(`Commander promoted to level ${meta.level}!`, 'good');
    playTone(820, 0.18, 'triangle');
  }
}
function unlockAchievement(id) {
  if (meta.achievements.includes(id)) return;
  const item = ACHIEVEMENTS.find((a) => a.id === id);
  if (!item) return;
  meta.achievements.push(id);
  meta.credits += item.reward;
  meta.stats.creditsEarned += item.reward;
  toast(`Achievement unlocked: ${item.name} · +${item.reward} credits`, 'good');
  playTone(900, 0.16, 'triangle');
  saveMeta();
}
function checkAchievements() {
  if (meta.stats.waves >= 1) unlockAchievement('first_wave');
  if (meta.stats.towersBuilt >= 10) unlockAchievement('tower_10');
  if (meta.stats.bosses > 0) unlockAchievement('boss_1');
  if (game?.wave >= 10) unlockAchievement('wave_10');
  if (meta.stats.creditsSpent >= 1000) unlockAchievement('spend_1000');
  if (meta.stats.kills >= 250) unlockAchievement('kill_250');
  if (meta.stats.upgrades >= 5) unlockAchievement('upgrade_5');
  if (game?.mode === 'endless' && game.wave >= 12) unlockAchievement('endless_12');
  if (meta.stats.creditsEarned >= 5000) unlockAchievement('million');
}

function activateAbility(id, x = null, y = null) {
  if (!game || game.status !== 'playing') return;
  const cost = { meteor: 35, freeze: 30, repair: 25 }[id];
  if (game.energy < cost) {
    toast('Not enough energy.', 'bad');
    return;
  }
  if (id === 'meteor' && (x === null || y === null)) {
    game.selectedAbility = 'meteor';
    toast('Select an impact point on the battlefield.');
    renderOverlay();
    renderAbilitiesState();
    return;
  }
  game.energy -= cost;
  game.selectedAbility = null;
  if (id === 'meteor') {
    for (const enemy of game.enemies) {
      const d = Math.hypot(enemy.x - x, enemy.y - y);
      if (d < 130) applyDamage(enemy, 175 * (1 - d / 160), 'explosive');
    }
    game.effects.push({ type: 'meteor', x, y, life: 0.65, max: 0.65, color: '#ff9c66' });
    game.shake = 0.22;
    toast('Meteor strike deployed.');
    playTone(110, 0.3, 'sawtooth');
  } else if (id === 'freeze') {
    for (const enemy of game.enemies) {
      enemy.slow = Math.max(enemy.slow, 3.8);
      enemy.baseSpeed ??= enemy.speed;
      enemy.speed *= 0.45;
    }
    game.effects.push({ type: 'freeze', x: 450, y: 280, life: 0.5, max: 0.5, color: '#85e8ff' });
    toast('Time lock active for 3.8 seconds.');
    playTone(370, 0.2, 'sine');
  } else if (id === 'repair') {
    const amount = Math.min(5, game.maxLives - game.lives);
    game.lives += amount;
    toast(amount ? `Objective repaired by ${amount} HP.` : 'Objective health is already full.');
    playTone(650, 0.12, 'sine');
  }
  syncHud();
  renderAbilitiesState();
}
function renderAbilitiesState() {
  document.querySelectorAll('.ability-button').forEach((btn) => {
    const id = btn.dataset.ability;
    btn.classList.toggle('selected', game?.selectedAbility === id);
    btn.classList.toggle(
      'ready',
      !!game && game.energy >= { meteor: 35, freeze: 30, repair: 25 }[id]
    );
  });
}
function onCanvasMove(event) {
  if (!canvas || !game) return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * WORLD.width;
  pointer.y = ((event.clientY - rect.top) / rect.height) * WORLD.height;
  pointer.inside = true;
}
function onCanvasClick(event) {
  if (!canvas || !game || game.status !== 'playing') return;
  onCanvasMove(event);
  const x = pointer.x,
    y = pointer.y;
  if (game.selectedAbility === 'meteor') {
    activateAbility('meteor', x, y);
    return;
  }
  const enemy = [...game.enemies]
    .reverse()
    .find((e) => e.hp > 0 && Math.hypot(e.x - x, e.y - y) < e.radius + 10);
  if (enemy) {
    game.selectedEnemyUid = enemy.uid;
    game.selectedTowerUid = null;
    game.selectedBuild = null;
    renderTowerList();
    renderCommandPanel();
    return;
  }
  const tower = [...game.towers].reverse().find((t) => Math.hypot(t.x - x, t.y - y) < 20);
  if (tower) {
    game.selectedTowerUid = tower.uid;
    game.selectedEnemyUid = null;
    game.selectedBuild = null;
    renderTowerList();
    renderCommandPanel();
    return;
  }
  if (game.selectedBuild) {
    placeTower(game.selectedBuild, x, y);
    return;
  }
  game.selectedTowerUid = null;
  game.selectedEnemyUid = null;
  renderCommandPanel();
}

// HUD UPDATE
// Keep the wave counter, credits, health, energy, and buttons in sync.
function syncHud() {
  if (!game) return;
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set('hud-wave', `${game.wave} / ${game.targetWaves === Infinity ? '∞' : game.targetWaves}`);
  set('hud-health', `${game.lives} / ${game.maxLives}`);
  set('hud-credits', money(game.coins));
  set('hud-energy', `${Math.floor(game.energy)} / ${game.maxEnergy}`);
  set('hud-enemies', `${game.enemies.length + game.spawnQueue.length}`);
  set('battle-status', game.waveActive ? `Wave ${game.wave} in progress` : 'Prepare your defenses');
  const waveBtn = document.getElementById('wave-button');
  if (waveBtn) {
    waveBtn.disabled = game.waveActive || game.status !== 'playing';
    waveBtn.textContent = game.wave === 0 ? '▶ Start wave' : '▶ Next wave';
  }
  const towerCount = document.getElementById('tower-count');
  if (towerCount) towerCount.textContent = `${game.towers.length} placed`;
  renderAbilitiesState();
}
