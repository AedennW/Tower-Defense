/* Tower Defense Ultimate — feature UI, map workshop, missions, commander skills, settings. */
ULT.renderCampaign = function () {
  screen = 'ultimate-campaign';
  const cards = ULT.regions
    .map((r) => {
      const missions = ULT.missions.filter((m) => m.region === r.id),
        done = missions.filter((m) => meta.campaignCleared.includes(m.id)).length;
      const available =
        ULT.regions.indexOf(r) === 0 ||
        ULT.missions
          .filter((m) => m.region === ULT.regions[ULT.regions.indexOf(r) - 1].id)
          .every((m) => meta.campaignCleared.includes(m.id));
      return (
        '<section class="content-card campaign-region"><div class="card-top"><span class="tower-badge">⌂</span><span class="pill ' +
        (available ? '' : 'locked') +
        '">' +
        (available ? 'Available' : 'Locked') +
        '</span></div><h2>' +
        r.name +
        '</h2><p>' +
        r.desc +
        '</p><div class="stat-row"><span>Mission progress</span><b>' +
        done +
        '/' +
        missions.length +
        '</b></div><div class="progress-track"><div class="progress-fill" style="width:' +
        (done / missions.length) * 100 +
        '%"></div></div><div class="campaign-missions">' +
        missions
          .map((m) => {
            const open = ULT.missionUnlocked(m) || meta.campaignCleared.includes(m.id),
              complete = meta.campaignCleared.includes(m.id);
            return (
              '<article class="campaign-mission ' +
              (!open ? 'mission-locked' : '') +
              '"><div><b>' +
              m.name +
              '</b><small>' +
              m.type +
              ' · ' +
              m.waves +
              ' waves · ' +
              m.desc +
              '</small><span class="pill">' +
              (complete ? 'Cleared' : open ? 'Unlocked' : 'Locked') +
              '</span></div><button class="button ' +
              (complete ? 'secondary' : 'primary') +
              ' small" data-action="ultimate-select-mission" data-id="' +
              m.id +
              '" ' +
              (!open ? 'disabled' : '') +
              '>' +
              (complete ? 'Replay' : 'Deploy') +
              '</button></article>'
            );
          })
          .join('') +
        '</div></section>'
      );
    })
    .join('');
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">STRATEGIC CAMPAIGN</div><h1>Regional Operations</h1><p>Complete missions in sequence, secure optional objectives, and unlock the next region. Each region includes reconnaissance, supply, and boss operations.</p></div><button class="button secondary" data-action="menu">← Main menu</button></div><div class="campaign-overview"><div class="content-card"><div class="eyebrow">Campaign record</div><h2>' +
    meta.campaignCleared.length +
    ' / ' +
    ULT.missions.length +
    '</h2><p>Operations cleared</p></div><div class="content-card"><div class="eyebrow">Regions secured</div><h2>' +
    ULT.regions.filter((r) =>
      ULT.missions
        .filter((m) => m.region === r.id)
        .every((m) => meta.campaignCleared.includes(m.id))
    ).length +
    ' / ' +
    ULT.regions.length +
    '</h2><p>All three missions required in each region</p></div><div class="content-card"><div class="eyebrow">Next operation</div><h2>' +
    (ULT.missions.find((m) => ULT.missionUnlocked(m) && !meta.campaignCleared.includes(m.id))
      ?.name || 'Campaign complete') +
    '</h2><p>Continue your defensive advance</p></div></div><div class="card-grid campaign-region-grid">' +
    cards +
    '</div></main>';
};
ULT.renderChallenges = function () {
  screen = 'ultimate-challenges';
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">SPECIAL OPERATIONS</div><h1>Challenge Operations</h1><p>Ten hand-authored rule sets with distinct restrictions, enemy schedules, and one-time completion rewards.</p></div><button class="button secondary" data-action="menu">← Main menu</button></div><div class="card-grid">' +
    ULT.challenges
      .map((c) => {
        const won = meta.challengeCleared.includes(c.id);
        return (
          '<article class="content-card"><div class="card-top"><span class="tower-badge">✦</span><span class="pill ' +
            (won ? '' : 'locked') +
            '">' +
            (won ? 'Completed' : c.waves + ' waves') +
            '</span></div><h3>' +
            c.name +
            '</h3><p>' +
            c.desc +
            '</p><div class="stat-row"><span>Special rules</span><b>' +
            [
              c.maxTowers ? c.maxTowers + ' tower max' : '',
              c.noUpgrades ? 'No upgrades' : '',
              c.noAbilities ? 'No abilities' : '',
              c.doublePath ? 'Double route' : '',
              c.bossRush ? 'Boss rush' : '',
            ]
              .filter(Boolean)
              .join(' · ') ||
          'Standard' +
            '</b></div><div class="stat-row"><span>Completion reward</span><b>' +
            c.reward +
            ' credits</b></div><button class="button primary full" data-action="ultimate-select-challenge" data-id="' +
            c.id +
            '">' +
            (won ? 'Replay challenge' : 'Deploy challenge') +
            '</button></article>'
        );
      })
      .join('') +
    '</div></main>';
};
ULT.renderLeaderboards = function () {
  screen = 'ultimate-leaderboard';
  const runs = meta.endlessRuns || [];
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">ENDLESS SURVIVAL</div><h1>Local Leaderboard</h1><p>Your ten best runs are stored in this browser. No online account or server is used.</p></div><button class="button secondary" data-action="menu">← Main menu</button></div><section class="content-card"><div class="card-top"><h2>Personal best</h2><span class="resource-pill">Wave <b>' +
    meta.bestEndless +
    '</b></span></div><div class="table-scroll"><table class="ultimate-table"><thead><tr><th>#</th><th>Wave</th><th>Defeats</th><th>Damage</th><th>Time</th><th>Map</th><th>Loadout</th><th>Date</th></tr></thead><tbody>' +
    (runs.length
      ? runs
          .map(
            (r, i) =>
              '<tr><td>' +
              (i + 1) +
              '</td><td>' +
              r.wave +
              '</td><td>' +
              r.kills +
              '</td><td>' +
              Number(r.damage).toLocaleString() +
              '</td><td>' +
              Math.floor(r.time / 60) +
              'm ' +
              (r.time % 60) +
              's</td><td>' +
              r.map +
              '</td><td>' +
              r.loadout +
              '</td><td>' +
              new Date(r.date).toLocaleDateString() +
              '</td></tr>'
          )
          .join('')
      : '<tr><td colspan="8">No endless runs recorded yet.</td></tr>') +
    '</tbody></table></div></section></main>';
};
ULT.renderExchange = function () {
  screen = 'ultimate-exchange';
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">RESOURCE EXCHANGE</div><h1>Logistics Exchange</h1><p>Trade career resources for research, materials, and energy cells. Rates are fixed and one-way to prevent currency loops.</p></div><button class="button secondary" data-action="menu">← Main menu</button></div><div class="resource-wallet"><div class="content-card"><div class="eyebrow">Career credits</div><h2>' +
    money(meta.credits) +
    '</h2></div><div class="content-card"><div class="eyebrow">Research data</div><h2>' +
    money(meta.research) +
    '</h2></div><div class="content-card"><div class="eyebrow">Rare materials</div><h2>' +
    money(meta.materials) +
    '</h2></div><div class="content-card"><div class="eyebrow">Energy cells</div><h2>' +
    money(meta.energyCells) +
    '</h2></div></div><div class="card-grid"><article class="content-card"><span class="tower-badge">▧</span><h3>Research shipment</h3><p>Exchange 300 credits for 20 Research Data.</p><button class="button primary full" data-action="ultimate-exchange" data-kind="creditsResearch">Exchange · 300 ◈</button></article><article class="content-card"><span class="tower-badge">◇</span><h3>Salvage materials</h3><p>Exchange 450 credits for three rare materials.</p><button class="button primary full" data-action="ultimate-exchange" data-kind="creditsMaterial">Exchange · 450 ◈</button></article><article class="content-card"><span class="tower-badge">✧</span><h3>Research conversion</h3><p>Exchange 35 Research Data for two rare materials.</p><button class="button primary full" data-action="ultimate-exchange" data-kind="researchMaterial">Exchange · 35 ▧</button></article><article class="content-card"><span class="tower-badge">ϟ</span><h3>Energy cell batch</h3><p>Exchange 120 credits for one energy cell. Cells can replenish 35 energy in a mission.</p><button class="button primary full" data-action="ultimate-exchange" data-kind="creditsEnergy">Exchange · 120 ◈</button></article><article class="content-card"><span class="tower-badge">⚡</span><h3>Use an energy cell</h3><p>Consume one energy cell to restore 35 energy during an active mission.</p><button class="button primary full" data-action="ultimate-use-cell" ' +
    (!game || meta.energyCells < 1 ? 'disabled' : '') +
    '>Use energy cell</button></article></div></main>';
};
ULT.renderCommanders = function () {
  screen = 'ultimate-commanders';
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">COMMAND STAFF</div><h1>Commanders & Active Skills</h1><p>Commanders have a permanent passive and a manually activated battlefield ability. Complete their service requirement and pay the requisition cost to unlock them.</p></div><button class="button secondary" data-action="menu">← Main menu</button></div><div class="card-grid">' +
    ADV_COMMANDERS.map((c) => {
      const owned = meta.commandersUnlocked.includes(c.id),
        active = advSelectedCommander === c.id,
        skill = ULT.commanderActive[c.id],
        portrait = ADV_COSMETICS.find((x) => x.id === advCosmetics.equipped?.commander);
      return (
        '<article class="content-card"><div class="card-top"><span class="tower-badge" style="color:' +
        (portrait?.value || 'var(--cyan)') +
        '">' +
        c.icon +
        '</span><span class="pill ' +
        (owned ? '' : 'locked') +
        '">' +
        (active ? 'Active' : owned ? 'Unlocked' : 'Locked') +
        '</span></div><h3>' +
        c.name +
        '</h3><p>' +
        c.title +
        '. ' +
        c.description +
        '</p><div class="stat-row"><span>Passive</span><b>' +
        c.passive +
        '</b></div><div class="stat-row"><span>Active skill</span><b>' +
        skill.name +
        '</b></div><p>' +
        skill.desc +
        '</p><div class="stat-row"><span>Unlock requirement</span><b>' +
        ULT.getCommanderRequirement(c) +
        '</b></div><button class="button ' +
        (owned ? 'primary' : 'secondary') +
        ' full" data-action="' +
        (owned ? 'ultimate-select-commander' : 'ultimate-unlock-commander') +
        '" data-id="' +
        c.id +
        '" ' +
        (!owned && !ULT.canUnlockCommander(c) ? 'disabled' : '') +
        '>' +
        (active
          ? 'Selected'
          : owned
            ? 'Select commander'
            : 'Unlock · ' +
              ({ tactical: 250, scientist: 400, guardian: 500, industrial: 550, arcane: 700 }[
                c.id
              ] || 0) +
              ' credits') +
        '</button></article>'
      );
    }).join('') +
    '</div></main>';
};
ULT.renderStatistics = function () {
  screen = 'ultimate-statistics';
  const s = meta.stats,
    entries = [
      ['Enemies defeated', s.kills || 0],
      ['Bosses defeated', s.bosses || 0],
      ['Airborne enemies', s.airKills || 0],
      ['Elite enemies', s.eliteKills || 0],
      ['Towers built', s.towersBuilt || 0],
      ['Towers sold', s.towersSold || 0],
      ['Tower prestiges', s.towerPrestiges || 0],
      ['Credits earned', s.creditsEarned || 0],
      ['Credits spent', s.creditsSpent || 0],
      ['Damage dealt', Math.round(s.damage || 0)],
      ['Waves cleared', s.waves || 0],
      ['Missions won', s.missions || 0],
      ['Missions failed', s.missionsFailed || 0],
      [
        'Time played',
        Math.floor((s.timePlayed || 0) / 60) + 'm ' + Math.floor((s.timePlayed || 0) % 60) + 's',
      ],
      ['Abilities used', s.abilitiesUsed || 0],
      ['Events triggered', s.events || 0],
      ['Highest endless wave', meta.bestEndless || 0],
      ['Research data', meta.research || 0],
    ];
  const use = Object.entries(s.towerUses || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const damage = Object.entries(s.damageByType || {}).sort((a, b) => b[1] - a[1]);
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">COMMANDER RECORD</div><h1>Career Statistics</h1><p>Persistent performance metrics tracked in this browser profile.</p></div><button class="button secondary" data-action="menu">← Main menu</button></div><div class="card-grid">' +
    entries
      .map(
        (x) =>
          '<article class="content-card"><div class="eyebrow">Career metric</div><h3 class="stat-large">' +
          x[1] +
          '</h3><p>' +
          x[0] +
          '</p></article>'
      )
      .join('') +
    '</div><div class="adv-grid-2" style="margin-top:16px"><section class="content-card"><h2>Most used towers</h2>' +
    (use
      .map(
        (x) =>
          '<div class="career-bar"><span>' +
          getTower(x[0])?.name +
          '</span><div class="progress-track"><div class="progress-fill" style="width:' +
          (x[1] / Math.max(1, use[0][1])) * 100 +
          '%"></div></div><b>' +
          x[1] +
          '</b></div>'
      )
      .join('') || '<p>No tower data yet.</p>') +
    '</section><section class="content-card"><h2>Damage by category</h2>' +
    (damage
      .map(
        (x) =>
          '<div class="stat-row"><span>' +
          x[0] +
          '</span><b>' +
          Math.round(x[1]).toLocaleString() +
          '</b></div>'
      )
      .join('') || '<p>No combat data yet.</p>') +
    '<div class="stat-row"><span>Most used platform</span><b>' +
    (getTower(s.mostUsedTower)?.name || 'Not recorded') +
    '</b></div><div class="stat-row"><span>Favorite category</span><b>' +
    (s.favoriteTowerCategory || 'Not recorded') +
    '</b></div><div class="stat-row"><span>Most invested platform</span><b>' +
    (getTower(s.mostPowerfulTower)?.name || 'Not recorded') +
    '</b></div></section></div></main>';
};
ULT.editorPathValid = function (path) {
  if (!Array.isArray(path) || path.length < 2) return false;
  if (path[0][0] !== 0 || path[path.length - 1][0] !== 900) return false;
  let length = 0;
  for (let i = 1; i < path.length; i++) {
    if (!Array.isArray(path[i]) || path[i].length !== 2) return false;
    const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    if (d < 25) return false;
    length += d;
  }
  return length >= 500;
};
ULT.editorFreeCells = function () {
  const free = [];
  for (let y = 0; y < 500; y += 50)
    for (let x = 0; x < 900; x += 50) {
      const key = x / 50 + ',' + y / 50;
      if (ULT.editor.blocked.includes(key)) continue;
      const cell = ULT.editor.terrain.find((t) => t.x === x && t.y === y);
      if (cell?.type === 'blocked') continue;
      const near = ULT.editor.paths.some((p) =>
        p.some(
          (point, i) =>
            i < p.length - 1 &&
            pointSegmentDistance(x + 25, y + 25, point[0], point[1], p[i + 1][0], p[i + 1][1]) < 52
        )
      );
      if (!near) free.push(key);
    }
  return free;
};
// Work out the full length of every path in the map editor.
function getTotalPathLength(paths) {
  let totalLength = 0;

  for (let pathIndex = 0; pathIndex < paths.length; pathIndex++) {
    const path = paths[pathIndex];

    for (let pointIndex = 1; pointIndex < path.length; pointIndex++) {
      const previousPoint = path[pointIndex - 1];
      const currentPoint = path[pointIndex];

      totalLength += Math.hypot(
        currentPoint[0] - previousPoint[0],
        currentPoint[1] - previousPoint[1]
      );
    }
  }

  return totalLength;
}

ULT.drawEditor = function () {
  const cv = document.getElementById('ultimate-editor-canvas');
  if (!cv) return;
  const c = cv.getContext('2d');
  c.fillStyle = '#10293e';
  c.fillRect(0, 0, 900, 500);
  c.strokeStyle = 'rgba(170,205,228,.18)';
  for (let x = 0; x <= 900; x += 50) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, 500);
    c.stroke();
  }
  for (let y = 0; y <= 500; y += 50) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(900, y);
    c.stroke();
  }
  ULT.editor.terrain.forEach((cell) => {
    c.fillStyle =
      {
        lava: 'rgba(243,107,66,.65)',
        ice: 'rgba(131,223,255,.55)',
        water: 'rgba(40,126,189,.6)',
        electric: 'rgba(213,180,255,.6)',
        wind: 'rgba(214,232,237,.45)',
        energy: 'rgba(255,209,107,.55)',
        blocked: 'rgba(35,51,69,.9)',
      }[cell.type] || 'transparent';
    c.fillRect(cell.x, cell.y, 50, 50);
  });
  ULT.editor.blocked.forEach((key) => {
    const [x, y] = key.split(',').map(Number);
    c.fillStyle = 'rgba(255,102,126,.35)';
    c.fillRect(x * 50, y * 50, 50, 50);
  });
  ULT.editor.paths.forEach((p, i) => {
    c.beginPath();
    p.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.lineWidth = 30;
    c.strokeStyle = i === ULT.editor.activePath ? '#718c66' : '#4f788d';
    c.stroke();
    c.lineWidth = 2;
    c.setLineDash([7, 8]);
    c.strokeStyle = '#f7ddb0';
    c.stroke();
    c.setLineDash([]);
    p.forEach((q, j) => {
      c.fillStyle = j === 0 ? '#ffd16b' : j === p.length - 1 ? '#ff7188' : '#54dbe7';
      c.beginPath();
      c.arc(q[0], q[1], j === 0 || j === p.length - 1 ? 10 : 6, 0, Math.PI * 2);
      c.fill();
    });
  });
  c.fillStyle = '#eaf7ff';
  c.font = 'bold 12px system-ui';
  c.fillText('ENTRANCE', 12, 20);
  c.fillText('OBJECTIVE', 800, 20);
  const free = ULT.editorFreeCells();
  const length = getTotalPathLength(ULT.editor.paths);
  const difficulty = Math.max(
    1,
    Math.min(10, Math.round(length / 400 + Math.max(0, 16 - free.length / 8)))
  );
  const preview = document.getElementById('ultimate-map-preview');
  if (preview)
    preview.textContent =
      'Route length ' +
      Math.round(length) +
      ' px · ' +
      free.length +
      ' buildable grid cells · Estimated difficulty ' +
      difficulty +
      '/10';
};
ULT.renderEditor = function () {
  screen = 'ultimate-editor';
  const maps = MAPS.filter((m) => m.custom);
  const tools = ['path', 'lava', 'ice', 'water', 'electric', 'wind', 'energy', 'blocked', 'erase'];
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">BATTLEFIELD WORKSHOP</div><h1>Multi-Path Map Editor</h1><p>Build several connected enemy routes, paint terrain hazards, and define where towers may be built. Save, load, test, and delete your own maps.</p></div><button class="button secondary" data-action="menu">← Main menu</button></div><section class="content-card"><div class="setting-row"><div><b>Map name</b><small>Shown in map selection.</small></div><input id="ultimate-map-name" class="adv-input" maxlength="36" value="' +
    ULT.editor.name +
    '"></div><div class="setting-row"><div><b>Description</b><small>Mission briefing.</small></div><input id="ultimate-map-desc" class="adv-input" maxlength="110" value="' +
    ULT.editor.description +
    '"></div><div class="editor-toolbar">' +
    tools
      .map(
        (t) =>
          '<button class="button ' +
          (ULT.editor.tool === t ? 'primary' : 'secondary') +
          ' small" data-action="ultimate-editor-tool" data-tool="' +
          t +
          '">' +
          t[0].toUpperCase() +
          t.slice(1) +
          '</button>'
      )
      .join('') +
    '<button class="button secondary small" data-action="ultimate-editor-add-path">＋ Add path</button></div><div class="setting-row"><div><b>Active route</b><small>Click a route to edit it.</small></div><select id="ultimate-active-path" class="adv-select">' +
    ULT.editor.paths
      .map(
        (p, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === ULT.editor.activePath ? 'selected' : '') +
          '>Path ' +
          (i + 1) +
          '</option>'
      )
      .join('') +
    '</select></div><div class="setting-row"><div><b>Starting point Y</b></div><input id="ultimate-start-y" type="range" min="25" max="475" step="25" value="' +
    ULT.editor.paths[ULT.editor.activePath][0][1] +
    '"></div><div class="setting-row"><div><b>Objective Y</b></div><input id="ultimate-end-y" type="range" min="25" max="475" step="25" value="' +
    ULT.editor.paths[ULT.editor.activePath].at(-1)[1] +
    '"></div><canvas id="ultimate-editor-canvas" class="editor-canvas" width="900" height="500"></canvas><p id="ultimate-map-preview" class="editor-help"></p><div class="adv-card-actions"><button class="button secondary" data-action="ultimate-editor-undo">Undo point</button><button class="button secondary" data-action="ultimate-editor-reset">Reset all</button><button class="button primary" data-action="ultimate-editor-save">Save map</button><button class="button secondary" data-action="ultimate-editor-test">Test map</button></div></section><div class="section-heading"><div><h2>Saved custom maps</h2><p>Maps are stored locally in this browser.</p></div></div><div class="card-grid">' +
    (maps
      .map(
        (m) =>
          '<article class="content-card"><h3>' +
          m.name +
          '</h3><p>' +
          m.description +
          '</p><div class="stat-row"><span>Paths</span><b>' +
          (m.paths?.length || 1) +
          '</b></div><div class="stat-row"><span>Terrain tiles</span><b>' +
          (m.terrain?.length || 0) +
          '</b></div><div class="adv-card-actions"><button class="button secondary small" data-action="ultimate-editor-load" data-id="' +
          m.id +
          '">Load / Edit</button><button class="button primary small" data-action="ultimate-editor-play" data-id="' +
          m.id +
          '">Play</button><button class="button danger small" data-action="ultimate-editor-delete" data-id="' +
          m.id +
          '">Delete</button></div></article>'
      )
      .join('') || '<div class="empty-state">No custom maps saved yet.</div>') +
    '</div></main>';
  ULT.drawEditor();
  const cv = document.getElementById('ultimate-editor-canvas');
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect(),
      x = Math.max(
        0,
        Math.min(900, Math.round((((e.clientX - r.left) / r.width) * 900) / 25) * 25)
      ),
      y = Math.max(
        0,
        Math.min(500, Math.round((((e.clientY - r.top) / r.height) * 500) / 25) * 25)
      ),
      key = Math.floor(x / 50) + ',' + Math.floor(y / 50),
      tool = ULT.editor.tool;
    if (tool === 'path') {
      const p = ULT.editor.paths[ULT.editor.activePath];
      if (x > 0 && x < 900 && y > 0 && y < 500) p.splice(p.length - 1, 0, [x, y]);
    } else if (tool === 'blocked') {
      ULT.editor.blocked.includes(key)
        ? (ULT.editor.blocked = ULT.editor.blocked.filter((k) => k !== key))
        : ULT.editor.blocked.push(key);
    } else if (tool === 'erase') {
      ULT.editor.terrain = ULT.editor.terrain.filter(
        (t) => !(t.x === Math.floor(x / 50) * 50 && t.y === Math.floor(y / 50) * 50)
      );
      ULT.editor.blocked = ULT.editor.blocked.filter((k) => k !== key);
    } else {
      const cell = { x: Math.floor(x / 50) * 50, y: Math.floor(y / 50) * 50, type: tool },
        index = ULT.editor.terrain.findIndex((t) => t.x === cell.x && t.y === cell.y);
      if (index >= 0) ULT.editor.terrain[index] = cell;
      else ULT.editor.terrain.push(cell);
    }
    ULT.drawEditor();
  });
  document.getElementById('ultimate-active-path').addEventListener('change', (e) => {
    ULT.editor.activePath = Number(e.target.value);
    ULT.renderEditor();
  });
  document.getElementById('ultimate-start-y').addEventListener('input', (e) => {
    ULT.editor.paths[ULT.editor.activePath][0][1] = Number(e.target.value);
    ULT.drawEditor();
  });
  document.getElementById('ultimate-end-y').addEventListener('input', (e) => {
    ULT.editor.paths[ULT.editor.activePath].at(-1)[1] = Number(e.target.value);
    ULT.drawEditor();
  });
};
ULT.saveMap = function (test) {
  ULT.editor.name = document.getElementById('ultimate-map-name')?.value.trim() || 'Custom Frontier';
  ULT.editor.description =
    document.getElementById('ultimate-map-desc')?.value.trim() ||
    'A custom multi-route battlefield.';
  if (!ULT.editor.paths.every(ULT.editorPathValid)) {
    toast(
      'Every route must connect the entrance to the objective and be at least 500 pixels long.',
      'bad'
    );
    return;
  }
  const buildAllowed = ULT.editorFreeCells();
  if (buildAllowed.length < 10) {
    toast('This map needs at least ten valid building cells.', 'bad');
    return;
  }
  const map = {
    id: 'custom_' + Date.now(),
    name: ULT.editor.name,
    description: ULT.editor.description,
    biome: 'Custom',
    art: 'neon',
    color: '#4b9664',
    path: ULT.editor.paths[0],
    paths: ULT.editor.paths.map((p) => p.map((q) => [...q])),
    terrain: ULT.editor.terrain.map((x) => ({ ...x })),
    buildBlocked: [...ULT.editor.blocked],
    buildAllowed,
    custom: true,
  };
  const difficulty = Math.max(
    1,
    Math.min(
      10,
      Math.round(
        getTotalPathLength(map.paths) /
          400 +
          Math.max(0, 16 - buildAllowed.length / 8)
      )
    )
  );
  map.difficulty = difficulty;
  if (test) {
    MAPS.push(map);
    selectedMapId = map.id;
    selectedMode = 'campaign';
    ULT.selectedMission = null;
    startGame('campaign', map.id);
    return;
  }
  MAPS.push(map);
  const saved = MAPS.filter((m) => m.custom);
  localStorage.setItem('tdu-custom-maps-v1', JSON.stringify(saved));
  meta.stats.mapsCreated = (meta.stats.mapsCreated || 0) + 1;
  ultSave();
  unlockAchievement('custom_map');
  toast(
    'Map saved with ' + map.paths.length + ' routes and ' + buildAllowed.length + ' build cells.',
    'good'
  );
  ULT.renderEditor();
};
ULT.handleAction = function (action, button) {
  const id = button.dataset.id,
    kind = button.dataset.kind;
  if (action === 'ultimate-campaign') {
    ULT.renderCampaign();
    return true;
  }
  if (action === 'ultimate-select-mission') {
    const m = ULT.missions.find((x) => x.id === id);
    if (!m || (!ULT.missionUnlocked(m) && !meta.campaignCleared.includes(id))) return true;
    ULT.selectedMission = m;
    ULT.selectedChallenge = null;
    selectedMode = 'campaign';
    selectedMapId = m.mapId;
    advDeploymentScreen();
    return true;
  }
  if (action === 'ultimate-challenges') {
    ULT.renderChallenges();
    return true;
  }
  if (action === 'ultimate-select-challenge') {
    ULT.selectedChallenge = id;
    ULT.selectedMission = null;
    selectedMode = 'challenge';
    selectedMapId = 'meadow';
    advDeploymentScreen();
    return true;
  }
  if (action === 'ultimate-leaderboard') {
    ULT.renderLeaderboards();
    return true;
  }
  if (action === 'ultimate-exchange-screen') {
    ULT.renderExchange();
    return true;
  }
  if (action === 'ultimate-statistics') {
    ULT.renderStatistics();
    return true;
  }
  if (action === 'ultimate-commanders') {
    ULT.renderCommanders();
    return true;
  }
  if (action === 'ultimate-editor') {
    ULT.renderEditor();
    return true;
  }
  if (action === 'ultimate-secrets') {
    ULT.renderSecrets();
    return true;
  }
  if (action === 'ultimate-exchange') {
    ULT.resourceExchange(kind);
    return true;
  }
  if (action === 'ultimate-use-cell') {
    if (!game || meta.energyCells < 1) {
      toast('No energy cells available.', 'bad');
      return true;
    }
    meta.energyCells--;
    game.energy = Math.min(game.maxEnergy, game.energy + 35);
    meta.stats.abilitiesUsed++;
    ultSave();
    syncHud();
    toast('Energy cell used: +35 energy.', 'good');
    return true;
  }
  if (action === 'ultimate-unlock-commander') {
    ULT.unlockCommander(id);
    return true;
  }
  if (action === 'ultimate-select-commander') {
    ULT.unlockCommander(id);
    return true;
  }
  if (action === 'ultimate-commander-skill') {
    ULT.useCommanderSkill();
    ULT.renderCommanderSkill();
    return true;
  }
  if (action === 'ultimate-prestige') {
    const t = game?.towers.find((x) => x.uid === game.selectedTowerUid);
    if (t) ULT.prestige(t);
    return true;
  }
  if (action === 'ultimate-reposition') {
    if (game && game.waveActive) {
      toast('Reposition between waves only.', 'bad');
      return true;
    }
    const t = game?.towers.find((x) => x.uid === game.selectedTowerUid);
    if (t) {
      game.repositionUid = t.uid;
      toast('Click a valid battlefield position. Press Escape to cancel.');
    }
    return true;
  }
  if (action === 'ultimate-rotate') {
    const t = game?.towers.find((x) => x.uid === game.selectedTowerUid);
    if (t) {
      t.orientation = (t.orientation || 0) + Math.PI / 4;
      renderCommandPanel();
    }
    return true;
  }
  if (action === 'ultimate-setting') {
    const key = button.dataset.key;
    meta.settings[key] =
      button.dataset.value === 'true'
        ? true
        : button.dataset.value === 'false'
          ? false
          : meta.settings[key];
    ULT.applyCosmetics();
    ultSave();
    ULT.renderSettings();
    return true;
  }
  if (action === 'ultimate-audio') {
    const key = button.dataset.key;
    meta.settings[key] = Number(button.value);
    ultSave();
    ULT.updateAudio();
    return false;
  }
  if (action === 'ultimate-music-toggle') {
    meta.settings.musicEnabled = !meta.settings.musicEnabled;
    ULT.updateAudio();
    ULT.renderSettings();
    ultSave();
    return true;
  }
  if (action === 'ultimate-editor-tool') {
    ULT.editor.tool = button.dataset.tool;
    ULT.renderEditor();
    return true;
  }
  if (action === 'ultimate-editor-add-path') {
    const y = 70 + Math.random() * 360;
    ULT.editor.paths.push([
      [0, y],
      [900, y],
    ]);
    ULT.editor.activePath = ULT.editor.paths.length - 1;
    ULT.renderEditor();
    return true;
  }
  if (action === 'ultimate-editor-undo') {
    const p = ULT.editor.paths[ULT.editor.activePath];
    if (p.length > 2) p.splice(p.length - 2, 1);
    else if (ULT.editor.paths.length > 1) ULT.editor.paths.splice(ULT.editor.activePath, 1);
    ULT.editor.activePath = Math.max(
      0,
      Math.min(ULT.editor.activePath, ULT.editor.paths.length - 1)
    );
    ULT.renderEditor();
    return true;
  }
  if (action === 'ultimate-editor-reset') {
    ULT.editor = {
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
    };
    ULT.renderEditor();
    return true;
  }
  if (action === 'ultimate-editor-save') {
    ULT.saveMap(false);
    return true;
  }
  if (action === 'ultimate-editor-test') {
    ULT.saveMap(true);
    return true;
  }
  if (action === 'ultimate-editor-load') {
    const m = MAPS.find((x) => x.id === id);
    if (m) {
      ULT.editor = {
        name: m.name,
        description: m.description,
        paths: (m.paths || [m.path]).map((p) => p.map((q) => [...q])),
        activePath: 0,
        terrain: (m.terrain || []).map((x) => ({ ...x })),
        blocked: [...(m.buildBlocked || [])],
        tool: 'path',
      };
      ULT.renderEditor();
    }
    return true;
  }
  if (action === 'ultimate-editor-play') {
    selectedMapId = id;
    ULT.selectedMission = null;
    ULT.selectedChallenge = null;
    selectedMode = 'campaign';
    startGame('campaign', id);
    return true;
  }
  if (action === 'ultimate-editor-delete') {
    confirmModal(
      'Delete this custom map?',
      'The map will be removed from this browser profile.',
      () => {
        for (let i = MAPS.length - 1; i >= 0; i--) if (MAPS[i].id === id) MAPS.splice(i, 1);
        localStorage.setItem('tdu-custom-maps-v1', JSON.stringify(MAPS.filter((m) => m.custom)));
        ULT.renderEditor();
      }
    );
    return true;
  }
  if (action === 'ultimate-launch') {
    startGame(selectedMode, selectedMapId);
    return true;
  }
  return false;
};
ULT.renderSecrets = function () {
  screen = 'ultimate-secrets';
  const secretBoss = !!meta.secretBossUnlocked;
  app.innerHTML =
    headerMarkup(true) +
    '<main class="page-wrap"><div class="page-header"><div><div class="eyebrow">CLASSIFIED INTELLIGENCE</div><h1>Hidden Archive</h1><p>Tap the game insignia seven times to decrypt the Eclipse Archive. Hidden bosses and towers are permanently added to this local profile.</p></div><button class="button secondary" data-action="menu">← Main menu</button></div><div class="card-grid"><article class="content-card"><span class="tower-badge">◈</span><h3>Eclipse Archive</h3><p>' +
    (secretBoss
      ? 'Archive decrypted. Three hidden towers and the Eclipse Sovereign are unlocked.'
      : 'Signal detected, encryption intact. Find the hidden command sequence.') +
    '</p><div class="stat-row"><span>Discovery</span><b>' +
    (secretBoss ? 'Complete' : 'Unknown') +
    '</b></div>' +
    (secretBoss
      ? '<button class="button primary full" data-action="ultimate-summon-secret">Summon Eclipse Sovereign in your next operation</button>'
      : '') +
    '</article>' +
    ULT.extraTowers
      .map(
        (t) =>
          '<article class="content-card"><span class="tower-badge">' +
          (meta.unlocked.includes(t.id) ? t.icon : '?') +
          '</span><h3>' +
          (meta.unlocked.includes(t.id) ? t.name : 'Unknown platform') +
          '</h3><p>' +
          (meta.unlocked.includes(t.id) ? t.description : 'This entry is encrypted.') +
          '</p></article>'
      )
      .join('') +
    '</div><div class="section-heading"><div><h2>Classified boss records</h2><p>Three encounters are kept outside the normal wave schedule.</p></div></div><div class="card-grid">' +
    ['mirror_king', 'hive_mother', 'eclipse']
      .map((id) => {
        const e = ENEMIES[id];
        return (
          '<article class="content-card"><h3>' +
          (secretBoss ? e.name : 'Unknown boss') +
          '</h3><p>' +
          (secretBoss ? e.description : 'Encrypted encounter file.') +
          '</p><span class="pill">' +
          (secretBoss ? 'Unlocked' : 'Hidden') +
          '</span></article>'
        );
      })
      .join('') +
    '</div></main>';
};
ULT.renderSettings = function () {
  ULT.base.renderSettings();
  const main = document.querySelector('.page-wrap');
  if (!main) return;
  const settings = meta.settings;
  const section = document.createElement('section');
  section.className = 'content-card';
  section.style.marginTop = '16px';
  const toggles = [
    [
      'autoWave',
      'Auto-start waves',
      'Automatically begin the next wave after a short preparation period.',
    ],
    ['weatherEffects', 'Weather effects', 'Show weather particles and visual overlays.'],
    ['highContrast', 'High contrast', 'Increase panel and text contrast.'],
    [
      'colorblind',
      'Colorblind-friendly indicators',
      'Use additional labels and patterns on status indicators.',
    ],
    ['largeText', 'Larger interface text', 'Increase interface text sizing.'],
    ['placementAssist', 'Placement assistance', 'Show extra placement guidance while building.'],
    ['particles', 'Particle effects', 'Display projectile and impact particles.'],
    ['shake', 'Screen shake', 'Enable subtle camera feedback for heavy attacks.'],
  ];
  section.innerHTML =
    '<div class="eyebrow">Graphics & accessibility</div><div class="setting-list">' +
    toggles
      .map(
        ([k, n, d]) =>
          '<div class="setting-row"><div><strong>' +
          n +
          '</strong><small>' +
          d +
          '</small></div><button class="toggle ' +
          (settings[k] ? 'on' : '') +
          '" data-action="ultimate-setting" data-key="' +
          k +
          '" data-value="' +
          !settings[k] +
          '" aria-pressed="' +
          !!settings[k] +
          '"></button></div>'
      )
      .join('') +
    '</div><div class="eyebrow" style="margin-top:18px">Audio mixer</div>' +
    [
      ['masterVolume', 'Master volume'],
      ['musicVolume', 'Background music'],
      ['sfxVolume', 'Sound effects'],
    ]
      .map(
        ([k, n]) =>
          '<div class="setting-row"><div><strong>' +
          n +
          '</strong><small>' +
          Math.round((settings[k] || 0) * 100) +
          '%</small></div><input type="range" min="0" max="1" step=".01" value="' +
          (settings[k] || 0) +
          '" data-action="ultimate-audio" data-key="' +
          k +
          '"></div>'
      )
      .join('') +
    '<div class="setting-row"><div><strong>Procedural background music</strong><small>Music begins after your next click or key press.</small></div><button class="button secondary small" data-action="ultimate-music-toggle">' +
    (settings.musicEnabled ? 'Music on' : 'Music off') +
    '</button></div><div class="setting-row"><div><strong>Auto-save indicator</strong><small>Progress saves automatically after mission milestones.</small></div><span class="pill">Local storage</span></div>';
  main.appendChild(section);
  ULT.applyCosmetics();
};
ULT.updateAudio = function () {
  const s = meta.settings;
  if (!s.musicEnabled || !s.sound || s.musicVolume <= 0 || s.masterVolume <= 0) {
    if (ULT.music) {
      try {
        ULT.music.gain.gain.setTargetAtTime(0, audioContext.currentTime, 0.15);
      } catch (e) {}
    }
    return;
  }
  if (!audioContext) return;
  if (!ULT.music) {
    const master = audioContext.createGain();
    master.gain.value = s.masterVolume * s.musicVolume * 0.12;
    master.connect(audioContext.destination);
    const oscs = [110, 164.81, 220].map((freq, i) => {
      const o = audioContext.createOscillator(),
        g = audioContext.createGain();
      o.type = i === 2 ? 'sine' : 'triangle';
      o.frequency.value = freq;
      g.gain.value = [0.32, 0.2, 0.1][i];
      o.connect(g);
      g.connect(master);
      o.start();
      return o;
    });
    ULT.music = { gain: master, oscs };
    let tick = 0;
    ULT.musicTimer = setInterval(() => {
      if (!ULT.music || !audioContext) return;
      const seq = [110, 123.47, 146.83, 164.81, 146.83, 123.47];
      const root = seq[tick++ % seq.length];
      ULT.music.oscs[0].frequency.setTargetAtTime(root, audioContext.currentTime, 0.25);
      ULT.music.oscs[1].frequency.setTargetAtTime(root * 1.5, audioContext.currentTime, 0.3);
      ULT.music.oscs[2].frequency.setTargetAtTime(root * 2, audioContext.currentTime, 0.35);
    }, 1700);
  } else {
    ULT.music.gain.gain.setTargetAtTime(
      s.masterVolume * s.musicVolume * 0.12,
      audioContext.currentTime,
      0.15
    );
  }
};
const ULT_PREV_TONE = playTone;
playTone = function (freq = 440, duration = 0.08, wave = 'sine', volume = 0.035) {
  const s = meta.settings;
  if (!s.sound) return;
  return ULT_PREV_TONE(
    freq,
    duration,
    wave,
    volume * (s.masterVolume ?? 0.65) * (s.sfxVolume ?? 0.7)
  );
};
document.addEventListener(
  'pointerdown',
  () => {
    if (!audioContext) {
      try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return;
      }
    }
    if (audioContext.state === 'suspended') audioContext.resume();
    ULT.updateAudio();
  },
  { once: true }
);
ULT.renderCommandPanel = function () {
  ULT.base.renderCommandPanel();
  const body = document.getElementById('command-body');
  if (!body || !game) return;
  const t = game.towers.find((x) => x.uid === game.selectedTowerUid);
  if (!t) {
    const enemy = game.enemies.find((x) => x.uid === game.selectedEnemyUid);
    if (enemy) {
      const res = enemy.resistances || ENEMIES[enemy.type]?.resistances || {},
        rows = Object.entries(res)
          .map(
            ([k, v]) =>
              '<div class="stat-row"><span>' +
              k +
              ' resistance</span><b>' +
              (v >= 0 ? '-' : ' +') +
              Math.round(Math.abs(v) * 100) +
              '%</b></div>'
          )
          .join('');
      body.insertAdjacentHTML(
        'beforeend',
        '<section class="ultimate-tower-tools"><div class="command-section-title">Damage resistance profile</div>' +
          (rows || '<p class="editor-help">No special damage resistances recorded.</p>') +
          (enemy.boss
            ? '<div class="stat-row"><span>Boss phase</span><b>' +
              (enemy.phase || 1) +
              ' / 3</b></div>'
            : '') +
          '</section>'
      );
    }
    return;
  }
  const branches = ULT.branchMap[t.type];
  body.querySelectorAll('.upgrade-choice').forEach((el) => {
    const button = el.querySelector('[data-branch]');
    if (!button) return;
    const branch = button.dataset.branch,
      level = t.upgrades[branch] || 0,
      def = branches?.[branch];
    const title = el.querySelector('b'),
      desc = el.querySelector('small');
    if (title && def) title.textContent = def.name + ' · ' + level + '/3';
    if (desc && def) desc.textContent = def.levels[level]?.desc || 'Branch fully researched.';
  });
  const st = getTowerStats(t),
    p = meta.towerPrestige[t.type] || 0;
  const area = document.createElement('div');
  area.className = 'ultimate-tower-tools';
  area.innerHTML =
    '<div class="stat-row"><span>Critical chance</span><b>' +
    Math.round(st.critChance * 100) +
    '%</b></div><div class="stat-row"><span>Critical damage</span><b>' +
    Math.round(st.critDamage * 100) +
    '%</b></div><div class="stat-row"><span>Armor penetration</span><b>' +
    st.armorPen +
    '</b></div><div class="stat-row"><span>Prestige</span><b>' +
    p +
    '</b></div><div class="adv-card-actions"><button class="button secondary small" data-action="ultimate-reposition" ' +
    (game.waveActive ? 'disabled' : '') +
    '>Reposition · 25%</button><button class="button secondary small" data-action="ultimate-rotate">Rotate 45°</button><button class="button danger small" data-action="ultimate-prestige">Prestige</button></div><p class="editor-help">Prestige requires level 7 and six branch upgrades. It resets this tower, but permanently improves future copies.</p>';
  body.appendChild(area);
};
const ULT_BASE_RENDER_GAME = renderGame;
ULT.renderGame = function () {
  ULT_BASE_RENDER_GAME();
  const top = document.querySelector('.battle-topline');
  if (top && !document.getElementById('ultimate-boss-hud'))
    top.insertAdjacentHTML(
      'afterend',
      '<div id="ultimate-boss-hud" class="ultimate-boss-hud" hidden><div class="boss-head"><b class="boss-name">Boss</b><span class="boss-health-label"></span></div><div class="boss-health-track"><div class="boss-health-fill"></div></div></div>'
    );
  if (ULT.selectedMission) {
    const title = document.getElementById('battle-title');
    if (title) title.textContent = ULT.selectedMission.name;
  }
  ULT.renderCommanderSkill();
  ULT.updateBossHud();
  const battle = document.querySelector('.battle-topline');
  if (battle && !document.getElementById('ultimate-commander-tag'))
    battle.insertAdjacentHTML(
      'beforeend',
      '<span id="ultimate-commander-tag">' +
        (ADV_COMMANDERS.find((x) => x.id === advSelectedCommander)?.name || 'Engineer') +
        ' commander</span>'
    );
};
ULT.renderOverlay = function () {
  ULT.base.renderOverlay();
  if (!game) return;
  const card = document.querySelector('.overlay-card');
  if (!card) return;
  if (game.status === 'won') {
    const victorySkin = ADV_COSMETICS.find((c) => c.id === advCosmetics.equipped?.victory);
    if (victorySkin) {
      card.style.borderColor = victorySkin.value;
      card.style.boxShadow =
        '0 0 32px ' + victorySkin.value + '55, ' + getComputedStyle(card).boxShadow;
    }
    const star =
      game.missionStars ||
      (game.lives >= game.maxLives ? 3 : game.lives >= game.maxLives * 0.5 ? 2 : 1);
    const results = game.optionalResults || [];
    const section = document.createElement('section');
    section.className = 'ultimate-result-details';
    section.innerHTML =
      '<div class="star-rating">' +
      Array.from(
        { length: 3 },
        (_, i) => '<span class="' + (i < star ? 'earned' : '') + '">★</span>'
      ).join('') +
      '</div><div class="stat-row"><span>Bosses defeated</span><b>' +
      game.runBosses +
      '</b></div><div class="stat-row"><span>Towers built</span><b>' +
      game.towers.length +
      '</b></div><div class="stat-row"><span>Damage dealt</span><b>' +
      Math.round(game.runDamage).toLocaleString() +
      '</b></div><div class="stat-row"><span>Leaks</span><b>' +
      game.runLeaked +
      '</b></div><div class="stat-row"><span>Mission bonus</span><b>' +
      (game.runMissionBonus || 0) +
      ' credits</b></div>' +
      (results.length
        ? '<div class="command-section-title">Optional objectives</div>' +
          results
            .map(
              (o) =>
                '<div class="stat-row"><span>' +
                (o.complete ? '✓ ' : '○ ') +
                o.name +
                '</span><b>' +
                (o.complete ? '+' + o.reward : 'Not complete') +
                '</b></div>'
            )
            .join('')
        : '');
    card.appendChild(section);
    const actions = card.querySelector('.modal-actions');
    if (actions && !actions.querySelector('[data-action="ultimate-statistics"]'))
      actions.insertAdjacentHTML(
        'beforeend',
        '<button class="button secondary" data-action="ultimate-statistics">Career stats</button>'
      );
  } else if (game.status === 'lost') {
    const feedback = document.createElement('p');
    feedback.className = 'editor-help';
    feedback.textContent =
      game.runLeaked > 4
        ? 'Strategic review: add crowd control and longer-range coverage to reduce leaks.'
        : game.runDamage < 500
          ? 'Strategic review: improve early damage output and use your match credits before high-pressure waves.'
          : 'Strategic review: inspect enemy armor and resistances, then diversify your damage types.';
    card.appendChild(feedback);
  }
};
ULT.renderMenu = function () {
  ULT.base.renderMenu();
  const grid = document.querySelector('.menu-shortcuts');
  if (!grid || grid.dataset.ultimate === '1') return;
  grid.dataset.ultimate = '1';
  grid.insertAdjacentHTML(
    'beforeend',
    '<button class="shortcut" data-action="ultimate-campaign"><b>⌂ Campaign Missions</b><span>24 sequential operations across four regions.</span></button>' +
      '<button class="shortcut" data-action="ultimate-challenges"><b>✦ Challenge Operations</b><span>Ten handcrafted special rule sets.</span></button>' +
      '<button class="shortcut" data-action="ultimate-commanders"><b>♜ Command Staff</b><span>Unlock commanders and their active skills.</span></button>' +
      '<button class="shortcut" data-action="ultimate-leaderboard"><b>∞ Endless Records</b><span>Compare your ten best local runs.</span></button>' +
      '<button class="shortcut" data-action="ultimate-exchange-screen"><b>⇄ Resource Exchange</b><span>Trade credits, research, and materials.</span></button>' +
      '<button class="shortcut" data-action="ultimate-statistics"><b>▥ Career Statistics</b><span>Detailed combat and progression metrics.</span></button>' +
      '<button class="shortcut" data-action="ultimate-editor"><b>▦ Multi-Path Editor</b><span>Paint terrain, building zones, and enemy routes.</span></button>' +
      '<button class="shortcut" data-action="ultimate-secrets"><b>◈ Hidden Archive</b><span>Discover secret platforms and a hidden boss.</span></button>'
  );
};
renderSettings = ULT.renderSettings;
renderCommandPanel = ULT.renderCommandPanel;
renderGame = ULT.renderGame;
renderOverlay = ULT.renderOverlay;
renderMenu = ULT.renderMenu;
ULT.updateGameUi = function () {
  if (screen !== 'game' || !game) return;
  ULT.updateBossHud();
  ULT.renderCommanderSkill();
  const skill = ULT.getActiveCommanderSkill();
  const btn = document.getElementById('ultimate-commander-skill');
  if (btn && skill) {
    const remain = Math.ceil(game.commanderCooldown || 0);
    btn.textContent = skill.name + (remain ? ' · ' + remain + 's' : ' · READY');
    btn.disabled = remain > 0 || game.challenge?.noAbilities;
  }
};
const ULT_PREV_ACTION = ULT.handleAction;
ULT.handleAction = function (action, button) {
  if (action === 'ultimate-music-toggle') {
    meta.settings.musicEnabled = !meta.settings.musicEnabled;
    ULT.updateAudio();
    ultSave();
    ULT.renderSettings();
    return true;
  }
  if (action === 'ultimate-summon-secret') {
    if (!meta.secretBossUnlocked) {
      toast('Decrypt the archive first.', 'bad');
      return true;
    }
    ULT.secretBossNext = true;
    toast('Eclipse Sovereign queued for your next deployment.', 'good');
    ULT.renderSecrets();
    return true;
  }
  if (action === 'ultimate-use-cell') {
    if (!game || meta.energyCells < 1) {
      toast('No energy cells available.', 'bad');
      return true;
    }
    meta.energyCells--;
    game.energy = Math.min(game.maxEnergy, game.energy + 35);
    meta.stats.abilitiesUsed++;
    ultSave();
    syncHud();
    toast('Energy cell used: +35 energy.', 'good');
    return true;
  }
  return ULT_PREV_ACTION(action, button);
};
const ULT_PREV_GAME_UPDATE = updateGame;
updateGame = function (dt) {
  ULT_PREV_GAME_UPDATE(dt);
  ULT.updateGameUi();
};
const ULT_PREV_START = startGame;
startGame = function (mode = selectedMode, mapId = selectedMapId) {
  if (mode === 'campaign' && ULT.selectedMission) mapId = ULT.selectedMission.mapId;
  if (mode !== 'campaign') ULT.selectedMission = null;
  if (mode === 'challenge' && !ULT.selectedChallenge) ULT.selectedChallenge = ULT.challenges[0].id;
  if (!meta.commandersUnlocked.includes(advSelectedCommander)) advSelectedCommander = 'engineer';
  ULT_PREV_START(mode, mapId);
  if (game) {
    game.commander = advSelectedCommander;
    game.campaignMission = mode === 'campaign' ? ULT.selectedMission : null;
    game.challenge = mode === 'challenge' ? ULT.challengeById(ULT.selectedChallenge) : null;
  }
};
app.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const a = b.dataset.action;
    if (a === 'adv-commanders') {
      e.preventDefault();
      e.stopImmediatePropagation();
      ULT.renderCommanders();
      return;
    }
    if (a === 'adv-editor') {
      e.preventDefault();
      e.stopImmediatePropagation();
      ULT.renderEditor();
      return;
    }
    if (a === 'continue') {
      e.preventDefault();
      e.stopImmediatePropagation();
      const m = ULT.missions.find(
        (x) => ULT.missionUnlocked(x) && !meta.campaignCleared.includes(x.id)
      );
      if (m) {
        ULT.selectedMission = m;
        selectedMode = 'campaign';
        selectedMapId = m.mapId;
        startGame('campaign', m.mapId);
      } else ULT.renderCampaign();
      return;
    }
    if (a === 'adv-launch') {
      e.preventDefault();
      e.stopImmediatePropagation();
      startGame(selectedMode, selectedMapId);
      return;
    }
    if (a.startsWith('ultimate-') && ULT.handleAction(a, b)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true
);
document.addEventListener('keydown', (e) => {
  if (screen === 'game' && game && e.key === 'Escape' && game.repositionUid) {
    game.repositionUid = null;
    toast('Tower repositioning cancelled.');
  }
});
document.addEventListener('change', (e) => {
  if (e.target.matches('[data-action="ultimate-audio"]')) {
    const k = e.target.dataset.key;
    meta.settings[k] = Number(e.target.value);
    ULT.updateAudio();
    ultSave();
  }
});
ULT.applyCosmetics = ULT.applyCosmetics.bind(ULT);
ULT.renderMenu();

/* Small state indicators and visual accessibility styling. */
ULT.updateGameUi();
