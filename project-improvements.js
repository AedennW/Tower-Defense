/* Focused gameplay and presentation repairs layered over the existing game systems. */
(() => {
  'use strict';

  // WAVE CONFIGURATION
  // Each playable map uses a separate twenty-wave enemy profile.
  const MIN_WAVES = 20;
  const WAVE_PROFILES = {
    meadow: [
      ['runner', 'grunt'],
      ['runner', 'swarm', 'grunt'],
      ['grunt', 'brute', 'swarm'],
      ['shield', 'regen', 'runner'],
      ['brute', 'shield', 'flyer'],
      ['splitter', 'healer', 'runner'],
      ['saboteur', 'brute', 'shield'],
      ['flyer', 'splitter', 'regen'],
      ['juggernaut', 'healerelite', 'runner'],
      ['swarmqueen', 'swarm', 'flyer'],
      ['shieldedelite', 'splitterelite', 'brute'],
      ['mechguard', 'healerelite', 'saboteur'],
      ['titan', 'regen', 'flyer'],
      ['frostguard', 'juggernaut', 'splitter'],
      ['shieldedelite', 'brute'],
      ['voidbeast', 'healerelite', 'swarmqueen'],
      ['mechguard', 'flyerelite'],
      ['splitterelite', 'frostguard', 'titan'],
      ['juggernaut', 'shieldedelite'],
      ['swarmqueen', 'frostguard', 'mechguard'],
    ],
    dunes: [
      ['runner', 'grunt'],
      ['runner', 'swarm', 'grunt'],
      ['brute', 'runner', 'explosive'],
      ['burrower', 'shield', 'grunt'],
      ['explosive', 'runner'],
      ['siege', 'brute', 'burrower'],
      ['parasite', 'healer', 'shieldedelite'],
      ['juggernaut', 'explosive', 'flyerelite'],
      ['brute', 'regen'],
      ['burrower', 'parasite'],
      ['siege', 'healerelite', 'explosive'],
      ['titan', 'shieldedelite', 'runner'],
      ['juggernaut', 'burrower'],
      ['voidbeast', 'parasite', 'splitterelite'],
      ['siege', 'healerelite'],
      ['frostguard', 'explosive', 'mechguard'],
      ['titan', 'shieldedelite'],
      ['burrower', 'parasite', 'splitterelite'],
      ['juggernaut', 'healerelite'],
      ['siege', 'voidbeast', 'juggernaut'],
    ],
    neon: [
      ['runner', 'grunt'],
      ['swarm', 'runner', 'grunt'],
      ['flyer', 'shield', 'grunt'],
      ['invisible', 'teleporter', 'runner'],
      ['phase', 'flyerelite'],
      ['explosive', 'healerelite', 'shield'],
      ['phase', 'burrower', 'parasite'],
      ['splitterelite', 'mechguard', 'flyerelite'],
      ['invisible', 'teleporter'],
      ['shieldedelite', 'generator'],
      ['wraith', 'phase', 'flyerelite'],
      ['titan', 'parasite', 'mimic'],
      ['mechguard', 'explosive'],
      ['voidbeast', 'teleporter', 'splitterelite'],
      ['phase', 'shieldedelite'],
      ['wraith', 'generator'],
      ['titan', 'flyerelite'],
      ['mimic', 'parasite', 'frostguard'],
      ['voidbeast', 'mechguard'],
      ['wraith', 'shieldedelite', 'mechguard'],
    ],
    frozen: [
      ['runner', 'grunt'],
      ['swarm', 'frostguard', 'runner'],
      ['shield', 'regen', 'frostguard'],
      ['brute', 'frostguard', 'flyer'],
      ['shield', 'runner'],
      ['frostguard', 'splitter', 'healer'],
      ['brute', 'shieldedelite'],
      ['frostguard', 'mechguard', 'flyerelite'],
      ['voidbeast', 'regen', 'splitterelite'],
      ['frostguard', 'juggernaut'],
      ['wraith', 'phase', 'shieldedelite'],
      ['titan', 'healerelite', 'frostguard'],
      ['voidbeast', 'mechguard'],
      ['splitterelite', 'frostguard', 'parasite'],
      ['voidbeast', 'shieldedelite'],
      ['wraith', 'titan', 'healerelite'],
      ['juggernaut', 'flyerelite'],
      ['phase', 'voidbeast', 'mechguard'],
      ['frostguard', 'splitterelite'],
      ['wraith', 'voidbeast', 'mechguard'],
    ],
    volcanic: [
      ['runner', 'grunt'],
      ['explosive', 'swarm', 'runner'],
      ['brute', 'explosive', 'shield'],
      ['runner', 'grunt'],
      ['brute', 'explosive'],
      ['siege', 'burrower', 'shield'],
      ['juggernaut', 'explosive', 'healerelite'],
      ['brute', 'flyerelite'],
      ['parasite', 'splitterelite'],
      ['siege', 'explosive', 'juggernaut'],
      ['titan', 'juggernaut', 'healerelite'],
      ['shieldedelite', 'burrower'],
      ['explosive', 'mechguard'],
      ['voidbeast', 'siege', 'splitterelite'],
      ['juggernaut', 'titan', 'healerelite'],
      ['parasite', 'explosive', 'flyerelite'],
      ['titan', 'healerelite'],
      ['mechguard', 'shieldedelite'],
      ['juggernaut', 'siege'],
      ['mechguard', 'juggernaut', 'explosive'],
    ],
    alien: [
      ['runner', 'swarm'],
      ['parasite', 'swarm', 'grunt'],
      ['flyer', 'healer', 'swarm'],
      ['splitter', 'parasite', 'shield'],
      ['flyer', 'parasite'],
      ['swarmqueen', 'healerelite', 'splitter'],
      ['voidbeast', 'parasite', 'flyerelite'],
      ['shieldedelite', 'swarm'],
      ['parasite', 'splitterelite'],
      ['swarmqueen', 'flyerelite'],
      ['mimic', 'voidbeast', 'parasite'],
      ['healerelite', 'juggernaut', 'parasite'],
      ['titan', 'splitterelite'],
      ['wraith', 'parasite', 'shieldedelite'],
      ['voidbeast', 'splitterelite'],
      ['flyerelite', 'parasite'],
      ['juggernaut', 'swarmqueen'],
      ['titan', 'splitterelite', 'healerelite'],
      ['swarmqueen', 'voidbeast'],
      ['swarmqueen', 'voidbeast', 'flyerelite'],
    ],
    haunted: [
      ['runner', 'grunt'],
      ['wraith', 'swarm', 'runner'],
      ['invisible', 'mimic', 'grunt'],
      ['phase', 'wraith', 'shield'],
      ['wraith', 'mimic'],
      ['burrower', 'parasite', 'splitter'],
      ['phase', 'invisible'],
      ['wraith', 'voidbeast', 'healerelite'],
      ['mimic', 'phase'],
      ['wraith', 'phase'],
      ['voidbeast', 'parasite', 'splitterelite'],
      ['wraith', 'invisible'],
      ['phase', 'juggernaut'],
      ['wraith', 'voidbeast'],
      ['mimic', 'parasite'],
      ['wraith', 'voidbeast', 'healerelite'],
      ['wraith', 'mimic', 'phase'],
      ['phase', 'invisible', 'splitterelite'],
      ['voidbeast', 'wraith'],
      ['wraith', 'mimic', 'phase'],
    ],
    space: [
      ['runner', 'grunt'],
      ['flyer', 'swarm', 'runner'],
      ['micro_interceptor', 'shield', 'grunt'],
      ['teleporter', 'phase', 'flyerelite'],
      ['micro_interceptor', 'flyerelite'],
      ['generator', 'explosive', 'shieldedelite'],
      ['phase', 'teleporter', 'parasite'],
      ['mechguard', 'flyerelite'],
      ['wraith', 'teleporter'],
      ['phase', 'generator'],
      ['titan', 'parasite', 'micro_interceptor'],
      ['shieldedelite', 'explosive'],
      ['juggernaut', 'flyerelite'],
      ['teleporter', 'splitterelite', 'mechguard'],
      ['phase', 'generator', 'flyerelite'],
      ['micro_interceptor', 'wraith', 'generator'],
      ['titan', 'flyerelite', 'shieldedelite'],
      ['mimic', 'parasite', 'frostguard'],
      ['voidbeast', 'mechguard'],
      ['voidbeast', 'mechguard', 'micro_interceptor'],
    ],
  };
  const MAP_BOSSES = {
    meadow: { 5: 'iron_colossus', 10: 'swarm_queen', 15: 'frost_titan', 20: 'final_architect' },
    dunes: { 5: 'inferno_dragon', 10: 'devourer', 15: 'void_destroyer', 20: 'final_architect' },
    neon: {
      5: 'cyber_overlord',
      10: 'storm_leviathan',
      15: 'ancient_guardian',
      20: 'final_architect',
    },
    frozen: {
      5: 'frost_titan',
      10: 'ancient_guardian',
      15: 'void_destroyer',
      20: 'final_architect',
    },
    volcanic: { 5: 'inferno_dragon', 10: 'iron_colossus', 15: 'devourer', 20: 'final_architect' },
    alien: { 5: 'swarm_queen', 10: 'hive_mother', 15: 'storm_leviathan', 20: 'final_architect' },
    haunted: { 5: 'void_destroyer', 10: 'mirror_king', 15: 'eclipse', 20: 'final_architect' },
    space: {
      5: 'cyber_overlord',
      10: 'storm_leviathan',
      15: 'ancient_guardian',
      20: 'final_architect',
    },
  };
  const MUZZLE = {
    scout: { pivot: [-2, -27], tip: [11, -1] },
    rapid: { pivot: [-2, -15], tip: [28, -4] },
    cannon: { pivot: [-3, -16], tip: [36, 0] },
    sniper: { pivot: [-1, -25], tip: [60, -2] },
    frost: { pivot: [0, -16], tip: [0, -12] },
    flame: { pivot: [-2, -14], tip: [29, -1] },
    tesla: { pivot: [0, -18], tip: [0, 0] },
    mortar: { pivot: [-2, -13], tip: [4, -27] },
    poison: { pivot: [0, -16], tip: [0, -20] },
    support: { pivot: [0, -16], tip: [0, -10] },
    laser: { pivot: [-4, -16], tip: [36, 0] },
    drone: { pivot: [0, -18], tip: [12, -16] },
    arc: { pivot: [0, -18], tip: [0, 0] },
    railgun: { pivot: [-4, -16], tip: [56, 0] },
    plasma: { pivot: [-3, -16], tip: [38, 0] },
    orbital: { pivot: [0, -24], tip: [0, -39] },
    gravity: { pivot: [0, -15], tip: [0, -24] },
    chrono: { pivot: [0, -20], tip: [0, -29] },
    mine: { pivot: [0, -17], tip: [0, -24] },
    shield: { pivot: [0, -18], tip: [0, -12] },
    emp: { pivot: [0, -19], tip: [0, 0] },
    phoenix: { pivot: [-2, -14], tip: [28, -1] },
    void: { pivot: [0, -18], tip: [0, -22] },
    quantum: { pivot: [-3, -16], tip: [38, 0] },
    storm: { pivot: [0, -19], tip: [0, 0] },
    bio: { pivot: [0, -17], tip: [0, -13] },
    war: { pivot: [0, -18], tip: [19, -20] },
    arcane: { pivot: [0, -18], tip: [0, -21] },
    crystal: { pivot: [0, -18], tip: [0, -16] },
    sentinel: { pivot: [0, -18], tip: [0, -14] },
    guardian: { pivot: [0, -18], tip: [0, -14] },
    blackhole: { pivot: [0, -18], tip: [0, -20] },
    meteor: { pivot: [-2, -14], tip: [4, -29] },
    antiair: { pivot: [-4, -16], tip: [38, 0] },
    healer: { pivot: [0, -18], tip: [0, -14] },
    artillery: { pivot: [-4, -16], tip: [47, 0] },
    soundwave: { pivot: [0, -18], tip: [0, -17] },
    mirror: { pivot: [0, -18], tip: [0, -16] },
    portal: { pivot: [0, -18], tip: [0, -17] },
    summoner: { pivot: [0, -18], tip: [0, -17] },
    mech: { pivot: [-3, -16], tip: [39, 0] },
    missile: { pivot: [0, -18], tip: [0, -34] },
    magnetic: { pivot: [0, -19], tip: [0, 0] },
    radiation: { pivot: [0, -18], tip: [0, -20] },
    timebomb: { pivot: [0, -17], tip: [0, -25] },
    swarm: { pivot: [0, -18], tip: [0, -20] },
    flak: { pivot: [-4, -16], tip: [40, 0] },
    ghost: { pivot: [0, -18], tip: [0, -21] },
    singularity: { pivot: [0, -18], tip: [0, -21] },
    sunforge: { pivot: [-2, -14], tip: [30, -1] },
  };
  const DRIVE = {
    runner: 'walker',
    grunt: 'walker',
    brute: 'tracked',
    swarm: 'crawler',
    shield: 'tracked',
    regen: 'walker',
    flyer: 'flight',
    splitter: 'crawler',
    healer: 'walker',
    saboteur: 'tracked',
    mini: 'crawler',
    invisible: 'hover',
    teleporter: 'hover',
    generator: 'tracked',
    explosive: 'tracked',
    phase: 'hover',
    burrower: 'crawler',
    parasite: 'crawler',
    mimic: 'walker',
    juggernaut: 'tracked',
    wraith: 'hover',
    siege: 'tracked',
    voidbeast: 'crawler',
    titan: 'tracked',
    swarmqueen: 'crawler',
    healerelite: 'walker',
    shieldedelite: 'tracked',
    flyerelite: 'flight',
    splitterelite: 'crawler',
    frostguard: 'tracked',
    mechguard: 'tracked',
    iron_colossus: 'tracked',
    swarm_queen: 'crawler',
    frost_titan: 'tracked',
    void_destroyer: 'hover',
    inferno_dragon: 'flight',
    cyber_overlord: 'tracked',
    ancient_guardian: 'tracked',
    storm_leviathan: 'flight',
    devourer: 'crawler',
    final_architect: 'hover',
    eclipse: 'hover',
    mirror_king: 'walker',
    hive_mother: 'crawler',
    commander: 'tracked',
    secret_boss: 'hover',
    micro_interceptor: 'flight',
  };
  for (const id of Object.keys(ENEMIES)) {
    if (!DRIVE[id])
      DRIVE[id] = ENEMIES[id].flying
        ? 'flight'
        : ENEMIES[id].mechanical
          ? 'tracked'
          : ENEMIES[id].stealth || ENEMIES[id].phase || ENEMIES[id].teleport
            ? 'hover'
            : [
                  'swarm',
                  'splitter',
                  'mini',
                  'burrower',
                  'parasite',
                  'swarmqueen',
                  'swarm_queen',
                  'swarmqueen',
                ].includes(id)
              ? 'crawler'
              : 'walker';
  }
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const mapProfile = (map) => {
    const id = map?.id || 'meadow';
    if (WAVE_PROFILES[id]) return id;
    const hint = (map?.biome + ' ' + map?.art + ' ' + map?.name).toLowerCase();
    return /desert|dune|sand/.test(hint)
      ? 'dunes'
      : /cyber|neon|city/.test(hint)
        ? 'neon'
        : 'meadow';
  };
  // Extra enemies make each campaign mission and challenge feel different.
  // MISSION-SPECIFIC WAVE CONTENT
  // Recon, Supply, and Boss missions get different enemy combinations.
  const MISSION_WAVE_EXTRAS = {
    Recon: [
      [],
      ['runner'],
      ['swarm'],
      ['flyer'],
      ['shield'],
      ['splitter'],
      ['regen'],
      ['saboteur'],
      ['flyerelite'],
      ['healerelite'],
      ['juggernaut'],
      ['titan'],
      ['shieldedelite'],
      ['splitterelite'],
      ['mechguard'],
      ['frostguard'],
      ['voidbeast'],
      ['wraith'],
      ['flyerelite', 'juggernaut'],
      ['healerelite', 'mechguard'],
    ],
    Supply: [
      ['grunt'],
      ['runner', 'swarm'],
      ['shield', 'regen'],
      ['healer', 'flyer'],
      ['splitter', 'shield'],
      ['saboteur', 'regen'],
      ['healerelite'],
      ['generator', 'shieldedelite'],
      ['parasite', 'flyerelite'],
      ['juggernaut', 'healerelite'],
      ['mechguard', 'regen'],
      ['titan', 'shieldedelite'],
      ['splitterelite', 'healerelite'],
      ['frostguard', 'parasite'],
      ['voidbeast', 'mechguard'],
      ['juggernaut', 'flyerelite'],
      ['wraith', 'shieldedelite'],
      ['titan', 'healerelite'],
      ['mechguard', 'splitterelite'],
      ['voidbeast', 'frostguard'],
    ],
    Boss: [
      ['brute'],
      ['shield', 'runner'],
      ['flyer', 'brute'],
      ['healer', 'splitter'],
      ['juggernaut'],
      ['shieldedelite', 'flyerelite'],
      ['mechguard', 'healerelite'],
      ['frostguard', 'titan'],
      ['voidbeast', 'splitterelite'],
      ['juggernaut', 'mechguard'],
      ['wraith', 'flyerelite'],
      ['titan', 'healerelite'],
      ['shieldedelite', 'frostguard'],
      ['voidbeast', 'mechguard'],
      ['juggernaut', 'splitterelite'],
      ['titan', 'flyerelite'],
      ['wraith', 'healerelite'],
      ['voidbeast', 'shieldedelite'],
      ['mechguard', 'frostguard'],
      ['titan', 'juggernaut', 'flyerelite'],
    ],
  };

  // Each challenge gets its own set of enemy types as the waves get harder.
  const CHALLENGE_WAVE_EXTRAS = {
    one_tower: [
      ['runner', 'swarm'],
      ['brute', 'shield'],
      ['healerelite', 'juggernaut'],
      ['titan', 'frostguard'],
    ],
    limited_budget: [
      ['grunt', 'runner'],
      ['splitter', 'regen'],
      ['flyerelite', 'healerelite'],
      ['mechguard', 'voidbeast'],
    ],
    no_upgrades: [
      ['swarm', 'shield'],
      ['brute', 'healer'],
      ['shieldedelite', 'flyerelite'],
      ['titan', 'juggernaut'],
    ],
    speed_trial: [
      ['runner', 'flyer'],
      ['saboteur', 'splitter'],
      ['flyerelite', 'wraith'],
      ['juggernaut', 'titan'],
    ],
    boss_rush: [
      ['brute', 'flyer'],
      ['juggernaut', 'healerelite'],
      ['titan', 'mechguard'],
      ['voidbeast', 'frostguard'],
    ],
    randomizer: [
      ['swarm', 'splitter'],
      ['parasite', 'mimic'],
      ['shieldedelite', 'splitterelite'],
      ['wraith', 'mechguard'],
    ],
    survival_night: [
      ['wraith', 'invisible'],
      ['phase', 'burrower'],
      ['voidbeast', 'parasite'],
      ['eclipse', 'wraith'],
    ],
    no_abilities: [
      ['brute', 'shield'],
      ['regen', 'healer'],
      ['juggernaut', 'shieldedelite'],
      ['titan', 'mechguard'],
    ],
    double_trouble: [
      ['runner', 'flyer'],
      ['splitter', 'parasite'],
      ['flyerelite', 'saboteur'],
      ['voidbeast', 'juggernaut'],
    ],
    economy_trial: [
      ['swarm', 'grunt'],
      ['regen', 'healer'],
      ['generator', 'healerelite'],
      ['mechguard', 'titan'],
    ],
  };

  const ROGUELITE_WAVE_EXTRAS = [
    ['runner', 'swarm'],
    ['shield', 'splitter'],
    ['flyer', 'healer'],
    ['brute', 'saboteur'],
    ['flyerelite', 'regen'],
    ['healerelite', 'parasite'],
    ['juggernaut', 'shieldedelite'],
    ['mechguard', 'splitterelite'],
    ['titan', 'frostguard'],
    ['voidbeast', 'wraith'],
  ];

  // Campaign missions and challenge operations all use a full 20-wave schedule.
  if (typeof ULT !== 'undefined') {
    ULT.missions.forEach((mission) => {
      mission.waves = MIN_WAVES;
    });
    ULT.challenges.forEach((challenge) => {
      challenge.waves = MIN_WAVES;
    });
  }

  function addWaveEnemies(pool, extraEnemies) {
    for (const enemyId of extraEnemies) {
      if (ENEMIES[enemyId] && !pool.includes(enemyId)) {
        pool.push(enemyId);
      }
    }
  }

  function getWavePool(g, profile, cycleWave) {
    const basePool = profile[cycleWave - 1] || profile[profile.length - 1];
    const pool = basePool.slice();

    if (g.campaignMission) {
      const missionType = g.campaignMission.type;
      const missionExtras = MISSION_WAVE_EXTRAS[missionType] || MISSION_WAVE_EXTRAS.Recon;
      addWaveEnemies(pool, missionExtras[cycleWave - 1] || []);
    } else if (g.challenge) {
      const challengeExtras = CHALLENGE_WAVE_EXTRAS[g.challenge.id] || [];
      const stage = Math.min(3, Math.floor((cycleWave - 1) / 5));
      addWaveEnemies(pool, challengeExtras[stage] || []);
    } else if (g.mode === 'roguelite') {
      const stage = Math.min(ROGUELITE_WAVE_EXTRAS.length - 1, Math.floor((cycleWave - 1) / 2));
      addWaveEnemies(pool, ROGUELITE_WAVE_EXTRAS[stage] || []);
    }

    return pool;
  }

  function getMissionBoss(mapId, missionType, cycleWave) {
    const bosses = MAP_BOSSES[mapId] || MAP_BOSSES.meadow;
    const bossNumber = Math.floor(cycleWave / 5) - 1;
    const bossList = [bosses[5], bosses[10], bosses[15], bosses[20]];
    let bossOrder = [0, 1, 2, 3];

    // Supply and Boss missions use a different order for their main encounters.
    if (missionType === 'Supply') {
      bossOrder = [1, 2, 0, 3];
    } else if (missionType === 'Boss') {
      bossOrder = [2, 0, 1, 3];
    }

    return bossList[bossOrder[bossNumber]] || bosses[20];
  }

  // BUILD A WAVE
  // Combine the map profile with the selected mission or challenge rules.
  function buildWaveQueue(g) {
    const mapId = mapProfile(g.map);
    const profile = WAVE_PROFILES[mapId];
    const wave = Math.max(1, Math.floor(g.wave || 1));
    const cycleWave = ((wave - 1) % MIN_WAVES) + 1;
    const pool = getWavePool(g, profile, cycleWave);
    const count = Math.min(12 + Math.floor(wave * 1.25), 36);
    const queue = [];

    // Rotate through every enemy type so a wave contains a real mix.
    for (let i = 0; i < count; i++) {
      const enemyIndex = (i + cycleWave - 1) % pool.length;
      queue.push(pool[enemyIndex]);
    }

    // Every fifth wave introduces a major boss encounter.
    if (cycleWave % 5 === 0) {
      const missionType = g.campaignMission?.type || 'Recon';
      const boss = getMissionBoss(mapId, missionType, cycleWave);
      const bossPosition = Math.floor(queue.length * 0.72);
      queue.splice(bossPosition, 0, boss);
    }

    // Boss Rush adds another boss on alternating waves.
    if (g.challenge?.bossRush && cycleWave % 2 === 0) {
      const rushBoss = cycleWave % 4 === 0 ? 'frost_titan' : 'iron_colossus';
      queue.splice(Math.floor(queue.length * 0.5), 0, rushBoss);
    }

    if (g.modifiers?.includes('elite')) {
      queue.splice(Math.floor(queue.length * 0.7), 0, 'juggernaut', 'healerelite', 'flyerelite');
    }

    if (g.modifiers?.includes('dense')) {
      const extraCount = Math.ceil(queue.length * 0.3);
      queue.push(...queue.slice(0, extraCount));
    }

    if (g.modifiers?.includes('swift')) {
      queue.push('runner', 'flyer');
    }

    if (g.secretBossPending) {
      queue.unshift('secret_boss');
    }

    return queue;
  }

  const previousStartGame = startGame;
  startGame = function (mode = selectedMode, mapId = selectedMapId) {
    previousStartGame(mode, mapId);
    if (!game) return;
    if (game.mode !== 'endless') {
      game.targetWaves = MIN_WAVES;

      if (game.campaignMission) {
        game.campaignMission.waves = MIN_WAVES;
      }

      if (game.challenge) {
        game.challenge.waves = MIN_WAVES;
      }
    }

    game.waveProfile = mapProfile(game.map);
    game.waveProgressionKey = game.campaignMission?.id || game.challenge?.id || game.map.id;
    game.upgradePanelDismissed = false;
    if (typeof syncHud === 'function') syncHud();
  };
  const previousStartWave = startWave;
  startWave = function () {
    const oldWave = game?.wave || 0;
    previousStartWave();
    if (!game || !game.waveActive || game.wave === oldWave) return;
    const previousQueue = game.spawnQueue || [];
    const secret = previousQueue.filter((x) => x === 'secret_boss');
    game.spawnQueue = buildWaveQueue(game);
    if (secret.length) game.spawnQueue.unshift(...secret);
    game.waveProfile = mapProfile(game.map);
    const status = document.getElementById('battle-status');
    if (status) status.textContent = 'Wave ' + game.wave + ' · ' + game.waveProfile.toUpperCase();
    if (typeof syncHud === 'function') syncHud();
  };

  // PROJECTILE START POSITION
  // Find the correct muzzle point for the selected tower model.
  function muzzleFor(tower, angle = tower.rotation || 0) {
    const spec = MUZZLE[tower.type] || { pivot: [-4, -13], tip: [35, 0] };
    const [px, py] = spec.pivot,
      [tx, ty] = spec.tip,
      c = Math.cos(angle),
      s = Math.sin(angle);
    const localX = tx * c - ty * s,
      localY = tx * s + ty * c;
    return { x: tower.x + px + localX, y: tower.y + py + localY, angle };
  }
  const previousFireTower = fireTower;
  fireTower = function (tower, dt) {
    if (!game || !tower) return;
    if ((tower.frozenUntil || 0) > game.time) return;
    const def = getTower(tower.type),
      stats = getTowerStats(tower);
    const target = def && def.projectile !== 'none' && chooseTarget(tower, stats.range);
    let aimAngle = tower.rotation || 0;
    if (target) {
      const spec = MUZZLE[tower.type] || { pivot: [-4, -13], tip: [35, 0] };
      aimAngle = Math.atan2(
        target.y - (tower.y + spec.pivot[1]),
        target.x - (tower.x + spec.pivot[0])
      );
    }
    const beforeProjectiles = game.projectiles.length,
      beforeEffects = game.effects.length;
    let effectiveDt = dt;
    if ((tower.attackSlowUntil || 0) > game.time) effectiveDt *= 0.48;
    previousFireTower(tower, effectiveDt);
    if (target) {
      tower.rotation = aimAngle;
      const muzzle = muzzleFor(tower, aimAngle);
      for (let i = beforeProjectiles; i < game.projectiles.length; i++) {
        const p = game.projectiles[i];
        if (p.from !== tower.uid) continue;
        p.x = muzzle.x;
        p.y = muzzle.y;
        p._prev = { x: muzzle.x, y: muzzle.y };
        p.lastX = target.x;
        p.lastY = target.y;
        p.direction = aimAngle;
      }
      for (let i = beforeEffects; i < game.effects.length; i++) {
        const fx = game.effects[i];
        if (fx.type === 'beam' && Math.hypot(fx.x - tower.x, fx.y - tower.y) < 1) {
          fx.x = muzzle.x;
          fx.y = muzzle.y;
        }
      }
      tower._lastMuzzle = { x: muzzle.x, y: muzzle.y, angle: aimAngle };
    }
  };

  function bossEffect(enemy, text, color) {
    if (game?.floating)
      game.floating.push({
        x: enemy.x,
        y: enemy.y - 42,
        text,
        color,
        life: 1.35,
        max: 1.35,
        size: 13,
      });
    if (game?.effects)
      game.effects.push({ type: 'boss', x: enemy.x, y: enemy.y, life: 0.8, max: 0.8, color });
    if (typeof VFX !== 'undefined' && VFX.emit)
      VFX.emit(enemy.x, enemy.y, color, 18, 100, 0.5, 3, true);
  }
  function freezeTowers(enemy, radius = 178, duration = 3.25) {
    let affected = 0;
    for (const tower of game.towers) {
      if (Math.hypot(tower.x - enemy.x, tower.y - enemy.y) > radius) continue;
      tower.frozenUntil = Math.max(tower.frozenUntil || 0, game.time + duration);
      game.effects.push({
        type: 'freeze',
        x: tower.x,
        y: tower.y,
        life: duration,
        max: duration,
        color: '#8feaff',
      });
      affected++;
    }
    bossEffect(enemy, 'TOWER FREEZE · ' + affected, '#8feaff');
  }
  function slowTowers(enemy, radius = 165, duration = 4.5) {
    let affected = 0;
    for (const tower of game.towers) {
      if (Math.hypot(tower.x - enemy.x, tower.y - enemy.y) > radius) continue;
      tower.attackSlowUntil = Math.max(tower.attackSlowUntil || 0, game.time + duration);
      affected++;
    }
    bossEffect(enemy, 'SYSTEM DISRUPTION · ' + affected, '#c58bff');
  }
  function activateBossAbility(enemy) {
    if (!game || !enemy || enemy.hp <= 0) return;
    const id = enemy.type;
    if (id === 'frost_titan' || id === 'final_architect' || id === 'eclipse') {
      freezeTowers(enemy, id === 'final_architect' ? 205 : 178, 3.25);
    } else if (id === 'cyber_overlord') {
      slowTowers(enemy, 165, 4.5);
    } else if (id === 'storm_leviathan') {
      for (const tower of game.towers)
        if (Math.hypot(tower.x - enemy.x, tower.y - enemy.y) < 145)
          tower.jammed = Math.max(tower.jammed || 0, 1.45);
      bossEffect(enemy, 'STORM EMP PULSE', '#8bcfff');
    } else if (id === 'inferno_dragon') {
      slowTowers(enemy, 138, 3.2);
      game.effects.push({
        type: 'burst',
        x: enemy.x,
        y: enemy.y,
        life: 0.6,
        max: 0.6,
        color: '#ff8b52',
      });
    } else if (id === 'iron_colossus') {
      enemy.bossSpeedOriginal = enemy.speed;
      enemy.speedBoostUntil = game.time + 2.8;
      enemy.speedBoostMultiplier = 1.35;
      bossEffect(enemy, 'SIEGE SURGE', '#ff8a78');
    } else if (id === 'swarm_queen' || id === 'swarmqueen' || id === 'hive_mother') {
      spawnEnemy('swarm');
      spawnEnemy('swarm');
      spawnEnemy('flyer');
      bossEffect(enemy, 'SWARM REINFORCEMENTS', '#b7e779');
    } else if (id === 'ancient_guardian') {
      enemy.shield = Math.min(enemy.maxShield || 900, (enemy.shield || 0) + 180);
      bossEffect(enemy, 'AEGIS RECHARGE', '#f0d99a');
    } else if (id === 'devourer') {
      const prey = game.enemies.find(
        (other) =>
          other.uid !== enemy.uid &&
          !other.boss &&
          other.hp > 0 &&
          Math.hypot(other.x - enemy.x, other.y - enemy.y) < 115
      );
      if (prey) {
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + Math.min(230, prey.hp));
        prey.hp = 0;
      }
      bossEffect(enemy, 'CONSUME', '#a8df9b');
    } else if (id === 'void_destroyer') {
      const path = enemy.path || game.map.path;
      enemy.waypoint = Math.min(path.length - 1, enemy.waypoint + 1);
      enemy.x = path[enemy.waypoint][0];
      enemy.y = path[enemy.waypoint][1];
      bossEffect(enemy, 'PHASE SHIFT', '#b99aff');
    } else {
      slowTowers(enemy, 150, 2.5);
    }
  }
  const previousUpdateEnemies = updateEnemies;
  updateEnemies = function (dt) {
    previousUpdateEnemies(dt);
    if (!game || game.status !== 'playing') return;
    for (const enemy of game.enemies) {
      if (!enemy.boss || enemy.hp <= 0) continue;
      enemy.bossAbilityTimer = (enemy.bossAbilityTimer ?? 4.5) - dt;
      if (enemy.bossAbilityTimer <= 0) {
        activateBossAbility(enemy);
        enemy.bossAbilityTimer = 9.5;
      }
      if (enemy.speedBoostUntil && enemy.speedBoostUntil > game.time) {
        enemy.speed = Math.max(enemy.speed || 0, (ENEMIES[enemy.type]?.speed || 18) * 1.35);
      } else if (enemy.speedBoostUntil) {
        enemy.speedBoostUntil = 0;
        enemy.speed = enemy.bossSpeedOriginal || ENEMIES[enemy.type]?.speed || enemy.speed;
        enemy.bossSpeedOriginal = 0;
      }
    }
  };
  const previousUpdateGame = updateGame;
  updateGame = function (dt) {
    previousUpdateGame(dt);
    if (!game) return;
    for (const tower of game.towers) {
      if (tower.frozenUntil && tower.frozenUntil <= game.time) tower.frozenUntil = 0;
      if (tower.attackSlowUntil && tower.attackSlowUntil <= game.time) tower.attackSlowUntil = 0;
    }
  };

  const previousDrawTower = VFX.drawTower;
  VFX.drawTower = function (c, t) {
    previousDrawTower(c, t);
    if ((t.frozenUntil || 0) > game.time) {
      c.save();
      c.translate(t.x, t.y);
      c.globalAlpha = 0.72;
      c.strokeStyle = '#9ceaff';
      c.fillStyle = 'rgba(99,218,255,.13)';
      c.lineWidth = 2;
      c.shadowColor = '#75ddff';
      c.shadowBlur = 12;
      c.beginPath();
      c.arc(0, 0, 28 + Math.sin(VFX.time * 7) * 2, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + VFX.time * 0.25;
        c.beginPath();
        c.moveTo(Math.cos(a) * 17, Math.sin(a) * 17);
        c.lineTo(Math.cos(a) * 29, Math.sin(a) * 29);
        c.stroke();
      }
      c.restore();
    } else if ((t.attackSlowUntil || 0) > game.time) {
      c.save();
      c.translate(t.x, t.y);
      c.globalAlpha = 0.75;
      c.strokeStyle = '#c7a2ff';
      c.lineWidth = 2;
      c.setLineDash([3, 3]);
      c.beginPath();
      c.arc(0, 0, 25, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }
  };

  const previousDrawEnemy = VFX.drawEnemy;
  VFX.drawEnemy = function (c, e) {
    previousDrawEnemy.call(VFX, c, e);
    const type = e.type,
      drive =
        DRIVE[type] ||
        (ENEMIES[type]?.flying ? 'flight' : ENEMIES[type]?.mechanical ? 'tracked' : 'walker');
    const r = e.radius || 11,
      phase = VFX.time * 7 + (Number(e.uid) || 0) * 0.7,
      step = Math.sin(phase) * 0.34;
    c.save();
    c.translate(e.x, e.y);
    if (drive === 'tracked') {
      for (const side of [-1, 1]) {
        const x = side * (r * 0.78),
          y = r * 0.42;
        c.fillStyle = '#152a3b';
        c.strokeStyle = '#c4d3dc';
        c.lineWidth = 1.2;
        c.beginPath();
        c.roundRect(x - 3, y - 5, 6, 10, 3);
        c.fill();
        c.stroke();
        for (let n = 0; n < 3; n++) {
          c.fillStyle = '#8199a8';
          c.beginPath();
          c.arc(x, y - 3 + n * 3, 1.25, 0, Math.PI * 2);
          c.fill();
        }
        c.strokeStyle = 'rgba(227,241,248,.75)';
        c.beginPath();
        c.moveTo(x - 2, y - 6);
        c.lineTo(x + 2, y + 6);
        c.stroke();
      }
    } else if (drive === 'flight') {
      c.strokeStyle = 'rgba(222,246,255,.9)';
      c.fillStyle = 'rgba(126,220,255,.55)';
      c.lineWidth = 1.5;
      if (/dragon|leviathan/.test(type)) {
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(side * r * 0.35, -r * 0.1);
          c.quadraticCurveTo(
            side * r * 1.2,
            -r * 1.5 * Math.abs(Math.sin(phase)),
            side * r * 1.55,
            -r * 0.35
          );
          c.quadraticCurveTo(side * r * 0.85, r * 0.25, side * r * 0.35, -r * 0.1);
          c.fill();
          c.stroke();
        }
      } else {
        c.beginPath();
        c.ellipse(0, -r * 0.65, r * 0.95, 2.2, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(side * r * 0.45, -r * 0.55);
          c.lineTo(side * r * 0.9, -r * 1.25);
          c.stroke();
        }
      }
      for (const side of [-1, 1]) {
        c.fillStyle = '#b9f3ff';
        c.beginPath();
        c.arc(side * r * 0.72, r * 0.5, 2, 0, Math.PI * 2);
        c.fill();
      }
    } else if (drive === 'hover') {
      c.strokeStyle = 'rgba(159,224,255,.8)';
      c.fillStyle = 'rgba(91,194,255,.14)';
      c.lineWidth = 1.3;
      c.beginPath();
      c.ellipse(0, r * 0.7, r * 0.95, 3 + Math.sin(phase) * 1.2, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      for (const side of [-1, 1]) {
        c.fillStyle = '#9ceaff';
        c.globalAlpha = 0.7 + 0.25 * Math.sin(phase + side);
        c.fillRect(side * r * 0.48, r * 0.55, 3, 5 + Math.sin(phase) * 2);
      }
    } else if (drive === 'crawler') {
      c.strokeStyle = '#273c4b';
      c.lineWidth = 2.2;
      for (let i = 0; i < 3; i++)
        for (const side of [-1, 1]) {
          const x = side * r * 0.35,
            y = (i - 1) * r * 0.42;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + side * (r * 0.55 + step * 3), y + step * r);
          c.lineTo(x + side * (r * 0.85 + step * 3), y + r * 0.58 + step * r);
          c.stroke();
        }
    } else {
      c.strokeStyle = '#293d4e';
      c.lineWidth = 2;
      for (let i = 0; i < 2; i++)
        for (const side of [-1, 1]) {
          const x = side * r * 0.36,
            y = -r * 0.1 + i * r * 0.45,
            reach = side * (r * 0.55 + step * 2.5);
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + reach, y + r * 0.35 + step * r * 0.45);
          c.lineTo(x + reach * 1.12, y + r * 0.72 + step * r * 0.45);
          c.stroke();
          c.fillStyle = '#c2d2dc';
          c.beginPath();
          c.arc(x + reach * 1.12, y + r * 0.72 + step * r * 0.45, 1.5, 0, Math.PI * 2);
          c.fill();
        }
    }
    c.restore();
  };

  function installUpgradePanelControls() {
    const panel = document.querySelector('.command-panel');
    if (!panel || !panel.classList.contains('tower-upgrades-open')) return;
    const heading = panel.querySelector('.panel-heading');
    if (!heading) return;
    let close = heading.querySelector('[data-action="close-upgrades"]');
    if (!close) {
      close = document.createElement('button');
      close.type = 'button';
      close.className = 'upgrade-panel-close';
      close.dataset.action = 'close-upgrades';
      close.setAttribute('aria-label', 'Close Tower Upgrades');
      close.textContent = '×';
      heading.appendChild(close);
    }
    heading.classList.add('upgrade-panel-drag-handle');
    panel.classList.add('tower-upgrades-movable');
    panel.classList.toggle('tower-upgrades-dismissed', !!game?.upgradePanelDismissed);
    if (!panel.dataset.dragReady) {
      panel.dataset.dragReady = '1';
      let drag = null;
      const beginPointer = (event) => {
        if (!panel.isConnected || !panel.classList.contains('tower-upgrades-open')) return;
        if (event.target.closest('.upgrade-panel-drag-handle') !== heading) return;
        if (event.target.closest('button,input,select,textarea,a,[data-action]')) return;
        if (event.button !== 0 && event.pointerType !== 'touch') return;
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty('position', 'fixed', 'important');
        panel.style.setProperty('transform', 'none', 'important');
        panel.style.setProperty('left', rect.left + 'px', 'important');
        panel.style.setProperty('top', rect.top + 'px', 'important');
        panel.style.setProperty('right', 'auto', 'important');
        panel.style.setProperty('bottom', 'auto', 'important');
        drag = {
          id: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          left: rect.left,
          top: rect.top,
        };
        try {
          heading.setPointerCapture(event.pointerId);
        } catch (error) {}
        event.preventDefault();
      };
      heading.addEventListener('pointerdown', beginPointer);
      document.addEventListener('pointerdown', beginPointer, true);
      const movePointer = (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        const rect = panel.getBoundingClientRect(),
          left = drag.left + event.clientX - drag.startX,
          top = drag.top + event.clientY - drag.startY;
        panel.style.setProperty(
          'left',
          clamp(left, 8, Math.max(8, innerWidth - rect.width - 8)) + 'px',
          'important'
        );
        panel.style.setProperty(
          'top',
          clamp(top, 8, Math.max(8, innerHeight - rect.height - 8)) + 'px',
          'important'
        );
      };
      heading.addEventListener('pointermove', movePointer);
      document.addEventListener('pointermove', movePointer);
      const stop = (event) => {
        if (drag && drag.id === event.pointerId) drag = null;
      };
      heading.addEventListener('pointerup', stop);
      heading.addEventListener('pointercancel', stop);
      document.addEventListener('pointerup', stop);
      document.addEventListener('pointercancel', stop);
      let touchDrag = null;
      const startTouch = (event) => {
        if (!panel.isConnected || !panel.classList.contains('tower-upgrades-open')) return;
        if (event.target.closest('button,input,select,textarea,a,[data-action]')) return;
        if (event.target.closest('.upgrade-panel-drag-handle') !== heading) return;
        const point = event.touches[0];
        if (!point) return;
        const rect = panel.getBoundingClientRect();
        touchDrag = {
          startX: point.clientX,
          startY: point.clientY,
          left: rect.left,
          top: rect.top,
        };
        event.preventDefault();
      };
      document.addEventListener('touchstart', startTouch, { capture: true, passive: false });
      const moveTouch = (event) => {
        if (!touchDrag) return;
        const point = event.touches[0];
        if (!point) return;
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty(
          'left',
          clamp(
            touchDrag.left + point.clientX - touchDrag.startX,
            8,
            Math.max(8, innerWidth - rect.width - 8)
          ) + 'px',
          'important'
        );
        panel.style.setProperty(
          'top',
          clamp(
            touchDrag.top + point.clientY - touchDrag.startY,
            8,
            Math.max(8, innerHeight - rect.height - 8)
          ) + 'px',
          'important'
        );
        event.preventDefault();
      };
      heading.addEventListener('touchmove', moveTouch, { passive: false });
      document.addEventListener('touchmove', moveTouch, { capture: true, passive: false });
      const stopTouch = () => {
        touchDrag = null;
      };
      heading.addEventListener('touchend', stopTouch, { passive: true });
      heading.addEventListener('touchcancel', stopTouch, { passive: true });
      document.addEventListener('touchend', stopTouch, { capture: true, passive: true });
      document.addEventListener('touchcancel', stopTouch, { capture: true, passive: true });
    }
    if (!panel.dataset.resizeReady) {
      panel.dataset.resizeReady = '1';
      window.addEventListener('resize', () => {
        if (!panel.isConnected || !panel.classList.contains('tower-upgrades-open')) return;
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty(
          'left',
          clamp(rect.left, 8, Math.max(8, innerWidth - rect.width - 8)) + 'px',
          'important'
        );
        panel.style.setProperty(
          'top',
          clamp(rect.top, 8, Math.max(8, innerHeight - rect.height - 8)) + 'px',
          'important'
        );
      });
    }
  }
  const previousRenderCommand = renderCommandPanel;
  renderCommandPanel = function () {
    previousRenderCommand();
    const panel = document.querySelector('.command-panel');
    if (!panel) return;
    if (game?.upgradePanelDismissed && panel.classList.contains('tower-upgrades-open')) {
      panel.classList.add('tower-upgrades-dismissed');
      return;
    }
    if (panel.classList.contains('tower-upgrades-open')) {
      game.upgradePanelDismissed = false;
      installUpgradePanelControls();
    }
  };
  const previousCanvasClick = onCanvasClick;
  onCanvasClick = function (event) {
    let hit = null;
    if (game && event && typeof VFX.clientToScreen === 'function') {
      const screen = VFX.clientToScreen(event.clientX, event.clientY);
      const world = VFX.screenToWorld(screen.x, screen.y);
      hit = game.towers.find((t) => Math.hypot(t.x - world.x, t.y - world.y) < 25) || null;
    }
    previousCanvasClick(event);
    if (hit && game?.selectedTowerUid === hit.uid) {
      game.upgradePanelDismissed = false;
      renderCommandPanel();
    }
  };
  if (app && !app.dataset.upgradeCloseReady) {
    app.dataset.upgradeCloseReady = '1';
    app.addEventListener(
      'click',
      (event) => {
        const close = event.target.closest('[data-action="close-upgrades"]');
        if (!close) return;
        event.preventDefault();
        event.stopPropagation();
        if (game) game.upgradePanelDismissed = true;
        const panel = close.closest('.command-panel');
        panel?.classList.add('tower-upgrades-dismissed');
      },
      true
    );
  }
  window.TOWER_IMPROVEMENTS_AUDIT = {
    minWaves: MIN_WAVES,
    mapProfiles: Object.keys(WAVE_PROFILES),
    mapBosses: MAP_BOSSES,
    mapProfile,
    missionCount: ULT.missions.length,
    challengeCount: ULT.challenges.length,
    missionWaveCounts: ULT.missions.map((mission) => ({ id: mission.id, waves: mission.waves })),
    challengeWaveCounts: ULT.challenges.map((challenge) => ({
      id: challenge.id,
      waves: challenge.waves,
    })),
    getWavePool,
    getMissionBoss,
    muzzleTypes: Object.keys(MUZZLE),
    enemyDriveTypes: Object.keys(DRIVE),
    enemyDriveProfiles: DRIVE,
    enemyDriveCount: Object.keys(ENEMIES).length,
    buildWaveQueue,
    muzzleFor,
    activateBossAbility,
    freezeTowers,
  };
  window.TOWER_ENEMY_DRIVE_AUDIT = Object.keys(ENEMIES);
})();
