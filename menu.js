function renderMenu() {
  screen = 'menu';
  activeModal = null;
  app.innerHTML = `${headerMarkup()}
    <main class="page-wrap">
      <section class="hero">
        <div class="hero-copy"><div class="eyebrow">TACTICAL DEFENSE SYSTEM // ONLINE</div><h1>HOLD THE <span>FRONTIER.</span></h1><p>Build an evolving defense network, counter dangerous enemy formations, and push your commander profile toward the edge of the known universe.</p>
          <div class="hero-actions"><button class="button primary" data-action="start">▶ Launch Mission</button>${meta.stats.missions > 0 || meta.stats.waves > 0 ? '<button class="button secondary" data-action="continue">▣ Continue Campaign</button>' : ''}</div>
        </div>
        <div class="hero-art" aria-hidden="true"><div class="defense-core"><div class="core-ring"></div><div class="core-ring r2"></div><div class="core-tower"><i class="core-glow"></i></div><i class="orbit-dot one"></i><i class="orbit-dot two"></i></div></div>
      </section>
      <div class="section-heading"><div><div class="eyebrow">Choose deployment</div><h2>Game modes</h2><p>Each mode uses the same battlefield systems with different objectives.</p></div></div>
      <div class="mode-grid">
        <button class="mode-card ${selectedMode === 'campaign' ? 'active' : ''}" data-action="mode" data-mode="campaign"><span class="mode-icon">⌂</span><h3>Campaign</h3><p>Push through a sequence of regions and face a major threat at the end of each operation.</p></button>
        <button class="mode-card ${selectedMode === 'endless' ? 'active' : ''}" data-action="mode" data-mode="endless"><span class="mode-icon">∞</span><h3>Endless Survival</h3><p>Build for the long haul. Enemy pressure rises every wave. Your best run is saved locally.</p></button>
        <button class="mode-card ${selectedMode === 'challenge' ? 'active' : ''}" data-action="mode" data-mode="challenge"><span class="mode-icon">✦</span><h3>Challenge Ops</h3><p>Survive a limited budget operation with a smaller force and a tougher enemy schedule.</p></button>
      </div>
      <div class="section-heading"><div><div class="eyebrow">Deployment zone</div><h2>Select a battlefield</h2><p>Each region has a different route and environment.</p></div><span class="pill">3 regions available</span></div>
      <div class="map-grid">${MAPS.map((m, i) => `<button class="map-card ${selectedMapId === m.id ? 'selected' : ''}" data-action="map" data-map="${m.id}"><div class="map-art ${m.art}"><span class="map-route"></span></div><div class="map-info"><strong>${m.name}</strong><span>${m.biome} · ${m.description}</span></div></button>`).join('')}</div>
      <div class="menu-shortcuts">
        <button class="shortcut" data-action="shop"><b>◈ Armory & Shop</b><span>Unlock towers and permanent upgrades</span></button>
        <button class="shortcut" data-action="collection"><b>▦ Tower Codex</b><span>Inspect weapons and enemy intel</span></button>
        <button class="shortcut" data-action="achievements"><b>✧ Achievements</b><span>${meta.achievements.length} / ${ACHIEVEMENTS.length} completed</span></button>
        <button class="shortcut" data-action="settings"><b>⚙ Settings & Saves</b><span>Adjust visuals and manage your profile</span></button>
      </div>
      <p class="footer-note">Offline-friendly browser game · Progress is saved locally on this device · No account required</p>
    </main>`;
}

function renderShop() {
  screen = 'shop';
  app.innerHTML = `${headerMarkup(true)}<main class="page-wrap">${pageHeader('COMMAND ECONOMY', 'Armory & upgrades', 'Spend career credits to expand your available tower roster and improve your permanent command infrastructure.')}
    <div class="section-heading" style="margin-top:0"><div><h2>Available requisitions</h2><p>Unlocked items are saved to this browser profile.</p></div><span class="resource-pill">◈ <b>${money(meta.credits)}</b> credits</span></div>
    <div class="card-grid">${SHOP_ITEMS.map((item) => {
      const owned =
        item.type === 'tower'
          ? meta.unlocked.includes(item.reward)
          : (meta.upgrades[item.id] || 0) >= item.max;
      const level = item.type === 'upgrade' ? meta.upgrades[item.id] || 0 : 0;
      return `<article class="content-card"><div class="card-top"><span class="tower-badge">${item.icon}</span><span class="pill ${owned ? '' : 'locked'}">${item.type === 'tower' ? (owned ? 'Unlocked' : 'Tower unlock') : `Level ${level}/${item.max}`}</span></div><h3>${item.name}</h3><p>${item.description}</p><div class="stat-row"><span>Requisition cost</span><b>${owned ? '—' : money(item.cost)} ◈</b></div><button class="button ${owned ? 'secondary' : 'primary'} full" data-action="buy" data-item="${item.id}" ${owned ? 'disabled' : ''}>${owned ? 'Owned / Complete' : `Purchase · ${money(item.cost)} credits`}</button></article>`;
    }).join('')}</div>
  </main>`;
}

function renderCollection() {
  screen = 'collection';
  app.innerHTML = `${headerMarkup(true)}<main class="page-wrap">${pageHeader('INTELLIGENCE ARCHIVE', 'Tower & enemy codex', 'Review tower statistics, tactical roles, enemy traits, and which units are currently unlocked.')}
    <div class="section-heading" style="margin-top:0"><div><h2>Defensive units</h2><p>${meta.unlocked.length} of ${TOWERS.length} tower platforms available in your loadout.</p></div></div>
    <div class="card-grid">${TOWERS.map((t) => `<article class="content-card"><div class="card-top"><span class="tower-badge" style="color:${t.color}">${t.icon}</span><span class="pill ${meta.unlocked.includes(t.id) ? '' : 'locked'}">${meta.unlocked.includes(t.id) ? t.category : 'Locked'}</span></div><h3>${t.name}</h3><p>${t.description}</p><div class="stat-row"><span>Damage / hit</span><b>${t.damage || 'Support'}</b></div><div class="stat-row"><span>Range</span><b>${t.range}</b></div><div class="stat-row"><span>Attack rate</span><b>${t.rate ? `${t.rate.toFixed(2)}/s` : 'Aura'}</b></div><div class="stat-row"><span>Build cost</span><b>${t.cost} credits</b></div><div class="stat-row"><span>Special trait</span><b>${t.special}</b></div></article>`).join('')}</div>
    <div class="section-heading"><div><h2>Enemy intelligence</h2><p>Learn how to respond to each battlefield threat.</p></div></div>
    <div class="card-grid">${Object.values(ENEMIES)
      .filter((e) => e.id !== 'mini')
      .map(
        (e) =>
          `<article class="content-card"><div class="card-top"><span class="tower-badge" style="color:${e.color}">●</span><span class="pill">${e.boss ? 'Boss' : e.flying ? 'Airborne' : 'Hostile'}</span></div><h3>${e.name}</h3><p>${e.description}</p><div class="stat-row"><span>Base health</span><b>${money(e.hp)}</b></div><div class="stat-row"><span>Movement speed</span><b>${e.speed}</b></div><div class="stat-row"><span>Armor</span><b>${e.armor}</b></div><div class="stat-row"><span>Elimination reward</span><b>${e.reward} credits</b></div></article>`
      )
      .join('')}</div>
  </main>`;
}

function renderAchievements() {
  screen = 'achievements';
  const done = meta.achievements.length;
  app.innerHTML = `${headerMarkup(true)}<main class="page-wrap">${pageHeader('COMMAND RECORD', 'Achievements & service record', 'Milestones are tracked automatically and rewards are paid once per achievement.')}
    <div class="content-card" style="margin-bottom:16px"><div class="card-top"><div><div class="eyebrow">Career progress</div><h3 style="font-size:1.2rem;margin-top:6px">${done} / ${ACHIEVEMENTS.length} achievements</h3></div><span class="tower-badge">✧</span></div><div class="progress-track"><div class="progress-fill" style="width:${(done / ACHIEVEMENTS.length) * 100}%"></div></div></div>
    <div class="card-grid">${ACHIEVEMENTS.map((a) => {
      const complete = meta.achievements.includes(a.id);
      return `<article class="content-card"><div class="card-top"><span class="tower-badge">${complete ? '✓' : '✧'}</span><span class="pill ${complete ? '' : 'locked'}">${complete ? 'Complete' : 'In progress'}</span></div><h3>${a.name}</h3><p>${a.desc}</p><div class="stat-row"><span>Reward</span><b>${a.reward} credits</b></div></article>`;
    }).join('')}</div>
    <div class="section-heading"><div><h2>Lifetime statistics</h2><p>Numbers update as you play.</p></div></div>
    <div class="card-grid">${[
      ['Enemies defeated', meta.stats.kills],
      ['Bosses defeated', meta.stats.bosses],
      ['Towers built', meta.stats.towersBuilt],
      ['Towers sold', meta.stats.towersSold],
      ['Credits earned', money(meta.stats.creditsEarned)],
      ['Credits spent', money(meta.stats.creditsSpent)],
      ['Waves cleared', meta.stats.waves],
      ['Missions won', meta.stats.missions],
      ['Damage dealt', money(meta.stats.damage)],
      ['Best endless wave', meta.bestEndless],
      ['Commander XP', money(meta.xp)],
      ['Research data', money(meta.research)],
    ]
      .map(
        ([label, value]) =>
          `<article class="content-card"><div class="eyebrow">Career data</div><h3 style="font-size:1.5rem;margin-top:8px">${value}</h3><p>${label}</p></article>`
      )
      .join('')}</div>
  </main>`;
}

function renderSettings() {
  screen = 'settings';
  const rows = [
    ['sound', 'Sound effects', 'Play small procedural audio cues for gameplay events.'],
    [
      'particles',
      'Battlefield particles',
      'Show projectile sparks, impact flashes, and other effects.',
    ],
    ['shake', 'Screen shake', 'Enable subtle screen feedback for large explosions.'],
    ['damageNumbers', 'Damage numbers', 'Show floating damage values over enemies.'],
    ['healthBars', 'Enemy health bars', 'Show health bars for enemies taking damage.'],
    ['reducedMotion', 'Reduced motion', 'Reduce interface transitions and battlefield animation.'],
  ];
  app.innerHTML = `${headerMarkup(true)}<main class="page-wrap">${pageHeader('SYSTEM CONFIGURATION', 'Settings & save data', 'Visual preferences and progression are stored locally in this browser.', game && game.status === 'paused' ? 'resume' : 'menu')}
    <section class="content-card"><div class="eyebrow">Gameplay preferences</div><div class="setting-list" style="margin-top:10px">${rows.map(([id, label, desc]) => `<div class="setting-row"><div><strong>${label}</strong><small>${desc}</small></div><button class="toggle ${meta.settings[id] ? 'on' : ''}" data-action="toggle-setting" data-setting="${id}" aria-label="Toggle ${label}" aria-pressed="${!!meta.settings[id]}"></button></div>`).join('')}</div></section>
    <div class="section-heading"><div><h2>Save management</h2><p>Export a backup before using another device or clearing browser data.</p></div></div>
    <div class="card-grid">
      <article class="content-card"><div class="card-top"><span class="tower-badge">⇩</span><span class="pill">Backup</span></div><h3>Export commander profile</h3><p>Download your current progression, unlocks, achievements, and settings as a JSON file.</p><button class="button primary full" data-action="export">Download save file</button></article>
      <article class="content-card"><div class="card-top"><span class="tower-badge">⇧</span><span class="pill">Restore</span></div><h3>Import commander profile</h3><p>Restore a previously exported save. The file is validated before it replaces the current profile.</p><label class="button secondary full" for="save-import">Choose save file</label><input id="save-import" type="file" accept="application/json,.json" hidden></article>
      <article class="content-card"><div class="card-top"><span class="tower-badge">↺</span><span class="pill locked">Permanent</span></div><h3>Reset local progression</h3><p>Delete this browser's saved commander profile and return to the starting state. This cannot be undone.</p><button class="button danger full" data-action="reset-save">Reset progression</button></article>
    </div>
  </main>`;
}
