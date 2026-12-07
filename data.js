'use strict';

/* Tower Defense Ultimate - vanilla JavaScript / Canvas edition */

const WORLD = { width: 900, height: 560 };
const SAVE_KEY = 'tower-defense-ultimate-save-v1';
const TARGETING = ['First', 'Last', 'Strongest', 'Weakest', 'Fastest', 'Boss Priority'];

const TOWERS = [
  {
    id: 'scout',
    name: 'Scout Tower',
    icon: '⌖',
    category: 'Basic',
    cost: 90,
    damage: 16,
    rate: 1.05,
    range: 142,
    projectile: 'bullet',
    damageType: 'physical',
    color: '#4ad9e6',
    description: 'A reliable all-round defense with low construction cost.',
    special: 'Balanced targeting and steady damage.',
  },
  {
    id: 'rapid',
    name: 'Rapid Gun',
    icon: '▤',
    category: 'Basic',
    cost: 125,
    damage: 7,
    rate: 4.2,
    range: 122,
    projectile: 'bullet',
    damageType: 'physical',
    color: '#76e3a5',
    description: 'A fast firing tower that clears groups of light enemies.',
    special: 'High fire rate; weak against heavy armor.',
  },
  {
    id: 'cannon',
    name: 'Heavy Cannon',
    icon: '◉',
    category: 'Basic',
    cost: 180,
    damage: 62,
    rate: 0.48,
    range: 158,
    projectile: 'shell',
    damageType: 'explosive',
    color: '#ffa45e',
    splash: 54,
    description: 'Launches heavy shells that damage everything near impact.',
    special: 'Area damage is excellent against clustered enemies.',
  },
  {
    id: 'sniper',
    name: 'Sniper Tower',
    icon: '⌁',
    category: 'Advanced',
    cost: 210,
    damage: 118,
    rate: 0.32,
    range: 270,
    projectile: 'bullet',
    damageType: 'physical',
    color: '#b5b8ff',
    pierce: 1,
    description: 'Extreme range and precise single-target damage.',
    special: 'Long range and strong against high-health targets.',
  },
  {
    id: 'frost',
    name: 'Frost Tower',
    icon: '❄',
    category: 'Control',
    cost: 155,
    damage: 9,
    rate: 1.15,
    range: 132,
    projectile: 'ice',
    damageType: 'ice',
    color: '#8be4ff',
    slow: 0.48,
    description: 'Chills enemies, reducing their movement speed.',
    special: 'Applies a strong slow effect on every hit.',
  },
  {
    id: 'flame',
    name: 'Flame Tower',
    icon: '♨',
    category: 'Damage',
    cost: 170,
    damage: 8,
    rate: 5,
    range: 102,
    projectile: 'flame',
    damageType: 'fire',
    color: '#ff8559',
    burn: 4,
    description: 'Scorches nearby targets with continuous fire damage.',
    special: 'Burn damage continues after enemies leave its range.',
  },
  {
    id: 'tesla',
    name: 'Tesla Tower',
    icon: 'ϟ',
    category: 'Advanced',
    cost: 230,
    damage: 35,
    rate: 0.82,
    range: 145,
    projectile: 'arc',
    damageType: 'electric',
    color: '#d4a2ff',
    chain: 3,
    description: 'Sends electricity through multiple nearby enemies.',
    special: 'Chains each attack to up to three enemies.',
  },
  {
    id: 'mortar',
    name: 'Mortar Platform',
    icon: '✹',
    category: 'Damage',
    cost: 260,
    damage: 78,
    rate: 0.34,
    range: 220,
    projectile: 'shell',
    damageType: 'explosive',
    color: '#ffb86b',
    splash: 68,
    description: 'Lobs shells over long distances into enemy formations.',
    special: 'Large blast radius with powerful area damage.',
  },
  {
    id: 'poison',
    name: 'Toxin Spire',
    icon: '☣',
    category: 'Damage',
    cost: 190,
    damage: 12,
    rate: 0.9,
    range: 135,
    projectile: 'toxin',
    damageType: 'poison',
    color: '#a6e66e',
    poison: 6,
    description: 'Applies a damaging toxin that weakens resilient targets.',
    special: 'Damage over time ignores a portion of armor.',
  },
  {
    id: 'support',
    name: 'Support Relay',
    icon: '✚',
    category: 'Support',
    cost: 220,
    damage: 0,
    rate: 0,
    range: 150,
    projectile: 'none',
    damageType: 'support',
    color: '#ffd36b',
    description: 'Boosts the firing speed of nearby defensive towers.',
    special: 'Nearby towers fire 22% faster. Buffs do not stack.',
  },
  {
    id: 'laser',
    name: 'Laser Array',
    icon: '╱',
    category: 'Elite',
    cost: 340,
    damage: 42,
    rate: 1.45,
    range: 185,
    projectile: 'laser',
    damageType: 'energy',
    color: '#ff7ce5',
    description: 'Projects focused energy that punches through shields.',
    special: 'Bonus damage against shielded enemies.',
    unlockCost: 480,
  },
  {
    id: 'drone',
    name: 'Drone Hangar',
    icon: '✥',
    category: 'Elite',
    cost: 390,
    damage: 23,
    rate: 1.6,
    range: 175,
    projectile: 'drone',
    damageType: 'physical',
    color: '#89b8ff',
    description: 'Deploys guided micro-drones to hunt nearby targets.',
    special: 'Guided projectiles track moving targets.',
    unlockCost: 560,
  },
  {
    id: 'arc',
    name: 'Arcane Prism',
    icon: '✧',
    category: 'Elite',
    cost: 430,
    damage: 50,
    rate: 0.75,
    range: 165,
    projectile: 'prism',
    damageType: 'energy',
    color: '#c6a1ff',
    description: 'Unstable energy bolts burst into a small area on impact.',
    special: 'Hybrid energy damage with a compact blast.',
    unlockCost: 620,
  },
];

const ENEMIES = {
  runner: {
    id: 'runner',
    name: 'Runner',
    hp: 48,
    speed: 82,
    armor: 0,
    reward: 9,
    color: '#f4d16d',
    radius: 9,
    description: 'Fast and fragile. Do not let a group slip through.',
  },
  grunt: {
    id: 'grunt',
    name: 'Grunt',
    hp: 90,
    speed: 53,
    armor: 1,
    reward: 12,
    color: '#ed896d',
    radius: 11,
    description: 'A standard invader with balanced speed and health.',
  },
  brute: {
    id: 'brute',
    name: 'Brute',
    hp: 310,
    speed: 25,
    armor: 8,
    reward: 25,
    color: '#a8a4b9',
    radius: 15,
    description: 'Heavy armor reduces incoming physical damage.',
  },
  swarm: {
    id: 'swarm',
    name: 'Swarm Bug',
    hp: 28,
    speed: 67,
    armor: 0,
    reward: 5,
    color: '#a8df78',
    radius: 7,
    description: 'Small units that become dangerous in large groups.',
  },
  shield: {
    id: 'shield',
    name: 'Shielded',
    hp: 120,
    speed: 39,
    armor: 2,
    shield: 95,
    reward: 19,
    color: '#7edbff',
    radius: 12,
    description: 'A rechargeable energy shield absorbs damage first.',
  },
  regen: {
    id: 'regen',
    name: 'Regenerator',
    hp: 165,
    speed: 34,
    armor: 2,
    reward: 21,
    color: '#7be0a5',
    radius: 12,
    regen: 3,
    description: 'Slowly restores health while it advances.',
  },
  flyer: {
    id: 'flyer',
    name: 'Sky Drone',
    hp: 82,
    speed: 72,
    armor: 1,
    reward: 17,
    color: '#b6a4ff',
    radius: 10,
    flying: true,
    description: 'A flying unit that moves quickly above the ground.',
  },
  splitter: {
    id: 'splitter',
    name: 'Splitter',
    hp: 190,
    speed: 37,
    armor: 2,
    reward: 22,
    color: '#f3a2cf',
    radius: 13,
    split: true,
    description: 'Breaks into two small runners when defeated.',
  },
  healer: {
    id: 'healer',
    name: 'Field Medic',
    hp: 145,
    speed: 31,
    armor: 1,
    reward: 23,
    color: '#78e5d3',
    radius: 12,
    healer: true,
    description: 'Repairs nearby enemy units during the push.',
  },
  saboteur: {
    id: 'saboteur',
    name: 'Saboteur',
    hp: 210,
    speed: 43,
    armor: 3,
    reward: 28,
    color: '#f39a67',
    radius: 13,
    description: 'A durable specialist that resists energy attacks.',
  },
  mini: {
    id: 'mini',
    name: 'Splitterling',
    hp: 34,
    speed: 78,
    armor: 0,
    reward: 3,
    color: '#f4b9d7',
    radius: 7,
    description: 'A small unit released by a defeated Splitter.',
  },
  boss: {
    id: 'boss',
    name: 'Iron Colossus',
    hp: 1850,
    speed: 17,
    armor: 12,
    reward: 180,
    color: '#ff647e',
    radius: 25,
    boss: true,
    description: 'A massive armored machine with a reinforced outer shell.',
  },
};

const MAPS = [
  {
    id: 'meadow',
    name: 'Verdant Frontier',
    biome: 'Grasslands',
    art: 'meadow',
    description: 'Rolling fields, old stone walls, and broad build zones.',
    color: '#4b9664',
    path: [
      [0, 270],
      [120, 270],
      [120, 115],
      [330, 115],
      [330, 410],
      [530, 410],
      [530, 205],
      [760, 205],
      [760, 320],
      [900, 320],
    ],
  },
  {
    id: 'dunes',
    name: 'Sunken Dunes',
    biome: 'Desert',
    art: 'desert',
    description: 'A winding route through the remains of a buried city.',
    color: '#b9854d',
    path: [
      [0, 145],
      [180, 145],
      [180, 355],
      [390, 355],
      [390, 185],
      [585, 185],
      [585, 430],
      [790, 430],
      [790, 270],
      [900, 270],
    ],
  },
  {
    id: 'neon',
    name: 'Neon District',
    biome: 'Cyber City',
    art: 'neon',
    description: 'A high-tech transit lane surrounded by energy structures.',
    color: '#3b83bb',
    path: [
      [0, 440],
      [145, 440],
      [145, 270],
      [310, 270],
      [310, 80],
      [535, 80],
      [535, 300],
      [710, 300],
      [710, 145],
      [900, 145],
    ],
  },
];

const SHOP_ITEMS = [
  ...TOWERS.filter((t) => t.unlockCost).map((t) => ({
    id: `tower:${t.id}`,
    name: t.name,
    icon: t.icon,
    type: 'tower',
    cost: t.unlockCost,
    description: `Unlock ${t.name} for your match loadouts.`,
    reward: t.id,
  })),
  {
    id: 'damage',
    name: 'Weapon Calibration',
    icon: '⌁',
    type: 'upgrade',
    cost: 350,
    description: 'Permanently increases all tower damage by 4%.',
    max: 5,
  },
  {
    id: 'starting',
    name: 'Supply Contracts',
    icon: '◈',
    type: 'upgrade',
    cost: 300,
    description: 'Start every match with 35 additional credits.',
    max: 5,
  },
  {
    id: 'health',
    name: 'Reinforced Core',
    icon: '⬡',
    type: 'upgrade',
    cost: 400,
    description: 'Permanently increases objective health by 2.',
    max: 4,
  },
  {
    id: 'refund',
    name: 'Salvage Protocol',
    icon: '↗',
    type: 'upgrade',
    cost: 280,
    description: 'Increase tower sale refunds by 3%.',
    max: 5,
  },
  {
    id: 'energy',
    name: 'Capacitor Bank',
    icon: 'ϟ',
    type: 'upgrade',
    cost: 320,
    description: 'Increase maximum ability energy by 10.',
    max: 4,
  },
];

const ACHIEVEMENTS = [
  { id: 'first_wave', name: 'First Contact', desc: 'Clear your first wave.', reward: 45 },
  {
    id: 'tower_10',
    name: 'Defensive Architect',
    desc: 'Build 10 towers across your career.',
    reward: 75,
  },
  { id: 'boss_1', name: 'Colossus Down', desc: 'Defeat your first boss.', reward: 100 },
  { id: 'wave_10', name: 'Holding the Line', desc: 'Reach wave 10 in any mode.', reward: 125 },
  { id: 'win_1', name: 'Mission Ready', desc: 'Win your first mission.', reward: 90 },
  {
    id: 'spend_1000',
    name: 'Big Spender',
    desc: 'Spend 1,000 match credits on towers and upgrades.',
    reward: 70,
  },
  { id: 'kill_250', name: 'Clean Sweep', desc: 'Defeat 250 enemies.', reward: 100 },
  {
    id: 'three_maps',
    name: 'World Traveler',
    desc: 'Win a mission on all three maps.',
    reward: 160,
  },
  { id: 'upgrade_5', name: 'Field Engineer', desc: 'Purchase five tower upgrades.', reward: 75 },
  {
    id: 'endless_12',
    name: 'No End in Sight',
    desc: 'Reach wave 12 in Endless mode.',
    reward: 180,
  },
  {
    id: 'perfect',
    name: 'Untouched',
    desc: 'Win a campaign map without losing objective health.',
    reward: 150,
  },
  { id: 'million', name: 'Credit Hoarder', desc: 'Earn 5,000 career credits.', reward: 100 },
];

const DEFAULT_META = {
  credits: 1200,
  research: 25,
  level: 1,
  xp: 0,
  unlocked: [
    'scout',
    'rapid',
    'cannon',
    'sniper',
    'frost',
    'flame',
    'tesla',
    'mortar',
    'poison',
    'support',
  ],
  upgrades: { damage: 0, starting: 0, health: 0, refund: 0, energy: 0 },
  achievements: [],
  wins: [],
  mapsWon: [],
  stats: {
    kills: 0,
    bosses: 0,
    towersBuilt: 0,
    towersSold: 0,
    creditsEarned: 0,
    creditsSpent: 0,
    waves: 0,
    missions: 0,
    damage: 0,
    upgrades: 0,
  },
  bestEndless: 0,
  settings: {
    sound: true,
    particles: true,
    shake: true,
    damageNumbers: true,
    healthBars: true,
    reducedMotion: false,
  },
};

function loadMeta() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(DEFAULT_META);
    const parsed = JSON.parse(raw);
    const fresh = structuredClone(DEFAULT_META);
    return {
      ...fresh,
      ...parsed,
      upgrades: { ...fresh.upgrades, ...(parsed.upgrades || {}) },
      stats: { ...fresh.stats, ...(parsed.stats || {}) },
      settings: { ...fresh.settings, ...(parsed.settings || {}) },
      unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : fresh.unlocked,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      wins: Array.isArray(parsed.wins) ? parsed.wins : [],
      mapsWon: Array.isArray(parsed.mapsWon) ? parsed.mapsWon : [],
    };
  } catch (error) {
    console.warn('Save data could not be read. Starting a fresh profile.', error);
    return structuredClone(DEFAULT_META);
  }
}

let meta = loadMeta();
let screen = 'menu';
let selectedMode = 'campaign';
let selectedMapId = 'meadow';
let game = null;
let pointer = { x: 0, y: 0, inside: false };
let canvas = null;
let ctx = null;
let lastFrame = 0;
let audioContext = null;
let activeModal = null;
let nextEntityId = 1;

const app = document.getElementById('app');
const toastRegion = document.getElementById('toast-region');

function saveMeta() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(meta));
  } catch (error) {
    toast('Saving is unavailable in this browser session.', 'bad');
    console.warn(error);
  }
}
function money(value) {
  return Math.floor(value).toLocaleString();
}
function getTower(id) {
  return TOWERS.find((t) => t.id === id);
}
function getMap(id = selectedMapId) {
  return MAPS.find((m) => m.id === id) || MAPS[0];
}
function toast(message, type = '') {
  const node = document.createElement('div');
  node.className = `toast ${type}`;
  node.textContent = message;
  toastRegion.appendChild(node);
  setTimeout(() => node.remove(), 3000);
}
function playTone(freq = 440, duration = 0.08, wave = 'sine', volume = 0.035) {
  if (!meta.settings.sound) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + duration);
  } catch (error) {
    /* Audio is optional. */
  }
}
function headerMarkup(back = false) {
  return `<header class="topbar">
    <button class="brand" data-action="menu" aria-label="Return to main menu"><span class="brand-mark">T</span><span><span class="brand-title">TOWER DEFENSE <span style="color:var(--cyan)">ULTIMATE</span></span><span class="brand-subtitle">Command the frontier</span></span></button>
    <div class="topbar-actions">
      <span class="level-pill">LVL <b>${meta.level}</b></span>
      <span class="resource-pill">◈ <b>${money(meta.credits)}</b></span>
      <span class="resource-pill">▧ <b>${money(meta.research)}</b></span>
      ${back ? '<button class="button secondary small" data-action="menu">Main Menu</button>' : ''}
    </div>
  </header>`;
}
function pageHeader(eyebrow, title, description, back = 'menu') {
  return `<div class="page-header"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div><button class="button secondary" data-action="${back}">← Back</button></div>`;
}
