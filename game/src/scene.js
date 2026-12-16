// Cari Bedanya — Pagi Nusantara: the three morning scenes.
// Each scene is drawn twice per frame (left picture, right picture) from
// the same code: a shared backdrop that never changes, plus one drawing
// per difference in two versions — the plain version and the changed
// version. The world picks, per difference, which picture shows the
// changed version; the renderer asks the scene for the right one.
//
// A difference is drawn around its own centre: the backdrop and the
// renderer translate the context first, so every base/alt function below
// works in a small local frame where (0,0) is the difference itself.
// Nothing a difference draws should spill far past its hit radius r.
import { LEVELS } from './config.js';

// ---- tiny drawing helpers, all in the caller's translated frame ----

function disc(g, x, y, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function blob(g, x, y, rx, ry, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

function rect(g, x, y, w, h, fill) {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
}

function line(g, x1, y1, x2, y2, stroke, width) {
  g.strokeStyle = stroke;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

function poly(g, points, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) g.lineTo(points[i][0], points[i][1]);
  g.closePath();
  g.fill();
}

/** A five-pointed star centred on (0,0). */
function star(g, outer, fill) {
  const inner = outer * 0.45;
  g.fillStyle = fill;
  g.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  g.fill();
}

/** A soft cloud: a row of overlapping puffs. */
function cloud(g, x, y, scale, fill) {
  disc(g, x - 26 * scale, y + 4 * scale, 15 * scale, fill);
  disc(g, x, y - 6 * scale, 19 * scale, fill);
  disc(g, x + 26 * scale, y + 4 * scale, 15 * scale, fill);
  blob(g, x, y + 8 * scale, 34 * scale, 11 * scale, fill);
}

/** Two small birds: a pair of short curved strokes. */
function birds(g, x, y) {
  g.strokeStyle = '#3a5a6b';
  g.lineWidth = 2.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 12, y);
  g.quadraticCurveTo(x - 6, y - 7, x, y);
  g.quadraticCurveTo(x + 6, y - 7, x + 12, y);
  g.stroke();
}

// A difference that is only ever there or not there: the changed side
// draws nothing at all.
function absent() {}

// ================================================================ Ronde 1

function beachBackdrop(g) {
  const sky = g.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, '#7cc6e8');
  sky.addColorStop(1, '#fdeec2');
  g.fillStyle = sky;
  g.fillRect(0, 0, 600, 200);
  rect(g, 0, 200, 600, 130, '#1b9a8a');
  rect(g, 0, 330, 600, 170, '#f3d9a0');
  // Wave dashes on the sea.
  g.strokeStyle = 'rgba(255,255,255,0.45)';
  g.lineWidth = 3;
  g.lineCap = 'round';
  const dashes = [[60, 235, 130], [230, 265, 300], [400, 240, 470], [120, 300, 210], [330, 305, 430], [480, 285, 560]];
  for (const [x1, y, x2] of dashes) {
    g.beginPath();
    g.moveTo(x1, y);
    g.lineTo(x2, y);
    g.stroke();
  }
  cloud(g, 300, 55, 1, 'rgba(255,255,255,0.95)');
  cloud(g, 450, 95, 0.7, 'rgba(255,255,255,0.9)');
  birds(g, 215, 115);
  birds(g, 262, 142);
  // Palm tree, left side: a leaning trunk and a crown of fronds.
  g.strokeStyle = '#7a4a26';
  g.lineWidth = 11;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(72, 335);
  g.quadraticCurveTo(64, 260, 70, 185);
  g.stroke();
  g.strokeStyle = '#2e7d4f';
  g.lineWidth = 7;
  for (const [dx, dy] of [[-38, -14], [-24, -30], [0, -36], [26, -28], [42, -10]]) {
    g.beginPath();
    g.moveTo(70, 188);
    g.quadraticCurveTo(70 + dx * 0.6, 188 + dy * 0.5, 70 + dx, 188 + dy);
    g.stroke();
  }
  // A fish jumping out of the sea, right side.
  blob(g, 420, 268, 17, 8, '#f08c1e');
  poly(g, [[436, 268], [452, 258], [452, 278]], '#f08c1e');
  disc(g, 414, 265, 2, '#3a2a1a');
  g.strokeStyle = 'rgba(255,255,255,0.7)';
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(408, 282, 12, Math.PI * 1.15, Math.PI * 1.85);
  g.stroke();
  // Bucket and spade on the sand.
  poly(g, [[228, 392], [254, 392], [249, 424], [233, 424]], '#d94f3d');
  g.strokeStyle = '#8a5a2b';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(241, 392, 10, Math.PI, 0);
  g.stroke();
  line(g, 258, 396, 272, 376, '#c8a06a', 4);
  poly(g, [[272, 376], [282, 368], [278, 382]], '#f2c230');
  // Shells, pebbles and grass tufts scattered on the sand.
  blob(g, 60, 462, 9, 6, '#ffffff');
  blob(g, 522, 452, 8, 5, '#ffffff');
  blob(g, 182, 472, 7, 5, '#e8c8a0');
  for (const x of [28, 562]) {
    line(g, x, 482, x - 5, 468, '#5a8a4a', 2.5);
    line(g, x + 4, 482, x + 4, 468, '#5a8a4a', 2.5);
    line(g, x + 8, 482, x + 13, 469, '#5a8a4a', 2.5);
  }
}

function boat(g, sail) {
  poly(g, [[-35, 10], [35, 10], [26, 26], [-26, 26]], '#8a5a2b');
  line(g, 0, -38, 0, 10, '#6b4a2f', 3);
  poly(g, [[2, -38], [2, 8], [30, 8]], sail);
  disc(g, 0, -40, 2.5, '#f2c230');
}

function umbrella(g, cloth) {
  line(g, 0, -4, 0, 42, '#5a4632', 3);
  g.fillStyle = cloth;
  g.beginPath();
  g.arc(0, -4, 38, Math.PI, 0);
  g.closePath();
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(0, -4, 38, Math.PI * 1.25, Math.PI * 1.5);
  g.closePath();
  g.fill();
  g.beginPath();
  g.arc(0, -4, 38, Math.PI * 1.75, Math.PI * 2);
  g.closePath();
  g.fill();
  disc(g, 0, -6, 4, '#f2c230');
}

function crab(g) {
  blob(g, 0, 0, 20, 13, '#e86a2c');
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 3; leg += 1) {
      line(g, side * 14, -2 + leg * 5, side * 28, -6 + leg * 8, '#c85a20', 3);
    }
    disc(g, side * 24, -8, 6, '#e86a2c');
    line(g, side * 24, -8, side * 20, -2, '#c85a20', 3);
  }
  disc(g, -7, -10, 2.5, '#3a2a1a');
  disc(g, 7, -10, 2.5, '#3a2a1a');
}

const beachDiffs = [
  {
    id: 'matahari',
    name: 'matahari',
    x: 90,
    y: 70,
    r: 42,
    base(g) {
      disc(g, 0, 0, 34, 'rgba(255,217,74,0.35)');
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        line(g, Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * 38, Math.sin(a) * 38, '#f2b234', 4);
      }
      disc(g, 0, 0, 25, '#ffd94a');
    },
    alt(g) {
      cloud(g, 0, 2, 1.15, '#ffffff');
      blob(g, 0, 14, 30, 8, '#e8eef2');
    },
  },
  {
    id: 'perahu',
    name: 'layar perahu',
    x: 180,
    y: 260,
    r: 48,
    base(g) {
      boat(g, '#ffffff');
    },
    alt(g) {
      boat(g, '#e5484d');
    },
  },
  {
    id: 'payung',
    name: 'warna payung',
    x: 480,
    y: 400,
    r: 45,
    base(g) {
      umbrella(g, '#2f6fd0');
    },
    alt(g) {
      umbrella(g, '#e5484d');
    },
  },
  {
    id: 'kepiting',
    name: 'kepiting',
    x: 120,
    y: 430,
    r: 36,
    base(g) {
      crab(g);
    },
    alt: absent,
  },
  {
    id: 'bintang',
    name: 'bintang laut',
    x: 330,
    y: 455,
    r: 30,
    base(g) {
      star(g, 24, '#f08c1e');
      disc(g, -6, -4, 2, '#d97a12');
      disc(g, 6, 4, 2, '#d97a12');
    },
    alt: absent,
  },
];

// ================================================================ Ronde 2

function teaBackdrop(g) {
  const sky = g.createLinearGradient(0, 0, 0, 150);
  sky.addColorStop(0, '#cfe8d8');
  sky.addColorStop(1, '#f7efc9');
  g.fillStyle = sky;
  g.fillRect(0, 0, 600, 150);
  blob(g, 120, 175, 150, 42, '#a9cfa4');
  blob(g, 480, 180, 160, 46, '#9cc498');
  blob(g, 200, 148, 90, 14, 'rgba(255,255,255,0.75)');
  blob(g, 420, 138, 100, 13, 'rgba(255,255,255,0.7)');
  disc(g, 545, 55, 22, 'rgba(255,243,176,0.5)');
  disc(g, 545, 55, 15, '#fff3b0');
  // The tea factory, left: walls, roof, chimney, windows, door.
  rect(g, 55, 120, 22, 75, '#b0705a');
  rect(g, 52, 116, 28, 8, '#8a4a3a');
  poly(g, [[22, 192], [178, 192], [160, 168], [40, 168]], '#8a4a3a');
  rect(g, 30, 192, 140, 98, '#e8dcc8');
  rect(g, 30, 192, 140, 8, '#c8b898');
  rect(g, 48, 214, 22, 26, '#7a9ab0');
  rect(g, 130, 214, 22, 26, '#7a9ab0');
  rect(g, 84, 248, 32, 42, '#8a5a2b');
  // Rows of tea bushes across the lower field.
  for (let row = 0; row < 4; row += 1) {
    const y = 318 + row * 44;
    for (let x = 10; x < 600; x += 52) {
      blob(g, x + (row % 2) * 20, y, 30, 20, row % 2 === 0 ? '#3f7d44' : '#4c8f4f');
    }
    blob(g, 300, y - 6, 60, 10, 'rgba(255,255,255,0.16)');
  }
  // The flowering bush the flowers belong to, and the signpost.
  blob(g, 200, 180, 26, 20, '#3f7d44');
  blob(g, 186, 190, 16, 12, '#4c8f4f');
  blob(g, 214, 190, 16, 12, '#4c8f4f');
  rect(g, 517, 218, 6, 82, '#6b4a2f');
  // Picker one: body and head are shared; only the hat changes.
  blob(g, 430, 300, 15, 15, '#e8b88a');
  poly(g, [[410, 318], [450, 318], [456, 400], [404, 400]], '#4c8f4f');
  line(g, 414, 330, 396, 372, '#e8b88a', 7);
  line(g, 446, 330, 464, 372, '#e8b88a', 7);
  // Picker two, with a plain dark headcloth: fully static.
  blob(g, 500, 368, 14, 14, '#d9a878');
  disc(g, 500, 362, 15, '#5a4632');
  poly(g, [[482, 384], [518, 384], [524, 452], [476, 452]], '#8a6d3b');
  line(g, 486, 396, 470, 436, '#d9a878', 7);
  line(g, 514, 396, 530, 436, '#d9a878', 7);
}

function coneHat(g, fill) {
  poly(g, [[-24, -8], [0, -32], [24, -8]], fill);
  line(g, -26, -8, 26, -8, '#8a6a1a', 3);
  line(g, 0, -32, 0, -8, 'rgba(255,255,255,0.5)', 2);
}

function basket(g, full) {
  if (full) {
    blob(g, -14, -2, 14, 9, '#57a05a');
    blob(g, 4, -6, 15, 10, '#4c8f4f');
    blob(g, 16, 0, 10, 7, '#67b06a');
  }
  poly(g, [[-26, 2], [26, 2], [20, 28], [-20, 28]], '#a9743c');
  line(g, -24, 10, 24, 10, '#8a5a2b', 2);
  line(g, -22, 19, 22, 19, '#8a5a2b', 2);
}

const teaDiffs = [
  {
    id: 'asap',
    name: 'asap cerobong',
    x: 65,
    y: 85,
    r: 38,
    base(g) {
      disc(g, -8, 12, 12, 'rgba(255,255,255,0.9)');
      disc(g, 4, -4, 15, 'rgba(255,255,255,0.9)');
      disc(g, 12, -20, 12, 'rgba(255,255,255,0.85)');
    },
    alt: absent,
  },
  {
    id: 'kupu',
    name: 'kupu-kupu',
    x: 300,
    y: 90,
    r: 30,
    base(g) {
      blob(g, -11, -4, 12, 16, '#f2a541');
      blob(g, 11, -4, 12, 16, '#f2a541');
      disc(g, -11, -4, 4, '#e88b1e');
      disc(g, 11, -4, 4, '#e88b1e');
      line(g, 0, -10, 0, 12, '#5a4632', 3);
      line(g, -2, -12, -7, -20, '#5a4632', 2);
      line(g, 2, -12, 7, -20, '#5a4632', 2);
    },
    alt: absent,
  },
  {
    id: 'topi',
    name: 'topi pemetik',
    x: 430,
    y: 300,
    r: 34,
    base(g) {
      coneHat(g, '#f2c230');
    },
    alt(g) {
      coneHat(g, '#d94f3d');
    },
  },
  {
    id: 'papan',
    name: 'tulisan papan',
    x: 520,
    y: 200,
    r: 36,
    base(g) {
      rect(g, -33, -19, 66, 38, '#8a5a2b');
      rect(g, -29, -15, 58, 30, '#a9743c');
      g.fillStyle = '#ffffff';
      g.font = 'bold 20px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('TEH', 0, 1);
    },
    alt(g) {
      rect(g, -33, -19, 66, 38, '#8a5a2b');
      rect(g, -29, -15, 58, 30, '#a9743c');
      g.fillStyle = '#ffffff';
      g.font = 'bold 15px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('KOPI', 0, 1);
    },
  },
  {
    id: 'pohon',
    name: 'pohon teh',
    x: 120,
    y: 380,
    r: 40,
    base(g) {
      rect(g, -3, 18, 6, 14, '#6b4a2f');
      blob(g, 0, 0, 26, 22, '#3f7d44');
      blob(g, -18, 8, 15, 12, '#4c8f4f');
      blob(g, 18, 8, 15, 12, '#57a05a');
      blob(g, 0, -14, 16, 12, '#57a05a');
    },
    alt(g) {
      blob(g, 0, 24, 30, 8, '#b99a6b');
    },
  },
  {
    id: 'keranjang',
    name: 'keranjang teh',
    x: 350,
    y: 420,
    r: 36,
    base(g) {
      basket(g, true);
    },
    alt(g) {
      basket(g, false);
    },
  },
  {
    id: 'bunga',
    name: 'bunga teh',
    x: 200,
    y: 180,
    r: 30,
    base(g) {
      flowers(g, '#ffffff');
    },
    alt(g) {
      flowers(g, '#e88bb0');
    },
  },
];

/** Five little five-petalled flowers scattered over the bush. */
function flowers(g, petal) {
  for (const [x, y] of [[-14, -6], [0, -12], [14, -6], [-8, 8], [10, 8]]) {
    for (let p = 0; p < 5; p += 1) {
      const a = (p * Math.PI * 2) / 5;
      disc(g, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, petal);
    }
    disc(g, x, y, 2.5, '#f2c230');
  }
}

// ================================================================ Ronde 3

function horn(g, x, y) {
  g.fillStyle = '#a33d2a';
  g.beginPath();
  g.moveTo(x - 20, y + 18);
  g.quadraticCurveTo(x - 10, y - 8, x, y - 22);
  g.quadraticCurveTo(x + 10, y - 2, x + 20, y + 16);
  g.closePath();
  g.fill();
  line(g, x - 12, y + 8, x, y - 14, '#f2b234', 2.5);
}

function gadangBackdrop(g) {
  const sky = g.createLinearGradient(0, 0, 0, 140);
  sky.addColorStop(0, '#8ec9e8');
  sky.addColorStop(1, '#fdeec9');
  g.fillStyle = sky;
  g.fillRect(0, 0, 600, 140);
  rect(g, 0, 380, 600, 120, '#7fb069');
  disc(g, 60, 50, 20, 'rgba(255,243,176,0.5)');
  disc(g, 60, 50, 13, '#fff3b0');
  cloud(g, 160, 55, 0.9, 'rgba(255,255,255,0.95)');
  cloud(g, 470, 42, 0.8, 'rgba(255,255,255,0.9)');
  // The house: walls, door, one dark window, wall trim.
  rect(g, 150, 200, 300, 180, '#f3e6c8');
  rect(g, 150, 200, 300, 10, '#c8a06a');
  rect(g, 150, 372, 300, 8, '#c8a06a');
  line(g, 225, 210, 225, 372, '#d9c49a', 3);
  line(g, 375, 210, 375, 372, '#d9c49a', 3);
  rect(g, 285, 290, 30, 90, '#8a5a2b');
  disc(g, 310, 338, 3, '#f2c230');
  rect(g, 328, 224, 44, 52, '#8a5a2b');
  rect(g, 333, 229, 34, 42, '#2c4a6b');
  line(g, 350, 229, 350, 271, '#8a5a2b', 3);
  // The gonjong roof: a sweeping band with two side horns; the middle
  // horn is a difference, drawn by the scene's diff instead.
  g.fillStyle = '#a33d2a';
  g.beginPath();
  g.moveTo(135, 205);
  g.quadraticCurveTo(300, 60, 465, 205);
  g.lineTo(465, 185);
  g.quadraticCurveTo(300, 105, 135, 185);
  g.closePath();
  g.fill();
  g.strokeStyle = '#f2b234';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(135, 205);
  g.quadraticCurveTo(300, 60, 465, 205);
  g.stroke();
  horn(g, 200, 140);
  horn(g, 400, 140);
  // Window frame for the lit-or-dark window difference.
  rect(g, 228, 224, 44, 52, '#8a5a2b');
  // The flagpole beside the rice barn.
  line(g, 520, 62, 520, 310, '#6b4a2f', 4);
  disc(g, 520, 58, 4, '#f2c230');
  // The rice barn: stilts and body are shared; only its roof changes.
  rect(g, 468, 352, 64, 66, '#c8a06a');
  rect(g, 468, 352, 64, 8, '#a8824e');
  rect(g, 490, 378, 20, 40, '#8a5a2b');
  for (const x of [476, 524]) {
    rect(g, x, 418, 7, 26, '#6b4a2f');
  }
  // A branch the banana bunch hangs from, left of the house.
  line(g, 150, 268, 102, 288, '#6b4a2f', 5);
  // A low fence across the front and grass tufts.
  g.strokeStyle = '#8a6d3b';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(20, 472);
  g.lineTo(580, 472);
  g.moveTo(20, 488);
  g.lineTo(580, 488);
  g.stroke();
  for (let x = 30; x < 580; x += 55) {
    rect(g, x, 462, 6, 36, '#8a6d3b');
  }
  for (const x of [40, 210, 570]) {
    line(g, x, 458, x - 4, 446, '#4c8f4f', 2.5);
    line(g, x + 4, 458, x + 4, 445, '#4c8f4f', 2.5);
  }
  disc(g, 90, 452, 4, '#e88bb0');
  disc(g, 560, 440, 4, '#ffffff');
}

function barnRoof(g, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-40, 18);
  g.quadraticCurveTo(0, -24, 40, 18);
  g.lineTo(30, 10);
  g.quadraticCurveTo(0, -12, -30, 10);
  g.closePath();
  g.fill();
}

function buffalo(g) {
  blob(g, 0, 2, 34, 20, '#5a4632');
  disc(g, 32, -8, 12, '#5a4632');
  g.strokeStyle = '#e8dcc8';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(32, -14, 10, Math.PI * 1.1, Math.PI * 1.9);
  g.stroke();
  disc(g, 36, -10, 2, '#2a2018');
  for (const x of [-24, -10, 8, 22]) {
    rect(g, x - 3, 16, 6, 16, '#4a3828');
  }
  line(g, -32, 0, -44, -10, '#5a4632', 4);
  disc(g, -44, -12, 4, '#3a2a1a');
}

function chicken(g) {
  blob(g, 0, 2, 14, 10, '#f5f0e0');
  disc(g, 12, -8, 7, '#f5f0e0');
  poly(g, [[10, -14], [13, -19], [16, -14]], '#e5484d');
  poly(g, [[19, -8], [25, -6], [19, -4]], '#f2a541');
  disc(g, 14, -9, 1.8, '#2a2018');
  line(g, -12, -2, -22, -12, '#d9c49a', 2.5);
  line(g, -12, 0, -22, -6, '#d9c49a', 2.5);
  line(g, -4, 12, -4, 18, '#f2a541', 2);
  line(g, 4, 12, 4, 18, '#f2a541', 2);
}

const gadangDiffs = [
  {
    id: 'gonjong',
    name: 'gonjong tengah',
    x: 300,
    y: 110,
    r: 38,
    base(g) {
      horn(g, 0, 0);
    },
    alt: absent,
  },
  {
    id: 'bendera',
    name: 'warna bendera',
    x: 520,
    y: 90,
    r: 34,
    base(g) {
      poly(g, [[0, -14], [28, -14], [28, 6], [0, 6]], '#d94f3d');
      line(g, 0, -14, 0, 6, '#8a2a20', 2);
    },
    alt(g) {
      poly(g, [[0, -14], [28, -14], [28, 6], [0, 6]], '#f2c230');
      line(g, 0, -14, 0, 6, '#8a6a1a', 2);
    },
  },
  {
    id: 'pisang',
    name: 'tandan pisang',
    x: 120,
    y: 300,
    r: 36,
    base(g) {
      for (let i = 0; i < 5; i += 1) {
        const a = -0.5 + i * 0.25;
        const x = Math.sin(a) * 14;
        const y = -6 + i * 7;
        g.strokeStyle = '#e8b81e';
        g.lineWidth = 6;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 6, y + 10, x - 2, y + 16);
        g.stroke();
      }
      line(g, 0, -14, 0, -4, '#6b8a3a', 4);
    },
    alt: absent,
  },
  {
    id: 'jendela',
    name: 'jendela menyala',
    x: 250,
    y: 250,
    r: 30,
    base(g) {
      rect(g, -20, -24, 40, 48, '#2c4a6b');
    },
    alt(g) {
      disc(g, 0, 0, 30, 'rgba(255,217,74,0.3)');
      rect(g, -20, -24, 40, 48, '#ffd94a');
    },
  },
  {
    id: 'songket',
    name: 'kain songket',
    x: 400,
    y: 300,
    r: 32,
    base(g) {
      cloth(g, '#b03a2e');
    },
    alt(g) {
      cloth(g, '#1f7a6b');
    },
  },
  {
    id: 'rangkiang',
    name: 'atap rangkiang',
    x: 500,
    y: 330,
    r: 40,
    base(g) {
      barnRoof(g, '#8a5a2b');
    },
    alt(g) {
      barnRoof(g, '#7a7f85');
    },
  },
  {
    id: 'tangga',
    name: 'anak tangga',
    x: 300,
    y: 420,
    r: 36,
    base(g) {
      steps(g, [[40, -7], [48, 2], [56, 11], [64, 20]]);
    },
    alt(g) {
      // One step gone from the middle: the gap is the difference.
      steps(g, [[40, -7], [48, 2], [64, 20]]);
    },
  },
  {
    id: 'kerbau',
    name: 'kerbau',
    x: 110,
    y: 430,
    r: 48,
    base(g) {
      buffalo(g);
    },
    alt: absent,
  },
  {
    id: 'ayam',
    name: 'ayam',
    x: 450,
    y: 440,
    r: 26,
    base(g) {
      chicken(g);
    },
    alt: absent,
  },
];

/** A draped cloth with a wavy hem and two gold stripes. */
function cloth(g, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-23, -20);
  g.lineTo(23, -20);
  g.lineTo(23, 16);
  g.quadraticCurveTo(12, 22, 0, 16);
  g.quadraticCurveTo(-12, 22, -23, 16);
  g.closePath();
  g.fill();
  g.strokeStyle = '#f2c230';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(-23, -8);
  g.lineTo(23, -8);
  g.moveTo(-23, 4);
  g.lineTo(23, 4);
  g.stroke();
}

/** A flight of steps, widest at the bottom; each entry is [width, top y]. */
function steps(g, list) {
  for (const [w, y] of list) {
    rect(g, -w / 2, y, w, 9, '#b99a6b');
    line(g, -w / 2, y, w / 2, y, '#8a6d3b', 1.5);
  }
}

// ---- the scenes, in round order ----

const SCENES = [
  { backdrop: beachBackdrop, diffs: beachDiffs },
  { backdrop: teaBackdrop, diffs: teaDiffs },
  { backdrop: gadangBackdrop, diffs: gadangDiffs },
];

/** The scene for a round: its name and blurb from the level table, its
 * backdrop painter, and its differences with both versions each. */
export function sceneFor(levelIndex) {
  const level = LEVELS[levelIndex] ?? LEVELS[0];
  const scene = SCENES[levelIndex] ?? SCENES[0];
  return { name: level.name, blurb: level.blurb, backdrop: scene.backdrop, diffs: scene.diffs };
}
