/* Individually authored battlefield model set. No shared generic tower or enemy body renderer. */
(function () {
  'use strict';
  const M = {
    metal(c, x, y, w, h, r = 3, light = '#a9c3d1', dark = '#23394d') {
      const g = c.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, light);
      g.addColorStop(0.38, '#526e82');
      g.addColorStop(1, dark);
      c.fillStyle = g;
      c.strokeStyle = '#0a1927';
      c.lineWidth = 1.8;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
      c.stroke();
      c.strokeStyle = 'rgba(240,250,255,.48)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(x + 2, y + 2);
      c.lineTo(x + w - 3, y + 2);
      c.stroke();
    },
    plate(c, pts, fill, stroke = '#0a1927', lw = 1.5) {
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.fillStyle = fill;
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.fill();
      c.stroke();
    },
    bolt(c, x, y, r = 1.2) {
      c.fillStyle = '#d7e5eb';
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#263c4c';
      c.fillRect(x - r * 0.5, y - 0.35, r, 0.7);
    },
    glow(c, x, y, r, color, a = 1) {
      c.save();
      c.globalAlpha = a;
      c.shadowColor = color;
      c.shadowBlur = 12;
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.restore();
    },
    beam(c, x1, y1, x2, y2, color, w = 2) {
      c.save();
      c.strokeStyle = color;
      c.lineWidth = w;
      c.shadowColor = color;
      c.shadowBlur = 8;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      c.restore();
    },
    tower(c, t) {
      const id = t.type,
        def = getTower(id),
        color = def?.color || '#75dce9',
        level = t.level || 1,
        phase = VFX.time + (t.uid || 0) * 0.17,
        recoil = t._vfx?.recoil || 0,
        flash = t._vfx?.flash || 0;
      c.save();
      c.translate(t.x, t.y);
      c.fillStyle = 'rgba(0,0,0,.38)';
      c.beginPath();
      c.ellipse(1, 10, 24, 8, -0.08, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.rotate(Math.sin(phase * 0.25) * 0.025);
      /* Distinct chassis silhouettes: no universal hexagonal plinth. */
      switch (id) {
        case 'scout':
          this.metal(c, -14, -7, 28, 18, 7);
          this.plate(
            c,
            [
              [-11, -8],
              [-7, -17],
              [8, -17],
              [13, -7],
              [10, 9],
              [-10, 9],
            ],
            '#536f84'
          );
          this.metal(c, -3, -23, 7, 13, 2);
          this.glow(c, 0, -26, 3, color);
          break;
        case 'rapid':
          this.plate(
            c,
            [
              [-19, -3],
              [-13, -13],
              [13, -13],
              [19, -3],
              [14, 11],
              [-14, 11],
            ],
            '#38556b'
          );
          for (let i = -1; i <= 1; i++) {
            this.metal(c, -4, -18 + i * 7, 8, 18, 3);
            c.fillStyle = '#d2e0e8';
            c.fillRect(-2, -21 + i * 7, 4, 4);
          }
          break;
        case 'cannon':
          this.plate(
            c,
            [
              [-20, 6],
              [-17, -9],
              [-10, -15],
              [11, -15],
              [18, -7],
              [20, 7],
              [12, 13],
              [-13, 13],
            ],
            '#465f72'
          );
          this.metal(c, -10, -12, 21, 15, 5);
          c.save();
          c.rotate(t.rotation || 0);
          this.metal(c, -1, -7, 31 - recoil, -7, 3, '#d1e0e7', '#26394b');
          this.metal(c, 23 - recoil, -5, 7, 4, 1, '#dbe7eb', '#344b5e');
          c.fillStyle = '#101e2b';
          c.fillRect(27 - recoil, -4, 3, 2);
          this.metal(c, -8, -3, 12, 8, 3);
          if (flash > 0) this.glow(c, 31 - recoil, -3, 3 + flash * 8, '#ffd99b');
          c.restore();
          for (let i = 0; i < 4; i++) this.bolt(c, -13 + i * 8, 9);
          break;
        case 'sniper':
          this.plate(
            c,
            [
              [-13, 10],
              [-8, -4],
              [7, -4],
              [13, 10],
            ],
            '#536a7c'
          );
          this.metal(c, -4, -25, 8, 24, 2);
          this.metal(c, -2, -30, 5, 8, 2);
          c.save();
          c.rotate(t.rotation || 0);
          this.metal(c, 0, -17, 38 - recoil, -4, 2, '#d8e5ec', '#31495d');
          this.metal(c, 10, -23, 11, 5, 2);
          this.glow(c, 17, -20, 2.5, color);
          c.restore();
          this.metal(c, -8, 8, 4, 9);
          this.metal(c, 5, 8, 4, 9);
          break;
        case 'frost':
          this.plate(
            c,
            [
              [-18, 9],
              [-15, -5],
              [-6, -13],
              [8, -13],
              [17, -2],
              [13, 10],
            ],
            '#355a70'
          );
          this.metal(c, -11, -6, 22, 17, 4);
          for (let i = 0; i < 5; i++) {
            c.save();
            c.translate((i - 2) * 6, -10 - (i % 2) * 4);
            this.plate(
              c,
              [
                [-3, 5],
                [0, -9 - (i % 3) * 3],
                [3, 5],
              ],
              '#b8f3ff',
              '#eaffff',
              0.8
            );
            c.restore();
          }
          this.glow(c, 0, 0, 5, '#8cecff');
          break;
        case 'flame':
          this.plate(
            c,
            [
              [-18, 8],
              [-15, -8],
              [-8, -12],
              [8, -12],
              [17, 0],
              [13, 11],
            ],
            '#604b42'
          );
          this.metal(c, -14, -16, 9, 23, 3, '#e4b17e', '#583d30');
          this.metal(c, 6, -16, 9, 23, 3, '#e4b17e', '#583d30');
          this.metal(c, -5, -8, 13, 13, 3);
          c.save();
          c.rotate(t.rotation || 0);
          this.metal(c, 3, -5, 22, 8, 3, '#b8c6c8', '#364a50');
          this.metal(c, 22, -3, 6, 4, 2, '#f7b05d', '#71412d');
          if (flash > 0) this.glow(c, 31, 0, 5 + flash * 7, '#ff7a36');
          c.restore();
          break;
        case 'tesla':
          this.plate(
            c,
            [
              [-16, 10],
              [-12, -4],
              [-7, -9],
              [7, -9],
              [12, -4],
              [16, 10],
            ],
            '#3a4c66'
          );
          this.metal(c, -5, -24, 10, 29, 3);
          for (let i = 0; i < 3; i++) {
            c.strokeStyle = '#b6c9dc';
            c.lineWidth = 3;
            c.beginPath();
            c.ellipse(0, -20 + i * 8, 11 - i * 2, 4, 0, 0, Math.PI * 2);
            c.stroke();
          }
          this.glow(c, 0, -14, 5, color);
          for (let i = 0; i < 4; i++) {
            const a = phase * 2 + (i * Math.PI) / 2;
            this.beam(
              c,
              Math.cos(a) * 9,
              -14 + Math.sin(a) * 6,
              Math.cos(a + 0.6) * 18,
              -14 + Math.sin(a + 0.6) * 10,
              color,
              1.5
            );
          }
          break;
        case 'mortar':
          this.plate(
            c,
            [
              [-20, 8],
              [-18, -5],
              [-11, -12],
              [12, -12],
              [20, -4],
              [17, 10],
            ],
            '#526879'
          );
          this.metal(c, -15, 7, 30, 5, 2);
          for (let i = -1; i <= 1; i++) this.metal(c, i * 12 - 3, -2, 6, 11, 2);
          c.save();
          c.translate(-2, -7);
          c.rotate(-0.48 + (t._vfx?.recoil || 0) * 0.008);
          this.metal(c, -5, -29, 10, 29, 3, '#b5c5cc', '#293e51');
          c.fillStyle = '#101c2a';
          c.beginPath();
          c.ellipse(0, -27, 5, 2, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
          this.glow(c, 11, 7, 2, color);
          break;
        case 'poison':
          this.plate(
            c,
            [
              [-17, 9],
              [-13, -9],
              [0, -15],
              [14, -7],
              [17, 9],
            ],
            '#344d43'
          );
          for (let i = 0; i < 3; i++) {
            this.metal(c, -12 + i * 9, -24, 7, 29, 3, '#b4d0a4', '#30483e');
            this.glow(c, -8 + i * 9, -17, 2.5, color, 0.8);
          }
          this.metal(c, -8, -4, 16, 13, 4);
          break;
        case 'support':
          this.plate(
            c,
            [
              [-17, 10],
              [-13, -4],
              [0, -11],
              [13, -4],
              [17, 10],
            ],
            '#5b6570'
          );
          this.metal(c, -3, -28, 6, 31, 2);
          c.strokeStyle = '#e5d59b';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(0, -21, 17, 6, -0.2, 0, Math.PI * 2);
          c.stroke();
          this.glow(c, 0, -29, 4, color);
          for (let i = 0; i < 4; i++) {
            const a = phase * 0.4 + (i * Math.PI) / 2;
            this.beam(
              c,
              Math.cos(a) * 15,
              -21 + Math.sin(a) * 5,
              Math.cos(a) * 22,
              -21 + Math.sin(a) * 8,
              color,
              1.2
            );
          }
          break;
        case 'laser':
          this.plate(
            c,
            [
              [-17, 10],
              [-14, -8],
              [-6, -14],
              [8, -14],
              [17, 3],
              [12, 11],
            ],
            '#423d61'
          );
          this.metal(c, -12, -3, 24, 15, 4);
          this.metal(c, -4, -23, 8, 22, 3);
          this.metal(c, -8, -27, 16, 6, 3, '#e4c9ef', '#493c65');
          this.glow(c, 0, -24, 4, color);
          this.beam(c, 0, -23, 0, -34, color, 2);
          break;
        case 'drone':
          this.plate(
            c,
            [
              [-18, 8],
              [-13, -7],
              [-4, -11],
              [5, -11],
              [15, -3],
              [18, 8],
            ],
            '#405b71'
          );
          this.metal(c, -9, -5, 18, 12, 4);
          for (let i = 0; i < 3; i++) {
            const a = phase * 1.7 + (i * Math.PI * 2) / 3,
              x = Math.cos(a) * 17,
              y = -7 + Math.sin(a) * 10;
            this.beam(c, 0, -3, x, y, '#9bb4c4', 2);
            c.save();
            c.translate(x, y);
            c.rotate(a);
            this.metal(c, -5, -3, 10, 6, 3);
            this.beam(c, -7, 0, 7, 0, color, 1.4);
            c.restore();
          }
          this.glow(c, 0, -1, 3, color);
          break;
        case 'arc':
          this.plate(
            c,
            [
              [-18, 10],
              [-12, -6],
              [-5, -14],
              [10, -10],
              [18, 7],
              [8, 13],
            ],
            '#493b68'
          );
          for (let i = 0; i < 3; i++) {
            c.save();
            c.rotate(i * 2.094);
            this.plate(
              c,
              [
                [-4, -4],
                [0, -21],
                [5, -5],
                [0, 3],
              ],
              '#b9a2e8',
              '#f0e7ff'
            );
            c.restore();
          }
          this.glow(c, 0, -4, 4, color);
          break;
        case 'railgun':
          this.plate(
            c,
            [
              [-19, 9],
              [-14, -5],
              [-7, -10],
              [9, -10],
              [17, 4],
              [13, 11],
            ],
            '#435a6e'
          );
          this.metal(c, -7, -13, 14, 16, 4);
          c.save();
          c.rotate(t.rotation || 0);
          this.metal(c, -1, -4, 44 - recoil, -5, 2, '#dbe9f0', '#40576d');
          this.metal(c, 7, -8, 23, 2, 1, '#9eeaff', '#1e3e58');
          this.beam(c, 38 - recoil, -1, 45 - recoil, -1, color, 2);
          c.restore();
          this.metal(c, -9, 9, 5, 7);
          this.metal(c, 5, 9, 5, 7);
          break;
        case 'plasma':
          this.plate(
            c,
            [
              [-17, 10],
              [-15, -5],
              [-7, -13],
              [8, -13],
              [17, -4],
              [13, 11],
            ],
            '#493e65'
          );
          this.metal(c, -10, -7, 20, 19, 4);
          c.save();
          c.rotate(phase * 0.5);
          for (let i = 0; i < 3; i++) {
            c.rotate(2.094);
            this.plate(
              c,
              [
                [-4, -12],
                [0, -24],
                [5, -12],
                [0, -7],
              ],
              '#a88dff',
              '#e9ddff'
            );
          }
          c.restore();
          this.glow(c, 0, -6, 6, color);
          break;
        case 'orbital':
          this.plate(
            c,
            [
              [-18, 10],
              [-12, -4],
              [-7, -13],
              [8, -13],
              [17, 3],
              [11, 11],
            ],
            '#405b76'
          );
          this.metal(c, -3, -18, 6, 25, 2);
          c.save();
          c.rotate(phase * 0.35);
          c.strokeStyle = '#a8e9ff';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(0, -17, 19, 6, 0, 0, Math.PI * 2);
          c.stroke();
          c.restore();
          this.glow(c, 0, -17, 5, color);
          this.beam(c, 0, -17, 0, -32, color, 1.5);
          break;
        case 'gravity':
          this.plate(
            c,
            [
              [-20, 9],
              [-14, -8],
              [0, -14],
              [14, -8],
              [20, 9],
              [0, 15],
            ],
            '#312a4b'
          );
          c.save();
          c.rotate(phase * 0.7);
          for (let i = 0; i < 3; i++) {
            c.strokeStyle = color;
            c.lineWidth = 2;
            c.beginPath();
            c.ellipse(0, -3, 20 - i * 4, 7 - i, phase * 0.4 + i, 0, Math.PI * 2);
            c.stroke();
          }
          c.restore();
          this.glow(c, 0, -3, 6, '#090d20');
          break;
        case 'chrono':
          this.plate(
            c,
            [
              [-16, 10],
              [-14, -8],
              [0, -16],
              [14, -8],
              [16, 10],
            ],
            '#35516b'
          );
          this.metal(c, -4, -25, 8, 32, 3);
          c.strokeStyle = '#b7eaff';
          c.lineWidth = 2;
          c.beginPath();
          c.arc(0, -19, 15, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(0, -19);
          c.lineTo(0, -30);
          c.moveTo(0, -19);
          c.lineTo(8, -15);
          c.stroke();
          this.glow(c, 0, -19, 3, color);
          break;
        case 'mine':
          this.plate(
            c,
            [
              [-19, 9],
              [-16, -5],
              [-8, -12],
              [8, -12],
              [16, -5],
              [19, 9],
            ],
            '#594b43'
          );
          this.metal(c, -12, -5, 24, 15, 5);
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            c.save();
            c.translate(Math.cos(a) * 11, Math.sin(a) * 7);
            c.rotate(a);
            this.plate(
              c,
              [
                [-2, 2],
                [0, -5],
                [2, 2],
              ],
              '#c6d0d3'
            );
            c.restore();
          }
          this.glow(c, 0, -1, 3, color);
          break;
        case 'shield':
          this.plate(
            c,
            [
              [-18, 10],
              [-14, -8],
              [0, -14],
              [14, -8],
              [18, 10],
            ],
            '#31516b'
          );
          this.metal(c, -5, -22, 10, 29, 3);
          this.plate(
            c,
            [
              [-12, -23],
              [0, -33],
              [12, -23],
              [9, -9],
              [0, -3],
              [-9, -9],
            ],
            '#7cc8e8',
            '#e0f7ff'
          );
          this.glow(c, 0, -18, 4, color);
          break;
        case 'emp':
          this.plate(
            c,
            [
              [-18, 10],
              [-14, -7],
              [0, -13],
              [14, -7],
              [18, 10],
            ],
            '#364b6a'
          );
          this.metal(c, -4, -19, 8, 24, 2);
          for (let i = 0; i < 4; i++) {
            const x = -12 + i * 8;
            this.metal(c, x - 2, -28, 4, 11, 2);
            this.beam(c, x, -29, x + 2, -35, color, 1.4);
          }
          this.glow(c, 0, -17, 5, color);
          break;
        case 'phoenix':
          this.plate(
            c,
            [
              [-19, 11],
              [-17, -4],
              [-7, -13],
              [0, -7],
              [8, -16],
              [18, 2],
              [13, 12],
            ],
            '#673e39'
          );
          for (let side = -1; side <= 1; side += 2) {
            this.plate(
              c,
              [
                [0, -4],
                [side * 12, -17],
                [side * 18, -30],
                [side * 16, -8],
                [side * 8, 2],
              ],
              '#f5a35e',
              '#ffe3a5'
            );
          }
          this.glow(c, 0, -8, 5, '#ffdc83');
          break;
        case 'void':
          this.plate(
            c,
            [
              [-18, 9],
              [-13, -9],
              [0, -16],
              [13, -9],
              [18, 9],
              [0, 15],
            ],
            '#29233f'
          );
          c.strokeStyle = '#b89aff';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(0, -6, 15, 8, phase * 0.5, 0, Math.PI * 2);
          c.stroke();
          this.glow(c, 0, -6, 6, '#0a0816');
          break;
        case 'quantum':
          this.plate(
            c,
            [
              [-18, 10],
              [-13, -7],
              [0, -15],
              [13, -7],
              [18, 10],
            ],
            '#3c3961'
          );
          for (let i = 0; i < 3; i++) {
            c.save();
            c.rotate(phase * (i % 2 ? -0.7 : 0.7) + i * 2.1);
            this.plate(
              c,
              [
                [-4, -18],
                [0, -28],
                [4, -18],
                [0, -11],
              ],
              '#d7c5ff',
              '#fff'
            );
            c.restore();
          }
          this.glow(c, 0, -10, 5, color);
          break;
        case 'storm':
          this.plate(
            c,
            [
              [-18, 10],
              [-15, -6],
              [-5, -12],
              [8, -12],
              [17, 4],
              [11, 12],
            ],
            '#394c6b'
          );
          this.metal(c, -4, -25, 8, 32, 3);
          for (let i = 0; i < 3; i++) {
            const x = -12 + i * 12;
            c.strokeStyle = '#d9e9ff';
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(x, -13);
            c.lineTo(x + 4, -21);
            c.lineTo(x - 2, -29);
            c.stroke();
          }
          this.glow(c, 0, -20, 5, color);
          break;
        case 'bio':
          this.plate(
            c,
            [
              [-18, 10],
              [-13, -7],
              [0, -13],
              [13, -7],
              [18, 10],
            ],
            '#355a47'
          );
          this.metal(c, -12, -20, 24, 26, 7, '#9ecf9d', '#29463b');
          c.strokeStyle = '#c5edaa';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(0, 3);
          c.bezierCurveTo(-18, -8, -10, -28, 0, -22);
          c.bezierCurveTo(10, -28, 18, -8, 0, 3);
          c.stroke();
          this.glow(c, 0, -10, 4, '#a8f28d');
          break;
        case 'war':
          this.plate(
            c,
            [
              [-22, 8],
              [-18, -9],
              [-9, -15],
              [9, -15],
              [19, -7],
              [22, 8],
              [12, 14],
              [-12, 14],
            ],
            '#3d4b56'
          );
          this.metal(c, -8, -11, 16, 18, 4);
          for (let side = -1; side <= 1; side += 2) {
            this.metal(c, side * 12 - 4, -18, 8, 13, 3);
            c.save();
            c.translate(side * 16, -20);
            c.rotate(phase * 2 * side);
            this.beam(c, -7, 0, 7, 0, color, 2);
            c.restore();
          }
          this.glow(c, 0, -7, 4, color);
          break;
        case 'arcane':
          this.plate(
            c,
            [
              [-17, 10],
              [-14, -5],
              [0, -18],
              [14, -5],
              [17, 10],
            ],
            '#493d68'
          );
          this.metal(c, -3, -13, 6, 20, 2);
          for (let i = 0; i < 4; i++) {
            c.save();
            c.rotate((i * Math.PI) / 2 + phase * 0.25);
            this.plate(
              c,
              [
                [-3, -12],
                [0, -27],
                [3, -12],
              ],
              '#c9a8ff',
              '#fff'
            );
            c.restore();
          }
          this.glow(c, 0, -12, 4, color);
          break;
        case 'crystal':
          this.plate(
            c,
            [
              [-18, 10],
              [-14, -7],
              [0, -12],
              [14, -7],
              [18, 10],
            ],
            '#335c69'
          );
          for (let i = 0; i < 5; i++) {
            const x = (i - 2) * 6;
            this.plate(
              c,
              [
                [x - 3, 3],
                [x, -14 - (i % 2) * 9],
                [x + 4, 3],
              ],
              i % 2 ? '#6fd4d5' : '#b8ffff',
              '#efffff',
              0.8
            );
          }
          break;
        case 'sentinel':
          this.plate(
            c,
            [
              [-21, 8],
              [-17, -10],
              [-8, -15],
              [8, -15],
              [17, -10],
              [21, 8],
              [10, 14],
              [-10, 14],
            ],
            '#536d7e'
          );
          this.plate(
            c,
            [
              [-12, -8],
              [0, -20],
              [12, -8],
              [9, 6],
              [-9, 6],
            ],
            '#8fc6d5',
            '#e8ffff'
          );
          this.metal(c, -4, -28, 8, 14, 3);
          this.glow(c, 0, -27, 4, color);
          break;
        case 'guardian':
          this.plate(
            c,
            [
              [-22, 11],
              [-20, -6],
              [-11, -17],
              [0, -11],
              [11, -17],
              [20, -6],
              [22, 11],
              [0, 16],
            ],
            '#6b5b43'
          );
          for (let side = -1; side <= 1; side += 2)
            this.plate(
              c,
              [
                [side * 7, -8],
                [side * 19, -18],
                [side * 17, 4],
                [side * 8, 8],
              ],
              '#c5b27b',
              '#f7e4aa'
            );
          this.plate(
            c,
            [
              [-6, -10],
              [0, -22],
              [6, -10],
              [0, 0],
            ],
            '#fff0a8'
          );
          break;
        case 'blackhole':
          this.plate(
            c,
            [
              [-19, 11],
              [-16, -8],
              [0, -17],
              [16, -8],
              [19, 11],
              [0, 17],
            ],
            '#25223e'
          );
          c.save();
          c.rotate(phase * 0.6);
          c.strokeStyle = '#ad8dff';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(0, -5, 22, 8, 0.4, 0, Math.PI * 2);
          c.stroke();
          c.restore();
          this.glow(c, 0, -5, 7, '#03040b');
          break;
        case 'meteor':
          this.plate(
            c,
            [
              [-19, 10],
              [-15, -7],
              [-5, -14],
              [9, -10],
              [18, 6],
              [9, 14],
              [-10, 14],
            ],
            '#59453c'
          );
          for (let i = 0; i < 4; i++) {
            const x = -10 + i * 7;
            this.plate(
              c,
              [
                [x - 3, -8],
                [x, -21 - (i % 2) * 6],
                [x + 4, -8],
              ],
              '#f2a36c',
              '#ffd4a1'
            );
          }
          this.glow(c, 0, -5, 5, '#ffb56f');
          break;
        case 'antiair':
          this.plate(
            c,
            [
              [-20, 9],
              [-15, -8],
              [-7, -13],
              [7, -13],
              [17, -4],
              [20, 9],
            ],
            '#455d72'
          );
          for (let i = 0; i < 2; i++) {
            c.save();
            c.rotate((i ? 1 : -1) * 0.22);
            this.metal(c, -3, -30 + i * 17, 6, 31, 2);
            this.metal(c, -5, -31 + i * 17, 10, 6, 2);
            c.restore();
          }
          this.metal(c, -5, -8, 10, 15, 3);
          break;
        case 'healer':
          this.plate(
            c,
            [
              [-18, 10],
              [-14, -5],
              [0, -13],
              [14, -5],
              [18, 10],
            ],
            '#466a62'
          );
          this.metal(c, -4, -23, 8, 27, 3);
          this.plate(
            c,
            [
              [-13, -19],
              [0, -31],
              [13, -19],
              [0, -7],
            ],
            '#a7edcf',
            '#e8fff4'
          );
          this.glow(c, 0, -19, 5, color);
          this.beam(c, -15, -5, -22, -13, color, 1.5);
          this.beam(c, 15, -5, 22, -13, color, 1.5);
          break;
        case 'artillery':
          this.plate(
            c,
            [
              [-23, 10],
              [-20, -6],
              [-13, -13],
              [13, -13],
              [20, -6],
              [23, 10],
              [12, 15],
              [-12, 15],
            ],
            '#4a5d6d'
          );
          for (let i = -1; i <= 1; i++) this.metal(c, i * 12 - 3, 7, 6, 8, 2);
          c.save();
          c.rotate(-0.25);
          this.metal(c, -5, -33, 10, 33, 3);
          c.restore();
          this.metal(c, -15, -4, 8, 13, 2);
          break;
        case 'soundwave':
          this.plate(
            c,
            [
              [-19, 10],
              [-13, -7],
              [0, -15],
              [13, -7],
              [19, 10],
            ],
            '#394e65'
          );
          this.metal(c, -6, -15, 12, 18, 5);
          for (let i = 0; i < 4; i++) {
            c.strokeStyle = color;
            c.globalAlpha = 0.8 - i * 0.15;
            c.lineWidth = 2;
            c.beginPath();
            c.arc(0, -9, 10 + i * 5, Math.PI * 1.12, Math.PI * 1.88);
            c.stroke();
          }
          c.globalAlpha = 1;
          break;
        case 'mirror':
          this.plate(
            c,
            [
              [-19, 9],
              [-13, -8],
              [0, -15],
              [13, -8],
              [19, 9],
            ],
            '#44536c'
          );
          for (let side = -1; side <= 1; side += 2) {
            c.save();
            c.translate(side * 9, -13);
            c.rotate(side * 0.4);
            this.plate(
              c,
              [
                [-5, -12],
                [0, -17],
                [5, -12],
                [4, 9],
                [-4, 9],
              ],
              '#b7d9ec',
              '#f4ffff'
            );
            c.restore();
          }
          this.glow(c, 0, -7, 3, color);
          break;
        case 'portal':
          this.plate(
            c,
            [
              [-20, 10],
              [-15, -7],
              [0, -14],
              [15, -7],
              [20, 10],
            ],
            '#2b3153'
          );
          c.save();
          c.rotate(phase * 0.55);
          c.strokeStyle = '#bd9bff';
          c.lineWidth = 4;
          c.beginPath();
          c.ellipse(0, -12, 13, 20, 0.2, 0, Math.PI * 2);
          c.stroke();
          c.restore();
          this.glow(c, 0, -12, 6, '#15132c');
          break;
        case 'summoner':
          this.plate(
            c,
            [
              [-19, 10],
              [-14, -6],
              [0, -16],
              [14, -6],
              [19, 10],
            ],
            '#473e69'
          );
          this.metal(c, -4, -21, 8, 28, 3);
          for (let i = 0; i < 3; i++) {
            const a = phase * 0.6 + i * 2.094,
              x = Math.cos(a) * 17,
              y = -16 + Math.sin(a) * 8;
            this.glow(c, x, y, 3, color);
            c.strokeStyle = '#d8c8ff';
            c.lineWidth = 1.4;
            c.beginPath();
            c.moveTo(0, -12);
            c.lineTo(x, y);
            c.stroke();
          }
          break;
        case 'mech':
          this.plate(
            c,
            [
              [-22, 10],
              [-20, -8],
              [-12, -15],
              [12, -15],
              [20, -8],
              [22, 10],
              [12, 15],
              [-12, 15],
            ],
            '#4e6675'
          );
          this.metal(c, -10, -9, 20, 17, 3);
          for (let side = -1; side <= 1; side += 2) {
            this.metal(c, side * 13 - 3, -2, 6, 16, 2);
            this.bolt(c, side * 15, 7, 2);
          }
          this.glow(c, 0, -7, 4, color);
          break;
        case 'missile':
          this.plate(
            c,
            [
              [-20, 10],
              [-18, -7],
              [-10, -13],
              [10, -13],
              [18, -7],
              [20, 10],
            ],
            '#4a5d6b'
          );
          for (let i = 0; i < 4; i++) {
            const x = -12 + i * 8;
            this.metal(c, x - 3, -29, 6, 26, 2, '#d7e0e2', '#455a67');
            this.plate(
              c,
              [
                [x - 3, -28],
                [x, -35],
                [x + 3, -28],
              ],
              '#f0f5f3'
            );
            this.glow(c, x, -17, 1.8, color);
          }
          this.metal(c, -8, 6, 16, 6, 2);
          break;
        case 'magnetic':
          this.plate(
            c,
            [
              [-19, 10],
              [-15, -8],
              [0, -14],
              [15, -8],
              [19, 10],
            ],
            '#354c62'
          );
          for (let side = -1; side <= 1; side += 2) {
            c.strokeStyle = '#c5d8e5';
            c.lineWidth = 4;
            c.beginPath();
            c.moveTo(side * 12, 7);
            c.lineTo(side * 12, -17);
            c.quadraticCurveTo(0, -32, -side * 12, -17);
            c.stroke();
          }
          this.glow(c, 0, -10, 4, color);
          break;
        case 'radiation':
          this.plate(
            c,
            [
              [-20, 10],
              [-16, -7],
              [0, -15],
              [16, -7],
              [20, 10],
            ],
            '#4c593c'
          );
          this.metal(c, -4, -17, 8, 25, 2, '#d3df9a', '#485435');
          for (let i = 0; i < 3; i++) {
            c.save();
            c.rotate(i * 2.094 + phase * 0.2);
            this.plate(
              c,
              [
                [-4, -10],
                [0, -23],
                [4, -10],
                [0, -4],
              ],
              '#d8e879',
              '#fff3a5'
            );
            c.restore();
          }
          this.glow(c, 0, -10, 4, color);
          break;
        case 'timebomb':
          this.plate(
            c,
            [
              [-20, 10],
              [-16, -6],
              [-7, -14],
              [7, -14],
              [16, -6],
              [20, 10],
            ],
            '#5a4b42'
          );
          this.metal(c, -12, -8, 24, 18, 6);
          c.strokeStyle = '#f3b17b';
          c.lineWidth = 2;
          c.beginPath();
          c.arc(0, -12, 10, Math.PI, Math.PI * 2);
          c.stroke();
          this.glow(c, 0, -13, 3, color);
          for (let i = 0; i < 4; i++) this.bolt(c, -9 + i * 6, 8);
          break;
        case 'swarm':
          this.plate(
            c,
            [
              [-19, 10],
              [-14, -7],
              [0, -13],
              [14, -7],
              [19, 10],
            ],
            '#3c5664'
          );
          for (let i = 0; i < 5; i++) {
            const a = phase * 1.4 + i * 1.257,
              x = Math.cos(a) * 17,
              y = -7 + Math.sin(a) * 12;
            this.metal(c, x - 3, y - 4, 6, 8, 3);
            this.beam(c, x - 5, y, x + 5, y, color, 1.3);
          }
          break;
        case 'flak':
          this.plate(
            c,
            [
              [-21, 10],
              [-18, -7],
              [-8, -14],
              [8, -14],
              [18, -7],
              [21, 10],
            ],
            '#4c5c68'
          );
          for (let side = -1; side <= 1; side += 2) {
            c.save();
            c.rotate(side * 0.16);
            this.metal(c, side * 5 - 3, -29, 6, 32, 2);
            this.metal(c, side * 5 - 5, -30, 10, 5, 2);
            c.restore();
          }
          this.metal(c, -7, -8, 14, 16, 3);
          break;
        case 'ghost':
          this.plate(
            c,
            [
              [-19, 10],
              [-15, -7],
              [-7, -16],
              [8, -16],
              [18, -5],
              [13, 11],
            ],
            '#273c56',
            '#a4e7ef',
            1.8
          );
          this.metal(c, -7, -10, 14, 17, 4, '#bfeef2', '#273c56');
          c.save();
          c.rotate(phase * 0.55);
          c.strokeStyle = '#9bf3ed';
          c.lineWidth = 3;
          c.setLineDash([5, 3]);
          c.beginPath();
          c.ellipse(0, -8, 22, 9, 0.2, 0, Math.PI * 2);
          c.stroke();
          c.setLineDash([]);
          c.restore();
          this.glow(c, 0, -12, 5, '#9bf3ed');
          this.beam(c, 0, -10, 0, -31, '#d8ffff', 2);
          break;
        case 'singularity':
          this.plate(
            c,
            [
              [-21, 11],
              [-16, -7],
              [0, -16],
              [16, -7],
              [21, 11],
              [0, 17],
            ],
            '#28213f',
            '#bca5f4',
            1.8
          );
          this.metal(c, -6, -15, 12, 22, 3, '#a18dd0', '#211b38');
          c.save();
          c.rotate(phase * 0.72);
          for (let i = 0; i < 3; i++) {
            c.strokeStyle = i === 1 ? '#e4cfff' : '#a986ef';
            c.lineWidth = 2.4;
            c.beginPath();
            c.ellipse(0, -6, 23 - i * 5, 8 - i * 1.5, i * 0.55, 0, Math.PI * 2);
            c.stroke();
          }
          c.restore();
          this.glow(c, 0, -7, 7, '#090711');
          break;
        case 'sunforge':
          this.plate(
            c,
            [
              [-22, 10],
              [-18, -6],
              [-9, -14],
              [9, -14],
              [18, -6],
              [22, 10],
              [0, 17],
            ],
            '#65513b',
            '#ffd98d',
            1.8
          );
          this.metal(c, -8, -15, 16, 23, 4, '#f5ca77', '#65432d');
          for (let side = -1; side <= 1; side += 2) {
            this.plate(
              c,
              [
                [side * 5, -10],
                [side * 17, -25],
                [side * 24, -14],
                [side * 13, 0],
              ],
              '#ffbd62',
              '#fff0b1',
              1.3
            );
            this.glow(c, side * 17, -17, 3, '#ffe28a');
          }
          this.glow(c, 0, -13, 6, '#fff0a5');
          this.beam(c, 0, -24, 0, -34, '#fff1b1', 2);
          break;
      }
      c.restore();
      /* Tower tier hardware is additive to each distinct base model. */
      if (level >= 2) {
        this.plate(
          c,
          [
            [-19, 4],
            [-15, -5],
            [-9, -8],
            [-7, 8],
          ],
          '#a7bdc8'
        );
        this.plate(
          c,
          [
            [19, 4],
            [15, -5],
            [9, -8],
            [7, 8],
          ],
          '#a7bdc8'
        );
      }
      if (level >= 4) {
        this.glow(c, -14, 7, 2.3, color);
        this.glow(c, 14, 7, 2.3, color);
        this.metal(c, -5, 13, 10, 3, 1);
      }
      if (level >= 6 || t.evolved) {
        c.strokeStyle = color;
        c.lineWidth = 2;
        c.shadowColor = color;
        c.shadowBlur = 10;
        c.beginPath();
        c.arc(0, 0, 25 + Math.sin(phase * 2) * 1.2, 0, Math.PI * 2);
        c.stroke();
        this.glow(c, 0, -25, 3, color);
      }
      if (t.uid === game?.selectedTowerUid) {
        c.strokeStyle = '#e8ffff';
        c.lineWidth = 1.5;
        c.setLineDash([3, 3]);
        c.beginPath();
        c.ellipse(0, 0, 27, 20, 0, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
      }
      c.restore();
    },
    enemy(c, e) {
      const d = ENEMIES[e.type] || ENEMIES.grunt,
        id = e.type,
        r = Math.max(8, e.radius || 10),
        color = e.flash > 0 ? '#fff' : d.color || '#d8a5a0',
        phase = VFX.time + (e.uid || 0) * 0.23;
      const boss = !!d.boss,
        scale = boss ? Math.max(1.35, r / 19) : Math.max(0.85, r / 12);
      c.save();
      c.translate(e.x, e.y);
      c.scale(scale, scale);
      c.fillStyle = 'rgba(0,0,0,.42)';
      c.beginPath();
      c.ellipse(0, 9, 18, 5, 0, 0, Math.PI * 2);
      c.fill();
      const walk =
        Math.sin(phase * 8) * (id === 'runner' || id === 'mini' || id === 'swarm' ? 4 : 2.2);
      const hover = d.flying ? Math.sin(phase * 3) * 3 : 0;
      c.translate(0, hover);
      const body = (pts, fill = color, stroke = '#101e2d') => this.plate(c, pts, fill, stroke, 1.5);
      const limb = (x1, y1, x2, y2, x3, y3, w = 3, col = '#354b59') => {
        c.strokeStyle = '#182938';
        c.lineWidth = w + 1.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.lineTo(x3, y3);
        c.stroke();
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke();
      };
      const eye = (x, y) => {
        this.glow(c, x, y, 2.1, '#fff1b8');
        this.glow(c, x, y, 1, color);
      };
      switch (id) {
        case 'grunt':
        case 'saboteur':
          limb(-7, 3, -10, 10 + walk, -13, 13 + walk, 3);
          limb(6, 3, 9, 10 - walk, 12, 13 - walk, 3);
          body(
            [
              [-9, -5],
              [-7, -12],
              [-3, -15],
              [5, -14],
              [9, -7],
              [7, 5],
              [2, 9],
              [-7, 5],
            ],
            id === 'saboteur' ? '#bd7553' : '#b86e5b'
          );
          body(
            [
              [-8, -5],
              [-6, -10],
              [5, -10],
              [8, 2],
              [3, 7],
              [-7, 4],
            ],
            '#43586b'
          );
          this.metal(c, -5, -16, 10, 6, 2, '#d4c6b7', '#4b5059');
          this.plate(
            c,
            [
              [-4, -18],
              [0, -23],
              [5, -18],
              [4, -14],
              [-4, -14],
            ],
            '#d9a58b'
          );
          eye(3, -18);
          this.metal(c, 7, -6, 8, 3, 1);
          this.bolt(c, -5, -3);
          break;
        case 'runner':
        case 'mini':
          limb(-4, 2, -11, 8 + walk, -15, 13 + walk, 2.4, '#d7b66d');
          limb(4, 2, 10, 8 - walk, 15, 12 - walk, 2.4, '#d7b66d');
          body(
            [
              [-7, -4],
              [-5, -12],
              [2, -17],
              [8, -12],
              [6, -4],
              [1, 4],
              [-5, 3],
            ],
            '#d4a85d'
          );
          body(
            [
              [0, -14],
              [8, -20],
              [13, -17],
              [10, -11],
              [4, -10],
            ],
            '#f0cb83'
          );
          eye(9, -16);
          this.plate(
            c,
            [
              [-4, -2],
              [-12, 1],
              [-8, 5],
              [0, 2],
            ],
            '#e7c17d'
          );
          break;
        case 'brute':
          limb(-10, 4, -13, 11, -15, 13, 5);
          limb(9, 4, 12, 11, 15, 13, 5);
          body(
            [
              [-15, -7],
              [-13, -15],
              [-7, -19],
              [9, -18],
              [15, -9],
              [13, 8],
              [7, 13],
              [-12, 10],
            ],
            '#697b8b'
          );
          this.plate(
            c,
            [
              [-14, -7],
              [-10, -17],
              [-3, -13],
              [-4, 5],
              [-12, 7],
            ],
            '#9caebb'
          );
          this.plate(
            c,
            [
              [3, -16],
              [12, -13],
              [15, -4],
              [8, 1],
              [2, -4],
            ],
            '#40576b'
          );
          this.metal(c, -8, -7, 16, 10, 3);
          this.plate(
            c,
            [
              [-6, -7],
              [0, -12],
              [7, -7],
              [6, 0],
              [-5, 1],
            ],
            '#d1dbe0'
          );
          break;
        case 'swarm':
          limb(-4, 0, -8, 6 + walk, -10, 8 + walk, 1.8, '#9acb69');
          limb(4, 0, 8, 6 - walk, 10, 8 - walk, 1.8, '#9acb69');
          body(
            [
              [-7, -3],
              [-5, -9],
              [0, -12],
              [7, -7],
              [8, 1],
              [1, 5],
              [-6, 3],
            ],
            '#88b95e'
          );
          this.plate(
            c,
            [
              [-2, -8],
              [2, -15],
              [5, -8],
            ],
            '#d2ef8b'
          );
          eye(3, -7);
          break;
        case 'shield':
        case 'shieldedelite':
          limb(-7, 3, -10, 9, -12, 12, 3);
          limb(7, 3, 10, 9, 12, 12, 3);
          body(
            [
              [-10, -6],
              [-8, -14],
              [0, -17],
              [9, -12],
              [11, 4],
              [4, 9],
              [-8, 5],
            ],
            '#4b718a'
          );
          this.plate(
            c,
            [
              [-9, -10],
              [0, -18],
              [9, -10],
              [7, 3],
              [0, 8],
              [-7, 3],
            ],
            '#91afc0',
            '#e7faff'
          );
          this.plate(
            c,
            [
              [0, -23],
              [11, -14],
              [15, 1],
              [7, 14],
              [-7, 14],
              [-15, 1],
              [-11, -14],
            ],
            'rgba(97,218,255,.22)',
            '#a9efff',
            2
          );
          this.glow(c, 0, -4, 4, color);
          break;
        case 'regen':
        case 'healer':
        case 'healerelite':
          limb(-6, 4, -10, 10, -12, 12, 2.6, '#78b8a4');
          limb(6, 4, 10, 10, 12, 12, 2.6, '#78b8a4');
          body(
            [
              [-9, -6],
              [-7, -14],
              [0, -18],
              [8, -12],
              [9, 4],
              [0, 9],
              [-8, 4],
            ],
            '#4f9b87'
          );
          this.plate(
            c,
            [
              [-5, -10],
              [0, -20],
              [5, -10],
              [0, -4],
            ],
            '#b9f4dc',
            '#effff7'
          );
          this.metal(c, -13, -9, 5, 14, 2, '#b8d5d2', '#3d6c67');
          this.metal(c, 8, -9, 5, 14, 2, '#b8d5d2', '#3d6c67');
          this.glow(c, 0, -9, 4, '#8affd8');
          break;
        case 'flyer':
        case 'flyerelite':
          this.plate(
            c,
            [
              [-17, -4],
              [-11, -12],
              [-4, -8],
              [-7, 2],
            ],
            '#8994bb'
          );
          this.plate(
            c,
            [
              [17, -4],
              [11, -12],
              [4, -8],
              [7, 2],
            ],
            '#8994bb'
          );
          c.save();
          c.rotate(phase * 8);
          for (let side = -1; side <= 1; side += 2) {
            c.strokeStyle = '#e5eaff';
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(side * 8, -7);
            c.lineTo(side * 16, -13);
            c.stroke();
          }
          c.restore();
          body(
            [
              [-10, -5],
              [-7, -11],
              [6, -11],
              [11, -3],
              [6, 5],
              [-7, 5],
            ],
            '#687caa'
          );
          this.plate(
            c,
            [
              [-5, -7],
              [1, -14],
              [6, -7],
              [4, 2],
              [-4, 2],
            ],
            '#c9d9ee'
          );
          eye(4, -6);
          break;
        case 'splitter':
        case 'splitterelite':
          limb(-7, 3, -12, 9, -14, 12, 3, '#d68ab1');
          limb(7, 3, 12, 9, 14, 12, 3, '#d68ab1');
          body(
            [
              [-11, -4],
              [-8, -13],
              [-1, -16],
              [9, -10],
              [11, 3],
              [3, 9],
              [-9, 6],
            ],
            '#bb719b'
          );
          this.plate(
            c,
            [
              [-1, -12],
              [0, -21],
              [4, -14],
              [9, -16],
              [6, -9],
            ],
            '#f4b8d5'
          );
          this.plate(
            c,
            [
              [-2, -2],
              [2, -8],
              [5, -1],
              [1, 5],
            ],
            '#f5d5e5'
          );
          break;
        case 'invisible':
        case 'wraith':
          c.globalAlpha = 0.78;
          body(
            [
              [-10, 3],
              [-9, -7],
              [-4, -15],
              [0, -21],
              [8, -14],
              [10, -4],
              [5, 5],
              [-7, 8],
            ],
            '#8d9ac8',
            '#dce8ff'
          );
          this.plate(
            c,
            [
              [-7, -9],
              [0, -19],
              [8, -10],
              [4, -3],
              [-6, -3],
            ],
            'rgba(215,232,255,.6)',
            '#fff'
          );
          eye(2, -11);
          c.globalAlpha = 0.9;
          c.strokeStyle = '#d8edff';
          c.lineWidth = 1.5;
          c.setLineDash([2, 3]);
          c.beginPath();
          c.ellipse(0, -4, 15, 20, 0, 0, Math.PI * 2);
          c.stroke();
          c.setLineDash([]);
          break;
        case 'teleporter':
          body(
            [
              [-9, 6],
              [-12, -6],
              [-6, -16],
              [4, -18],
              [12, -7],
              [8, 7],
              [0, 11],
            ],
            '#8763bd'
          );
          this.plate(
            c,
            [
              [-7, -8],
              [0, -19],
              [7, -8],
              [5, 3],
              [-5, 3],
            ],
            '#d6b2ff',
            '#f4eaff'
          );
          c.strokeStyle = '#d4aaff';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(0, -5, 17, 21, phase * 0.5, 0, Math.PI * 2);
          c.stroke();
          this.glow(c, 0, -6, 3, color);
          break;
        case 'burrower':
          body(
            [
              [-14, 5],
              [-15, -2],
              [-8, -11],
              [2, -15],
              [13, -9],
              [16, 0],
              [8, 9],
              [-7, 10],
            ],
            '#9d8062'
          );
          this.plate(
            c,
            [
              [-10, -4],
              [-3, -16],
              [4, -18],
              [10, -9],
              [3, -3],
            ],
            '#c9aa81'
          );
          for (let i = 0; i < 3; i++)
            this.plate(
              c,
              [
                [-14 + i * 5, 6],
                [-11 + i * 5, 11],
                [-8 + i * 5, 6],
              ],
              '#d8c19b'
            );
          eye(7, -7);
          break;
        case 'parasite':
          body(
            [
              [-12, 3],
              [-9, -8],
              [-2, -15],
              [9, -10],
              [13, 0],
              [4, 10],
              [-8, 8],
            ],
            '#689b65'
          );
          for (let i = 0; i < 4; i++) {
            const a = phase * 0.7 + (i * Math.PI) / 2;
            limb(
              Math.cos(a) * 7,
              Math.sin(a) * 7,
              Math.cos(a) * 15,
              Math.sin(a) * 15 - 3,
              Math.cos(a) * 18,
              Math.sin(a) * 18,
              2,
              '#b5e28d'
            );
          }
          this.glow(c, 0, -4, 5, '#b8ff8a');
          break;
        case 'mimic':
          body(
            [
              [-12, 3],
              [-13, -7],
              [-6, -15],
              [7, -16],
              [13, -7],
              [11, 6],
              [0, 12],
            ],
            '#b57d95'
          );
          this.plate(
            c,
            [
              [-8, -8],
              [0, -19],
              [8, -8],
              [5, 4],
              [-5, 4],
            ],
            '#e5b2c4'
          );
          this.plate(
            c,
            [
              [-11, -2],
              [-17, -10],
              [-13, 6],
            ],
            '#d79bb1'
          );
          this.plate(
            c,
            [
              [11, -2],
              [17, -10],
              [13, 6],
            ],
            '#d79bb1'
          );
          this.glow(c, 0, -5, 4, '#ffe2f1');
          break;
        case 'voidbeast':
          body(
            [
              [-14, 7],
              [-16, -3],
              [-9, -14],
              [0, -20],
              [10, -14],
              [16, -2],
              [10, 9],
              [-7, 11],
            ],
            '#55457f'
          );
          for (let i = 0; i < 4; i++) {
            const x = -12 + i * 8;
            this.plate(
              c,
              [
                [x - 3, -10],
                [x, -21 - (i % 2) * 5],
                [x + 4, -10],
              ],
              '#a58be0',
              '#ded2ff'
            );
          }
          this.glow(c, 0, -7, 5, '#d2aaff');
          break;
        case 'titan':
          limb(-10, 5, -14, 13, -18, 14, 5);
          limb(10, 5, 14, 13, 18, 14, 5);
          body(
            [
              [-17, -8],
              [-14, -18],
              [-6, -23],
              [10, -21],
              [18, -11],
              [16, 9],
              [8, 15],
              [-13, 12],
            ],
            '#a77e72'
          );
          this.plate(
            c,
            [
              [-13, -9],
              [-7, -19],
              [0, -13],
              [-2, 7],
              [-12, 6],
            ],
            '#d3a38e'
          );
          this.plate(
            c,
            [
              [4, -16],
              [15, -12],
              [17, 2],
              [8, 7],
              [3, -3],
            ],
            '#684c4c'
          );
          this.glow(c, 0, -8, 5, '#ffd0a7');
          break;
        case 'swarmqueen':
        case 'swarm_queen':
          body(
            [
              [-17, 5],
              [-15, -7],
              [-8, -16],
              [0, -20],
              [10, -14],
              [17, -3],
              [11, 10],
              [-10, 10],
            ],
            '#789a4b'
          );
          for (let side = -1; side <= 1; side += 2) {
            this.plate(
              c,
              [
                [side * 6, -12],
                [side * 17, -24],
                [side * 20, -8],
                [side * 12, -2],
              ],
              '#c3df76'
            );
          }
          for (let i = 0; i < 3; i++) this.glow(c, -7 + i * 7, -5, 2.3, '#eaff9c');
          break;
        case 'juggernaut':
        case 'mechguard':
          this.metal(c, -17, -8, 34, 21, 4, '#d4e0e7', '#435568');
          this.metal(c, -20, 5, 40, 7, 2);
          for (let side = -1; side <= 1; side += 2) {
            for (let i = 0; i < 4; i++) this.bolt(c, side * 18, -3 + i * 4, 1.6);
            this.metal(c, side * 11 - 4, -17, 8, 13, 2);
          }
          this.plate(
            c,
            [
              [-9, -10],
              [-5, -20],
              [7, -20],
              [12, -9],
              [7, 2],
              [-8, 2],
            ],
            '#708da0'
          );
          this.glow(c, 0, -12, 4, color);
          break;
        case 'frostguard':
          body(
            [
              [-12, 7],
              [-14, -6],
              [-6, -17],
              [6, -17],
              [14, -5],
              [9, 9],
              [-8, 9],
            ],
            '#5f9bb5'
          );
          for (let i = 0; i < 5; i++) {
            const x = -12 + i * 6;
            this.plate(
              c,
              [
                [x - 3, -9],
                [x, -23 - (i % 2) * 5],
                [x + 3, -9],
              ],
              '#b9f2ff',
              '#e9ffff'
            );
          }
          this.glow(c, 0, -8, 4, color);
          break;
        case 'iron_colossus':
        case 'boss':
          this.metal(c, -22, -12, 44, 29, 5, '#aebfcb', '#27394b');
          this.metal(c, -27, 8, 54, 8, 3, '#607b8e', '#263c50');
          for (let side = -1; side <= 1; side += 2) {
            this.metal(c, side * 18, -17, 11, 17, 3);
            this.plate(
              c,
              [
                [side * 10, -15],
                [side * 22, -26],
                [side * 27, -12],
                [side * 18, -3],
              ],
              '#d3e1e8'
            );
          }
          this.plate(
            c,
            [
              [-13, -11],
              [-8, -23],
              [8, -23],
              [14, -10],
              [10, 8],
              [-10, 8],
            ],
            '#536f84'
          );
          this.glow(c, 0, -9, 7, '#ff6c85');
          this.metal(c, 3, -19, 16, 4, 2);
          break;
        case 'frost_titan':
          body(
            [
              [-22, 9],
              [-24, -5],
              [-12, -19],
              [0, -27],
              [14, -19],
              [23, -4],
              [17, 13],
              [-13, 14],
            ],
            '#679cb5'
          );
          for (let i = 0; i < 7; i++) {
            const x = -20 + i * 6.5;
            this.plate(
              c,
              [
                [x - 4, -12],
                [x, -32 - (i % 2) * 6],
                [x + 4, -12],
              ],
              '#c6f7ff',
              '#f2ffff'
            );
          }
          this.glow(c, 0, -8, 7, '#b8f5ff');
          break;
        case 'void_destroyer':
          body(
            [
              [-23, 9],
              [-19, -10],
              [-8, -22],
              [0, -14],
              [10, -25],
              [22, -8],
              [18, 11],
              [0, 18],
            ],
            '#55407c'
          );
          c.strokeStyle = '#d5aaff';
          c.lineWidth = 4;
          c.beginPath();
          c.ellipse(0, -5, 25, 14, phase * 0.2, 0, Math.PI * 2);
          c.stroke();
          this.glow(c, 0, -5, 8, '#080613');
          break;
        case 'inferno_dragon':
          body(
            [
              [-22, 5],
              [-17, -9],
              [-5, -17],
              [10, -13],
              [20, -2],
              [14, 11],
              [-10, 13],
            ],
            '#b84e3b'
          );
          this.plate(
            c,
            [
              [-7, -10],
              [-23, -26],
              [-18, -5],
              [-8, 3],
            ],
            '#f08a4f',
            '#ffd19a'
          );
          this.plate(
            c,
            [
              [8, -10],
              [24, -27],
              [20, -5],
              [10, 3],
            ],
            '#f08a4f',
            '#ffd19a'
          );
          this.plate(
            c,
            [
              [-7, -13],
              [0, -25],
              [8, -12],
              [0, -4],
            ],
            '#f5c16e'
          );
          this.glow(c, 0, -8, 6, '#ffdc80');
          break;
        case 'cyber_overlord':
          this.metal(c, -22, -13, 44, 28, 4, '#9ab9ca', '#1d334b');
          for (let i = 0; i < 3; i++) {
            this.metal(c, -17 + i * 12, -23, 10, 12, 2);
            this.glow(c, -12 + i * 12, -18, 2, '#79eaff');
          }
          this.plate(
            c,
            [
              [-12, -10],
              [0, -22],
              [12, -10],
              [9, 8],
              [-9, 8],
            ],
            '#526d92'
          );
          this.glow(c, 0, -8, 7, '#6eeaff');
          break;
        case 'ancient_guardian':
          body(
            [
              [-24, 9],
              [-21, -9],
              [-12, -22],
              [0, -27],
              [12, -22],
              [22, -8],
              [24, 9],
              [0, 18],
            ],
            '#9e8a61'
          );
          for (let side = -1; side <= 1; side += 2)
            this.plate(
              c,
              [
                [side * 8, -15],
                [side * 22, -26],
                [side * 25, -6],
                [side * 13, 3],
              ],
              '#d9c58e',
              '#fff0c6'
            );
          this.plate(
            c,
            [
              [-10, -12],
              [0, -27],
              [10, -12],
              [7, 7],
              [-7, 7],
            ],
            '#e8d7a8'
          );
          this.glow(c, 0, -8, 6, '#fff0a6');
          break;
        case 'storm_leviathan':
          body(
            [
              [-25, 1],
              [-19, -13],
              [-9, -17],
              [0, -12],
              [12, -18],
              [25, -5],
              [20, 9],
              [5, 14],
              [-13, 10],
            ],
            '#668bb5'
          );
          for (let i = 0; i < 5; i++) {
            const x = -19 + i * 9;
            this.plate(
              c,
              [
                [x, -10],
                [x + 4, -26 - (i % 2) * 6],
                [x + 8, -9],
              ],
              '#b9dfff',
              '#e9f6ff'
            );
          }
          this.beam(c, -18, -2, -25, -16, '#b9e6ff', 2);
          this.beam(c, 17, -2, 25, -17, '#b9e6ff', 2);
          this.glow(c, 0, -7, 6, '#d7edff');
          break;
        case 'devourer':
          body(
            [
              [-23, 8],
              [-24, -4],
              [-13, -18],
              [0, -21],
              [15, -15],
              [24, 0],
              [15, 15],
              [-14, 14],
            ],
            '#668f66'
          );
          this.plate(
            c,
            [
              [-13, -10],
              [0, -19],
              [14, -10],
              [10, 3],
              [-10, 3],
            ],
            '#a4c78d'
          );
          c.fillStyle = '#152b25';
          c.beginPath();
          c.ellipse(0, -1, 10, 7, 0, 0, Math.PI * 2);
          c.fill();
          for (let i = 0; i < 5; i++)
            this.plate(
              c,
              [
                [-8 + i * 4, -4],
                [-6 + i * 4, -10],
                [-4 + i * 4, -4],
              ],
              '#e3e6be'
            );
          break;
        case 'final_architect':
          this.plate(
            c,
            [
              [-27, 10],
              [-25, -12],
              [-13, -25],
              [0, -30],
              [14, -24],
              [27, -10],
              [23, 13],
              [0, 20],
            ],
            '#7c7a67',
            '#fff0b0',
            2
          );
          for (let i = 0; i < 3; i++) {
            this.metal(c, -18 + i * 13, -20, 10, 17, 2, '#d7d2a2', '#444c5a');
            this.glow(c, -13 + i * 13, -16, 2.5, '#fff1a2');
          }
          this.plate(
            c,
            [
              [-12, -9],
              [0, -24],
              [12, -9],
              [9, 10],
              [-9, 10],
            ],
            '#b7a878',
            '#fff1bf'
          );
          this.glow(c, 0, -6, 8, '#fff1a2');
          break;
      }
      /* Stealth is never invisible: outline and a minimum body alpha remain enforced. */
      if (d.stealth) {
        c.globalAlpha = 1;
        c.strokeStyle = '#eff5ff';
        c.lineWidth = 2;
        c.setLineDash([2, 2]);
        c.beginPath();
        c.ellipse(0, -4, 16, 21, 0, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        this.glow(c, 0, -7, 2.5, '#e8f4ff');
      }
      if (d.flying) {
        c.strokeStyle = '#d8eaff';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-7, -6);
        c.lineTo(-15, -14 - Math.sin(phase * 10) * 3);
        c.moveTo(7, -6);
        c.lineTo(15, -14 + Math.sin(phase * 10) * 3);
        c.stroke();
      }
      if (e.shield > 0) {
        c.strokeStyle = '#8ce9ff';
        c.lineWidth = 2;
        c.globalAlpha = 0.8;
        c.beginPath();
        c.ellipse(0, -4, 21 + Math.sin(phase * 4) * 1.5, 25, 0, 0, Math.PI * 2);
        c.stroke();
        c.globalAlpha = 1;
      }
      if (e.burn > 0) {
        this.glow(c, -11, -12, 2.5, '#ff975b');
        this.glow(c, 10, -15, 2.5, '#ffd16b');
      }
      if (e.poison > 0) this.glow(c, 0, 11, 2.5, '#a5ed70');
      if (e.slow > 0) {
        c.strokeStyle = '#9deaff';
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(0, -4, 20, 0, Math.PI * 2);
        c.stroke();
      }
      if (meta.settings.healthBars !== false && (e.hp < e.maxHp || boss)) {
        const w = boss ? Math.max(48, 46) : 34,
          y = boss ? -38 : -26,
          ratio = Math.max(0, e.hp / e.maxHp);
        c.fillStyle = 'rgba(4,12,23,.94)';
        c.fillRect(-w / 2, y, w, 5);
        c.fillStyle = boss ? '#ff627f' : ratio < 0.3 ? '#ff8b64' : '#6ee6a3';
        c.fillRect(-w / 2, y, w * ratio, 5);
        c.strokeStyle = 'rgba(244,252,255,.8)';
        c.lineWidth = 0.8;
        c.strokeRect(-w / 2, y, w, 5);
      }
      if (e.uid === game.selectedEnemyUid) {
        c.strokeStyle = '#fff3b3';
        c.lineWidth = 2;
        c.setLineDash([3, 3]);
        c.beginPath();
        c.ellipse(0, -4, 22, 27, 0, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
      }
      c.restore();
    },
  };
  VFX.drawTower = function (c, t) {
    M.tower(c, t);
  };
  VFX.drawEnemy = function (c, e) {
    M.enemy(c, e);
  };
  window.TOWER_MODEL_AUDIT = [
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
  window.ENEMY_MODEL_AUDIT = [
    'runner',
    'grunt',
    'brute',
    'swarm',
    'shield',
    'regen',
    'flyer',
    'splitter',
    'healer',
    'saboteur',
    'mini',
    'boss',
    'invisible',
    'teleporter',
    'burrower',
    'parasite',
    'mimic',
    'juggernaut',
    'wraith',
    'voidbeast',
    'titan',
    'swarmqueen',
    'healerelite',
    'shieldedelite',
    'flyerelite',
    'splitterelite',
    'frostguard',
    'mechguard',
    'iron_colossus',
    'swarm_queen',
    'frost_titan',
    'void_destroyer',
    'inferno_dragon',
    'cyber_overlord',
    'ancient_guardian',
    'storm_leviathan',
    'devourer',
    'final_architect',
  ];
})();
