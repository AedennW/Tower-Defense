function applyDamage(enemy, amount, type, tower = null) {
  if (!enemy || enemy.hp <= 0) return;
  const def = ENEMIES[enemy.type];
  let damage = amount;
  if (type === 'physical') damage = Math.max(1, damage - enemy.armor);
  if (type === 'explosive') damage *= enemy.type === 'brute' || enemy.type === 'boss' ? 1.12 : 1;
  if (type === 'energy' && enemy.type === 'shield') damage *= 1.35;
  if (type === 'poison') damage = Math.max(1, damage - enemy.armor * 0.25);
  if (type === 'fire' && enemy.type === 'brute') damage *= 0.9;
  if (enemy.shield > 0) {
    const absorbed = Math.min(enemy.shield, damage);
    enemy.shield -= absorbed;
    damage -= absorbed;
  }
  if (damage > 0) {
    enemy.hp -= damage;
    game.runDamage += damage;
    meta.stats.damage += damage;
    enemy.flash = 0.1;
    if (meta.settings.damageNumbers) {
      game.floating.push({
        x: enemy.x + (Math.random() * 12 - 6),
        y: enemy.y - 14,
        text: `${Math.round(damage)}`,
        color:
          type === 'critical'
            ? '#ffe18d'
            : type === 'ice'
              ? '#8be4ff'
              : type === 'fire'
                ? '#ff9864'
                : '#f1f8ff',
        life: 0.72,
        max: 0.72,
        size: type === 'critical' ? 14 : 10,
      });
    }
  }
  if (type === 'ice' && tower) {
    enemy.slow = Math.max(enemy.slow, 1.8);
    enemy.speed = Math.max(12, enemy.speed);
  }
  if (enemy.hp <= 0) killEnemy(enemy);
}
function killEnemy(enemy) {
  if (enemy.hp <= 0 && !enemy.alive) return;
  enemy.alive = false;
  enemy.hp = 0;
  game.coins += enemy.reward;
  game.runKills++;
  meta.stats.kills++;
  meta.stats.creditsEarned += enemy.reward;
  if (enemy.boss) {
    meta.stats.bosses++;
    game.floating.push({
      x: enemy.x,
      y: enemy.y - 28,
      text: 'BOSS DOWN!',
      color: '#ffe08a',
      life: 1.2,
      max: 1.2,
      size: 17,
    });
    playTone(140, 0.35, 'sawtooth');
  }
  game.floating.push({
    x: enemy.x,
    y: enemy.y - 11,
    text: `+${enemy.reward}`,
    color: '#ffd16b',
    life: 0.9,
    max: 0.9,
    size: 11,
  });
  game.effects.push({
    type: 'burst',
    x: enemy.x,
    y: enemy.y,
    life: 0.38,
    max: 0.38,
    color: ENEMIES[enemy.type].color,
  });
  if (enemy.type === 'splitter') {
    for (let i = 0; i < 2; i++)
      game.enemies.push({
        ...enemy,
        uid: nextEntityId++,
        type: 'mini',
        hp: ENEMIES.mini.hp,
        maxHp: ENEMIES.mini.hp,
        speed: ENEMIES.mini.speed,
        armor: 0,
        reward: ENEMIES.mini.reward,
        boss: false,
        alive: true,
        x: enemy.x + (i ? 7 : -7),
        y: enemy.y + (i ? 6 : -6),
        waypoint: enemy.waypoint,
        progress: enemy.progress,
        slow: 0,
        burn: 0,
        poison: 0,
      });
  }
  checkAchievements();
}
function updateProjectiles(dt) {
  for (let i = game.projectiles.length - 1; i >= 0; i--) {
    const p = game.projectiles[i];
    p.life -= dt;
    const target = game.enemies.find((e) => e.uid === p.target && e.hp > 0);
    if (target) {
      p.lastX = target.x;
      p.lastY = target.y;
    }
    const dx = p.lastX - p.x,
      dy = p.lastY - p.y,
      dist = Math.hypot(dx, dy),
      step = p.speed * dt;
    if (dist <= step + 7 || p.life <= 0) {
      const impactX = p.lastX,
        impactY = p.lastY;
      if (p.splash > 0) {
        for (const enemy of game.enemies) {
          const d = Math.hypot(enemy.x - impactX, enemy.y - impactY);
          if (d <= p.splash)
            applyDamage(
              enemy,
              p.damage * (1 - (d / p.splash) * 0.32),
              p.damageType,
              game.towers.find((t) => t.uid === p.from)
            );
        }
        game.effects.push({
          type: 'burst',
          x: impactX,
          y: impactY,
          life: 0.3,
          max: 0.3,
          color: p.color,
        });
      } else if (target) {
        applyDamage(
          target,
          p.damage,
          p.damageType,
          game.towers.find((t) => t.uid === p.from)
        );
        if (p.pierce > 0) {
          const second = game.enemies
            .filter(
              (e) =>
                e.uid !== target.uid && e.hp > 0 && Math.hypot(e.x - impactX, e.y - impactY) < 34
            )
            .sort(
              (a, b) =>
                Math.hypot(a.x - impactX, a.y - impactY) - Math.hypot(b.x - impactX, b.y - impactY)
            )[0];
          if (second)
            applyDamage(
              second,
              p.damage * 0.55,
              p.damageType,
              game.towers.find((t) => t.uid === p.from)
            );
        }
        if (p.slow && target.hp > 0) {
          target.slow = Math.max(target.slow, p.slow || 1.8);
          target.baseSpeed ??= target.speed;
          target.speed = Math.max(12, target.baseSpeed * 0.53);
        }
        if (p.poison && target.hp > 0) {
          target.poison = 3;
          target.poisonDps = p.poison;
        }
      }
      game.projectiles.splice(i, 1);
      continue;
    }
    p.x += (dx / dist) * step;
    p.y += (dy / dist) * step;
  }
}
function updateEnemies(dt) {
  for (let i = game.enemies.length - 1; i >= 0; i--) {
    const e = game.enemies[i];
    if (e.hp <= 0) {
      game.enemies.splice(i, 1);
      continue;
    }
    const def = ENEMIES[e.type];
    if (e.burn > 0) {
      e.burn -= dt;
      applyDamage(e, e.burnDps * dt, 'fire');
    }
    if (e.poison > 0) {
      e.poison -= dt;
      applyDamage(e, e.poisonDps * dt, 'poison');
    }
    if (e.hp <= 0) {
      game.enemies.splice(i, 1);
      continue;
    }
    if (e.regeneration && e.hp > 0) e.hp = Math.min(e.maxHp, e.hp + e.regeneration * dt);
    if (e.type === 'healer' && Math.random() < dt * 1.4) {
      for (const other of game.enemies) {
        if (other.uid !== e.uid && Math.hypot(other.x - e.x, other.y - e.y) < 85)
          other.hp = Math.min(other.maxHp, other.hp + 10);
      }
    }
    if (e.slow > 0) {
      e.slow -= dt;
      e.speed = Math.max(12, (e.baseSpeed || def.speed) * (e.slow > 0 ? 0.53 : 1));
    } else if (e.baseSpeed) {
      e.speed = e.baseSpeed;
    }
    e.flash = Math.max(0, e.flash - dt);
    const path = game.map.path;
    const target = path[e.waypoint];
    if (!target) {
      game.lives--;
      game.enemies.splice(i, 1);
      game.effects.push({
        type: 'leak',
        x: WORLD.width - 10,
        y: e.y,
        life: 0.45,
        max: 0.45,
        color: '#ff667e',
      });
      if (game.lives <= 0) {
        endGame(false);
        return;
      }
      continue;
    }
    const dx = target[0] - e.x,
      dy = target[1] - e.y,
      dist = Math.hypot(dx, dy),
      step = e.speed * dt * (e.boss ? 0.92 : 1);
    if (dist <= step + 1) {
      e.x = target[0];
      e.y = target[1];
      e.waypoint++;
      e.progress += dist;
    } else {
      e.x += (dx / dist) * step;
      e.y += (dy / dist) * step;
      e.progress += step;
    }
    if (e.boss && e.hp < e.maxHp * 0.5 && e.phase === 1) {
      e.phase = 2;
      e.speed *= 1.28;
      game.floating.push({
        x: e.x,
        y: e.y - 35,
        text: 'COLOSSUS ENRAGED',
        color: '#ff7188',
        life: 1.3,
        max: 1.3,
        size: 15,
      });
      game.shake = 0.22;
    }
  }
}
