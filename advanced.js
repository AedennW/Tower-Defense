/* Tower Defense Ultimate: advanced progression and customization systems. */
const ADV_TOWERS = [
  {
    id: 'railgun',
    name: 'Railgun Platform',
    icon: '➤',
    category: 'Elite',
    cost: 430,
    damage: 195,
    rate: 0.24,
    range: 300,
    projectile: 'bullet',
    damageType: 'physical',
    color: '#d9e8ff',
    pierce: 3,
    role: 'pierce',
    description: 'A magnetic accelerator that punches through aligned targets.',
    special: 'Pierces multiple enemies.',
    unlockCost: 700,
  },
  {
    id: 'plasma',
    name: 'Plasma Turret',
    icon: '✹',
    category: 'Advanced',
    cost: 315,
    damage: 64,
    rate: 0.72,
    range: 164,
    projectile: 'shell',
    damageType: 'energy',
    color: '#a58cff',
    splash: 48,
    role: 'area',
    description: 'Launches volatile plasma that bursts on impact.',
    special: 'Area energy damage.',
    unlockCost: 520,
  },
  {
    id: 'orbital',
    name: 'Orbital Cannon',
    icon: '⌖',
    category: 'Elite',
    cost: 520,
    damage: 210,
    rate: 0.2,
    range: 310,
    projectile: 'shell',
    damageType: 'energy',
    color: '#8ce9ff',
    splash: 74,
    role: 'area',
    description: 'Marks targets for focused strikes from orbit.',
    special: 'Long-range orbital impacts.',
    unlockCost: 850,
  },
  {
    id: 'gravity',
    name: 'Gravity Well',
    icon: '◉',
    category: 'Control',
    cost: 365,
    damage: 20,
    rate: 0.45,
    range: 150,
    projectile: 'prism',
    damageType: 'energy',
    color: '#c58bff',
    role: 'gravity',
    description: 'Creates a local gravity distortion that slows invaders.',
    special: 'Pulses area damage and slow.',
    unlockCost: 600,
  },
  {
    id: 'chrono',
    name: 'Chrono Spire',
    icon: '⌛',
    category: 'Control',
    cost: 330,
    damage: 8,
    rate: 0.5,
    range: 165,
    projectile: 'ice',
    damageType: 'ice',
    color: '#7cddff',
    slow: 0.6,
    role: 'auraSlow',
    description: 'Bends the local flow of time around hostile units.',
    special: 'Periodically slows all enemies in range.',
    unlockCost: 560,
  },
  {
    id: 'mine',
    name: 'Mine Launcher',
    icon: '✥',
    category: 'Damage',
    cost: 255,
    damage: 150,
    rate: 0.3,
    range: 180,
    projectile: 'shell',
    damageType: 'explosive',
    color: '#ffad70',
    splash: 72,
    role: 'mine',
    description: 'Places remote charges along the enemy route.',
    special: 'Proximity mines detonate on contact.',
    unlockCost: 480,
  },
  {
    id: 'shield',
    name: 'Shield Generator',
    icon: '⬡',
    category: 'Support',
    cost: 310,
    damage: 0,
    rate: 0,
    range: 155,
    projectile: 'none',
    damageType: 'support',
    color: '#82cfff',
    role: 'shield',
    description: 'Projects a field that improves nearby defenses.',
    special: 'Boosts nearby platform range.',
    unlockCost: 530,
  },
  {
    id: 'emp',
    name: 'EMP Tower',
    icon: 'ϟ',
    category: 'Control',
    cost: 290,
    damage: 29,
    rate: 0.72,
    range: 148,
    projectile: 'arc',
    damageType: 'electric',
    color: '#84c8ff',
    chain: 3,
    role: 'emp',
    description: 'Electromagnetic surges disrupt mechanical attackers.',
    special: 'Chains electric damage.',
    unlockCost: 490,
  },
  {
    id: 'phoenix',
    name: 'Phoenix Tower',
    icon: '♨',
    category: 'Elite',
    cost: 455,
    damage: 15,
    rate: 3.1,
    range: 145,
    projectile: 'flame',
    damageType: 'fire',
    color: '#ff945b',
    burn: 13,
    role: 'burn',
    description: 'Unleashes sustained waves of regenerative fire.',
    special: 'Strong burn damage.',
    unlockCost: 760,
  },
  {
    id: 'void',
    name: 'Void Tower',
    icon: '◌',
    category: 'Elite',
    cost: 470,
    damage: 48,
    rate: 0.7,
    range: 180,
    projectile: 'toxin',
    damageType: 'poison',
    color: '#a78bfa',
    poison: 11,
    role: 'debuff',
    description: 'Weakens armor with unstable void matter.',
    special: 'Damage over time and armor reduction.',
    unlockCost: 790,
  },
  {
    id: 'quantum',
    name: 'Quantum Repeater',
    icon: '⟡',
    category: 'Elite',
    cost: 480,
    damage: 43,
    rate: 1.1,
    range: 178,
    projectile: 'prism',
    damageType: 'energy',
    color: '#c6adff',
    splash: 26,
    role: 'quantum',
    description: 'Fires unstable bolts that shift between targets.',
    special: 'Rapid energy bursts.',
    unlockCost: 800,
  },
  {
    id: 'storm',
    name: 'Storm Conductor',
    icon: 'ϟ',
    category: 'Elite',
    cost: 490,
    damage: 42,
    rate: 0.8,
    range: 190,
    projectile: 'arc',
    damageType: 'electric',
    color: '#ffe38a',
    chain: 4,
    role: 'chain',
    description: 'Creates branching electrical arcs.',
    special: 'Extended chain range.',
    unlockCost: 810,
  },
  {
    id: 'bio',
    name: 'Bio Reactor',
    icon: '♧',
    category: 'Economy',
    cost: 340,
    damage: 0,
    rate: 0,
    range: 135,
    projectile: 'none',
    damageType: 'support',
    color: '#8fe08c',
    role: 'economy',
    income: 16,
    description: 'Harvests ambient energy into match credits.',
    special: 'Generates credits periodically.',
    unlockCost: 580,
  },
  {
    id: 'war',
    name: 'War Machine',
    icon: '▣',
    category: 'Elite',
    cost: 570,
    damage: 54,
    rate: 1.2,
    range: 195,
    projectile: 'drone',
    damageType: 'physical',
    color: '#9ab5ca',
    role: 'summon',
    description: 'A multi-system autonomous defense platform.',
    special: 'Guided drone projectiles.',
    unlockCost: 900,
  },
  {
    id: 'arcane',
    name: 'Arcane Tower',
    icon: '✧',
    category: 'Elite',
    cost: 420,
    damage: 73,
    rate: 0.62,
    range: 170,
    projectile: 'prism',
    damageType: 'energy',
    color: '#d3a5ff',
    splash: 28,
    role: 'area',
    description: 'Concentrated arcane energy breaks formations.',
    special: 'Energy bursts with splash damage.',
    unlockCost: 690,
  },
  {
    id: 'crystal',
    name: 'Crystal Tower',
    icon: '◇',
    category: 'Advanced',
    cost: 350,
    damage: 36,
    rate: 1.05,
    range: 160,
    projectile: 'arc',
    damageType: 'energy',
    color: '#80e8e8',
    chain: 3,
    role: 'chain',
    description: 'Splits focused energy across nearby targets.',
    special: 'Chains attacks to other enemies.',
    unlockCost: 610,
  },
  {
    id: 'sentinel',
    name: 'Sentinel Bastion',
    icon: '⛨',
    category: 'Support',
    cost: 420,
    damage: 26,
    rate: 0.8,
    range: 140,
    projectile: 'bullet',
    damageType: 'physical',
    color: '#9bd4e8',
    role: 'shield',
    description: 'A bastion that strengthens neighboring towers.',
    special: 'Range aura and defensive fire.',
    unlockCost: 680,
  },
  {
    id: 'guardian',
    name: 'Ultimate Guardian',
    icon: '⬟',
    category: 'Elite',
    cost: 850,
    damage: 160,
    rate: 0.42,
    range: 230,
    projectile: 'shell',
    damageType: 'energy',
    color: '#ffe18a',
    splash: 56,
    role: 'area',
    description: 'An elite platform with a heavy energy core.',
    special: 'High damage and wide blast radius.',
    unlockCost: 1400,
  },
  {
    id: 'blackhole',
    name: 'Black Hole Projector',
    icon: '●',
    category: 'Control',
    cost: 610,
    damage: 55,
    rate: 0.28,
    range: 175,
    projectile: 'prism',
    damageType: 'energy',
    color: '#b28cff',
    role: 'gravity',
    description: 'Creates a compact singularity that draws enemies together.',
    special: 'Large slow pulses.',
    unlockCost: 980,
  },
  {
    id: 'meteor',
    name: 'Meteor Battery',
    icon: '☄',
    category: 'Damage',
    cost: 560,
    damage: 145,
    rate: 0.22,
    range: 230,
    projectile: 'shell',
    damageType: 'explosive',
    color: '#ff9866',
    splash: 78,
    role: 'area',
    description: 'Launches incendiary fragments over long distances.',
    special: 'Large explosive hits.',
    unlockCost: 920,
  },
  {
    id: 'antiair',
    name: 'Anti-Air Flak',
    icon: '⌁',
    category: 'Advanced',
    cost: 275,
    damage: 90,
    rate: 0.62,
    range: 210,
    projectile: 'bullet',
    damageType: 'physical',
    color: '#9ec9ff',
    role: 'antiAir',
    description: 'Specialized tracking guns for aerial targets.',
    special: 'Targets flying enemies only.',
    unlockCost: 470,
  },
  {
    id: 'healer',
    name: 'Repair Beacon',
    icon: '✚',
    category: 'Support',
    cost: 390,
    damage: 0,
    rate: 0,
    range: 140,
    projectile: 'none',
    damageType: 'support',
    color: '#75f0bb',
    role: 'repair',
    heal: 1,
    description: 'Repairs the protected objective over time.',
    special: 'Restores objective health periodically.',
    unlockCost: 650,
  },
  {
    id: 'artillery',
    name: 'Artillery Platform',
    icon: '▤',
    category: 'Damage',
    cost: 480,
    damage: 130,
    rate: 0.27,
    range: 265,
    projectile: 'shell',
    damageType: 'explosive',
    color: '#ffc078',
    splash: 62,
    role: 'area',
    description: 'Long-range artillery softens dense waves.',
    special: 'Heavy indirect fire.',
    unlockCost: 770,
  },
  {
    id: 'soundwave',
    name: 'Sonic Emitter',
    icon: '≋',
    category: 'Control',
    cost: 310,
    damage: 32,
    rate: 0.85,
    range: 135,
    projectile: 'prism',
    damageType: 'energy',
    color: '#70e9d9',
    splash: 46,
    role: 'sonic',
    description: 'Concussive pulses interrupt hostile movement.',
    special: 'Area impact with movement disruption.',
    unlockCost: 520,
  },
  {
    id: 'mirror',
    name: 'Mirror Array',
    icon: '▱',
    category: 'Advanced',
    cost: 390,
    damage: 58,
    rate: 0.8,
    range: 190,
    projectile: 'laser',
    damageType: 'energy',
    color: '#d1f3ff',
    role: 'pierce',
    description: 'Reflects a focused beam through aligned threats.',
    special: 'Piercing energy beam.',
    unlockCost: 640,
  },
  {
    id: 'portal',
    name: 'Portal Sentry',
    icon: '◉',
    category: 'Elite',
    cost: 525,
    damage: 68,
    rate: 0.68,
    range: 165,
    projectile: 'prism',
    damageType: 'energy',
    color: '#bda2ff',
    role: 'quantum',
    description: 'Opens micro-portals to redirect unstable shots.',
    special: 'Rapid energy bolts.',
    unlockCost: 830,
  },
  {
    id: 'summoner',
    name: 'Summoner Spire',
    icon: '♜',
    category: 'Elite',
    cost: 510,
    damage: 34,
    rate: 1.4,
    range: 165,
    projectile: 'drone',
    damageType: 'energy',
    color: '#b38aff',
    role: 'summon',
    description: 'Calls spectral drones to attack nearby units.',
    special: 'Guided summoned projectiles.',
    unlockCost: 810,
  },
  {
    id: 'mech',
    name: 'Mech Factory',
    icon: '⚙',
    category: 'Economy',
    cost: 500,
    damage: 0,
    rate: 0,
    range: 135,
    projectile: 'none',
    damageType: 'support',
    color: '#a4c0ce',
    role: 'economy',
    income: 25,
    description: 'Turns battlefield salvage into credits.',
    special: 'High periodic income.',
    unlockCost: 820,
  },
  {
    id: 'missile',
    name: 'Missile Battery',
    icon: '➶',
    category: 'Damage',
    cost: 445,
    damage: 105,
    rate: 0.4,
    range: 225,
    projectile: 'shell',
    damageType: 'explosive',
    color: '#ff9b78',
    splash: 55,
    role: 'area',
    description: 'Guided missiles track targets before exploding.',
    special: 'Guided splash damage.',
    unlockCost: 730,
  },
  {
    id: 'magnetic',
    name: 'Magnetic Coil',
    icon: 'ϟ',
    category: 'Control',
    cost: 350,
    damage: 25,
    rate: 0.8,
    range: 145,
    projectile: 'ice',
    damageType: 'electric',
    color: '#86aaff',
    slow: 0.5,
    role: 'auraSlow',
    description: 'Magnetic fields slow mechanical and armored enemies.',
    special: 'Repeated slow pulses.',
    unlockCost: 590,
  },
  {
    id: 'radiation',
    name: 'Radiation Tower',
    icon: '☢',
    category: 'Damage',
    cost: 385,
    damage: 15,
    rate: 1.25,
    range: 140,
    projectile: 'toxin',
    damageType: 'poison',
    color: '#a8e56b',
    poison: 10,
    role: 'debuff',
    description: 'Contaminates hostile formations with radiation.',
    special: 'Damage over time and armor weakening.',
    unlockCost: 640,
  },
  {
    id: 'timebomb',
    name: 'Time Bomb Launcher',
    icon: '◷',
    category: 'Damage',
    cost: 420,
    damage: 165,
    rate: 0.3,
    range: 185,
    projectile: 'shell',
    damageType: 'explosive',
    color: '#ffd27a',
    splash: 70,
    role: 'mine',
    description: 'Plants delayed charges that detonate after a short fuse.',
    special: 'Proximity explosives.',
    unlockCost: 680,
  },
  {
    id: 'swarm',
    name: 'Turret Swarm',
    icon: '⁙',
    category: 'Advanced',
    cost: 370,
    damage: 12,
    rate: 5.8,
    range: 128,
    projectile: 'bullet',
    damageType: 'physical',
    color: '#84e8b0',
    role: 'rapid',
    description: 'Small automated turrets saturate the lane.',
    special: 'Very high firing rate.',
    unlockCost: 620,
  },
  {
    id: 'flak',
    name: 'Skybreaker',
    icon: '✦',
    category: 'Elite',
    cost: 460,
    damage: 150,
    rate: 0.34,
    range: 260,
    projectile: 'bullet',
    damageType: 'energy',
    color: '#b6d8ff',
    role: 'antiAir',
    description: 'Advanced defense system for heavy aerial threats.',
    special: 'High single-target air damage.',
    unlockCost: 760,
  },
];
ADV_TOWERS.forEach((t) => {
  if (!TOWERS.some((x) => x.id === t.id)) TOWERS.push(t);
});
const ADV_ENEMIES = {
  invisible: {
    id: 'invisible',
    name: 'Invisible Stalker',
    hp: 165,
    speed: 67,
    armor: 2,
    reward: 26,
    color: '#b2b2d8',
    radius: 11,
    stealth: true,
    description: 'Periodically phases out of normal targeting.',
  },
  teleporter: {
    id: 'teleporter',
    name: 'Rift Jumper',
    hp: 210,
    speed: 38,
    armor: 2,
    reward: 31,
    color: '#c68cff',
    radius: 12,
    teleport: true,
    description: 'Skips forward along the route in short bursts.',
  },
  generator: {
    id: 'generator',
    name: 'Shield Carrier',
    hp: 250,
    speed: 26,
    armor: 4,
    reward: 35,
    color: '#74cfff',
    radius: 15,
    shieldAura: true,
    description: 'Protects nearby units with a regenerating energy field.',
  },
  explosive: {
    id: 'explosive',
    name: 'Volatile Runner',
    hp: 110,
    speed: 60,
    armor: 0,
    reward: 20,
    color: '#ff9d6c',
    radius: 10,
    explosive: true,
    description: 'Bursts with energy when eliminated.',
  },
  phase: {
    id: 'phase',
    name: 'Phase Walker',
    hp: 260,
    speed: 35,
    armor: 3,
    reward: 38,
    color: '#b38bff',
    radius: 13,
    phase: true,
    description: 'Alternates between solid and phased states.',
  },
  burrower: {
    id: 'burrower',
    name: 'Burrower',
    hp: 220,
    speed: 45,
    armor: 2,
    reward: 30,
    color: '#bd9d78',
    radius: 12,
    burrow: true,
    description: 'Dips underground and briefly avoids targeting.',
  },
  parasite: {
    id: 'parasite',
    name: 'Energy Parasite',
    hp: 200,
    speed: 40,
    armor: 2,
    reward: 34,
    color: '#9cde8b',
    radius: 12,
    parasite: true,
    description: 'Drains battlefield energy as it advances.',
  },
  mimic: {
    id: 'mimic',
    name: 'Adaptive Mimic',
    hp: 300,
    speed: 32,
    armor: 5,
    reward: 42,
    color: '#e2a8bc',
    radius: 14,
    mimic: true,
    description: 'Adapts to incoming damage types.',
  },
  juggernaut: {
    id: 'juggernaut',
    name: 'Juggernaut',
    hp: 620,
    speed: 18,
    armor: 14,
    reward: 55,
    color: '#a5a5b6',
    radius: 19,
    description: 'A heavily plated ground unit.',
  },
  wraith: {
    id: 'wraith',
    name: 'Wraith',
    hp: 280,
    speed: 54,
    armor: 1,
    reward: 48,
    color: '#9389d7',
    radius: 14,
    stealth: true,
    description: 'A fast phased unit that becomes hard to hit.',
  },
  siege: {
    id: 'siege',
    name: 'Siege Engine',
    hp: 510,
    speed: 20,
    armor: 12,
    reward: 58,
    color: '#a9b6c2',
    radius: 18,
    description: 'A slow armored engine built to endure sustained fire.',
  },
  voidbeast: {
    id: 'voidbeast',
    name: 'Void Beast',
    hp: 440,
    speed: 29,
    armor: 7,
    reward: 61,
    color: '#8b77d8',
    radius: 18,
    phase: true,
    description: 'A resilient creature with unstable phase armor.',
  },
  titan: {
    id: 'titan',
    name: 'Titan',
    hp: 950,
    speed: 14,
    armor: 16,
    reward: 90,
    color: '#da9d84',
    radius: 23,
    description: 'A late-wave heavy unit with enormous health.',
  },
  swarmqueen: {
    id: 'swarmqueen',
    name: 'Swarm Queen',
    hp: 560,
    speed: 21,
    armor: 5,
    reward: 72,
    color: '#a2d86f',
    radius: 20,
    spawner: true,
    description: 'Produces additional swarm units.',
  },
  healerelite: {
    id: 'healerelite',
    name: 'Restoration Drone',
    hp: 250,
    speed: 33,
    armor: 3,
    reward: 39,
    color: '#77dfd0',
    radius: 13,
    healer: true,
    description: 'Restores health to nearby hostiles.',
  },
  shieldedelite: {
    id: 'shieldedelite',
    name: 'Bulwark',
    hp: 350,
    speed: 24,
    armor: 8,
    shield: 300,
    reward: 48,
    color: '#7dd7ed',
    radius: 16,
    description: 'A large shield absorbs incoming damage.',
  },
  flyerelite: {
    id: 'flyerelite',
    name: 'Bomber Drone',
    hp: 230,
    speed: 62,
    armor: 2,
    reward: 42,
    color: '#e0b0ff',
    radius: 14,
    flying: true,
    description: 'Fast aerial unit with reinforced hull plating.',
  },
  splitterelite: {
    id: 'splitterelite',
    name: 'Brood Splitter',
    hp: 390,
    speed: 27,
    armor: 4,
    reward: 46,
    color: '#ef9bc7',
    radius: 17,
    split: true,
    description: 'Splits into smaller units when defeated.',
  },
  frostguard: {
    id: 'frostguard',
    name: 'Cryo Guard',
    hp: 330,
    speed: 25,
    armor: 6,
    reward: 47,
    color: '#8bdcff',
    radius: 16,
    fireResist: true,
    description: 'Resists fire damage and slows nearby systems.',
  },
  mechguard: {
    id: 'mechguard',
    name: 'Mech Guard',
    hp: 370,
    speed: 28,
    armor: 9,
    reward: 50,
    color: '#9db6c6',
    radius: 16,
    mechanical: true,
    description: 'A mechanical unit with high physical armor.',
  },
};
Object.keys(ADV_ENEMIES).forEach((id) => {
  if (!ENEMIES[id]) ENEMIES[id] = ADV_ENEMIES[id];
});
const ADV_BOSSES = [
  {
    id: 'iron_colossus',
    name: 'Iron Colossus',
    hp: 2600,
    speed: 17,
    armor: 14,
    reward: 220,
    color: '#ff647e',
    radius: 27,
    boss: true,
    description: 'A siege machine that gains speed as its armor breaks.',
  },
  {
    id: 'swarm_queen',
    name: 'The Swarm Queen',
    hp: 2200,
    speed: 23,
    armor: 6,
    reward: 210,
    color: '#a8dc71',
    radius: 25,
    boss: true,
    spawner: true,
    description: 'Commands waves of smaller enemies.',
  },
  {
    id: 'frost_titan',
    name: 'Frost Titan',
    hp: 2900,
    speed: 15,
    armor: 12,
    reward: 230,
    color: '#8bdfff',
    radius: 29,
    boss: true,
    description: 'A frozen titan that disrupts nearby defenses.',
  },
  {
    id: 'void_destroyer',
    name: 'Void Destroyer',
    hp: 2800,
    speed: 18,
    armor: 10,
    reward: 240,
    color: '#a38aff',
    radius: 28,
    boss: true,
    phase: true,
    description: 'Distorts the battlefield with phase shifts.',
  },
  {
    id: 'inferno_dragon',
    name: 'Inferno Dragon',
    hp: 2400,
    speed: 24,
    armor: 7,
    reward: 225,
    color: '#ff8a52',
    radius: 27,
    boss: true,
    fireResist: true,
    description: 'A fire-forged beast that surges when enraged.',
  },
  {
    id: 'cyber_overlord',
    name: 'Cyber Overlord',
    hp: 3200,
    speed: 14,
    armor: 16,
    reward: 255,
    color: '#74c8ec',
    radius: 30,
    boss: true,
    mechanical: true,
    description: 'A machine that disrupts nearby defense systems.',
  },
  {
    id: 'ancient_guardian',
    name: 'Ancient Guardian',
    hp: 3500,
    speed: 12,
    armor: 18,
    reward: 270,
    color: '#e1c27f',
    radius: 31,
    boss: true,
    shield: 700,
    description: 'An ancient defender surrounded by layered shields.',
  },
  {
    id: 'storm_leviathan',
    name: 'Storm Leviathan',
    hp: 3000,
    speed: 20,
    armor: 11,
    reward: 260,
    color: '#9cc8ff',
    radius: 29,
    boss: true,
    description: 'A storm creature that accelerates as it weakens.',
  },
  {
    id: 'devourer',
    name: 'The Devourer',
    hp: 3300,
    speed: 16,
    armor: 13,
    reward: 270,
    color: '#a7df9b',
    radius: 30,
    boss: true,
    description: 'Consumes nearby units to restore its strength.',
  },
  {
    id: 'final_architect',
    name: 'Final Architect',
    hp: 5200,
    speed: 13,
    armor: 20,
    reward: 500,
    color: '#ffe18a',
    radius: 34,
    boss: true,
    shield: 1100,
    description: 'The command intelligence behind the invasion.',
  },
];
ADV_BOSSES.forEach((b) => {
  if (!ENEMIES[b.id]) ENEMIES[b.id] = b;
});
const ADV_ACHIEVEMENTS = [
  ['first_build', 'First Construction', 'Place your first tower.', 35],
  ['ten_kills', 'First Squad', 'Defeat 10 enemies.', 40],
  ['hundred_kills', 'Century', 'Defeat 100 enemies.', 65],
  ['thousand_kills', 'Frontier Eraser', 'Defeat 1,000 enemies.', 250],
  ['boss_five', 'Boss Hunter', 'Defeat five bosses.', 180],
  ['boss_ten', 'World Ender', 'Defeat ten bosses.', 350],
  ['tower_50', 'Master Builder', 'Build 50 towers.', 150],
  ['tower_100', 'Grand Architect', 'Build 100 towers.', 250],
  ['upgrade_20', 'Master Engineer', 'Purchase 20 upgrades.', 160],
  ['sell_10', 'Salvage Expert', 'Sell ten towers.', 85],
  ['earn_10000', 'Credit Tycoon', 'Earn 10,000 credits.', 200],
  ['earn_50000', 'Frontier Banker', 'Earn 50,000 credits.', 450],
  ['all_maps', 'Cartographer', 'Win on every official map.', 180],
  ['all_towers', 'Arsenal Complete', 'Unlock every tower platform.', 500],
  ['all_modes', 'Versatile Commander', 'Win campaign, endless, and challenge operations.', 250],
  ['rogue_win', 'Rogue Survivor', 'Win a roguelite run.', 220],
  ['custom_map', 'World Builder', 'Create and save a custom map.', 100],
  ['daily_7', 'Reliable Commander', 'Claim seven daily rewards.', 150],
  ['daily_30', 'Dedicated Commander', 'Claim 30 daily rewards.', 400],
  ['research_10', 'Research Division', 'Unlock ten technology nodes.', 180],
  ['commander_5', 'Chain of Command', 'Unlock five commanders.', 180],
  ['perfect_3', 'Flawless Record', 'Win three missions without losing health.', 220],
  ['wave_20', 'Endless Frontier', 'Reach wave 20.', 250],
  ['wave_30', 'No Horizon', 'Reach wave 30.', 400],
  ['tower_evolve', 'Evolution Protocol', 'Evolve a tower in battle.', 100],
  ['synergy_1', 'Combined Arms', 'Activate a tower synergy.', 80],
  ['weather_1', 'Weatherproof', 'Win a mission during severe weather.', 120],
  ['challenge_5', 'Trial Veteran', 'Complete five challenge operations.', 190],
  ['relic_5', 'Relic Keeper', 'Collect five different relics.', 140],
  ['cosmetic_1', 'Personal Touch', 'Purchase a cosmetic item.', 50],
  ['loadout_3', 'Prepared for Anything', 'Create three custom loadouts.', 100],
  ['all_biomes', 'Across the Worlds', 'Win on all official biomes.', 180],
  ['fast_clear', 'Rapid Response', 'Win a campaign mission with 10+ health.', 120],
  ['low_tower', 'Efficiency Expert', 'Win with five or fewer towers.', 140],
  ['no_sell', 'Committed Defense', 'Win without selling a tower.', 120],
  ['air_clear', 'Sky Patrol', 'Defeat 50 airborne enemies.', 125],
  ['elite_clear', 'Elite Takedown', 'Defeat 100 elite enemies.', 150],
  ['event_10', 'Eventful Career', 'Trigger ten random events.', 100],
  ['editor_test', 'Test Pilot', 'Launch a saved custom map.', 100],
];
ADV_ACHIEVEMENTS.forEach((a) => {
  if (!ACHIEVEMENTS.some((x) => x.id === a[0]))
    ACHIEVEMENTS.push({ id: a[0], name: a[1], desc: a[2], reward: a[3] });
});
const ADV_COMMANDERS = [
  {
    id: 'engineer',
    name: 'Engineer',
    title: 'Construction Specialist',
    passive: 'Tower construction costs 8% less.',
    description: 'An expert in rapid fortification.',
    icon: '⚙',
    cost: 0.92,
    damage: 1,
    energy: 1,
  },
  {
    id: 'tactical',
    name: 'Tactical',
    title: 'Precision Commander',
    passive: 'All towers deal 7% more damage.',
    description: 'Directs crossfire with precision.',
    icon: '⌖',
    cost: 1,
    damage: 1.07,
    energy: 1,
  },
  {
    id: 'scientist',
    name: 'Scientist',
    title: 'Energy Researcher',
    passive: 'Energy regenerates 35% faster.',
    description: 'Turns battlefield data into tactical power.',
    icon: '⚗',
    cost: 1,
    damage: 1,
    energy: 1.35,
  },
  {
    id: 'guardian',
    name: 'Guardian',
    title: 'Defensive Warden',
    passive: 'Begin with four additional objective health.',
    description: 'Specializes in keeping the core online.',
    icon: '⛨',
    cost: 1,
    damage: 1,
    energy: 1,
    health: 4,
  },
  {
    id: 'industrial',
    name: 'Industrial',
    title: 'Resource Director',
    passive: 'Earn 12% more credits from enemies.',
    description: 'Optimizes salvage and logistics.',
    icon: '▣',
    cost: 1,
    damage: 1,
    energy: 1,
    reward: 1.12,
  },
  {
    id: 'arcane',
    name: 'Arcane',
    title: 'Energy Conduit',
    passive: 'Special tower range +9%.',
    description: 'Manipulates high-energy systems.',
    icon: '✧',
    cost: 1,
    damage: 1,
    energy: 1,
    range: 1.09,
  },
];
const ADV_TECH = [
  {
    id: 'weapon1',
    branch: 'Weapons',
    name: 'Improved Barrels',
    cost: 30,
    desc: 'All tower damage +3%.',
    max: 5,
  },
  {
    id: 'weapon2',
    branch: 'Weapons',
    name: 'Targeting Logic',
    cost: 45,
    desc: 'All tower range +2%.',
    max: 5,
  },
  {
    id: 'weapon3',
    branch: 'Weapons',
    name: 'Rapid Cycling',
    cost: 60,
    desc: 'All tower fire rate +2%.',
    max: 5,
  },
  {
    id: 'defense1',
    branch: 'Defense',
    name: 'Reinforced Core',
    cost: 35,
    desc: 'Objective health +1.',
    max: 5,
  },
  {
    id: 'defense2',
    branch: 'Defense',
    name: 'Emergency Repairs',
    cost: 55,
    desc: 'Repair ability gains strength.',
    max: 3,
    requires: 'defense1',
  },
  {
    id: 'economy1',
    branch: 'Economy',
    name: 'Salvage Contracts',
    cost: 35,
    desc: 'Enemy rewards +3%.',
    max: 5,
  },
  {
    id: 'economy2',
    branch: 'Economy',
    name: 'Opening Reserves',
    cost: 50,
    desc: 'Starting credits +30.',
    max: 5,
    requires: 'economy1',
  },
  {
    id: 'energy1',
    branch: 'Energy',
    name: 'Capacitor Cells',
    cost: 35,
    desc: 'Energy regeneration +5%.',
    max: 5,
  },
  {
    id: 'energy2',
    branch: 'Energy',
    name: 'Focused Payload',
    cost: 65,
    desc: 'Ability damage +8%.',
    max: 3,
    requires: 'energy1',
  },
  {
    id: 'engineering1',
    branch: 'Engineering',
    name: 'Modular Platforms',
    cost: 40,
    desc: 'Tower cost -2%.',
    max: 5,
  },
  {
    id: 'engineering2',
    branch: 'Engineering',
    name: 'Efficient Salvage',
    cost: 50,
    desc: 'Tower refunds +2%.',
    max: 5,
    requires: 'engineering1',
  },
  {
    id: 'intelligence1',
    branch: 'Intelligence',
    name: 'Threat Analysis',
    cost: 35,
    desc: 'Enemy armor reduced by one for damage calculations.',
    max: 3,
  },
  {
    id: 'intelligence2',
    branch: 'Intelligence',
    name: 'Wave Forecasting',
    cost: 55,
    desc: 'Wave completion rewards +5%.',
    max: 5,
    requires: 'intelligence1',
  },
];
const ADV_RELICS = [
  {
    id: 'ember_core',
    name: 'Ember Core',
    desc: 'Tower damage +10%, fire rate -4%.',
    damage: 1.1,
    rate: 0.96,
  },
  { id: 'chrono_shard', name: 'Chrono Shard', desc: 'Enemy speed -8%.', enemySpeed: 0.92 },
  { id: 'golden_compass', name: 'Golden Compass', desc: 'Enemy credits +15%.', reward: 1.15 },
  { id: 'void_lens', name: 'Void Lens', desc: 'Tower range +9%.', range: 1.09 },
  { id: 'iron_oath', name: 'Iron Oath', desc: 'Objective health +3.', health: 3 },
  { id: 'pulse_cell', name: 'Pulse Cell', desc: 'Energy regeneration +20%.', energy: 1.2 },
  { id: 'salvage_chip', name: 'Salvage Chip', desc: 'Tower refunds +10%.', refund: 0.1 },
  { id: 'frost_gem', name: 'Frost Gem', desc: 'Slow effects last 30% longer.', slow: 1.3 },
  { id: 'storm_fragment', name: 'Storm Fragment', desc: 'Electric damage +18%.', electric: 1.18 },
  { id: 'plasma_seed', name: 'Plasma Seed', desc: 'Explosive damage +12%.', explosive: 1.12 },
  {
    id: 'guardian_mark',
    name: 'Guardian Mark',
    desc: 'Objective starts with +2 health.',
    health: 2,
  },
  {
    id: 'research_cache',
    name: 'Research Cache',
    desc: 'Gain five research data after each wave.',
    research: 5,
  },
];
const ADV_MODIFIERS = [
  { id: 'swift', name: 'Swift Hostiles', desc: 'Enemies move 20% faster.', score: 2 },
  { id: 'armored', name: 'Reinforced Armor', desc: 'Enemies have 25% more health.', score: 3 },
  { id: 'lean', name: 'Lean Budget', desc: 'Start with 30% fewer credits.', score: 2 },
  { id: 'fragile', name: 'Fragile Core', desc: 'Objective health reduced by five.', score: 3 },
  { id: 'longrange', name: 'Long Range', desc: 'Towers gain 12% range.', score: -1 },
  { id: 'overclock', name: 'Overclocked Guns', desc: 'Towers deal 12% more damage.', score: -1 },
  { id: 'elite', name: 'Elite Waves', desc: 'More advanced enemy types appear.', score: 3 },
  { id: 'dense', name: 'Dense Formations', desc: 'More enemies spawn per wave.', score: 2 },
  { id: 'lowenergy', name: 'Energy Shortage', desc: 'Energy regenerates 35% slower.', score: 2 },
  { id: 'doubleboss', name: 'Boss Protocol', desc: 'Boss health increases by 35%.', score: 4 },
];
const ADV_WEATHER = [
  'Clear',
  'Rain',
  'Snow',
  'Sandstorm',
  'Thunderstorm',
  'Fog',
  'Solar Storm',
  'Random',
];
const ADV_COSMETICS = [
  {
    id: 'theme_cyan',
    name: 'Neon Cyan UI',
    kind: 'theme',
    cost: 250,
    desc: 'Bright cyan interface highlights.',
    value: '#37d9e8',
  },
  {
    id: 'theme_violet',
    name: 'Violet Command UI',
    kind: 'theme',
    cost: 250,
    desc: 'Violet interface highlights.',
    value: '#b28cff',
  },
  {
    id: 'theme_amber',
    name: 'Amber Ops UI',
    kind: 'theme',
    cost: 250,
    desc: 'Warm amber interface highlights.',
    value: '#ffbf69',
  },
  {
    id: 'theme_mint',
    name: 'Mint Defense UI',
    kind: 'theme',
    cost: 300,
    desc: 'Mint interface highlights.',
    value: '#71edbd',
  },
  {
    id: 'projectile_ice',
    name: 'Cryo Trails',
    kind: 'projectile',
    cost: 180,
    desc: 'Cool blue projectile tint.',
    value: '#8be4ff',
  },
  {
    id: 'projectile_plasma',
    name: 'Plasma Trails',
    kind: 'projectile',
    cost: 220,
    desc: 'Violet plasma tint.',
    value: '#c39aff',
  },
  {
    id: 'victory_gold',
    name: 'Golden Victory',
    kind: 'victory',
    cost: 320,
    desc: 'Gold victory accent.',
    value: '#ffd16b',
  },
  {
    id: 'cursor_cyan',
    name: 'Command Cursor',
    kind: 'cursor',
    cost: 150,
    desc: 'Cyan command cursor.',
    value: '#37d9e8',
  },
];
const ADV_LOADOUTS_DEFAULT = [
  {
    id: 'balanced',
    name: 'Balanced Defense',
    towers: ['scout', 'rapid', 'cannon', 'frost', 'tesla', 'support', 'sniper', 'flame'],
  },
  {
    id: 'damage',
    name: 'Heavy Damage',
    towers: ['cannon', 'sniper', 'mortar', 'laser', 'railgun', 'plasma', 'artillery', 'missile'],
  },
  {
    id: 'control',
    name: 'Crowd Control',
    towers: ['frost', 'tesla', 'chrono', 'gravity', 'magnetic', 'soundwave', 'mine', 'support'],
  },
  {
    id: 'economy',
    name: 'Economy Build',
    towers: ['scout', 'rapid', 'bio', 'mech', 'support', 'cannon', 'frost', 'sniper'],
  },
];
const ADV_MISSIONS = [
  { id: 'kills', name: 'Clear 40 hostiles', goal: 40, reward: 110, stat: 'kills' },
  { id: 'build', name: 'Build five towers', goal: 5, reward: 90, stat: 'towersBuilt' },
  { id: 'waves', name: 'Clear three waves', goal: 3, reward: 100, stat: 'waves' },
  { id: 'damage', name: 'Deal 2,000 damage', goal: 2000, reward: 125, stat: 'damage' },
  { id: 'boss', name: 'Defeat a boss', goal: 1, reward: 160, stat: 'bosses' },
];
const ADV_ROGUE_MODS = [
  {
    name: 'Enhanced Payload',
    desc: 'Tower damage +12%.',
    apply: (g) => (g.rogueBuffs.damage *= 1.12),
  },
  {
    name: 'Rapid Cycling',
    desc: 'Tower attack speed +10%.',
    apply: (g) => (g.rogueBuffs.rate *= 1.1),
  },
  { name: 'Extended Optics', desc: 'Tower range +10%.', apply: (g) => (g.rogueBuffs.range *= 1.1) },
  {
    name: 'Salvage Bonus',
    desc: 'Enemy credits +15%.',
    apply: (g) => (g.rogueBuffs.reward *= 1.15),
  },
  {
    name: 'Cryo Front',
    desc: 'Enemies move 10% slower.',
    apply: (g) => (g.rogueBuffs.enemySpeed *= 0.9),
  },
  {
    name: 'Core Reinforcement',
    desc: 'Objective health +3.',
    apply: (g) => {
      g.lives += 3;
      g.maxLives += 3;
    },
  },
  {
    name: 'Capacitor Surge',
    desc: 'Energy regeneration +25%.',
    apply: (g) => (g.rogueBuffs.energy *= 1.25),
  },
  {
    name: 'Volatile Ammunition',
    desc: 'Damage +18%, range -5%.',
    apply: (g) => {
      g.rogueBuffs.damage *= 1.18;
      g.rogueBuffs.range *= 0.95;
    },
  },
  { name: 'Discount Network', desc: 'Receive 100 match credits.', apply: (g) => (g.coins += 100) },
  {
    name: 'Emergency Shield',
    desc: 'Objective health +4.',
    apply: (g) => {
      g.lives += 4;
      g.maxLives += 4;
    },
  },
];
for (let i = 0; i < 32; i++)
  ADV_ROGUE_MODS.push({
    name:
      [
        'Overclocked Core',
        'Heavy Slugs',
        'Long Optics',
        'Field Salvage',
        'Slow March',
        'Emergency Reserves',
        'Energy Link',
        'Unstable Plasma',
      ][i % 8] +
      ' ' +
      (Math.floor(i / 8) + 1),
    desc: [
      'Tower damage +8%.',
      'Heavy tower damage +14%.',
      'Tower range +6%.',
      'Enemy credits +10%.',
      'Enemy speed -6%.',
      'Objective health +2.',
      'Ability regeneration +15%.',
      'Area damage +10%.',
    ][i % 8],
    apply: (g) => {
      const k = i % 8;
      if (k < 2) g.rogueBuffs.damage *= k === 0 ? 1.08 : 1.14;
      else if (k === 2) g.rogueBuffs.range *= 1.06;
      else if (k === 3) g.rogueBuffs.reward *= 1.1;
      else if (k === 4) g.rogueBuffs.enemySpeed *= 0.94;
      else if (k === 5) {
        g.lives += 2;
        g.maxLives += 2;
      } else if (k === 6) g.rogueBuffs.energy *= 1.15;
      else g.rogueBuffs.damage *= 1.1;
    },
  });
const ADV_LOADOUTS_KEY = 'tdu-loadouts-v1',
  ADV_MAPS_KEY = 'tdu-custom-maps-v1',
  ADV_DAILY_KEY = 'tdu-daily-v1',
  ADV_COSMETICS_KEY = 'tdu-cosmetics-v1';
function advSafeRead(k, f) {
  try {
    const v = JSON.parse(localStorage.getItem(k) || 'null');
    return v === null ? f : v;
  } catch (e) {
    return f;
  }
}
let advLoadouts = advSafeRead(
  ADV_LOADOUTS_KEY,
  ADV_LOADOUTS_DEFAULT.map((x) => ({ ...x, towers: [...x.towers] }))
);
let advSelectedLoadout = 'balanced',
  advSelectedCommander = localStorage.getItem('tdu-commander') || 'engineer';
let advDeployment = { difficulty: 'Normal', modifiers: [], weather: 'Clear' };
let advDaily = advSafeRead(ADV_DAILY_KEY, {}),
  advCosmetics = advSafeRead(ADV_COSMETICS_KEY, {
    owned: [],
    equipped: { theme: 'theme_cyan', projectile: '', victory: '', cursor: '' },
  });
advCosmetics.equipped ||= { theme: 'theme_cyan', projectile: '', victory: '', cursor: '' };
advCosmetics.owned ||= [];
let advEditor = { points: [], name: 'My Frontier', description: 'A custom defensive route.' },
  advWaveHandled = 0;
const advOriginalCreateGame = createGame,
  advOriginalStartGame = startGame,
  advOriginalRenderMenu = renderMenu,
  advOriginalRenderTowerList = renderTowerList,
  advOriginalFireTower = fireTower,
  advOriginalChooseTarget = chooseTarget,
  advOriginalGetTowerStats = getTowerStats,
  advOriginalApplyDamage = applyDamage,
  advOriginalKillEnemy = killEnemy,
  advOriginalSpawnEnemy = spawnEnemy,
  advOriginalUpdateEnemies = updateEnemies,
  advOriginalUpdateGame = updateGame,
  advOriginalDrawBattlefield = drawBattlefield,
  advOriginalPlaceTower = placeTower,
  advOriginalStartWave = startWave,
  advOriginalCheckAchievements = checkAchievements;
function advSave() {
  try {
    saveMeta();
  } catch (e) {
    console.warn(e);
  }
}
function advSaveLoadouts() {
  localStorage.setItem(ADV_LOADOUTS_KEY, JSON.stringify(advLoadouts));
}
function advCommander() {
  return ADV_COMMANDERS.find((c) => c.id === advSelectedCommander) || ADV_COMMANDERS[0];
}
function advEscape(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}
function advDate() {
  const d = new Date();
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}
function advLoadMaps() {
  const maps = advSafeRead(ADV_MAPS_KEY, []);
  if (Array.isArray(maps))
    maps.forEach((m) => {
      if (m.id && Array.isArray(m.path) && !MAPS.some((x) => x.id === m.id)) MAPS.push(m);
    });
}
function advApplyCosmetics() {
  const theme = ADV_COSMETICS.find((c) => c.id === advCosmetics.equipped.theme);
  if (theme) document.documentElement.style.setProperty('--cyan', theme.value);
  const cur = ADV_COSMETICS.find((c) => c.id === advCosmetics.equipped.cursor);
  document.documentElement.style.cursor = cur ? 'crosshair' : '';
}
function advInsertMenu() {
  const grid = document.querySelector('.menu-shortcuts');
  if (grid && !grid.dataset.adv) {
    grid.dataset.adv = '1';
    grid.insertAdjacentHTML(
      'beforeend',
      '<button class="shortcut" data-action="adv-tutorial"><b>▤ Training Tutorial</b><span>Replay the interactive battlefield introduction.</span></button>' +
        '<button class="shortcut" data-action="adv-loadouts"><b>▣ Loadouts</b><span>Save tower combinations for each operation.</span></button>' +
        '<button class="shortcut" data-action="adv-commanders"><b>♜ Commanders</b><span>Select a battlefield specialist.</span></button>' +
        '<button class="shortcut" data-action="adv-research"><b>⌘ Technology</b><span>Invest research data in permanent bonuses.</span></button>' +
        '<button class="shortcut" data-action="adv-daily"><b>◷ Daily Operations</b><span>Claim rewards and complete local missions.</span></button>' +
        '<button class="shortcut" data-action="adv-editor"><b>▦ Map Editor</b><span>Create, save, and play custom routes.</span></button>' +
        '<button class="shortcut" data-action="adv-cosmetics"><b>✧ Customization</b><span>Purchase and equip visual themes.</span></button>' +
        '<button class="shortcut" data-action="adv-relics"><b>◇ Relic Archive</b><span>Inspect run relics and roguelite modifiers.</span></button>'
    );
    const modes = document.querySelector('.mode-grid');
    if (modes && !modes.querySelector('[data-mode="roguelite"]'))
      modes.insertAdjacentHTML(
        'beforeend',
        '<button class="mode-card" data-action="mode" data-mode="roguelite"><span class="mode-icon">◇</span><h3>Roguelite Run</h3><p>Survive twelve waves and select randomized upgrades between milestones.</p></button>'
      );
  }
}
renderMenu = function () {
  advOriginalRenderMenu();
  advInsertMenu();
  advApplyCosmetics();
  const badge = [...document.querySelectorAll('.pill')].find((x) =>
    x.textContent.includes('regions available')
  );
  if (badge) badge.textContent = MAPS.filter((m) => !m.custom).length + ' regions available';
};
renderTowerList = function () {
  const list = document.getElementById('tower-list');
  if (!list || !game) return;
  const ld = advLoadouts.find((l) => l.id === advSelectedLoadout),
    allowed = game.allowedTowers || ld?.towers || meta.unlocked;
  list.innerHTML = TOWERS.filter((t) => meta.unlocked.includes(t.id) && allowed.includes(t.id))
    .map(
      (t) =>
        '<button class="tower-option ' +
        (game.selectedBuild === t.id ? 'selected' : '') +
        '" data-action="select-build" data-tower="' +
        t.id +
        '"><span class="mini-icon" style="color:' +
        t.color +
        '">' +
        t.icon +
        '</span><span><b>' +
        t.name +
        '</b><small>' +
        t.category +
        ' · ' +
        t.cost +
        ' credits</small></span><em>' +
        t.cost +
        '</em></button>'
    )
    .join('');
  const n = document.getElementById('tower-count');
  if (n) n.textContent = game.towers.length + ' placed';
};
createGame = function (mode, mapId) {
  const g = advOriginalCreateGame(mode, mapId),
    comm = advCommander(),
    tech = meta.tech || {};
  g.coins = Math.floor(g.coins * comm.cost + (tech.economy2 || 0) * 30);
  g.lives += comm.health || 0;
  g.maxLives += comm.health || 0;
  g.runStartLives = g.lives;
  g.allowedTowers = (
    advLoadouts.find((l) => l.id === advSelectedLoadout)?.towers || meta.unlocked
  ).filter((id) => meta.unlocked.includes(id));
  g.mines = [];
  g.activeRelics = [];
  g.rogueBuffs = {
    damage: 1,
    rate: 1,
    range: 1,
    reward: 1,
    enemySpeed: 1,
    energy: comm.energy || 1,
  };
  g.weather =
    advDeployment.weather === 'Random'
      ? ADV_WEATHER.filter((x) => x !== 'Clear' && x !== 'Random')[
          Math.floor(Math.random() * (ADV_WEATHER.length - 2))
        ]
      : advDeployment.weather;
  g.modifiers = [...advDeployment.modifiers];
  g.difficulty = advDeployment.difficulty;
  g.commander = comm.id;
  const d = {
    Easy: { health: 6, start: 1.25, enemy: 0.82, reward: 0.9 },
    Normal: { health: 0, start: 1, enemy: 1, reward: 1 },
    Hard: { health: -3, start: 0.82, enemy: 1.18, reward: 1.15 },
    Nightmare: { health: -7, start: 0.68, enemy: 1.4, reward: 1.35 },
  }[g.difficulty] || { health: 0, start: 1, enemy: 1, reward: 1 };
  g.lives = Math.max(1, g.lives + d.health + (tech.defense1 || 0));
  g.maxLives = Math.max(1, g.maxLives + d.health + (tech.defense1 || 0));
  g.runStartLives = g.lives;
  g.coins = Math.floor(g.coins * d.start);
  g.enemyScale = d.enemy;
  g.rewardScale = d.reward * (1 + (tech.economy1 || 0) * 0.03);
  if (g.mode === 'roguelite') g.targetWaves = 20;
  g.modifiers.forEach((id) => {
    if (id === 'swift') g.enemyScale *= 1.2;
    if (id === 'armored') g.enemyScale *= 1.25;
    if (id === 'lean') g.coins = Math.floor(g.coins * 0.7);
    if (id === 'fragile') {
      g.lives = Math.max(1, g.lives - 5);
      g.maxLives = Math.max(1, g.maxLives - 5);
      g.runStartLives = g.lives;
    }
    if (id === 'doubleboss') g.bossScale = 1.35;
    if (id === 'overclock') g.rogueBuffs.damage *= 1.12;
    if (id === 'longrange') g.rogueBuffs.range *= 1.12;
  });
  return g;
};
chooseTarget = function (tower, range) {
  let c = game.enemies.filter(
    (e) => e.hp > 0 && !e.hidden && !e.phased && Math.hypot(e.x - tower.x, e.y - tower.y) <= range
  );
  if (getTower(tower.type)?.role === 'antiAir') c = c.filter((e) => ENEMIES[e.type]?.flying);
  if (!c.length) return null;
  c.sort((a, b) =>
    tower.targeting === 'Last'
      ? a.progress - b.progress
      : tower.targeting === 'Strongest'
        ? b.hp - a.hp
        : tower.targeting === 'Weakest'
          ? a.hp - b.hp
          : tower.targeting === 'Fastest'
            ? b.speed - a.speed
            : tower.targeting === 'Boss Priority'
              ? Number(b.boss) - Number(a.boss) || b.progress - a.progress
              : b.progress - a.progress
  );
  return c[0];
};
getTowerStats = function (t) {
  const s = advOriginalGetTowerStats(t),
    d = getTower(t.type),
    comm = advCommander(),
    tech = meta.tech || {};
  s.damage *= comm.damage * (game?.rogueBuffs?.damage || 1) * (1 + (tech.weapon1 || 0) * 0.03);
  s.rate *= (game?.rogueBuffs?.rate || 1) * (1 + (tech.weapon3 || 0) * 0.02);
  s.range *= comm.range || 1;
  s.range *= (game?.rogueBuffs?.range || 1) * (1 + (tech.weapon2 || 0) * 0.02);
  if (d.damageType === 'explosive' && game?.modifiers?.includes('overclock')) s.damage *= 1.12;
  if (game?.weather === 'Fog') s.range *= 0.86;
  if (game?.weather === 'Sandstorm') s.range *= 0.92;
  if (game?.weather === 'Rain' && d.damageType === 'electric') s.damage *= 1.15;
  if (game?.weather === 'Thunderstorm' && d.damageType === 'electric') s.damage *= 1.3;
  if (game?.weather === 'Snow' && d.damageType === 'ice') s.damage *= 1.15;
  if (d.role === 'shield' || d.id === 'support') {
  } else if (
    game?.towers?.some(
      (o) =>
        o.uid !== t.uid &&
        (o.type === 'shield' || o.type === 'sentinel') &&
        Math.hypot(o.x - t.x, o.y - t.y) < o.range
    )
  )
    s.damage *= 1.08;
  (game?.activeRelics || []).forEach((id) => {
    const r = ADV_RELICS.find((x) => x.id === id);
    if (!r) return;
    if (r.damage) s.damage *= r.damage;
    if (r.rate) s.rate *= r.rate;
    if (r.range) s.range *= r.range;
    if (r.electric && d.damageType === 'electric') s.damage *= r.electric;
    if (r.explosive && d.damageType === 'explosive') s.damage *= r.explosive;
  });
  return s;
};
placeTower = function (type, x, y) {
  const d = getTower(type);
  if (!d || !game) return;
  const original = d.cost,
    discount = (advCommander().cost || 1) * (1 - (meta.tech?.engineering1 || 0) * 0.02);
  d.cost = Math.max(1, Math.floor(original * discount));
  try {
    advOriginalPlaceTower(type, x, y);
  } finally {
    d.cost = original;
  }
  if (
    game.towers.some((t) => t.type === 'frost') &&
    game.towers.some((t) => ['cannon', 'mortar', 'plasma', 'artillery', 'meteor'].includes(t.type))
  )
    unlockAchievement('synergy_1');
  if (game.towers.length >= 1) unlockAchievement('first_build');
};
fireTower = function (t, dt) {
  if (t.jammed > 0) {
    t.jammed = Math.max(0, t.jammed - dt);
    return;
  }
  const d = getTower(t.type);
  if (d.role === 'economy') {
    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 4;
      const v = Math.round((d.income || 15) * (advCommander().reward || 1));
      game.coins += v;
      meta.stats.creditsEarned += v;
      game.floating.push({
        x: t.x,
        y: t.y - 22,
        text: '+' + v + ' credits',
        color: '#ffd16b',
        life: 1,
        max: 1,
        size: 11,
      });
    }
    return;
  }
  if (d.role === 'repair') {
    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 5;
      if (game.lives < game.maxLives) {
        game.lives = Math.min(game.maxLives, game.lives + (d.heal || 1));
        game.floating.push({
          x: t.x,
          y: t.y - 22,
          text: '+CORE',
          color: '#72e7a2',
          life: 0.9,
          max: 0.9,
          size: 10,
        });
      }
    }
    return;
  }
  if (d.role === 'gravity' || d.role === 'auraSlow') {
    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = d.role === 'gravity' ? 2.5 : 2.2;
      game.enemies.forEach((e) => {
        if (Math.hypot(e.x - t.x, e.y - t.y) < d.range) {
          e.slow = Math.max(e.slow, 2);
          e.baseSpeed ??= e.speed;
          e.speed = Math.max(10, e.speed * (d.role === 'gravity' ? 0.65 : 0.5));
          if (d.role === 'gravity')
            applyDamage(e, d.damage * (1 + t.upgrades.damage * 0.28), 'energy', t);
        }
      });
      game.effects.push({ type: 'freeze', x: t.x, y: t.y, life: 0.4, max: 0.4, color: d.color });
    }
    return;
  }
  if (d.role === 'shield' && d.projectile === 'none') return;
  if (d.role === 'mine') {
    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      const target = chooseTarget(t, d.range);
      if (!target) return;
      t.cooldown = 1 / Math.max(0.08, d.rate);
      game.mines.push({
        x: target.x,
        y: target.y,
        damage: d.damage * (1 + t.upgrades.damage * 0.28),
        splash: d.splash || 55,
        life: 7,
        color: d.color,
      });
      game.effects.push({
        type: 'build',
        x: target.x,
        y: target.y,
        life: 0.35,
        max: 0.35,
        color: d.color,
      });
    }
    return;
  }
  advOriginalFireTower(t, dt);
};
applyDamage = function (e, a, type, t) {
  if (e && e.hp > 0) {
    const d = ENEMIES[e.type];
    if (e.phased) return;
    if (d?.fireResist && type === 'fire') a *= 0.5;
    if (d?.mechanical && type === 'electric') a *= 1.25;
    if (e.armorShred > 0) a *= 1 + Math.min(0.35, e.armorShred);
    if (game?.weather === 'Rain' && type === 'electric') a *= 1.08;
    if (e.slow > 0 && type === 'explosive') a *= 1.25;
    if (e.burn > 0 && type === 'poison') a *= 1.12;
    if ((meta.tech?.intelligence1 || 0) > 0 && type === 'physical')
      e.armor = Math.max(0, e.armor - (meta.tech.intelligence1 || 0));
    if (game?.activeRelics?.includes('ember_core') && type === 'fire') a *= 1.08;
  }
  advOriginalApplyDamage(e, a, type, t);
  if (e && e.hp > 0 && getTower(t?.type)?.role === 'debuff')
    e.armorShred = Math.max(e.armorShred || 0, 0.14);
};
killEnemy = function (e) {
  if (!e || e._advancedKillProcessed) return;
  e._advancedKillProcessed = true;
  const def = ENEMIES[e.type];
  if (def?.explosive)
    game.enemies.forEach((o) => {
      if (o.uid !== e.uid && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < 72)
        advOriginalApplyDamage(o, 52, 'explosive');
    });
  if (def?.spawner) {
    advOriginalSpawnEnemy('swarm');
    advOriginalSpawnEnemy('swarm');
  }
  if (def?.split && e.type !== 'splitter') {
    for (let k = 0; k < 2; k++) advOriginalSpawnEnemy('mini');
  }
  if (def?.flying) meta.stats.airKills = (meta.stats.airKills || 0) + 1;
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
    ].includes(e.type)
  )
    meta.stats.eliteKills = (meta.stats.eliteKills || 0) + 1;
  const boss = !!e.boss;
  advOriginalKillEnemy(e);
  if (boss) advAwardRelic();
};
spawnEnemy = function (type) {
  if (type === 'boss') {
    const i = Math.max(0, Math.floor((game.wave || 5) / 5) - 1) % ADV_BOSSES.length;
    type = ADV_BOSSES[i].id;
  }
  advOriginalSpawnEnemy(type);
  const e = game.enemies[game.enemies.length - 1];
  if (!e) return;
  e.speed *=
    (game.enemyScale || 1) *
    (game.rogueBuffs?.enemySpeed || 1) *
    (game.activeRelics?.includes('chrono_shard') ? 0.92 : 1);
  e.reward = Math.round(
    e.reward *
      (game.rewardScale || 1) *
      (advCommander().reward || 1) *
      (game.activeRelics?.includes('golden_compass') ? 1.15 : 1)
  );
  if (e.boss && game.bossScale) {
    e.hp = Math.round(e.hp * game.bossScale);
    e.maxHp = e.hp;
  }
};
startWave = function () {
  advOriginalStartWave();
  if (game?.status === 'playing') {
    if (game.modifiers?.includes('elite')) {
      game.spawnQueue.splice(
        Math.floor(game.spawnQueue.length * 0.7),
        0,
        'juggernaut',
        'healerelite',
        'flyerelite'
      );
    }
    if (game.modifiers?.includes('dense'))
      game.spawnQueue.push(...game.spawnQueue.slice(0, Math.ceil(game.spawnQueue.length * 0.3)));
    const pool =
      game.wave >= 8
        ? [
            'invisible',
            'teleporter',
            'generator',
            'explosive',
            'phase',
            'burrower',
            'parasite',
            'mimic',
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
          ]
        : game.wave >= 4
          ? [
              'invisible',
              'teleporter',
              'explosive',
              'phase',
              'burrower',
              'parasite',
              'flyerelite',
              'healerelite',
            ]
          : [];
    if (pool.length)
      game.spawnQueue = game.spawnQueue.map((type, i) =>
        i % 5 === 4 ? pool[(i + game.wave) % pool.length] : type
      );
    if (game.mode === 'roguelite' && game.wave === 12 && !game.spawnQueue.includes('boss'))
      game.spawnQueue.push('boss');
  }
};
updateEnemies = function (dt) {
  advOriginalUpdateEnemies(dt);
  if (!game) return;
  game.enemies.forEach((e) => {
    const d = ENEMIES[e.type];
    e.specialTimer = (e.specialTimer || 0) + dt;
    if (d?.stealth) e.hidden = Math.floor(e.specialTimer / 3) % 2 === 1;
    if (d?.phase) e.phased = Math.floor(e.specialTimer / 4) % 2 === 1;
    if (d?.burrow) e.hidden = Math.floor(e.specialTimer / 3.5) % 2 === 1;
    if (d?.teleport && e.specialTimer > 5) {
      e.specialTimer = 0;
      e.waypoint = Math.min(game.map.path.length - 1, e.waypoint + 1);
      e.x = game.map.path[e.waypoint][0];
      e.y = game.map.path[e.waypoint][1];
      e.progress += 85;
    }
    if (d?.shieldAura && e.specialTimer > 1)
      game.enemies.forEach((o) => {
        if (o.uid !== e.uid && Math.hypot(o.x - e.x, o.y - e.y) < 84)
          o.shield = Math.min(o.maxShield || 100, (o.shield || 0) + 3 * dt);
      });
    if (d?.parasite) game.energy = Math.max(0, game.energy - dt * 0.6);
    if (d?.spawner && e.specialTimer > 7) {
      e.specialTimer = 0;
      advOriginalSpawnEnemy('swarm');
    }
    if (e.boss && e.specialTimer > 8) {
      e.specialTimer = 0;
      if (['frost_titan', 'storm_leviathan'].includes(e.type))
        game.towers.forEach((t) => {
          if (Math.hypot(t.x - e.x, t.y - e.y) < 140) t.jammed = Math.max(t.jammed || 0, 1.1);
        });
      if (e.type === 'ancient_guardian')
        e.shield = Math.min(e.maxShield || 700, (e.shield || 0) + 90);
      if (e.type === 'devourer')
        e.hp = Math.min(e.maxHp, e.hp + Math.min(160, game.enemies.length * 12));
      if (['cyber_overlord', 'final_architect'].includes(e.type))
        game.towers.forEach((t) => {
          if (Math.hypot(t.x - e.x, t.y - e.y) < 110) t.jammed = Math.max(t.jammed || 0, 0.8);
        });
    }
  });
};
updateGame = function (dt) {
  if (!game) return;
  const active = game.waveActive,
    wave = game.wave,
    speed = game.speed || 1;
  advOriginalUpdateGame(dt);
  if (!game || game.status !== 'playing') return;
  const pulse = game.activeRelics?.includes('pulse_cell') ? 1.2 : 1;
  const extraEnergy =
    2.6 *
      dt *
      speed *
      ((advCommander().energy || 1) * pulse * (game.rogueBuffs?.energy || 1) -
        1 -
        (game.modifiers?.includes('lowenergy') ? 0.35 : 0)) +
    (meta.tech?.energy1 || 0) * 0.05 * 2.6 * dt * speed;
  game.energy = Math.max(0, Math.min(game.maxEnergy, game.energy + extraEnergy));
  (game.mines || []).forEach((m, i) => {
    m.life -= dt;
    const hit = game.enemies.find((e) => e.hp > 0 && Math.hypot(e.x - m.x, e.y - m.y) < 23);
    if (hit || m.life <= 0) {
      game.enemies.forEach((e) => {
        const d = Math.hypot(e.x - m.x, e.y - m.y);
        if (d < m.splash) applyDamage(e, m.damage * (1 - (d / m.splash) * 0.25), 'explosive');
      });
      game.effects.push({ type: 'burst', x: m.x, y: m.y, life: 0.35, max: 0.35, color: m.color });
      game.mines.splice(i, 1);
    }
  });
  if (!game.waveActive && active && wave > 0 && advWaveHandled !== wave) {
    advWaveHandled = wave;
    if (wave % 4 === 0) advRandomEvent();
    if (game.mode === 'roguelite' && wave % 3 === 0) advRogueReward();
    if (game.activeRelics?.includes('research_cache')) meta.research += 5;
  }
};
getRefundRate = function () {
  return Math.min(
    0.9,
    0.55 +
      (meta.upgrades.refund || 0) * 0.03 +
      (meta.tech?.engineering2 || 0) * 0.02 +
      (game && game.activeRelics && game.activeRelics.includes('salvage_chip') ? 0.1 : 0)
  );
};
startGame = function (mode = selectedMode, mapId = selectedMapId) {
  advWaveHandled = 0;
  advOriginalStartGame(mode, mapId);
  if (game) {
    game.activeRelics = mode === 'roguelite' ? (meta.relics || []).slice(0, 2) : [];
    if (game.activeRelics.includes('iron_oath')) {
      game.lives += 3;
      game.maxLives += 3;
    }
    if (game.activeRelics.includes('guardian_mark')) {
      game.lives += 2;
      game.maxLives += 2;
    }
    game.runStartLives = game.lives;
    renderTowerList();
  }
};
checkAchievements = function () {
  advOriginalCheckAchievements();
  const s = meta.stats;
  if (s.kills >= 10) unlockAchievement('ten_kills');
  if (s.kills >= 100) unlockAchievement('hundred_kills');
  if (s.kills >= 1000) unlockAchievement('thousand_kills');
  if (s.bosses >= 5) unlockAchievement('boss_five');
  if (s.bosses >= 10) unlockAchievement('boss_ten');
  if (s.towersBuilt >= 50) unlockAchievement('tower_50');
  if (s.towersBuilt >= 100) unlockAchievement('tower_100');
  if (s.upgrades >= 20) unlockAchievement('upgrade_20');
  if (s.towersSold >= 10) unlockAchievement('sell_10');
  if (s.creditsEarned >= 10000) unlockAchievement('earn_10000');
  if (s.creditsEarned >= 50000) unlockAchievement('earn_50000');
  if (s.airKills >= 50) unlockAchievement('air_clear');
  if (s.eliteKills >= 100) unlockAchievement('elite_clear');
  if (s.techUnlocked >= 10) unlockAchievement('research_10');
  if ((s.kills || 0) >= 1 && meta.stats.towersBuilt >= 10) unlockAchievement('tower_10');
  if (meta.mapsWon?.length >= 8) unlockAchievement('all_biomes');
  if (meta.mapsWon?.length >= 3) unlockAchievement('all_maps');
  if (game?.wave >= 20) unlockAchievement('wave_20');
  if (game?.wave >= 30) unlockAchievement('wave_30');
  if (meta.mapsWon?.length >= 3) unlockAchievement('all_maps');
  if (ADV_COMMANDERS.length >= 5) unlockAchievement('commander_5');
  if (
    meta.wins?.includes('campaign') &&
    meta.wins?.includes('endless') &&
    meta.wins?.includes('challenge')
  )
    unlockAchievement('all_modes');
  if (meta.unlocked.length >= TOWERS.length) unlockAchievement('all_towers');
};
function advAwardRelic() {
  meta.relics ||= [];
  const next = ADV_RELICS.filter((r) => !meta.relics.includes(r.id)).sort(
    () => Math.random() - 0.5
  )[0];
  if (next) {
    meta.relics.push(next.id);
    toast('Relic recovered: ' + next.name + '. It may appear in roguelite runs.', 'good');
    if (meta.relics.length >= 5) unlockAchievement('relic_5');
    advSave();
  }
}
const advOriginalEndGame = endGame;
endGame = function (won) {
  if (won && game?.mode === 'roguelite') unlockAchievement('rogue_win');
  if (won && game?.mode === 'challenge') {
    meta.stats.challengeWins = (meta.stats.challengeWins || 0) + 1;
    if (meta.stats.challengeWins >= 5) unlockAchievement('challenge_5');
  }
  if (won && game?.weather && game.weather !== 'Clear') unlockAchievement('weather_1');
  if (won && game?.towers?.length <= 5) unlockAchievement('low_tower');
  if (won && game?.lives >= 10) unlockAchievement('fast_clear');
  if (won && game?.mode === 'campaign' && game?.lives === game?.runStartLives) {
    meta.stats.perfectWins = (meta.stats.perfectWins || 0) + 1;
    if (meta.stats.perfectWins >= 3) unlockAchievement('perfect_3');
  }
  if (won && game?.mode === 'endless' && game.wave >= 20) unlockAchievement('wave_20');
  if (won && game?.mode === 'endless' && game.wave >= 30) unlockAchievement('wave_30');
  if (won && game?.towers?.some((t) => t.evolved)) unlockAchievement('tower_evolve');
  if (won && game?.runSold === 0 && game?.towers?.length) unlockAchievement('no_sell');
  if (won && game?.mode === 'roguelite') unlockAchievement('rogue_win');
  if (won && meta.mapsWon?.length >= 3) unlockAchievement('all_maps');
  if (won && meta.mapsWon?.length >= 8) unlockAchievement('all_biomes');
  advOriginalEndGame(won);
  if (
    won &&
    meta.wins?.includes('campaign') &&
    meta.wins?.includes('endless') &&
    meta.wins?.includes('challenge')
  )
    unlockAchievement('all_modes');
};
function advOriginalButton(action, attrs, label, cls) {
  return (
    '<button class="button ' +
    (cls || 'secondary') +
    '" data-action="' +
    action +
    '" ' +
    (attrs || '') +
    '>' +
    label +
    '</button>'
  );
}
function advPage(title, eyebrow, desc, body) {
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">' +
    eyebrow +
    '</div><h1>' +
    title +
    '</h1><p>' +
    desc +
    '</p></div>' +
    advOriginalButton('menu', '', '← Main menu') +
    '</div>' +
    body +
    '</main>';
}
function advLoadoutScreen() {
  let cards = advLoadouts
    .map(
      (l) =>
        '<article class="content-card"><div class="card-top"><span class="tower-badge">▣</span><span class="pill">' +
        (l.id === advSelectedLoadout ? 'Selected' : 'Saved') +
        '</span></div><h3>' +
        advEscape(l.name) +
        '</h3><p>' +
        l.towers.map((id) => getTower(id)?.name || id).join(' · ') +
        '</p><div class="stat-row"><span>Platforms</span><b>' +
        l.towers.length +
        '</b></div><div class="adv-card-actions">' +
        advOriginalButton('adv-use-loadout', 'data-id="' + l.id + '"', 'Select', 'primary small') +
        advOriginalButton('adv-edit-loadout', 'data-id="' + l.id + '"', 'Edit', 'secondary small') +
        advOriginalButton(
          'adv-copy-loadout',
          'data-id="' + l.id + '"',
          'Duplicate',
          'secondary small'
        ) +
        advOriginalButton(
          'adv-delete-loadout',
          'data-id="' + l.id + '"',
          'Delete',
          'danger small'
        ) +
        '</div></article>'
    )
    .join('');
  advPage(
    'Tower loadouts',
    'Force composition',
    'Create and manage saved tower configurations. Only included towers appear during a deployment.',
    '<div class="adv-toolbar">' +
      advOriginalButton('adv-new-loadout', '', '＋ New loadout', 'primary') +
      '</div><div class="card-grid">' +
      cards +
      '</div>'
  );
}
function advEditLoadout(id) {
  const old = advLoadouts.find((l) => l.id === id),
    name = prompt(old ? 'Rename loadout:' : 'Name your new loadout:', old?.name || 'New Strategy');
  if (!name) return;
  const raw = prompt(
    'Enter unlocked tower IDs separated by commas. Available IDs: ' + meta.unlocked.join(', '),
    old?.towers.join(',') || meta.unlocked.slice(0, 8).join(',')
  );
  if (raw === null) return;
  const towers = [
    ...new Set(
      raw
        .split(',')
        .map((x) => x.trim())
        .filter((x) => meta.unlocked.includes(x))
    ),
  ].slice(0, 12);
  if (!towers.length) {
    toast('Loadout needs one unlocked tower.', 'bad');
    return;
  }
  if (old) {
    old.name = name;
    old.towers = towers;
  } else advLoadouts.push({ id: 'loadout_' + Date.now(), name, towers });
  advSaveLoadouts();
  if (advLoadouts.length >= 3) unlockAchievement('loadout_3');
  advLoadoutScreen();
}
function advCommanderScreen() {
  const cards = ADV_COMMANDERS.map(
    (c) =>
      '<article class="content-card"><div class="card-top"><span class="tower-badge">' +
      c.icon +
      '</span><span class="pill">' +
      (advSelectedCommander === c.id ? 'Active' : 'Available') +
      '</span></div><h3>' +
      c.name +
      '</h3><p>' +
      c.title +
      '. ' +
      c.description +
      '</p><div class="stat-row"><span>Passive</span><b>' +
      c.passive +
      '</b></div>' +
      advOriginalButton(
        'adv-select-commander',
        'data-id="' + c.id + '"',
        advSelectedCommander === c.id ? 'Selected' : 'Select commander',
        'full ' + (advSelectedCommander === c.id ? 'secondary' : 'primary')
      ) +
      '</article>'
  ).join('');
  advPage(
    'Command staff',
    'Commanders',
    'Select a specialist with a permanent battlefield passive bonus.',
    '<div class="card-grid">' + cards + '</div>'
  );
}
function advResearchScreen() {
  meta.tech ||= {};
  const branches = ['Defense', 'Weapons', 'Economy', 'Energy', 'Engineering', 'Intelligence'];
  let html =
    '<div class="resource-pill">▧ <b>' +
    meta.research +
    '</b> research data</div><div class="research-branches">';
  branches.forEach((branch) => {
    html +=
      '<section class="research-branch"><div class="eyebrow">' +
      branch +
      ' branch</div><div class="card-grid">';
    ADV_TECH.filter((t) => t.branch === branch).forEach((t) => {
      const lv = meta.tech[t.id] || 0,
        blocked = t.requires && !(meta.tech[t.requires] || 0);
      html +=
        '<article class="content-card"><span class="pill">' +
        lv +
        '/' +
        t.max +
        '</span><h3>' +
        t.name +
        '</h3><p>' +
        t.desc +
        '</p>' +
        advOriginalButton(
          'adv-buy-tech',
          'data-id="' + t.id + '"',
          lv >= t.max
            ? 'Fully researched'
            : blocked
              ? 'Requires previous node'
              : 'Research · ' + t.cost * (lv + 1) + ' data',
          'full ' + (lv >= t.max || blocked ? 'secondary' : 'primary')
        ) +
        '</article>';
    });
    html += '</div></section>';
  });
  html +=
    '</div>' + advOriginalButton('adv-reset-tech', '', 'Reset technology tree · 50 data', 'danger');
  advPage(
    'Technology tree',
    'Research division',
    'Invest Research Data into permanent upgrades across six research branches.',
    html
  );
}
function advDailyScreen() {
  const today = advDate();
  if (advDaily.date !== today) {
    advDaily = {
      date: today,
      claimed: false,
      missions: ADV_MISSIONS.map((m) => ({
        id: m.id,
        done: false,
        start: meta.stats[m.stat] || 0,
      })),
    };
    localStorage.setItem(ADV_DAILY_KEY, JSON.stringify(advDaily));
  }
  let missionHtml = ADV_MISSIONS.map((m) => {
    const x = advDaily.missions.find((v) => v.id === m.id) || { start: 0, done: false },
      n = Math.min(m.goal, Math.max(0, (meta.stats[m.stat] || 0) - x.start));
    return (
      '<div class="daily-mission"><div><b>' +
      m.name +
      '</b><small>' +
      n +
      '/' +
      m.goal +
      ' · ' +
      m.reward +
      ' credits</small><div class="progress-track"><div class="progress-fill" style="width:' +
      (n / m.goal) * 100 +
      '%"></div></div></div>' +
      advOriginalButton(
        'adv-claim-mission',
        'data-id="' + m.id + '"',
        x.done ? 'Claimed' : 'Claim',
        'small ' + (x.done || n < m.goal ? 'secondary' : 'primary')
      ) +
      '</div>'
    );
  }).join('');
  let dailyHtml =
    '<div class="adv-grid-2"><article class="content-card"><div class="eyebrow">Daily login supply</div><h3>Commander supply crate</h3><p>Claim once per local calendar day. The reward increases with consecutive claims.</p><div class="daily-reward"><span class="daily-icon">◈</span><div><b>' +
    (100 + Math.min(meta.dailyStreak || 0, 6) * 30) +
    ' credits</b><small>Plus five research data</small></div></div>' +
    advOriginalButton(
      'adv-claim-daily',
      '',
      advDaily.claimed ? 'Reward claimed today' : 'Claim daily reward',
      'full ' + (advDaily.claimed ? 'secondary' : 'primary')
    ) +
    '<div class="stat-row"><span>Streak</span><b>' +
    (meta.dailyStreak || 0) +
    ' days</b></div></article><article class="content-card"><div class="eyebrow">Local service orders</div><h3>Daily missions</h3><p>Progress uses career statistics tracked on this browser.</p>' +
    missionHtml +
    '</article></div>';
  advPage(
    'Daily operations',
    'Field operations',
    'Daily rewards and missions are stored locally and reset with the device calendar date.',
    dailyHtml
  );
}
function advCosmeticScreen() {
  let cards = ADV_COSMETICS.map((c) => {
    const owned = advCosmetics.owned.includes(c.id),
      equipped = advCosmetics.equipped[c.kind] === c.id;
    return (
      '<article class="content-card"><div class="card-top"><span class="tower-badge" style="color:' +
      c.value +
      '">✧</span><span class="pill">' +
      c.kind +
      '</span></div><h3>' +
      c.name +
      '</h3><p>' +
      c.desc +
      '</p><div class="stat-row"><span>Status</span><b>' +
      (equipped ? 'Equipped' : owned ? 'Owned' : c.cost + ' credits') +
      '</b></div>' +
      advOriginalButton(
        'adv-cosmetic',
        'data-id="' + c.id + '"',
        equipped ? 'Equipped' : owned ? 'Equip' : 'Purchase · ' + c.cost + ' credits',
        'full ' + (equipped ? 'secondary' : 'primary')
      ) +
      '</article>'
    );
  }).join('');
  advPage(
    'Cosmetic armory',
    'Personalization',
    'Purchase and equip appearance options with in-game credits. Cosmetics do not change combat balance.',
    '<div class="card-grid">' + cards + '</div>'
  );
}
function advRelicScreen() {
  let cards = ADV_RELICS.map(
      (r) =>
        '<article class="content-card"><div class="tower-badge">◇</div><h3>' +
        r.name +
        '</h3><p>' +
        r.desc +
        '</p></article>'
    ).join(''),
    mods = ADV_ROGUE_MODS.map(
      (r) => '<article class="content-card"><h3>' + r.name + '</h3><p>' + r.desc + '</p></article>'
    ).join('');
  advPage(
    'Relics & modifiers',
    'Ancient technology',
    'Relics are selected for roguelite runs. Reward choices appear after milestone waves.',
    '<h2>Relic archive</h2><div class="card-grid">' +
      cards +
      '</div><div class="section-heading"><div><h2>Roguelite upgrade pool</h2><p>More than 40 run modifiers with different bonuses.</p></div></div><div class="card-grid">' +
      mods +
      '</div>'
  );
}
function advValidMap(path) {
  if (path.length < 2) return 'Add at least two path points.';
  if (path[0][0] !== 0 || path[path.length - 1][0] !== 900)
    return 'The route must connect both battlefield edges.';
  let len = 0;
  for (let i = 1; i < path.length; i++) {
    const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    if (d < 35) return 'Two points are too close together.';
    len += d;
  }
  return len < 550 ? 'The route is too short.' : '';
}
function advDrawEditor() {
  const cv = document.getElementById('map-editor-canvas');
  if (!cv) return;
  const c = cv.getContext('2d');
  c.fillStyle = '#10293e';
  c.fillRect(0, 0, 900, 500);
  c.strokeStyle = 'rgba(170,205,228,.18)';
  for (let x = 0; x <= 900; x += 25) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, 500);
    c.stroke();
  }
  for (let y = 0; y <= 500; y += 25) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(900, y);
    c.stroke();
  }
  const path = [[0, 250], ...advEditor.points, [900, 250]];
  c.beginPath();
  path.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 34;
  c.strokeStyle = '#57745d';
  c.stroke();
  c.lineWidth = 3;
  c.strokeStyle = '#f1d8a0';
  c.setLineDash([7, 7]);
  c.stroke();
  c.setLineDash([]);
  path.forEach((p, i) => {
    c.fillStyle = i === 0 ? '#ffd16b' : i === path.length - 1 ? '#ff7188' : '#45d8e5';
    c.beginPath();
    c.arc(p[0], p[1], i === 0 || i === path.length - 1 ? 12 : 7, 0, Math.PI * 2);
    c.fill();
  });
  c.fillStyle = '#eaf7ff';
  c.font = 'bold 13px system-ui';
  c.fillText('ENTRANCE', 12, 220);
  c.fillText('OBJECTIVE', 800, 220);
}
function advEditorScreen() {
  const custom = MAPS.filter((m) => m.custom)
    .map(
      (m) =>
        '<article class="content-card"><h3>' +
        advEscape(m.name) +
        '</h3><p>' +
        advEscape(m.description) +
        '</p><div class="stat-row"><span>Waypoints</span><b>' +
        m.path.length +
        '</b></div>' +
        advOriginalButton('adv-play-custom', 'data-id="' + m.id + '"', 'Play', 'primary small') +
        advOriginalButton('adv-delete-map', 'data-id="' + m.id + '"', 'Delete', 'danger small') +
        '</article>'
    )
    .join('');
  advPage(
    'Custom map editor',
    'Battlefield workshop',
    'Click the grid to add route waypoints from the entrance to the objective. Maps are saved to this browser.',
    '<section class="content-card"><div class="setting-row"><div><b>Map name</b></div><input class="adv-input" id="editor-name" maxlength="32" value="' +
      advEscape(advEditor.name) +
      '"></div><div class="setting-row"><div><b>Description</b></div><input class="adv-input" id="editor-desc" maxlength="100" value="' +
      advEscape(advEditor.description) +
      '"></div><canvas id="map-editor-canvas" width="900" height="500" class="editor-canvas"></canvas><p>Start is on the left and the objective is on the right. Waypoints snap to a 25-pixel grid.</p>' +
      advOriginalButton('adv-editor-undo', '', 'Undo point') +
      advOriginalButton('adv-editor-reset', '', 'Reset route') +
      advOriginalButton('adv-editor-save', '', 'Save map', 'primary') +
      advOriginalButton('adv-editor-test', '', 'Test route') +
      '</section><div class="section-heading"><div><h2>Saved maps</h2><p>Custom routes stored locally.</p></div></div><div class="card-grid">' +
      (custom || '<div class="empty-state">No custom maps saved yet.</div>') +
      '</div>'
  );
  advDrawEditor();
  const cv = document.getElementById('map-editor-canvas');
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * 900,
      y = ((e.clientY - r.top) / r.height) * 500,
      s = (v) => Math.round(v / 25) * 25;
    advEditor.points.push([Math.max(75, Math.min(825, s(x))), Math.max(40, Math.min(460, s(y)))]);
    advDrawEditor();
  });
}
// Get the total score from the selected mission modifiers.
function advGetModifierScore() {
  let score = 0;

  for (let i = 0; i < advDeployment.modifiers.length; i++) {
    const modifierId = advDeployment.modifiers[i];

    for (let j = 0; j < ADV_MODIFIERS.length; j++) {
      if (ADV_MODIFIERS[j].id === modifierId) {
        score += (ADV_MODIFIERS[j].score || 0);
        break;
      }
    }
  }

  return score;
}

function advDeploymentScreen() {
  const mode = selectedMode || 'campaign',
    map = getMap(selectedMapId);
  let mods = ADV_MODIFIERS.map(
    (m) =>
      '<label class="modifier-row"><span><b>' +
      m.name +
      '</b><small>' +
      m.desc +
      '</small></span><span class="modifier-score">' +
      (m.score > 0 ? '+' : '') +
      m.score +
      ' <input type="checkbox" data-modifier="' +
      m.id +
      '" ' +
      (advDeployment.modifiers.includes(m.id) ? 'checked' : '') +
      '></span></label>'
  ).join('');
  let body =
    '<div class="adv-grid-2"><section class="content-card"><div class="eyebrow">Selected operation</div><h3>' +
    mode.toUpperCase() +
    ' · ' +
    map.name +
    '</h3><p>' +
    map.biome +
    ' · ' +
    map.description +
    '</p><div class="setting-row"><div><b>Difficulty</b><small>Higher difficulty increases pressure and rewards.</small></div><select id="adv-difficulty" class="adv-select">' +
    ['Easy', 'Normal', 'Hard', 'Nightmare']
      .map(
        (x) =>
          '<option ' + (advDeployment.difficulty === x ? 'selected' : '') + '>' + x + '</option>'
      )
      .join('') +
    '</select></div><div class="setting-row"><div><b>Weather</b></div><select id="adv-weather" class="adv-select">' +
    ADV_WEATHER.map(
      (x) => '<option ' + (advDeployment.weather === x ? 'selected' : '') + '>' + x + '</option>'
    ).join('') +
    '</select></div><div class="setting-row"><div><b>Loadout</b></div><select id="adv-loadout" class="adv-select">' +
    advLoadouts
      .map(
        (x) =>
          '<option value="' +
          x.id +
          '" ' +
          (x.id === advSelectedLoadout ? 'selected' : '') +
          '>' +
          x.name +
          '</option>'
      )
      .join('') +
    '</select></div><div class="setting-row"><div><b>Commander</b><small>' +
    advCommander().passive +
    '</small></div>' +
    advOriginalButton('adv-commanders', '', 'Change', 'small') +
    '</div></section><section class="content-card"><div class="eyebrow">Optional modifiers</div><h3>Threat profile</h3><p>Positive score increases the challenge. Negative score grants an advantage.</p>' +
    mods +
    '<div class="stat-row"><span>Modifier score</span><b id="adv-modifier-score">' +
    advGetModifierScore() +
    '</b></div></section></div><div class="deployment-actions">' +
    advOriginalButton('menu', '', 'Back') +
    advOriginalButton('adv-launch', '', '▶ Begin mission', 'primary') +
    '</div>';
  advPage(
    'Deployment briefing',
    'Mission configuration',
    'Set your commander, tower loadout, difficulty, weather, and challenge modifiers before launch.',
    body
  );
  document
    .getElementById('adv-difficulty')
    .addEventListener('change', (e) => (advDeployment.difficulty = e.target.value));
  document
    .getElementById('adv-weather')
    .addEventListener('change', (e) => (advDeployment.weather = e.target.value));
  document
    .getElementById('adv-loadout')
    .addEventListener('change', (e) => (advSelectedLoadout = e.target.value));
  document.querySelectorAll('[data-modifier]').forEach((el) =>
    el.addEventListener('change', () => {
      const id = el.dataset.modifier;
      advDeployment.modifiers = el.checked
        ? [...advDeployment.modifiers, id]
        : advDeployment.modifiers.filter((x) => x !== id);
      document.getElementById('adv-modifier-score').textContent = advGetModifierScore();
    })
  );
}
function advRandomEvent() {
  const events = [
    [
      'Supply drop',
      'A field crate delivered 75 credits.',
      () => {
        game.coins += 75;
        meta.stats.creditsEarned += 75;
      },
    ],
    [
      'Energy surge',
      'Energy reserves restored by 35.',
      () => (game.energy = Math.min(game.maxEnergy, game.energy + 35)),
    ],
    [
      'Emergency reinforcements',
      'Objective health restored by two.',
      () => (game.lives = Math.min(game.maxLives, game.lives + 2)),
    ],
    ['Research cache', 'Five research data recovered.', () => (meta.research += 5)],
    [
      'Enemy mutation',
      'The next wave has slightly more health.',
      () => (game.enemyScale = (game.enemyScale || 1) * 1.08),
    ],
  ];
  const ev = events[Math.floor(Math.random() * events.length)];
  ev[2]();
  meta.stats.eventCount = (meta.stats.eventCount || 0) + 1;
  toast('Random event: ' + ev[0] + '. ' + ev[1], 'good');
  if (meta.stats.eventCount >= 10) unlockAchievement('event_10');
  advSave();
}
function advRogueReward() {
  if (!game || game.status !== 'playing' || game.rogueModal) return;
  game.rogueModal = true;
  const pool = [...ADV_ROGUE_MODS].sort(() => Math.random() - 0.5).slice(0, 3),
    layer = document.createElement('div');
  layer.className = 'modal-backdrop';
  layer.id = 'rogue-reward-modal';
  layer.innerHTML =
    '<div class="modal"><div class="eyebrow">Roguelite upgrade · wave ' +
    game.wave +
    '</div><h2>Choose one run modifier</h2><p>This bonus lasts for the current run only.</p><div class="card-grid rogue-choice-grid">' +
    pool
      .map(
        (m, i) =>
          '<button class="content-card rogue-choice" data-rogue="' +
          ADV_ROGUE_MODS.indexOf(m) +
          '"><div class="tower-badge">' +
          ['✧', '◈', 'ϟ'][i] +
          '</div><h3>' +
          m.name +
          '</h3><p>' +
          m.desc +
          '</p></button>'
      )
      .join('') +
    '</div></div>';
  document.body.appendChild(layer);
  layer.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rogue]');
    if (!b) return;
    const item = ADV_ROGUE_MODS[Number(b.dataset.rogue)];
    item.apply(game);
    game.rogueModal = false;
    layer.remove();
    toast(item.name + ' added to this run.', 'good');
    syncHud();
  });
}
function advAwardRelic() {
  meta.relics ||= [];
  const next = ADV_RELICS.filter((r) => !meta.relics.includes(r.id)).sort(
    () => Math.random() - 0.5
  )[0];
  if (next) {
    meta.relics.push(next.id);
    toast('Relic recovered: ' + next.name + '. It may appear in roguelite runs.', 'good');
    if (meta.relics.length >= 5) unlockAchievement('relic_5');
    advSave();
  }
}
function advAction(a, b) {
  const id = b.dataset.id;
  if (a === 'adv-tutorial') {
    if (game && screen === 'game') {
      advTutorial(true);
    } else {
      startGame('campaign', selectedMapId);
      if (game) setTimeout(() => advTutorial(true), 80);
    }
    return true;
  }
  if (a === 'adv-compare-towers') {
    advCompareTowers();
    return true;
  }
  if (a === 'adv-claim-weekly') {
    const w = advWeeklyData();
    if (!w.claimed) {
      meta.credits += 880;
      meta.stats.creditsEarned += 880;
      w.claimed = true;
      localStorage.setItem('tdu-weekly-v1', JSON.stringify(w));
      advSave();
      advDailyScreen();
      toast('Weekly contract completed. +880 credits.', 'good');
    }
    return true;
  }
  if (a === 'adv-loadouts') {
    advLoadoutScreen();
    return true;
  }
  if (a === 'adv-commanders') {
    advCommanderScreen();
    return true;
  }
  if (a === 'adv-research') {
    advResearchScreen();
    return true;
  }
  if (a === 'adv-daily') {
    advDailyScreen();
    return true;
  }
  if (a === 'adv-editor') {
    advEditorScreen();
    return true;
  }
  if (a === 'adv-cosmetics') {
    advCosmeticScreen();
    return true;
  }
  if (a === 'adv-relics') {
    advRelicScreen();
    return true;
  }
  if (a === 'adv-launch') {
    advDeployment.difficulty = document.getElementById('adv-difficulty').value;
    advDeployment.weather = document.getElementById('adv-weather').value;
    advSelectedLoadout = document.getElementById('adv-loadout').value;
    startGame(selectedMode, selectedMapId);
    return true;
  }
  if (a === 'adv-use-loadout') {
    advSelectedLoadout = id;
    advLoadoutScreen();
    return true;
  }
  if (a === 'adv-edit-loadout') {
    advEditLoadout(id);
    return true;
  }
  if (a === 'adv-new-loadout') {
    advEditLoadout();
    return true;
  }
  if (a === 'adv-copy-loadout') {
    const l = advLoadouts.find((x) => x.id === id);
    if (l) {
      advLoadouts.push({
        id: 'loadout_' + Date.now(),
        name: l.name + ' Copy',
        towers: [...l.towers],
      });
      advSaveLoadouts();
      advLoadoutScreen();
    }
    return true;
  }
  if (a === 'adv-delete-loadout') {
    confirmModal('Delete loadout?', 'This removes the saved tower configuration.', () => {
      advLoadouts = advLoadouts.filter((x) => x.id !== id);
      if (advSelectedLoadout === id) advSelectedLoadout = advLoadouts[0].id;
      advSaveLoadouts();
      advLoadoutScreen();
    });
    return true;
  }
  if (a === 'adv-select-commander') {
    advSelectedCommander = id;
    localStorage.setItem('tdu-commander', id);
    advCommanderScreen();
    return true;
  }
  if (a === 'adv-buy-tech') {
    meta.tech ||= {};
    const t = ADV_TECH.find((x) => x.id === id),
      lv = meta.tech[id] || 0,
      cost = t.cost * (lv + 1);
    if (t.requires && !(meta.tech[t.requires] || 0)) {
      toast('Research the previous node first.', 'bad');
      return true;
    }
    if (meta.research < cost) {
      toast('Not enough research data.', 'bad');
      return true;
    }
    if (lv < t.max) {
      meta.research -= cost;
      meta.tech[id] = lv + 1;
      meta.stats.techUnlocked = (meta.stats.techUnlocked || 0) + 1;
      if (meta.stats.techUnlocked >= 10) unlockAchievement('research_10');
      advSave();
      advResearchScreen();
    }
    return true;
  }
  if (a === 'adv-reset-tech') {
    confirmModal(
      'Reset technology tree?',
      'Return all nodes to zero. Half of spent research is refunded.',
      () => {
        let refund = 0;
        Object.keys(meta.tech || {}).forEach((id) => {
          const t = ADV_TECH.find((x) => x.id === id);
          if (t)
            for (let i = 0; i < meta.tech[id]; i++) refund += Math.floor(t.cost * (i + 1) * 0.5);
        });
        meta.research += refund;
        meta.tech = {};
        advSave();
        advResearchScreen();
      }
    );
    return true;
  }
  if (a === 'adv-claim-daily') {
    if (advDaily.claimed) {
      toast('Already claimed today.');
      return true;
    }
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y =
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0');
    meta.dailyStreak = meta.lastDailyClaim === y ? (meta.dailyStreak || 0) + 1 : 1;
    meta.lastDailyClaim = advDate();
    meta.dailyClaims = (meta.dailyClaims || 0) + 1;
    meta.credits += 100 + Math.min(meta.dailyStreak - 1, 6) * 30;
    meta.research += 5;
    advDaily.claimed = true;
    localStorage.setItem(ADV_DAILY_KEY, JSON.stringify(advDaily));
    if (meta.dailyClaims >= 7) unlockAchievement('daily_7');
    if (meta.dailyClaims >= 30) unlockAchievement('daily_30');
    advSave();
    advDailyScreen();
    return true;
  }
  if (a === 'adv-claim-mission') {
    const m = advDaily.missions.find((x) => x.id === id),
      d = ADV_MISSIONS.find((x) => x.id === id);
    if (!m || m.done) return true;
    const n = (meta.stats[d.stat] || 0) - m.start;
    if (n < d.goal) return true;
    m.done = true;
    meta.credits += d.reward;
    localStorage.setItem(ADV_DAILY_KEY, JSON.stringify(advDaily));
    advSave();
    advDailyScreen();
    return true;
  }
  if (a === 'adv-cosmetic') {
    const c = ADV_COSMETICS.find((x) => x.id === id);
    if (!advCosmetics.owned.includes(id)) {
      if (meta.credits < c.cost) {
        toast('Not enough credits.', 'bad');
        return true;
      }
      meta.credits -= c.cost;
      advCosmetics.owned.push(id);
      unlockAchievement('cosmetic_1');
    }
    advCosmetics.equipped[c.kind] = id;
    localStorage.setItem(ADV_COSMETICS_KEY, JSON.stringify(advCosmetics));
    advApplyCosmetics();
    advSave();
    advCosmeticScreen();
    return true;
  }
  if (a === 'adv-editor-undo') {
    advEditor.points.pop();
    advDrawEditor();
    return true;
  }
  if (a === 'adv-editor-reset') {
    advEditor.points = [];
    advDrawEditor();
    return true;
  }
  if (a === 'adv-editor-save' || a === 'adv-editor-test') {
    advEditor.name = document.getElementById('editor-name').value.trim() || 'My Custom Map';
    advEditor.description =
      document.getElementById('editor-desc').value.trim() || 'Custom defensive route.';
    const path = [[0, 250], ...advEditor.points, [900, 250]],
      error = advValidMap(path);
    if (error) {
      toast(error, 'bad');
      return true;
    }
    const map = {
      id: 'custom_' + Date.now(),
      name: advEditor.name,
      description: advEditor.description,
      biome: 'Custom',
      art: 'meadow',
      color: '#4b9664',
      path,
      custom: true,
    };
    if (a === 'adv-editor-save') {
      const maps = MAPS.filter((x) => x.custom);
      maps.push(map);
      localStorage.setItem(ADV_MAPS_KEY, JSON.stringify(maps));
      MAPS.push(map);
      unlockAchievement('custom_map');
      toast('Custom map saved locally.', 'good');
      advEditor.points = [];
      advEditorScreen();
    } else {
      MAPS.push(map);
      selectedMapId = map.id;
      selectedMode = 'campaign';
      advDeploymentScreen();
      unlockAchievement('editor_test');
    }
    return true;
  }
  if (a === 'adv-play-custom') {
    selectedMapId = id;
    selectedMode = 'campaign';
    advDeploymentScreen();
    return true;
  }
  if (a === 'adv-delete-map') {
    confirmModal('Delete custom map?', 'The saved map will be removed from local storage.', () => {
      const maps = MAPS.filter((x) => x.custom && x.id !== id);
      localStorage.setItem(ADV_MAPS_KEY, JSON.stringify(maps));
      for (let i = MAPS.length - 1; i >= 0; i--)
        if (MAPS[i].custom && MAPS[i].id === id) MAPS.splice(i, 1);
      advEditorScreen();
    });
    return true;
  }
  return false;
}
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (b && advAction(b.dataset.action, b)) e.preventDefault();
});
/* Add five more official regions so the campaign has eight selectable environments. */
[
  {
    id: 'frozen',
    name: 'Frozen Wasteland',
    biome: 'Frozen Wasteland',
    art: 'frost',
    description: 'Ice shelves and abandoned polar defenses.',
    color: '#79bed8',
    path: [
      [0, 380],
      [125, 380],
      [125, 140],
      [330, 140],
      [330, 410],
      [560, 410],
      [560, 205],
      [760, 205],
      [760, 310],
      [900, 310],
    ],
  },
  {
    id: 'volcanic',
    name: 'Ashfall Basin',
    biome: 'Volcanic Region',
    art: 'desert',
    description: 'A hot route around unstable volcanic vents.',
    color: '#b76d45',
    path: [
      [0, 190],
      [190, 190],
      [190, 390],
      [385, 390],
      [385, 110],
      [600, 110],
      [600, 335],
      [810, 335],
      [810, 240],
      [900, 240],
    ],
  },
  {
    id: 'alien',
    name: 'Xenogarden',
    biome: 'Alien Planet',
    art: 'neon',
    description: 'An overgrown alien world with glowing vegetation.',
    color: '#6eab79',
    path: [
      [0, 90],
      [165, 90],
      [165, 295],
      [360, 295],
      [360, 450],
      [555, 450],
      [555, 180],
      [745, 180],
      [745, 365],
      [900, 365],
    ],
  },
  {
    id: 'haunted',
    name: 'Whispering Woods',
    biome: 'Haunted Forest',
    art: 'meadow',
    description: 'A fog-filled forest with an old stone road.',
    color: '#54776e',
    path: [
      [0, 430],
      [145, 430],
      [145, 230],
      [330, 230],
      [330, 80],
      [515, 80],
      [515, 350],
      [720, 350],
      [720, 180],
      [900, 180],
    ],
  },
  {
    id: 'space',
    name: 'Orbital Bastion',
    biome: 'Space Station',
    art: 'neon',
    description: 'A defensive platform in orbit around a distant world.',
    color: '#536f9c',
    path: [
      [0, 280],
      [150, 280],
      [150, 110],
      [330, 110],
      [330, 430],
      [530, 430],
      [530, 220],
      [730, 220],
      [730, 380],
      [900, 380],
    ],
  },
].forEach((m) => {
  if (!MAPS.some((x) => x.id === m.id)) MAPS.push(m);
});
/* Add armory entries for the advanced tower roster. */
ADV_TOWERS.forEach((t) => {
  if (!SHOP_ITEMS.some((x) => x.reward === t.id))
    SHOP_ITEMS.push({
      id: 'tower:' + t.id,
      name: t.name,
      icon: t.icon,
      type: 'tower',
      cost: t.unlockCost || 500,
      description: 'Unlock ' + t.name + ' for your match loadouts.',
      reward: t.id,
    });
});
/* Display local profile progression and keep the Continue action conditional. */
advLoadMaps();
meta.tech ||= {};
meta.relics ||= [];
meta.dailyStreak ||= 0;
meta.stats.airKills ||= 0;
meta.stats.eliteKills ||= 0;
advApplyCosmetics();
renderMenu();

function advWeatherOverlay() {
  if (
    !ctx ||
    !game ||
    !game.weather ||
    game.weather === 'Clear' ||
    meta.settings.weatherEffects === false ||
    meta.settings.particles === false
  )
    return;
  const c = ctx,
    w = WORLD.width,
    h = WORLD.height;
  c.save();
  if (game.weather === 'Rain' || game.weather === 'Thunderstorm') {
    c.strokeStyle = 'rgba(160,220,255,.26)';
    c.lineWidth = 1;
    for (let i = 0; i < 85; i++) {
      const x = (i * 73 + game.time * 180) % w,
        y = (i * 97 + game.time * 310) % h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 5, y + 16);
      c.stroke();
    }
    if (game.weather === 'Thunderstorm' && Math.sin(game.time * 1.7) > 0.985) {
      c.fillStyle = 'rgba(196,224,255,.12)';
      c.fillRect(0, 0, w, h);
    }
  } else if (game.weather === 'Snow') {
    c.fillStyle = 'rgba(226,246,255,.7)';
    for (let i = 0; i < 55; i++) {
      const x = (i * 79 + Math.sin(game.time + i) * 13) % w,
        y = (i * 53 + game.time * 24) % h;
      c.beginPath();
      c.arc(x, y, 1 + (i % 3) * 0.55, 0, Math.PI * 2);
      c.fill();
    }
  } else if (game.weather === 'Sandstorm') {
    c.fillStyle = 'rgba(231,177,103,.08)';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(241,204,151,.2)';
    for (let i = 0; i < 22; i++) {
      const x = (i * 91 + game.time * 75) % w,
        y = (i * 41) % h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 32, y - 4);
      c.stroke();
    }
  } else if (game.weather === 'Fog') {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(205,222,228,.05)');
    g.addColorStop(0.55, 'rgba(195,213,220,.16)');
    g.addColorStop(1, 'rgba(170,197,213,.04)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  } else if (game.weather === 'Solar Storm') {
    c.fillStyle = 'rgba(179,113,255,.055)';
    c.fillRect(0, 0, w, h);
  }
  c.restore();
}
drawBattlefield = function () {
  advOriginalDrawBattlefield();
  advWeatherOverlay();
};
const advOriginalSellTower = sellTower;
sellTower = function () {
  if (game) game.runSold = (game.runSold || 0) + 1;
  advOriginalSellTower();
};

/* Tutorial, tower comparison, searchable codex, career chart and weekly operations. */
function advTutorial(replay = false) {
  const steps = [
    [
      'Mission objective',
      'Enemies follow the highlighted road toward your command core. Prevent them from reaching the exit.',
    ],
    [
      'Choose a platform',
      'Use the Build Menu to select a tower. Its card shows the cost and role.',
    ],
    [
      'Place your defense',
      'Move over an open area and click to place the tower. Green means valid; red means blocked.',
    ],
    [
      'Start the wave',
      'When your defenses are ready, press Start Wave. Enemies arrive in groups and defeated enemies grant credits.',
    ],
    [
      'Upgrade and inspect',
      'Select a placed tower to inspect damage, range, targeting, upgrade branches, and salvage value.',
    ],
    [
      'Use special abilities',
      'Meteor needs a target location. Time Lock slows hostiles and Repair restores core health. Energy regenerates over time.',
    ],
  ];
  let step = 0;
  const layer = document.createElement('div');
  layer.className = 'modal-backdrop';
  layer.id = 'tdu-tutorial';
  function draw() {
    const s = steps[step];
    layer.innerHTML =
      '<div class="modal"><div class="eyebrow">Commander training · ' +
      (step + 1) +
      ' / ' +
      steps.length +
      '</div><h2>' +
      s[0] +
      '</h2><p>' +
      s[1] +
      '</p><div class="progress-track"><div class="progress-fill" style="width:' +
      ((step + 1) / steps.length) * 100 +
      '%"></div></div><div class="modal-actions"><button class="button secondary" data-tutorial="skip">Skip tutorial</button><button class="button primary" data-tutorial="next">' +
      (step === steps.length - 1 ? 'Finish' : 'Continue') +
      '</button></div></div>';
  }
  draw();
  document.body.appendChild(layer);
  layer.addEventListener('click', (e) => {
    if (e.target.closest('[data-tutorial="skip"]')) step = steps.length;
    if (e.target.closest('[data-tutorial="next"]')) step++;
    if (step >= steps.length) {
      meta.tutorialComplete = true;
      advSave();
      layer.remove();
      toast('Training complete. Good luck, Commander.', 'good');
      return;
    }
    draw();
  });
}
const advOldStartGame = startGame;
startGame = function (mode = selectedMode, mapId = selectedMapId) {
  advOldStartGame(mode, mapId);
  // Keep the tutorial available, but never put a full-screen modal over the battlefield
  // automatically. A commander can open it from the Training Tutorial shortcut.
  if (game && !meta.tutorialComplete && !game.tutorialPromptShown) {
    game.tutorialPromptShown = true;
    toast('The battlefield is ready. Training Tutorial is available from the Main Menu.', 'good');
  }
};
function advWeekKey() {
  const d = new Date(),
    day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}
function advWeeklyData() {
  const key = advWeekKey();
  let weekly = advSafeRead('tdu-weekly-v1', null);
  if (!weekly || weekly.key !== key) {
    weekly = {
      key,
      claimed: false,
      start: {
        kills: meta.stats.kills || 0,
        waves: meta.stats.waves || 0,
        bosses: meta.stats.bosses || 0,
      },
    };
    localStorage.setItem('tdu-weekly-v1', JSON.stringify(weekly));
  }
  return weekly;
}
const advOldDailyScreen = advDailyScreen;
advDailyScreen = function () {
  advOldDailyScreen();
  const weekly = advWeeklyData(),
    targets = [
      ['kills', 'Defeat 300 enemies', 300, 250],
      ['waves', 'Clear 12 waves', 12, 280],
      ['bosses', 'Defeat three bosses', 3, 350],
    ];
  const section = document.createElement('section');
  section.className = 'content-card';
  section.style.marginTop = '16px';
  section.innerHTML =
    '<div class="eyebrow">Weekly contracts</div><h3>Command objectives</h3><p>Weekly contracts reset each Monday using this device calendar.</p>' +
    targets
      .map((t) => {
        const p = Math.min(t[2], Math.max(0, (meta.stats[t[0]] || 0) - (weekly.start[t[0]] || 0)));
        return (
          '<div class="daily-mission"><div><b>' +
          t[1] +
          '</b><small>' +
          p +
          '/' +
          t[2] +
          ' · ' +
          t[3] +
          ' credits</small><div class="progress-track"><div class="progress-fill" style="width:' +
          (p / t[2]) * 100 +
          '%"></div></div></div><span class="pill">' +
          (p >= t[2] ? 'Ready' : 'In progress') +
          '</span></div>'
        );
      })
      .join('') +
    '<button class="button primary full" data-action="adv-claim-weekly" ' +
    (weekly.claimed ||
    !targets.every((t) => (meta.stats[t[0]] || 0) - (weekly.start[t[0]] || 0) >= t[2])
      ? 'disabled'
      : '') +
    '>' +
    (weekly.claimed ? 'Weekly reward claimed' : 'Claim weekly reward · 880 credits') +
    '</button>';
  document.querySelector('.page-wrap')?.appendChild(section);
};
const advOldRenderCollection = renderCollection;
renderCollection = function () {
  advOldRenderCollection();
  const main = document.querySelector('.page-wrap');
  if (!main) return;
  const search = document.createElement('input');
  search.className = 'adv-input';
  search.placeholder = 'Search towers and enemies...';
  search.setAttribute('aria-label', 'Search codex');
  search.style.maxWidth = '360px';
  search.style.width = '100%';
  const heading = main.querySelector('.page-header');
  heading?.after(search);
  search.addEventListener('input', () => {
    const q = search.value.toLowerCase();
    main.querySelectorAll('.card-grid .content-card').forEach((card) => {
      card.hidden = !card.textContent.toLowerCase().includes(q);
    });
  });
  const towerOptions = TOWERS.map(
    (t) => '<option value="' + t.id + '">' + t.name + '</option>'
  ).join('');
  const compare = document.createElement('section');
  compare.className = 'content-card';
  compare.style.marginTop = '18px';
  compare.innerHTML =
    '<div class="eyebrow">Platform analysis</div><h2 style="margin:6px 0 12px">Tower comparison</h2><div class="compare-row"><select id="compare-a" class="adv-select">' +
    towerOptions +
    '</select><select id="compare-b" class="adv-select">' +
    towerOptions +
    '</select><button class="button primary" data-action="adv-compare-towers">Compare</button></div><div id="compare-result"></div>';
  main.appendChild(compare);
};
const advOldAchievements = renderAchievements;
renderAchievements = function () {
  advOldAchievements();
  const main = document.querySelector('.page-wrap');
  if (!main) return;
  const stats = meta.stats,
    values = [
      ['Enemies', stats.kills || 0],
      ['Bosses', stats.bosses || 0],
      ['Towers', stats.towersBuilt || 0],
      ['Waves', stats.waves || 0],
      ['Missions', stats.missions || 0],
      ['Research', meta.research || 0],
    ];
  const max = Math.max(1, ...values.map((x) => x[1]));
  const chart = document.createElement('section');
  chart.className = 'content-card';
  chart.style.marginTop = '16px';
  chart.innerHTML =
    '<div class="eyebrow">Career analysis</div><h3>Commander activity</h3><div class="career-bars">' +
    values
      .map(
        (x) =>
          '<div class="career-bar"><span>' +
          x[0] +
          '</span><div class="progress-track"><div class="progress-fill" style="width:' +
          (x[1] / max) * 100 +
          '%"></div></div><b>' +
          Number(x[1]).toLocaleString() +
          '</b></div>'
      )
      .join('') +
    '</div>';
  main.appendChild(chart);
};
function advCompareTowers() {
  const a = getTower(document.getElementById('compare-a')?.value),
    b = getTower(document.getElementById('compare-b')?.value),
    out = document.getElementById('compare-result');
  if (!a || !b || !out) return;
  out.innerHTML =
    '<div class="card-grid" style="margin-top:12px">' +
    [a, b]
      .map(
        (t) =>
          '<article class="content-card"><div class="card-top"><span class="tower-badge" style="color:' +
          t.color +
          '">' +
          t.icon +
          '</span><span class="pill">' +
          t.category +
          '</span></div><h3>' +
          t.name +
          '</h3><div class="stat-row"><span>Cost</span><b>' +
          t.cost +
          '</b></div><div class="stat-row"><span>Damage</span><b>' +
          t.damage +
          '</b></div><div class="stat-row"><span>Attacks per second</span><b>' +
          t.rate +
          '</b></div><div class="stat-row"><span>Range</span><b>' +
          t.range +
          '</b></div><div class="stat-row"><span>Damage type</span><b>' +
          t.damageType +
          '</b></div><p>' +
          t.special +
          '</p></article>'
      )
      .join('') +
    '</div>';
}
