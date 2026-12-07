/* Tower Defense Ultimate — premium interface and mobile adaptation layer. */
const VUI = {
  original: {
    renderMenu,
    renderShop,
    renderCollection,
    renderAchievements,
    renderSettings,
    renderGame,
    renderTowerList,
    renderCommandPanel,
    advDeploymentScreen,
  },
  addCommandStrip() {
    const hero = document.querySelector('.hero');
    if (!hero || document.getElementById('visual-command-strip')) return;
    const strip = document.createElement('div');
    strip.id = 'visual-command-strip';
    strip.className = 'visual-command-strip';
    strip.innerHTML =
      '<span><i class="visual-live-dot"></i> DEFENSE NETWORK ONLINE</span><span>TACTICAL OVERVIEW</span><strong>' +
      TOWERS.filter((t) => meta.unlocked.includes(t.id)).length +
      ' / ' +
      TOWERS.length +
      ' PLATFORMS ACTIVE</strong>';
    hero.appendChild(strip);
  },
  decorateCards() {
    document.querySelectorAll('.content-card').forEach((card) => {
      card.classList.add('visual-card');
    });
    document
      .querySelectorAll('.section-heading')
      .forEach((row) => row.classList.add('visual-section-heading'));
  },
  decorateHeader() {
    const header = document.querySelector('.topbar');
    if (!header) return;
    header.classList.add('visual-topbar');
    const mark = header.querySelector('.brand-mark');
    if (mark) mark.textContent = 'TDU';
  },
  menu() {
    VUI.original.renderMenu();
    VFX.enhanceMapCards();
    VUI.addCommandStrip();
    VUI.decorateCards();
    VUI.decorateHeader();
    document.querySelectorAll('.shortcut').forEach((b, i) => {
      b.style.setProperty('--card-index', i);
    });
  },
  shop() {
    VUI.original.renderShop();
    VFX.enhanceTowerCards();
    VUI.decorateCards();
    VUI.decorateHeader();
    const head = document.querySelector('.page-header');
    if (head && !head.querySelector('.visual-page-emblem'))
      head.insertAdjacentHTML('afterbegin', '<span class="visual-page-emblem">⬡</span>');
  },
  collection() {
    VUI.original.renderCollection();
    VFX.enhanceTowerCards();
    VUI.decorateCards();
    VUI.decorateHeader();
    document
      .querySelectorAll('.content-card')
      .forEach((card, i) => card.style.setProperty('--card-index', i));
  },
  achievements() {
    VUI.original.renderAchievements();
    VUI.decorateCards();
    VUI.decorateHeader();
  },
  settings() {
    VUI.original.renderSettings();
    VUI.decorateCards();
    VUI.decorateHeader();
    if (typeof VFX !== 'undefined') VFX.appendVisualSettings();
  },
  game() {
    VUI.original.renderGame();
    VUI.decorateHeader();
    VFX.attach(canvas);
    const page = document.querySelector('.game-page');
    if (page) page.classList.add('visual-game-page');
    const panel = document.querySelector('.battle-panel');
    if (panel && !panel.querySelector('.visual-battle-label'))
      panel
        .querySelector('.battle-topline')
        ?.insertAdjacentHTML(
          'afterbegin',
          '<span class="visual-battle-label">LIVE TACTICAL FEED</span>'
        );
    const hud = document.querySelector('.game-hud');
    if (hud) {
      hud
        .querySelectorAll('.hud-cell')
        .forEach((cell, i) => cell.style.setProperty('--hud-index', i));
    }
    const ability = document.querySelector('.ability-row');
    if (ability) ability.setAttribute('aria-label', 'Commander abilities');
    VUI.closeButton();
  },
  towerList() {
    VUI.original.renderTowerList();
    const list = document.getElementById('tower-list');
    if (!list) return;
    list.querySelectorAll('.tower-option').forEach((button, i) => {
      const d = getTower(button.dataset.tower);
      if (!d) return;
      button.style.setProperty('--tower-color', d.color || '#59dbe8');
      button.style.setProperty('--card-index', i);
      if (!button.querySelector('.visual-tower-tier')) {
        const detail = document.createElement('span');
        detail.className = 'visual-tower-tier';
        detail.textContent = d.category.toUpperCase();
        button.appendChild(detail);
      }
    });
  },
  command() {
    VUI.original.renderCommandPanel();
    const panel = document.querySelector('.command-panel');
    if (!panel) return;
    if (document.body.classList.contains('visual-mobile')) {
      panel.classList.toggle(
        'mobile-expanded',
        !!(game && (game.selectedTowerUid || game.selectedEnemyUid))
      );
    }
    VUI.closeButton();
  },
  closeButton() {
    const panel = document.querySelector('.command-panel'),
      heading = panel?.querySelector('.panel-heading');
    if (!heading || heading.querySelector('.visual-command-close')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'visual-command-close';
    b.textContent = '✕';
    b.setAttribute('aria-label', 'Close selected unit panel');
    b.addEventListener('click', () => {
      if (game) {
        game.selectedTowerUid = null;
        game.selectedEnemyUid = null;
        renderCommandPanel();
      }
    });
    heading.appendChild(b);
  },
  deployment() {
    if (typeof VUI.original.advDeploymentScreen === 'function') VUI.original.advDeploymentScreen();
    VFX.enhanceMapCards();
    VUI.decorateCards();
    VUI.decorateHeader();
  },
  bind() {
    this.original = { ...this.original };
    renderMenu = this.menu.bind(this);
    renderShop = this.shop.bind(this);
    renderCollection = this.collection.bind(this);
    renderAchievements = this.achievements.bind(this);
    renderSettings = this.settings.bind(this);
    renderGame = this.game.bind(this);
    renderTowerList = this.towerList.bind(this);
    renderCommandPanel = this.command.bind(this);
    if (typeof advDeploymentScreen === 'function') advDeploymentScreen = this.deployment.bind(this);
  },
};
VUI.bind();
VFX_BASE_BUY;
document.addEventListener(
  'click',
  (e) => {
    const close = e.target.closest('.visual-command-close');
    if (close) {
      e.preventDefault();
      e.stopPropagation();
      if (game) {
        game.selectedTowerUid = null;
        game.selectedEnemyUid = null;
        renderCommandPanel();
      }
      return;
    }
    if (e.target.closest('[data-action="pause"]')) document.body.classList.add('visual-paused');
    if (e.target.closest('[data-action="resume"]')) document.body.classList.remove('visual-paused');
    if (e.target.closest('[data-action="menu"]')) document.body.classList.remove('visual-paused');
    if (e.target.closest('[data-action="evolve"]')) {
      const t = game?.towers.find((x) => x.uid === game.selectedTowerUid);
      if (t)
        setTimeout(() => {
          VFX.burst(t.x, t.y, getTower(t.type).color, true);
          VFX.rewardBanner('PLATFORM EVOLVED', getTower(t.type).name);
        }, 30);
    }
  },
  true
);
const VUI_ACTION_HANDLE = app.addEventListener.bind(app, 'click');
app.addEventListener(
  'click',
  (e) => {
    const q = e.target.closest('[data-quality]');
    if (q) {
      VFX.setQuality(q.dataset.quality);
      return;
    }
  },
  true
);
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    VFX.updateDeviceClass();
    if (screen === 'game' && canvas) VFX.attach(canvas);
  }, 160);
});
/* Re-run decorators after the initial scripts have finished their first menu render. */
renderMenu();
