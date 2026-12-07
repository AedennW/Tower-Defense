import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const data = fs.readFileSync('data.js', 'utf8');
const advanced = fs.readFileSync('advanced.js', 'utf8');
const completions = fs.readFileSync('completion-systems.js', 'utf8');
const renderer = fs.readFileSync('model-redesign.js', 'utf8');
const fixes = fs.readFileSync('visual-fixes.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');

const fixSandbox = { window: {}, console };
vm.runInNewContext(fixes, fixSandbox, { filename: 'visual-fixes.js' });
const helpers = fixSandbox.window.TDU_VISUAL_FIXES;
assert.ok(helpers, 'pure visual regression helpers are exposed');

const officialBlock = data.match(/const MAPS = \[([\s\S]*?)\n\];/)?.[1];
assert.ok(officialBlock, 'base map registry is present');
const officialMaps = vm.runInNewContext('[' + officialBlock + ']');
const extraStart = advanced.indexOf('/* Add five more official regions');
const extraArrayStart = advanced.indexOf('[', extraStart);
const extraArrayEnd = advanced.indexOf('].forEach', extraArrayStart) + 1;
assert.ok(
  extraStart >= 0 && extraArrayStart >= 0 && extraArrayEnd > extraArrayStart,
  'extended campaign maps are present'
);
const extendedMaps = vm.runInNewContext(advanced.slice(extraArrayStart, extraArrayEnd));
const customMap = {
  id: 'custom_test',
  name: 'Custom Test Map',
  biome: 'Custom',
  path: [
    [0, 250],
    [225, 250],
    [225, 420],
    [900, 420],
  ],
  custom: true,
};

const allMaps = [...officialMaps, ...extendedMaps, customMap];
const ids = new Set();
for (const map of allMaps) {
  assert.equal(
    helpers.validateMapData(map, { width: 900, height: 560 }),
    '',
    'valid route for ' + map.id
  );
  assert.ok(!ids.has(map.id), 'unique map id: ' + map.id);
  ids.add(map.id);
}
assert.ok(
  ids.has('meadow') && ids.has('dunes') && ids.has('neon'),
  'the original three biomes remain registered'
);
assert.ok(
  ['frozen', 'volcanic', 'alien', 'haunted', 'space'].every((id) => ids.has(id)),
  'all five extended environments remain registered'
);
assert.notEqual(
  helpers.validateMapData({
    id: 'bad',
    path: [
      [0, 50],
      [920, 60],
    ],
  }),
  '',
  'out-of-bounds routes are rejected'
);
assert.notEqual(
  helpers.validateMapData({
    id: 'bad',
    path: [
      [0, 50],
      ['x', 60],
    ],
  }),
  '',
  'non-numeric route points are rejected'
);

for (const [width, height] of [
  [29, 29],
  [30, 32],
  [34, 34],
  [36, 36],
  [42, 42],
  [64, 64],
  [96, 96],
  [180, 92],
  [240, 120],
]) {
  const fit = helpers.fitTowerIcon(width, height);
  const bounds = fit.bounds;
  assert.ok(
    Number.isFinite(fit.scale) && fit.scale > 0,
    'positive fit scale for ' + width + 'x' + height
  );
  assert.ok(fit.x + bounds.minX * fit.scale >= fit.padding - 0.001, 'left edge fits');
  assert.ok(fit.x + bounds.maxX * fit.scale <= width - fit.padding + 0.001, 'right edge fits');
  assert.ok(fit.y + bounds.minY * fit.scale >= fit.padding - 0.001, 'top edge fits');
  assert.ok(fit.y + bounds.maxY * fit.scale <= height - fit.padding + 0.001, 'bottom edge fits');
}

const baseTowers = data.match(/const TOWERS = \[([\s\S]*?)\n\];/)?.[1] || '';
const advancedTowers = advanced.match(/const ADV_TOWERS = \[([\s\S]*?)\n\];/)?.[1] || '';
const secretMatch = completions.match(/ULT\.extraTowers\s*=\s*\[/);
const secretStart = secretMatch?.index ?? -1;
const secretEnd = completions.indexOf('];', secretStart);
const secretTowers = secretStart >= 0 ? completions.slice(secretStart, secretEnd) : '';
const towerIds = [
  ...new Set([
    ...[...baseTowers.matchAll(/\bid\s*:\s*'([^']+)'/g)].map((match) => match[1]),
    ...[...advancedTowers.matchAll(/\bid\s*:\s*'([^']+)'/g)].map((match) => match[1]),
    ...[...secretTowers.matchAll(/\bid\s*:\s*'([^']+)'/g)].map((match) => match[1]),
  ]),
];
const auditBlock = renderer.match(/window\.TOWER_MODEL_AUDIT\s*=\s*(\[[\s\S]*?\]);/)?.[1];
assert.ok(auditBlock, 'tower model audit exists');
const auditedTowers = vm.runInNewContext(auditBlock);
for (const id of towerIds) {
  assert.ok(auditedTowers.includes(id), 'tower icon audit includes ' + id);
  assert.ok(renderer.includes("case '" + id + "'"), 'tower has a bespoke drawing branch: ' + id);
}

const modelSandbox = {
  window: {},
  VFX: { time: 1 },
  TOWERS: towerIds.map((id) => ({ id, color: '#8cecff' })),
  ENEMIES: { grunt: { color: '#b86e5b' } },
  getTower: (id) => ({ id, color: '#8cecff' }),
  game: null,
  meta: { settings: { healthBars: true } },
  Math,
  console,
};
vm.runInNewContext(renderer, modelSandbox, { filename: 'model-redesign.js' });
const fakeGradient = { addColorStop() {} };
const drawingContext = new Proxy(
  {},
  {
    get(target, property) {
      if (property in target) return target[property];
      if (property === 'createLinearGradient' || property === 'createRadialGradient')
        return () => fakeGradient;
      return () => {};
    },
    set(target, property, value) {
      target[property] = value;
      return true;
    },
  }
);
for (const id of towerIds) {
  assert.doesNotThrow(
    () =>
      modelSandbox.VFX.drawTower(drawingContext, {
        type: id,
        x: 0,
        y: 0,
        uid: -123,
        level: 3,
        evolved: false,
        upgrades: { damage: 1, speed: 1, special: 1 },
        _vfx: {},
      }),
    'tower preview must render without an active match: ' + id
  );
}

const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((match) => match[1]);
assert.ok(
  scripts.indexOf('visual-engine.js') < scripts.indexOf('model-redesign.js'),
  'visual engine loads before model renderer'
);
assert.ok(
  scripts.indexOf('model-redesign.js') < scripts.indexOf('tower-mastery.js'),
  'model renderer loads before mastery UI'
);
assert.ok(
  scripts.indexOf('tower-mastery.js') < scripts.indexOf('visual-fixes.js'),
  'fixes load after existing UI extensions'
);
assert.ok(
  css.includes('.canvas-shell #battlefield') && css.includes('aspect-ratio: 900 / 560'),
  'battlefield preserves its logical aspect ratio'
);
assert.ok(
  css.includes('.tower-model-icon') && css.includes('object-fit: contain'),
  'tower model canvases are contained proportionally'
);
assert.ok(
  fixes.includes('ResizeObserver') && fixes.includes('devicePixelRatio'),
  'responsive DPR canvas resizing is installed'
);
assert.ok(
  fixes.includes('VFX.createGround = function') && fixes.includes('VFX.draw = function'),
  'battlefield recovery wrappers are installed'
);

console.log(
  'Visual regression checks passed: ' +
    allMaps.length +
    ' maps, ' +
    towerIds.length +
    ' tower models, 9 icon box sizes.'
);
