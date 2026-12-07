function renderGame() {
  screen = 'game';
  activeModal = null;
  app.innerHTML = `${headerMarkup(true)}<main class="page-wrap game-page">
    <section class="game-hud">
      <div class="hud-cell"><div class="hud-label">Wave</div><div class="hud-value" id="hud-wave">0 / ${game.targetWaves === Infinity ? '∞' : game.targetWaves}</div></div>
      <div class="hud-cell"><div class="hud-label">Objective</div><div class="hud-value red-text" id="hud-health">${game.lives} / ${game.maxLives}</div></div>
      <div class="hud-cell"><div class="hud-label">Match credits</div><div class="hud-value gold-text" id="hud-credits">${money(game.coins)}</div></div>
      <div class="hud-cell"><div class="hud-label">Energy</div><div class="hud-value" id="hud-energy">${Math.floor(game.energy)} / ${game.maxEnergy}</div></div>
      <div class="hud-cell"><div class="hud-label">Hostiles remaining</div><div class="hud-value" id="hud-enemies">0</div></div>
      <div class="hud-cell hud-actions"><div class="hud-label">Operation</div><div class="hud-value" id="hud-mode">${game.modeLabel}</div></div>
    </section>
    <section class="game-layout">
      <aside class="game-panel"><div class="panel-heading"><h3>Build menu</h3><span id="tower-count">${game.towers.length} placed</span><button class="mobile-shop-button" type="button" data-action="shop">Shop</button></div><div class="tower-list" id="tower-list"></div></aside>
      <section class="game-panel battle-panel">
        <div class="battle-topline"><strong id="battle-title">${game.map.name}</strong><span id="battle-status">${game.waveActive ? 'Wave in progress' : 'Prepare your defenses'}</span></div>
        <div class="canvas-shell" id="canvas-shell"><canvas id="battlefield" width="900" height="560" aria-label="Tower defense battlefield. Click to place or inspect units."></canvas><div class="canvas-hint" id="canvas-hint">Select a tower, then click an open area to build.</div><div id="game-overlay"></div></div>
        <div class="battle-controls"><div class="control-group"><button class="button primary small" id="wave-button" data-action="start-wave" ${game.waveActive ? 'disabled' : ''}>▶ ${game.wave === 0 ? 'Start wave' : 'Next wave'}</button><button class="button secondary small" data-action="pause">Ⅱ Pause</button><button class="button ghost small" data-action="exit">Exit</button></div><div class="control-group"><span class="hud-label">Speed</span><div class="speed-select">${[1, 2, 3, 5].map((v) => `<button data-action="speed" data-speed="${v}" class="${game.speed === v ? 'active' : ''}">${v}×</button>`).join('')}</div></div></div>
        <div class="ability-row">
          ${[
            { id: 'meteor', name: 'Meteor', cost: 35, desc: 'Area blast' },
            { id: 'freeze', name: 'Time Lock', cost: 30, desc: 'Freeze enemies' },
            { id: 'repair', name: 'Repair', cost: 25, desc: 'Restore 5 HP' },
          ]
            .map(
              (a) =>
                `<button class="ability-button ${game.energy >= a.cost ? 'ready' : ''} ${game.selectedAbility === a.id ? 'selected' : ''}" data-action="ability" data-ability="${a.id}" ${game.status !== 'playing' ? 'disabled' : ''}><strong>${a.id === 'meteor' ? '☄' : a.id === 'freeze' ? '❄' : '✚'} ${a.name}</strong><span>${a.cost} energy · ${a.desc}</span></button>`
            )
            .join('')}
        </div>
      </section>
      <aside class="game-panel command-panel"><div class="panel-heading"><h3>Command panel</h3><span>Unit intel</span></div><div class="command-body" id="command-body"></div><div class="ability-row" style="display:none"></div></aside>
    </section>
  </main>`;
  canvas = document.getElementById('battlefield');
  ctx = canvas.getContext('2d');
  canvas.addEventListener('pointermove', onCanvasMove);
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('pointerdown', onCanvasClick);
  renderTowerList();
  renderCommandPanel();
  renderOverlay();
  syncHud();
}

function renderTowerList() {
  const list = document.getElementById('tower-list');
  if (!list || !game) return;
  list.innerHTML = TOWERS.filter((t) => meta.unlocked.includes(t.id))
    .map(
      (t) =>
        `<button class="tower-option ${game.selectedBuild === t.id ? 'selected' : ''}" data-action="select-build" data-tower="${t.id}"><span class="mini-icon" style="color:${t.color}">${t.icon}</span><span><b>${t.name}</b><small>${t.category} · ${t.cost} credits</small></span><em>${t.cost}</em></button>`
    )
    .join('');
  const count = document.getElementById('tower-count');
  if (count) count.textContent = `${game.towers.length} placed`;
}
function renderCommandPanel() {
  const body = document.getElementById('command-body');
  if (!body || !game) return;
  const tower = game.towers.find((t) => t.uid === game.selectedTowerUid);
  const enemy = game.enemies.find((e) => e.uid === game.selectedEnemyUid);
  if (tower) {
    const def = getTower(tower.type),
      stats = getTowerStats(tower);

    // Add up the tower's normal upgrade levels.
    const upgradeValues = Object.values(tower.upgrades);
    let branchTotal = 0;

    for (let i = 0; i < upgradeValues.length; i++) {
      branchTotal += upgradeValues[i];
    }

    body.innerHTML = `<div>
      <div class="selected-title"><span class="tower-badge" style="color:${def.color}">${def.icon}</span><span><strong>${def.name}</strong><small>Level ${tower.level} · ${def.category}</small></span></div>
      <div class="selected-stats"><div class="selected-stat"><span>Damage</span><b>${Math.round(stats.damage)}</b></div><div class="selected-stat"><span>Rate</span><b>${stats.rate.toFixed(2)}/s</b></div><div class="selected-stat"><span>Range</span><b>${Math.round(stats.range)}</b></div><div class="selected-stat"><span>Sale value</span><b>${Math.floor(tower.invested * getRefundRate())}</b></div></div>
      <div class="stat-row"><span>Targeting</span><b>${tower.targeting}</b></div><button class="button secondary small full" style="margin-top:8px" data-action="targeting">Change targeting mode ↻</button>
      <div class="command-section-title">Upgrade paths</div>
      <div class="upgrade-list">${['damage', 'speed', 'special']
        .map((branch) => {
          const lvl = tower.upgrades[branch];
          const price = upgradeCost(tower, branch);
          return `<div class="upgrade-choice"><div><b>${branch === 'damage' ? 'Overcharged barrel' : branch === 'speed' ? 'Rapid cycling' : 'Specialization'} · ${lvl}/3</b><small>${upgradeDescription(branch, lvl)}</small></div><button class="button ${lvl >= 3 ? 'secondary' : 'primary'}" data-action="upgrade" data-branch="${branch}" ${lvl >= 3 || game.coins < price ? 'disabled' : ''}>${lvl >= 3 ? 'MAX' : `◈ ${price}`}</button></div>`;
        })
        .join('')}</div>
      <div class="command-actions"><button class="button secondary" data-action="evolve" ${tower.level < 4 || tower.evolved ? 'disabled' : ''}>${tower.evolved ? 'Evolved' : tower.level < 4 ? 'Evolution (Lv. 4)' : 'Evolve · 250+'}</button><button class="button danger" data-action="sell-tower">Sell tower</button></div>
    </div><div><div class="command-section-title">Platform intel</div><p style="color:var(--muted);font-size:.68rem;line-height:1.55;margin:0">${def.description}</p><div class="stat-row"><span>Special trait</span><b>${def.special}</b></div><div class="stat-row"><span>Invested</span><b>${money(tower.invested)}</b></div><div class="stat-row"><span>Branch total</span><b>${branchTotal} / 9</b></div></div>`;
  } else if (enemy) {
    const def = ENEMIES[enemy.type];
    body.innerHTML = `<div class="enemy-info"><div class="selected-title"><span class="tower-badge" style="color:${def.color}">●</span><span><strong>${def.name}</strong><small>${def.boss ? 'Boss threat' : 'Hostile unit'}</small></span></div><div class="stat-row"><span>Health</span><b>${Math.ceil(enemy.hp)} / ${enemy.maxHp}</b></div><div class="stat-row"><span>Armor</span><b>${enemy.armor}</b></div><div class="stat-row"><span>Shield</span><b>${Math.ceil(enemy.shield || 0)}</b></div><div class="stat-row"><span>Speed</span><b>${def.speed}</b></div><p>${def.description}</p></div><button class="button secondary full" data-action="deselect">Close intel</button>`;
  } else {
    body.innerHTML = `<div class="empty-selection"><div class="empty-icon">⌖</div><strong style="color:#dcecf8;font-size:.8rem;margin-bottom:6px">No unit selected</strong><p>Select a tower or enemy on the battlefield to inspect its statistics, targeting, and upgrade options.</p></div><div><div class="command-section-title">Battle tips</div><p style="font-size:.68rem;color:var(--muted);line-height:1.55">Mix fast attacks with crowd control. Armored enemies resist physical damage, while Frost and Tesla towers help manage dense waves.</p><div class="stat-row"><span>Current map</span><b>${game.map.name}</b></div><div class="stat-row"><span>Difficulty</span><b>${game.difficulty}</b></div></div>`;
  }
}

function renderOverlay() {
  const overlay = document.getElementById('game-overlay');
  if (!overlay || !game) return;
  if (game.status === 'paused')
    overlay.innerHTML = `<div class="overlay-state"><div class="overlay-card"><div class="eyebrow">Tactical pause</div><h2>Battle paused</h2><p>Your defenses and every battlefield timer are frozen. Review your setup, then return when ready.</p><div class="modal-actions"><button class="button primary" data-action="resume">Resume battle</button><button class="button secondary" data-action="settings">Settings</button><button class="button danger" data-action="exit">Exit mission</button></div></div></div>`;
  else if (game.status === 'won')
    overlay.innerHTML = `<div class="overlay-state"><div class="overlay-card"><div class="eyebrow">Objective secured</div><h2>Victory!</h2><p>${game.mode === 'endless' ? 'A new personal survival record has been set.' : `${game.map.name} has been secured. Your command profile earned rewards.`}</p><div class="stat-row"><span>Waves cleared</span><b>${game.wave}</b></div><div class="stat-row"><span>Enemies defeated</span><b>${game.runKills}</b></div><div class="stat-row"><span>Credits earned</span><b>${game.runReward}</b></div><div class="modal-actions"><button class="button primary" data-action="replay">Replay</button><button class="button secondary" data-action="menu">Main menu</button></div></div></div>`;
  else if (game.status === 'lost')
    overlay.innerHTML = `<div class="overlay-state"><div class="overlay-card"><div class="eyebrow">Defensive line breached</div><h2>Mission failed</h2><p>Your objective was overwhelmed on wave ${game.wave}. Adjust your tower mix and try a different placement strategy.</p><div class="stat-row"><span>Enemies defeated</span><b>${game.runKills}</b></div><div class="stat-row"><span>Damage dealt</span><b>${money(game.runDamage)}</b></div><div class="modal-actions"><button class="button primary" data-action="replay">Try again</button><button class="button secondary" data-action="menu">Main menu</button></div></div></div>`;
  else overlay.innerHTML = '';
}
