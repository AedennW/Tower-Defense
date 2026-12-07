/* Tower model overhaul: bespoke 2.5D tower assets only. Gameplay and battlefield systems are untouched. */
(() => {
  'use strict';

  const IDS = [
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
    'laser',
    'drone',
    'arc',
    'railgun',
    'plasma',
    'orbital',
    'gravity',
    'chrono',
    'mine',
    'shield',
    'emp',
    'phoenix',
    'void',
    'quantum',
    'storm',
    'bio',
    'war',
    'arcane',
    'crystal',
    'sentinel',
    'guardian',
    'blackhole',
    'meteor',
    'antiair',
    'healer',
    'artillery',
    'soundwave',
    'mirror',
    'portal',
    'summoner',
    'mech',
    'missile',
    'magnetic',
    'radiation',
    'timebomb',
    'swarm',
    'flak',
    'ghost',
    'singularity',
    'sunforge',
  ];

  const ink = '#091827';
  const steel = '#263e53';
  const pale = '#d9e8ef';

  function path(c, pts) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
  }

  function poly(c, pts, top, side, stroke = ink, depth = 4, lineWidth = 1.35) {
    path(
      c,
      pts.map((p) => [p[0], p[1] + depth])
    );
    c.fillStyle = side || '#152a3c';
    c.fill();
    const ys = pts.map((p) => p[1]);
    const g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys) + 2);
    g.addColorStop(0, top);
    g.addColorStop(0.55, side || '#405a6d');
    g.addColorStop(1, '#14283a');
    path(c, pts);
    c.fillStyle = g;
    c.strokeStyle = stroke;
    c.lineWidth = lineWidth;
    c.fill();
    c.stroke();
    c.save();
    c.globalAlpha = 0.45;
    c.strokeStyle = '#f2fbff';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(pts[0][0] + 2, pts[0][1] + 0.7);
    for (let i = 1; i < Math.min(pts.length, 4); i++) c.lineTo(pts[i][0] - 1, pts[i][1] + 0.7);
    c.stroke();
    c.restore();
  }

  function plate(c, x, y, w, h, r, top = '#9eb4c1', bottom = '#263d50') {
    const g = c.createLinearGradient(x, y, x + w * 0.28, y + h);
    g.addColorStop(0, top);
    g.addColorStop(0.42, '#526f83');
    g.addColorStop(1, bottom);
    c.fillStyle = g;
    c.strokeStyle = ink;
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
    c.stroke();
    c.save();
    c.strokeStyle = 'rgba(244,251,255,.58)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(x + r, y + 1.2);
    c.lineTo(x + w - r, y + 1.2);
    c.stroke();
    c.fillStyle = 'rgba(4,12,22,.3)';
    c.fillRect(x + 3, y + h - 3, Math.max(1, w - 6), 1.5);
    c.restore();
  }

  function bolt(c, x, y, r = 1.35) {
    c.fillStyle = '#dce9ef';
    c.strokeStyle = '#172b3b';
    c.lineWidth = 0.6;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.strokeStyle = '#526b7d';
    c.lineWidth = 0.55;
    c.beginPath();
    c.moveTo(x - r * 0.55, y);
    c.lineTo(x + r * 0.55, y);
    c.stroke();
  }

  function rivets(c, x1, x2, y, n = 4) {
    for (let i = 0; i < n; i++) bolt(c, x1 + (x2 - x1) * (n === 1 ? 0.5 : i / (n - 1)), y, 1.05);
  }

  function glow(c, x, y, r, color, alpha = 1, blur = 14) {
    c.save();
    c.globalAlpha = alpha;
    c.shadowColor = color;
    c.shadowBlur = blur;
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function line(c, x1, y1, x2, y2, color = '#a9c1ce', width = 2) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  }

  function ring(c, x, y, rx, ry, color, width = 2, rotation = 0, alpha = 1) {
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  function crystal(c, x, y, w, h, color, tip = '#f2ffff') {
    const pts = [
      [x, y - h],
      [x + w * 0.48, y - h * 0.34],
      [x + w * 0.5, y],
      [x - w * 0.5, y],
      [x - w * 0.42, y - h * 0.34],
    ];
    poly(c, pts, color, '#24475c', '#e8fbff', 2, 0.85);
    c.save();
    c.globalAlpha = 0.78;
    path(c, [
      [x, y - h],
      [x + w * 0.48, y - h * 0.34],
      [x, y - 2],
    ]);
    c.fillStyle = tip;
    c.fill();
    c.restore();
  }

  function gear(c, x, y, r, color, phase = 0, teeth = 8) {
    c.save();
    c.translate(x, y);
    c.rotate(phase);
    c.fillStyle = '#344f64';
    c.strokeStyle = '#b8cbd5';
    c.lineWidth = 1.2;
    c.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rr = i % 2 ? r * 0.82 : r;
      const px = Math.cos(a) * rr,
        py = Math.sin(a) * rr * 0.62;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#e7f6fb';
    c.lineWidth = 0.8;
    c.stroke();
    c.restore();
  }

  function cylinderY(c, x, y, w, h, accent, topColor = '#d8e6eb') {
    c.fillStyle = '#263e4d';
    c.fillRect(x, y + 4, w, h - 4);
    c.fillStyle = accent;
    c.fillRect(x + 2, y + 3, w - 4, h - 6);
    c.fillStyle = '#101f2c';
    c.beginPath();
    c.ellipse(x + w / 2, y + h - 3, w / 2, 3.5, 0, 0, Math.PI * 2);
    c.fill();
    const g = c.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#22394c');
    g.addColorStop(0.24, '#b5c9d3');
    g.addColorStop(0.55, accent);
    g.addColorStop(1, '#142a3b');
    c.fillStyle = g;
    c.fillRect(x, y + 2, w, h - 5);
    c.fillStyle = topColor;
    c.beginPath();
    c.ellipse(x + w / 2, y + 3, w / 2, 3.7, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 1;
    c.stroke();
    line(c, x + 2, y + 7, x + 2, y + h - 5, 'rgba(255,255,255,.45)', 0.8);
    line(c, x + w - 2, y + 7, x + w - 2, y + h - 5, 'rgba(0,0,0,.35)', 1);
  }

  function barrel(c, x, y, length, radius, accent, heat, recoil, style = 'rifled') {
    c.save();
    c.translate(x - Math.max(0, recoil || 0), y);
    c.fillStyle = 'rgba(0,0,0,.32)';
    c.beginPath();
    c.roundRect(0, -radius - 1, length + 2, radius * 2 + 4, radius);
    c.fill();
    const g = c.createLinearGradient(0, -radius, 0, radius);
    g.addColorStop(0, '#dce9ef');
    g.addColorStop(0.18, '#8fa8b6');
    g.addColorStop(0.48, accent || '#526f83');
    g.addColorStop(0.78, '#22394d');
    g.addColorStop(1, '#101f2d');
    c.fillStyle = g;
    c.strokeStyle = '#0b1a27';
    c.lineWidth = 1.25;
    c.beginPath();
    c.roundRect(0, -radius, length, radius * 2, Math.max(1, radius * 0.42));
    c.fill();
    c.stroke();
    if (style !== 'smooth') {
      plate(
        c,
        Math.max(1, length * 0.24),
        -radius - 1,
        Math.max(3, length * 0.18),
        2,
        1,
        '#e3eff3',
        '#465f70'
      );
      plate(c, length * 0.72, -radius - 1, Math.max(3, length * 0.12), 2, 1, '#9eb4c0', '#273f52');
    }
    c.fillStyle = '#dce8ed';
    c.fillRect(length - 4, -radius - 1.4, 4, radius * 2 + 2.8);
    c.fillStyle = '#0a1723';
    c.beginPath();
    c.ellipse(length, 0, Math.max(2, radius * 0.82), radius, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#aabfc9';
    c.lineWidth = 0.75;
    c.stroke();
    c.fillStyle = '#31495b';
    c.beginPath();
    c.ellipse(length, 0, radius * 0.47, radius * 0.62, 0, 0, Math.PI * 2);
    c.fill();
    if (heat > 0.04) {
      glow(c, length + 1, 0, 2 + heat * 3, accent || '#ffd18b', Math.min(0.9, heat), 9 + heat * 10);
    }
    if (style === 'rifled') {
      for (let i = 0; i < 3; i++)
        line(
          c,
          length * (0.35 + i * 0.12),
          -radius + 1,
          length * (0.35 + i * 0.12),
          radius - 1,
          'rgba(7,18,29,.38)',
          0.75
        );
    }
    c.restore();
  }

  function turret(c, t, x, y, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(Number(t.rotation) || 0);
    draw();
    c.restore();
  }

  function tread(c, x, y, w, h, phase = 0) {
    plate(c, x, y, w, h, h / 2, '#8ea4b1', '#172a3a');
    c.fillStyle = '#172a38';
    c.beginPath();
    c.roundRect(x + 2, y + 2, w - 4, h - 4, h / 2);
    c.fill();
    for (let i = 0; i < 4; i++) {
      const xx = x + 4 + (i * (w - 8)) / 3;
      c.fillStyle = '#738b9b';
      c.beginPath();
      c.arc(xx, y + h / 2, h * 0.23, 0, Math.PI * 2);
      c.fill();
    }
    line(c, x + 4, y + 2, x + w - 4, y + 2, '#dce8ee', 0.75);
    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate(phase);
    line(c, -w * 0.28, 0, w * 0.28, 0, '#263f52', 1);
    c.restore();
  }

  function supportCore(c, color, phase, size = 5) {
    glow(c, 0, -12, size + 2, color, 0.38, 18);
    c.fillStyle = '#132a3b';
    c.strokeStyle = '#c9dce5';
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(0, -12, size + 1, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, -12, size * (0.56 + Math.sin(phase * 2) * 0.07), 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f3ffff';
    c.beginPath();
    c.arc(-1.3, -13.5, Math.max(1.1, size * 0.22), 0, Math.PI * 2);
    c.fill();
  }

  function drawWeapon(c, t, color, length, radius, mountY = -13, style = 'rifled') {
    turret(c, t, -4, mountY, () => {
      plate(c, -8, -7, 17, 14, 4, '#aebfca', '#1b3042');
      plate(c, -5, -4, 10, 8, 2, '#3d5a70', '#172b3c');
      barrel(c, 3, 0, length, radius, '#8ca5b5', t._vfx?.heat || 0, t._vfx?.recoil || 0, style);
      bolt(c, -4, -5, 1.3);
      bolt(c, -4, 5, 1.3);
    });
  }

  function drawArmorPair(c, color, phase, size = 1) {
    poly(
      c,
      [
        [-15, -7],
        [-23, -12],
        [-21, 2],
        [-12, 8],
      ],
      '#8da5b4',
      '#263d50',
      '#0b1926',
      2
    );
    poly(
      c,
      [
        [15, -7],
        [23, -12],
        [21, 2],
        [12, 8],
      ],
      '#748e9f',
      '#1d3447',
      '#0b1926',
      2
    );
    line(c, -19, -8, -15, 2, '#d4e2e8', 1);
    line(c, 19, -8, 15, 2, '#d4e2e8', 1);
    bolt(c, -17, 1, 1.2);
    bolt(c, 17, 1, 1.2);
    if (size > 1) {
      glow(c, -19, -4, 2, color, 0.85, 8);
      glow(c, 19, -4, 2, color, 0.85, 8);
    }
  }

  function upgrades(c, t, color, phase) {
    const lv = t.level || 1,
      evolved = !!t.evolved,
      id = t.type;
    if (lv >= 2) drawArmorPair(c, color, phase, lv >= 4 ? 1.4 : 1);
    if (lv >= 4) {
      switch (id) {
        case 'cannon':
        case 'artillery':
        case 'mortar':
        case 'meteor':
          plate(c, -19, 4, 9, 8, 2, '#d6e0e5', '#34495a');
          plate(c, 10, 4, 9, 8, 2, '#aebfca', '#263d4f');
          break;
        case 'sniper':
        case 'railgun':
        case 'antiair':
        case 'flak':
          plate(c, -7, -29, 5, 10, 2, '#c5d7df', '#344f62');
          glow(c, 0, -28, 2.2, color, 0.9, 9);
          break;
        case 'tesla':
        case 'emp':
        case 'storm':
        case 'magnetic':
          ring(c, 0, -18, 15, 5, color, 1.7, 0, 0.9);
          break;
        case 'frost':
        case 'crystal':
        case 'phoenix':
        case 'arcane':
          crystal(c, -16, -11, 7, 15, color);
          crystal(c, 16, -11, 7, 15, color);
          break;
        case 'flame':
        case 'sunforge':
        case 'plasma':
        case 'laser':
          plate(c, -16, -17, 6, 13, 2, '#d9e6eb', '#435b6b');
          plate(c, 10, -17, 6, 13, 2, '#93aebc', '#2b4558');
          break;
        case 'support':
        case 'shield':
        case 'sentinel':
        case 'guardian':
        case 'healer':
          ring(c, 0, -18, 21, 7, color, 2, -0.12, 0.85);
          break;
        case 'drone':
        case 'war':
        case 'swarm':
        case 'missile':
          plate(c, -23, -19, 7, 13, 2, '#c1d1d9', '#283f52');
          plate(c, 16, -19, 7, 13, 2, '#a4bac6', '#243c4f');
          break;
        case 'gravity':
        case 'blackhole':
        case 'singularity':
        case 'void':
        case 'ghost':
        case 'portal':
        case 'quantum':
          ring(c, 0, -8, 21, 10, color, 2, phase * 0.15, 0.9);
          break;
        default:
          plate(c, -15, 5, 8, 5, 1, '#bdcbd3', '#2b4355');
          plate(c, 7, 5, 8, 5, 1, '#9eb3c0', '#273f51');
      }
    }
    if (lv >= 7) {
      switch (id) {
        case 'missile':
        case 'antiair':
        case 'flak':
        case 'war':
          cylinderY(c, -19, -29, 7, 19, '#9bb3be');
          cylinderY(c, 12, -29, 7, 19, '#9bb3be');
          break;
        case 'tesla':
        case 'storm':
        case 'emp':
        case 'magnetic':
          for (let i = -1; i <= 1; i++) {
            ring(c, i * 11, -21, 6, 4, color, 2, 0, 0.9);
            glow(c, i * 11, -21, 2, color, 0.9);
          }
          break;
        case 'frost':
        case 'crystal':
        case 'phoenix':
        case 'arcane':
        case 'guardian':
          crystal(c, -21, -12, 8, 21, color);
          crystal(c, 21, -12, 8, 21, color);
          break;
        case 'sniper':
        case 'railgun':
        case 'cannon':
        case 'artillery':
          turret(c, t, -4, -13, () => {
            barrel(c, 1, -7, 31, 2.4, '#c4d3db', 0, 0, 'smooth');
          });
          break;
        case 'support':
        case 'shield':
        case 'sentinel':
        case 'healer':
          plate(c, -4, -36, 8, 14, 2, '#d2e2e9', '#354f61');
          glow(c, 0, -34, 3, color, 1, 14);
          break;
        case 'gravity':
        case 'blackhole':
        case 'singularity':
        case 'void':
        case 'ghost':
        case 'portal':
          ring(c, 0, -7, 28, 12, color, 2.6, phase * 0.3, 0.9);
          break;
        default:
          plate(c, -4, -28, 8, 9, 2, '#cfdae0', '#2e4859');
          glow(c, 0, -27, 2.5, color);
      }
    }
    if (evolved) {
      c.save();
      c.globalAlpha = 0.9;
      switch (id) {
        case 'cannon':
        case 'artillery':
        case 'mortar':
        case 'meteor':
          poly(
            c,
            [
              [-22, 5],
              [-27, -7],
              [-18, -15],
              [-8, -8],
              [-10, 8],
            ],
            '#e0e8eb',
            '#41596b',
            '#fff0d1',
            3
          );
          poly(
            c,
            [
              [22, 5],
              [27, -7],
              [18, -15],
              [8, -8],
              [10, 8],
            ],
            '#e0e8eb',
            '#41596b',
            '#fff0d1',
            3
          );
          break;
        case 'frost':
        case 'crystal':
        case 'phoenix':
        case 'arcane':
        case 'sunforge':
          crystal(c, -23, -9, 10, 25, color);
          crystal(c, 23, -9, 10, 25, color);
          break;
        case 'missile':
        case 'antiair':
        case 'flak':
        case 'war':
        case 'drone':
        case 'swarm':
          plate(c, -27, -20, 8, 16, 3, '#e1eaf0', '#263f52');
          plate(c, 19, -20, 8, 16, 3, '#d1e1e8', '#273f52');
          break;
        case 'gravity':
        case 'blackhole':
        case 'singularity':
        case 'void':
        case 'ghost':
        case 'portal':
        case 'quantum':
          ring(c, 0, -8, 31, 15, color, 3, phase * 0.45, 0.95);
          glow(c, 0, -10, 7, color, 0.4, 22);
          break;
        default:
          plate(c, -25, 3, 10, 8, 2, '#e0eaf0', '#283e50');
          plate(c, 15, 3, 10, 8, 2, '#d2dfe6', '#243c4f');
          glow(c, 0, -25, 4, color, 0.9, 18);
      }
      c.restore();
    }
  }

  function signatureFinish(c, t, color, phase, heat, recoil) {
    const id = t.type;
    const pulse = 0.55 + Math.sin(phase * 2.4) * 0.12;
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // A final, model-specific construction pass adds recognizable silhouettes,
    // exposed mechanisms and animated hardware without touching combat state.
    switch (id) {
      case 'scout':
        ring(c, 0, -28, 10, 3, '#d9eaf0', 1.1, phase * 0.22, 0.7);
        line(c, -12, -23, -17, -31, '#91aab8', 1.5);
        glow(c, -17, -31, 1.5, color, pulse, 7);
        break;
      case 'rapid':
        for (let i = 0; i < 5; i++) {
          const x = -10 + i * 5;
          line(c, x, -1, x + 2, 4, '#dce8ec', 0.8);
        }
        gear(c, -13, -9, 4, color, -phase * 4, 8);
        break;
      case 'cannon':
        plate(c, -17, -17, 8, 5, 1, '#d5e0e5', '#263d50');
        plate(c, 9, -17, 8, 5, 1, '#c0d0d8', '#263d50');
        line(c, -17, -12, -21, -5, '#d8e5eb', 2);
        line(c, 17, -12, 21, -5, '#d8e5eb', 2);
        break;
      case 'sniper':
        line(c, 12, -31, 21, -31, '#cbdce5', 1.5);
        line(c, 17, -35, 17, -27, '#cbdce5', 1.2);
        glow(c, 17, -31, 1.7, color, 0.55 + pulse * 0.35, 8);
        break;
      case 'frost':
        for (let i = 0; i < 3; i++) {
          const y = -24 + i * 7;
          line(c, -17, y, -11, y - 3, '#e7fcff', 0.9);
          line(c, 17, y, 11, y - 3, '#e7fcff', 0.9);
        }
        glow(c, 0, -14, 2.2, '#efffff', pulse, 12);
        break;
      case 'flame':
        for (let side of [-1, 1]) {
          line(c, side * 12, -20, side * 17, -25, '#e4b77c', 2);
          bolt(c, side * 15, -21, 1.2);
          glow(c, side * 17, -25, 1.7, '#ff9b51', 0.5 + heat * 0.45, 9);
        }
        break;
      case 'tesla':
        for (let i = 0; i < 4; i++) {
          const a = phase * 3.1 + (i * Math.PI) / 2;
          line(
            c,
            Math.cos(a) * 12,
            -25 + Math.sin(a) * 4,
            Math.cos(a + 0.25) * 20,
            -25 + Math.sin(a + 0.25) * 8,
            '#f1eaff',
            1
          );
        }
        break;
      case 'mortar':
        line(c, -17, -4, -23, -12, '#d7e4e9', 2);
        line(c, 17, -4, 23, -12, '#d7e4e9', 2);
        gear(c, 0, 8, 5, '#c0d0d8', phase * -0.7, 10);
        break;
      case 'poison':
        for (let i = 0; i < 3; i++) {
          const x = -12 + i * 12;
          line(c, x, -19, x + 2, -25, '#d9efad', 1);
          glow(c, x + 2, -25, 1.6, color, 0.55 + pulse * 0.3, 8);
        }
        break;
      case 'support':
        ring(c, 0, -25, 21, 7, '#fff0b8', 1.1, -phase * 0.08, 0.55);
        for (let side of [-1, 1]) {
          line(c, side * 12, -8, side * 19, -17, '#e6d7a9', 1.5);
          bolt(c, side * 15, -13);
        }
        break;
      case 'laser':
        ring(c, 0, -1, 11, 7, '#f5d8ff', 1.2, phase * 0.12, 0.85);
        glow(c, 0, -1, 2.5, color, 0.7 + pulse * 0.25, 15 + heat * 8);
        break;
      case 'drone':
        for (let i = 0; i < 4; i++) {
          const a = phase * 2 + (i * Math.PI) / 2;
          const x = Math.cos(a) * 22,
            y = -8 + Math.sin(a) * 11;
          line(c, x - 4, y - 5, x + 4, y + 5, '#e4f0f4', 1);
          glow(c, x, y, 1.5, color, 0.75, 7);
        }
        break;
      case 'arc':
        for (let i = 0; i < 3; i++) {
          const x = -12 + i * 12;
          line(c, x, -15, x + (i - 1) * 2, -22, '#f1eaff', 1);
        }
        break;
      case 'railgun':
        line(c, 7, -18, 40, -18, color, 1.1);
        line(c, 7, -12, 40, -12, '#e1eff5', 0.8);
        for (let i = 0; i < 4; i++) glow(c, 12 + i * 8, -15, 1.2, color, 0.55 + pulse * 0.3, 6);
        break;
      case 'plasma':
        ring(c, 0, -12, 18, 9, '#eee4ff', 1, -phase * 0.5, 0.7);
        glow(c, 0, -12, 2 + pulse, color, 0.6, 15);
        break;
      case 'orbital':
        for (let side of [-1, 1]) {
          line(c, side * 17, -22, side * 23, -31, '#cce5ef', 1.5);
          glow(c, side * 23, -31, 2, color, 0.8, 9);
        }
        break;
      case 'gravity':
      case 'blackhole':
      case 'singularity':
      case 'void':
      case 'ghost':
      case 'portal':
      case 'quantum':
        ring(c, 0, -12, 25, 11, '#f1eaff', 1, phase * 0.3, 0.42);
        for (let i = 0; i < 3; i++) {
          const a = -phase * 0.8 + i * 2.094;
          glow(c, Math.cos(a) * 20, -12 + Math.sin(a) * 8, 1.4, color, 0.85, 7);
        }
        break;
      case 'chrono':
        gear(c, 0, -23, 15, '#dcebf0', phase * 0.45, 12);
        line(c, 0, -23, 0, -31, '#fff2c5', 1.3);
        line(c, 0, -23, 6, -19, '#fff2c5', 1.3);
        break;
      case 'mine':
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + phase * 0.08;
          bolt(c, Math.cos(a) * 17, 2 + Math.sin(a) * 7, 1.25);
        }
        break;
      case 'shield':
      case 'sentinel':
      case 'guardian':
      case 'healer':
        ring(c, 0, -8, 24, 14, color, 1.3, phase * 0.12, 0.55);
        line(c, -15, -7, -9, -14, '#e9f8f7', 1.2);
        line(c, 15, -7, 9, -14, '#e9f8f7', 1.2);
        break;
      case 'emp':
      case 'storm':
      case 'magnetic':
        for (let side of [-1, 1]) {
          line(c, side * 8, -18, side * 15, -28, '#e8f4ff', 1.3);
          glow(c, side * 15, -28, 2, color, 0.7 + pulse * 0.2, 10);
        }
        break;
      case 'phoenix':
      case 'sunforge':
        for (let side of [-1, 1]) {
          poly(
            c,
            [
              [side * 5, -7],
              [side * 19, -22],
              [side * 23, -7],
              [side * 13, 2],
            ],
            '#f5c06d',
            '#70442d',
            '#fff0bf',
            2
          );
          glow(c, side * 18, -17, 2.2, color, 0.7 + heat * 0.2, 12);
        }
        break;
      case 'bio':
      case 'radiation':
        for (let i = 0; i < 3; i++) {
          const x = -11 + i * 11;
          line(c, x, -17, x + Math.sin(phase + i) * 3, -25, '#d9efaa', 1.2);
          glow(c, x, -25, 1.5, color, 0.55 + pulse * 0.3, 7);
        }
        break;
      case 'war':
      case 'antiair':
      case 'flak':
      case 'missile':
        for (let side of [-1, 1]) {
          plate(c, side * 12 - 3, -28, 6, 8, 2, '#dce8ed', '#2b4355');
          line(c, side * 12, -27, side * 12, -33, color, 1.2);
        }
        break;
      case 'soundwave':
        for (let i = 0; i < 4; i++)
          ring(
            c,
            0,
            -14,
            13 + i * 3 + Math.sin(phase * 2 + i) * 1.2,
            7 + i * 1.5,
            color,
            1,
            0,
            0.45 - i * 0.07
          );
        break;
      case 'mirror':
        for (let side of [-1, 1]) {
          line(c, side * 10, -23, side * 14, -30, '#f5ffff', 1.3);
          glow(c, side * 14, -30, 1.7, color, 0.7, 8);
        }
        break;
      case 'summoner':
        for (let i = 0; i < 3; i++) {
          const a = phase * 0.65 + i * 2.094;
          const x = Math.cos(a) * 19,
            y = -16 + Math.sin(a) * 7;
          ring(c, x, y, 5, 3, '#f2e7ff', 1, a, 0.85);
          glow(c, x, y, 2, color, 0.8, 10);
        }
        break;
      case 'mech':
        gear(c, -16, 8, 5, '#c5d4db', -phase, 9);
        gear(c, 16, 8, 5, '#c5d4db', phase, 9);
        line(c, -16, -5, -21, 5, '#d8e5eb', 2);
        line(c, 16, -5, 21, 5, '#d8e5eb', 2);
        break;
      case 'timebomb':
        ring(c, 0, -10, 21, 7, color, 1.3, phase * 0.1, 0.75);
        for (let side of [-1, 1]) {
          line(c, side * 8, -10, side * 8, -16, '#ffedc7', 1);
          glow(c, side * 8, -16, 1.4, '#ffcf8b', 0.8, 7);
        }
        break;
      case 'swarm':
        for (let i = 0; i < 6; i++) {
          const a = phase * 1.5 + (i * Math.PI) / 3;
          const x = Math.cos(a) * 19,
            y = -10 + Math.sin(a) * 11;
          line(c, x - 3, y, x + 3, y, '#e0edf0', 1);
          glow(c, x, y, 1.6, color, 0.75, 7);
        }
        break;
      case 'crystal':
        crystal(c, -17, -3, 5, 14, '#a7f6ff');
        crystal(c, 17, -3, 5, 14, '#a7f6ff');
        glow(c, 0, -16, 2.5, color, pulse, 12);
        break;
      case 'artillery':
        for (let side of [-1, 1]) {
          line(c, side * 16, -4, side * 22, 7, '#d2e0e6', 2.2);
          bolt(c, side * 20, 5, 1.4);
        }
        gear(c, 0, 8, 5, '#b9cbd4', phase, 10);
        break;
    }
    // Subtle bevel glints and recessed service vents make surfaces read as metal.
    if (
      ![
        'frost',
        'crystal',
        'arc',
        'arcane',
        'phoenix',
        'sunforge',
        'gravity',
        'blackhole',
        'singularity',
        'void',
        'ghost',
        'portal',
        'quantum',
        'bio',
        'radiation',
      ].includes(id)
    ) {
      line(c, -9, 10, 9, 10, 'rgba(235,246,250,.46)', 0.8);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = 'rgba(7,18,29,.55)';
        c.fillRect(-5 + i * 5, 5, 2.4, 1.2);
      }
    }
    c.restore();
  }

  // Each platform now sits on a purpose-built vehicle running gear. The
  // weapon silhouettes above remain tower-specific; this pass gives every
  // chassis its own track, wheel, hover or multi-pod propulsion arrangement.
  const VEHICLE_FRAMES = {
    scout: [0, 36, 10, 0],
    rapid: [0, 40, 12, 1],
    cannon: [0, 44, 14, 2],
    sniper: [1, 36, 10, 3],
    frost: [2, 40, 11, 4],
    flame: [1, 40, 13, 5],
    tesla: [3, 36, 11, 0],
    mortar: [0, 44, 13, 1],
    poison: [2, 38, 11, 2],
    support: [3, 40, 10, 3],
    laser: [1, 40, 11, 4],
    drone: [2, 42, 11, 5],
    arc: [3, 38, 11, 0],
    railgun: [0, 46, 11, 1],
    plasma: [2, 40, 12, 2],
    orbital: [3, 44, 11, 3],
    gravity: [2, 38, 12, 4],
    chrono: [1, 36, 11, 5],
    mine: [0, 42, 13, 0],
    shield: [2, 40, 12, 1],
    emp: [3, 38, 11, 2],
    phoenix: [2, 42, 13, 3],
    void: [3, 44, 12, 4],
    quantum: [1, 38, 11, 5],
    storm: [0, 42, 12, 0],
    bio: [2, 40, 13, 1],
    war: [0, 46, 14, 2],
    arcane: [3, 38, 11, 3],
    crystal: [2, 42, 12, 4],
    sentinel: [0, 44, 14, 5],
    guardian: [0, 46, 15, 0],
    blackhole: [2, 42, 12, 1],
    meteor: [0, 44, 15, 2],
    antiair: [1, 40, 11, 3],
    healer: [3, 38, 11, 4],
    artillery: [0, 48, 15, 5],
    soundwave: [2, 42, 12, 0],
    mirror: [1, 40, 11, 1],
    portal: [3, 42, 12, 2],
    summoner: [2, 38, 11, 3],
    mech: [0, 46, 15, 4],
    missile: [0, 44, 13, 5],
    magnetic: [2, 42, 11, 0],
    radiation: [3, 40, 13, 1],
    timebomb: [0, 42, 14, 2],
    swarm: [1, 38, 11, 3],
    flak: [0, 46, 13, 4],
    ghost: [2, 40, 11, 5],
    singularity: [3, 44, 13, 0],
    sunforge: [0, 46, 15, 1],
  };

  function drawVehicleChassis(c, t, color, phase) {
    const frame = VEHICLE_FRAMES[t.type] || [0, 40, 12, 0];
    const [drive, width, height, shape] = frame;
    const level = t.level || 1;
    const left = -width / 2;
    const pod = (width - 7) / 2;
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';

    // Propulsion is deliberately drawn first so the armored hull overlaps it.
    if (drive === 0) {
      tread(c, left, 5, pod, height, phase * 1.15);
      tread(c, 3.5, 5, pod, height, phase * 1.15);
      for (let side of [-1, 1]) {
        const x = side * (width * 0.39);
        line(c, x, 6, x + side * 2, 13, '#d8e5eb', 1);
        bolt(c, x, 8, 1.1);
      }
    } else if (drive === 1) {
      for (let side of [-1, 1]) {
        const x = side * (width * 0.43);
        plate(c, x - 3.5, -8, 7, 26, 3, '#8da4b2', '#172c3d');
        for (let j = 0; j < 4; j++) {
          const y = -5 + j * 6.2;
          c.fillStyle = '#172938';
          c.strokeStyle = '#b4c7d1';
          c.lineWidth = 0.8;
          c.beginPath();
          c.arc(x, y, 3.1, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.fillStyle = color;
          c.globalAlpha = 0.5;
          c.beginPath();
          c.arc(x, y, 1.05, 0, Math.PI * 2);
          c.fill();
          c.globalAlpha = 1;
        }
      }
    } else if (drive === 2) {
      for (let side of [-1, 1]) {
        const x = side * (width * 0.34);
        plate(c, x - 6, -7, 12, 23, 4, '#8ca8b7', '#152b40');
        plate(c, x - 4, -4, 8, 17, 3, '#294b62', '#0b1b2b');
        line(c, x - 3, -3, x + 3, -3, '#d8f8ff', 0.9);
        glow(c, x, 12, 3.2, color, 0.72 + 0.2 * Math.sin(phase * 3 + side), 10);
        ring(c, x, 12, 7, 2.5, color, 1, 0, 0.65);
      }
    } else {
      for (let side of [-1, 1])
        for (let fore of [-1, 1]) {
          const x = side * (width * 0.34),
            y = fore * 7;
          c.save();
          c.translate(x, y);
          poly(
            c,
            [
              [-5, -5],
              [3, -5],
              [6, 0],
              [3, 5],
              [-5, 5],
              [-7, 0],
            ],
            '#9bb2bf',
            '#203b50',
            '#091827',
            2,
            0.9
          );
          c.fillStyle = '#132b3e';
          c.strokeStyle = '#c5d9e2';
          c.lineWidth = 0.8;
          c.beginPath();
          c.arc(0, 0, 2.8, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          glow(c, 0, 0, 1.25, color, 0.75, 7);
          c.restore();
          line(c, side * 5, fore * 3, x, y, '#718b9b', 2);
        }
    }

    const hullTop = ['#849dac', '#758e9e', '#9aaeb8', '#697f91', '#8199a8', '#a1aeb6'][shape];
    const hullSide = ['#1d3447', '#1a3043', '#263f52', '#192d40', '#20394b', '#344454'][shape];
    const hull = [
      [
        [left + 5, 9],
        [left + 2, -5],
        [left + 9, -12],
        [width / 2 - 8, -12],
        [width / 2 - 2, -3],
        [width / 2 - 4, 10],
        [width / 2 - 10, 16],
        [left + 10, 16],
      ],
      [
        [left + 3, 8],
        [left + 6, -11],
        [width / 2 - 7, -14],
        [width / 2 - 1, -4],
        [width / 2 - 3, 11],
        [width / 2 - 10, 15],
        [left + 8, 14],
      ],
      [
        [left + 2, 5],
        [left + 8, -13],
        [width / 2 - 8, -13],
        [width / 2 - 2, -6],
        [width / 2, 7],
        [width / 2 - 7, 17],
        [left + 8, 17],
        [left, 9],
      ],
      [
        [left + 7, 13],
        [left + 1, 1],
        [left + 7, -13],
        [width / 2 - 7, -13],
        [width / 2, 1],
        [width / 2 - 5, 14],
        [width / 2 - 12, 17],
      ],
      [
        [left + 1, 8],
        [left + 8, -14],
        [width / 2 - 8, -14],
        [width / 2 - 1, 7],
        [width / 2 - 9, 17],
        [left + 8, 17],
      ],
      [
        [left + 4, 13],
        [left + 1, -3],
        [left + 9, -12],
        [width / 2 - 9, -12],
        [width / 2 - 1, 1],
        [width / 2 - 5, 15],
        [0, 18],
      ],
    ];
    poly(c, hull[shape], hullTop, hullSide, '#081827', 3, 1.15);

    // Rear engine deck, side skirts and serial-specific armor detailing.
    plate(c, -width * 0.24, 10, width * 0.48, 6, 2, '#aabcc5', '#20394c');
    plate(c, -width * 0.17, 11, width * 0.34, 3, 1, color, '#20394c');
    for (let side of [-1, 1]) {
      const x = side * (width * 0.34);
      poly(
        c,
        [
          [x - side * 3, -5],
          [x + side * 2, -8],
          [x + side * 4, 5],
          [x - side * 1, 9],
        ],
        '#9aafba',
        '#263f52',
        '#0a1b2a',
        2,
        0.85
      );
      bolt(c, x, 4, 1.1);
      if (level >= 3) plate(c, x - side * 2, -1, 4, 7, 1, '#d0dde3', '#344d5e');
    }
    line(c, -width * 0.18, 15, width * 0.18, 15, 'rgba(225,241,248,.72)', 0.8);
    if (level >= 4) {
      plate(c, -width * 0.31, -10, width * 0.16, 5, 1, '#b7c8d0', '#2c4658');
      plate(c, width * 0.15, -10, width * 0.16, 5, 1, '#a6bbc6', '#263f52');
      glow(c, 0, 15, 2.1, color, 0.75, 8);
    }
    c.restore();
  }

  window.TOWER_VEHICLE_FRAME_AUDIT = Object.keys(VEHICLE_FRAMES);

  function render(c, t) {
    const d = getTower(t.type);
    if (!d) return;
    t._vfx ||= { recoil: 0, heat: 0, idle: (Number(t.uid) || 0) * 0.13, flash: 0 };
    const v = t._vfx;
    const color = d.color || '#72dce8';
    const phase = (VFX.time || 0) + (Number(t.uid) || 0) * 0.17;
    const heat = Math.max(0, Math.min(1, v.heat || 0));
    const recoil = Math.max(0, v.recoil || 0);

    c.save();
    c.translate(t.x, t.y);
    c.fillStyle = 'rgba(0,0,0,.42)';
    c.beginPath();
    c.ellipse(2, 10, 27, 10, -0.08, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.shadowColor = 'rgba(0,0,0,.5)';
    c.shadowBlur = 9;
    c.shadowOffsetY = 6;

    drawVehicleChassis(c, t, color, phase);
    switch (t.type) {
      case 'scout':
        poly(
          c,
          [
            [-18, 7],
            [-17, -4],
            [-10, -12],
            [12, -12],
            [19, -3],
            [16, 9],
            [5, 15],
            [-12, 13],
          ],
          '#8da6b5',
          '#263e50'
        );
        plate(c, -13, 0, 26, 8, 2, '#aebfc8', '#263e50');
        tread(c, -17, 8, 34, 7, phase * 0.5);
        plate(c, -6, -18, 12, 13, 3, '#c5d4dc', '#324b5d');
        plate(c, -3, -29, 6, 14, 2, '#8ea9b9', '#22394b');
        turret(c, t, -2, -27, () => {
          ring(c, 0, 0, 8, 3, '#c4d8e2', 1.5, phase * 0.3);
          plate(c, 2, -4, 10, 6, 2, '#849eac', '#243c4c');
          glow(c, 11, -1, 3, color, 0.95);
        });
        bolt(c, -10, 8);
        bolt(c, 10, 8);
        break;

      case 'rapid':
        poly(
          c,
          [
            [-21, 8],
            [-17, -5],
            [-9, -12],
            [14, -11],
            [21, -1],
            [16, 12],
            [0, 15],
            [-15, 12],
          ],
          '#687f8e',
          '#1d3445'
        );
        tread(c, -22, 5, 14, 11, phase);
        tread(c, 8, 5, 14, 11, phase);
        plate(c, -10, -9, 20, 13, 4, '#a7bbc5', '#263e50');
        gear(c, 0, -4, 7, color, phase * 5, 10);
        turret(c, t, -2, -15, () => {
          plate(c, -7, -7, 15, 13, 4, '#9fb2be', '#243b4e');
          barrel(c, 4, -4, 24, 2.6, '#9db3bf', heat, recoil, 'smooth');
          barrel(c, 4, 3, 24, 2.2, '#829bab', heat, recoil, 'smooth');
        });
        for (let i = 0; i < 3; i++) bolt(c, -12 + i * 12, 9);
        break;

      case 'cannon':
        tread(c, -23, 2, 15, 14, phase * 0.7);
        tread(c, 8, 2, 15, 14, phase * 0.7);
        poly(
          c,
          [
            [-20, 8],
            [-19, -5],
            [-11, -14],
            [13, -14],
            [21, -6],
            [22, 8],
            [12, 15],
            [-13, 15],
          ],
          '#8a9eaa',
          '#1c3447'
        );
        plate(c, -12, -14, 24, 17, 5, '#aebec7', '#344c5d');
        ring(c, 0, -7, 14, 5, '#c7d6de', 2);
        turret(c, t, -3, -16, () => {
          plate(c, -10, -8, 22, 16, 5, '#8fa6b4', '#20394c');
          barrel(c, 7, 0, 29, 4, '#b8c8d1', heat, recoil);
        });
        cylinderY(c, -18, -1, 7, 13, '#9babb1');
        cylinderY(c, 11, -1, 7, 13, '#9babb1');
        for (let i = 0; i < 4; i++) bolt(c, -14 + i * 9, 12);
        break;

      case 'sniper':
        poly(
          c,
          [
            [-16, 9],
            [-12, -1],
            [-5, -8],
            [7, -8],
            [15, 1],
            [12, 12],
            [-5, 15],
          ],
          '#849baa',
          '#233c4e'
        );
        plate(c, -4, -18, 8, 24, 2, '#b1c4ce', '#2b4558');
        line(c, -10, 13, -17, 19, '#a9bec8', 2.5);
        line(c, 8, 13, 15, 19, '#9aafbb', 2.5);
        plate(c, -9, -24, 18, 7, 3, '#b9cbd4', '#304b5e');
        turret(c, t, -1, -25, () => {
          plate(c, -10, -8, 19, 14, 4, '#a6bac5', '#243e51');
          plate(c, -6, -5, 12, 8, 2, '#3e5d72', '#172b3d');
          barrel(c, 5, -2, 55, 2.55, '#d1dfe5', heat, recoil, 'smooth');
          plate(c, 15, -13, 13, 6, 2, '#7fa0b3', '#1d3a50');
          plate(c, 22, -10, 7, 4, 1, '#b8cbd4', '#263e51');
          glow(c, 26, -10, 2.2, color, 0.9);
        });
        line(c, -7, -17, -14, -24, '#d3e1e7', 1.4);
        line(c, 6, -17, 13, -24, '#d3e1e7', 1.4);
        bolt(c, -7, 5);
        bolt(c, 8, 5);
        break;

      case 'frost':
        poly(
          c,
          [
            [-19, 8],
            [-16, -5],
            [-8, -12],
            [0, -16],
            [9, -11],
            [18, -4],
            [16, 9],
            [0, 15],
          ],
          '#6089a1',
          '#1b3d52'
        );
        cylinderY(c, -15, -12, 8, 24, '#6dc7df', '#e1fbff');
        cylinderY(c, 7, -12, 8, 24, '#83d7e8', '#f5ffff');
        line(c, -12, -10, -5, -3, '#c4f5ff', 2);
        line(c, 12, -10, 5, -3, '#d4fbff', 2);
        crystal(c, 0, -5, 13, 25, '#a9f0ff');
        crystal(c, -12, -9, 7, 14, '#62cce7');
        crystal(c, 12, -9, 7, 14, '#83e6f5');
        supportCore(c, color, phase, 4);
        for (let i = 0; i < 3; i++) ring(c, 0, -17 + i * 5, 10 - i * 2, 3, '#dbfbff', 1, 0, 0.65);
        break;

      case 'flame':
        poly(
          c,
          [
            [-21, 8],
            [-17, -7],
            [-8, -13],
            [10, -13],
            [20, -4],
            [15, 10],
            [0, 15],
            [-15, 12],
          ],
          '#805b43',
          '#3b302b'
        );
        cylinderY(c, -17, -14, 10, 29, '#c77d3f', '#ffe0a6');
        cylinderY(c, 7, -14, 10, 29, '#aa6336', '#ffcf82');
        plate(c, -8, -10, 16, 18, 4, '#b1c0c5', '#344a55');
        line(c, -12, -9, -7, -17, '#e8b775', 3);
        line(c, 11, -9, 7, -17, '#e8b775', 3);
        turret(c, t, -2, -10, () => {
          plate(c, -5, -6, 13, 12, 3, '#c7d1d0', '#3e4e50');
          barrel(c, 5, 0, 24, 3, '#c0cdd0', heat, recoil, 'smooth');
        });
        glow(c, 29, -10, 4 + heat * 2, '#ff8d40', 0.85, 15);
        bolt(c, -14, 9);
        bolt(c, 14, 9);
        break;

      case 'tesla':
        poly(
          c,
          [
            [-18, 10],
            [-14, -1],
            [-8, -8],
            [8, -8],
            [15, 1],
            [18, 10],
            [0, 16],
          ],
          '#596b8b',
          '#1c304a'
        );
        plate(c, -5, -15, 10, 22, 3, '#8fa8bd', '#263b56');
        for (let i = 0; i < 4; i++) {
          ring(c, 0, -25 + i * 6, 12 - i * 1.8, 4, color, 2.6, 0, 0.92);
          ring(c, 0, -25 + i * 6, 7 - i, 2, '#e4f5ff', 0.8);
        }
        supportCore(c, color, phase, 5);
        for (let i = 0; i < 3; i++) {
          const a = phase * 2.7 + i * 2.094;
          line(
            c,
            Math.cos(a) * 10,
            -25 + Math.sin(a) * 5,
            Math.cos(a + 0.38) * 18,
            -25 + Math.sin(a + 0.38) * 8,
            color,
            1.6
          );
        }
        plate(c, -14, 7, 8, 4, 1, '#9eafbb', '#23394c');
        plate(c, 6, 7, 8, 4, 1, '#9eafbb', '#23394c');
        break;

      case 'mortar':
        tread(c, -23, 4, 15, 11, phase * 0.8);
        tread(c, 8, 4, 15, 11, phase * 0.8);
        poly(
          c,
          [
            [-21, 9],
            [-18, -4],
            [-12, -11],
            [13, -11],
            [21, -3],
            [18, 10],
            [0, 15],
          ],
          '#758b99',
          '#1d3548'
        );
        plate(c, -11, -8, 22, 13, 4, '#9fb3bd', '#2a4356');
        gear(c, 0, 1, 9, '#9ab1bf', phase * -0.7, 12);
        turret(c, t, -2, -11, () => {
          plate(c, -9, -8, 15, 13, 3, '#8ca4b2', '#243b4e');
          c.save();
          c.rotate(-0.88 - recoil * 0.006);
          barrel(c, -1, -1, 30, 5, '#c2d0d6', heat, recoil, 'smooth');
          c.restore();
        });
        cylinderY(c, -20, -7, 6, 14, '#aebec5');
        cylinderY(c, 14, -7, 6, 14, '#aebec5');
        for (let i = 0; i < 4; i++) bolt(c, -12 + i * 8, 10);
        break;

      case 'poison':
        poly(
          c,
          [
            [-20, 10],
            [-15, -5],
            [-8, -12],
            [8, -12],
            [19, -3],
            [16, 11],
            [0, 16],
          ],
          '#4f735b',
          '#1a3b32'
        );
        cylinderY(c, -16, -17, 9, 29, '#78a85f', '#dbf0b2');
        cylinderY(c, -4, -22, 9, 34, '#8bbf68', '#eeffc3');
        cylinderY(c, 8, -16, 9, 29, '#679c55', '#d7efaa');
        line(c, -11, -13, -5, -19, '#b2d98a', 2);
        line(c, 5, -19, 12, -12, '#b2d98a', 2);
        plate(c, -7, -7, 14, 12, 3, '#9bac9a', '#304a3a');
        turret(c, t, 0, -7, () => {
          barrel(c, 4, 0, 22, 3, '#91ac83', heat, recoil, 'smooth');
        });
        supportCore(c, color, phase, 3.4);
        for (let i = 0; i < 3; i++) bolt(c, -12 + i * 12, 9);
        break;

      case 'support':
        poly(
          c,
          [
            [-19, 10],
            [-17, -2],
            [-8, -10],
            [8, -10],
            [18, -1],
            [16, 11],
            [0, 16],
          ],
          '#807653',
          '#3c3b32'
        );
        plate(c, -4, -28, 8, 27, 2, '#d4c69a', '#5c5237');
        plate(c, -9, -15, 18, 6, 2, '#baaa78', '#4b4b3e');
        ring(c, 0, -25, 17, 5, '#e4d39e', 2.4, phase * 0.08);
        ring(c, 0, -25, 10, 3, color, 1.4, -phase * 0.1);
        turret(c, t, 0, -29, () => {
          plate(c, -6, -5, 12, 9, 2, '#b4a777', '#534d3d');
          c.beginPath();
          c.ellipse(10, -2, 7, 4, -0.2, 0, Math.PI * 2);
          c.fillStyle = '#d8e5e5';
          c.fill();
          c.strokeStyle = '#5e6d70';
          c.stroke();
          glow(c, 10, -2, 2, color);
        });
        line(c, -14, -4, -5, -12, '#e1d2a0', 1.6);
        line(c, 14, -4, 5, -12, '#e1d2a0', 1.6);
        for (let i = 0; i < 4; i++) bolt(c, -12 + i * 8, 11);
        break;

      case 'laser':
        poly(
          c,
          [
            [-19, 9],
            [-15, -4],
            [-7, -12],
            [7, -12],
            [19, -2],
            [14, 11],
            [0, 15],
          ],
          '#665b82',
          '#302a47'
        );
        plate(c, -15, -7, 30, 17, 4, '#b7b1c4', '#34324b');
        plate(c, -5, -22, 10, 17, 3, '#9bb5c8', '#2a4157');
        turret(c, t, 0, -22, () => {
          plate(c, -11, -7, 20, 14, 4, '#c3d3db', '#34495e');
          ring(c, 0, -1, 8, 6, '#f1ceff', 2);
          glow(c, 0, -1, 4, color, 0.95, 20);
          line(c, 7, -1, 13, -1, color, 2);
        });
        plate(c, -18, 10, 8, 4, 1, '#a9bbc4', '#283e50');
        plate(c, 10, 10, 8, 4, 1, '#a9bbc4', '#283e50');
        break;

      case 'drone':
        poly(
          c,
          [
            [-21, 9],
            [-18, -4],
            [-9, -12],
            [9, -12],
            [20, -2],
            [16, 11],
            [0, 15],
          ],
          '#566f86',
          '#20394e'
        );
        plate(c, -12, -6, 24, 15, 5, '#9eb5c3', '#284457');
        gear(c, 0, 1, 8, color, phase * 2, 8);
        for (let i = 0; i < 4; i++) {
          const a = phase * 1.8 + (i * Math.PI) / 2,
            x = Math.cos(a) * 20,
            y = -8 + Math.sin(a) * 10;
          line(c, 0, -4, x, y, '#9eb5c5', 2.2);
          plate(c, x - 5, y - 3, 10, 6, 3, '#a8bac5', '#2a4357');
          line(c, x - 7, y - 6, x + 7, y - 6, color, 1.6);
          glow(c, x, y, 2, color, 0.8, 8);
        }
        supportCore(c, color, phase, 3.5);
        break;

      case 'arc':
        poly(
          c,
          [
            [-20, 10],
            [-16, -3],
            [-8, -12],
            [0, -16],
            [10, -11],
            [19, 0],
            [15, 12],
            [0, 16],
          ],
          '#51446e',
          '#261e3e'
        );
        plate(c, -14, 5, 28, 7, 2, '#9c8eb4', '#342c4c');
        ring(c, 0, -11, 17, 6, '#d6c4f3', 2, phase * 0.13);
        crystal(c, 0, -10, 12, 23, '#c5a4f3');
        crystal(c, -12, -6, 7, 14, '#a48add');
        crystal(c, 12, -6, 7, 14, '#d8bbff');
        supportCore(c, color, phase, 4);
        break;

      case 'railgun':
        tread(c, -24, 4, 16, 11, phase);
        tread(c, 8, 4, 16, 11, phase);
        poly(
          c,
          [
            [-22, 8],
            [-19, -4],
            [-11, -12],
            [13, -12],
            [22, -2],
            [18, 10],
            [0, 15],
          ],
          '#72899a',
          '#1d3548'
        );
        plate(c, -9, -13, 18, 16, 4, '#a7bdc8', '#2a4357');
        turret(c, t, -3, -15, () => {
          plate(c, -6, -8, 16, 12, 3, '#c3d2d9', '#2c465b');
          barrel(c, 5, -3, 40, 2.4, '#cddce4', heat, recoil, 'smooth');
          line(c, 7, -6, 42, -6, color, 1.2);
          line(c, 7, 0, 42, 0, color, 1.2);
        });
        cylinderY(c, -18, -11, 6, 21, '#4d7b94');
        cylinderY(c, 12, -11, 6, 21, '#4d7b94');
        for (let i = 0; i < 3; i++) bolt(c, -13 + i * 13, 10);
        break;

      case 'plasma':
        poly(
          c,
          [
            [-20, 9],
            [-17, -4],
            [-8, -13],
            [9, -13],
            [20, -2],
            [15, 12],
            [0, 16],
          ],
          '#655887',
          '#2a2946'
        );
        plate(c, -14, 4, 28, 8, 3, '#a5b5c4', '#293e55');
        cylinderY(c, -11, -19, 8, 29, '#665ca4', '#d8c8ff');
        cylinderY(c, 3, -19, 8, 29, '#6a62a9', '#e1d5ff');
        ring(c, 0, -12, 15, 8, color, 2.4, phase * 0.55);
        ring(c, 0, -12, 11, 5, '#eee4ff', 1);
        supportCore(c, color, phase, 6);
        for (let i = 0; i < 4; i++) {
          const a = phase + (i * Math.PI) / 2;
          line(
            c,
            Math.cos(a) * 12,
            -12 + Math.sin(a) * 6,
            Math.cos(a) * 18,
            -12 + Math.sin(a) * 9,
            color,
            1.4
          );
        }
        break;

      case 'orbital':
        poly(
          c,
          [
            [-21, 10],
            [-17, -4],
            [-8, -13],
            [8, -13],
            [20, -2],
            [15, 12],
            [0, 17],
          ],
          '#506d85',
          '#1f384c'
        );
        plate(c, -7, -20, 14, 22, 3, '#9bb3c3', '#2c4559');
        line(c, -17, -2, -8, -14, '#c3d7e1', 2);
        line(c, 17, -2, 8, -14, '#c3d7e1', 2);
        plate(c, -24, -22, 13, 15, 2, '#315b79', '#102a42');
        plate(c, 11, -22, 13, 15, 2, '#315b79', '#102a42');
        line(c, -22, -19, -13, -19, '#9eeaff', 1);
        line(c, 13, -19, 22, -19, '#9eeaff', 1);
        turret(c, t, 0, -20, () => {
          plate(c, -6, -6, 12, 12, 3, '#b6c9d2', '#2a4257');
          barrel(c, 4, -1, 20, 3, '#b7c9d2', heat, recoil, 'smooth');
          glow(c, 25, -1, 3, color, 0.9);
        });
        break;

      case 'gravity':
        poly(
          c,
          [
            [-20, 10],
            [-17, -4],
            [-8, -12],
            [8, -12],
            [19, 0],
            [15, 12],
            [0, 16],
          ],
          '#4b426b',
          '#231d3d'
        );
        plate(c, -13, 8, 26, 6, 2, '#8b82a9', '#2d2948');
        for (let i = 0; i < 3; i++)
          ring(
            c,
            0,
            -12,
            20 - i * 4,
            8 - i * 1.5,
            i === 1 ? '#eadcff' : color,
            2,
            phase * (i % 2 ? -0.4 : 0.4) + i * 0.3,
            0.9
          );
        supportCore(c, color, phase, 7);
        glow(c, 0, -12, 10, '#080b16', 0.55, 24);
        for (let i = 0; i < 4; i++) {
          const a = phase + (i * Math.PI) / 2;
          glow(c, Math.cos(a) * 16, -12 + Math.sin(a) * 6, 1.5, '#f2eaff', 0.9, 5);
        }
        break;

      case 'chrono':
        poly(
          c,
          [
            [-19, 10],
            [-15, -5],
            [-7, -12],
            [7, -12],
            [17, -4],
            [16, 10],
            [0, 16],
          ],
          '#617f8c',
          '#253d50'
        );
        plate(c, -5, -31, 10, 31, 3, '#bacbd2', '#344c5c');
        gear(c, 0, -10, 13, '#d8e5e9', phase * 0.55, 12);
        c.fillStyle = '#10283b';
        c.strokeStyle = '#c7e7f0';
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(0, -23, 11, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        line(c, 0, -23, 0, -31, '#fbf4cc', 1.3);
        line(c, 0, -23, 6, -19, '#fbf4cc', 1.3);
        supportCore(c, color, phase, 2.5);
        line(c, -13, -7, -20, -15, '#c7d6de', 1.8);
        line(c, 13, -7, 20, -15, '#c7d6de', 1.8);
        break;

      case 'mine':
        poly(
          c,
          [
            [-22, 10],
            [-19, -3],
            [-10, -12],
            [10, -12],
            [22, -3],
            [18, 11],
            [0, 16],
          ],
          '#6a655a',
          '#302d2b'
        );
        plate(c, -15, -5, 30, 17, 4, '#aeb8bb', '#3d454a');
        for (let i = 0; i < 3; i++) {
          const x = -10 + i * 10;
          cylinderY(c, x - 3, -14, 6, 23, '#768c8d', '#d7dfd9');
          bolt(c, x, -13, 1.2);
        }
        plate(c, -5, -24, 10, 12, 3, '#9bacb1', '#304554');
        glow(c, 0, -24, 2.5, color);
        ring(c, 0, 4, 23, 9, '#e3b578', 1.3, 0, 0.75);
        break;

      case 'shield':
        poly(
          c,
          [
            [-21, 9],
            [-17, -6],
            [-9, -13],
            [9, -13],
            [20, -3],
            [16, 12],
            [0, 17],
          ],
          '#4f6c84',
          '#1b394f'
        );
        plate(c, -9, -7, 18, 20, 4, '#7d9eae', '#1b354a');
        poly(
          c,
          [
            [-13, -13],
            [0, -32],
            [13, -13],
            [11, 6],
            [0, 12],
            [-11, 6],
          ],
          '#b6e8f5',
          '#3e7a91',
          '#e9ffff',
          3
        );
        line(c, -9, -12, 0, -26, '#efffff', 1.4);
        supportCore(c, color, phase, 4);
        ring(c, 0, -9, 23, 13, color, 1.8, phase * 0.2, 0.65);
        break;

      case 'emp':
        poly(
          c,
          [
            [-20, 10],
            [-16, -4],
            [-9, -11],
            [8, -11],
            [19, -2],
            [15, 12],
            [0, 16],
          ],
          '#4b607a',
          '#1b2f49'
        );
        plate(c, -15, 4, 30, 8, 3, '#91a8b8', '#23384c');
        for (let i = 0; i < 3; i++) {
          const x = -10 + i * 10;
          plate(c, x - 3, -19, 6, 23, 2, '#8ca9bc', '#203c56');
          ring(c, x, -20, 5, 3, color, 1.7, 0, 0.95);
          ring(c, x, -14, 5, 3, '#e2edff', 1);
        }
        supportCore(c, color, phase, 4);
        for (let i = 0; i < 3; i++) {
          const x = -12 + i * 12;
          line(c, x, -25, x + 3, -32, color, 1.4);
        }
        break;

      case 'phoenix':
        poly(
          c,
          [
            [-18, 10],
            [-15, -3],
            [-6, -11],
            [0, -6],
            [8, -12],
            [18, -1],
            [14, 12],
            [0, 16],
          ],
          '#89543e',
          '#3e2c2c',
          '#ffd29a'
        );
        poly(
          c,
          [
            [-2, -6],
            [-17, -23],
            [-21, -8],
            [-12, 2],
          ],
          '#f6a158',
          '#743a31',
          '#ffe5ad',
          2
        );
        poly(
          c,
          [
            [2, -6],
            [17, -23],
            [21, -8],
            [12, 2],
          ],
          '#e97e45',
          '#6e342b',
          '#ffe5ad',
          2
        );
        crystal(c, 0, -6, 9, 19, '#ffd17b');
        glow(c, 0, -10, 6, '#ffca70', 0.8, 20);
        for (let i = 0; i < 3; i++) line(c, -7 + i * 7, 0, -10 + i * 10, 8, '#ffbd76', 1.2);
        break;

      case 'void':
        poly(
          c,
          [
            [-20, 10],
            [-17, -4],
            [-8, -13],
            [0, -17],
            [10, -12],
            [20, 1],
            [14, 13],
            [0, 17],
          ],
          '#403958',
          '#1d1a31',
          '#9b8be1'
        );
        plate(c, -13, 5, 26, 8, 3, '#716392', '#28213c');
        ring(c, 0, -12, 16, 8, '#baa4ff', 2.5, phase * 0.38);
        ring(c, 0, -12, 10, 5, '#e1d7ff', 1, phase * -0.5);
        glow(c, 0, -12, 7, '#070914', 0.95, 20);
        for (let i = 0; i < 3; i++) {
          const a = phase + i * 2.094;
          glow(c, Math.cos(a) * 18, -12 + Math.sin(a) * 9, 2, color, 0.9, 9);
        }
        break;

      case 'quantum':
        poly(
          c,
          [
            [-21, 9],
            [-17, -5],
            [-9, -13],
            [8, -13],
            [21, -2],
            [16, 11],
            [0, 16],
          ],
          '#52466f',
          '#221d3e'
        );
        plate(c, -16, 5, 32, 6, 2, '#9c91ba', '#30284b');
        for (let side = -1; side <= 1; side += 2) {
          ring(c, side * 11, -18, 7, 13, color, 2, side * 0.32);
          crystal(c, side * 11, -12, 6, 14, '#dfd0ff');
        }
        supportCore(c, color, phase, 4);
        ring(c, 0, -8, 22, 6, '#dfd3ff', 1.4, phase * 0.4, 0.8);
        break;

      case 'storm':
        poly(
          c,
          [
            [-19, 10],
            [-16, -3],
            [-8, -11],
            [8, -11],
            [18, -1],
            [14, 12],
            [0, 16],
          ],
          '#455b78',
          '#192e4a'
        );
        plate(c, -4, -28, 8, 31, 3, '#aabcc8', '#293d58');
        for (let side = -1; side <= 1; side += 2) {
          line(c, 0, -24, side * 14, -35, '#d6e7f4', 2);
          line(c, side * 14, -35, side * 20, -25, color, 2.5);
        }
        line(c, 0, -26, 0, -40, '#eaf9ff', 2);
        glow(c, 0, -34, 4, color, 0.95, 19);
        for (let i = 0; i < 3; i++)
          ring(c, 0, -10 + i * 6, 12 - i * 2, 3, color, 1.2, phase * 0.2, 0.65);
        break;

      case 'bio':
        poly(
          c,
          [
            [-22, 10],
            [-18, -5],
            [-9, -13],
            [9, -13],
            [21, -3],
            [16, 12],
            [0, 17],
          ],
          '#527c5d',
          '#1d4439'
        );
        cylinderY(c, -16, -12, 10, 23, '#7da96f', '#d9f3be');
        cylinderY(c, 6, -12, 10, 23, '#699c63', '#d2edb1');
        poly(
          c,
          [
            [-7, 7],
            [-8, -7],
            [0, -19],
            [8, -7],
            [7, 7],
          ],
          '#a4c982',
          '#365f48',
          '#e1f6b8',
          3
        );
        line(c, -8, 5, -17, -3, '#b3d88c', 2);
        line(c, 8, 5, 17, -3, '#a4d282', 2);
        line(c, 0, 4, 0, -9, '#e1f4b4', 1.5);
        supportCore(c, color, phase, 4.5);
        for (let i = 0; i < 3; i++) glow(c, -11 + i * 11, -15, 2, '#c9f09b', 0.8, 8);
        break;

      case 'war':
        poly(
          c,
          [
            [-21, 9],
            [-19, -4],
            [-8, -12],
            [8, -12],
            [21, -1],
            [15, 13],
            [0, 17],
          ],
          '#5b6b7c',
          '#1f3345'
        );
        plate(c, -11, -8, 22, 16, 4, '#91a7b5', '#273d50');
        for (let side = -1; side <= 1; side += 2) {
          line(c, side * 6, -5, side * 20, -18, '#9cb2c0', 2);
          plate(c, side * 15 - 5, -24, 10, 9, 4, '#9db5c2', '#2b4255');
          ring(c, side * 20, -20, 6, 2, color, 1.6, phase * 2);
          glow(c, side * 20, -20, 2.2, color, 0.9, 9);
        }
        supportCore(c, color, phase, 3);
        break;

      case 'arcane':
        poly(
          c,
          [
            [-20, 10],
            [-16, -4],
            [-8, -13],
            [0, -21],
            [10, -12],
            [19, 0],
            [14, 12],
            [0, 17],
          ],
          '#6c5a82',
          '#302744',
          '#e6d4ff'
        );
        plate(c, -13, 7, 26, 7, 3, '#b7a4cb', '#4b3d62');
        poly(
          c,
          [
            [-8, -8],
            [-5, -21],
            [0, -27],
            [5, -21],
            [8, -8],
            [0, -2],
          ],
          '#aa91d0',
          '#47355e',
          '#f4eaff',
          2
        );
        for (let i = 0; i < 4; i++) {
          const a = phase * 0.18 + (i * Math.PI) / 2;
          crystal(c, Math.cos(a) * 15, -14 + Math.sin(a) * 5, 6, 13, color);
        }
        supportCore(c, color, phase, 3.4);
        break;

      case 'crystal':
        poly(
          c,
          [
            [-21, 10],
            [-17, -4],
            [-8, -12],
            [8, -12],
            [20, -1],
            [15, 12],
            [0, 17],
          ],
          '#3f6877',
          '#1e3b4b'
        );
        plate(c, -15, 8, 30, 6, 2, '#9ab7c4', '#2b4654');
        crystal(c, -12, 4, 8, 21, '#75dbe9');
        crystal(c, -4, -2, 10, 31, '#c9fcff');
        crystal(c, 7, 3, 9, 24, '#78e5eb');
        crystal(c, 15, 6, 6, 15, '#a4f4f5');
        line(c, -13, -5, -7, -16, '#e4ffff', 1);
        line(c, 5, -11, 10, -21, '#edffff', 1);
        break;

      case 'sentinel':
        poly(
          c,
          [
            [-23, 10],
            [-20, -7],
            [-11, -15],
            [11, -15],
            [22, -4],
            [18, 12],
            [0, 18],
          ],
          '#6f8999',
          '#293f52'
        );
        plate(c, -17, -1, 34, 16, 4, '#aabcc6', '#2a4154');
        poly(
          c,
          [
            [-12, -11],
            [0, -26],
            [12, -11],
            [10, 4],
            [-10, 4],
          ],
          '#9cc3d1',
          '#36586b',
          '#e5f7ff',
          3
        );
        plate(c, -4, -34, 8, 17, 2, '#c9dce3', '#385469');
        supportCore(c, color, phase, 4.5);
        turret(c, t, 0, -13, () => {
          barrel(c, 5, -1, 22, 2.5, '#b7c9d2', heat, recoil, 'smooth');
        });
        bolt(c, -13, 9);
        bolt(c, 13, 9);
        break;

      case 'guardian':
        poly(
          c,
          [
            [-24, 11],
            [-23, -5],
            [-12, -16],
            [0, -12],
            [12, -16],
            [23, -5],
            [24, 11],
            [0, 19],
          ],
          '#78694f',
          '#3a3029',
          '#ead39d',
          5
        );
        poly(
          c,
          [
            [-19, -4],
            [-11, -17],
            [-4, -10],
            [-7, 8],
            [-17, 7],
          ],
          '#c0a979',
          '#55432f',
          '#f5dfaa',
          3
        );
        poly(
          c,
          [
            [19, -4],
            [11, -17],
            [4, -10],
            [7, 8],
            [17, 7],
          ],
          '#ad9564',
          '#4d3d2d',
          '#f5dfaa',
          3
        );
        poly(
          c,
          [
            [-8, -10],
            [0, -25],
            [8, -10],
            [6, 8],
            [-6, 8],
          ],
          '#e6d19b',
          '#6c5637',
          '#fff2c7',
          3
        );
        crystal(c, 0, -14, 9, 15, '#fff0a5');
        ring(c, 0, -7, 23, 12, '#f0d69c', 1.3, 0, 0.55);
        break;

      case 'blackhole':
        poly(
          c,
          [
            [-22, 10],
            [-18, -5],
            [-8, -14],
            [8, -14],
            [22, -2],
            [17, 12],
            [0, 18],
          ],
          '#38344f',
          '#161929',
          '#aa96f0'
        );
        plate(c, -17, 7, 34, 7, 3, '#8176a3', '#27223c');
        ring(c, 0, -12, 23, 10, '#9c81e8', 3, phase * 0.55);
        ring(c, 0, -12, 16, 7, '#d4c1ff', 1.7, -phase * 0.35);
        glow(c, 0, -12, 8, '#03050b', 1, 24);
        glow(c, 0, -12, 3, '#8b6ce3', 0.9, 12);
        for (let i = 0; i < 5; i++) {
          const a = phase * 0.8 + i * 1.257;
          glow(c, Math.cos(a) * 18, -12 + Math.sin(a) * 7, 1.5, '#d9c8ff', 0.85, 6);
        }
        break;

      case 'meteor':
        poly(
          c,
          [
            [-22, 10],
            [-20, -4],
            [-10, -14],
            [10, -14],
            [22, -2],
            [16, 13],
            [0, 17],
          ],
          '#745347',
          '#332a29',
          '#eab88f',
          5
        );
        plate(c, -15, 4, 30, 7, 3, '#b29a86', '#48372e');
        cylinderY(c, -14, -10, 8, 18, '#bd7043', '#ffd19c');
        cylinderY(c, 6, -10, 8, 18, '#a65d3e', '#ffc98b');
        turret(c, t, -1, -15, () => {
          c.save();
          c.rotate(-0.45);
          plate(c, -7, -8, 14, 12, 3, '#bd8664', '#503b31');
          barrel(c, 4, -1, 24, 5, '#aab8be', heat, recoil, 'smooth');
          c.restore();
        });
        for (let i = 0; i < 4; i++) crystal(c, -12 + i * 8, -6, 4, 10, '#ffb36f');
        glow(c, 0, 3, 4, '#ff8e54', 0.8, 15);
        break;

      case 'antiair':
        poly(
          c,
          [
            [-22, 9],
            [-18, -5],
            [-9, -13],
            [9, -13],
            [21, -2],
            [17, 11],
            [0, 16],
          ],
          '#6c8293',
          '#243b4e'
        );
        plate(c, -12, 2, 24, 12, 4, '#9dafb9', '#2a4356');
        ring(c, 0, -7, 13, 4, '#bdced7', 2, phase * 0.3);
        plate(c, -6, -26, 12, 14, 3, '#9bb0bc', '#2e485b');
        turret(c, t, 0, -18, () => {
          plate(c, -8, -7, 16, 11, 4, '#aebec7', '#263d50');
          barrel(c, 4, -3, 25, 2.5, '#c8d8df', heat, recoil);
          barrel(c, 4, 3, 25, 2.5, '#91a8b7', heat, recoil);
        });
        line(c, -17, -12, -17, -21, color, 1.4);
        line(c, 17, -12, 17, -21, color, 1.4);
        break;

      case 'healer':
        poly(
          c,
          [
            [-20, 10],
            [-17, -3],
            [-8, -12],
            [8, -12],
            [19, -1],
            [15, 12],
            [0, 17],
          ],
          '#567f78',
          '#203f3b'
        );
        plate(c, -5, -27, 10, 28, 3, '#b8d5ca', '#36584f');
        poly(
          c,
          [
            [-13, -21],
            [0, -33],
            [13, -21],
            [8, -8],
            [-8, -8],
          ],
          '#b5efd7',
          '#397968',
          '#effff7',
          2
        );
        plate(c, -19, -4, 8, 16, 3, '#9bc8bb', '#35564d');
        plate(c, 11, -4, 8, 16, 3, '#9bc8bb', '#35564d');
        line(c, -15, -13, 15, -13, '#e6fff5', 2.2);
        line(c, 0, -30, 0, 3, '#effff7', 2.2);
        supportCore(c, color, phase, 5);
        for (let i = 0; i < 3; i++) glow(c, -13 + i * 13, 7, 2, color, 0.8, 9);
        break;

      case 'artillery':
        tread(c, -25, 7, 17, 12, phase * 0.65);
        tread(c, 8, 7, 17, 12, phase * 0.65);
        poly(
          c,
          [
            [-23, 10],
            [-21, -6],
            [-13, -14],
            [13, -14],
            [22, -5],
            [22, 10],
            [0, 17],
          ],
          '#788d9c',
          '#1c3548'
        );
        plate(c, -14, -13, 28, 17, 5, '#aebec7', '#314a5d');
        line(c, -18, 6, -24, 17, '#9db0bc', 3);
        line(c, 18, 6, 24, 17, '#9db0bc', 3);
        turret(c, t, -1, -16, () => {
          plate(c, -11, -8, 20, 14, 4, '#a3b6c1', '#2b4458');
          c.save();
          c.rotate(-0.34);
          barrel(c, 5, -2, 34, 5, '#c8d6de', heat, recoil, 'smooth');
          c.restore();
        });
        cylinderY(c, -19, -5, 7, 17, '#8ba1ad');
        cylinderY(c, 12, -5, 7, 17, '#8ba1ad');
        break;

      case 'soundwave':
        poly(
          c,
          [
            [-21, 10],
            [-16, -5],
            [-8, -12],
            [8, -12],
            [20, -2],
            [15, 12],
            [0, 16],
          ],
          '#596c85',
          '#24364e'
        );
        plate(c, -14, -3, 28, 17, 4, '#9cacc4', '#2d3e59');
        for (let i = 0; i < 3; i++) {
          const y = -17 + i * 8;
          plate(c, -18, y, 7, 7, 2, '#1c2d43', '#0b1727');
          ring(c, -14.5, y + 3.5, 2.5, 2.5, color, 1.2);
        }
        plate(c, -6, -24, 12, 17, 4, '#a7b9c9', '#31445c');
        for (let i = 0; i < 4; i++)
          ring(c, 0, -14, 12 + i * 4, 7 + i * 2, color, 1.5, 0, 0.6 - i * 0.1);
        glow(c, 0, -14, 4, color, 0.85, 15);
        break;

      case 'mirror':
        poly(
          c,
          [
            [-21, 10],
            [-17, -4],
            [-8, -13],
            [8, -13],
            [20, -1],
            [15, 12],
            [0, 16],
          ],
          '#576f83',
          '#233d51'
        );
        plate(c, -12, 4, 24, 8, 3, '#a9b8c0', '#324758');
        for (let side = -1; side <= 1; side += 2) {
          c.save();
          c.translate(side * 10, -12);
          c.rotate(side * 0.42);
          poly(
            c,
            [
              [-5, 12],
              [-5, -12],
              [0, -19],
              [6, -11],
              [5, 12],
            ],
            '#d6edf5',
            '#496a7c',
            '#f6ffff',
            2
          );
          line(c, -2, -12, 3, -18, '#fff', 1);
          line(c, -3, 5, 3, 5, color, 1.2);
          c.restore();
        }
        ring(c, 0, -5, 14, 6, color, 1.5, phase * 0.15, 0.65);
        break;

      case 'portal':
        poly(
          c,
          [
            [-21, 10],
            [-17, -4],
            [-8, -12],
            [8, -12],
            [20, -2],
            [15, 12],
            [0, 17],
          ],
          '#454263',
          '#24213a'
        );
        plate(c, -17, 5, 34, 7, 3, '#a395bf', '#39324f');
        plate(c, -4, -20, 8, 27, 2, '#a4a6c3', '#2b304b');
        c.save();
        c.rotate(phase * 0.24);
        ring(c, 0, -18, 15, 24, '#d2a7ff', 4, 0, 0.92);
        ring(c, 0, -18, 10, 19, color, 2, 0, 0.85);
        c.restore();
        c.fillStyle = '#17142c';
        c.beginPath();
        c.ellipse(0, -18, 8, 15, 0.1, 0, Math.PI * 2);
        c.fill();
        glow(c, 0, -18, 5, color, 0.8, 20);
        for (let i = 0; i < 4; i++)
          glow(
            c,
            Math.cos(phase + i * 1.571) * 14,
            -18 + Math.sin(phase + i * 1.571) * 21,
            1.7,
            '#f0e4ff',
            0.9,
            8
          );
        break;

      case 'summoner':
        poly(
          c,
          [
            [-20, 10],
            [-16, -3],
            [-8, -13],
            [8, -13],
            [19, -1],
            [15, 12],
            [0, 17],
          ],
          '#54476e',
          '#292440',
          '#d1c0f3'
        );
        plate(c, -5, -29, 10, 27, 3, '#8f81ab', '#29223f');
        poly(
          c,
          [
            [-11, -21],
            [0, -33],
            [11, -21],
            [7, -9],
            [-7, -9],
          ],
          '#b6a0dc',
          '#51416e',
          '#efe2ff',
          2
        );
        for (let i = 0; i < 3; i++) {
          const a = phase * 0.55 + i * 2.094,
            x = Math.cos(a) * 17,
            y = -16 + Math.sin(a) * 6;
          glow(c, x, y, 4, color, 0.85, 15);
          ring(c, x, y, 5, 3, '#e8d9ff', 1, 0, 0.8);
          line(c, 0, -16, x, y, '#c8b8e4', 1.2);
        }
        supportCore(c, color, phase, 3);
        break;

      case 'mech':
        poly(
          c,
          [
            [-22, 9],
            [-19, -6],
            [-10, -14],
            [10, -14],
            [21, -4],
            [17, 12],
            [0, 17],
          ],
          '#778d99',
          '#243c4d'
        );
        plate(c, -11, -8, 22, 17, 4, '#aabdc5', '#30495a');
        line(c, -12, -3, -19, 8, '#b1c1c8', 3);
        line(c, -19, 8, -23, 14, '#718a9a', 4);
        line(c, 12, -3, 19, 8, '#b4c6cd', 3);
        line(c, 19, 8, 23, 14, '#718a9a', 4);
        plate(c, -7, -21, 14, 13, 3, '#b4c6ce', '#304656');
        supportCore(c, color, phase, 4);
        gear(c, -13, 7, 5, '#b3c4cd', -phase, 8);
        gear(c, 13, 7, 5, '#b3c4cd', phase, 8);
        turret(c, t, 0, -19, () => {
          barrel(c, 5, 0, 22, 2.6, '#c1d0d6', heat, recoil, 'smooth');
        });
        break;

      case 'missile':
        poly(
          c,
          [
            [-22, 10],
            [-18, -4],
            [-9, -12],
            [9, -12],
            [21, -2],
            [16, 12],
            [0, 17],
          ],
          '#687d8e',
          '#233a4b'
        );
        plate(c, -14, 4, 28, 8, 3, '#9eafb9', '#2b4253');
        turret(c, t, 0, -12, () => {
          c.save();
          c.rotate(-0.13);
          plate(c, -12, -5, 24, 16, 4, '#8196a6', '#2a4152');
          for (let i = 0; i < 4; i++) {
            const x = -9 + (i % 2) * 18,
              y = -24 + Math.floor(i / 2) * 21;
            cylinderY(c, x - 4, y, 8, 22, '#9bacb7', '#eef5f4');
            poly(
              c,
              [
                [x - 4, y + 2],
                [x, y - 5],
                [x + 4, y + 2],
              ],
              '#e0e9e9',
              '#526877',
              '#fbffff',
              1
            );
            line(c, x - 3, y + 15, x, y + 20, '#eea56f', 1.3);
            glow(c, x, y + 16, 1.5, color, 0.8, 8);
          }
          c.restore();
        });
        plate(c, -18, -6, 6, 12, 2, '#a9bac4', '#283f52');
        plate(c, 12, -6, 6, 12, 2, '#a9bac4', '#283f52');
        break;

      case 'magnetic':
        poly(
          c,
          [
            [-21, 10],
            [-17, -4],
            [-8, -12],
            [8, -12],
            [20, -2],
            [15, 12],
            [0, 16],
          ],
          '#506c83',
          '#1d394d'
        );
        plate(c, -16, 7, 32, 7, 3, '#a8b9c4', '#294355');
        for (let side = -1; side <= 1; side += 2) {
          plate(c, side * 9 - 4, -19, 8, 28, 3, '#849fb3', '#243e55');
          ring(c, side * 9, -21, 7, 4, color, 2, 0);
          ring(c, side * 9, -14, 7, 4, '#cfebf2', 1.3, 0);
        }
        poly(
          c,
          [
            [-14, -25],
            [-8, -33],
            [8, -33],
            [14, -25],
            [8, -20],
            [-8, -20],
          ],
          '#a2b9c9',
          '#35536a',
          '#e5f5fb',
          2
        );
        supportCore(c, color, phase, 4);
        line(c, -9, -5, 9, -5, color, 2);
        break;

      case 'radiation':
        poly(
          c,
          [
            [-21, 10],
            [-17, -4],
            [-8, -12],
            [8, -12],
            [20, -2],
            [15, 12],
            [0, 17],
          ],
          '#62734d',
          '#273b31'
        );
        plate(c, -15, 5, 30, 8, 3, '#a2ae85', '#344636');
        cylinderY(c, -11, -21, 7, 29, '#b7c18d', '#f1f2bc');
        cylinderY(c, 4, -21, 7, 29, '#8f9d72', '#e7efb0');
        for (let i = 0; i < 3; i++) {
          const x = -14 + i * 14;
          plate(c, x - 2, -28, 4, 7, 1, '#d7e69d', '#566445');
        }
        ring(c, 0, -15, 16, 8, '#d9ee81', 1.6, phase * 0.18, 0.8);
        c.fillStyle = '#e8f18a';
        c.font = '900 8px system-ui';
        c.textAlign = 'center';
        c.fillText('☢', 0, 4);
        supportCore(c, color, phase, 3);
        break;

      case 'timebomb':
        poly(
          c,
          [
            [-21, 10],
            [-18, -4],
            [-9, -13],
            [9, -13],
            [20, -2],
            [15, 12],
            [0, 17],
          ],
          '#795a49',
          '#382c29'
        );
        plate(c, -15, 2, 30, 12, 5, '#b4a18b', '#554236');
        for (let i = 0; i < 2; i++) {
          const x = i ? -8 : 8;
          c.fillStyle = '#2a2730';
          c.beginPath();
          c.arc(x, -10, 8, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#f4c38d';
          c.lineWidth = 1.5;
          c.stroke();
          line(c, x, -10, x, -15, '#ffedc7', 1);
          line(c, x, -10, x + 4, -7, '#ffedc7', 1);
        }
        ring(c, 0, -10, 21, 7, color, 1.2, 0, 0.7);
        for (let i = 0; i < 4; i++) bolt(c, -11 + i * 7, 9);
        break;

      case 'swarm':
        poly(
          c,
          [
            [-21, 10],
            [-17, -4],
            [-8, -13],
            [8, -13],
            [20, -1],
            [15, 12],
            [0, 17],
          ],
          '#4d6872',
          '#203a43'
        );
        plate(c, -11, 0, 22, 13, 5, '#91acb4', '#263f4a');
        for (let i = 0; i < 6; i++) {
          const a = phase * 1.4 + (i * Math.PI) / 3,
            x = Math.cos(a) * 17,
            y = -10 + Math.sin(a) * 10;
          plate(c, x - 4, y - 5, 8, 10, 3, '#a5bbc0', '#273f4b');
          line(c, x - 4, y - 4, x + 4, y - 4, color, 1.2);
          glow(c, x, y, 2, color, 0.85, 8);
          line(c, 0, -5, x, y, '#809aa1', 1.1);
        }
        supportCore(c, color, phase, 3.5);
        break;

      case 'flak':
        poly(
          c,
          [
            [-22, 10],
            [-18, -5],
            [-8, -13],
            [8, -13],
            [21, -2],
            [16, 12],
            [0, 17],
          ],
          '#697f8d',
          '#273d4b'
        );
        plate(c, -13, 3, 26, 11, 4, '#a1b5bd', '#314b5b');
        gear(c, 0, -5, 9, color, phase * 1.5, 10);
        turret(c, t, 0, -15, () => {
          plate(c, -9, -6, 18, 12, 4, '#a8bac3', '#2b4250');
          for (let i = 0; i < 4; i++) {
            const y = -6 + i * 4;
            barrel(c, 5, y, 24, 1.8, i % 2 ? '#c4d2d8' : '#8fa7b3', heat, recoil, 'smooth');
          }
        });
        cylinderY(c, -18, -5, 7, 16, '#9fb2bb');
        cylinderY(c, 11, -5, 7, 16, '#9fb2bb');
        break;

      case 'ghost':
        poly(
          c,
          [
            [-20, 10],
            [-17, -5],
            [-9, -13],
            [9, -13],
            [20, 0],
            [14, 13],
            [0, 17],
          ],
          '#456a70',
          '#1d333d',
          '#b7f7f1'
        );
        plate(c, -12, 5, 24, 7, 3, '#a9c6c5', '#294a50');
        c.save();
        c.globalAlpha = 0.8;
        ring(c, 0, -14, 18, 13, '#b4fff6', 2, phase * 0.35);
        ring(c, 0, -14, 12, 9, color, 1.4, -phase * 0.42);
        c.restore();
        poly(
          c,
          [
            [-8, -5],
            [0, -23],
            [8, -5],
            [5, 4],
            [-5, 4],
          ],
          '#a8d8d5',
          '#284a50',
          '#edffff',
          2
        );
        glow(c, 0, -12, 5, color, 0.85, 22);
        for (let i = 0; i < 3; i++) {
          const a = phase + i * 2.094;
          glow(c, Math.cos(a) * 20, -13 + Math.sin(a) * 9, 2, '#e5ffff', 0.8, 10);
        }
        break;

      case 'singularity':
        poly(
          c,
          [
            [-23, 10],
            [-20, -5],
            [-9, -16],
            [9, -16],
            [22, -2],
            [17, 13],
            [0, 19],
          ],
          '#403954',
          '#1c1c31',
          '#c5b5f2',
          5
        );
        plate(c, -17, 7, 34, 8, 3, '#8980a9', '#302842');
        for (let i = 0; i < 3; i++)
          ring(
            c,
            0,
            -15,
            25 - i * 6,
            12 - i * 2.5,
            i === 1 ? '#eee0ff' : color,
            2.5,
            phase * (i % 2 ? -0.35 : 0.35) + i * 0.4
          );
        plate(c, -7, -25, 14, 17, 4, '#8a7bb4', '#302842');
        glow(c, 0, -15, 9, '#050711', 0.9, 27);
        glow(c, 0, -15, 4, color, 0.75, 14);
        for (let i = 0; i < 5; i++) {
          const a = phase * 0.85 + i * 1.257;
          glow(c, Math.cos(a) * 20, -15 + Math.sin(a) * 9, 1.7, '#ede3ff', 0.85, 7);
        }
        break;

      case 'sunforge':
        poly(
          c,
          [
            [-22, 10],
            [-19, -5],
            [-9, -15],
            [9, -15],
            [21, -2],
            [16, 13],
            [0, 18],
          ],
          '#8d6c3d',
          '#443327',
          '#ffe4a0',
          5
        );
        plate(c, -15, 7, 30, 8, 3, '#c5a35e', '#5e452d');
        cylinderY(c, -8, -20, 16, 31, '#d6974b', '#ffe8a4');
        for (let side = -1; side <= 1; side += 2) {
          poly(
            c,
            [
              [side * 5, -11],
              [side * 19, -29],
              [side * 25, -11],
              [side * 15, 2],
            ],
            '#e7b45b',
            '#6f4b2c',
            '#fff0bd',
            3
          );
          line(c, side * 12, -13, side * 21, -23, '#fff0b6', 1.3);
          glow(c, side * 19, -20, 3, '#ffed9e', 0.9, 13);
        }
        supportCore(c, color, phase, 6);
        ring(c, 0, -12, 20, 8, '#ffe7a6', 1.7, phase * 0.18, 0.85);
        turret(c, t, 0, -20, () => {
          plate(c, -6, -6, 12, 10, 3, '#e8c77c', '#714a2d');
          barrel(c, 5, -1, 22, 3, '#e5c98b', heat, recoil, 'smooth');
        });
        break;
    }

    c.restore(); // weapon/body shading
    c.save();
    c.globalAlpha = 0.75;
    /* Family-specific fasteners, panel seams and service markings. */
    switch (t.type) {
      case 'cannon':
      case 'mortar':
      case 'artillery':
      case 'meteor':
      case 'railgun':
      case 'rapid':
      case 'flak':
      case 'antiair':
        rivets(c, -16, 16, 10, 5);
        line(c, -14, 4, 14, 4, 'rgba(225,239,245,.52)', 0.8);
        break;
      case 'tesla':
      case 'emp':
      case 'storm':
      case 'magnetic':
        line(c, -13, 9, -8, 14, color, 1.3);
        line(c, 13, 9, 8, 14, color, 1.3);
        for (let i = 0; i < 3; i++) bolt(c, -8 + i * 8, 7, 1);
        break;
      case 'frost':
      case 'crystal':
      case 'arc':
      case 'arcane':
      case 'phoenix':
      case 'sunforge':
        ring(c, 0, 7, 14, 4, 'rgba(234,252,255,.65)', 1, 0, 0.8);
        break;
      case 'support':
      case 'shield':
      case 'sentinel':
      case 'guardian':
      case 'healer':
        rivets(c, -13, 13, 11, 4);
        line(c, -13, 0, -8, -6, 'rgba(255,245,205,.6)', 1);
        line(c, 13, 0, 8, -6, 'rgba(255,245,205,.6)', 1);
        break;
      default:
        rivets(c, -12, 12, 11, 4);
        line(c, -13, -2, 13, -2, 'rgba(235,247,252,.25)', 0.8);
    }
    c.restore();

    upgrades(c, t, color, phase);
    signatureFinish(c, t, color, phase, heat, recoil);
    if (t.uid === game?.selectedTowerUid) {
      c.save();
      c.strokeStyle = 'rgba(237,255,255,.96)';
      c.lineWidth = 1.4;
      c.setLineDash([3, 3]);
      c.beginPath();
      c.ellipse(0, 1, 29, 21, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }
    c.restore();
  }

  if (typeof VFX !== 'undefined' && typeof getTower === 'function') {
    VFX.drawTower = function (c, t) {
      render(c, t);
    };
    window.TOWER_MODEL_OVERHAUL_AUDIT = IDS.slice();
  }
})();
