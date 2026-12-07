/* Completion systems for Tower Defense Ultimate. Loaded after advanced.js. */
/* Shared save alias used by the later ULT progression/update hooks. */
function ultSave() {
  try {
    saveMeta();
    return true;
  } catch (error) {
    console.warn('[Tower Defense] Unable to save commander progress.', error);
    return false;
  }
}
const ULT = {
  selectedMission: null,
  selectedChallenge: null,
  editor: {
    name: 'Custom Frontier',
    description: 'A multi-route battlefield.',
    paths: [
      [
        [0, 250],
        [900, 250],
      ],
    ],
    activePath: 0,
    terrain: [],
    blocked: [],
    tool: 'path',
  },
  secretTaps: 0,
  music: null,
  musicTimer: null,
  waveSummary: 0,
  busy: false,
};
ULT.base = {
  createGame,
  startGame,
  spawnEnemy,
  updateEnemies,
  updateGame,
  startWave,
  fireTower,
  applyDamage,
  getTowerStats,
  placeTower,
  validPlacement,
  distanceToPath,
  drawTower,
  drawScenery,
  drawBattlefield,
  renderCommandPanel,
  renderMenu,
  renderSettings,
  renderOverlay,
  endGame,
  upgradeTower,
  sellTower,
  playTone,
  onCanvasClick,
  advApplyCosmetics,
  drawEnemy,
  getRefundRate,
};
ULT.initProfile = function () {
  meta.towerPrestige ||= {};
  meta.commandersUnlocked ||= ['engineer'];
  meta.commandersUnlocked = [...new Set([...meta.commandersUnlocked, 'engineer'])];
  meta.campaignCleared ||= [];
  meta.challengeCleared ||= [];
  meta.endlessRuns ||= [];
  meta.secretFound ||= [];
  meta.materials ||= 0;
  meta.energyCells ||= 0;
  meta.tech ||= {};
  const s = meta.stats;
  Object.assign(s, {
    timePlayed: s.timePlayed || 0,
    abilitiesUsed: s.abilitiesUsed || 0,
    events: s.events || 0,
    airKills: s.airKills || 0,
    eliteKills: s.eliteKills || 0,
    damageByType: s.damageByType || {},
    towerUses: s.towerUses || {},
    towerPrestiges: s.towerPrestiges || 0,
    missionsFailed: s.missionsFailed || 0,
    playSessions: s.playSessions || 0,
    highestBossPhase: s.highestBossPhase || 0,
  });
  Object.assign(meta.settings, {
    masterVolume: meta.settings.masterVolume ?? 0.65,
    musicVolume: meta.settings.musicVolume ?? 0.16,
    sfxVolume: meta.settings.sfxVolume ?? 0.7,
    musicEnabled: meta.settings.musicEnabled ?? true,
    weatherEffects: meta.settings.weatherEffects ?? true,
    highContrast: meta.settings.highContrast ?? false,
    colorblind: meta.settings.colorblind ?? false,
    largeText: meta.settings.largeText ?? false,
    autoWave: meta.settings.autoWave ?? false,
    particles: meta.settings.particles ?? true,
    shake: meta.settings.shake ?? true,
    placementAssist: meta.settings.placementAssist ?? true,
  });
};
ULT.initProfile();
ULT.extraTowers = [
  {
    id: 'ghost',
    name: 'Ghost Protocol Tower',
    icon: '◈',
    category: 'Secret',
    cost: 610,
    damage: 92,
    rate: 0.85,
    range: 190,
    projectile: 'prism',
    damageType: 'energy',
    color: '#9bf3ed',
    role: 'ghost',
    description: 'Phases energy shots through clustered hostiles.',
    special: 'Ignores part of enemy armor and counters phased enemies.',
    unlockCost: 0,
    secret: true,
  },
  {
    id: 'singularity',
    name: 'Singularity Engine',
    icon: '◉',
    category: 'Secret',
    cost: 780,
    damage: 125,
    rate: 0.34,
    range: 215,
    projectile: 'prism',
    damageType: 'energy',
    color: '#d3a7ff',
    role: 'gravity',
    splash: 65,
    description: 'Compresses enemies into a singular point.',
    special: 'Heavy area pulses and extended slow effects.',
    unlockCost: 0,
    secret: true,
  },
  {
    id: 'sunforge',
    name: 'Sunforge Array',
    icon: '☼',
    category: 'Secret',
    cost: 690,
    damage: 74,
    rate: 0.92,
    range: 205,
    projectile: 'flame',
    damageType: 'fire',
    color: '#ffd16b',
    role: 'burn',
    burn: 28,
    description: 'Releases focused heat bursts.',
    special: 'Burns groups and deals bonus damage to shields.',
    unlockCost: 0,
    secret: true,
  },
];
ULT.extraTowers.forEach((t) => {
  if (!TOWERS.some((x) => x.id === t.id)) TOWERS.push(t);
});
ULT.extraEnemies = [
  {
    id: 'eclipse',
    name: 'Eclipse Sovereign',
    hp: 7800,
    speed: 15,
    armor: 22,
    shield: 1400,
    reward: 900,
    color: '#c3a2ff',
    radius: 35,
    boss: true,
    phase: true,
    description: 'A hidden sovereign that shifts through three reality phases.',
  },
  {
    id: 'mirror_king',
    name: 'Mirror King',
    hp: 4400,
    speed: 20,
    armor: 12,
    reward: 360,
    color: '#a3e7ea',
    radius: 29,
    boss: true,
    shield: 600,
    description: 'Reflects part of incoming damage and deploys decoys.',
  },
  {
    id: 'hive_mother',
    name: 'Hive Mother',
    hp: 3900,
    speed: 19,
    armor: 8,
    reward: 340,
    color: '#a8de78',
    radius: 30,
    boss: true,
    spawner: true,
    description: 'Commands waves of specialized swarm units.',
  },
  {
    id: 'commander',
    name: 'Enemy Commander',
    hp: 390,
    speed: 29,
    armor: 7,
    reward: 65,
    color: '#f09a8e',
    radius: 17,
    commandAura: true,
    description: 'Improves the movement and defenses of nearby enemies.',
  },
  {
    id: 'saboteur_elite',
    name: 'Elite Saboteur',
    hp: 480,
    speed: 39,
    armor: 5,
    reward: 78,
    color: '#ff9f76',
    radius: 16,
    saboteur: true,
    description: 'Disrupts nearby towers for short intervals.',
  },
  {
    id: 'micro_interceptor',
    name: 'Micro Interceptor',
    hp: 55,
    speed: 92,
    armor: 0,
    reward: 8,
    color: '#d7c5ff',
    radius: 7,
    flying: true,
    description: 'A fragile airborne unit deployed in groups.',
  },
];
ULT.extraEnemies.forEach((e) => {
  if (!ENEMIES[e.id]) ENEMIES[e.id] = e;
});
const ULT_RESISTANCES = {
  brute: { physical: 0.25 },
  shield: { energy: 0.28 },
  saboteur: { energy: 0.2 },
  saboteur_elite: { energy: 0.22 },
  flyer: { explosive: -0.08 },
  frostguard: { ice: 0.65, fire: 0.25 },
  mechguard: { physical: 0.2, poison: 0.8, electric: -0.18 },
  juggernaut: { physical: 0.3, explosive: 0.12 },
  wraith: { physical: 0.18, energy: -0.12 },
  siege: { physical: 0.3, fire: 0.12 },
  voidbeast: { energy: 0.2, poison: 0.25 },
  titan: { physical: 0.2, explosive: 0.1 },
  shieldedelite: { energy: 0.12 },
  flyerelite: { physical: 0.1 },
  frost_titan: { ice: 0.7, fire: 0.2 },
  inferno_dragon: { fire: 0.7, ice: -0.15 },
  cyber_overlord: { electric: 0.65, poison: 0.8 },
  ancient_guardian: { physical: 0.25, energy: 0.18 },
  eclipse: { energy: 0.3, fire: 0.2, poison: 0.4 },
  mirror_king: { energy: 0.15, physical: 0.15 },
  hive_mother: { poison: 0.25, fire: -0.1 },
};
Object.entries(ULT_RESISTANCES).forEach(([id, r]) => {
  if (ENEMIES[id]) ENEMIES[id].resistances = r;
});
Object.values(ENEMIES).forEach((e) => {
  const r = { physical: 0, explosive: 0, energy: 0, fire: 0, ice: 0, electric: 0, poison: 0 };
  if (e.armor >= 8) r.physical = 0.16;
  if (e.shield) r.energy = 0.12;
  if (e.mechanical) {
    r.poison = 0.65;
    r.electric = -0.12;
  }
  if (e.fireResist) r.fire = 0.55;
  if (e.boss) {
    r.physical = Math.max(r.physical, 0.12);
    r.explosive = Math.max(r.explosive, 0.08);
  }
  e.resistances = { ...r, ...(e.resistances || {}) };
});

ULT.bosses = [
  { id: 'iron_colossus', name: 'Iron Colossus', special: 'Armored surge', hp: 2600 },
  { id: 'swarm_queen', name: 'The Swarm Queen', special: 'Swarm deployment', hp: 2200 },
  { id: 'frost_titan', name: 'Frost Titan', special: 'Cryogenic pulse', hp: 2900 },
  { id: 'void_destroyer', name: 'Void Destroyer', special: 'Phase jump', hp: 2800 },
  { id: 'inferno_dragon', name: 'Inferno Dragon', special: 'Inferno wave', hp: 2400 },
  { id: 'cyber_overlord', name: 'Cyber Overlord', special: 'Tower disruption', hp: 3200 },
  { id: 'ancient_guardian', name: 'Ancient Guardian', special: 'Shield regeneration', hp: 3500 },
  { id: 'storm_leviathan', name: 'Storm Leviathan', special: 'Storm surge', hp: 3000 },
  { id: 'devourer', name: 'The Devourer', special: 'Enemy consumption', hp: 3300 },
  { id: 'final_architect', name: 'Final Architect', special: 'Command pulse', hp: 5200 },
];
ULT.tech = [
  {
    id: 'weapon_crit_1',
    branch: 'Weapons',
    name: 'Critical Calibration',
    cost: 70,
    desc: 'Critical chance +2%.',
    max: 5,
  },
  {
    id: 'weapon_crit_2',
    branch: 'Weapons',
    name: 'Impact Amplifiers',
    cost: 95,
    desc: 'Critical damage +10%. Requires Critical Calibration.',
    max: 4,
    requires: 'weapon_crit_1',
  },
  {
    id: 'weapon_pen_1',
    branch: 'Weapons',
    name: 'Armor Fracture',
    cost: 85,
    desc: 'Physical towers gain +1 armor penetration.',
    max: 4,
  },
  {
    id: 'defense_repair_1',
    branch: 'Defense',
    name: 'Field Repair Drones',
    cost: 65,
    desc: 'Repair effects restore extra objective health.',
    max: 4,
  },
  {
    id: 'defense_shield_1',
    branch: 'Defense',
    name: 'Core Shielding',
    cost: 90,
    desc: 'Begin operations with a small objective shield.',
    max: 4,
  },
  {
    id: 'economy_material_1',
    branch: 'Economy',
    name: 'Salvage Sorting',
    cost: 75,
    desc: 'Material rewards increase by 5%.',
    max: 4,
  },
  {
    id: 'economy_interest_1',
    branch: 'Economy',
    name: 'Compound Reserves',
    cost: 110,
    desc: 'Career credits grant a match-start bonus.',
    max: 4,
  },
  {
    id: 'energy_cooldown_1',
    branch: 'Energy',
    name: 'Ability Capacitors',
    cost: 85,
    desc: 'Commander cooldowns recover 5% faster.',
    max: 5,
  },
  {
    id: 'energy_cost_1',
    branch: 'Energy',
    name: 'Efficient Activation',
    cost: 105,
    desc: 'Ability energy costs reduce by 4%.',
    max: 5,
  },
  {
    id: 'engineering_move_1',
    branch: 'Engineering',
    name: 'Mobile Platforms',
    cost: 90,
    desc: 'Repositioning costs 15% less per level.',
    max: 4,
  },
  {
    id: 'engineering_prestige_1',
    branch: 'Engineering',
    name: 'Prestige Blueprints',
    cost: 125,
    desc: 'Prestige bonuses improve by 1% per level.',
    max: 5,
  },
  {
    id: 'intelligence_resist_1',
    branch: 'Intelligence',
    name: 'Threat Profiling',
    cost: 70,
    desc: 'Enemy resistances appear in unit intel.',
    max: 1,
  },
  {
    id: 'intelligence_boss_1',
    branch: 'Intelligence',
    name: 'Boss Telemetry',
    cost: 115,
    desc: 'Boss phase changes restore energy.',
    max: 4,
  },
  {
    id: 'intelligence_wave_1',
    branch: 'Intelligence',
    name: 'Wave Prediction',
    cost: 100,
    desc: 'Reveal richer incoming wave information.',
    max: 1,
  },
];
ULT.tech.forEach((t) => {
  if (!ADV_TECH.some((x) => x.id === t.id)) ADV_TECH.push(t);
});
ULT.cosmetics = [
  {
    id: 'skin_railgold',
    name: 'Gold Alloy Tower Skin',
    kind: 'tower',
    cost: 360,
    desc: 'Gold alloy finish for platforms.',
    value: '#ffd16b',
  },
  {
    id: 'skin_ice',
    name: 'Cryo Tower Skin',
    kind: 'tower',
    cost: 330,
    desc: 'Arctic finish for platforms.',
    value: '#9ce9ff',
  },
  {
    id: 'skin_void',
    name: 'Voidglass Tower Skin',
    kind: 'tower',
    cost: 420,
    desc: 'Violet-black finish for platforms.',
    value: '#b38aff',
  },
  {
    id: 'skin_verdant',
    name: 'Verdant Tower Skin',
    kind: 'tower',
    cost: 290,
    desc: 'Emerald finish for platforms.',
    value: '#8fe08c',
  },
  {
    id: 'portrait_engineer',
    name: 'Field Chief Portrait',
    kind: 'commander',
    cost: 250,
    desc: 'Alternate Engineer portrait.',
    value: '#8bcad6',
  },
  {
    id: 'portrait_tactical',
    name: 'Pathfinder Portrait',
    kind: 'commander',
    cost: 280,
    desc: 'Alternate Tactical portrait.',
    value: '#a9a4ff',
  },
  {
    id: 'portrait_scientist',
    name: 'Researcher Portrait',
    kind: 'commander',
    cost: 280,
    desc: 'Alternate Scientist portrait.',
    value: '#8de6ca',
  },
  {
    id: 'portrait_guardian',
    name: 'Warden Portrait',
    kind: 'commander',
    cost: 280,
    desc: 'Alternate Guardian portrait.',
    value: '#ffd16b',
  },
  {
    id: 'victory_nebula',
    name: 'Nebula Victory Effect',
    kind: 'victory',
    cost: 390,
    desc: 'A violet starfield on mission completion.',
    value: '#b38aff',
  },
  {
    id: 'projectile_solar',
    name: 'Solar Projectile Trails',
    kind: 'projectile',
    cost: 240,
    desc: 'Warm solar projectile trails.',
    value: '#ffad67',
  },
];
ULT.cosmetics.forEach((c) => {
  if (!ADV_COSMETICS.some((x) => x.id === c.id)) ADV_COSMETICS.push(c);
});
ULT.commanderActive = {
  engineer: {
    name: 'Rapid Construction',
    desc: 'Tower construction costs 25% less for 12 seconds.',
    cooldown: 45,
  },
  tactical: {
    name: 'Precision Strike',
    desc: 'All towers gain +25% damage and +20% critical chance for 10 seconds.',
    cooldown: 50,
  },
  scientist: {
    name: 'Capacitor Surge',
    desc: 'Restore 55 energy and double regeneration for 12 seconds.',
    cooldown: 45,
  },
  guardian: {
    name: 'Core Stabilizer',
    desc: 'Restore 5 objective health and absorb the next 3 leaks.',
    cooldown: 55,
  },
  industrial: {
    name: 'Salvage Contract',
    desc: 'Enemy rewards increase by 35% for 15 seconds.',
    cooldown: 55,
  },
  arcane: {
    name: 'Arcane Collapse',
    desc: 'Damage and slow enemies across a large battlefield area.',
    cooldown: 60,
  },
};
ULT.getActiveCommander = function () {
  const selected = ADV_COMMANDERS.find((commander) => commander.id === advSelectedCommander);
  if (selected) return selected;
  const fallback =
    ADV_COMMANDERS.find((commander) => commander.id === 'engineer') || ADV_COMMANDERS[0] || null;
  if (fallback) {
    advSelectedCommander = fallback.id;
    try {
      localStorage.setItem('tdu-commander', fallback.id);
    } catch (error) {
      console.warn('[Tower Defense] Unable to repair saved commander selection.', error);
    }
  }
  return fallback;
};
ULT.getActiveCommanderSkill = function () {
  const commander = ULT.getActiveCommander();
  return (
    ULT.commanderActive?.[commander?.id] ||
    ULT.commanderActive?.engineer || {
      name: 'Commander Support',
      desc: 'No active skill is configured.',
      cooldown: 0,
    }
  );
};
// CHALLENGE DEFINITIONS
// Each challenge has its own rules, reward, and twenty-wave schedule.
ULT.challenges = [
  {
    id: 'one_tower',
    name: 'One Tower Only',
    desc: 'Build no more than one tower. Upgrade choices matter.',
    waves: 20,
    maxTowers: 1,
    reward: 260,
  },
  {
    id: 'limited_budget',
    name: 'Limited Budget',
    desc: 'Start with a small reserve and reduced rewards.',
    waves: 20,
    startCoins: 180,
    reward: 320,
  },
  {
    id: 'no_upgrades',
    name: 'No Upgrades',
    desc: 'Build a diverse defense, but tower upgrades are disabled.',
    waves: 20,
    noUpgrades: true,
    reward: 280,
  },
  {
    id: 'speed_trial',
    name: 'Speed Challenge',
    desc: 'Hostiles move much faster.',
    waves: 20,
    enemyScale: 1.65,
    reward: 350,
  },
  {
    id: 'boss_rush',
    name: 'Boss Rush',
    desc: 'Bosses arrive with short preparation windows.',
    waves: 20,
    bossRush: true,
    reward: 500,
  },
  {
    id: 'randomizer',
    name: 'Tower Randomizer',
    desc: 'Your tower selection changes between waves.',
    waves: 20,
    randomTowers: true,
    reward: 400,
  },
  {
    id: 'survival_night',
    name: 'Survival Night',
    desc: 'Fog reduces range and hostiles are reinforced.',
    waves: 20,
    weather: 'Fog',
    enemyScale: 1.22,
    reward: 360,
  },
  {
    id: 'no_abilities',
    name: 'No Abilities',
    desc: 'Defend using towers only. Special and commander abilities are disabled.',
    waves: 20,
    noAbilities: true,
    reward: 320,
  },
  {
    id: 'double_trouble',
    name: 'Double Trouble',
    desc: 'Two enemy routes are active.',
    waves: 20,
    doublePath: true,
    reward: 450,
  },
  {
    id: 'economy_trial',
    name: 'Economy Challenge',
    desc: 'Build a stable economy and survive twenty waves.',
    waves: 20,
    economy: true,
    reward: 520,
  },
];
ULT.regions = [
  {
    id: 'frontier',
    name: 'The Frontier',
    maps: ['meadow', 'dunes'],
    desc: 'Open fields and buried ruins.',
  },
  {
    id: 'frostline',
    name: 'The Frostline',
    maps: ['frozen', 'haunted'],
    desc: 'Frozen outposts and dark woodland corridors.',
  },
  {
    id: 'industry',
    name: 'The Industrial Belt',
    maps: ['neon', 'volcanic'],
    desc: 'A neon city and a volcanic complex.',
  },
  {
    id: 'outerrim',
    name: 'The Outer Rim',
    maps: ['alien', 'space'],
    desc: 'An alien biosphere and orbital fortress.',
  },
];
// CAMPAIGN MISSIONS
// Every map has three separate levels: Recon, Supply, and Boss Incursion.
ULT.missions = [];
ULT.regions.forEach((r, ri) =>
  r.maps.forEach((mapId, mi) => {
    const map = getMap(mapId);
    ULT.missions.push(
      {
        id: mapId + '_recon',
        region: r.id,
        mapId,
        name: map.name + ' · Reconnaissance',
        type: 'Recon',
        waves: 20,
        desc: 'Establish a defensive foothold.',
        reward: 120 + ri * 25,
        objectives: [
          {
            name: 'Perfect perimeter',
            desc: 'Do not lose objective health.',
            reward: 65,
            test: (g) => g.lives === g.runStartLives,
          },
          {
            name: 'Lean construction',
            desc: 'Finish with six or fewer towers.',
            reward: 45,
            test: (g) => g.towers.length <= 6,
          },
        ],
      },
      {
        id: mapId + '_supply',
        region: r.id,
        mapId,
        name: map.name + ' · Supply Route',
        type: 'Supply',
        waves: 20,
        desc: 'Protect a convoy during an extended assault.',
        reward: 165 + ri * 30,
        objectives: [
          {
            name: 'Hold your ground',
            desc: 'Do not sell any towers.',
            reward: 70,
            test: (g) => (g.runSold || 0) === 0,
          },
          {
            name: 'Damage threshold',
            desc: 'Deal at least 2,000 damage.',
            reward: 60,
            test: (g) => g.runDamage >= 2000,
          },
        ],
      },
      {
        id: mapId + '_boss',
        region: r.id,
        mapId,
        name: map.name + ' · Boss Incursion',
        type: 'Boss',
        waves: 20,
        desc: 'Survive the assault and defeat a regional boss.',
        reward: 240 + ri * 40,
        boss: true,
        objectives: [
          {
            name: 'Boss response',
            desc: 'Finish with at least half objective health.',
            reward: 100,
            test: (g) => g.lives >= Math.ceil(g.maxLives * 0.5),
          },
          {
            name: 'Combined arms',
            desc: 'Finish with at least three tower categories.',
            reward: 75,
            test: (g) => new Set(g.towers.map((t) => getTower(t.type)?.category)).size >= 3,
          },
        ],
      }
    );
  })
);
ULT.challengeById = (id) => ULT.challenges.find((x) => x.id === id);
// CAMPAIGN PROGRESSION
// A mission unlocks after the previous mission has been completed.
ULT.missionUnlocked = (m) => {
  const i = ULT.missions.findIndex((x) => x.id === m.id);
  return i === 0 || meta.campaignCleared.includes(ULT.missions[i - 1]?.id);
};
ULT.branchMap = {};
TOWERS.forEach((t) => {
  const title = t.name.split(' ').slice(0, 2).join(' ');
  const damage =
    {
      physical: 'Ballistic Overdrive',
      explosive: 'Warhead Calibration',
      energy: 'Core Amplification',
      fire: 'Thermal Expansion',
      ice: 'Cryogenic Focus',
      electric: 'Conductive Overload',
      poison: 'Toxin Concentration',
      support: 'Field Optimization',
    }[t.damageType] || 'Platform Overdrive';
  const speed =
    {
      physical: 'Rapid Cycling',
      explosive: 'Automated Reload',
      energy: 'Quantum Repeater',
      fire: 'Thermal Feed',
      ice: 'Cryo Frequency',
      electric: 'Arc Acceleration',
      poison: 'Catalyst Pump',
      support: 'Relay Synchronization',
    }[t.damageType] || 'Rapid Cycling';
  const spec =
    {
      antiAir: 'Interceptor Guidance',
      gravity: 'Singularity Control',
      mine: 'Proximity Network',
      economy: 'Resource Extraction',
      repair: 'Emergency Protocol',
      burn: 'Inferno Protocol',
      debuff: 'Weakening Matrix',
      pierce: 'Penetration Optics',
      chain: 'Chain Conduction',
      shield: 'Defensive Matrix',
      sonic: 'Resonance Tuning',
      summon: 'Drone Coordination',
      quantum: 'Portal Calibration',
      auraSlow: 'Time Dilation',
    }[t.role] || 'Tactical Specialization';
  ULT.branchMap[t.id] = {
    damage: {
      name: title + ' · ' + damage,
      levels: [
        {
          name: 'Reinforced Payload',
          desc: 'Damage +12% and critical chance +2%.',
          d: 1.12,
          c: 0.02,
        },
        { name: 'Armor Fracture', desc: 'Damage +14% and armor penetration +1.', d: 1.14, p: 1 },
        {
          name: 'Overcharged Core',
          desc: 'Damage +18% and critical damage +15%.',
          d: 1.18,
          cd: 0.15,
        },
      ],
    },
    speed: {
      name: title + ' · ' + speed,
      levels: [
        {
          name: 'Servo Calibration',
          desc: 'Attack speed +10% and projectile speed +10%.',
          r: 1.1,
          ps: 1.1,
        },
        {
          name: 'Predictive Tracking',
          desc: 'Attack speed +12% and critical chance +2%.',
          r: 1.12,
          c: 0.02,
        },
        {
          name: 'Overclocked Mechanism',
          desc: 'Attack speed +15% and damage +4%.',
          r: 1.15,
          d: 1.04,
        },
      ],
    },
    special: {
      name: title + ' · ' + spec,
      levels: [
        {
          name: 'Expanded Field',
          desc: 'Range +8% and special effects +10%.',
          range: 1.08,
          s: 1.1,
        },
        {
          name: 'Tactical Integration',
          desc: 'Range +8%, critical chance +2%, effect duration +15%.',
          range: 1.08,
          c: 0.02,
          s: 1.15,
        },
        {
          name: 'Mastery Protocol',
          desc: 'Range +12% and special damage +10%.',
          range: 1.12,
          s: 1.1,
          d: 1.1,
        },
      ],
    },
  };
  t.upgradeBranches = ULT.branchMap[t.id];
  t.resistances ||= {};
});
ULT.branchTotals = (t) => {
  const levels = t.advancedUpgrades || t.upgrades || { damage: 0, speed: 0, special: 0 };
  const v = { d: 1, r: 1, range: 1, c: 0, cd: 1.5, p: 0, ps: 1, s: 1 };
  ['damage', 'speed', 'special'].forEach((b) => {
    for (let i = 0; i < Math.min(3, levels[b] || 0); i++) {
      const x = ULT.branchMap[t.type]?.[b]?.levels[i];
      if (!x) continue;
      v.d *= x.d || 1;
      v.r *= x.r || 1;
      v.range *= x.range || 1;
      v.c += x.c || 0;
      v.cd += x.cd || 0;
      v.p += x.p || 0;
      v.ps *= x.ps || 1;
      v.s *= x.s || 1;
    }
  });
  return v;
};
ULT.applyCosmetics = function () {
  ULT.base.advApplyCosmetics();
  const s = meta.settings;
  document.body.classList.toggle('high-contrast', !!s.highContrast);
  document.body.classList.toggle('colorblind', !!s.colorblind);
  document.body.classList.toggle('large-text', !!s.largeText);
};
ULT.base.getTowerStats;
getTowerStats = function (t) {
  const s = ULT.base.getTowerStats(t),
    b = ULT.branchTotals(t),
    p = meta.towerPrestige[t.type] || 0;
  s.damage *= b.d * (1 + p * (0.05 + (meta.tech?.engineering_prestige_1 || 0) * 0.01));
  s.rate *= b.r;
  s.range *= b.range * (1 + p * 0.01);
  s.critChance = Math.min(0.7, 0.04 + b.c + (meta.tech?.weapon_crit_1 || 0) * 0.02 + p * 0.01);
  s.critDamage = b.cd + (meta.tech?.weapon_crit_2 || 0) * 0.1;
  s.armorPen = b.p + (meta.tech?.weapon_pen_1 || 0);
  s.projectileSpeed = b.ps;
  s.specialMultiplier = b.s;
  if (game?.weather === 'Fog' && meta.settings.weatherEffects) s.range *= 0.86;
  if (game?.weather === 'Sandstorm' && meta.settings.weatherEffects) s.range *= 0.93;
  if (game?.weather === 'Rain' && t.type && getTower(t.type).damageType === 'electric')
    s.damage *= 1.15;
  if (game?.weather === 'Thunderstorm' && getTower(t.type).damageType === 'electric')
    s.damage *= 1.3;
  return s;
};
ULT.isTerrainBlocked = (x, y) => {
  const m = game?.map;
  if (!m) return false;
  const key = Math.floor(x / 50) + ',' + Math.floor(y / 50);
  if (m.buildBlocked?.includes(key)) return true;
  if (m.buildAllowed?.length && !m.buildAllowed.includes(key)) return true;
  const cell = (m.terrain || []).find((t) => x >= t.x && x < t.x + 50 && y >= t.y && y < t.y + 50);
  return cell?.type === 'blocked';
};
distanceToPath = function (x, y) {
  const paths = game?.map?.paths?.length ? game.map.paths : [game?.map?.path || []];
  let best = Infinity;
  paths.forEach((p) => {
    for (let i = 0; i < p.length - 1; i++)
      best = Math.min(best, pointSegmentDistance(x, y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]));
  });
  return best;
};
validPlacement = function (x, y) {
  let result = ULT.base.validPlacement(x, y);
  if (ULT.ignoreTowerUid && game) {
    const old = game.towers;
    game.towers = old.filter((t) => t.uid !== ULT.ignoreTowerUid);
    result = ULT.base.validPlacement(x, y);
    game.towers = old;
  }
  if (result) return result;
  if (ULT.isTerrainBlocked(x, y)) return 'This terrain is not marked as a buildable area.';
  return '';
};
createGame = function (mode, mapId) {
  const g = ULT.base.createGame(mode, mapId);
  g.mines ||= [];
  g.runSold = 0;
  g.runStartTime = Date.now();
  g.runLeaked = 0;
  g.runWaveKills = 0;
  g.campaignMission = mode === 'campaign' ? ULT.selectedMission : null;
  g.commanderCooldown = 0;
  g.commanderBuff = 0;
  g.commanderBuffType = '';
  g.coreShield = 0;
  g.repositionUid = null;
  g.challenge = mode === 'challenge' ? ULT.challengeById(ULT.selectedChallenge) : null;
  g.towerUsesThisRun = {};
  if (g.campaignMission) g.targetWaves = g.campaignMission.waves;
  g.coins += Math.max(0, (meta.tech?.economy_interest_1 || 0) * 22);
  const c = g.challenge;
  if (c) {
    g.targetWaves = c.waves || g.targetWaves;
    if (c.startCoins) g.coins = c.startCoins;
    if (c.enemyScale) g.enemyScale = c.enemyScale;
    if (c.weather) g.weather = c.weather;
    if (c.maxTowers) g.maxTowers = c.maxTowers;
    if (c.noUpgrades) g.noUpgrades = true;
    if (c.noAbilities) g.noAbilities = true;
    if (c.randomTowers) g.randomTowers = true;
    if (c.bossRush) g.bossRush = true;
    if (c.economy) g.economyChallenge = true;
    if (c.doublePath) {
      g.map = {
        ...g.map,
        paths: [
          g.map.path,
          [
            [0, 75],
            [160, 75],
            [160, 490],
            [420, 490],
            [420, 65],
            [705, 65],
            [705, 480],
            [900, 480],
          ],
        ],
      };
    }
  }
  g.coreShield = (meta.tech?.defense_shield_1 || 0) * 2;
  return g;
};
spawnEnemy = function (type) {
  if (!game) return;
  const paths = game.map.paths?.length ? game.map.paths : [game.map.path],
    path = paths[Math.floor(Math.random() * paths.length)],
    old = game.map.path;
  game.map.path = path;
  ULT.base.spawnEnemy(type);
  game.map.path = old;
  const e = game.enemies[game.enemies.length - 1];
  if (e) {
    e.path = path;
    e.waypoint = 1;
    e.x = path[0][0];
    e.y = path[0][1];
  }
};
updateEnemies = function (dt) {
  if (!game) return;
  const list = game.enemies;
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    if (!e || e.hp <= 0) {
      list.splice(i, 1);
      continue;
    }
    const d = ENEMIES[e.type] || ENEMIES.grunt;
    e.specialTimer = (e.specialTimer || 0) + dt;
    if (e.burn > 0) {
      e.burn = Math.max(0, e.burn - dt);
      applyDamage(e, (e.burnDps || d.burn || 4) * dt, 'fire');
    }
    if (e.poison > 0) {
      e.poison = Math.max(0, e.poison - dt);
      applyDamage(e, (e.poisonDps || d.poison || 4) * dt, 'poison');
    }
    if (e.hp <= 0) continue;
    if (e.regeneration || d.regen)
      e.hp = Math.min(e.maxHp, e.hp + (e.regeneration || d.regen) * dt);
    if (d.healer || e.healer) {
      e.healTimer = (e.healTimer || 0) - dt;
      if (e.healTimer <= 0) {
        e.healTimer = 1;
        list.forEach((o) => {
          if (o.uid !== e.uid && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < 95)
            o.hp = Math.min(o.maxHp, o.hp + 14);
        });
      }
    }
    if (d.stealth) e.hidden = Math.floor(e.specialTimer / 3) % 2 === 1;
    if (d.phase || d.phased) e.phased = Math.floor(e.specialTimer / 4) % 2 === 1;
    if (d.burrow) e.hidden = Math.floor(e.specialTimer / 3.5) % 2 === 1;
    if (d.teleport && e.specialTimer > 5) {
      e.specialTimer = 0;
      const p = e.path || game.map.path;
      e.waypoint = Math.min(p.length - 1, e.waypoint + 1);
      e.x = p[e.waypoint][0];
      e.y = p[e.waypoint][1];
      e.progress += 85;
    }
    if (d.shieldAura)
      list.forEach((o) => {
        if (o.uid !== e.uid && Math.hypot(o.x - e.x, o.y - e.y) < 88)
          o.shield = Math.min(o.maxShield || 100, (o.shield || 0) + 4 * dt);
      });
    if (d.commandAura)
      list.forEach((o) => {
        if (o.uid !== e.uid && Math.hypot(o.x - e.x, o.y - e.y) < 110) o.commandBoost = 0.12;
      });
    if (d.parasite) game.energy = Math.max(0, game.energy - dt * 0.5);
    if (d.saboteur) {
      e.sabotage = (e.sabotage || 0) - dt;
      if (e.sabotage <= 0) {
        e.sabotage = 3;
        game.towers.forEach((t) => {
          if (Math.hypot(t.x - e.x, t.y - e.y) < 100) t.jammed = Math.max(t.jammed || 0, 1.25);
        });
      }
    }
    if (d.spawner && e.specialTimer > 7) {
      e.specialTimer = 0;
      spawnEnemy('swarm');
      spawnEnemy('swarm');
    }
    if (e.boss) {
      const phase = e.hp / e.maxHp <= 0.33 ? 3 : e.hp / e.maxHp <= 0.66 ? 2 : 1;
      if (phase > (e.phase || 1)) {
        e.phase = phase;
        e.speed *= 1.14;
        e.shield = Math.min(e.maxShield || 500, (e.shield || 0) + e.maxHp * 0.06);
        game.energy = Math.min(
          game.maxEnergy,
          game.energy + 15 + (meta.tech?.intelligence_boss_1 || 0) * 3
        );
        game.shake = 0.16;
        game.floating.push({
          x: e.x,
          y: e.y - 42,
          text: 'PHASE ' + phase + ' // ' + d.name.toUpperCase(),
          color: '#ffe18a',
          life: 1.4,
          max: 1.4,
          size: 14,
        });
        meta.stats.highestBossPhase = Math.max(meta.stats.highestBossPhase || 0, phase);
      }
      e.bossTimer = (e.bossTimer || 0) - dt;
      if (e.bossTimer <= 0) {
        e.bossTimer = Math.max(4.2, 8 - (phase - 1));
        const id = e.type;
        if (id === 'iron_colossus') {
          e.armor = Math.min(28, e.armor + 2);
          e.speed *= 1.06;
        } else if (['swarm_queen', 'swarmqueen', 'hive_mother'].includes(id)) {
          spawnEnemy('swarm');
          spawnEnemy('swarm');
          spawnEnemy('flyer');
        } else if (id === 'frost_titan') {
          game.towers.forEach((t) => {
            if (Math.hypot(t.x - e.x, t.y - e.y) < 180) t.jammed = Math.max(t.jammed || 0, 1.5);
          });
        } else if (id === 'void_destroyer') {
          const p = e.path || game.map.path;
          e.waypoint = Math.min(p.length - 1, e.waypoint + 1);
          e.x = p[e.waypoint][0];
          e.y = p[e.waypoint][1];
        } else if (id === 'inferno_dragon') {
          game.towers.forEach((t) => {
            if (Math.hypot(t.x - e.x, t.y - e.y) < 135) t.jammed = Math.max(t.jammed || 0, 0.8);
          });
        } else if (['cyber_overlord', 'final_architect'].includes(id)) {
          game.towers.forEach((t) => {
            if (Math.hypot(t.x - e.x, t.y - e.y) < 150) t.jammed = Math.max(t.jammed || 0, 1.2);
          });
          if (id === 'final_architect') spawnEnemy('shieldedelite');
        } else if (id === 'ancient_guardian')
          e.shield = Math.min(e.maxShield || 700, (e.shield || 0) + 160);
        else if (id === 'storm_leviathan') {
          game.shake = 0.15;
          game.towers.forEach((t) => {
            if (Math.hypot(t.x - e.x, t.y - e.y) < 115) t.jammed = Math.max(t.jammed || 0, 0.9);
          });
        } else if (id === 'devourer') {
          const prey = list.find((o) => o.uid !== e.uid && !o.boss && o.hp > 0);
          if (prey) {
            e.hp = Math.min(e.maxHp, e.hp + Math.min(240, prey.hp));
            prey.hp = 0;
          }
        } else if (id === 'eclipse') {
          spawnEnemy('phase');
          spawnEnemy('micro_interceptor');
          e.shield = Math.min(e.maxShield || 1400, e.shield + 150);
        } else if (id === 'mirror_king') spawnEnemy('mimic');
      }
    }
    if (e.hp <= 0) continue;
    if (e.slow > 0) {
      e.slow = Math.max(0, e.slow - dt);
      e.speed = Math.max(10, (e.baseSpeed || d.speed) * (e.slow > 0 ? 0.53 : 1));
    } else if (e.baseSpeed) e.speed = e.baseSpeed;
    if (e.jammed > 0) e.jammed = Math.max(0, e.jammed - dt);
    e.flash = Math.max(0, (e.flash || 0) - dt);
    const path = e.path || game.map.path,
      p = path[e.waypoint];
    if (!p) {
      if (game.coreShield > 0) game.coreShield--;
      else game.lives--;
      game.runLeaked++;
      list.splice(i, 1);
      if (game.lives <= 0) {
        endGame(false);
        return;
      }
      continue;
    }
    const dx = p[0] - e.x,
      dy = p[1] - e.y,
      dist = Math.hypot(dx, dy),
      step = e.speed * dt * (e.boss ? 0.92 : 1);
    if (dist <= step + 1) {
      e.x = p[0];
      e.y = p[1];
      e.waypoint++;
      e.progress = (e.progress || 0) + dist;
    } else {
      e.x += (dx / dist) * step;
      e.y += (dy / dist) * step;
      e.progress = (e.progress || 0) + step;
    }
    (game.map.terrain || []).forEach((h) => {
      if (e.x >= h.x && e.x < h.x + 50 && e.y >= h.y && e.y < h.y + 50) {
        if (h.type === 'lava' || h.type === 'electric') {
          e.hazard = (e.hazard || 0) - dt;
          if (e.hazard <= 0) {
            e.hazard = 0.5;
            applyDamage(e, h.type === 'lava' ? 18 : 12, h.type === 'lava' ? 'fire' : 'electric');
          }
        }
        if (h.type === 'ice') {
          e.baseSpeed ??= e.speed;
          e.speed *= Math.max(0.9, 1 - dt * 0.08);
        }
        if (h.type === 'wind' && d.flying) e.speed *= 1.06;
      }
    });
  }
};
getTowerStats = function (t) {
  const s = ULT.base.getTowerStats(t),
    b = ULT.branchTotals(t),
    p = meta.towerPrestige[t.type] || 0;
  s.damage *= b.d * (1 + p * (0.05 + (meta.tech?.engineering_prestige_1 || 0) * 0.01));
  s.rate *= b.r;
  s.range *= b.range * (1 + p * 0.01);
  s.critChance = Math.min(0.7, 0.04 + b.c + (meta.tech?.weapon_crit_1 || 0) * 0.02 + p * 0.01);
  s.critDamage = b.cd + (meta.tech?.weapon_crit_2 || 0) * 0.1;
  s.armorPen = b.p + (meta.tech?.weapon_pen_1 || 0);
  s.specialMultiplier = b.s;
  s.projectileSpeed = b.ps;
  const def = getTower(t.type),
    level = t.upgrades?.special || 0;
  s.specialLevel = level;
  s.splashRadius = (def.splash || 0) * (1 + level * 0.13);
  s.chainTargets = (def.chain || 1) + Math.floor(level * 0.65);
  s.pierceTargets = (def.pierce || 0) + level;
  s.slowDuration = 1.8 + level * 0.42;
  s.slowStrength = Math.min(0.78, (def.slow || 0.35) + level * 0.07);
  s.burnDps = (def.burn || 0) * b.s;
  s.poisonDps = (def.poison || 0) * b.s;
  s.incomePerPulse = (def.income || 0) * (1 + level * 0.22);
  s.healPerPulse = (def.heal || 1) + level;
  s.mineRadius = (def.splash || 55) * (1 + level * 0.14);
  s.empRadius = 105 + level * 14;
  const nearby =
    game?.towers?.filter((o) => o.uid !== t.uid && Math.hypot(o.x - t.x, o.y - t.y) < 165) || [];
  const support = nearby
    .filter((o) => o.type === 'support')
    .sort((a, b) => (b.upgrades?.special || 0) - (a.upgrades?.special || 0))[0];
  if (support) s.rate *= (1.22 + (support.upgrades?.special || 0) * 0.06) / 1.22;
  const shield = nearby
    .filter((o) => getTower(o.type)?.role === 'shield')
    .sort((a, b) => (b.upgrades?.special || 0) - (a.upgrades?.special || 0))[0];
  if (shield) {
    const bonus = 0.06 + (shield.upgrades?.special || 0) * 0.035;
    s.damage *= 1 + bonus;
    s.range *= 1 + (shield.upgrades?.special || 0) * 0.025;
  }
  return s;
};
applyDamage = function (e, amount, type, tower = null) {
  if (!e || e.hp <= 0) return;
  const d = ENEMIES[e.type] || {},
    res = e.resistances || d.resistances || {};
  let value = amount;
  if (tower && ['gravity', 'blackhole', 'singularity'].includes(tower.type)) e.gravityMarked = true;
  if (type !== 'true' && res[type] !== undefined) value *= Math.max(0, 1 - res[type]);
  if (tower) {
    const st = getTowerStats(tower);
    let critical = Math.random() < st.critChance;
    if (critical) value *= st.critDamage;
    const armor = e.armor;
    e.armor = Math.max(0, (e.armor || 0) - st.armorPen);
    if (type === 'explosive' && e.slow > 0 && game.towers.some((t) => t.type === 'frost'))
      value *= 1.25;
    if (
      type === 'electric' &&
      game.map.terrain?.some(
        (h) => h.type === 'water' && Math.hypot(h.x + 25 - tower.x, h.y + 25 - tower.y) < 90
      )
    )
      value *= 1.2;
    if ((type === 'fire' || type === 'poison') && e.burn > 0 && e.poison > 0) value *= 1.16;
    if (type === 'explosive' && e.gravityMarked) value *= 1.2;
    if (
      type === 'physical' &&
      tower.type === 'sniper' &&
      e.slow > 0 &&
      game.towers.some((x) => x.type === 'chrono')
    )
      value *= 1.12;
    if (
      type === 'energy' &&
      tower.type === 'laser' &&
      game.towers.some(
        (x) => getTower(x.type)?.role === 'shield' && Math.hypot(x.x - tower.x, x.y - tower.y) < 165
      )
    )
      value *= 1.1;
    ULT.base.applyDamage(e, value, type, tower);
    e.armor = armor;
    if (critical && game?.floating)
      game.floating.push({
        x: e.x,
        y: e.y - 28,
        text: 'CRITICAL!',
        color: '#ffe18a',
        life: 0.75,
        max: 0.75,
        size: 13,
      });
  } else ULT.base.applyDamage(e, value, type, tower);
  meta.stats.damageByType[type] = (meta.stats.damageByType[type] || 0) + value;
};
function ultPrestige(t) {
  const p = meta.towerPrestige[t.type] || 0,
    cost = 1200 + p * 650 + getTower(t.type).cost * 2;

  const upgradeValues = Object.values(t.upgrades);
  let upgradeTotal = 0;

  for (let i = 0; i < upgradeValues.length; i++) {
    upgradeTotal += upgradeValues[i];
  }

  if (t.level < 7 || upgradeTotal < 6) {
    toast('Prestige requires level 7 and six branch upgrades.', 'bad');
    return;
  }
  if (game.coins < cost) {
    toast('Prestige requires ' + money(cost) + ' match credits.', 'bad');
    return;
  }
  confirmModal(
    'Prestige ' + getTower(t.type).name + '?',
    'This resets this tower to level 1 and removes its branch upgrades/evolution. Future copies gain permanent damage, range, and critical bonuses.',
    () => {
      if (!game || !game.towers.includes(t) || game.coins < cost) return;
      game.coins -= cost;
      t.invested = getTower(t.type).cost;
      t.level = 1;
      t.upgrades = { damage: 0, speed: 0, special: 0 };
      t.advancedUpgrades = { damage: 0, speed: 0, special: 0 };
      t.treeRanks = { path0: 0, path1: 0, path2: 0 };
      t.masteryAbility = false;
      t.masteryReady = false;
      t.evolved = false;
      meta.towerPrestige[t.type] = p + 1;
      meta.stats.towerPrestiges++;
      ultSave();
      renderCommandPanel();
      syncHud();
      toast('Prestige ' + (p + 1) + ' unlocked for ' + getTower(t.type).name + '.', 'good');
    }
  );
}
ULT.prestige = ultPrestige;
ULT.originalFire = fireTower;
fireTower = function (t, dt) {
  const d = getTower(t.type),
    st = getTowerStats(t),
    projectileSkin = ADV_COSMETICS.find((c) => c.id === advCosmetics.equipped?.projectile);
  const old = {
    color: d.color,
    range: d.range,
    rate: d.rate,
    damage: d.damage,
    splash: d.splash,
    chain: d.chain,
    pierce: d.pierce,
    burn: d.burn,
    poison: d.poison,
    income: d.income,
    heal: d.heal,
    slow: d.slow,
  };
  if (projectileSkin) d.color = projectileSkin.value;
  d.range = st.range;
  d.rate = st.rate;
  d.damage = st.damage / Math.max(0.01, 1 + (t.upgrades.damage || 0) * 0.28);
  d.splash = st.splashRadius || d.splash;
  d.chain = st.chainTargets;
  d.pierce = st.pierceTargets;
  d.burn = st.burnDps || d.burn;
  d.poison = st.poisonDps || d.poison;
  d.income = st.incomePerPulse || d.income;
  d.heal = st.healPerPulse || d.heal;
  d.slow = old.slow || ['gravity', 'auraSlow'].includes(d.role) ? st.slowDuration : old.slow;
  try {
    if (t.jammed > 0) {
      t.jammed = Math.max(0, t.jammed - dt);
      return;
    }
    if (['emp', 'sonic', 'burn', 'pierce', 'ghost'].includes(d.role)) {
      t.cooldown -= dt;
      if (t.cooldown > 0) return;
      const target = chooseTarget(t, getTowerStats(t).range);
      if (!target) return;
      const st = getTowerStats(t);
      t.cooldown = 1 / Math.max(0.08, st.rate);
      t.rotation = Math.atan2(target.y - t.y, target.x - t.x);
      if (d.role === 'emp') {
        game.enemies
          .filter((e) => Math.hypot(e.x - target.x, e.y - target.y) < 105)
          .slice(0, (d.chain || 3) + 1)
          .forEach((e) => {
            applyDamage(e, st.damage, 'electric', t);
            if (ENEMIES[e.type]?.mechanical) e.jammed = 1.3;
          });
      }
      if (d.role === 'sonic') {
        game.enemies.forEach((e) => {
          const dist = Math.hypot(e.x - target.x, e.y - target.y);
          if (dist < (d.splash || 46)) {
            applyDamage(e, st.damage * (1 - (dist / (d.splash || 46)) * 0.35), 'energy', t);
            e.slow = Math.max(e.slow, 1.5);
            e.baseSpeed ??= e.speed;
            e.speed = Math.max(10, e.speed * 0.7);
          }
        });
      }
      if (d.role === 'burn') {
        game.enemies.forEach((e) => {
          const dist = Math.hypot(e.x - target.x, e.y - target.y);
          if (dist < 55) {
            applyDamage(e, st.damage, 'fire', t);
            e.burn = 3;
            e.burnDps = (d.burn || 13) * st.specialMultiplier;
          }
        });
      }
      if (d.role === 'pierce' || d.role === 'ghost') {
        const hits = game.enemies
          .filter(
            (e) =>
              e.hp > 0 &&
              pointSegmentDistance(e.x, e.y, t.x, t.y, target.x, target.y) < Math.max(14, e.radius)
          )
          .sort((a, b) => b.progress - a.progress)
          .slice(0, d.pierce || 4);
        hits.forEach((e, i) => applyDamage(e, st.damage * (i === 0 ? 1 : 0.72), d.damageType, t));
        game.effects.push({
          type: 'beam',
          x: t.x,
          y: t.y,
          x2: target.x,
          y2: target.y,
          life: 0.25,
          max: 0.25,
          color: d.color,
        });
      }
      game.effects.push({
        type: 'burst',
        x: target.x,
        y: target.y,
        life: 0.32,
        max: 0.32,
        color: d.color,
      });
      return;
    }
    if (d.role === 'shield' && d.rate === 0) return;
    ULT.base.fireTower(t, dt);
  } finally {
    d.color = old.color;
    d.range = old.range;
    d.rate = old.rate;
    d.damage = old.damage;
    d.splash = old.splash;
    d.chain = old.chain;
    d.pierce = old.pierce;
    d.burn = old.burn;
    d.poison = old.poison;
    d.income = old.income;
    d.heal = old.heal;
    d.slow = old.slow;
  }
};
placeTower = function (type, x, y) {
  if (game?.maxTowers && game.towers.length >= game.maxTowers) {
    toast('This challenge allows only ' + game.maxTowers + ' tower(s).', 'bad');
    return;
  }
  const before = game?.towers.length || 0;
  ULT.base.placeTower(type, x, y);
  if (game && game.towers.length > before) {
    const t = game.towers.at(-1);
    t.advancedUpgrades = { ...t.upgrades };
    meta.stats.towerUses[type] = (meta.stats.towerUses[type] || 0) + 1;
    meta.stats.mostUsedTower = Object.entries(meta.stats.towerUses).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0];
    meta.stats.favoriteTowerCategory = getTower(type).category;
  }
};
upgradeTower = function (branch) {
  if (game?.noUpgrades) {
    toast('This challenge disables upgrades.', 'bad');
    return;
  }
  const t = game?.towers.find((x) => x.uid === game.selectedTowerUid);
  if (!t) return;
  const n = t.upgrades[branch] || 0;
  ULT.base.upgradeTower(branch);
  if (t.upgrades[branch] > n) t.advancedUpgrades = { ...t.upgrades };
};
sellTower = function () {
  if (!game) return;
  game.runSold = (game.runSold || 0) + 1;
  ULT.base.sellTower();
};
validPlacement = ULT.base.validPlacement;
validPlacement = function (x, y) {
  let oldResult,
    oldTowers = game?.towers;
  if (ULT.ignoreTowerUid && game) {
    game.towers = oldTowers.filter((t) => t.uid !== ULT.ignoreTowerUid);
    oldResult = ULT.base.validPlacement(x, y);
    game.towers = oldTowers;
  } else oldResult = ULT.base.validPlacement(x, y);
  if (oldResult) return oldResult;
  const key = Math.floor(x / 50) + ',' + Math.floor(y / 50),
    m = game?.map;
  if (m?.buildBlocked?.includes(key)) return 'This terrain is marked as blocked.';
  if (m?.buildAllowed?.length && !m.buildAllowed.includes(key))
    return 'This area is outside the approved building zone.';
  return '';
};
onCanvasClick = function (event) {
  if (game?.repositionUid) {
    onCanvasMove(event);
    const t = game.towers.find((x) => x.uid === game.repositionUid);
    if (!t) {
      game.repositionUid = null;
      return;
    }
    ULT.ignoreTowerUid = t.uid;
    const error = validPlacement(pointer.x, pointer.y);
    ULT.ignoreTowerUid = null;
    const price = Math.max(
      25,
      Math.round(getTower(t.type).cost * 0.25 * (1 - (meta.tech?.engineering_move_1 || 0) * 0.15))
    );
    if (error) {
      toast(error, 'bad');
      return;
    }
    if (game.coins < price) {
      toast('Repositioning costs ' + price + ' credits.', 'bad');
      return;
    }
    game.coins -= price;
    game.runSpent += price;
    t.x = pointer.x;
    t.y = pointer.y;
    t.invested += price;
    game.repositionUid = null;
    renderCommandPanel();
    syncHud();
    toast('Tower repositioned.', 'good');
    return;
  }
  ULT.base.onCanvasClick(event);
};
drawTower = function (c, t) {
  const old = t.rotation || 0,
    def = getTower(t.type),
    col = def.color,
    skin = ADV_COSMETICS.find((x) => x.id === advCosmetics.equipped?.tower);
  t.rotation = old + (t.orientation || 0);
  if (skin) def.color = skin.value;
  ULT.base.drawTower(c, t);
  def.color = col;
  t.rotation = old;
};
drawScenery = function (c, map) {
  ULT.base.drawScenery(c, map);
  for (const cell of map.terrain || []) {
    c.save();
    c.globalAlpha = 0.48;
    c.fillStyle =
      {
        lava: '#f36b42',
        ice: '#83dfff',
        water: '#287ebd',
        electric: '#d5b4ff',
        wind: '#d6e8ed',
        energy: '#ffd16b',
        blocked: '#233345',
      }[cell.type] || '#657b8e';
    c.fillRect(cell.x, cell.y, 50, 50);
    c.strokeStyle = 'rgba(255,255,255,.3)';
    c.strokeRect(cell.x, cell.y, 50, 50);
    c.restore();
  }
  (map.paths || []).slice(1).forEach((p, i) => {
    c.save();
    c.beginPath();
    p.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.lineWidth = 42;
    c.strokeStyle = i % 2 ? '#506e86' : '#6a825e';
    c.stroke();
    c.setLineDash([8, 10]);
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(255,238,198,.6)';
    c.stroke();
    c.setLineDash([]);
    c.restore();
  });
};
drawBattlefield = function () {
  ULT.base.drawBattlefield();
  if (!game || !ctx) return;
  ctx.save();
  for (let i = 0; i < game.towers.length; i++)
    for (let j = i + 1; j < game.towers.length; j++) {
      const a = game.towers[i],
        b = game.towers[j],
        pair = [a.type, b.type].sort().join(':');
      if (
        [
          'explosive:frost',
          'rapid:support',
          'laser:shield',
          'artillery:gravity',
          'flame:poison',
          'chrono:sniper',
        ].includes(pair) &&
        Math.hypot(a.x - b.x, a.y - b.y) < 170
      ) {
        ctx.strokeStyle = 'rgba(255,211,107,.28)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  ctx.restore();
};
getRefundRate = function () {
  return Math.min(
    0.9,
    0.55 +
      (meta.upgrades.refund || 0) * 0.03 +
      (meta.tech?.engineering2 || 0) * 0.02 +
      (game?.activeRelics?.includes('salvage_chip') ? 0.1 : 0)
  );
};
ULT.useCommanderSkill = function () {
  if (!game || game.status !== 'playing') return;
  if (game.challenge?.noAbilities) {
    toast('Commander skills are disabled in this challenge.', 'bad');
    return;
  }
  if (game.commanderCooldown > 0) {
    toast('Commander skill recharging: ' + Math.ceil(game.commanderCooldown) + 's.');
    return;
  }
  const id = advSelectedCommander;
  game.commanderCooldown = ULT.commanderActive[id]?.cooldown || 50;
  game.commanderBuff = 12;
  game.commanderBuffType = id;
  meta.stats.abilitiesUsed++;
  if (id === 'engineer') {
    toast('Rapid Construction active for 12 seconds.', 'good');
  }
  if (id === 'tactical') {
    toast('Precision Strike active: damage and critical chance increased.', 'good');
  }
  if (id === 'scientist') {
    game.energy = Math.min(game.maxEnergy, game.energy + 55);
    toast('Capacitor Surge: energy restored.', 'good');
  }
  if (id === 'guardian') {
    game.lives = Math.min(game.maxLives, game.lives + 5);
    game.coreShield += 3;
    toast('Core Stabilizer: health restored and three leaks shielded.', 'good');
  }
  if (id === 'industrial') {
    game.coins += 120;
    meta.stats.creditsEarned += 120;
    toast('Salvage Contract: 120 bonus credits and improved enemy rewards.', 'good');
  }
  if (id === 'arcane') {
    game.enemies.forEach((e) => {
      applyDamage(e, 280, 'energy');
      e.slow = Math.max(e.slow, 2.4);
      e.baseSpeed ??= e.speed;
      e.speed *= 0.45;
    });
    game.shake = 0.25;
    toast('Arcane Collapse deployed.', 'good');
  }
  game.effects.push({ type: 'freeze', x: 450, y: 280, life: 0.5, max: 0.5, color: '#b38aff' });
  ultSave();
  syncHud();
};
ULT.activateCommander = ULT.useCommanderSkill;
ULT.unlockSecret = function () {
  meta.secretFound ||= [];
  if (meta.secretFound.includes('eclipse_archive')) return;
  meta.secretFound.push('eclipse_archive');
  meta.secretBossUnlocked = true;
  ['ghost', 'singularity', 'sunforge'].forEach((id) => {
    if (!meta.unlocked.includes(id)) meta.unlocked.push(id);
  });
  const achievement = {
    id: 'secret_archive',
    name: 'Eclipse Archive',
    desc: 'Discover the hidden command archive.',
    reward: 250,
  };
  if (!ACHIEVEMENTS.some((x) => x.id === achievement.id)) ACHIEVEMENTS.push(achievement);
  unlockAchievement('secret_archive');
  ultSave();
  toast('SECRET FOUND: three hidden towers and the Eclipse Sovereign have been unlocked.', 'good');
};
spawnEnemy = (function (previous) {
  return function (type) {
    if (type === 'secret_boss' && meta.secretBossUnlocked) type = 'eclipse';
    const paths = game?.map?.paths?.length ? game.map.paths : [game?.map?.path || []],
      route = paths[Math.floor(Math.random() * paths.length)];
    if (!game) return;
    const old = game.map.path;
    game.map.path = route;
    previous(type);
    game.map.path = old;
    const e = game.enemies.at(-1);
    if (e) {
      e.path = route;
      e.waypoint = 1;
      e.x = route[0][0];
      e.y = route[0][1];
    }
  };
})(ULT.base.spawnEnemy);
ULT.originalUpdate = updateGame;
updateGame = function (dt) {
  if (!game) return;
  const wave = game.wave,
    active = game.waveActive;
  ULT.originalUpdate(dt);
  if (!game) return;
  if (game.status === 'playing') {
    meta.stats.timePlayed = (meta.stats.timePlayed || 0) + dt * (game.speed || 1);
    if (game.commanderCooldown > 0)
      game.commanderCooldown = Math.max(
        0,
        game.commanderCooldown - dt * (1 + (meta.tech?.energy_cooldown_1 || 0) * 0.05)
      );
    if (game.commanderBuff > 0) game.commanderBuff = Math.max(0, game.commanderBuff - dt);
    if (!game.waveActive && active && wave > 0 && ULT.waveSummary !== wave) {
      ULT.waveSummary = wave;
      game.waveClearedAt = Date.now();
      toast(
        'Wave ' +
          wave +
          ' summary · ' +
          (game.runWaveKills || 0) +
          ' defeats · ' +
          game.lastWaveReward +
          ' wave credits.',
        'good'
      );
      game.runWaveKills = 0;
    }
    if (meta.settings.autoWave && !game.waveActive && game.wave > 0) {
      game.autoWaveDelay = (game.autoWaveDelay ?? 4) - dt;
      if (game.autoWaveDelay <= 0) {
        game.autoWaveDelay = null;
        startWave();
      }
    }
    if (Math.floor(game.time) % 15 === 0 && game.lastProgressSave !== Math.floor(game.time)) {
      game.lastProgressSave = Math.floor(game.time);
      ultSave();
    }
  }
};
startWave = function () {
  if (!game) return;
  const quick = game.waveClearedAt && Date.now() - game.waveClearedAt < 9000;
  ULT.base.startWave();
  if (quick && game?.waveActive) {
    const bonus = 15 + game.wave * 2;
    game.coins += bonus;
    game.lastWaveReward += bonus;
    game.floating.push({
      x: 450,
      y: 75,
      text: 'QUICK DEPLOY +' + bonus,
      color: '#8af0b3',
      life: 1.2,
      max: 1.2,
      size: 13,
    });
  }
  if (game?.challenge?.bossRush) {
    game.spawnQueue = game.spawnQueue.filter((x) => x !== 'boss');
    game.spawnQueue.splice(Math.floor(game.spawnQueue.length * 0.5), 0, 'boss');
  }
  if (ULT.secretBossNext && meta.secretBossUnlocked) {
    game.spawnQueue.unshift('secret_boss');
    ULT.secretBossNext = false;
  } else if (
    game.mode === 'endless' &&
    meta.secretBossUnlocked &&
    game.wave >= 20 &&
    game.wave % 10 === 0
  )
    game.spawnQueue.push('secret_boss');
  if (game?.randomTowers) {
    game.allowedTowers = meta.unlocked
      .filter((id) => getTower(id))
      .sort(() => Math.random() - 0.5)
      .slice(0, 6);
    renderTowerList();
  }
};
endGame = function (won) {
  if (!game) return;
  const g = game;
  if (won && g.campaignMission) {
    const m = g.campaignMission,
      done = meta.campaignCleared.includes(m.id),
      results = m.objectives.map((o) => ({ ...o, complete: !!o.test(g) }));

    let bonus = 0;
    for (let i = 0; i < results.length; i++) {
      if (results[i].complete) {
        bonus += results[i].reward;
      }
    }
    g.optionalResults = results;
    g.missionStars = 1 + Math.min(2, results.filter((x) => x.complete).length);
    g.runMissionBonus = done ? 0 : m.reward + bonus;
    if (!done) {
      meta.campaignCleared.push(m.id);
      meta.credits += m.reward + bonus;
      meta.stats.creditsEarned += m.reward + bonus;
      meta.research += 5 + g.missionStars * 2;
    }
    if (meta.campaignCleared.length === ULT.missions.length) unlockAchievement('all_campaign');
  }
  if (won && g.challenge && !meta.challengeCleared.includes(g.challenge.id)) {
    meta.challengeCleared.push(g.challenge.id);
    meta.credits += g.challenge.reward;
    meta.stats.creditsEarned += g.challenge.reward;
    g.runMissionBonus = g.challenge.reward;
  }
  if (g.mode === 'endless') {
    const entry = {
      wave: g.wave,
      kills: g.runKills,
      damage: Math.round(g.runDamage),
      time: Math.round(g.time),
      map: g.map.name,
      loadout: advLoadouts.find((x) => x.id === advSelectedLoadout)?.name || 'Default',
      date: new Date().toISOString(),
    };
    meta.endlessRuns.push(entry);
    meta.endlessRuns.sort((a, b) => b.wave - a.wave || b.kills - a.kills);
    meta.endlessRuns = meta.endlessRuns.slice(0, 10);
    meta.bestEndless = Math.max(meta.bestEndless || 0, g.wave);
  }
  if (!won) meta.stats.missionsFailed++;
  ULT.base.endGame(won);
  ultSave();
};
ULT.applyCommanderBonus = function (stats, tower) {
  if (!game) return stats;
  if (game.commanderBuff > 0) {
    if (game.commanderBuffType === 'tactical') {
      stats.damage *= 1.25;
      stats.critChance = Math.min(0.8, stats.critChance + 0.2);
    }
    if (game.commanderBuffType === 'engineer') stats.buildDiscount = 0.25;
  }
  return stats;
};
ULT.base.killEnemy = killEnemy;
const ULT_PREV_GET = getTowerStats;
getTowerStats = function (t) {
  return ULT.applyCommanderBonus(ULT_PREV_GET(t), t);
};
ULT.buyTechnology = function (id) {
  const node = ADV_TECH.find((x) => x.id === id);
  if (!node) return;
  meta.tech ||= {};
  const lv = meta.tech[id] || 0,
    cost = node.cost * (lv + 1);
  if (lv >= node.max) {
    toast('Technology is fully researched.');
    return;
  }
  if (node.requires && !(meta.tech[node.requires] || 0)) {
    toast('Research the prerequisite first.', 'bad');
    return;
  }
  if (meta.research < cost) {
    toast('Not enough Research Data.', 'bad');
    return;
  }
  meta.research -= cost;
  meta.tech[id] = lv + 1;
  meta.stats.techUnlocked = (meta.stats.techUnlocked || 0) + 1;
  ultSave();
  advResearchScreen();
  toast(node.name + ' researched.', 'good');
};
ULT.resourceExchange = function (kind) {
  const rates = {
    creditsResearch: { cost: 300, amount: 20 },
    creditsMaterial: { cost: 450, amount: 3 },
    researchMaterial: { cost: 35, amount: 2 },
    creditsEnergy: { cost: 120, amount: 1 },
  };
  const r = rates[kind];
  if (!r) return;
  if (kind === 'creditsResearch' || kind === 'creditsMaterial' || kind === 'creditsEnergy') {
    if (meta.credits < r.cost) {
      toast('Not enough credits.', 'bad');
      return;
    }
    meta.credits -= r.cost;
    if (kind === 'creditsResearch') meta.research += r.amount;
    if (kind === 'creditsMaterial') meta.materials += r.amount;
    if (kind === 'creditsEnergy') meta.energyCells += r.amount;
  } else {
    if (meta.research < r.cost) {
      toast('Not enough research data.', 'bad');
      return;
    }
    meta.research -= r.cost;
    meta.materials += r.amount;
  }
  ultSave();
  toast('Resource exchange completed.', 'good');
  ULT.renderExchange();
};
ULT.getCommanderRequirement = function (c) {
  if (c.id === 'engineer') return 'Starting commander';
  if (c.id === 'tactical') return 'Commander level 3 + 250 credits';
  if (c.id === 'scientist') return 'Commander level 5 + 400 credits';
  if (c.id === 'guardian') return 'Complete 3 missions + 500 credits';
  if (c.id === 'industrial') return 'Earn 3,000 career credits + 550 credits';
  if (c.id === 'arcane') return 'Defeat 5 bosses + 700 credits';
  return 'Unknown requirement';
};
ULT.canUnlockCommander = function (c) {
  const condition = {
    tactical: meta.level >= 3,
    scientist: meta.level >= 5,
    guardian: meta.stats.missions >= 3,
    industrial: meta.stats.creditsEarned >= 3000,
    arcane: meta.stats.bosses >= 5,
  };
  return c.id === 'engineer' || !!condition[c.id];
};
ULT.unlockCommander = function (id) {
  const c = ADV_COMMANDERS.find((x) => x.id === id);
  if (!c) return;
  if (meta.commandersUnlocked.includes(id)) {
    advSelectedCommander = id;
    localStorage.setItem('tdu-commander', id);
    ULT.renderCommanders();
    return;
  }
  if (!ULT.canUnlockCommander(c)) {
    toast('Commander requirement not met: ' + ULT.getCommanderRequirement(c), 'bad');
    return;
  }
  const cost =
    { tactical: 250, scientist: 400, guardian: 500, industrial: 550, arcane: 700 }[id] || 0;
  if (meta.credits < cost) {
    toast('Not enough career credits.', 'bad');
    return;
  }
  meta.credits -= cost;
  meta.commandersUnlocked.push(id);
  advSelectedCommander = id;
  localStorage.setItem('tdu-commander', id);
  ultSave();
  ULT.renderCommanders();
  toast(c.name + ' commander unlocked.', 'good');
};
ULT.recordKill = function () {
  if (game) game.runWaveKills = (game.runWaveKills || 0) + 1;
};
ULT.applyRelicBonuses = function (g) {
  (g.activeRelics || []).forEach((id) => {
    const r = ADV_RELICS.find((x) => x.id === id);
    if (r?.health) {
      g.lives += r.health;
      g.maxLives += r.health;
    }
  });
};
ULT.renderCommanderSkill = function () {
  if (screen !== 'game' || !game) return;
  const area = document.querySelector('.battle-controls .control-group');
  if (!area || document.getElementById('ultimate-commander-skill')) return;
  const skill = ULT.getActiveCommanderSkill();
  if (!skill) return;
  area.insertAdjacentHTML(
    'beforeend',
    '<button class="button secondary small" id="ultimate-commander-skill" data-action="ultimate-commander-skill">' +
      skill.name +
      ' · ' +
      Math.ceil(game.commanderCooldown || 0) +
      's</button>'
  );
};
ULT.updateBossHud = function () {
  const host = document.getElementById('ultimate-boss-hud');
  if (!host || !game) return;
  const boss = game.enemies.find((e) => e.boss && e.hp > 0);
  if (!boss) {
    host.hidden = true;
    return;
  }
  host.hidden = false;
  const def = ENEMIES[boss.type];
  host.querySelector('.boss-name').textContent = def.name + ' · PHASE ' + (boss.phase || 1);
  host.querySelector('.boss-health-fill').style.width =
    Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
  host.querySelector('.boss-health-label').textContent = Math.ceil(boss.hp) + ' / ' + boss.maxHp;
};
ULT.secretBossUnlocked = () => !!meta.secretBossUnlocked;
ULT.loadCustomMaps = function () {
  try {
    const arr = JSON.parse(localStorage.getItem('tdu-custom-maps-v1') || '[]');
    if (Array.isArray(arr))
      arr.forEach((m) => {
        if (m?.id && Array.isArray(m.path) && !MAPS.some((x) => x.id === m.id)) MAPS.push(m);
      });
  } catch (e) {
    console.warn(e);
  }
};
ULT.loadCustomMaps();
document.addEventListener('click', (e) => {
  const brand = e.target.closest('.brand');
  if (brand) {
    ULT.secretTaps++;
    if (ULT.secretTaps >= 7) {
      ULT.secretTaps = 0;
      ULT.unlockSecret();
    }
  }
});

/* Follow-up hooks for career tracking, commander effects and secret discovery. */
if (!ACHIEVEMENTS.some((a) => a.id === 'all_campaign'))
  ACHIEVEMENTS.push({
    id: 'all_campaign',
    name: 'Conqueror of Worlds',
    desc: 'Complete all 24 regional campaign missions.',
    reward: 750,
  });
const ULT_BASE_KILL = ULT.base.killEnemy;
killEnemy = function (enemy) {
  if (!enemy || enemy.hp > 0 || enemy._ultimateKillCounted) return;
  enemy._ultimateKillCounted = true;
  if (game) game.runWaveKills = (game.runWaveKills || 0) + 1;
  if (ENEMIES[enemy.type]?.flying) meta.stats.airKills = (meta.stats.airKills || 0) + 1;
  if (
    [
      'juggernaut',
      'wraith',
      'siege',
      'voidbeast',
      'titan',
      'swarmqueen',
      'healerelite',
      'shieldedelite',
      'flyerelite',
      'splitterelite',
      'frostguard',
      'mechguard',
      'saboteur_elite',
    ].includes(enemy.type)
  )
    meta.stats.eliteKills = (meta.stats.eliteKills || 0) + 1;
  ULT_BASE_KILL(enemy);
};
const ULT_BASE_PLACE = placeTower;
placeTower = function (type, x, y) {
  const d = getTower(type),
    cost = d?.cost || 0,
    discount = game?.commanderBuffType === 'engineer' && game.commanderBuff > 0 ? 0.25 : 0;
  if (discount) d.cost = Math.max(1, Math.floor(cost * (1 - discount)));
  const before = game?.towers.length || 0;
  try {
    ULT_BASE_PLACE(type, x, y);
  } finally {
    if (d) d.cost = cost;
  }
  if (game && game.towers.length > before) {
    const t = game.towers.at(-1);
    game.towerUsesThisRun[type] = (game.towerUsesThisRun[type] || 0) + 1;
    meta.stats.towerUses[type] = (meta.stats.towerUses[type] || 0) + 1;
    meta.stats.mostUsedTower =
      Object.entries(meta.stats.towerUses).sort((a, b) => b[1] - a[1])[0]?.[0] || type;
    meta.stats.favoriteTowerCategory = d.category;
    meta.stats.mostPowerfulTower =
      game.towers.slice().sort((a, b) => b.invested - a.invested)[0]?.type || type;
  }
};
const ULT_BASE_SPAWN = spawnEnemy;
spawnEnemy = function (type) {
  const before = game?.enemies.length || 0;
  ULT_BASE_SPAWN(type);
  if (game && game.enemies.length > before) {
    const e = game.enemies.at(-1);
    if (game.commanderBuffType === 'industrial' && game.commanderBuff > 0)
      e.reward = Math.round(e.reward * 1.35);
    e.reward = Math.round(e.reward * (1 + (meta.tech?.economy_material_1 || 0) * 0.01));
    if (game.challenge?.economyChallenge) e.reward = Math.round(e.reward * 1.2);
  }
};
const ULT_BASE_UPDATE = updateGame;
updateGame = function (dt) {
  const energy = game?.energy || 0;
  ULT_BASE_UPDATE(dt);
  if (!game || game.status !== 'playing') return;
  if (game.commanderBuffType === 'scientist' && game.commanderBuff > 0)
    game.energy = Math.min(game.maxEnergy, game.energy + dt * 5.2 * (game.speed || 1));
  if (game.coreShield < 0) game.coreShield = 0;
  if (game.weather && meta.settings.weatherEffects === false) game.weatherVisualDisabled = true;
};
ULT.base.startGame = ULT.base.startGame || startGame;

const ULT_BASE_ACTIVATE_ABILITY = activateAbility;
activateAbility = function (id, x = null, y = null) {
  if (game?.challenge?.noAbilities) {
    toast('Special abilities are disabled in this challenge.', 'bad');
    return;
  }
  const costs = { meteor: 35, freeze: 30, repair: 25 },
    baseCost = costs[id] || 0;
  if (id === 'meteor' && x === null && y === null) {
    ULT_BASE_ACTIVATE_ABILITY(id, x, y);
    return;
  }
  const discount = Math.min(0.2, (meta.tech?.energy_cost_1 || 0) * 0.04);
  const before = game?.energy || 0;
  if (game && baseCost)
    game.energy = Math.min(game.maxEnergy + baseCost, before + baseCost * discount);
  ULT_BASE_ACTIVATE_ABILITY(id, x, y);
  if (game && game.energy < before) {
    meta.stats.abilitiesUsed = (meta.stats.abilitiesUsed || 0) + 1;
    if (id === 'repair' && (meta.tech?.defense_repair_1 || 0) > 0)
      game.lives = Math.min(game.maxLives, game.lives + (meta.tech.defense_repair_1 || 0));
  } else if (game && baseCost && game.energy > before) game.energy = before;
  if (game) syncHud();
};
const ULT_BASE_RANDOM_EVENT = advRandomEvent;
advRandomEvent = function () {
  ULT_BASE_RANDOM_EVENT();
  meta.stats.events = (meta.stats.events || 0) + 1;
  ultSave();
};

/* Material conversion and challenge-safe environmental rendering hooks. */
ULT.buyMaterialDrop = function () {
  meta.materials += Math.max(1, Math.floor((meta.tech?.economy_material_1 || 0) / 2));
};
