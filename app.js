function navigate(action) {
  if (action === 'menu') {
    if (game && (game.status === 'playing' || game.status === 'paused')) {
      confirmModal(
        'Leave this mission?',
        'Your current battlefield run will end. Career progress already saved to your profile will remain.',
        () => {
          game = null;
          renderMenu();
        }
      );
      return;
    }
    game = null;
    renderMenu();
    return;
  }
  if (action === 'shop') renderShop();
  else if (action === 'collection') renderCollection();
  else if (action === 'achievements') renderAchievements();
  else if (action === 'settings') renderSettings();
}
function confirmModal(title, body, onConfirm) {
  const layer = document.createElement('div');
  layer.className = 'modal-backdrop';
  layer.innerHTML = `<div class="modal"><div class="eyebrow">Confirm action</div><h2>${title}</h2><p>${body}</p><div class="modal-actions"><button class="button secondary" data-modal="cancel">Cancel</button><button class="button danger" data-modal="confirm">Confirm</button></div></div>`;
  document.body.appendChild(layer);
  layer.addEventListener('click', (e) => {
    if (e.target === layer || e.target.closest('[data-modal="cancel"]')) layer.remove();
    if (e.target.closest('[data-modal="confirm"]')) {
      layer.remove();
      onConfirm?.();
    }
  });
}
function buyItem(id) {
  const item = SHOP_ITEMS.find((x) => x.id === id);
  if (!item) return;
  const already =
    item.type === 'tower'
      ? meta.unlocked.includes(item.reward)
      : (meta.upgrades[item.id] || 0) >= item.max;
  if (already) {
    toast('This requisition is already complete.');
    return;
  }
  if (meta.credits < item.cost) {
    toast('Not enough career credits.', 'bad');
    return;
  }
  meta.credits -= item.cost;
  meta.stats.creditsSpent += item.cost;
  if (item.type === 'tower') {
    meta.unlocked.push(item.reward);
    toast(`${item.name} unlocked for future deployments.`, 'good');
  } else {
    meta.upgrades[item.id] = (meta.upgrades[item.id] || 0) + 1;
    toast(`${item.name} upgraded to level ${meta.upgrades[item.id]}.`, 'good');
  }
  saveMeta();
  renderShop();
  playTone(720, 0.12, 'triangle');
}
function exportSave() {
  const data = {
    version: 1,
    game: 'Tower Defense Ultimate',
    exportedAt: new Date().toISOString(),
    profile: meta,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tower-defense-ultimate-save.json';
  a.click();
  URL.revokeObjectURL(url);
  toast('Save backup downloaded.', 'good');
}
async function importSave(file) {
  try {
    const parsed = JSON.parse(await file.text());
    const candidate = parsed.profile || parsed;
    if (
      !candidate ||
      !Array.isArray(candidate.unlocked) ||
      !candidate.stats ||
      typeof candidate.level !== 'number' ||
      typeof candidate.credits !== 'number'
    )
      throw new Error('This file does not contain a valid commander profile.');
    const fresh = structuredClone(DEFAULT_META);
    meta = {
      ...fresh,
      ...candidate,
      stats: { ...fresh.stats, ...candidate.stats },
      upgrades: { ...fresh.upgrades, ...candidate.upgrades },
      settings: { ...fresh.settings, ...candidate.settings },
    };
    meta.unlocked = meta.unlocked.filter((id) => TOWERS.some((t) => t.id === id));
    meta.achievements = meta.achievements.filter((id) => ACHIEVEMENTS.some((a) => a.id === id));
    saveMeta();
    renderSettings();
    toast('Commander profile restored.', 'good');
  } catch (error) {
    toast(error.message || 'Unable to import this save file.', 'bad');
  }
}
function resetSave() {
  confirmModal(
    'Reset all progression?',
    'This permanently removes your commander level, currency, unlocks, achievements, statistics, and settings from this browser.',
    () => {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem('tdu-loadouts-v1');
      localStorage.removeItem('tdu-custom-maps-v1');
      localStorage.removeItem('tdu-daily-v1');
      localStorage.removeItem('tdu-cosmetics-v1');
      localStorage.removeItem('tdu-weekly-v1');
      localStorage.removeItem('tdu-commander');
      meta = structuredClone(DEFAULT_META);
      if (typeof advLoadouts !== 'undefined')
        advLoadouts = ADV_LOADOUTS_DEFAULT.map((x) => ({ ...x, towers: [...x.towers] }));
      if (typeof advDaily !== 'undefined') advDaily = {};
      if (typeof advCosmetics !== 'undefined')
        advCosmetics = {
          owned: [],
          equipped: { theme: 'theme_cyan', projectile: '', victory: '', cursor: '' },
        };
      if (typeof advSelectedCommander !== 'undefined') advSelectedCommander = 'engineer';
      if (typeof advEditor !== 'undefined')
        advEditor = { points: [], name: 'My Frontier', description: 'A custom defensive route.' };
      meta.tech = {};
      meta.relics = [];
      if (typeof MAPS !== 'undefined') {
        for (let i = MAPS.length - 1; i >= 0; i--) if (MAPS[i].custom) MAPS.splice(i, 1);
      }
      if (typeof advApplyCosmetics === 'function') advApplyCosmetics();
      game = null;
      renderMenu();
      toast('A fresh commander profile has been created.');
    }
  );
}

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'menu') {
    navigate('menu');
    return;
  }
  if (action === 'start') {
    advDeploymentScreen();
    return;
  }
  if (action === 'continue') {
    selectedMode = 'campaign';
    const nextMap = MAPS.find((m) => !meta.mapsWon.includes(m.id)) || MAPS[0];
    selectedMapId = nextMap.id;
    startGame('campaign', nextMap.id);
    return;
  }
  if (action === 'mode') {
    selectedMode = button.dataset.mode;
    renderMenu();
    return;
  }
  if (action === 'map') {
    selectedMapId = button.dataset.map;
    renderMenu();
    return;
  }
  if (
    action === 'shop' ||
    action === 'collection' ||
    action === 'achievements' ||
    action === 'settings'
  ) {
    navigate(action);
    return;
  }
  if (action === 'buy') {
    buyItem(button.dataset.item);
    return;
  }
  if (action === 'toggle-setting') {
    const id = button.dataset.setting;
    meta.settings[id] = !meta.settings[id];
    saveMeta();
    renderSettings();
    return;
  }
  if (action === 'export') {
    exportSave();
    return;
  }
  if (action === 'reset-save') {
    resetSave();
    return;
  }
  if (action === 'select-build') {
    const id = button.dataset.tower;
    game.selectedBuild = game.selectedBuild === id ? null : id;
    game.selectedTowerUid = null;
    game.selectedEnemyUid = null;
    game.placementMessage = game.selectedBuild
      ? 'Click an open area to place your tower.'
      : 'Tower placement cancelled.';
    renderTowerList();
    renderCommandPanel();
    return;
  }
  if (action === 'start-wave') {
    startWave();
    return;
  }
  if (action === 'pause') {
    if (game.status === 'playing') {
      game.status = 'paused';
      renderOverlay();
    }
    return;
  }
  if (action === 'resume') {
    if (game) {
      game.status = 'playing';
      renderGame();
    } else {
      renderMenu();
    }
    return;
  }
  if (action === 'speed') {
    game.speed = Number(button.dataset.speed) || 1;
    document
      .querySelectorAll('.speed-select button')
      .forEach((b) => b.classList.toggle('active', Number(b.dataset.speed) === game.speed));
    return;
  }
  if (action === 'ability') {
    const id = button.dataset.ability;
    if (id === 'meteor') {
      if (game.selectedAbility === 'meteor') game.selectedAbility = null;
      else game.selectedAbility = 'meteor';
      renderAbilitiesState();
      return;
    }
    activateAbility(id);
    return;
  }
  if (action === 'upgrade') {
    upgradeTower(button.dataset.branch);
    return;
  }
  if (action === 'targeting') {
    cycleTargeting();
    return;
  }
  if (action === 'sell-tower') {
    sellTower();
    return;
  }
  if (action === 'deselect') {
    game.selectedEnemyUid = null;
    renderCommandPanel();
    return;
  }
  if (action === 'evolve') {
    const tower = game.towers.find((t) => t.uid === game.selectedTowerUid);
    if (tower && tower.level >= 4 && !tower.evolved) {
      const cost = 250 + getTower(tower.type).cost;
      if (game.coins < cost) {
        toast(`Evolution requires ${cost} credits.`, 'bad');
        return;
      }
      game.coins -= cost;
      tower.invested += cost;
      tower.evolved = true;
      game.effects.push({
        type: 'upgrade',
        x: tower.x,
        y: tower.y,
        life: 1,
        max: 1,
        color: '#ffd16b',
      });
      renderCommandPanel();
      syncHud();
      toast(`${getTower(tower.type).name} evolved!`, 'good');
    }
    return;
  }
  if (action === 'exit') {
    confirmModal(
      'Exit this mission?',
      'The current run will end. Your unlocked towers and career profile will remain saved.',
      () => {
        game = null;
        renderMenu();
      }
    );
    return;
  }
  if (action === 'replay') {
    startGame(game.mode, game.map.id);
    return;
  }
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'save-import' && event.target.files?.[0])
    importSave(event.target.files[0]);
});
window.addEventListener('keydown', (event) => {
  if (screen !== 'game' || !game) return;
  if (event.code === 'Space') {
    event.preventDefault();
    if (game.status === 'playing') {
      game.status = 'paused';
      renderOverlay();
    } else if (game.status === 'paused') {
      game.status = 'playing';
      renderOverlay();
    }
  }
  if (event.key === 'Escape') {
    if (game.status === 'playing') {
      game.status = 'paused';
      renderOverlay();
    } else if (game.status === 'paused') {
      game.status = 'playing';
      renderOverlay();
    } else if (game.selectedBuild) {
      game.selectedBuild = null;
      renderTowerList();
    }
  }
  if (['1', '2', '3', '5'].includes(event.key)) {
    game.speed = Number(event.key);
    document
      .querySelectorAll('.speed-select button')
      .forEach((b) => b.classList.toggle('active', Number(b.dataset.speed) === game.speed));
  }
});
renderMenu();
requestAnimationFrame(loop);
