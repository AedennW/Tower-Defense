// GAME SETUP
// Create the starting game state for the selected mode and map.
function createGame(mode, mapId) {
  const map = getMap(mapId);
  const challenge = mode === 'challenge';
  const lives = 20 + (meta.upgrades.health || 0) * 2;
  const starting = challenge ? 330 : 450 + (meta.upgrades.starting || 0) * 35;
  return {
    mode,
    modeLabel: mode === 'campaign' ? 'Campaign' : mode === 'endless' ? 'Endless' : 'Challenge',
    map,
    difficulty: challenge ? 'Hard' : 'Normal',
    targetWaves: mode === 'endless' ? Infinity : 20,
    wave: 0,
    waveActive: false,
    spawnQueue: [],
    spawnTimer: 0,
    enemies: [],
    towers: [],
    projectiles: [],
    effects: [],
    floating: [],
    coins: starting,
    lives,
    maxLives: lives,
    energy: 100 + (meta.upgrades.energy || 0) * 10,
    maxEnergy: 100 + (meta.upgrades.energy || 0) * 10,
    speed: 1,
    status: 'playing',
    selectedBuild: null,
    selectedTowerUid: null,
    selectedEnemyUid: null,
    selectedAbility: null,
    runKills: 0,
    runDamage: 0,
    runSpent: 0,
    runReward: 0,
    runBosses: 0,
    runStartLives: lives,
    lastWaveReward: 0,
    recentEvents: [],
    autoWave: false,
    time: 0,
    shake: 0,
    placementMessage: 'Select a tower, then click an open area to build.',
  };
}
// START A MATCH
// Load the selected map and display the battlefield.
function startGame(mode = selectedMode, mapId = selectedMapId) {
  selectedMode = mode;
  selectedMapId = mapId;
  game = createGame(mode, mapId);
  renderGame();
  toast(`${game.map.name} deployment ready. Build your defenses.`, 'good');
  playTone(520, 0.12, 'triangle');
}
// WAVE SYSTEM
// Start the next wave and prepare the enemies that will spawn.
function startWave() {
  if (!game || game.status !== 'playing' || game.waveActive) return;
  game.wave++;
  const count = Math.min(8 + Math.floor(game.wave * 1.65), game.mode === 'challenge' ? 18 : 34);
  const queue = [];
  for (let i = 0; i < count; i++) {
    let type = 'grunt';
    if (game.wave === 1) type = i % 4 === 0 ? 'runner' : 'grunt';
    else if (game.wave < 3) type = i % 3 === 0 ? 'runner' : i % 4 === 0 ? 'swarm' : 'grunt';
    else if (game.wave < 5) type = ['runner', 'grunt', 'swarm', 'brute', 'shield'][i % 5];
    else if (game.wave < 8)
      type = ['runner', 'brute', 'shield', 'regen', 'flyer', 'splitter'][i % 6];
    else
      type = ['brute', 'shield', 'regen', 'flyer', 'splitter', 'healer', 'saboteur', 'runner'][
        i % 8
      ];
    if (game.mode === 'challenge' && i % 4 === 0) type = 'brute';
    queue.push(type);
  }
  if (game.wave % 5 === 0 || (game.mode !== 'endless' && game.wave === game.targetWaves))
    queue.splice(Math.floor(queue.length * 0.65), 0, 'boss');
  game.spawnQueue = queue;
  game.spawnTimer = 0.25;
  game.waveActive = true;
  game.lastWaveReward = 0;
  const waveButton = document.getElementById('wave-button');
  if (waveButton) waveButton.disabled = true;
  const battleStatus = document.getElementById('battle-status');
  if (battleStatus) battleStatus.textContent = `Wave ${game.wave} incoming`;
  game.floating.push({
    x: 450,
    y: 42,
    text: `WAVE ${game.wave}`,
    color: '#ffe08a',
    life: 1.8,
    max: 1.8,
    size: 22,
  });
  toast(`Wave ${game.wave} started · ${queue.length} hostiles detected.`);
  playTone(260, 0.22, 'sawtooth');
  syncHud();
}
// ENEMY SPAWNING
// Create one enemy at the beginning of its selected path.
function spawnEnemy(type) {
  const def = ENEMIES[type] || ENEMIES.grunt;
  const scale = 1 + (game.wave - 1) * 0.115;
  const hp = Math.round(def.hp * scale * (game.mode === 'challenge' ? 1.16 : 1));
  const start = game.map.path[0];
  const enemy = {
    uid: nextEntityId++,
    type,
    x: start[0],
    y: start[1],
    waypoint: 1,
    hp,
    maxHp: hp,
    speed: def.speed * (1 + Math.min(game.wave, 16) * 0.014),
    armor: def.armor,
    shield: def.shield || 0,
    maxShield: def.shield || 0,
    reward: Math.round(def.reward * (1 + game.wave * 0.045)),
    slow: 0,
    burn: 0,
    burnDps: 0,
    poison: 0,
    poisonDps: 0,
    regeneration: def.regen || 0,
    progress: 0,
    alive: true,
    boss: !!def.boss,
    phase: 1,
    flash: 0,
  };
  if (enemy.boss) {
    enemy.hp = Math.round(hp * 1.4);
    enemy.maxHp = enemy.hp;
    enemy.armor += 2;
    game.runBosses++;
  }
  game.enemies.push(enemy);
}

function pointSegmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax,
    dy = by - ay;
  const length = dx * dx + dy * dy;
  if (!length) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / length));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function distanceToPath(x, y) {
  let best = Infinity;
  const p = game.map.path;
  for (let i = 0; i < p.length - 1; i++)
    best = Math.min(best, pointSegmentDistance(x, y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]));
  return best;
}
function validPlacement(x, y) {
  if (x < 34 || x > WORLD.width - 34 || y < 34 || y > WORLD.height - 34)
    return 'Outside the build zone.';
  if (distanceToPath(x, y) < 43) return 'Too close to the enemy route.';
  if (game.towers.some((t) => Math.hypot(t.x - x, t.y - y) < 39)) return 'Towers need more space.';
  return '';
}
function placeTower(type, x, y) {
  const def = getTower(type);
  if (!def || !meta.unlocked.includes(type)) return;
  const error = validPlacement(x, y);
  if (error) {
    game.placementMessage = error;
    toast(error, 'bad');
    playTone(130, 0.06, 'square');
    return;
  }
  if (game.coins < def.cost) {
    toast('Not enough match credits for that tower.', 'bad');
    return;
  }
  game.coins -= def.cost;
  game.runSpent += def.cost;
  meta.stats.creditsSpent += def.cost;
  meta.stats.towersBuilt++;
  const tower = {
    uid: nextEntityId++,
    type,
    x,
    y,
    level: 1,
    invested: def.cost,
    cooldown: 0.2,
    upgrades: { damage: 0, speed: 0, special: 0 },
    targeting: 'First',
    rotation: 0,
    evolved: false,
  };
  game.towers.push(tower);
  game.selectedTowerUid = tower.uid;
  game.selectedEnemyUid = null;
  game.selectedBuild = null;
  game.effects.push({ type: 'build', x, y, life: 0.5, max: 0.5, color: def.color });
  renderTowerList();
  renderCommandPanel();
  game.placementMessage = `${def.name} deployed.`;
  toast(`${def.name} deployed.`, 'good');
  playTone(390, 0.08, 'triangle');
  syncHud();
}
function getTowerStats(tower) {
  const d = getTower(tower.type),
    u = tower.upgrades;
  const global = 1 + (meta.upgrades.damage || 0) * 0.04;
  let damage = d.damage * (1 + u.damage * 0.28) * global;
  let rate = d.rate * (1 + u.speed * 0.22);
  let range = d.range * (1 + u.special * 0.07);
  if (tower.evolved) {
    damage *= 1.45;
    rate *= 1.18;
    range *= 1.08;
  }
  const support = game.towers.some(
    (other) =>
      other.type === 'support' &&
      other.uid !== tower.uid &&
      Math.hypot(other.x - tower.x, other.y - tower.y) <= getTower('support').range
  );
  if (support) rate *= 1.22;
  return { damage, rate, range, support };
}
function upgradeCost(tower, branch) {
  const level = tower.upgrades[branch];
  return Math.round(
    getTower(tower.type).cost * (0.48 + level * 0.5) * (branch === 'special' ? 1.15 : 1)
  );
}
function upgradeDescription(branch, lvl) {
  if (lvl >= 3) return 'Branch fully researched.';
  return branch === 'damage'
    ? [
        'Increase damage by 28%.',
        'Piercing calibration adds another 28% damage.',
        'Overcharged barrel adds another 28% damage.',
      ][lvl]
    : branch === 'speed'
      ? [
          'Increase firing rate by 22%.',
          'Optimize cycling for another 22%.',
          'Install rapid-feed systems for another 22%.',
        ][lvl]
      : [
          'Increase range by 7%.',
          'Improve targeting sensors and range by 7%.',
          'Unlock an advanced platform modifier and range.',
        ][lvl];
}
function upgradeTower(branch) {
  const tower = game.towers.find((t) => t.uid === game.selectedTowerUid);
  if (!tower) return;
  const level = tower.upgrades[branch];
  if (level >= 3) return;
  const cost = upgradeCost(tower, branch);
  if (game.coins < cost) {
    toast('Not enough match credits.', 'bad');
    return;
  }
  game.coins -= cost;
  game.runSpent += cost;
  meta.stats.creditsSpent += cost;
  meta.stats.upgrades++;
  tower.invested += cost;
  tower.upgrades[branch]++;
  tower.level++;
  if (branch === 'special' && tower.upgrades.special === 3) tower.evolved = true;
  game.effects.push({
    type: 'upgrade',
    x: tower.x,
    y: tower.y,
    life: 0.8,
    max: 0.8,
    color: getTower(tower.type).color,
  });
  renderCommandPanel();
  syncHud();
  saveMeta();
  toast(`${getTower(tower.type).name} upgraded.`, 'good');
  playTone(640, 0.12, 'triangle');
  checkAchievements();
}
function getRefundRate() {
  return Math.min(0.8, 0.55 + (meta.upgrades.refund || 0) * 0.03);
}
function sellTower() {
  const index = game.towers.findIndex((t) => t.uid === game.selectedTowerUid);
  if (index < 0) return;
  const tower = game.towers[index],
    refund = Math.floor(tower.invested * getRefundRate());
  game.coins += refund;
  game.towers.splice(index, 1);
  game.selectedTowerUid = null;
  meta.stats.towersSold++;
  game.floating.push({
    x: tower.x,
    y: tower.y,
    text: `+${refund}`,
    color: '#ffd16b',
    life: 1,
    max: 1,
    size: 15,
  });
  renderTowerList();
  renderCommandPanel();
  syncHud();
  toast(`Platform salvaged for ${refund} credits.`);
  playTone(230, 0.1, 'triangle');
}
function cycleTargeting() {
  const tower = game.towers.find((t) => t.uid === game.selectedTowerUid);
  if (!tower) return;
  const i = TARGETING.indexOf(tower.targeting);
  tower.targeting = TARGETING[(i + 1) % TARGETING.length];
  renderCommandPanel();
  toast(`Targeting set to ${tower.targeting}.`);
}

function chooseTarget(tower, range) {
  const candidates = game.enemies.filter(
    (e) => e.hp > 0 && Math.hypot(e.x - tower.x, e.y - tower.y) <= range
  );
  if (!candidates.length) return null;
  const mode = tower.targeting;
  candidates.sort((a, b) => {
    if (mode === 'First') return b.progress - a.progress;
    if (mode === 'Last') return a.progress - b.progress;
    if (mode === 'Strongest') return b.hp - a.hp;
    if (mode === 'Weakest') return a.hp - b.hp;
    if (mode === 'Fastest') return b.speed - a.speed;
    if (mode === 'Boss Priority') return Number(b.boss) - Number(a.boss) || b.progress - a.progress;
    return b.progress - a.progress;
  });
  return candidates[0];
}
function fireTower(tower, dt) {
  const def = getTower(tower.type),
    stats = getTowerStats(tower);
  if (def.id === 'support') return;
  tower.cooldown -= dt;
  if (tower.cooldown > 0) return;
  const target = chooseTarget(tower, stats.range);
  if (!target) return;
  tower.cooldown = 1 / Math.max(0.08, stats.rate);
  tower.rotation = Math.atan2(target.y - tower.y, target.x - tower.x);
  if (def.projectile === 'flame') {
    applyDamage(target, stats.damage, 'fire', tower);
    target.burn = 2.4;
    target.burnDps = def.burn * (1 + tower.upgrades.special * 0.25);
    return;
  }
  if (def.projectile === 'arc') {
    let hit = target;
    let count = 0;
    const visited = new Set();
    while (hit && count < (def.chain || 3)) {
      visited.add(hit.uid);
      applyDamage(hit, stats.damage * (1 - count * 0.18), 'electric', tower);
      game.effects.push({
        type: 'beam',
        x: tower.x,
        y: tower.y,
        x2: hit.x,
        y2: hit.y,
        life: 0.16,
        max: 0.16,
        color: def.color,
      });
      count++;
      const last = hit;
      hit = game.enemies
        .filter(
          (e) => !visited.has(e.uid) && e.hp > 0 && Math.hypot(e.x - last.x, e.y - last.y) < 92
        )
        .sort(
          (a, b) => Math.hypot(a.x - last.x, a.y - last.y) - Math.hypot(b.x - last.x, b.y - last.y)
        )[0];
    }
    return;
  }
  const speed =
    def.projectile === 'laser'
      ? 900
      : def.projectile === 'drone'
        ? 360
        : def.projectile === 'shell'
          ? 245
          : 420;
  game.projectiles.push({
    uid: nextEntityId++,
    type: def.projectile,
    x: tower.x,
    y: tower.y,
    target: target.uid,
    lastX: target.x,
    lastY: target.y,
    speed,
    damage: stats.damage,
    damageType: def.damageType,
    splash: def.splash || 0,
    slow: def.slow || 0,
    poison: def.poison || 0,
    from: tower.uid,
    life: 3,
    color: def.color,
    pierce: def.pierce || 0,
  });
  if (def.projectile === 'laser') playTone(760, 0.035, 'sawtooth', 0.012);
}
