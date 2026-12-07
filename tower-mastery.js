/* Tower Defense Ultimate — individual tower mastery trees and mobile floating HUD. */
(function () {
  'use strict';

  // Add together the upgrade ranks for a tower.
  function getTotalTreeRanks(ranks) {
    const rankNames = Object.keys(ranks);
    let total = 0;

    for (let i = 0; i < rankNames.length; i++) {
      total += ranks[rankNames[i]];
    }

    return total;
  }
  const TREE_PROFILES = {
    scout: [
      ['Recon Optics', 'Ballistic Pinpoint', 'crit'],
      ['Adaptive Sights', 'Crossfire Relay', 'mark'],
      ['Field Doctrine', 'Frontline Sweep', 'multi'],
    ],
    rapid: [
      ['Cyclone Feed', 'Twin-Stream Fire', 'multi'],
      ['Suppressive Grid', 'Lane Pressure', 'slow'],
      ['Smart Ammunition', 'Ricochet Package', 'chain'],
    ],
    cannon: [
      ['Siege Payload', 'Breach Charge', 'splash'],
      ['Autoloader', 'Double Shell', 'multi'],
      ['Fortress Breaker', 'Impact Crater', 'armor'],
    ],
    sniper: [
      ['Deadeye Lens', 'Vital Mark', 'crit'],
      ['Far Horizon', 'Overwatch Lock', 'range'],
      ['Piercing Round', 'Linebreaker Shot', 'pierce'],
    ],
    frost: [
      ['Deep Freeze', 'Absolute Zero', 'slow'],
      ['Glacier Bloom', 'Cryo Burst', 'splash'],
      ['Shatter Protocol', 'Fracture Mark', 'mark'],
    ],
    flame: [
      ['Wildfire', 'Cinder Trail', 'burn'],
      ['Fuel Pressure', 'Long Burn', 'burn'],
      ['Thermal Cascade', 'Ignition Burst', 'splash'],
    ],
    tesla: [
      ['Storm Conductor', 'Chain Relay', 'chain'],
      ['Voltage Surge', 'Overcharge', 'damage'],
      ['Grid Synchronizer', 'Network Arc', 'aura'],
    ],
    mortar: [
      ['Siege Finder', 'Wide Impact', 'splash'],
      ['Rapid Loader', 'Twin Salvo', 'multi'],
      ['Crater Doctrine', 'Armor Breaker', 'armor'],
    ],
    poison: [
      ['Venom Synthesis', 'Toxic Exposure', 'poison'],
      ['Spore Cloud', 'Contagion Field', 'splash'],
      ['Corrosion Matrix', 'Weakening Mark', 'mark'],
    ],
    support: [
      ['Command Uplink', 'Battle Rhythm', 'aura'],
      ['Shielded Circuit', 'Emergency Boost', 'aura'],
      ['Resource Protocol', 'Supply Pulse', 'income'],
    ],
    laser: [
      ['Prism Focus', 'Beam Splitter', 'pierce'],
      ['Cooling Matrix', 'Continuous Beam', 'rate'],
      ['Spectrum Breaker', 'Overload Flash', 'splash'],
    ],
    drone: [
      ['Wingman Fleet', 'Second Drone', 'multi'],
      ['Targeting Mesh', 'Hunter Lock', 'mark'],
      ['Autonomous Swarm', 'Drone Chain', 'chain'],
    ],
    arc: [
      ['Prismatic Core', 'Burst Prism', 'splash'],
      ['Rapid Refraction', 'Double Refraction', 'multi'],
      ['Arcane Resonance', 'Energy Chain', 'chain'],
    ],
    railgun: [
      ['Magnetic Lance', 'Hyper-Penetrator', 'pierce'],
      ['Rail Stabilizer', 'Longshot Calibration', 'range'],
      ['Kinetic Overdrive', 'Impact Mark', 'mark'],
    ],
    plasma: [
      ['Plasma Bloom', 'Superheated Burst', 'splash'],
      ['Containment Coils', 'Rapid Plasma', 'rate'],
      ['Fusion Payload', 'Nova Detonation', 'multi'],
    ],
    orbital: [
      ['Target Beacon', 'Orbital Cluster', 'splash'],
      ['Trajectory Control', 'Quick Reacquire', 'rate'],
      ['Deep Strike', 'Impact Zone', 'multi'],
    ],
    gravity: [
      ['Event Horizon', 'Singularity Pull', 'slow'],
      ['Mass Compression', 'Gravity Crush', 'splash'],
      ['Dark Matter', 'Collapse Mark', 'mark'],
    ],
    chrono: [
      ['Time Dilation', 'Frozen Moment', 'slow'],
      ['Temporal Lens', 'Longer Field', 'range'],
      ['Paradox Loop', 'Echo Pulse', 'multi'],
    ],
    mine: [
      ['Remote Trigger', 'Minefield', 'splash'],
      ['Smart Placement', 'Quick Arming', 'rate'],
      ['Chain Detonation', 'Cluster Charge', 'multi'],
    ],
    shield: [
      ['Aegis Network', 'Layered Barrier', 'aura'],
      ['Power Relay', 'Overclock Field', 'aura'],
      ['Core Reserve', 'Emergency Recharge', 'income'],
    ],
    emp: [
      ['Pulse Amplifier', 'Wide Disruption', 'splash'],
      ['Circuit Jammer', 'Long Shutdown', 'slow'],
      ['Cascade EMP', 'Chain Surge', 'chain'],
    ],
    phoenix: [
      ['Solar Flame', 'Rekindled Burn', 'burn'],
      ['Ash Cyclone', 'Flame Sweep', 'splash'],
      ['Phoenix Core', 'Rebirth Pulse', 'multi'],
    ],
    void: [
      ['Void Corrosion', 'Armor Collapse', 'poison'],
      ['Rift Spread', 'Void Bloom', 'splash'],
      ['Null Mark', 'Reality Fracture', 'mark'],
    ],
    quantum: [
      ['Phase Split', 'Quantum Double', 'multi'],
      ['Faster Collapse', 'Rapid Repeater', 'rate'],
      ['Probability Lock', 'Chain Probability', 'chain'],
    ],
    storm: [
      ['Thunder Branch', 'Arc Cascade', 'chain'],
      ['Storm Charge', 'High Voltage', 'damage'],
      ['Conductor Network', 'Relay Storm', 'aura'],
    ],
    bio: [
      ['Growth Chamber', 'Living Harvest', 'income'],
      ['Biofilter', 'Spore Dividend', 'income'],
      ['Symbiotic Field', 'Harvest Aura', 'aura'],
    ],
    war: [
      ['Combat Drones', 'Extra Wing', 'multi'],
      ['Adaptive Chassis', 'Hunter Protocol', 'mark'],
      ['War Network', 'Drone Relay', 'chain'],
    ],
    arcane: [
      ['Rune Detonation', 'Arcane Nova', 'splash'],
      ['Spell Weave', 'Double Sigil', 'multi'],
      ['Elder Focus', 'Mystic Chain', 'chain'],
    ],
    crystal: [
      ['Crystal Lattice', 'Shard Burst', 'chain'],
      ['Facet Alignment', 'Prism Rate', 'rate'],
      ['Resonant Shards', 'Crystal Bloom', 'splash'],
    ],
    sentinel: [
      ['Bastion Link', 'Guard Network', 'aura'],
      ['Reinforced Frame', 'Counterfire', 'damage'],
      ['Command Beacon', 'Tactical Pulse', 'income'],
    ],
    guardian: [
      ['Guardian Core', 'Judgment Burst', 'splash'],
      ['Fortified Reactor', 'Heavy Volley', 'multi'],
      ['Ascendant Protocol', 'Sentinel Mark', 'mark'],
    ],
    blackhole: [
      ['Horizon Expansion', 'Gravity Well', 'slow'],
      ['Dark Core', 'Mass Burst', 'splash'],
      ['Singularity Echo', 'Collapse Chain', 'chain'],
    ],
    meteor: [
      ['Meteor Shower', 'Fragment Rain', 'multi'],
      ['Thermal Crater', 'Burning Impact', 'burn'],
      ['Asteroid Core', 'Wide Cataclysm', 'splash'],
    ],
    antiair: [
      ['Sky Tracker', 'Interceptor Pair', 'multi'],
      ['Radar Dome', 'Extended Lock', 'range'],
      ['Flak Pattern', 'Airburst Mark', 'splash'],
    ],
    healer: [
      ['Repair Matrix', 'Restoration Wave', 'heal'],
      ['Vital Beacon', 'Wide Repair', 'range'],
      ['Emergency Reserve', 'Core Renewal', 'income'],
    ],
    artillery: [
      ['Long Siege', 'Heavy Crater', 'splash'],
      ['Shell Logistics', 'Rapid Barrage', 'multi'],
      ['Bunker Breaker', 'Armor Fracture', 'armor'],
    ],
    soundwave: [
      ['Resonance Field', 'Wide Shockwave', 'splash'],
      ['Frequency Shift', 'Disruptive Pulse', 'slow'],
      ['Harmonic Chain', 'Echo Burst', 'multi'],
    ],
    mirror: [
      ['Reflective Array', 'Beam Split', 'pierce'],
      ['Mirror Alignment', 'Fast Reflection', 'rate'],
      ['Prismatic Return', 'Reflective Mark', 'mark'],
    ],
    portal: [
      ['Rift Aperture', 'Portal Split', 'multi'],
      ['Stable Gate', 'Quick Transit', 'rate'],
      ['Dimensional Snare', 'Rift Chain', 'chain'],
    ],
    summoner: [
      ['Spectral Wing', 'Extra Familiar', 'multi'],
      ['Astral Binding', 'Summon Mark', 'mark'],
      ['Ethereal Swarm', 'Phantom Chain', 'chain'],
    ],
    mech: [
      ['Salvage Foundry', 'Bonus Salvage', 'income'],
      ['Assembly Line', 'Fast Fabrication', 'income'],
      ['Resource Drone', 'Nearby Dividend', 'aura'],
    ],
    missile: [
      ['Guidance Suite', 'Split Guidance', 'multi'],
      ['Blast Chemistry', 'Expanded Warhead', 'splash'],
      ['Barrage Control', 'Lock-On Volley', 'chain'],
    ],
    magnetic: [
      ['Magnetic Flux', 'Polarity Snare', 'slow'],
      ['Coil Resonance', 'Wide Field', 'range'],
      ['Induction Pulse', 'Arc Magnetism', 'chain'],
    ],
    radiation: [
      ['Isotope Blend', 'Lingering Dose', 'poison'],
      ['Contamination Ring', 'Radiant Cloud', 'splash'],
      ['Mutation Mark', 'Exposure Chain', 'mark'],
    ],
    timebomb: [
      ['Delayed Fuse', 'Cluster Timer', 'multi'],
      ['Blast Radius', 'Shock Ring', 'splash'],
      ['Chrono Charge', 'Chain Reaction', 'chain'],
    ],
    swarm: [
      ['Micro Assembly', 'Extra Turret', 'multi'],
      ['Saturation Fire', 'Ricochet Burst', 'chain'],
      ['Hive Logic', 'Target Swarm', 'mark'],
    ],
    flak: [
      ['Skybreaker Shell', 'Airburst Cluster', 'splash'],
      ['Advanced Radar', 'Tracking Lock', 'range'],
      ['Aerial Suppression', 'Twin Flak', 'multi'],
    ],
  };
  const BRANCH_EFFECT = {
    crit: { damage: 1.1, critChance: 0.07 },
    mark: { damage: 1.06, mark: 1 },
    multi: { damage: 1.04, multi: 1 },
    chain: { damage: 1.04, chain: 1 },
    splash: { damage: 1.05, splash: 12 },
    slow: { slow: 0.12 },
    burn: { burn: 4 },
    poison: { poison: 4 },
    pierce: { pierce: 1 },
    armor: { armorPen: 1 },
    range: { range: 1.1 },
    rate: { rate: 1.1 },
    damage: { damage: 1.12 },
    aura: { aura: 0.04 },
    income: { income: 4 },
    heal: { heal: 1 },
  };
  function profileFor(d) {
    let p = TREE_PROFILES[d.id];
    if (p) return p;
    const role = d.role || '';
    const base =
      role === 'support' || role === 'shield' || role === 'repair' || role === 'economy'
        ? ['Network', 'Reactor', 'Command']
        : d.damageType === 'ice'
          ? ['Cryo', 'Glacier', 'Shatter']
          : d.damageType === 'fire'
            ? ['Inferno', 'Fuel', 'Thermal']
            : d.damageType === 'electric'
              ? ['Voltage', 'Conductor', 'Storm']
              : d.damageType === 'poison'
                ? ['Toxin', 'Spore', 'Corrosion']
                : ['Precision', 'Mechanism', 'Specialist'];
    const kinds =
      role === 'economy'
        ? ['income', 'aura', 'heal']
        : role === 'support' || role === 'shield'
          ? ['aura', 'heal', 'income']
          : role === 'antiAir'
            ? ['range', 'multi', 'splash']
            : ['crit', 'rate', 'mark'];
    return [
      [base[0] + ' Calibration', base[0] + ' Mastery', kinds[0]],
      [base[1] + ' System', base[1] + ' Surge', kinds[1]],
      [base[2] + ' Protocol', base[2] + ' Apex', kinds[2]],
    ];
  }
  const TREE_DATA = {};
  TOWERS.forEach((d) => {
    const p = profileFor(d);
    TREE_DATA[d.id] = p.map((entry, i) => ({
      id: 'path' + i,
      name: entry[0],
      capstone: entry[1],
      kind: entry[2],
      levels: [
        {
          name: entry[0],
          description: 'Improve ' + d.name + ' with ' + entry[0].toLowerCase() + '.',
          rank: 1,
        },
        {
          name: entry[1],
          description: 'Unlock ' + entry[1].toLowerCase() + ' and a signature combat effect.',
          rank: 2,
        },
      ],
    }));
  });
  function treeRank(t) {
    t.treeRanks ||= { path0: 0, path1: 0, path2: 0 };
    return t.treeRanks;
  }
  function treeEffects(t) {
    const result = {
      damage: 1,
      rate: 1,
      range: 1,
      critChance: 0,
      mark: 0,
      multi: 0,
      chain: 0,
      splash: 0,
      slow: 0,
      burn: 0,
      poison: 0,
      pierce: 0,
      armorPen: 0,
      aura: 0,
      income: 0,
      heal: 0,
    };
    const ranks = treeRank(t),
      paths = TREE_DATA[t.type] || [];
    paths.forEach((path) => {
      const rank = Math.min(2, ranks[path.id] || 0),
        e = BRANCH_EFFECT[path.kind] || {};
      for (let i = 0; i < rank; i++)
        Object.keys(e).forEach((k) => {
          if (k === 'damage' || k === 'rate' || k === 'range') result[k] *= e[k];
          else result[k] = (result[k] || 0) + e[k];
        });
    });
    return result;
  }
  const oldStats = getTowerStats;
  getTowerStats = function (t) {
    const s = oldStats(t),
      e = treeEffects(t);
    s.damage *= e.damage;
    s.rate *= e.rate;
    s.range *= e.range;
    s.critChance = Math.min(0.75, (s.critChance || 0.04) + e.critChance);
    s.armorPen = (s.armorPen || 0) + e.armorPen;
    s.customTree = e;
    const allies =
      game?.towers?.filter((o) => o.uid !== t.uid && Math.hypot(o.x - t.x, o.y - t.y) < 165) || [];
    let aura = 0;

    for (let i = 0; i < allies.length; i++) {
      const allyAura = treeEffects(allies[i]).aura || 0;

      if (allyAura > aura) {
        aura = allyAura;
      }
    }
    if (aura) {
      s.damage *= 1 + aura;
      s.rate *= 1 + aura;
    }
    return s;
  };
  const oldDamage = applyDamage;
  applyDamage = function (enemy, amount, type, tower = null) {
    if (enemy?.masteryMark > 0 && tower) amount *= 1 + (enemy.masteryMarkPower || 0);
    oldDamage(enemy, amount, type, tower);
  };
  const oldUpdateEnemies = updateEnemies;
  updateEnemies = function (dt) {
    oldUpdateEnemies(dt);
    if (game)
      game.enemies.forEach((e) => {
        if (e.masteryMark > 0) {
          e.masteryMark = Math.max(0, e.masteryMark - dt);
          if (e.masteryMark === 0) e.masteryMarkPower = 0;
        }
      });
  };
  const oldUpgrade = upgradeTower;
  upgradeTower = function (branch) {
    const t = game?.towers.find((x) => x.uid === game.selectedTowerUid);
    const path = (TREE_DATA[t?.type] || []).find((x) => x.id === branch);
    if (!t || !path) {
      oldUpgrade(branch);
      return;
    }
    const ranks = treeRank(t),
      rank = ranks[branch] || 0;
    if (rank >= 2) {
      toast('This mastery branch is complete.', 'bad');
      return;
    }
    const cost = Math.round(
      getTower(t.type).cost * (0.7 + rank * 0.9) + (t.level - 1) * getTower(t.type).cost * 0.12
    );
    if (game.coins < cost) {
      toast('Not enough match credits.', 'bad');
      return;
    }
    game.coins -= cost;
    game.runSpent += cost;
    meta.stats.creditsSpent += cost;
    meta.stats.upgrades++;
    t.invested += cost;
    ranks[branch] = rank + 1;
    t.level++;
    const legacyBranch = branch === 'path0' ? 'damage' : branch === 'path1' ? 'speed' : 'special';
    t.upgrades[legacyBranch] = Math.min(3, (t.upgrades[legacyBranch] || 0) + 1);
    t.advancedUpgrades = { ...t.upgrades };
    if (t.level >= 7 && getTotalTreeRanks(ranks) >= 5 && !t.evolved)
      t.masteryReady = true;
    game.effects.push({
      type: 'upgrade',
      x: t.x,
      y: t.y,
      life: 0.8,
      max: 0.8,
      color: getTower(t.type).color,
    });
    renderCommandPanel();
    syncHud();
    saveMeta();
    toast(path.levels[rank].name + ' researched.', 'good');
    playTone(650, 0.12, 'triangle');
    checkAchievements();
  };
  function buyEvolution() {
    const t = game?.towers.find((x) => x.uid === game.selectedTowerUid);
    if (!t || t.evolved) return;
    const total = getTotalTreeRanks(treeRank(t)),
      cost = Math.round(getTower(t.type).cost * 3.2);
    if (total < 5) {
      toast('Mastery evolution requires five unique tree ranks.', 'bad');
      return;
    }
    if (game.coins < cost) {
      toast('Evolution requires ' + money(cost) + ' match credits.', 'bad');
      return;
    }
    game.coins -= cost;
    game.runSpent += cost;
    meta.stats.creditsSpent += cost;
    t.invested += cost;
    t.evolved = true;
    t.masteryReady = false;
    t.level++;
    t.masteryAbility = true;
    game.effects.push({
      type: 'boss',
      x: t.x,
      y: t.y,
      life: 1,
      max: 1,
      color: getTower(t.type).color,
    });
    renderCommandPanel();
    syncHud();
    saveMeta();
    toast(getTower(t.type).name + ' evolved into its mastery form!', 'good');
    playTone(880, 0.2, 'triangle');
  }
  const oldFire = fireTower;
  fireTower = function (t, dt) {
    const before = t.cooldown;
    oldFire(t, dt);
    const e = treeEffects(t),
      def = getTower(t.type);
    if (t.evolved && t.masteryAbility && !t._masteryCooldown) {
      t._masteryCooldown = 0;
    }
    if (t._masteryCooldown > 0) t._masteryCooldown -= dt;
    if (e.income && game && (!t._treeIncomeTimer || t._treeIncomeTimer <= 0)) {
      t._treeIncomeTimer = 4;
      game.coins += e.income;
      game.floating.push({
        x: t.x,
        y: t.y - 20,
        text: '+' + e.income,
        color: '#ffd16b',
        life: 0.8,
        max: 0.8,
        size: 12,
      });
    } else if (t._treeIncomeTimer) t._treeIncomeTimer -= dt;
    if (e.heal && game && (!t._treeHealTimer || t._treeHealTimer <= 0)) {
      t._treeHealTimer = 6;
      game.lives = Math.min(game.maxLives, game.lives + e.heal);
      syncHud();
    } else if (t._treeHealTimer) t._treeHealTimer -= dt;
    if (!game || before > 0 || t.cooldown <= 0 || t._treeShotTime === game.time) return;
    t._treeShotTime = game.time;
    const target = chooseTarget(t, getTowerStats(t).range);
    if (!target) return;
    if (e.mark) {
      target.masteryMark = Math.max(target.masteryMark || 0, 3);
      target.masteryMarkPower = Math.max(target.masteryMarkPower || 0, 0.08 * e.mark);
    }
    if (e.slow) {
      target.slow = Math.max(target.slow, 1.2 + e.slow);
      target.baseSpeed ??= target.speed;
      target.speed = Math.max(10, target.baseSpeed * (1 - Math.min(0.7, e.slow)));
    }
    if (e.burn) {
      target.burn = Math.max(target.burn || 0, 2.4);
      target.burnDps = Math.max(target.burnDps || 0, e.burn);
    }
    if (e.poison) {
      target.poison = Math.max(target.poison || 0, 3);
      target.poisonDps = Math.max(target.poisonDps || 0, e.poison);
    }
    if (e.splash) {
      game.enemies
        .filter(
          (x) =>
            x.uid !== target.uid &&
            x.hp > 0 &&
            Math.hypot(x.x - target.x, x.y - target.y) < e.splash
        )
        .forEach((x) => applyDamage(x, getTowerStats(t).damage * 0.35, 'explosive', t));
    }
    if (e.chain) {
      const second = game.enemies
        .filter(
          (x) =>
            x.uid !== target.uid && x.hp > 0 && Math.hypot(x.x - target.x, x.y - target.y) < 110
        )
        .sort(
          (a, b) =>
            Math.hypot(a.x - target.x, a.y - target.y) - Math.hypot(b.x - target.x, b.y - target.y)
        )[0];
      if (second) applyDamage(second, getTowerStats(t).damage * 0.32, 'electric', t);
    }
    if (e.multi) {
      const second = game.enemies
        .filter(
          (x) =>
            x.uid !== target.uid &&
            x.hp > 0 &&
            Math.hypot(x.x - t.x, x.y - t.y) <= getTowerStats(t).range
        )
        .sort((a, b) => b.progress - a.progress)[0];
      if (second) applyDamage(second, getTowerStats(t).damage * 0.38, def.damageType, t);
    }
    if (e.pierce) {
      const hits = game.enemies
        .filter(
          (x) =>
            x.uid !== target.uid &&
            x.hp > 0 &&
            pointSegmentDistance(x.x, x.y, t.x, t.y, target.x, target.y) < Math.max(12, x.radius)
        )
        .slice(0, e.pierce);
      hits.forEach((x) => applyDamage(x, getTowerStats(t).damage * 0.45, def.damageType, t));
    }
    if (t.evolved && t.masteryAbility && t._masteryCooldown <= 0) {
      t._masteryCooldown = 8;
      applyDamage(target, getTowerStats(t).damage * 0.75, def.damageType, t);
      if (VFX?.burst) VFX.burst(t.x, t.y, def.color, true);
    }
  };
  const oldRenderCommand =
    (typeof VUI !== 'undefined' && VUI.original?.renderCommandPanel) || renderCommandPanel;
  renderCommandPanel = function () {
    oldRenderCommand();
    const t = game?.towers.find((x) => x.uid === game.selectedTowerUid),
      body = document.getElementById('command-body');
    const panel = body?.closest('.command-panel');
    if (!body || !panel) return;
    if (!t) {
      body.classList.remove('tower-upgrade-console');
      panel.classList.remove('tower-upgrades-open');
      const heading = panel.querySelector('.panel-heading h3');
      if (heading) heading.textContent = 'Command panel';
      const label = panel.querySelector('.panel-heading span');
      if (label) label.textContent = 'Unit intel';
      return;
    }
    const def = getTower(t.type),
      stats = getTowerStats(t),
      paths = TREE_DATA[t.type] || [],
      ranks = treeRank(t);
    const total = getTotalTreeRanks(ranks),
      evolutionCost = Math.round(def.cost * 3.2);
    const branches = paths
      .map((path) => {
        const rank = ranks[path.id] || 0;
        const price = Math.round(def.cost * (0.7 + rank * 0.9) + (t.level - 1) * def.cost * 0.12);
        const next = path.levels[rank];
        return (
          '<article class="mastery-branch"><div class="mastery-branch-head"><strong>' +
          path.name +
          '</strong><span>' +
          rank +
          '/2</span></div><p>' +
          (next ? next.description : 'Branch mastered: ' + path.capstone + '.') +
          '</p><div class="mastery-track"><i style="width:' +
          rank * 50 +
          '%"></i></div><button class="button ' +
          (rank >= 2 ? 'secondary' : 'primary') +
          ' mastery-buy" data-action="tower-tree-upgrade" data-tree-path="' +
          path.id +
          '" ' +
          (rank >= 2 || game.coins < price ? 'disabled' : '') +
          '>' +
          (rank >= 2 ? 'MASTERED' : '◈ ' + price + ' · ' + (rank === 0 ? 'RESEARCH' : 'CAPSTONE')) +
          '</button></article>'
        );
      })
      .join('');
    const legacy = ['damage', 'speed', 'special']
      .map((branch) => {
        const level = t.upgrades[branch] || 0,
          price = upgradeCost(t, branch);
        const title =
          branch === 'damage'
            ? 'Weapon output'
            : branch === 'speed'
              ? 'Cycling system'
              : 'Special system';
        return (
          '<div class="upgrade-choice"><div><b>' +
          title +
          ' · ' +
          level +
          '/3</b><small>' +
          upgradeDescription(branch, level) +
          '</small></div><button class="button ' +
          (level >= 3 ? 'secondary' : 'primary') +
          '" data-action="upgrade" data-branch="' +
          branch +
          '" ' +
          (level >= 3 || game.coins < price ? 'disabled' : '') +
          '>' +
          (level >= 3 ? 'MAX' : '◈ ' + price) +
          '</button></div>'
        );
      })
      .join('');
    const sale = Math.floor(t.invested * getRefundRate());
    body.innerHTML =
      '<section class="tower-upgrade-identity">' +
      '<div class="upgrade-section-kicker">SELECTED PLATFORM</div>' +
      '<div class="upgrade-preview-wrap"><canvas class="upgrade-preview" width="180" height="136" aria-label="' +
      def.name +
      ' vehicle preview"></canvas></div>' +
      '<h2>' +
      def.name +
      '</h2><div class="upgrade-identity-meta"><span>LEVEL ' +
      t.level +
      '</span><span>' +
      def.category.toUpperCase() +
      '</span></div>' +
      '<div class="upgrade-progress-label"><span>Mastery progression</span><b>' +
      total +
      '/5</b></div><div class="upgrade-progress-track"><i style="width:' +
      Math.min(100, (total / 5) * 100) +
      '%"></i></div>' +
      '<p class="upgrade-progression-note">' +
      (t.evolved
        ? 'Evolution unlocked and active.'
        : total >= 5
          ? 'Evolution requirements met.'
          : 'Research ' +
            (5 - total) +
            ' more branch rank' +
            (5 - total === 1 ? '' : 's') +
            ' to unlock evolution.') +
      '</p>' +
      '<div class="upgrade-mini-stat"><span>Credits invested</span><b>' +
      money(t.invested) +
      '</b></div>' +
      '<div class="upgrade-mini-stat"><span>Evolution status</span><b>' +
      (t.evolved ? 'ACTIVE' : total >= 5 ? 'READY' : 'LOCKED') +
      '</b></div>' +
      '</section>' +
      '<section class="tower-upgrade-paths"><div class="upgrade-section-heading"><div><span class="upgrade-section-kicker">RESEARCH TREE</span><h3>Signature upgrades</h3></div><span class="upgrade-rank-pill">' +
      total +
      '/6 RANKS</span></div>' +
      '<div class="mastery-branches">' +
      branches +
      '</div>' +
      '<div class="upgrade-section-heading legacy-upgrade-heading"><div><span class="upgrade-section-kicker">FIELD MODIFICATIONS</span><h3>Core upgrades</h3></div></div>' +
      '<div class="upgrade-list">' +
      legacy +
      '</div>' +
      '</section>' +
      '<section class="tower-upgrade-intel"><div class="upgrade-section-kicker">PLATFORM INTEL</div><h3>Combat statistics</h3>' +
      '<div class="upgrade-stat-grid"><div><span>Damage</span><b>' +
      Math.round(stats.damage) +
      '</b></div><div><span>Fire rate</span><b>' +
      stats.rate.toFixed(2) +
      '/s</b></div><div><span>Range</span><b>' +
      Math.round(stats.range) +
      '</b></div><div><span>Sale value</span><b>' +
      money(sale) +
      '</b></div></div>' +
      '<p class="upgrade-description">' +
      def.description +
      '</p><div class="upgrade-trait"><span>SPECIAL SYSTEM</span><b>' +
      def.special +
      '</b></div>' +
      '<div class="upgrade-trait"><span>TARGETING MODE</span><b>' +
      t.targeting +
      '</b></div>' +
      '<button class="button secondary full upgrade-target-button" data-action="targeting">Change targeting ↻</button>' +
      '<div class="upgrade-evolution-card mastery-evolution"><div><b>' +
      (t.evolved ? 'EVOLUTION ACTIVE' : 'NEXT EVOLUTION') +
      '</b><small>' +
      (t.evolved
        ? 'Advanced vehicle form and periodic signature strike.'
        : 'Five research ranks required · ' + money(evolutionCost) + ' credits.') +
      '</small></div><button class="button ' +
      (t.evolved ? 'secondary' : 'primary') +
      '" data-action="tower-evolve" ' +
      (t.evolved || total < 5 || game.coins < evolutionCost ? 'disabled' : '') +
      '>' +
      (t.evolved ? 'EVOLVED' : '◈ ' + money(evolutionCost)) +
      '</button></div>' +
      '<button class="button danger full upgrade-sell-button" data-action="sell-tower">Sell platform · ' +
      money(sale) +
      '</button>' +
      '</section>';
    body.classList.add('tower-upgrade-console');
    panel.classList.add('tower-upgrades-open');
    const heading = panel.querySelector('.panel-heading h3');
    if (heading) heading.textContent = 'Tower Upgrades';
    const label = panel.querySelector('.panel-heading span');
    if (label) label.textContent = 'Vehicle management';
    const preview = body.querySelector('.upgrade-preview');
    if (preview && typeof VFX !== 'undefined') {
      const c = preview.getContext('2d');
      c.clearRect(0, 0, preview.width, preview.height);
      c.save();
      c.translate(90, 68);
      c.scale(1.7, 1.7);
      VFX.drawTower(c, {
        ...t,
        x: 0,
        y: 0,
        uid: -999,
        rotation: 0,
        _vfx: { recoil: 0, heat: 0, flash: 0 },
      });
      c.restore();
    }
  };
  const oldRenderList =
    (typeof VUI !== 'undefined' && VUI.original?.renderTowerList) || renderTowerList;
  renderTowerList = function () {
    oldRenderList();
    const list = document.getElementById('tower-list');
    if (!list) return;
    list.querySelectorAll('.tower-option').forEach((b) => {
      const d = getTower(b.dataset.tower);
      if (!d) return;
      b.title = d.name + ' · ' + (TREE_DATA[d.id]?.map((p) => p.name).join(' / ') || 'Mastery');
      const icon = b.querySelector('.mini-icon');
      if (icon && typeof VFX !== 'undefined' && !icon.querySelector('canvas')) {
        icon.textContent = '';
        const cv = document.createElement('canvas');
        cv.width = 64;
        cv.height = 64;
        cv.setAttribute('aria-hidden', 'true');
        icon.appendChild(cv);
        const c = cv.getContext('2d');
        c.translate(32, 31);
        c.scale(0.92, 0.92);
        VFX.drawTower(c, {
          type: d.id,
          uid: -77,
          x: 0,
          y: 0,
          level: 1,
          rotation: 0,
          upgrades: { damage: 0, speed: 0, special: 0 },
          treeRanks: { path0: 0, path1: 0, path2: 0 },
        });
      }
    });
  };
  const oldRenderGame = (typeof VUI !== 'undefined' && VUI.original?.renderGame) || renderGame;
  renderGame = function () {
    oldRenderGame();
    const group = document.querySelector('.battle-controls .control-group');
    if (group && !group.querySelector('[data-action="mobile-build-toggle"]')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'button ghost small mobile-build-toggle';
      b.dataset.action = 'mobile-build-toggle';
      b.textContent = '▦ Build / Shop';
      b.setAttribute('aria-expanded', 'true');
      group.prepend(b);
    }
  };
  // Keep the visual UI decorator chain pointed at the mastery-aware renderers.
  if (typeof VUI !== 'undefined' && VUI.original) {
    VUI.original.renderCommandPanel = renderCommandPanel;
    VUI.original.renderTowerList = renderTowerList;
    VUI.original.renderGame = renderGame;
  }
  app.addEventListener(
    'click',
    (e) => {
      const toggle = e.target.closest('[data-action="mobile-build-toggle"]');
      if (toggle) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const panel = document.querySelector('.game-panel');
        if (panel) {
          const hidden = panel.classList.toggle('floating-build-hidden');
          toggle.setAttribute('aria-expanded', String(!hidden));
          toggle.textContent = hidden ? '▦ Show towers' : '▦ Build / Shop';
        }
        return;
      }
      const upgrade = e.target.closest('[data-action="tower-tree-upgrade"]');
      if (upgrade) {
        e.preventDefault();
        e.stopImmediatePropagation();
        upgradeTower(upgrade.dataset.treePath);
        return;
      }
      const evolve = e.target.closest('[data-action="tower-evolve"]');
      if (evolve) {
        e.preventDefault();
        e.stopImmediatePropagation();
        buyEvolution();
        return;
      }
      const build = e.target.closest('[data-action="select-build"]');
      if (build && document.body.classList.contains('visual-mobile')) {
        document.querySelector('.game-panel')?.classList.add('floating-build-active');
      }
    },
    true
  );
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('[data-action="deselect"]') || e.target.closest('.visual-command-close'))
        document.querySelector('.game-panel')?.classList.remove('floating-build-active');
    },
    true
  );
  /* Add recognizable per-enemy silhouettes and visible animation accents on top of the base model. */
  if (typeof VFX !== 'undefined') {
    const drawEnemyBase = VFX.drawEnemy.bind(VFX);
    VFX.drawEnemy = function (c, e) {
      drawEnemyBase(c, e);
      const d = ENEMIES[e.type] || ENEMIES.grunt,
        r = Math.max(7, e.radius || 10),
        phase = this.time * 7 + (e.uid || 0);
      c.save();
      c.translate(e.x, e.y + Math.sin(phase) * 1.1);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const color = e.flash > 0 ? '#fff' : d.color || '#a8d9e8';
      c.strokeStyle = color;
      c.fillStyle = color;
      c.lineWidth = Math.max(1.5, r * 0.16);
      if (['runner', 'mini', 'micro_interceptor', 'grunt'].includes(e.type)) {
        for (let side of [-1, 1]) {
          const swing = Math.sin(phase * 1.4) * r * 0.42;
          c.beginPath();
          c.moveTo(side * r * 0.25, r * 0.3);
          c.lineTo(side * r * 0.5 + swing, r * 0.78);
          c.lineTo(side * r * 0.7 - swing, r * 1.05);
          c.stroke();
          c.beginPath();
          c.moveTo(side * r * 0.25, -r * 0.15);
          c.lineTo(side * r * 0.65, -r * 0.45);
          c.stroke();
        }
        c.fillStyle = '#172638';
        c.beginPath();
        c.ellipse(0, -r * 0.35, r * 0.3, r * 0.22, 0, 0, Math.PI * 2);
        c.fill();
      } else if (['brute', 'boss', 'juggernaut', 'mechguard', 'iron_colossus'].includes(e.type)) {
        c.fillStyle = '#62798d';
        for (let side of [-1, 1]) {
          c.fillRect(side * r * 0.72 - r * 0.16, -r * 0.5, r * 0.32, r * 0.9);
          c.strokeRect(side * r * 0.72 - r * 0.16, -r * 0.5, r * 0.32, r * 0.9);
        }
        c.strokeStyle = '#ffc779';
        c.beginPath();
        c.moveTo(-r * 0.65, r * 0.15);
        c.lineTo(-r * 0.3, r * 0.5);
        c.lineTo(r * 0.35, r * 0.5);
        c.lineTo(r * 0.65, r * 0.15);
        c.stroke();
      } else if (d.flying || ['flyer', 'drone', 'micro_interceptor'].includes(e.type)) {
        const rotor = Math.sin(this.time * 18) * r * 0.12;
        c.strokeStyle = '#d8f6ff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-r * 1.4, -r * 0.6);
        c.lineTo(-r * 0.55, -r * 0.2);
        c.moveTo(r * 1.4, -r * 0.6);
        c.lineTo(r * 0.55, -r * 0.2);
        c.stroke();
        c.beginPath();
        c.moveTo(-r * 1.65, -r * 0.65 + rotor);
        c.lineTo(-r * 1.05, -r * 0.65 - rotor);
        c.moveTo(r * 1.05, -r * 0.65 - rotor);
        c.lineTo(r * 1.65, -r * 0.65 + rotor);
        c.stroke();
      } else if (['healer', 'medic', 'field_medic'].includes(e.type)) {
        c.strokeStyle = '#9dffe0';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(0, 0, r * 0.85, this.time * 2, this.time * 2 + Math.PI * 1.5);
        c.stroke();
        c.fillStyle = '#e5fff4';
        c.fillRect(-r * 0.12, -r * 0.55, r * 0.24, r * 1.1);
        c.fillRect(-r * 0.55, -r * 0.12, r * 1.1, r * 0.24);
      } else if (['shield', 'shielded', 'elite_shield'].includes(e.type)) {
        c.strokeStyle = 'rgba(106,226,255,.9)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-r * 1.1, 0);
        c.lineTo(-r * 0.7, -r * 0.8);
        c.lineTo(r * 0.7, -r * 0.8);
        c.lineTo(r * 1.1, 0);
        c.lineTo(r * 0.7, r * 0.8);
        c.lineTo(-r * 0.7, r * 0.8);
        c.closePath();
        c.stroke();
      } else if (['splitter', 'splitterling', 'mini'].includes(e.type)) {
        c.strokeStyle = '#ffd5ec';
        c.beginPath();
        c.moveTo(-r * 0.3, -r * 0.5);
        c.lineTo(-r * 0.9, -r * 0.95);
        c.moveTo(r * 0.3, -r * 0.5);
        c.lineTo(r * 0.9, -r * 0.95);
        c.stroke();
      } else if (['invisible', 'stalker', 'phase'].includes(e.type)) {
        c.globalAlpha = 0.7;
        c.strokeStyle = '#d8c8ff';
        c.setLineDash([3, 2]);
        c.beginPath();
        c.ellipse(0, 0, r * 1.35, r * 0.95, 0, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = 'rgba(214,197,255,.24)';
        c.beginPath();
        c.arc(0, 0, r * 0.45, 0, Math.PI * 2);
        c.fill();
      }
      /* Per-type animated silhouette details: each enemy ID produces its own crest and appendage layout. */
      const enemyTypeName = String(e.type || 'grunt');
      let signature = 0;

      for (let i = 0; i < enemyTypeName.length; i++) {
        signature += enemyTypeName.charCodeAt(i);
      }
      const count = 2 + (signature % 4),
        spin = phase * 0.12 + (signature % 9) * 0.2;
      c.strokeStyle = color;
      c.fillStyle = color;
      c.lineWidth = Math.max(1.3, r * 0.13);
      for (let i = 0; i < count; i++) {
        const a = spin + (i * Math.PI * 2) / count,
          reach = r * (0.85 + (i % 3) * 0.18),
          x = Math.cos(a) * reach,
          y = Math.sin(a) * reach;
        c.globalAlpha = 0.82;
        c.beginPath();
        c.moveTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42);
        c.lineTo(x, y);
        c.stroke();
        c.globalAlpha = 0.92;
        c.beginPath();
        if ((signature + i) % 3 === 0) {
          c.moveTo(x, y - r * 0.12);
          c.lineTo(x + r * 0.2, y + r * 0.18);
          c.lineTo(x - r * 0.2, y + r * 0.18);
          c.closePath();
          c.fill();
        } else if ((signature + i) % 3 === 1) {
          c.arc(x, y, r * 0.12, 0, Math.PI * 2);
          c.fill();
        } else {
          c.rect(x - r * 0.13, y - r * 0.13, r * 0.26, r * 0.26);
          c.fill();
        }
      }
      c.globalAlpha = 0.9;
      c.fillStyle = '#f3fbff';
      c.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k * Math.PI * 2) / 5,
          rr = k % 2 ? r * 0.16 : r * 0.32;
        if (k === 0) c.moveTo(Math.cos(a) * rr, -r * 0.28 + Math.sin(a) * rr);
        else c.lineTo(Math.cos(a) * rr, -r * 0.28 + Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
      if (e.masteryMark > 0) {
        c.globalAlpha = 0.8;
        c.strokeStyle = '#ffe08a';
        c.lineWidth = 2;
        c.setLineDash([2, 3]);
        c.beginPath();
        c.arc(0, 0, r + 8 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
      }
      c.restore();
    };
  }
  /* Rank pips and evolved hardware make purchased mastery visible on the battlefield. */
  if (typeof VFX !== 'undefined') {
    const drawTowerBase = VFX.drawTower.bind(VFX);
    VFX.drawTower = function (c, t) {
      drawTowerBase(c, t);
      const ranks = treeRank(t),
        total = getTotalTreeRanks(ranks),
        d = getTower(t.type);
      c.save();
      c.translate(t.x, t.y);
      if (total) {
        for (let i = 0; i < 3; i++) {
          const rank = ranks['path' + i] || 0,
            a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
          c.fillStyle = rank ? d.color : 'rgba(132,177,205,.35)';
          c.strokeStyle = rank ? '#efffff' : 'rgba(132,177,205,.4)';
          c.lineWidth = 1;
          c.beginPath();
          c.arc(Math.cos(a) * 22, Math.sin(a) * 22, 3.3 + rank * 0.5, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }
      }
      if (t.evolved) {
        c.strokeStyle = d.color;
        c.lineWidth = 2;
        c.shadowColor = d.color;
        c.shadowBlur = 12;
        c.beginPath();
        c.moveTo(-15, -20);
        c.lineTo(-7, -30);
        c.lineTo(0, -23);
        c.lineTo(7, -30);
        c.lineTo(15, -20);
        c.stroke();
        c.fillStyle = d.color;
        c.beginPath();
        c.arc(0, -25, 3.5, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }
      c.restore();
    };
  }

  window.TOWER_MASTERY_TREES = TREE_DATA;
})();
