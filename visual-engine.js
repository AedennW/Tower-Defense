/* TOWER DEFENSE ULTIMATE — procedural visual engine.
   Retains the existing game data and simulation; replaces only presentation and input scaling. */
const VFX = {
  quality: 'high',
  camera: { scale: 1, x: 0, y: 0, targetScale: 1, targetX: 0, targetY: 0, lastFrame: 0 },
  cameraGame: null,
  zoomLimits: { min: 0.78, max: 1.85 },
  particles: [],
  pool: [],
  maxParticles: 620,
  colors: {
    meadow: ['#183e34', '#285a42', '#6d9660', '#9ac875'],
    dunes: ['#503a2b', '#785438', '#b98b56', '#dcb67a'],
    neon: ['#091b32', '#152d48', '#27556d', '#52a9b9'],
    frozen: ['#25475a', '#47758d', '#8fc4d5', '#d6f3f7'],
    volcanic: ['#211f27', '#3d3537', '#765247', '#da7951'],
    alien: ['#153c38', '#26645a', '#6a9d72', '#a7cf86'],
    haunted: ['#172c2c', '#294a43', '#597365', '#8a9b78'],
    space: ['#111b35', '#1b3151', '#354d70', '#6b83a7'],
  },
  cache: new Map(),
  decorationCache: new Map(),
  time: 0,
  lastEmit: 0,
  combo: 0,
  comboTimer: 0,
  screenFlash: 0,
  pointerIds: new Map(),
  gesture: null,
  canvas: null,
  attached: false,
  qualityScale: { low: 0.2, medium: 0.48, high: 1, ultra: 1.5 },
  settings: {
    shadows: true,
    ambient: true,
    glow: true,
    trails: true,
    background: true,
    autoQuality: false,
  },
  seeded(seed) {
    let n = seed >>> 0;
    return () => {
      n = (n * 1664525 + 1013904223) >>> 0;
      return n / 4294967296;
    };
  },
  preset() {
    return this.qualityScale[this.quality] || 1;
  },
  init() {
    meta.settings.graphicsQuality ||= 'high';
    Object.assign(meta.settings, {
      visualParticles: meta.settings.visualParticles ?? 0.85,
      visualShadows: meta.settings.visualShadows ?? true,
      visualAmbient: meta.settings.visualAmbient ?? true,
      visualGlow: meta.settings.visualGlow ?? true,
      visualTrails: meta.settings.visualTrails ?? true,
      visualBackground: meta.settings.visualBackground ?? true,
      visualAutoQuality: meta.settings.visualAutoQuality ?? false,
    });
    this.quality = meta.settings.graphicsQuality;
    this.settings.shadows = meta.settings.visualShadows;
    this.settings.ambient = meta.settings.visualAmbient;
    this.settings.glow = meta.settings.visualGlow;
    this.settings.trails = meta.settings.visualTrails;
    this.settings.background = meta.settings.visualBackground;
    this.settings.autoQuality = meta.settings.visualAutoQuality;
  },
  palette(map) {
    const id = map?.id || 'meadow';
    if (id === 'meadow') return this.colors.meadow;
    if (id === 'dunes') return this.colors.dunes;
    if (id === 'neon') return this.colors.neon;
    if (id === 'frozen') return this.colors.frozen;
    if (id === 'volcanic') return this.colors.volcanic;
    if (id === 'alien') return this.colors.alien;
    if (id === 'haunted') return this.colors.haunted;
    if (id === 'space') return this.colors.space;
    const biome = (map?.biome || '').toLowerCase();
    if (biome.includes('frozen')) return this.colors.frozen;
    if (biome.includes('volcan')) return this.colors.volcanic;
    if (biome.includes('alien')) return this.colors.alien;
    if (biome.includes('haunted')) return this.colors.haunted;
    if (biome.includes('space')) return this.colors.space;
    return this.colors.meadow;
  },
  pathList(map) {
    return map?.paths?.length ? map.paths : [map?.path || []];
  },
  onPath(x, y, map, pad = 75) {
    return this.pathList(map).some((path) =>
      path.some(
        (p, i) =>
          i < path.length - 1 &&
          pointSegmentDistance(x, y, p[0], p[1], path[i + 1][0], path[i + 1][1]) < pad
      )
    );
  },
  createGround(map) {
    const key =
      (map.id || 'custom') +
      '|' +
      (map.terrain || []).map((x) => x.x + ',' + x.y + ',' + x.type).join(';') +
      '|' +
      this.quality;
    if (this.cache.has(key)) return this.cache.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 560;
    const c = canvas.getContext('2d');
    const p = this.palette(map),
      g = c.createLinearGradient(0, 0, 900, 560);
    g.addColorStop(0, p[0]);
    g.addColorStop(0.45, p[1]);
    g.addColorStop(1, p[2]);
    c.fillStyle = g;
    c.fillRect(0, 0, 900, 560);
    const mapId = String(map.id || 'custom');
    let mapSeed = 0;

    for (let i = 0; i < mapId.length; i++) {
      mapSeed += mapId.charCodeAt(i);
    }

    const rand = this.seeded(mapSeed + 71);
    if (this.settings.background !== false) {
      for (let i = 0; i < 460; i++) {
        const x = rand() * 900,
          y = rand() * 560,
          r = 5 + rand() * 27;
        if (this.onPath(x, y, map, 64)) continue;
        c.globalAlpha = 0.025 + rand() * 0.045;
        c.fillStyle = [p[3], p[0], '#d4e9d2', '#080f1d'][Math.floor(rand() * 4)];
        c.beginPath();
        c.ellipse(x, y, r * (0.7 + rand()), r * 0.34, rand() * Math.PI, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 85; i++) {
        const x = rand() * 900,
          y = rand() * 560;
        if (this.onPath(x, y, map, 66)) continue;
        c.globalAlpha = 0.035 + rand() * 0.045;
        c.strokeStyle = rand() > 0.5 ? p[3] : p[0];
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(x, y, 22 + rand() * 45, 8 + rand() * 18, rand() * Math.PI, 0, Math.PI * 2);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    this.drawBiomeLandmarks(c, map, rand);
    (map.terrain || []).forEach((cell) => this.drawTerrainCell(c, cell));
    if (this.settings.ambient !== false && this.quality !== 'low') {
      const ambient = c.createRadialGradient(450, 245, 20, 450, 245, 620);
      ambient.addColorStop(0, 'rgba(255,255,255,0)');
      ambient.addColorStop(1, 'rgba(2,8,18,.32)');
      c.fillStyle = ambient;
      c.fillRect(0, 0, 900, 560);
    }
    this.cache.set(key, canvas);
    if (this.cache.size > 10) this.cache.delete(this.cache.keys().next().value);
    return canvas;
  },
  drawBiomeLandmarks(c, map, rand) {
    const id = map.id || '',
      biome = (map.biome || '').toLowerCase();
    if (['meadow', 'alien', 'haunted'].includes(id)) {
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const path = new Path2D();
      path.moveTo(-20, 475);
      path.bezierCurveTo(120, 430, 165, 540, 300, 485);
      path.bezierCurveTo(430, 430, 500, 535, 625, 480);
      path.bezierCurveTo(735, 435, 810, 495, 930, 445);
      c.strokeStyle = 'rgba(4,22,34,.3)';
      c.lineWidth = 31;
      c.stroke(path);
      c.strokeStyle = id === 'alien' ? '#277f83' : id === 'haunted' ? '#304e50' : '#245f77';
      c.lineWidth = 25;
      c.stroke(path);
      c.strokeStyle = 'rgba(142,224,232,.36)';
      c.lineWidth = 3;
      c.setLineDash([18, 25]);
      c.stroke(path);
      c.setLineDash([]);
      for (let i = 0; i < 8; i++) {
        const x = 35 + i * 112,
          y = 464 + Math.sin(i * 1.5) * 24;
        c.fillStyle = 'rgba(188,238,240,.2)';
        c.beginPath();
        c.ellipse(x, y, 18, 3, 0.1, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    if (id === 'space') {
      c.save();
      for (let i = 0; i < 32; i++) {
        const x = rand() * 900,
          y = rand() * 560,
          r = 0.5 + rand() * 1.7;
        c.fillStyle = 'rgba(217,237,255,' + (0.3 + rand() * 0.6) + ')';
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = 'rgba(88,173,216,.15)';
      c.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.ellipse(460, 285, 180 + i * 45, 40 + i * 15, -0.2, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }
    const kind =
      id === 'dunes'
        ? 'desert'
        : id === 'neon' || id === 'space'
          ? 'tech'
          : id === 'frozen'
            ? 'ice'
            : id === 'volcanic'
              ? 'lava'
              : id === 'alien'
                ? 'alien'
                : id === 'haunted'
                  ? 'haunted'
                  : biome.includes('frozen')
                    ? 'ice'
                    : biome.includes('volcan')
                      ? 'lava'
                      : biome.includes('alien')
                        ? 'alien'
                        : biome.includes('space')
                          ? 'tech'
                          : biome.includes('haunted')
                            ? 'haunted'
                            : 'forest';
    const count =
      this.quality === 'low'
        ? 8
        : this.quality === 'medium'
          ? 16
          : this.quality === 'ultra'
            ? 44
            : 28;
    const objects = [];
    for (let i = 0; i < count; i++) {
      let x = 25 + rand() * 850,
        y = 20 + rand() * 520;
      if (this.onPath(x, y, map, 86)) continue;
      objects.push({ x, y, s: 0.65 + rand() * 0.9, seed: rand(), kind });
    }
    objects.sort((a, b) => a.y - b.y);
    objects.forEach((o) => this.drawLandmark(c, o));
    if (kind === 'tech' || kind === 'haunted') {
      c.save();
      c.globalAlpha = 0.17;
      c.strokeStyle = kind === 'tech' ? '#62e9ff' : '#8bb2a2';
      c.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const x = rand() * 900,
          y = rand() * 560;
        if (this.onPath(x, y, map, 90)) continue;
        c.beginPath();
        c.arc(x, y, 25 + rand() * 36, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }
  },
  drawLandmark(c, o) {
    const { x, y, s, seed, kind } = o;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    if (this.settings.shadows !== false && this.quality !== 'low') {
      c.fillStyle = 'rgba(0,0,0,.23)';
      c.beginPath();
      c.ellipse(3, 8, 20, 7, 0, 0, Math.PI * 2);
      c.fill();
    }
    if (kind === 'forest' || kind === 'haunted') {
      const dark = kind === 'haunted';
      c.fillStyle = dark ? '#233c35' : '#5e4633';
      c.fillRect(-3, -1, 6, 17);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = dark
          ? ['#28433b', '#35584b', '#486b58'][i]
          : ['#235d43', '#32764c', '#50915a'][i];
        c.beginPath();
        c.moveTo(0, -34 - i * 9);
        c.lineTo(-20 + i * 3, -4 - i * 7);
        c.lineTo(21 - i * 3, -4 - i * 7);
        c.closePath();
        c.fill();
      }
      if (dark) {
        c.strokeStyle = 'rgba(167,213,177,.45)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-9, -20);
        c.lineTo(-20, -32);
        c.moveTo(9, -25);
        c.lineTo(19, -37);
        c.stroke();
      }
    } else if (kind === 'desert') {
      c.fillStyle = seed > 0.5 ? '#97704b' : '#765943';
      c.beginPath();
      c.moveTo(-20, 8);
      c.lineTo(-14, -9);
      c.lineTo(-2, -18);
      c.lineTo(12, -13);
      c.lineTo(22, 8);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(255,221,159,.26)';
      c.beginPath();
      c.moveTo(-12, -7);
      c.lineTo(-2, -18);
      c.lineTo(10, -13);
      c.lineTo(0, -8);
      c.closePath();
      c.fill();
      if (seed > 0.67) {
        c.strokeStyle = '#63834c';
        c.lineWidth = 5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(0, 6);
        c.lineTo(0, -19);
        c.moveTo(0, -8);
        c.lineTo(-8, -14);
        c.moveTo(0, -3);
        c.lineTo(8, -12);
        c.stroke();
      }
    } else if (kind === 'ice') {
      c.fillStyle = '#8ed6e9';
      c.strokeStyle = 'rgba(228,252,255,.8)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-16, 7);
      c.lineTo(-7, -25);
      c.lineTo(0, -10);
      c.lineTo(7, -35);
      c.lineTo(18, 8);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.beginPath();
      c.moveTo(-7, -25);
      c.lineTo(0, -10);
      c.lineTo(7, -35);
      c.lineTo(3, -5);
      c.closePath();
      c.fill();
    } else if (kind === 'lava') {
      c.fillStyle = '#332d32';
      c.beginPath();
      c.moveTo(-23, 8);
      c.lineTo(-19, -9);
      c.lineTo(-5, -19);
      c.lineTo(13, -15);
      c.lineTo(24, 8);
      c.closePath();
      c.fill();
      c.strokeStyle = '#ff8b4f';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-8, -15);
      c.lineTo(-3, -4);
      c.lineTo(7, 1);
      c.lineTo(12, 8);
      c.stroke();
      c.fillStyle = 'rgba(255,116,61,.28)';
      c.beginPath();
      c.ellipse(0, 5, 16, 4, 0, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 'alien') {
      c.strokeStyle = '#438a78';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(0, 8);
      c.quadraticCurveTo(-6, -18, -15, -22);
      c.moveTo(0, 8);
      c.quadraticCurveTo(10, -16, 16, -25);
      c.stroke();
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i % 2 ? '#79dcb8' : '#b1e77c';
        c.beginPath();
        c.ellipse(i % 2 ? 13 : -13, -20 - i * 2, 9, 4, (i % 2 ? 1 : -1) * 0.5, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#c38bff';
      c.shadowColor = '#b98bff';
      c.shadowBlur = 8;
      c.beginPath();
      c.arc(0, -4, 5, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
    } else if (kind === 'tech') {
      const grd = c.createLinearGradient(-12, -30, 12, 12);
      grd.addColorStop(0, '#2c7890');
      grd.addColorStop(1, '#182d51');
      c.fillStyle = grd;
      c.fillRect(-13, -30, 26, 40);
      c.strokeStyle = 'rgba(88,228,255,.65)';
      c.lineWidth = 1;
      c.strokeRect(-13, -30, 26, 40);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = i % 2 ? '#a4f8ff' : '#66dff6';
        c.globalAlpha = 0.45 + Math.sin(this.time * 2 + i) * 0.13;
        c.fillRect(-8 + i * 7, -23, 3, 5);
        c.fillRect(-8 + i * 7, -10, 3, 5);
      }
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(71,217,255,.4)';
      c.beginPath();
      c.moveTo(-18, 10);
      c.lineTo(18, 10);
      c.stroke();
    }
    c.restore();
  },
  drawTerrainCell(c, h) {
    const colors = {
      lava: ['#3e2423', '#fb794d'],
      ice: ['#5b9db4', '#d5faff'],
      water: ['#205d83', '#8ee9f6'],
      electric: ['#342c68', '#d5b1ff'],
      wind: ['#486b7a', '#d6f5f4'],
      energy: ['#755331', '#ffd16b'],
      blocked: ['#111f2c', '#53687c'],
    };
    const p = colors[h.type] || colors.blocked;
    c.save();
    c.fillStyle = p[0];
    c.globalAlpha = 0.55;
    c.fillRect(h.x, h.y, 50, 50);
    c.globalAlpha = 0.9;
    c.strokeStyle = p[1];
    c.lineWidth = 1.3;
    if (h.type === 'lava' || h.type === 'electric' || h.type === 'energy') {
      c.beginPath();
      c.moveTo(h.x + 8, h.y + 5);
      c.lineTo(h.x + 20, h.y + 23);
      c.lineTo(h.x + 12, h.y + 35);
      c.lineTo(h.x + 34, h.y + 45);
      c.stroke();
    }
    if (h.type === 'ice') {
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(h.x + 9 + i * 14, h.y + 40);
        c.lineTo(h.x + 18 + i * 9, h.y + 11);
        c.lineTo(h.x + 23 + i * 7, h.y + 40);
        c.stroke();
      }
    }
    if (h.type === 'water') {
      c.globalAlpha = 0.48;
      c.beginPath();
      c.ellipse(h.x + 23, h.y + 22, 19, 7, 0.2, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(h.x + 27, h.y + 38, 15, 5, -0.2, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  },
  drawRoad(c, map) {
    const paths = this.pathList(map);
    paths.forEach((path, index) => {
      if (path.length < 2) return;
      const color =
        map.id === 'dunes'
          ? '#b48a5e'
          : map.id === 'neon' || map.id === 'space'
            ? '#31556b'
            : map.id === 'frozen'
              ? '#8cb6c4'
              : map.id === 'volcanic'
                ? '#57413a'
                : '#8a9568';
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      path.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.strokeStyle = 'rgba(0,0,0,.48)';
      c.lineWidth = 67;
      c.shadowColor = 'rgba(0,0,0,.4)';
      c.shadowBlur = 14;
      c.shadowOffsetY = 8;
      c.stroke();
      c.shadowBlur = 0;
      c.shadowOffsetY = 0;
      const road = c.createLinearGradient(0, 0, 0, 560);
      if (map.id === 'neon' || map.id === 'space') {
        road.addColorStop(0, '#28465f');
        road.addColorStop(0.5, '#416b84');
        road.addColorStop(1, '#1c344e');
      } else if (map.id === 'frozen') {
        road.addColorStop(0, '#7099aa');
        road.addColorStop(0.5, '#a7d4df');
        road.addColorStop(1, '#52798c');
      } else {
        road.addColorStop(0, color);
        road.addColorStop(
          0.5,
          map.id === 'volcanic' ? '#886047' : map.id === 'dunes' ? '#d0a16b' : '#a5a277'
        );
        road.addColorStop(1, map.id === 'volcanic' ? '#493b37' : '#5f6d53');
      }
      c.strokeStyle = road;
      c.lineWidth = 51;
      c.stroke();
      c.strokeStyle = 'rgba(255,248,209,.25)';
      c.lineWidth = 1.4;
      c.setLineDash([5, 12]);
      c.stroke();
      c.setLineDash([]);
      c.strokeStyle =
        map.id === 'neon' || map.id === 'space' ? 'rgba(96,228,255,.76)' : 'rgba(255,236,187,.32)';
      c.lineWidth = 2;
      c.setLineDash([2, 13]);
      c.stroke();
      c.restore();
      const rand = this.seeded(index * 1237 + String(map.id).length * 91);
      for (let seg = 0; seg < path.length - 1; seg++) {
        const a = path[seg],
          b = path[seg + 1],
          len = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = Math.floor(len / 36);
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n,
            x = a[0] + (b[0] - a[0]) * t,
            y = a[1] + (b[1] - a[1]) * t;
          c.fillStyle = index ? 'rgba(16,31,48,.34)' : 'rgba(31,34,35,.24)';
          c.beginPath();
          c.ellipse(
            x + (rand() - 0.5) * 22,
            y + (rand() - 0.5) * 27,
            1 + rand() * 2,
            0.8 + rand() * 1.8,
            rand(),
            0,
            Math.PI * 2
          );
          c.fill();
        }
      }
    });
  },
  marker(c, x, y, label, color) {
    c.save();
    const glow = c.createRadialGradient(x, y, 3, x, y, 30);
    glow.addColorStop(0, color + '77');
    glow.addColorStop(1, color + '00');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(x, y, 30, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(3,12,24,.9)';
    c.strokeStyle = color;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x, y, 14, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = color;
    c.font = '900 9px system-ui';
    c.textAlign = 'center';
    c.fillText(label, x, y - 22);
    c.restore();
  },
  towerKind(d) {
    const id = d.id || '',
      role = d.role || '';
    if (id.includes('sniper') || id.includes('railgun') || id.includes('marksman')) return 'sniper';
    if (
      id.includes('mortar') ||
      id.includes('cannon') ||
      id.includes('artillery') ||
      id.includes('orbital') ||
      id.includes('siege')
    )
      return 'artillery';
    if (id.includes('tesla') || id.includes('arc') || role === 'emp') return 'tesla';
    if (id.includes('frost') || id.includes('cryo') || d.damageType === 'ice') return 'frost';
    if (id.includes('flame') || id.includes('sunforge') || d.damageType === 'fire') return 'flame';
    if (id.includes('poison') || id.includes('toxin') || d.damageType === 'poison') return 'toxin';
    if (
      id.includes('laser') ||
      id.includes('plasma') ||
      id.includes('prism') ||
      id.includes('singularity')
    )
      return 'energy';
    if (id.includes('drone') || role === 'summon') return 'drone';
    if (
      id.includes('support') ||
      id.includes('shield') ||
      id.includes('sentinel') ||
      role === 'shield' ||
      role === 'repair' ||
      role === 'economy'
    )
      return 'support';
    if (id.includes('rocket') || id.includes('missile') || role === 'antiAir') return 'missile';
    if (role === 'pierce') return 'rail';
    if (role === 'gravity') return 'gravity';
    if (role === 'sonic') return 'sonic';
    return 'gun';
  },
  drawMachineShape(c, kind, color, t, level) {
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 3 + t.uid * 0.18),
      heat = t._vfx?.heat || 0;
    c.save();
    const metal = c.createLinearGradient(-18, -20, 18, 20);
    metal.addColorStop(0, '#e2f0f7');
    metal.addColorStop(0.16, '#68859b');
    metal.addColorStop(0.43, '#253f57');
    metal.addColorStop(0.72, '#10263b');
    metal.addColorStop(1, '#8ca9b9');
    const dark = c.createLinearGradient(-15, -12, 16, 18);
    dark.addColorStop(0, '#35536c');
    dark.addColorStop(1, '#0b1a2b');
    // Animated rotating lower bearing and armored foot.
    c.save();
    c.rotate(this.time * 0.22 + t.uid * 0.73);
    c.strokeStyle = 'rgba(190,219,233,.42)';
    c.lineWidth = 2;
    c.setLineDash([5, 4]);
    c.beginPath();
    c.arc(0, 0, 19, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.fillStyle = '#526d81';
      c.fillRect(-2, -23, 4, 7);
    }
    c.restore();
    c.fillStyle = metal;
    c.strokeStyle = '#091a2a';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-19, -5);
    c.lineTo(-13, -16);
    c.lineTo(13, -16);
    c.lineTo(19, -5);
    c.lineTo(15, 12);
    c.lineTo(-15, 12);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = dark;
    c.beginPath();
    c.ellipse(0, -2, 13, 11, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#0b1726';
    c.beginPath();
    c.ellipse(0, 8, 18, 7, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(211,239,250,.45)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(0, 8, 18, 7, 0, Math.PI, Math.PI * 2);
    c.stroke();
    if (this.settings.glow !== false && this.quality !== 'low') {
      c.shadowColor = color;
      c.shadowBlur = (level >= 4 ? 17 : 10) + pulse * 5;
      c.fillStyle = color;
      c.globalAlpha = 0.62 + 0.28 * pulse;
      c.beginPath();
      c.arc(0, -3, 6 + level * 0.18, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
      c.shadowBlur = 0;
    }
    c.fillStyle = '#effaff';
    c.globalAlpha = 0.82;
    c.beginPath();
    c.arc(-1, -4, 2.3, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
    // Family-specific turret assembly.
    c.save();
    const recoil = Math.max(0, t._vfx?.recoil || 0);
    if (['sniper', 'artillery', 'gun', 'rail', 'missile'].includes(kind)) {
      c.rotate(t.rotation || 0);
      const length =
        kind === 'sniper'
          ? 34
          : kind === 'artillery'
            ? 26
            : kind === 'missile'
              ? 24
              : kind === 'rail'
                ? 37
                : 23;
      const width =
        kind === 'artillery'
          ? 8
          : kind === 'sniper'
            ? 5
            : kind === 'rail'
              ? 5
              : kind === 'missile'
                ? 9
                : 6;
      c.fillStyle = '#172d42';
      c.beginPath();
      c.roundRect(0, -width / 2, length + 5, width, 3);
      c.fill();
      const barrel = c.createLinearGradient(0, -width / 2, 0, width / 2);
      barrel.addColorStop(0, '#d3e4ed');
      barrel.addColorStop(0.35, '#546f82');
      barrel.addColorStop(0.75, '#172f46');
      barrel.addColorStop(1, '#091827');
      c.fillStyle = barrel;
      c.beginPath();
      c.roundRect(2 - recoil, -width / 2 + 1, length, width - 2, 2);
      c.fill();
      c.fillStyle = '#c9dce5';
      c.fillRect(length - 3 - recoil, -width / 2 - 1, 4, width + 2);
      c.fillStyle = '#071421';
      c.fillRect(length + 1 - recoil, -width / 2 + 1, 2, width - 2);
      if (t._vfx?.flash > 0) {
        c.globalAlpha = Math.min(1, t._vfx.flash * 7);
        c.fillStyle = '#fff1c2';
        c.shadowColor = color;
        c.shadowBlur = 18;
        c.beginPath();
        c.arc(length + 3 - recoil, 0, 4 + t._vfx.flash * 13, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 1;
        c.shadowBlur = 0;
      }
      c.fillStyle = '#425d73';
      c.beginPath();
      c.roundRect(-5, -11, 16, 22, 4);
      c.fill();
      c.strokeStyle = 'rgba(218,241,250,.7)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-2, -8);
      c.lineTo(8, -8);
      c.stroke();
      if (kind === 'sniper' || kind === 'rail') {
        c.fillStyle = '#254c65';
        c.beginPath();
        c.roundRect(4, -15, 13, 7, 3);
        c.fill();
        c.fillStyle = color;
        c.shadowColor = color;
        c.shadowBlur = 8;
        c.beginPath();
        c.arc(11, -11, 2.4, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
        c.strokeStyle = '#a5c5d5';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-2, 8);
        c.lineTo(-8, 17);
        c.moveTo(7, 8);
        c.lineTo(12, 16);
        c.stroke();
      }
      if (kind === 'missile') {
        for (let k = 0; k < 2; k++) {
          c.fillStyle = '#a6bfca';
          c.beginPath();
          c.roundRect(3, -12 + k * 24, 20, 7, 3);
          c.fill();
          c.fillStyle = '#e6f5f5';
          c.fillRect(18, -11 + k * 24, 3, 5);
          c.fillStyle = color;
          c.beginPath();
          c.arc(6, -8 + k * 24, 2, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#dbe8e9';
        c.beginPath();
        c.arc(2, -17, 4, 0, Math.PI * 2);
        c.fill();
      }
      if (kind === 'artillery') {
        c.fillStyle = '#637c8c';
        c.beginPath();
        c.arc(-7, 0, 8, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#17293b';
        c.fillRect(-10, -13, 14, 26);
        c.strokeStyle = '#b1c8d4';
        c.strokeRect(-10, -13, 14, 26);
        c.fillStyle = '#b8cbd5';
        c.fillRect(9, -7, 4, 14);
      }
    } else if (kind === 'tesla' || kind === 'energy' || kind === 'gravity' || kind === 'sonic') {
      c.rotate(this.time * (kind === 'tesla' ? 1.2 : 0.5) + t.uid);
      for (let i = 0; i < 3; i++) {
        const y = -17 + i * 11;
        c.strokeStyle = i === 1 ? color : '#7994a8';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(0, y, 13 - i * 2, 4, 0, 0, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = metal;
      c.beginPath();
      c.roundRect(-5, -23, 10, 38, 4);
      c.fill();
      c.fillStyle = color;
      c.shadowColor = color;
      c.shadowBlur = 15;
      c.beginPath();
      c.arc(0, -10, 6 + Math.sin(this.time * 5) * 1.5, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      for (let i = 0; i < 4; i++) {
        const angle = this.time * (i % 2 ? 1 : -1) * 1.6 + (i * Math.PI) / 2;
        c.strokeStyle = color;
        c.lineWidth = 1.5;
        c.globalAlpha = 0.48 + 0.35 * pulse;
        c.beginPath();
        c.moveTo(Math.cos(angle) * 13, Math.sin(angle) * 13 - 10);
        c.lineTo(Math.cos(angle + 0.15) * 21, Math.sin(angle + 0.15) * 21 - 10);
        c.stroke();
      }
      c.globalAlpha = 1;
      if (kind === 'energy') {
        c.fillStyle = '#efffff';
        c.beginPath();
        c.arc(0, 11, 4, 0, Math.PI * 2);
        c.fill();
      }
    } else if (kind === 'frost') {
      c.rotate(Math.sin(this.time * 0.7 + t.uid) * 0.06);
      for (let i = 0; i < 6; i++) {
        c.save();
        c.rotate((i * Math.PI) / 3);
        c.fillStyle = '#9be9f5';
        c.strokeStyle = '#e9ffff';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-5, 8);
        c.lineTo(-3, -14);
        c.lineTo(0, -25 - (i % 2) * 5);
        c.lineTo(4, -13);
        c.lineTo(6, 8);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
      c.fillStyle = '#d9fbff';
      c.shadowColor = '#5be6ff';
      c.shadowBlur = 13;
      c.beginPath();
      c.arc(0, -4, 5, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
    } else if (kind === 'flame') {
      c.rotate(t.rotation || 0);
      for (let i = 0; i < 3; i++) {
        const xx = -5 + i * 5;
        c.fillStyle = '#657d88';
        c.beginPath();
        c.roundRect(xx, -12, 5, 23, 2);
        c.fill();
        c.fillStyle = '#1b3140';
        c.fillRect(xx + 1, -16, 3, 5);
        c.fillStyle = color;
        c.globalAlpha = 0.65 + 0.25 * pulse;
        c.shadowColor = color;
        c.shadowBlur = 9;
        c.beginPath();
        c.arc(xx + 2, -16, 2, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }
      c.globalAlpha = 1;
    } else if (kind === 'toxin') {
      c.fillStyle = metal;
      c.fillRect(-15, -16, 30, 26);
      for (let i = 0; i < 3; i++) {
        const x = -9 + i * 9;
        c.fillStyle = '#183d3b';
        c.beginPath();
        c.roundRect(x, -23, 7, 25, 3);
        c.fill();
        c.fillStyle = color;
        c.globalAlpha = 0.4 + 0.3 * pulse;
        c.beginPath();
        c.arc(x + 3, -18, 2.5, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
      c.strokeStyle = '#a9c9d0';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-12, 12);
      c.lineTo(12, 12);
      c.stroke();
    } else if (kind === 'support') {
      c.rotate(this.time * 0.8 + t.uid);
      c.fillStyle = metal;
      c.beginPath();
      c.roundRect(-4, -23, 8, 42, 3);
      c.fill();
      c.strokeStyle = '#c1d5df';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(0, -15, 17, 7, -0.4, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = '#29465c';
      c.beginPath();
      c.ellipse(0, -15, 11, 4, -0.4, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -15);
      c.lineTo(0, -36);
      c.stroke();
      c.fillStyle = color;
      c.shadowColor = color;
      c.shadowBlur = 12;
      c.beginPath();
      c.arc(0, -36, 4 + Math.sin(this.time * 4) * 1.2, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        c.fillStyle = '#9eb8c6';
        c.fillRect(13, -2, 7, 4);
      }
    } else if (kind === 'drone') {
      c.fillStyle = metal;
      c.beginPath();
      c.roundRect(-13, -12, 26, 24, 5);
      c.fill();
      for (let i = 0; i < 4; i++) {
        const a = this.time * 1.8 + (i * Math.PI) / 2,
          x = Math.cos(a) * 17,
          y = Math.sin(a) * 12;
        c.strokeStyle = '#a8c1ce';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(x, y);
        c.stroke();
        c.fillStyle = color;
        c.shadowColor = color;
        c.shadowBlur = 8;
        c.beginPath();
        c.arc(x, y, 3, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }
      c.fillStyle = '#e9fbff';
      c.beginPath();
      c.arc(0, 0, 4, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    // More advanced levels visibly add armor, auxiliary emitters and vents.
    if (level >= 2) {
      c.fillStyle = '#9cb3c0';
      for (let i = 0; i < 2; i++) {
        c.save();
        c.rotate(i * Math.PI);
        c.beginPath();
        c.moveTo(-15, -5);
        c.lineTo(-23, -10);
        c.lineTo(-21, 4);
        c.lineTo(-12, 7);
        c.closePath();
        c.fill();
        c.restore();
      }
    }
    if (level >= 4) {
      for (let i = 0; i < 3; i++) {
        c.fillStyle = i % 2 ? color : '#b9d6e2';
        c.shadowColor = color;
        c.shadowBlur = 6;
        c.beginPath();
        c.arc(-12 + i * 12, 14, 2.5, 0, Math.PI * 2);
        c.fill();
      }
      c.shadowBlur = 0;
    }
    if (level >= 7 || t.evolved) {
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.shadowColor = color;
      c.shadowBlur = 12;
      c.beginPath();
      c.ellipse(0, 0, 25, 18, 0, 0, Math.PI * 2);
      c.stroke();
      c.shadowBlur = 0;
    }
    c.restore();
  },
  drawUniqueAddon(c, id, color, t) {
    const pulse = 0.55 + 0.45 * Math.sin(this.time * 4 + t.uid * 0.3);
    c.save();
    if (['gravity', 'blackhole', 'chrono', 'void', 'quantum', 'portal'].includes(id)) {
      c.rotate(this.time * 0.7 + t.uid);
      c.strokeStyle = color;
      c.lineWidth = 1.7;
      c.globalAlpha = 0.75;
      c.beginPath();
      c.ellipse(0, -5, 23, 8, 0.35, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(0, -5, 18, 6, -0.55, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = id === 'blackhole' || id === 'void' ? '#080d21' : color;
      c.shadowColor = color;
      c.shadowBlur = 13;
      c.beginPath();
      c.arc(0, -5, 4 + 2 * pulse, 0, Math.PI * 2);
      c.fill();
    } else if (['mine', 'timebomb', 'magnetic', 'radiation'].includes(id)) {
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.setLineDash([3, 3]);
      c.beginPath();
      c.arc(0, 0, 22 + Math.sin(this.time * 3) * 2, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      if (id === 'mine' || id === 'timebomb') {
        for (let i = 0; i < 8; i++) {
          c.save();
          c.rotate((i * Math.PI) / 4);
          c.fillStyle = '#a7bbc7';
          c.beginPath();
          c.moveTo(-2, -14);
          c.lineTo(0, -25);
          c.lineTo(2, -14);
          c.closePath();
          c.fill();
          c.restore();
        }
      } else {
        c.fillStyle = '#152e44';
        c.fillRect(-8, -18, 16, 7);
        c.fillStyle = color;
        c.fillRect(-5, -16, 10, 3);
      }
    } else if (['bio', 'mech'].includes(id)) {
      for (let i = 0; i < 2; i++) {
        const x = i ? 11 : -11;
        c.fillStyle = '#1a4e43';
        c.strokeStyle = '#99d79b';
        c.lineWidth = 1.2;
        c.beginPath();
        c.roundRect(x - 5, -15, 10, 27, 4);
        c.fill();
        c.stroke();
        c.fillStyle = color;
        c.globalAlpha = 0.4 + 0.4 * pulse;
        c.fillRect(x - 2, -10, 4, 18);
        c.globalAlpha = 1;
      }
      c.strokeStyle = '#9ab8c5';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-11, 0);
      c.lineTo(0, 8);
      c.lineTo(11, 0);
      c.stroke();
    } else if (['missile', 'antiair', 'flak', 'war'].includes(id)) {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.rotate((i - 1) * 0.18);
        c.fillStyle = '#546d80';
        c.beginPath();
        c.roundRect(-3, -26 + i * 2, 6, 22, 2);
        c.fill();
        c.fillStyle = color;
        c.fillRect(-2, -22 + i * 2, 4, 4);
        c.fillStyle = '#d8e7ee';
        c.beginPath();
        c.moveTo(-3, -26 + i * 2);
        c.lineTo(0, -31 + i * 2);
        c.lineTo(3, -26 + i * 2);
        c.fill();
        c.restore();
      }
    } else if (['phoenix', 'guardian', 'mirror', 'crystal', 'arcane', 'plasma'].includes(id)) {
      for (let i = 0; i < 4; i++) {
        c.save();
        c.rotate((i * Math.PI) / 2 + this.time * 0.12);
        c.fillStyle = id === 'phoenix' ? '#ff9a58' : color;
        c.strokeStyle = 'rgba(244,250,255,.65)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(0, -12);
        c.lineTo(5, -24 - (i % 2) * 5);
        c.lineTo(9, -10);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
      if (id === 'mirror' || id === 'crystal') {
        c.strokeStyle = '#efffff';
        c.globalAlpha = 0.7;
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(0, -7, 13, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (['storm', 'emp', 'tesla'].includes(id)) {
      c.strokeStyle = color;
      c.shadowColor = color;
      c.shadowBlur = 9;
      c.lineWidth = 1.4;
      c.globalAlpha = 0.8;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(-13 + i * 12, -15);
        c.lineTo(-7 + i * 12, -7);
        c.lineTo(-11 + i * 12, 1);
        c.lineTo(-3 + i * 12, 10);
        c.stroke();
      }
    } else if (['sentinel', 'shield', 'healer', 'guardian'].includes(id)) {
      c.fillStyle = '#b6cbd5';
      c.strokeStyle = color;
      c.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        c.save();
        c.rotate(i ? Math.PI : 0);
        c.beginPath();
        c.moveTo(-12, -5);
        c.lineTo(-22, -14);
        c.lineTo(-20, 7);
        c.lineTo(-10, 14);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
      c.fillStyle = color;
      c.shadowColor = color;
      c.shadowBlur = 10;
      c.beginPath();
      c.arc(0, -19, 3.5 + 2 * pulse, 0, Math.PI * 2);
      c.fill();
    } else if (['orbital', 'meteor', 'artillery'].includes(id)) {
      c.strokeStyle = '#a8bbc8';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 23, -0.9, 0.9);
      c.stroke();
      c.fillStyle = color;
      c.shadowColor = color;
      c.shadowBlur = 10;
      c.beginPath();
      c.arc(0, -23, 3 + 2 * pulse, 0, Math.PI * 2);
      c.fill();
    } else if (['soundwave', 'sonic'].includes(id)) {
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.globalAlpha = 0.55 + 0.3 * pulse;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(0, 0, 12 + i * 6, -0.85, 0.85);
        c.stroke();
      }
    } else if (['swarm', 'rapid'].includes(id)) {
      c.rotate(this.time * 1.5);
      for (let i = 0; i < 3; i++) {
        c.save();
        c.rotate((i * Math.PI * 2) / 3);
        c.fillStyle = '#9eb9c5';
        c.fillRect(-2, -22, 4, 12);
        c.fillStyle = color;
        c.beginPath();
        c.arc(0, -24, 2.5, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    } else {
      // Distinct serial plate and emitter pins keep otherwise related platforms individually readable.
      c.fillStyle = '#0a1d2f';
      c.strokeStyle = color;
      c.lineWidth = 1.2;
      c.beginPath();
      c.roundRect(-9, 9, 18, 7, 2);
      c.fill();
      c.stroke();
      c.fillStyle = color;
      c.font = '900 5px system-ui';
      c.textAlign = 'center';
      c.fillText(id.slice(0, 5).toUpperCase(), 0, 14);
    }
    c.restore();
  },
  drawTower(c, t) {
    const d = getTower(t.type) || TOWERS[0],
      kind = this.towerKind(d),
      color = d.color || '#61dbe6',
      level = t.level || 1;
    t._vfx ||= { recoil: 0, heat: 0, idle: Math.random() * 6 };
    const v = t._vfx;
    c.save();
    c.translate(t.x, t.y);
    if (this.settings.shadows !== false && this.quality !== 'low') {
      c.shadowColor = 'rgba(0,0,0,.55)';
      c.shadowBlur = 16;
      c.shadowOffsetY = 9;
      c.fillStyle = 'rgba(0,0,0,.46)';
      c.beginPath();
      c.ellipse(0, 10, 25, 12, 0, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.shadowOffsetY = 0;
    }
    const foot = c.createLinearGradient(-22, -10, 20, 14);
    foot.addColorStop(0, '#526f83');
    foot.addColorStop(0.5, '#1c344a');
    foot.addColorStop(1, '#071729');
    c.fillStyle = foot;
    c.strokeStyle = '#a4bac8';
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(-21, 0);
    c.lineTo(-15, -15);
    c.lineTo(15, -15);
    c.lineTo(21, 0);
    c.lineTo(15, 14);
    c.lineTo(-15, 14);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#0d1e30';
    c.beginPath();
    c.ellipse(0, 0, 17, 11, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(213,232,239,.35)';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 0, 18, this.time * 0.7, this.time * 0.7 + Math.PI * 1.6);
    c.stroke();
    this.drawMachineShape(c, kind, color, t, level);
    this.drawUniqueAddon(c, t.type, color, t);
    c.save();
    c.rotate(-0);
    c.fillStyle = '#f1fbff';
    c.font = '800 8px system-ui';
    c.textAlign = 'center';
    c.fillText('' + level, 0, 26);
    c.restore();
    if (t.evolved) {
      c.strokeStyle = color;
      c.shadowColor = color;
      c.shadowBlur = 15;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 30 + Math.sin(this.time * 4) * 1.7, 0, Math.PI * 2);
      c.stroke();
      c.shadowBlur = 0;
    }
    if (t.uid === game.selectedTowerUid) {
      c.strokeStyle = 'rgba(92,237,255,.94)';
      c.lineWidth = 2;
      c.setLineDash([4, 4]);
      c.beginPath();
      c.arc(0, 0, 24 + Math.sin(this.time * 4) * 1.5, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
    c.restore();
  },
  drawEnemy(c, e) {
    const d = ENEMIES[e.type] || ENEMIES.grunt,
      r = e.radius || 10,
      color = e.flash > 0 ? '#fff' : d.color || '#e17b78';
    c.save();
    c.translate(e.x, e.y);
    const bob = e.boss
      ? Math.sin(this.time * 2 + e.uid) * 1.4
      : Math.sin(this.time * 6 + e.uid) * 1.8;
    if (this.settings.shadows !== false) {
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.beginPath();
      c.ellipse(2, r * 0.65, r * 1.15, r * 0.4, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.translate(0, bob);
    if (d.flying) {
      c.strokeStyle = 'rgba(192,235,255,.75)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-r, -3);
      c.lineTo(-r - 10, -r - 10);
      c.moveTo(r, -3);
      c.lineTo(r + 10, -r - 10);
      c.stroke();
    }
    c.shadowColor = color;
    c.shadowBlur = e.boss ? 19 : 7;
    c.fillStyle = color;
    if (e.boss) {
      c.beginPath();
      c.moveTo(-r * 0.95, -r * 0.3);
      c.lineTo(-r * 0.75, -r * 0.9);
      c.lineTo(-r * 0.2, -r * 0.62);
      c.lineTo(r * 0.1, -r);
      c.lineTo(r * 0.9, -r * 0.68);
      c.lineTo(r * 1.05, r * 0.35);
      c.lineTo(r * 0.55, r);
      c.lineTo(-r * 0.6, r);
      c.lineTo(-r * 1.08, r * 0.35);
      c.closePath();
      c.fill();
      c.fillStyle = '#182639';
      c.beginPath();
      c.ellipse(0, 0, r * 0.58, r * 0.55, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,226,144,.9)';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, r * 0.83, -0.85, 2.5);
      c.stroke();
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i % 2 ? '#d9e5ed' : '#637c93';
        c.fillRect(-r * 0.78 + i * r * 0.5, -3, 7, 6);
      }
    } else if (
      d.armor >= 7 ||
      e.type === 'brute' ||
      e.type === 'juggernaut' ||
      e.type === 'mechguard'
    ) {
      c.beginPath();
      c.moveTo(-r * 0.9, -r * 0.5);
      c.lineTo(-r * 0.55, -r);
      c.lineTo(r * 0.58, -r);
      c.lineTo(r, 0.1 * r);
      c.lineTo(r * 0.7, r);
      c.lineTo(-r * 0.75, r);
      c.lineTo(-r, -0.1 * r);
      c.closePath();
      c.fill();
      c.fillStyle = '#20344a';
      c.fillRect(-r * 0.55, -r * 0.3, r * 1.1, r * 0.7);
      c.strokeStyle = '#aebfc8';
      c.strokeRect(-r * 0.55, -r * 0.3, r * 1.1, r * 0.7);
    } else if (d.flying) {
      c.beginPath();
      c.moveTo(-r, -r * 0.2);
      c.lineTo(-r * 0.35, -r * 0.8);
      c.lineTo(r * 0.65, -r * 0.6);
      c.lineTo(r, r * 0.25);
      c.lineTo(r * 0.2, r * 0.8);
      c.lineTo(-r * 0.6, r * 0.45);
      c.closePath();
      c.fill();
      c.fillStyle = '#eaffff';
      c.beginPath();
      c.arc(2, -2, 2.2, 0, Math.PI * 2);
      c.fill();
    } else if (e.type === 'runner' || e.type === 'mini' || e.type === 'micro_interceptor') {
      c.beginPath();
      c.moveTo(0, -r);
      c.lineTo(r * 0.8, -r * 0.15);
      c.lineTo(r * 0.4, r * 0.8);
      c.lineTo(-r * 0.55, r * 0.65);
      c.lineTo(-r, -r * 0.25);
      c.closePath();
      c.fill();
      c.fillStyle = '#172737';
      c.beginPath();
      c.arc(2, -2, 2, 0, Math.PI * 2);
      c.fill();
    } else {
      c.beginPath();
      c.ellipse(0, 0, r * 0.9, r * 0.82, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#192a3a';
      c.beginPath();
      c.arc(-r * 0.28, -r * 0.1, 2.1, 0, Math.PI * 2);
      c.arc(r * 0.28, -r * 0.1, 2.1, 0, Math.PI * 2);
      c.fill();
    }
    c.shadowBlur = 0;
    if (e.shield > 0) {
      c.strokeStyle = 'rgba(106,226,255,.88)';
      c.lineWidth = 2;
      c.setLineDash([4, 3]);
      c.beginPath();
      c.arc(0, 0, r + 5 + Math.sin(this.time * 5) * 1.5, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
    if (e.burn > 0 || e.poison > 0 || e.slow > 0) {
      const items = [
        e.burn > 0 ? '#ff9a57' : null,
        e.poison > 0 ? '#9ce76e' : null,
        e.slow > 0 ? '#93e9ff' : null,
      ].filter(Boolean);
      items.forEach((col, i) => {
        c.fillStyle = col;
        c.shadowColor = col;
        c.shadowBlur = 7;
        c.beginPath();
        c.arc(-r * 0.7 + i * 7, -r - 6, 2.5, 0, Math.PI * 2);
        c.fill();
      });
      c.shadowBlur = 0;
    }
    if (meta.settings.healthBars !== false && (e.hp < e.maxHp || e.boss)) {
      const w = e.boss ? Math.max(50, r * 2.8) : Math.max(28, r * 2.4),
        y = -r - 12,
        ratio = Math.max(0, e.hp / e.maxHp);
      c.fillStyle = 'rgba(3,12,22,.88)';
      c.fillRect(-w / 2, y, w, 5);
      c.fillStyle = e.boss ? '#ff657e' : ratio < 0.3 ? '#ff875c' : '#64e5a1';
      c.fillRect(-w / 2, y, w * ratio, 5);
      if (e.boss) {
        c.strokeStyle = 'rgba(255,232,240,.7)';
        c.strokeRect(-w / 2, y, w, 5);
      }
    }
    if (e.uid === game.selectedEnemyUid) {
      c.strokeStyle = '#fff2aa';
      c.lineWidth = 2;
      c.setLineDash([3, 3]);
      c.beginPath();
      c.arc(0, 0, r + 10 + Math.sin(this.time * 5) * 2, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
    c.restore();
  },
  drawProjectile(c, p) {
    const color = p.color || '#a8f2ff',
      trail = this.settings.trails !== false;
    c.save();
    if (trail && p._prev) {
      c.globalAlpha = 0.65;
      c.strokeStyle = color;
      c.lineWidth = p.type === 'shell' ? 4 : 2.4;
      c.shadowColor = color;
      c.shadowBlur = 8;
      c.beginPath();
      c.moveTo(p._prev.x, p._prev.y);
      c.lineTo(p.x, p.y);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.translate(p.x, p.y);
    const angle = Math.atan2((p.lastY || p.y) - p.y, (p.lastX || p.x) - p.x);
    c.rotate(angle);
    c.shadowColor = color;
    c.shadowBlur = 12;
    c.fillStyle = color;
    if (p.type === 'shell') {
      c.fillStyle = '#ffc278';
      c.beginPath();
      c.ellipse(0, 0, 6, 4, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fff2cf';
      c.fillRect(-1, -2, 2, 4);
    } else if (p.type === 'ice') {
      c.beginPath();
      c.moveTo(8, 0);
      c.lineTo(-3, -4);
      c.lineTo(-7, 0);
      c.lineTo(-3, 4);
      c.closePath();
      c.fill();
    } else if (p.type === 'toxin') {
      c.fillStyle = '#b7eb72';
      c.beginPath();
      c.arc(0, 0, 4, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#efffbe';
      c.stroke();
    } else if (p.type === 'drone') {
      c.fillRect(-5, -3, 10, 6);
      c.fillStyle = '#f0fbff';
      c.fillRect(-1, -1, 3, 2);
    } else {
      c.beginPath();
      c.moveTo(7, 0);
      c.lineTo(-4, -3);
      c.lineTo(-2, 0);
      c.lineTo(-4, 3);
      c.closePath();
      c.fill();
    }
    c.restore();
  },
  drawEffect(c, fx) {
    const p = 1 - fx.life / fx.max,
      alpha = Math.max(0, fx.life / fx.max);
    c.save();
    c.globalAlpha = alpha;
    if (fx.type === 'beam') {
      c.strokeStyle = fx.color;
      c.lineWidth = 4 + Math.sin(this.time * 35) * 1.2;
      c.shadowColor = fx.color;
      c.shadowBlur = 18;
      c.beginPath();
      c.moveTo(fx.x, fx.y);
      c.lineTo(fx.x2, fx.y2);
      c.stroke();
    } else {
      const max =
        fx.type === 'meteor'
          ? 145
          : fx.type === 'freeze'
            ? 85
            : fx.type === 'upgrade'
              ? 50
              : fx.type === 'build'
                ? 38
                : fx.type === 'boss'
                  ? 90
                  : 40;
      const radius = Math.max(3, max * p);
      c.strokeStyle = fx.color;
      c.lineWidth = fx.type === 'boss' ? 5 : 3;
      c.shadowColor = fx.color;
      c.shadowBlur = 18;
      c.beginPath();
      c.arc(fx.x, fx.y, radius, 0, Math.PI * 2);
      c.stroke();
      if (['burst', 'boss', 'upgrade', 'build'].includes(fx.type)) {
        c.globalAlpha = alpha * 0.18;
        c.fillStyle = fx.color;
        c.beginPath();
        c.arc(fx.x, fx.y, radius * 0.75, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  },
  drawParticles(c) {
    if (meta.settings.visualParticles === 0 || meta.settings.particles === false) return;
    c.save();
    this.particles.forEach((p) => {
      const a = Math.max(0, p.life / p.max);
      c.globalAlpha = a;
      c.fillStyle = p.color;
      c.shadowColor = p.color;
      c.shadowBlur = p.glow ? 8 : 0;
      c.beginPath();
      c.arc(p.x, p.y, Math.max(0.5, p.size * a), 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
  },
  emit(x, y, color, count = 10, speed = 65, life = 0.42, size = 2.5, glow = true) {
    const density = Number(meta.settings.visualParticles ?? 0.85) * this.preset();
    const total = Math.max(0, Math.min(70, Math.round(count * density)));
    if (total === 0) return;
    const max =
      this.quality === 'low'
        ? 110
        : this.quality === 'medium'
          ? 240
          : this.quality === 'ultra'
            ? 950
            : 620;
    for (let i = 0; i < total; i++) {
      let p = this.pool.pop() || {};
      const a = Math.random() * Math.PI * 2,
        s = speed * (0.25 + Math.random() * 0.9),
        l = life * (0.65 + Math.random() * 0.7);
      Object.assign(p, {
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: l,
        max: l,
        size: size * (0.55 + Math.random()),
        color,
        glow,
        gravity: 25 + Math.random() * 65,
      });
      if (this.particles.length < max) this.particles.push(p);
      else this.pool.push(p);
    }
  },
  burst(x, y, color, big = false) {
    this.emit(x, y, color, big ? 38 : 13, big ? 160 : 85, big ? 0.8 : 0.42, big ? 4 : 2.3, true);
    if (game && game.effects.length < 80)
      game.effects.push({
        type: big ? 'boss' : 'burst',
        x,
        y,
        life: big ? 0.75 : 0.34,
        max: big ? 0.75 : 0.34,
        color,
      });
  },
  update(dt) {
    this.time += dt;
    if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt);
    if (this.comboTimer > 0) this.comboTimer -= dt;
    else this.combo = 0;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.max(0, 1 - dt * 1.45);
      p.vy = (p.vy + p.gravity * dt) * Math.max(0, 1 - dt * 0.8);
      if (p.life <= 0) {
        this.pool.push(this.particles.splice(i, 1)[0]);
      }
    }
    if (game) {
      for (const t of game.towers) {
        if (!t._vfx) t._vfx = { recoil: 0, heat: 0, idle: Math.random() * 5 };
        t._vfx.recoil = Math.max(0, t._vfx.recoil - dt * 36);
        t._vfx.heat = Math.max(0, t._vfx.heat - dt * 0.9);
        t._vfx.flash = Math.max(0, (t._vfx.flash || 0) - dt);
        t._vfx.idle += dt;
      }
    }
  },
  drawRange(c, t) {
    const d = getTower(t.type),
      stats = getTowerStats(t),
      r = stats.range,
      pulse = 0.5 + 0.5 * Math.sin(this.time * 2.7);
    c.save();
    c.fillStyle = 'rgba(82,218,238,.035)';
    c.beginPath();
    c.arc(t.x, t.y, r, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(104,231,249,' + (0.3 + pulse * 0.2) + ')';
    c.lineWidth = 1.5;
    c.setLineDash([8, 5]);
    c.beginPath();
    c.arc(t.x, t.y, r, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = this.time * 0.23 + (i * Math.PI) / 2;
      c.fillStyle = d.color;
      c.globalAlpha = 0.65;
      c.beginPath();
      c.arc(t.x + Math.cos(a) * r, t.y + Math.sin(a) * r, 2.5, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  },
  drawPreview(c) {
    if (!pointer.inside || !game.selectedBuild) return;
    const d = getTower(game.selectedBuild);
    if (!d) return;
    const error = validPlacement(pointer.x, pointer.y),
      ok = !error;
    c.save();
    c.globalAlpha = 0.75;
    c.fillStyle = ok ? 'rgba(96,239,180,.08)' : 'rgba(255,105,126,.09)';
    c.beginPath();
    c.arc(pointer.x, pointer.y, d.range, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = ok ? '#72f1b2' : '#ff7185';
    c.lineWidth = 2;
    c.setLineDash([7, 5]);
    c.beginPath();
    c.arc(pointer.x, pointer.y, d.range, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 0.48;
    this.drawTower(c, {
      type: d.id,
      x: pointer.x,
      y: pointer.y,
      uid: -1,
      level: 1,
      rotation: 0,
      upgrades: { damage: 0, speed: 0, special: 0 },
    });
    c.globalAlpha = 1;
    c.fillStyle = ok ? '#73efb5' : '#ff7185';
    c.font = '900 12px system-ui';
    c.textAlign = 'center';
    c.fillText(ok ? 'VALID POSITION' : error.slice(0, 30), pointer.x, pointer.y + 43);
    c.restore();
  },
  drawSynergies(c) {
    if (!game) return;
    for (let i = 0; i < game.towers.length; i++)
      for (let j = i + 1; j < game.towers.length; j++) {
        const a = game.towers[i],
          b = game.towers[j],
          pair = [a.type, b.type].sort().join(':');
        const pairs = [
          'explosive:frost',
          'rapid:support',
          'laser:shield',
          'artillery:gravity',
          'flame:poison',
          'chrono:sniper',
          'tesla:water',
        ];
        if (pairs.includes(pair) && Math.hypot(a.x - b.x, a.y - b.y) < 170) {
          c.save();
          c.strokeStyle = 'rgba(112,227,255,.32)';
          c.lineWidth = 2;
          c.setLineDash([4, 8]);
          c.beginPath();
          c.moveTo(a.x, a.y);
          c.lineTo(b.x, b.y);
          c.stroke();
          c.restore();
        }
      }
  },
  draw() {
    if (!ctx || !game) return;
    this.updateCamera();
    const c = ctx,
      w = WORLD.width,
      h = WORLD.height,
      map = game.map;
    c.save();
    if (game.shake > 0 && meta.settings.shake !== false && !meta.settings.reducedMotion) {
      const m = game.shake * 15;
      c.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }
    c.translate(w / 2 + this.camera.x, h / 2 + this.camera.y);
    c.scale(this.camera.scale, this.camera.scale);
    c.translate(-w / 2, -h / 2);
    c.drawImage(this.createGround(map), 0, 0);
    if (typeof advWeatherOverlay === 'function') advWeatherOverlay();
    this.drawRoad(c, map);
    const paths = this.pathList(map);
    paths.forEach((p, i) => {
      const a = p[0],
        b = p[p.length - 1];
      this.marker(c, a[0], a[1], 'IN ' + (i + 1), '#ffd16b');
      this.marker(c, b[0], b[1], 'CORE', '#ff7185');
    });
    if (game.selectedTowerUid) {
      const t = game.towers.find((x) => x.uid === game.selectedTowerUid);
      if (t) this.drawRange(c, t);
    }
    this.drawSynergies(c);
    // Towers and enemies are sorted by vertical location for better faux depth.
    [...game.towers].sort((a, b) => a.y - b.y).forEach((t) => this.drawTower(c, t));
    for (const p of game.projectiles) this.drawProjectile(c, p);
    [...game.enemies].sort((a, b) => a.y - b.y).forEach((e) => this.drawEnemy(c, e));
    for (const fx of game.effects) this.drawEffect(c, fx);
    this.drawParticles(c);
    for (const item of game.floating) {
      c.save();
      const a = Math.max(0, item.life / item.max);
      c.globalAlpha = a;
      c.fillStyle = item.color;
      c.font = '900 ' + (item.size || 12) + 'px system-ui';
      c.textAlign = 'center';
      c.shadowColor = '#08121d';
      c.shadowBlur = 5;
      c.fillText(item.text, item.x, item.y);
      c.restore();
    }
    this.drawPreview(c);
    if (game.repositionUid) {
      const t = game.towers.find((x) => x.uid === game.repositionUid);
      if (t && pointer.inside) {
        c.strokeStyle = '#78efb5';
        c.lineWidth = 2;
        c.setLineDash([6, 5]);
        c.beginPath();
        c.arc(pointer.x, pointer.y, 25, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
      }
    }
    if (this.screenFlash > 0) {
      c.fillStyle =
        'rgba(255,225,151,' +
        (this.screenFlash * 0.12 * (meta.settings.visualFlash ?? 0.55)) / 0.55 +
        ')';
      c.fillRect(0, 0, w, h);
    }
    c.restore();
  },
  canvasViewport() {
    const el = this.canvas;
    if (!el) return { left: 0, top: 0, width: WORLD.width, height: WORLD.height };
    const rect = el.getBoundingClientRect();
    const insetX = el.clientLeft || 0,
      insetY = el.clientTop || 0;
    const boxWidth = el.clientWidth || Math.max(0, rect.width - insetX * 2);
    const boxHeight = el.clientHeight || Math.max(0, rect.height - insetY * 2);
    if (!boxWidth || !boxHeight)
      return { left: rect.left, top: rect.top, width: rect.width || 1, height: rect.height || 1 };
    const fit = Math.min(boxWidth / WORLD.width, boxHeight / WORLD.height);
    const width = WORLD.width * fit,
      height = WORLD.height * fit;
    return {
      left: rect.left + insetX + (boxWidth - width) / 2,
      top: rect.top + insetY + (boxHeight - height) / 2,
      width,
      height,
    };
  },
  clientToScreen(clientX, clientY) {
    const view = this.canvasViewport();
    return {
      x: ((clientX - view.left) / view.width) * WORLD.width,
      y: ((clientY - view.top) / view.height) * WORLD.height,
    };
  },
  screenToWorld(screenX, screenY, camera = this.camera) {
    const cx = WORLD.width / 2,
      cy = WORLD.height / 2;
    return {
      x: (screenX - cx - camera.x) / camera.scale + cx,
      y: (screenY - cy - camera.y) / camera.scale + cy,
    };
  },
  worldToScreen(worldX, worldY, camera = this.camera) {
    const cx = WORLD.width / 2,
      cy = WORLD.height / 2;
    return {
      x: cx + camera.x + (worldX - cx) * camera.scale,
      y: cy + camera.y + (worldY - cy) * camera.scale,
    };
  },
  cameraOffsetLimits(scale) {
    return {
      x: (Math.abs(1 - scale) * WORLD.width) / 2,
      y: (Math.abs(1 - scale) * WORLD.height) / 2,
    };
  },
  clampCamera(scale, x, y) {
    const s = Math.max(this.zoomLimits.min, Math.min(this.zoomLimits.max, Number(scale) || 1));
    const limit = this.cameraOffsetLimits(s);
    return {
      scale: s,
      x: Math.max(-limit.x, Math.min(limit.x, Number(x) || 0)),
      y: Math.max(-limit.y, Math.min(limit.y, Number(y) || 0)),
    };
  },
  setCameraTarget(scale, x, y) {
    const next = this.clampCamera(scale, x, y);
    this.camera.targetScale = next.scale;
    this.camera.targetX = next.x;
    this.camera.targetY = next.y;
    return next;
  },
  stopCameraMotion() {
    this.camera.targetScale = this.camera.scale;
    this.camera.targetX = this.camera.x;
    this.camera.targetY = this.camera.y;
  },
  resetCamera() {
    this.camera.scale = 1;
    this.camera.x = 0;
    this.camera.targetScale = 1;
    this.camera.targetX = 0;
    this.camera.targetY = 0;
    this.camera.lastFrame = 0;
  },
  updateCamera() {
    const now =
      typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const dt = this.camera.lastFrame
      ? Math.min(0.05, Math.max(0, (now - this.camera.lastFrame) / 1000))
      : 1 / 60;
    this.camera.lastFrame = now;
    const amount = 1 - Math.exp(-16 * dt);
    this.camera.scale += (this.camera.targetScale - this.camera.scale) * amount;
    this.camera.x += (this.camera.targetX - this.camera.x) * amount;
    this.camera.y += (this.camera.targetY - this.camera.y) * amount;
    const safe = this.clampCamera(this.camera.scale, this.camera.x, this.camera.y);
    this.camera.scale = safe.scale;
    this.camera.x = safe.x;
    this.camera.y = safe.y;
    if (Math.abs(this.camera.targetScale - this.camera.scale) < 0.0005)
      this.camera.scale = this.camera.targetScale;
    if (Math.abs(this.camera.targetX - this.camera.x) < 0.02) this.camera.x = this.camera.targetX;
    if (Math.abs(this.camera.targetY - this.camera.y) < 0.02) this.camera.y = this.camera.targetY;
  },
  zoomAt(scale, screenX, screenY) {
    const targetCamera = {
      scale: this.camera.targetScale,
      x: this.camera.targetX,
      y: this.camera.targetY,
    };
    const anchor = this.screenToWorld(screenX, screenY, targetCamera);
    const safeScale = Math.max(this.zoomLimits.min, Math.min(this.zoomLimits.max, scale));
    const cx = WORLD.width / 2,
      cy = WORLD.height / 2;
    return this.setCameraTarget(
      safeScale,
      screenX - cx - (anchor.x - cx) * safeScale,
      screenY - cy - (anchor.y - cy) * safeScale
    );
  },
  beginPinch(points) {
    this.stopCameraMotion();
    const a = points[0].last,
      b = points[1].last;
    const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    return {
      mode: 'pinch',
      startDistance: Math.max(1, this.distance(a, b)),
      startScale: this.camera.scale,
      anchorWorld: this.screenToWorld(midpoint.x, midpoint.y),
    };
  },
  attach(canvasEl) {
    if (!canvasEl || canvasEl.dataset.visualAttached) return;
    canvasEl.dataset.visualAttached = '1';
    canvasEl.style.touchAction = 'none';
    this.canvas = canvasEl;
    const active = new Map(),
      getPoint = (e) => this.clientToScreen(e.clientX, e.clientY);
    let mouseGesture = null;
    const capture = (id) => {
      try {
        canvasEl.setPointerCapture(id);
      } catch (error) {}
    };
    canvasEl.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'touch') {
          e.preventDefault();
          e.stopImmediatePropagation();
          capture(e.pointerId);
          const point = getPoint(e),
            item = { start: point, last: point, moved: false };
          active.set(e.pointerId, item);
          if (active.size === 1) {
            this.stopCameraMotion();
            this.gesture = {
              mode: 'tap',
              startPoint: point,
              startX: this.camera.x,
              startY: this.camera.y,
            };
          } else if (active.size === 2) {
            active.forEach((p) => (p.moved = true));
            this.gesture = this.beginPinch([...active.values()]);
          } else {
            active.forEach((p) => (p.moved = true));
          }
          return;
        }
        if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        capture(e.pointerId);
        this.stopCameraMotion();
        const point = getPoint(e);
        mouseGesture = {
          pointerId: e.pointerId,
          button: e.button,
          mode: e.button === 0 ? 'click' : 'pan',
          startPoint: point,
          startX: this.camera.x,
          startY: this.camera.y,
        };
      },
      true
    );
    canvasEl.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch' && active.has(e.pointerId)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const item = active.get(e.pointerId),
            now = getPoint(e);
          if (Math.hypot(now.x - item.start.x, now.y - item.start.y) > 6) item.moved = true;
          item.last = now;
          if (active.size >= 2) {
            if (this.gesture?.mode !== 'pinch')
              this.gesture = this.beginPinch([...active.values()]);
            const points = [...active.values()].slice(0, 2),
              a = points[0].last,
              b = points[1].last;
            const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
            const distance = Math.max(1, this.distance(a, b));
            const scale = (this.gesture.startScale * distance) / this.gesture.startDistance;
            const safeScale = Math.max(this.zoomLimits.min, Math.min(this.zoomLimits.max, scale));
            const cx = WORLD.width / 2,
              cy = WORLD.height / 2,
              anchor = this.gesture.anchorWorld;
            this.setCameraTarget(
              safeScale,
              midpoint.x - cx - (anchor.x - cx) * safeScale,
              midpoint.y - cy - (anchor.y - cy) * safeScale
            );
            points.forEach((p) => (p.moved = true));
          } else if (active.size === 1) {
            if (item.moved && this.gesture?.mode === 'tap') this.gesture.mode = 'pan';
            if (this.gesture?.mode === 'pan') {
              this.setCameraTarget(
                this.camera.targetScale,
                this.gesture.startX + now.x - this.gesture.startPoint.x,
                this.gesture.startY + now.y - this.gesture.startPoint.y
              );
            } else {
              this.pointerMove(e);
            }
          }
          return;
        }
        if (mouseGesture && mouseGesture.pointerId === e.pointerId) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const now = getPoint(e);
          if (
            mouseGesture.mode === 'click' &&
            Math.hypot(now.x - mouseGesture.startPoint.x, now.y - mouseGesture.startPoint.y) > 6
          )
            mouseGesture.mode = 'pan';
          if (mouseGesture.mode === 'pan') {
            this.setCameraTarget(
              this.camera.targetScale,
              mouseGesture.startX + now.x - mouseGesture.startPoint.x,
              mouseGesture.startY + now.y - mouseGesture.startPoint.y
            );
          } else this.pointerMove(e);
        }
      },
      true
    );
    const finish = (e) => {
      if (e.pointerType === 'touch' && active.has(e.pointerId)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const item = active.get(e.pointerId),
          endingGesture = this.gesture;
        active.delete(e.pointerId);
        if (active.size === 1 && endingGesture?.mode === 'pinch') {
          const remaining = [...active.values()][0];
          this.stopCameraMotion();
          remaining.moved = true;
          this.gesture = {
            mode: 'pan',
            startPoint: remaining.last,
            startX: this.camera.targetX,
            startY: this.camera.targetY,
          };
        } else if (active.size === 0) {
          if (e.type === 'pointerup' && endingGesture?.mode === 'tap' && item && !item.moved) {
            this.pointerMove(e);
            if (typeof onCanvasClick === 'function')
              onCanvasClick({
                clientX: e.clientX,
                clientY: e.clientY,
                pointerType: 'touch',
                preventDefault() {},
                stopPropagation() {},
              });
          }
          this.gesture = null;
        }
        return;
      }
      if (mouseGesture && mouseGesture.pointerId === e.pointerId) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const ending = mouseGesture;
        mouseGesture = null;
        if (e.type === 'pointerup' && ending.mode === 'click') {
          this.pointerMove(e);
          if (typeof onCanvasClick === 'function')
            onCanvasClick({
              clientX: e.clientX,
              clientY: e.clientY,
              pointerType: e.pointerType,
              preventDefault() {},
              stopPropagation() {},
            });
        }
      }
    };
    canvasEl.addEventListener('pointerup', finish, true);
    canvasEl.addEventListener('pointercancel', finish, true);
    canvasEl.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const point = this.clientToScreen(e.clientX, e.clientY);
        const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? WORLD.height : 1);
        this.zoomAt(this.camera.targetScale * Math.exp(-delta * 0.00125), point.x, point.y);
      },
      { passive: false }
    );
    canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());
  },
  distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  },
  pointerMove(event) {
    VFX_BASE_MOVE(event);
    const point = this.clientToScreen(event.clientX, event.clientY),
      world = this.screenToWorld(point.x, point.y);
    pointer.x = world.x;
    pointer.y = world.y;
    pointer.inside = true;
  },
  setQuality(q) {
    if (!this.qualityScale[q]) return;
    this.quality = q;
    meta.settings.graphicsQuality = q;
    this.cache.clear();
    ultSave();
    toast('Graphics quality set to ' + q.toUpperCase() + '.', 'good');
    this.updateDeviceClass();
  },
  updateDeviceClass() {
    if (
      this.settings.autoQuality &&
      (matchMedia('(max-width:760px)').matches || (navigator.maxTouchPoints || 0) > 0) &&
      (navigator.deviceMemory || 4) <= 4 &&
      this.quality === 'ultra'
    )
      this.quality = 'medium';
    document.body.dataset.graphics = this.quality;
    document.body.classList.toggle(
      'visual-mobile',
      matchMedia('(max-width: 760px)').matches || navigator.maxTouchPoints > 0
    );
  },
};
VFX.init();
VFX.updateDeviceClass();
window.addEventListener('resize', () => VFX.updateDeviceClass());
const VFX_BASE_MOVE = onCanvasMove;
const VFX_BASE_DRAW = drawBattlefield;
const VFX_BASE_RENDER = renderGame;
const VFX_BASE_FIRE = fireTower;
const VFX_BASE_DAMAGE = applyDamage;
const VFX_BASE_PLACE = placeTower;
const VFX_BASE_SELL = sellTower;
const VFX_BASE_KILL = killEnemy;
const VFX_BASE_UPDATE = updateGame;
const VFX_BASE_PROJECTILES = updateProjectiles;
const VFX_BASE_TOWERLIST = renderTowerList;
const VFX_BASE_COMMAND = renderCommandPanel;
const VFX_BASE_MENU = renderMenu;
const VFX_BASE_SETTINGS = renderSettings;
const VFX_BASE_SHOP = renderShop;
const VFX_BASE_COLLECTION = renderCollection;
const VFX_BASE_ACHIEVEMENTS = renderAchievements;
const VFX_BASE_BUY = buyItem;
const VFX_BASE_UPGRADE = upgradeTower;
onCanvasMove = function (event) {
  VFX.pointerMove(event);
};
drawTower = function (c, t) {
  VFX.drawTower(c, t);
};
drawEnemy = function (c, e) {
  VFX.drawEnemy(c, e);
};
drawEffect = function (c, fx) {
  VFX.drawEffect(c, fx);
};
drawBattlefield = function () {
  VFX.draw();
};
fireTower = function (t, dt) {
  const oldCooldown = t.cooldown,
    oldProjectiles = game?.projectiles.length || 0,
    oldEffects = game?.effects.length || 0;
  VFX_BASE_FIRE(t, dt);
  if (
    game &&
    t.cooldown > oldCooldown + 0.001 &&
    (game.projectiles.length > oldProjectiles || game.effects.length > oldEffects)
  ) {
    t._vfx ||= { recoil: 0, heat: 0, idle: 0 };
    t._vfx.recoil = 6;
    t._vfx.heat = 1;
    const d = getTower(t.type);
    VFX.emit(t.x, t.y, d.color, 5, 45, 0.22, 2, true);
    if (game.projectiles.length > oldProjectiles) {
      const p = game.projectiles.at(-1);
      p._prev = { x: p.x, y: p.y };
    }
  }
};
placeTower = function (type, x, y) {
  const count = game?.towers.length || 0;
  VFX_BASE_PLACE(type, x, y);
  if (game && game.towers.length > count) {
    const t = game.towers.at(-1),
      d = getTower(type);
    VFX.burst(x, y, d.color, true);
    VFX.rewardBanner('DEFENSE PLATFORM DEPLOYED', d.name);
  }
};
sellTower = function () {
  const t = game?.towers.find((x) => x.uid === game.selectedTowerUid);
  if (t) VFX.emit(t.x, t.y, '#ffcd84', 12, 90, 0.4, 2, true);
  VFX_BASE_SELL();
};
applyDamage = function (enemy, amount, type, tower = null) {
  const before = enemy?.hp || 0;
  VFX_BASE_DAMAGE(enemy, amount, type, tower);
  if (enemy && enemy.hp < before) {
    const color =
      type === 'fire'
        ? '#ff9c58'
        : type === 'ice'
          ? '#9aefff'
          : type === 'poison'
            ? '#9ee77a'
            : type === 'electric'
              ? '#d9adff'
              : type === 'explosive'
                ? '#ffc47e'
                : '#d7f1ff';
    VFX.emit(
      enemy.x,
      enemy.y,
      color,
      enemy.boss ? 12 : 5,
      enemy.boss ? 95 : 55,
      0.28,
      enemy.boss ? 3 : 1.8,
      true
    );
    if (enemy.hp <= 0 && !enemy._vfxDeath) {
      enemy._vfxDeath = true;
      VFX.burst(enemy.x, enemy.y, color, !!enemy.boss);
      VFX.combo++;
      VFX.comboTimer = 2.6;
      if (VFX.combo >= 5 && game.floating.length < 90)
        game.floating.push({
          x: enemy.x,
          y: enemy.y - 25,
          text: 'COMBO x' + VFX.combo,
          color: '#ffe28c',
          life: 0.8,
          max: 0.8,
          size: 14,
        });
    }
  }
};
killEnemy = function (enemy) {
  const wasAlive = enemy && enemy.hp <= 0 && !enemy._vfxDeath;
  VFX_BASE_KILL(enemy);
  if (wasAlive && enemy) {
    enemy._vfxDeath = true;
    VFX.burst(enemy.x, enemy.y, ENEMIES[enemy.type]?.color || '#e7efff', !!enemy.boss);
    if (enemy.boss) {
      VFX.screenFlash = 0.7;
      VFX.combo = 0;
      VFX.comboTimer = 0;
      toast('BOSS DEFEATED · ' + (ENEMIES[enemy.type]?.name || 'Target'), 'good');
    }
  }
};
updateProjectiles = function (dt) {
  const before = new Map((game?.projectiles || []).map((p) => [p.uid, { x: p.x, y: p.y }]));
  VFX_BASE_PROJECTILES(dt);
  if (game)
    for (const p of game.projectiles) {
      const prev = before.get(p.uid);
      if (prev) {
        p._prev = prev;
        if (VFX.settings.trails && Math.random() < 0.85)
          VFX.emit(p.x, p.y, p.color || '#c6f6ff', 1, 9, 0.2, 1.3, false);
      }
    }
};
updateGame = function (dt) {
  const active = !!(game && game.waveActive),
    wave = game?.wave || 0;
  VFX_BASE_UPDATE(dt);
  VFX.update(dt);
  if (
    game &&
    active &&
    !game.waveActive &&
    game.wave === wave &&
    game.status === 'playing' &&
    game.enemies.length === 0 &&
    game.spawnQueue.length === 0
  ) {
    if (VFX.lastCelebratedWave !== wave) {
      VFX.lastCelebratedWave = wave;
      VFX.rewardBanner('WAVE ' + wave + ' CLEARED', 'Defense line holding');
      VFX.emit(450, 85, '#75edbc', 22, 115, 0.55, 3, true);
    }
  }
};
renderGame = function () {
  const nextGame = game;
  VFX_BASE_RENDER();
  if (nextGame && VFX.cameraGame !== nextGame) {
    VFX.cameraGame = nextGame;
    VFX.resetCamera();
  }
  VFX.attach(canvas);
  VFX.updateDeviceClass();
};
renderTowerList = function () {
  VFX_BASE_TOWERLIST();
  const list = document.getElementById('tower-list');
  if (!list) return;
  list.querySelectorAll('.tower-option').forEach((button) => {
    const d = getTower(button.dataset.tower);
    if (!d) return;
    const icon = button.querySelector('.mini-icon');
    if (icon) {
      icon.style.color = d.color;
      icon.style.background = 'linear-gradient(145deg,' + d.color + '2d,rgba(9,27,44,.9))';
      icon.style.border = '1px solid ' + d.color + '66';
      icon.textContent = d.icon;
    }
  });
};
renderCommandPanel = function () {
  VFX_BASE_COMMAND();
  const panel = document.querySelector('.command-panel');
  if (panel && document.body.classList.contains('visual-mobile'))
    panel.classList.toggle(
      'mobile-expanded',
      !!(game && (game.selectedTowerUid || game.selectedEnemyUid))
    );
};
renderMenu = function () {
  VFX_BASE_MENU();
  VFX.enhanceMapCards();
};
renderShop = function () {
  VFX_BASE_SHOP();
  VFX.enhanceTowerCards();
};
renderCollection = function () {
  VFX_BASE_COLLECTION();
  VFX.enhanceTowerCards();
};
renderAchievements = function () {
  VFX_BASE_ACHIEVEMENTS();
};
renderSettings = function () {
  VFX_BASE_SETTINGS();
  VFX.appendVisualSettings();
};
buyItem = function (id) {
  const unlockedBefore = new Set(meta.unlocked);
  VFX_BASE_BUY(id);
  const item = SHOP_ITEMS.find((x) => x.id === id);
  if (
    item?.type === 'tower' &&
    !unlockedBefore.has(item.reward) &&
    meta.unlocked.includes(item.reward)
  ) {
    VFX.burst(450, 230, getTower(item.reward)?.color || '#61dce8', true);
    VFX.rewardBanner('PLATFORM UNLOCKED', getTower(item.reward)?.name || 'New platform');
  }
};
upgradeTower = function (branch) {
  const t = game?.towers.find((x) => x.uid === game.selectedTowerUid),
    before = t?.level || 0;
  VFX_BASE_UPGRADE(branch);
  if (t && t.level > before) {
    VFX.burst(t.x, t.y, getTower(t.type).color, true);
    VFX.rewardBanner('SYSTEM UPGRADED', getTower(t.type).name + ' · ' + branch.toUpperCase());
  }
};
VFX.enhanceMapCards = function () {
  document.querySelectorAll('.map-card').forEach((card) => {
    if (card.querySelector('.visual-map-preview')) return;
    const id = card.dataset.map,
      map = getMap(id);
    const art = card.querySelector('.map-art');
    if (!art || !map) return;
    const cv = document.createElement('canvas');
    cv.className = 'visual-map-preview';
    cv.width = 450;
    cv.height = 150;
    art.prepend(cv);
    const c = cv.getContext('2d');
    const p = VFX.palette(map);
    c.fillStyle = p[0];
    c.fillRect(0, 0, 450, 150);
    c.globalAlpha = 0.4;
    for (let i = 0; i < 18; i++) {
      c.fillStyle = p[2];
      c.beginPath();
      c.arc((i * 71) % 450, (i * 37) % 150, 8 + (i % 4) * 7, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    const path = map.path;
    c.beginPath();
    path.forEach((pt, i) =>
      i ? c.lineTo(pt[0] / 2, pt[1] / (560 / 150)) : c.moveTo(pt[0] / 2, pt[1] / (560 / 150))
    );
    c.strokeStyle = '#e3c995';
    c.lineWidth = 11;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  });
};
VFX.enhanceTowerCards = function () {
  document.querySelectorAll('.content-card').forEach((card) => {
    if (card.querySelector('.visual-tower-preview')) return;
    const heading = card.querySelector('h3');
    if (!heading) return;
    const d = TOWERS.find((t) => t.name === heading.textContent.trim());
    if (!d) return;
    const cv = document.createElement('canvas');
    cv.className = 'visual-tower-preview';
    cv.width = 180;
    cv.height = 92;
    heading.parentNode.insertBefore(cv, heading);
    const c = cv.getContext('2d');
    c.fillStyle = 'rgba(5,17,30,.48)';
    c.fillRect(0, 0, 180, 92);
    c.save();
    c.translate(90, 55);
    VFX.drawTower(c, {
      type: d.id,
      uid: -3,
      x: 0,
      y: 0,
      level: 5,
      evolved: false,
      rotation: 0,
      upgrades: { damage: 2, speed: 1, special: 2 },
    });
    c.restore();
  });
};
VFX.rewardBanner = function (title, sub) {
  const old = document.getElementById('visual-reward-banner');
  if (old) old.remove();
  const node = document.createElement('div');
  node.id = 'visual-reward-banner';
  node.innerHTML =
    '<div class="reward-banner-kicker">' + title + '</div><strong>' + sub + '</strong>';
  document.body.appendChild(node);
  setTimeout(() => node.classList.add('visible'), 20);
  setTimeout(() => node.classList.remove('visible'), 2200);
  setTimeout(() => node.remove(), 2700);
};
VFX.appendVisualSettings = function () {
  const page = document.querySelector('.page-wrap');
  if (!page || document.getElementById('visual-quality-panel')) return;
  const panel = document.createElement('section');
  panel.id = 'visual-quality-panel';
  panel.className = 'content-card visual-settings-panel';
  const toggles = [
    ['visualShadows', 'Detailed tower and terrain shadows'],
    ['visualAmbient', 'Ambient lighting and atmosphere'],
    ['visualGlow', 'Tower energy glow'],
    ['visualTrails', 'Projectile trails'],
    ['visualBackground', 'Background environment details'],
    ['visualAutoQuality', 'Automatic mobile quality adjustment'],
  ];
  panel.innerHTML =
    '<div class="eyebrow">Graphics engine</div><h2>Visual quality profile</h2><p>Choose a preset, then tune the visual effects independently. Changes apply immediately and save to this browser profile.</p><div class="visual-quality-options">' +
    ['low', 'medium', 'high', 'ultra']
      .map(
        (q) =>
          '<button class="visual-quality-button ' +
          (VFX.quality === q ? 'active' : '') +
          '" data-quality="' +
          q +
          '"><b>' +
          q.toUpperCase() +
          '</b><small>' +
          {
            low: 'Battery friendly',
            medium: 'Balanced',
            high: 'Detailed',
            ultra: 'Maximum effects',
          }[q] +
          '</small></button>'
      )
      .join('') +
    '</div><div class="visual-setting-row"><label for="visual-particle-density">Particle density</label><input id="visual-particle-density" type="range" min="0" max="1.5" step=".05" value="' +
    meta.settings.visualParticles +
    '"><b>' +
    Math.round(meta.settings.visualParticles * 100) +
    '%</b></div><div class="visual-toggle-grid">' +
    toggles
      .map(
        ([k, label]) =>
          '<label class="visual-toggle"><span>' +
          label +
          '</span><input type="checkbox" data-visual-setting="' +
          k +
          '" ' +
          (meta.settings[k] ? 'checked' : '') +
          '><i></i></label>'
      )
      .join('') +
    '</div><div class="visual-setting-row"><label for="visual-flash">Damage flash strength</label><input id="visual-flash" type="range" min="0" max="1" step=".05" value="' +
    (meta.settings.visualFlash ?? 0.55) +
    '"><b>' +
    Math.round((meta.settings.visualFlash ?? 0.55) * 100) +
    '%</b></div>';
  page.appendChild(panel);
  panel.querySelectorAll('[data-quality]').forEach((b) =>
    b.addEventListener('click', () => {
      VFX.setQuality(b.dataset.quality);
      renderSettings();
    })
  );
  panel.querySelectorAll('[data-visual-setting]').forEach((input) =>
    input.addEventListener('change', () => {
      meta.settings[input.dataset.visualSetting] = input.checked;
      VFX.settings.shadows = meta.settings.visualShadows;
      VFX.settings.ambient = meta.settings.visualAmbient;
      VFX.settings.glow = meta.settings.visualGlow;
      VFX.settings.trails = meta.settings.visualTrails;
      VFX.settings.background = meta.settings.visualBackground;
      VFX.settings.autoQuality = meta.settings.visualAutoQuality;
      VFX.cache.clear();
      ultSave();
    })
  );
  panel.querySelector('#visual-particle-density').addEventListener('input', (e) => {
    meta.settings.visualParticles = Number(e.target.value);
    e.target.nextElementSibling.textContent = Math.round(meta.settings.visualParticles * 100) + '%';
  });
  panel.querySelector('#visual-particle-density').addEventListener('change', ultSave);
  panel.querySelector('#visual-flash').addEventListener('input', (e) => {
    meta.settings.visualFlash = Number(e.target.value);
    e.target.nextElementSibling.textContent = Math.round(meta.settings.visualFlash * 100) + '%';
  });
};
