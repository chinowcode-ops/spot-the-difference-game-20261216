// The three morning scenes of Nusantara, drawn procedurally on canvas —
// no images, no network. Each scene is a static backdrop plus a list of
// differences; every difference knows how to draw itself in its base form
// and in its changed form, so the two panels are the same picture except
// for exactly the differences. A difference's draw must paint only inside
// its own circle: the "missing" variants paint nothing at all, and the
// backdrop behind them is already there.
//
// Coordinates are panel-local: a panel is 600x520.

import { PANEL } from './config.js';

const W = PANEL.width;
const H = PANEL.height;

// ------------------------------------------------------------ small helpers

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function rect(ctx, x, y, w, h) {
  ctx.fillRect(x, y, w, h);
}

function sky(ctx, top, mid, low, horizonY) {
  const g = ctx.createLinearGradient(0, 0, 0, horizonY);
  g.addColorStop(0, top);
  g.addColorStop(0.6, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, horizonY);
}

function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ellipse(ctx, x, y, 46 * s, 15 * s);
  ellipse(ctx, x + 30 * s, y + 5 * s, 34 * s, 12 * s);
  ellipse(ctx, x - 32 * s, y + 6 * s, 30 * s, 11 * s);
}

function bird(ctx, x, y, s) {
  ctx.strokeStyle = '#2e2138';
  ctx.lineWidth = 2.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 8 * s, x + 11 * s, y);
  ctx.stroke();
}

function flower(ctx, x, y, petal) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.5);
  }
  ctx.fillStyle = '#ffd94d';
  circle(ctx, x, y, 3.5);
}

function grassTuft(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 5, y - 12);
  ctx.moveTo(x + 3, y);
  ctx.lineTo(x + 3, y - 14);
  ctx.moveTo(x + 6, y);
  ctx.lineTo(x + 11, y - 11);
  ctx.stroke();
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// ============================================================ level 1: pantai

function pantaiStatic(ctx) {
  sky(ctx, '#6fc3e8', '#bfe8d8', '#ffe9a8', 280);
  // Sun glow (the disc itself is a difference).
  const glow = ctx.createRadialGradient(90, 70, 6, 90, 70, 90);
  glow.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
  glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 220, 180);
  cloud(ctx, 320, 55, 0.9, 'rgba(253, 246, 227, 0.8)');
  cloud(ctx, 480, 110, 0.7, 'rgba(253, 246, 227, 0.65)');
  bird(ctx, 230, 80, 1);
  bird(ctx, 285, 115, 0.8);
  // Sea.
  ctx.fillStyle = '#2fa8a0';
  ctx.fillRect(0, 280, W, 120);
  ctx.fillStyle = '#7ccfc4';
  for (const [x, y, w] of [[40, 300, 90], [220, 322, 110], [420, 306, 90], [120, 352, 120], [330, 368, 100], [500, 352, 80]]) {
    ctx.fillRect(x, y, w, 4);
  }
  ctx.fillStyle = 'rgba(253, 246, 227, 0.5)';
  for (const [x, y, w] of [[90, 316, 60], [300, 338, 70], [480, 330, 60]]) {
    ctx.fillRect(x, y, w, 3);
  }
  // A fish jumping out of the sea (static).
  ctx.fillStyle = '#e07840';
  ellipse(ctx, 330, 292, 14, 7);
  poly(ctx, [[344, 292], [356, 284], [356, 300]]);
  ctx.fillStyle = '#2e2138';
  circle(ctx, 322, 290, 1.8);
  // Sand.
  ctx.fillStyle = '#f2d8a0';
  ctx.fillRect(0, 400, W, 120);
  ctx.fillStyle = '#e0bd78';
  ctx.fillRect(0, 400, W, 5);
  // Palm tree on the left (static).
  ctx.fillStyle = '#6e4525';
  ctx.beginPath();
  ctx.moveTo(64, 400);
  ctx.quadraticCurveTo(70, 320, 78, 252);
  ctx.lineTo(88, 254);
  ctx.quadraticCurveTo(80, 325, 76, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f7a4a';
  for (const [dx, dy, rx, ry, rot] of [[-34, -8, 34, 8, -0.5], [34, -8, 34, 8, 0.5], [-18, -22, 30, 7, -1.0], [18, -22, 30, 7, 1.0], [0, -28, 28, 7, 0]]) {
    ctx.save();
    ctx.translate(82, 250 + dy);
    ctx.rotate(rot);
    ellipse(ctx, dx, 0, rx, ry);
    ctx.restore();
  }
  ctx.fillStyle = '#6e4525';
  circle(ctx, 88, 258, 7);
  circle(ctx, 76, 262, 7);
  // Bucket and spade (static).
  ctx.fillStyle = '#e5534b';
  poly(ctx, [[288, 438], [312, 438], [308, 466], [292, 466]]);
  ctx.fillStyle = '#c94038';
  ctx.fillRect(286, 436, 28, 5);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(312, 440);
  ctx.lineTo(330, 420);
  ctx.stroke();
  ctx.fillStyle = '#f2a541';
  poly(ctx, [[330, 420], [340, 428], [334, 434], [326, 426]]);
  // Shells and footprints (static).
  ctx.fillStyle = '#fdf6e3';
  ellipse(ctx, 90, 486, 10, 7);
  ellipse(ctx, 480, 484, 10, 7);
  ctx.fillStyle = '#e8b64a';
  ellipse(ctx, 480, 482, 6, 4);
  ctx.fillStyle = '#d9b078';
  for (const [x, y] of [[360, 470], [372, 478], [384, 470], [396, 478]]) {
    ellipse(ctx, x, y, 5, 3);
  }
  for (const [x, y] of [[30, 505], [570, 498]]) grassTuft(ctx, x, y, '#3f7a4a');
}

const PANTAI_DIFFS = [
  {
    id: 'matahari', name: 'Matahari tertutup awan', x: 90, y: 70, r: 34,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = '#ffe9a8';
        circle(ctx, 90, 70, 28);
        ctx.fillStyle = '#ffcf5e';
        circle(ctx, 90, 70, 22);
      } else {
        ctx.fillStyle = '#ffe9a8';
        circle(ctx, 90, 70, 28);
        ctx.fillStyle = '#ffcf5e';
        circle(ctx, 90, 70, 22);
        ctx.fillStyle = 'rgba(253, 246, 227, 0.95)';
        ellipse(ctx, 90, 88, 28, 12);
        ellipse(ctx, 72, 92, 14, 9);
        ellipse(ctx, 108, 92, 14, 9);
      }
    },
  },
  {
    id: 'payung', name: 'Warna payung pantai', x: 210, y: 320, r: 42,
    draw(ctx, alt) {
      // Canopy: striped semicircle, red or blue.
      ctx.save();
      ctx.beginPath();
      ctx.arc(210, 322, 40, Math.PI, 0);
      ctx.closePath();
      ctx.clip();
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = i % 2 === 0 ? (alt ? '#3f7a9e' : '#e5534b') : '#fdf6e3';
        ctx.fillRect(170 + i * 16, 280, 16, 44);
      }
      ctx.restore();
      ctx.strokeStyle = '#2e2138';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(210, 322, 40, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(210, 322);
      ctx.lineTo(210, 404);
      ctx.stroke();
      ctx.fillStyle = '#ffd94d';
      circle(ctx, 210, 280, 5);
    },
  },
  {
    id: 'perahu', name: 'Warna layar perahu', x: 430, y: 310, r: 48,
    draw(ctx, alt) {
      ctx.fillStyle = '#8a5a34';
      poly(ctx, [[395, 322], [465, 322], [452, 342], [408, 342]]);
      ctx.fillStyle = '#6e4525';
      ctx.fillRect(398, 320, 64, 4);
      ctx.strokeStyle = '#4a2c14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(430, 322);
      ctx.lineTo(430, 272);
      ctx.stroke();
      ctx.fillStyle = alt ? '#e5534b' : '#fdf6e3';
      poly(ctx, [[430, 276], [466, 316], [430, 316]]);
      ctx.strokeStyle = '#4a2c14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(430, 276);
      ctx.lineTo(466, 316);
      ctx.lineTo(430, 316);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#ffd94d';
      poly(ctx, [[430, 272], [446, 277], [430, 282]]);
    },
  },
  {
    id: 'kepiting', name: 'Kepiting hilang', x: 520, y: 455, r: 26,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = '#e07840';
        ellipse(ctx, 520, 456, 16, 10);
        circle(ctx, 502, 448, 6);
        circle(ctx, 538, 448, 6);
        circle(ctx, 514, 444, 4);
        circle(ctx, 526, 444, 4);
        ctx.fillStyle = '#2e2138';
        circle(ctx, 514, 443, 1.5);
        circle(ctx, 526, 443, 1.5);
        ctx.strokeStyle = '#e07840';
        ctx.lineWidth = 2.5;
        for (const side of [-1, 1]) {
          for (let i = 0; i < 3; i += 1) {
            ctx.beginPath();
            ctx.moveTo(520 + side * 12, 458 + i * 2);
            ctx.lineTo(520 + side * 22, 452 + i * 4);
            ctx.stroke();
          }
        }
      }
    },
  },
  {
    id: 'bintanglaut', name: 'Bintang laut hilang', x: 150, y: 470, r: 24,
    draw(ctx, alt) {
      if (!alt) {
        star(ctx, 150, 470, 18, '#f28c28');
        ctx.fillStyle = '#d96f1a';
        circle(ctx, 150, 470, 3);
        circle(ctx, 142, 462, 1.8);
        circle(ctx, 158, 462, 1.8);
      }
    },
  },
];

// ============================================================ level 2: kebun

function kebunStatic(ctx) {
  sky(ctx, '#8ed0e8', '#dff3e0', '#f2e6b0', 240);
  // Morning sun (static).
  ctx.fillStyle = '#ffe9a8';
  circle(ctx, 90, 70, 22);
  ctx.strokeStyle = '#ffcf5e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(90 + Math.cos(a) * 28, 70 + Math.sin(a) * 28);
    ctx.lineTo(90 + Math.cos(a) * 36, 70 + Math.sin(a) * 36);
    ctx.stroke();
  }
  cloud(ctx, 380, 55, 0.8, 'rgba(253, 246, 227, 0.8)');
  cloud(ctx, 180, 90, 0.7, 'rgba(253, 246, 227, 0.65)');
  // Rolling tea hills.
  ctx.fillStyle = '#7fae62';
  ctx.beginPath();
  ctx.moveTo(0, 240);
  ctx.quadraticCurveTo(180, 200, 360, 238);
  ctx.quadraticCurveTo(500, 210, 600, 240);
  ctx.lineTo(600, 320);
  ctx.lineTo(0, 320);
  ctx.fill();
  ctx.fillStyle = '#5d8f4c';
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.quadraticCurveTo(200, 285, 400, 318);
  ctx.quadraticCurveTo(520, 300, 600, 322);
  ctx.lineTo(600, 420);
  ctx.lineTo(0, 420);
  ctx.fill();
  ctx.fillStyle = '#4a7a3e';
  ctx.fillRect(0, 420, W, 100);
  // Morning mist over the far hill.
  ctx.fillStyle = 'rgba(253, 246, 227, 0.35)';
  ctx.fillRect(0, 232, W, 24);
  // Tea bush rows.
  const rows = [
    { y: 300, c: '#4a7a3e', rx: 18, ry: 8 },
    { y: 360, c: '#3f6b35', rx: 20, ry: 9 },
    { y: 445, c: '#356b40', rx: 22, ry: 10 },
  ];
  for (const row of rows) {
    ctx.fillStyle = row.c;
    for (let x = 20; x < 590; x += 42) {
      ellipse(ctx, x, row.y, row.rx, row.ry);
    }
    ctx.fillStyle = 'rgba(253, 246, 227, 0.35)';
    for (let x = 20; x < 590; x += 42) {
      ellipse(ctx, x - 6, row.y - 5, 5, 3);
    }
  }
  // Tea factory on the right (static walls; smoke is a difference).
  ctx.fillStyle = '#c98d5e';
  ctx.fillRect(460, 205, 100, 75);
  ctx.fillStyle = '#8a4a3a';
  poly(ctx, [[455, 205], [565, 205], [545, 180], [475, 180]]);
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(500, 245, 24, 35);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(475, 220, 20, 18);
  ctx.fillRect(528, 220, 20, 18);
  ctx.fillStyle = '#7a5a4a';
  ctx.fillRect(498, 150, 18, 55);
  ctx.fillStyle = '#5d4038';
  ctx.fillRect(496, 148, 22, 6);
  // First picker (static body and head; the hat is a difference).
  ctx.fillStyle = '#3f7a9e';
  poly(ctx, [[132, 345], [168, 345], [162, 308], [138, 308]]);
  ctx.fillStyle = '#e8c39a';
  circle(ctx, 150, 294, 13);
  ctx.fillStyle = '#2e2138';
  circle(ctx, 145, 292, 2);
  circle(ctx, 155, 292, 2);
  // Sign post (static); the board is a difference.
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(326, 180, 8, 52);
  // Second picker (static).
  ctx.fillStyle = '#9e6a3f';
  poly(ctx, [[432, 415], [468, 415], [462, 378], [438, 378]]);
  ctx.fillStyle = '#d9a878';
  circle(ctx, 450, 364, 13);
  ctx.fillStyle = '#6e4525';
  ctx.beginPath();
  ctx.arc(450, 356, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(432, 354, 36, 5);
  // Grass tufts at the edges.
  for (const [x, y] of [[20, 505], [580, 500], [540, 512]]) grassTuft(ctx, x, y, '#2f5f39');
}

const KEBUN_DIFFS = [
  {
    id: 'cerobong', name: 'Asap cerobong hilang', x: 505, y: 95, r: 30,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = 'rgba(253, 246, 227, 0.9)';
        circle(ctx, 492, 102, 10);
        circle(ctx, 508, 88, 12);
        circle(ctx, 522, 100, 9);
        circle(ctx, 500, 72, 8);
      }
    },
  },
  {
    id: 'kupu', name: 'Kupu-kupu hilang', x: 180, y: 200, r: 24,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = '#f28c28';
        ctx.save();
        ctx.translate(180, 200);
        ctx.rotate(-0.4);
        ellipse(ctx, -9, -4, 9, 13);
        ctx.rotate(0.8);
        ellipse(ctx, 9, -4, 9, 13);
        ctx.restore();
        ctx.fillStyle = '#2e2138';
        ctx.fillRect(178, 190, 4, 20);
        ctx.strokeStyle = '#2e2138';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(180, 190);
        ctx.quadraticCurveTo(174, 182, 170, 180);
        ctx.moveTo(180, 190);
        ctx.quadraticCurveTo(186, 182, 190, 180);
        ctx.stroke();
      }
    },
  },
  {
    id: 'topi', name: 'Warna topi pemetik', x: 150, y: 285, r: 26,
    draw(ctx, alt) {
      ctx.fillStyle = alt ? '#e5534b' : '#e8b64a';
      ctx.beginPath();
      ctx.arc(150, 282, 17, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(130, 280, 40, 6);
    },
  },
  {
    id: 'papan', name: 'Tulisan papan', x: 330, y: 160, r: 42,
    draw(ctx, alt) {
      ctx.fillStyle = '#fdf6e3';
      ctx.fillRect(296, 140, 68, 42);
      ctx.strokeStyle = '#6e4525';
      ctx.lineWidth = 3;
      ctx.strokeRect(296, 140, 68, 42);
      ctx.fillStyle = '#2e2138';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(alt ? 'KOPI' : 'TEH', 330, 162);
    },
  },
  {
    id: 'pohon', name: 'Pohon teh hilang', x: 70, y: 296, r: 40,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = '#5d3d22';
        ctx.fillRect(66, 300, 8, 30);
        ctx.fillStyle = '#3f7a4a';
        circle(ctx, 70, 280, 24);
        circle(ctx, 50, 292, 16);
        circle(ctx, 90, 292, 16);
        circle(ctx, 80, 272, 14);
      }
    },
  },
  {
    id: 'keranjang', name: 'Isi keranjang', x: 260, y: 380, r: 28,
    draw(ctx, alt) {
      ctx.fillStyle = '#8a6a3f';
      ellipse(ctx, 260, 390, 26, 12);
      ctx.fillStyle = '#6e5230';
      ellipse(ctx, 260, 386, 24, 7);
      if (!alt) {
        ctx.fillStyle = '#e07840';
        circle(ctx, 248, 378, 8);
        circle(ctx, 262, 372, 8);
        circle(ctx, 272, 380, 8);
        ctx.fillStyle = '#3f7a4a';
        ellipse(ctx, 262, 364, 7, 3);
      }
    },
  },
  {
    id: 'bunga', name: 'Warna bunga teh', x: 360, y: 440, r: 26,
    draw(ctx, alt) {
      flower(ctx, 344, 438, alt ? '#f2a0c0' : '#fdf6e3');
      flower(ctx, 366, 448, alt ? '#f2a0c0' : '#fdf6e3');
      flower(ctx, 378, 432, alt ? '#f2a0c0' : '#fdf6e3');
    },
  },
];

// ============================================================ level 3: gadang

function gadangStatic(ctx) {
  sky(ctx, '#a8d8e8', '#ffe9b0', '#f2d8a0', 300);
  // Morning sun (static).
  ctx.fillStyle = '#ffe9a8';
  circle(ctx, 90, 70, 20);
  ctx.strokeStyle = '#ffcf5e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(90 + Math.cos(a) * 26, 70 + Math.sin(a) * 26);
    ctx.lineTo(90 + Math.cos(a) * 33, 70 + Math.sin(a) * 33);
    ctx.stroke();
  }
  cloud(ctx, 250, 60, 0.8, 'rgba(253, 246, 227, 0.8)');
  cloud(ctx, 450, 90, 0.7, 'rgba(253, 246, 227, 0.65)');
  // Grass ground.
  ctx.fillStyle = '#6fa05a';
  ctx.fillRect(0, 300, W, 220);
  ctx.fillStyle = '#5d8f4c';
  ctx.fillRect(0, 300, W, 8);
  // Path to the house.
  ctx.fillStyle = '#c9a06b';
  poly(ctx, [[280, 520], [320, 520], [310, 400], [290, 400]]);
  // Banana tree on the left (leaves and trunk static; the bunch is a diff).
  ctx.fillStyle = '#5d8f4c';
  ctx.fillRect(64, 240, 10, 70);
  for (const [cx, cy, rot] of [[40, 205, -0.7], [100, 205, 0.7], [30, 225, -1.1], [110, 225, 1.1]]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ellipse(ctx, 0, 0, 34, 9);
    ctx.restore();
  }
  // Rumah Gadang: walls, windows, door. The roof and its middle horn are diffs.
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(180, 260, 240, 140);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(180, 260, 240, 10);
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 330);
  ctx.lineTo(420, 330);
  ctx.moveTo(180, 365);
  ctx.lineTo(420, 365);
  ctx.stroke();
  // Right window (static, dark).
  ctx.fillStyle = '#1d1430';
  ctx.fillRect(343, 281, 24, 28);
  ctx.strokeStyle = '#e8b64a';
  ctx.lineWidth = 2;
  ctx.strokeRect(343, 281, 24, 28);
  ctx.beginPath();
  ctx.moveTo(355, 281);
  ctx.lineTo(355, 309);
  ctx.stroke();
  // Door (static).
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(284, 310, 32, 80);
  ctx.fillStyle = '#e8b64a';
  circle(ctx, 310, 352, 3.5);
  ctx.strokeStyle = '#2e1c10';
  ctx.lineWidth = 2;
  ctx.strokeRect(284, 310, 32, 80);
  // Lower roof tier (static).
  ctx.fillStyle = '#a03d2d';
  poly(ctx, [[170, 262], [430, 262], [400, 190], [200, 190]]);
  ctx.fillStyle = '#7e2f22';
  poly(ctx, [[210, 192], [390, 192], [360, 150], [240, 150]]);
  ctx.fillStyle = '#e8b64a';
  ctx.fillRect(238, 148, 124, 4);
  // Side horns (static); the middle horn is a difference.
  ctx.fillStyle = '#a03d2d';
  poly(ctx, [[210, 150], [235, 108], [250, 150]]);
  poly(ctx, [[350, 150], [365, 108], [390, 150]]);
  ctx.fillStyle = '#e8b64a';
  circle(ctx, 235, 106, 4);
  circle(ctx, 365, 106, 4);
  // Rangkiang (rice barn): stilts and body static; roof is a difference.
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(476, 342, 8, 48);
  ctx.fillRect(540, 342, 8, 48);
  ctx.fillRect(506, 342, 8, 48);
  ctx.fillStyle = '#9c6f42';
  ctx.fillRect(468, 300, 96, 42);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(468, 300, 96, 8);
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(492, 300);
  ctx.lineTo(492, 342);
  ctx.moveTo(516, 300);
  ctx.lineTo(516, 342);
  ctx.moveTo(540, 300);
  ctx.lineTo(540, 342);
  ctx.stroke();
  // Flag pole (static); the flag is a difference.
  ctx.fillStyle = '#c9a06b';
  ctx.fillRect(543, 120, 4, 130);
  ctx.fillStyle = '#e8b64a';
  circle(ctx, 545, 118, 4);
  // Grass tufts and flowers (static).
  for (const [x, y] of [[30, 505], [580, 500], [450, 505]]) grassTuft(ctx, x, y, '#3f7a4a');
  flower(ctx, 60, 482, '#e5534b');
  flower(ctx, 540, 482, '#e5534b');
}

const GADANG_DIFFS = [
  {
    id: 'gonjong', name: 'Gonjong tengah hilang', x: 300, y: 130, r: 40,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = '#a03d2d';
        poly(ctx, [[285, 150], [300, 104], [315, 150]]);
        ctx.fillStyle = '#e8b64a';
        circle(ctx, 300, 102, 4);
      }
    },
  },
  {
    id: 'bendera', name: 'Warna bendera', x: 545, y: 140, r: 36,
    draw(ctx, alt) {
      ctx.fillStyle = alt ? '#fdf6e3' : '#e5534b';
      poly(ctx, [[547, 122], [578, 132], [547, 144]]);
    },
  },
  {
    id: 'pisang', name: 'Tandan pisang hilang', x: 70, y: 235, r: 26,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = '#ffd94d';
        for (let i = 0; i < 4; i += 1) {
          ctx.save();
          ctx.translate(70, 232);
          ctx.rotate((i - 1.5) * 0.35);
          ellipse(ctx, 0, 12, 4, 11);
          ctx.restore();
        }
        ctx.fillStyle = '#3f7a4a';
        ctx.fillRect(66, 218, 8, 8);
      }
    },
  },
  {
    id: 'jendela', name: 'Jendela menyala', x: 240, y: 300, r: 26,
    draw(ctx, alt) {
      if (!alt) {
        const glow = ctx.createRadialGradient(240, 300, 4, 240, 300, 40);
        glow.addColorStop(0, 'rgba(255, 217, 77, 0.55)');
        glow.addColorStop(1, 'rgba(255, 217, 77, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(196, 258, 88, 88);
      }
      ctx.fillStyle = alt ? '#1d1430' : '#ffd94d';
      ctx.fillRect(226, 286, 28, 30);
      ctx.strokeStyle = '#e8b64a';
      ctx.lineWidth = 2;
      ctx.strokeRect(226, 286, 28, 30);
      ctx.beginPath();
      ctx.moveTo(240, 286);
      ctx.lineTo(240, 316);
      ctx.stroke();
    },
  },
  {
    id: 'songket', name: 'Warna kain songket', x: 398, y: 335, r: 30,
    draw(ctx, alt) {
      ctx.fillStyle = alt ? '#3f7a9e' : '#e5534b';
      ctx.fillRect(381, 318, 34, 36);
      ctx.fillStyle = '#e8b64a';
      ctx.fillRect(381, 326, 34, 3);
      ctx.fillRect(381, 342, 34, 3);
      ctx.strokeStyle = '#6e4525';
      ctx.lineWidth = 2;
      ctx.strokeRect(381, 318, 34, 36);
      ctx.beginPath();
      ctx.moveTo(377, 316);
      ctx.lineTo(419, 316);
      ctx.stroke();
    },
  },
  {
    id: 'rangkiang', name: 'Warna atap rangkiang', x: 510, y: 285, r: 55,
    draw(ctx, alt) {
      ctx.fillStyle = alt ? '#3d7a4a' : '#a03d2d';
      poly(ctx, [[462, 302], [560, 302], [536, 258], [488, 258]]);
      ctx.fillStyle = alt ? '#2f5f39' : '#7e2f22';
      poly(ctx, [[488, 258], [536, 258], [524, 246], [500, 246]]);
      ctx.fillStyle = '#e8b64a';
      circle(ctx, 512, 244, 4);
    },
  },
  {
    id: 'tangga', name: 'Jumlah anak tangga', x: 300, y: 415, r: 38,
    draw(ctx, alt) {
      ctx.fillStyle = '#6e5a42';
      if (!alt) {
        ctx.fillRect(278, 400, 44, 9);
        ctx.fillRect(272, 409, 56, 9);
        ctx.fillRect(266, 418, 68, 9);
      } else {
        ctx.fillRect(278, 409, 44, 9);
        ctx.fillRect(272, 418, 56, 9);
      }
    },
  },
  {
    id: 'kerbau', name: 'Kerbau hilang', x: 120, y: 430, r: 48,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = '#4a4a55';
        ellipse(ctx, 118, 438, 28, 15);
        circle(ctx, 146, 428, 11);
        ctx.strokeStyle = '#4a4a55';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(146, 420);
        ctx.quadraticCurveTo(158, 410, 164, 416);
        ctx.moveTo(146, 420);
        ctx.quadraticCurveTo(136, 410, 132, 416);
        ctx.stroke();
        ctx.fillStyle = '#4a4a55';
        circle(ctx, 150, 426, 2);
        ctx.strokeStyle = '#4a4a55';
        ctx.lineWidth = 3;
        for (const lx of [100, 112, 126, 138]) {
          ctx.beginPath();
          ctx.moveTo(lx, 448);
          ctx.lineTo(lx, 462);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(92, 436);
        ctx.quadraticCurveTo(82, 446, 86, 456);
        ctx.stroke();
      }
    },
  },
  {
    id: 'ayam', name: 'Ayam hilang', x: 200, y: 460, r: 26,
    draw(ctx, alt) {
      if (!alt) {
        ctx.fillStyle = '#fdf6e3';
        ellipse(ctx, 200, 464, 13, 9);
        circle(ctx, 211, 452, 6);
        ctx.fillStyle = '#e5534b';
        poly(ctx, [[209, 447], [212, 441], [214, 447]]);
        ctx.fillStyle = '#e8b64a';
        poly(ctx, [[216, 452], [223, 454], [216, 456]]);
        ctx.strokeStyle = '#e8b64a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(196, 472);
        ctx.lineTo(196, 479);
        ctx.moveTo(204, 472);
        ctx.lineTo(204, 479);
        ctx.stroke();
      }
    },
  },
];

// ------------------------------------------------------------- scene table

const SCENES = [
  { key: 'pantai', drawStatic: pantaiStatic, diffs: PANTAI_DIFFS },
  { key: 'kebun', drawStatic: kebunStatic, diffs: KEBUN_DIFFS },
  { key: 'gadang', drawStatic: gadangStatic, diffs: GADANG_DIFFS },
];

/** The scene for a level index (0, 1 or 2). */
export function sceneFor(levelIndex) {
  return SCENES[levelIndex] ?? SCENES[0];
}
