// Twinspot Atelier scene code reused from TWINSPOT v3. Original TWINSPOT code, (c) 2026 Luis Corinthiano, MIT License.
// Scene 4 — The Lantern Bazaar: a canal night market strung with glowing lanterns.
// Named objects: crescent moon and stars, minaret tower with lit window, domed palace skyline,
// lantern strings A and B, stone arch bridge with balustrade, canal water and reflections,
// striped spice stall with three spice mounds, hanging rugs with diamond motifs, canal boat with
// boatman and bow lantern, stone quay steps, potted palm, brass pots, crate of fruit.
import {
  createRng, fillRR, strokeRR, circle, ellipse, polygon, line, path, linear, radial, glow,
  star, fourPointStar, text, cloud, lerp,
} from './helpers.js';

const P = {
  night: '#130b30',
  plum: '#3a1650',
  rose: '#e0506a',
  cream: '#f3e2c0',
  gold: '#ffcf5a',
  orange: '#ff9a3c',
  teal: '#45d6c8',
  wood: '#3a2418',
  stone: '#7a5a86',
};

const STRING_A = { x1: 6, y1: 76, x2: 442, y2: 62, sag: 44, count: 6 };
const STRING_B = { x1: 458, y1: 62, x2: 894, y2: 82, sag: 48, count: 7 };

function curvePoint(s, t) {
  const mx = (s.x1 + s.x2) / 2;
  const my = (s.y1 + s.y2) / 2 + s.sag * 2;
  const u = 1 - t;
  return {
    x: u * u * s.x1 + 2 * u * t * mx + t * t * s.x2,
    y: u * u * s.y1 + 2 * u * t * my + t * t * s.y2,
  };
}

function lanternPoint(s, i) {
  const p = curvePoint(s, (i + 0.5) / s.count);
  return { x: p.x, y: p.y + 22 };
}

const DIFF_LANTERN_MISSING = lanternPoint(STRING_B, 4);
const DIFF_LANTERN_COLOR = lanternPoint(STRING_A, 2);

function drawSky(ctx, rng, on) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, 400, [[0, '#0b0724'], [0.35, P.night], [0.7, P.plum], [1, '#6b2652']]);
  ctx.fillRect(0, 0, 900, 420);
  // stars
  ctx.save();
  ctx.globalAlpha = 0.9;
  for (let i = 0; i < 90; i++) {
    const x = rng() * 900;
    const y = rng() * 260;
    const r = 0.5 + rng() * 1.5;
    ctx.fillStyle = `rgba(230,236,255,${(0.3 + rng() * 0.6).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  for (const [sx, sy, sz] of [[330, 44, 5], [590, 30, 6], [820, 140, 5], [240, 120, 4], [500, 110, 4.5], [60, 190, 4], [680, 160, 4]]) {
    fourPointStar(ctx, sx, sy, sz, '#fff3cf', 0.95);
  }
  // crescent moon (mirrored on the copy)
  ctx.save();
  ctx.translate(730, 74);
  ctx.scale(on('moon-flip') ? -1 : 1, 1);
  glow(ctx, 0, 0, 58, 'rgba(255,225,150,0.35)', 1);
  circle(ctx, 0, 0, 28, '#ffe9a8');
  circle(ctx, -10, -5, 25, '#1a0e34');
  ctx.restore();

  // distant skyline silhouettes
  ctx.fillStyle = 'rgba(30,14,52,0.75)';
  ctx.fillRect(0, 290, 900, 110);
  // domed palace behind the bridge (centre-right)
  fillRR(ctx, 520, 250, 220, 140, 4, '#3d2254');
  ellipse(ctx, 630, 252, 78, 64, '#54306e');
  ellipse(ctx, 630, 252, 78, 64, null, 'rgba(255,200,120,0.18)', 3);
  for (const k of [-0.55, 0, 0.55]) {
    ellipse(ctx, 630 + k * 50, 252, 12, 60, null, 'rgba(255,200,120,0.14)', 2.5);
  }
  fillRR(ctx, 622, 176, 16, 18, 3, '#54306e');
  line(ctx, 630, 176, 630, 162, '#ffcf5a', 3);
  circle(ctx, 630, 162, 4, '#ffcf5a');
  // palace windows
  for (let i = 0; i < 5; i++) {
    const wx = 540 + i * 40;
    archWindow(ctx, wx, 292, 20, 32, i === 1 || i === 3 ? '#ffd77a' : '#2a1638', true);
  }
  // side blocks
  fillRR(ctx, 0, 260, 300, 130, 4, '#2c1844');
  fillRR(ctx, 740, 258, 160, 132, 4, '#301a48');
  fillRR(ctx, 240, 282, 110, 108, 4, '#35204e');
  for (let i = 0; i < 4; i++) {
    archWindow(ctx, 24 + i * 44, 296, 18, 28, i % 2 === 0 ? '#ffcf5a' : '#241236', i % 2 === 0);
  }
  for (let i = 0; i < 3; i++) {
    archWindow(ctx, 766 + i * 44, 290, 20, 30, i === 1 ? '#ff9a3c' : '#241236', i === 1);
  }
  for (let i = 0; i < 2; i++) {
    archWindow(ctx, 264 + i * 44, 312, 18, 28, i === 0 ? '#ffd77a' : '#241236', i === 0);
  }
  // low haze
  ctx.fillStyle = linear(ctx, 0, 300, 0, 380, [[0, 'rgba(255,140,90,0)'], [1, 'rgba(255,140,90,0.2)']]);
  ctx.fillRect(0, 300, 900, 80);
}

function archWindow(ctx, x, y, w, h, fill, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.3, fill, 0.28);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,30,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawTower(ctx, on) {
  const cx = 143;
  const lit = !on('tower-window');
  // shaft
  ctx.fillStyle = linear(ctx, 112, 0, 176, 0, [[0, '#2e1a42'], [0.45, '#5a3470'], [1, '#2a163c']]);
  ctx.fillRect(114, 148, 58, 242);
  // balcony
  fillRR(ctx, 102, 230, 82, 12, 4, '#6b3f84');
  for (let i = 0; i < 7; i++) {
    fillRR(ctx, 106 + i * 11.5, 216, 5, 16, 2, '#83549c');
  }
  // upper turret
  fillRR(ctx, 122, 118, 42, 34, 3, '#4a2860');
  polygon(ctx, [[116, 118], [143, 86], [170, 118]], '#6b3f84', '#2a163c', 3);
  line(ctx, 143, 86, 143, 70, '#ffcf5a', 3);
  circle(ctx, 143, 68, 4.5, '#ffcf5a');
  // sandstone bands
  for (const by of [168, 198, 258, 300, 340]) {
    fillRR(ctx, 112, by, 62, 5, 2, 'rgba(255,200,140,0.22)');
  }
  // the tower window: lit gold on the original, dark on the copy
  archWindow(ctx, 131, 196, 24, 36, lit ? '#ffd77a' : '#1a1030', lit);
  ctx.strokeStyle = 'rgba(60,30,20,0.8)';
  ctx.lineWidth = 2.5;
  line(ctx, 143, 204, 143, 232, 'rgba(80,40,20,0.7)', 2.2);
  line(ctx, 131, 214, 155, 214, 'rgba(80,40,20,0.7)', 2.2);
}

function drawBridge(ctx, on) {
  // deck shadow
  ctx.fillStyle = 'rgba(6,10,26,0.45)';
  ctx.fillRect(280, 392, 368, 12);
  // bridge body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(268, 328);
  ctx.lineTo(650, 328);
  ctx.lineTo(650, 396);
  ctx.lineTo(550, 396);
  ctx.arc(460, 396, 90, 0, Math.PI, true);
  ctx.lineTo(268, 396);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, 0, 328, 0, 400, [[0, '#8a6598'], [1, '#4a3260']]);
  ctx.fill();
  ctx.strokeStyle = '#2a1838';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  // arch rim
  ctx.beginPath();
  ctx.arc(460, 396, 90, Math.PI, 0, true);
  ctx.strokeStyle = '#c9a6d6';
  ctx.lineWidth = 7;
  ctx.stroke();
  // keystone
  polygon(ctx, [[451, 300], [469, 300], [466, 320], [454, 320]], '#d9b8e6', '#3a2448', 2.5);
  // stone joints
  ctx.strokeStyle = 'rgba(30,16,44,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    line(ctx, 300 + i * 44, 332, 300 + i * 44, 392, 'rgba(30,16,44,0.3)', 2);
  }
  line(ctx, 280, 356, 640, 356, 'rgba(30,16,44,0.28)', 2);
  // balustrade rail
  fillRR(ctx, 268, 312, 384, 10, 4, '#a17bb0');
  fillRR(ctx, 268, 312, 384, 4, 2, 'rgba(255,235,255,0.35)');
  strokeRR(ctx, 268, 312, 384, 10, 4, '#2a1838', 2.5);
  // balustrade posts (one is missing on the copy)
  for (let i = 0; i < 9; i++) {
    const px = 288 + i * 42;
    if (i === 6 && on('bridge-post')) continue;
    fillRR(ctx, px - 4, 310, 8, 20, 2, '#c9a6d6');
    strokeRR(ctx, px - 4, 310, 8, 20, 2, '#3a2448', 2);
    circle(ctx, px, 308, 5.5, '#e0c2ec', '#3a2448', 2);
  }
  // tiny lanterns on the bridge ends
  for (const lx of [278, 638]) {
    line(ctx, lx, 312, lx, 292, '#2a1838', 3);
    circle(ctx, lx, 288, 6, '#ffcf5a', '#5a3410', 2);
    glow(ctx, lx, 288, 20, 'rgba(255,207,90,0.4)', 1);
  }
}

function drawWater(ctx, rng) {
  ctx.fillStyle = linear(ctx, 0, 392, 0, 620, [[0, '#1a4e6a'], [0.4, '#0f3a56'], [1, '#071e36']]);
  ctx.fillRect(0, 392, 900, 228);
  // horizon glow
  ctx.fillStyle = linear(ctx, 0, 392, 0, 420, [[0, 'rgba(255,150,100,0.28)'], [1, 'rgba(255,150,100,0)']]);
  ctx.fillRect(0, 392, 900, 28);
  // ripples
  for (let i = 0; i < 46; i++) {
    const y = 404 + rng() * 210;
    const x = rng() * 900;
    const w = 14 + rng() * 36;
    ctx.strokeStyle = `rgba(190,230,255,${(0.05 + rng() * 0.12).toFixed(2)})`;
    ctx.lineWidth = 1.6 + rng() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y + 3, x + w, y);
    ctx.stroke();
  }
  // lantern reflections: vertical wavy colour columns
  const cols = [
    [120, '#ffcf5a'], [205, '#ff6f85'], [320, '#ffcf5a'], [400, '#ff9a3c'], [480, '#ffcf5a'],
    [560, '#ff6f85'], [640, '#ffcf5a'], [736, '#ff9a3c'], [800, '#ffcf5a'], [860, '#e0506a'],
  ];
  for (const [cx, color] of cols) {
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let k = 0; k < 7; k++) {
      const y = 404 + k * 14 + (cx % 7);
      const off = Math.sin(k * 1.3 + cx) * 9;
      ctx.beginPath();
      ctx.moveTo(cx + off - 9, y);
      ctx.lineTo(cx + off + 9, y);
      ctx.stroke();
    }
    ctx.restore();
  }
  // moon reflection
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 5;
  for (let k = 0; k < 6; k++) {
    const w = 26 - k * 3;
    line(ctx, 730 - w, 404 + k * 11, 730 + w, 404 + k * 11, '#ffe9a8', 4.5);
  }
  ctx.restore();
}

function drawLantern(ctx, x, y, style, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  glow(ctx, 0, 0, 52, color, 0.42);
  // hanger
  line(ctx, 0, -26, 0, -18, '#2a1838', 2.5);
  fillRR(ctx, -7, -20, 14, 6, 2, '#5a3410');
  let mainGrad;
  if (style === 'round') {
    mainGrad = ctx.createRadialGradient(-5, -6, 2, 0, 0, 20);
    mainGrad.addColorStop(0, '#fff7d6');
    mainGrad.addColorStop(0.45, color);
    mainGrad.addColorStop(1, shadeHex(color, -40));
    ellipse(ctx, 0, 0, 16, 19, mainGrad, '#4a2610', 2.5);
    for (const k of [-0.5, 0, 0.5]) {
      ellipse(ctx, k * 14, 0, 4, 18, null, 'rgba(90,40,10,0.35)', 1.6);
    }
  } else if (style === 'oval') {
    mainGrad = ctx.createRadialGradient(-4, -6, 2, 0, 0, 22);
    mainGrad.addColorStop(0, '#fff7d6');
    mainGrad.addColorStop(0.45, color);
    mainGrad.addColorStop(1, shadeHex(color, -40));
    ellipse(ctx, 0, 0, 12, 21, mainGrad, '#4a2610', 2.5);
    line(ctx, -11, 0, 11, 0, 'rgba(90,40,10,0.35)', 1.6);
  } else {
    mainGrad = ctx.createLinearGradient(0, -22, 0, 22);
    mainGrad.addColorStop(0, '#fff7d6');
    mainGrad.addColorStop(0.45, color);
    mainGrad.addColorStop(1, shadeHex(color, -40));
    polygon(ctx, [[0, -22], [15, 0], [0, 22], [-15, 0]], mainGrad, '#4a2610', 2.5);
    line(ctx, 0, -18, 0, 18, 'rgba(90,40,10,0.3)', 1.6);
  }
  // cap, tassel
  fillRR(ctx, -8, 17, 16, 6, 2, '#5a3410');
  line(ctx, 0, 23, 0, 33, '#ffcf5a', 2.5);
  circle(ctx, 0, 34, 2.6, '#ffcf5a');
  ctx.restore();
}

function shadeHex(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amount));
  return `rgb(${r},${g},${b})`;
}

function drawStrings(ctx, on) {
  const wire = (s) => {
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    const mx = (s.x1 + s.x2) / 2;
    const my = (s.y1 + s.y2) / 2 + s.sag * 2;
    ctx.quadraticCurveTo(mx, my, s.x2, s.y2);
    ctx.strokeStyle = 'rgba(12,8,26,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
  };
  wire(STRING_A);
  wire(STRING_B);
  const defsA = [
    ['round', '#ffcf5a'], ['oval', '#ff6f85'], ['round', on('lantern-color') ? '#45d6c8' : '#ffcf5a'],
    ['diamond', '#ff9a3c'], ['oval', '#ff6f85'], ['round', '#ffcf5a'],
  ];
  const defsB = [
    ['diamond', '#ff9a3c'], ['round', '#ffcf5a'], ['oval', '#ff6f85'], ['round', '#ffcf5a'],
    ['oval', '#ff9a3c'], ['diamond', '#ff6f85'], ['round', '#ffcf5a'],
  ];
  for (let i = 0; i < STRING_A.count; i++) {
    const p = lanternPoint(STRING_A, i);
    line(ctx, p.x, curvePoint(STRING_A, (i + 0.5) / STRING_A.count).y, p.x, p.y - 20, '#2a1838', 2.5);
    drawLantern(ctx, p.x, p.y, defsA[i][0], defsA[i][1], i === 2 ? 1.12 : 1);
  }
  for (let i = 0; i < STRING_B.count; i++) {
    if (i === 4 && on('lantern-missing')) continue; // one lantern is missing from the copy
    const p = lanternPoint(STRING_B, i);
    line(ctx, p.x, curvePoint(STRING_B, (i + 0.5) / STRING_B.count).y, p.x, p.y - 20, '#2a1838', 2.5);
    drawLantern(ctx, p.x, p.y, defsB[i][0], defsB[i][1], 1);
  }
  // short warm glow wash under the strings
  const wash = ctx.createLinearGradient(0, 60, 0, 240);
  wash.addColorStop(0, 'rgba(255,170,90,0.12)');
  wash.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 60, 900, 180);
}

function drawSpiceMound(ctx, x, baseY, color, light, height = 26, label = '') {
  // brass bowl
  ellipse(ctx, x, baseY + 2, 34, 8, 'rgba(0,0,0,0.35)');
  polygon(ctx, [[x - 30, baseY - 12], [x + 30, baseY - 12], [x + 20, baseY + 6], [x - 20, baseY + 6]], '#b9863a', '#4a2e10', 3);
  fillRR(ctx, x - 32, baseY - 16, 64, 8, 4, '#d9a441');
  // mound
  ctx.beginPath();
  ctx.moveTo(x - 27, baseY - 14);
  ctx.quadraticCurveTo(x - 18, baseY - 14 - height, x, baseY - 14 - height * 1.12);
  ctx.quadraticCurveTo(x + 18, baseY - 14 - height, x + 27, baseY - 14);
  ctx.closePath();
  const g = ctx.createLinearGradient(x - 26, 0, x + 26, 0);
  g.addColorStop(0, light);
  g.addColorStop(0.55, color);
  g.addColorStop(1, shadeHex(color, -50));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,24,10,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // grains
  ctx.fillStyle = 'rgba(255,240,200,0.4)';
  for (const [dx, dy] of [[-12, -10], [-2, -20], [8, -12], [14, -6], [-6, -6], [0, -28]]) {
    ctx.beginPath();
    ctx.arc(x + dx, baseY - 14 + dy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  if (label) text(ctx, label, x, baseY + 22, { size: 9, fill: '#ffe6b8', font: '"Trebuchet MS", sans-serif', stroke: 'rgba(20,10,20,0.7)', lw: 3 });
}

function drawSpiceStall(ctx, on) {
  // back drape
  fillRR(ctx, 36, 356, 252, 118, 6, '#2a1838');
  fillRR(ctx, 44, 366, 236, 96, 4, 'rgba(90,40,90,0.5)');
  // hanging brass pots at the back
  for (const [px, py, pr] of [[80, 392, 14], [116, 384, 11], [252, 390, 13]]) {
    line(ctx, px, 366, px, py - pr, '#3a2418', 2.5);
    circle(ctx, px, py, pr, '#c98f3a', '#3a2418', 2.5);
    circle(ctx, px - pr * 0.3, py - pr * 0.3, pr * 0.28, 'rgba(255,240,190,0.6)');
  }
  // striped canopy
  const cx0 = 24;
  const cy0 = 306;
  const cw = 276;
  const ch = 42;
  const stripes = 10;
  const sw = cw / stripes;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  for (let i = 0; i < stripes; i++) {
    const sx = cx0 + i * sw;
    let col = i % 2 === 0 ? '#d94f6a' : P.cream;
    if (i === 3 && on('canopy-stripe')) col = P.teal;
    ctx.fillStyle = col;
    ctx.fillRect(sx, cy0, sw + 0.6, ch);
    ctx.beginPath();
    ctx.arc(sx + sw / 2, cy0 + ch, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  fillRR(ctx, cx0 - 8, cy0 - 8, cw + 16, 11, 5, '#3a2418');
  fillRR(ctx, cx0 - 4, cy0 + 1, cw + 8, 4, 2, 'rgba(255,255,255,0.2)');
  // support poles
  for (const px of [36, 288]) {
    fillRR(ctx, px - 5, 340, 10, 196, 4, '#4a2e1c');
    strokeRR(ctx, px - 5, 340, 10, 196, 4, '#22140a', 2.5);
    circle(ctx, px, 340, 7, '#d9a441', '#3a2418', 2.5);
  }
  // post lantern
  drawLantern(ctx, 48, 398, 'round', '#ffcf5a', 0.9);
  // table top
  fillRR(ctx, 40, 468, 248, 14, 4, '#8a5a34');
  fillRR(ctx, 40, 468, 248, 4, 2, 'rgba(255,220,160,0.35)');
  strokeRR(ctx, 40, 468, 248, 14, 4, '#2a160a', 2.5);
  // spice bowls: yellow, red (missing on the copy), brown
  drawSpiceMound(ctx, 86, 470, '#e0a52e', '#ffe28a', 28);
  if (!on('spice-count')) drawSpiceMound(ctx, 150, 470, '#c9442e', '#ff9a6a', 30);
  drawSpiceMound(ctx, 214, 470, '#9a6634', '#d9a86a', 26);
  // empty bowl ring where the red spice stood
  if (on('spice-count')) {
    ellipse(ctx, 150, 462, 26, 7, '#5a3a20', '#3a2418', 2.5);
    ellipse(ctx, 150, 460, 20, 5, '#2a160a');
  }
  // small jars on the right edge
  fillRR(ctx, 262, 440, 16, 30, 4, '#7fb0a8');
  strokeRR(ctx, 262, 440, 16, 30, 4, '#24413c', 2);
  fillRR(ctx, 264, 434, 12, 8, 3, '#d9a441');
  // hanging price tags
  for (const [tx, ty] of [[86, 500], [214, 500]]) {
    fillRR(ctx, tx - 14, ty, 28, 16, 3, '#f3e2c0');
    strokeRR(ctx, tx - 14, ty, 28, 16, 3, '#6b4a20', 1.6);
    line(ctx, tx - 7, ty + 8, tx + 7, ty + 8, 'rgba(90,58,26,0.6)', 2);
  }
  // draped rug over the table front
  fillRR(ctx, 60, 484, 208, 44, 5, '#6b2a5a');
  strokeRR(ctx, 60, 484, 208, 44, 5, '#e0a54a', 2.5);
  for (let i = 0; i < 6; i++) {
    polygon(ctx, [[84 + i * 32, 508], [98 + i * 32, 494], [112 + i * 32, 508], [98 + i * 32, 522]], i % 2 === 0 ? '#e0a54a' : '#ff8fa0');
  }
}

function drawRug(ctx, x, y, w, h, base, accent, trim, onMissingDiamond = false) {
  fillRR(ctx, x, y, w, h, 4, base);
  strokeRR(ctx, x, y, w, h, 4, '#22140a', 3);
  strokeRR(ctx, x + 7, y + 7, w - 14, h - 14, 3, trim, 2.5);
  // border motifs
  for (let i = 0; i < Math.floor(h / 22); i++) {
    circle(ctx, x + 7, y + 16 + i * 22, 3, trim);
    circle(ctx, x + w - 7, y + 16 + i * 22, 3, trim);
  }
  // centre medallion
  const cx = x + w / 2;
  const cy = y + h / 2;
  polygon(ctx, [[cx, cy - 34], [cx + 26, cy], [cx, cy + 34], [cx - 26, cy]], accent, '#22140a', 2.5);
  if (!onMissingDiamond) {
    polygon(ctx, [[cx, cy - 18], [cx + 14, cy], [cx, cy + 18], [cx - 14, cy]], base, '#22140a', 2);
    circle(ctx, cx, cy, 5, trim);
  }
  // corner accents
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    polygon(ctx, [
      [cx + sx * (w / 2 - 16), cy + sy * (h / 2 - 16)],
      [cx + sx * (w / 2 - 30), cy + sy * (h / 2 - 16)],
      [cx + sx * (w / 2 - 16), cy + sy * (h / 2 - 30)],
    ], trim);
  }
  // fringe
  for (let i = 0; i < Math.floor(w / 8); i++) {
    line(ctx, x + 4 + i * 8, y + h, x + 4 + i * 8, y + h + 9, trim, 2);
  }
}

function drawRugStall(ctx, on) {
  // poles and crossbar
  for (const px of [650, 884]) {
    fillRR(ctx, px - 6, 336, 12, 204, 4, '#4a2e1c');
    strokeRR(ctx, px - 6, 336, 12, 204, 4, '#22140a', 2.5);
    circle(ctx, px, 336, 8, '#d9a441', '#3a2418', 2.5);
  }
  fillRR(ctx, 644, 342, 246, 11, 5, '#6b4526');
  strokeRR(ctx, 644, 342, 246, 11, 5, '#22140a', 2.5);
  // two hanging rugs
  drawRug(ctx, 664, 356, 98, 150, '#7a2a5e', '#ffcf5a', '#ff9ab0', on('rug-diamond'));
  drawRug(ctx, 782, 366, 92, 146, '#1f5f6a', '#f3e2c0', '#ffcf5a');
  // low table beneath with folded cloth and brass pot
  fillRR(ctx, 664, 520, 220, 14, 4, '#8a5a34');
  strokeRR(ctx, 664, 520, 220, 14, 4, '#2a160a', 2.5);
  fillRR(ctx, 676, 534, 12, 40, 3, '#3a2418');
  fillRR(ctx, 860, 534, 12, 40, 3, '#3a2418');
  // folded fabrics
  fillRR(ctx, 686, 504, 48, 10, 4, '#d94f6a');
  fillRR(ctx, 690, 510, 48, 10, 4, '#e0a54a');
  fillRR(ctx, 686, 494, 48, 10, 4, '#45d6c8');
  // brass pot
  ellipse(ctx, 826, 508, 22, 12, '#b9863a', '#3a2418', 2.5);
  ellipse(ctx, 826, 498, 14, 6, '#d9a441', '#3a2418', 2.5);
  circle(ctx, 826, 492, 4, '#ffe08a');
  // small rug draped over the table edge
  fillRR(ctx, 744, 504, 60, 26, 3, '#8a3a8a');
  strokeRR(ctx, 744, 504, 60, 26, 3, '#ffcf5a', 2);
  polygon(ctx, [[774, 508], [790, 517], [774, 526], [758, 517]], '#ffcf5a');
  // hanging lantern from the crossbar
  line(ctx, 676, 348, 676, 362, '#2a1838', 2.5);
  drawLantern(ctx, 676, 380, 'oval', '#ff9a3c', 0.85);
}

function drawBoat(ctx) {
  const bx = 430;
  const by = 540;
  // reflection shadow
  ellipse(ctx, bx, by + 26, 150, 22, 'rgba(4,12,26,0.55)');
  // hull
  ctx.beginPath();
  ctx.moveTo(bx - 138, by - 20);
  ctx.quadraticCurveTo(bx - 110, by + 20, bx, by + 22);
  ctx.quadraticCurveTo(bx + 118, by + 20, bx + 150, by - 26);
  ctx.quadraticCurveTo(bx + 96, by - 2, bx, by - 4);
  ctx.quadraticCurveTo(bx - 92, by - 2, bx - 138, by - 20);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, 0, by - 26, 0, by + 24, [[0, '#6b4326'], [1, '#2e1a0e']]);
  ctx.fill();
  ctx.strokeStyle = '#1a0d06';
  ctx.lineWidth = 4;
  ctx.stroke();
  // gold gunwale
  ctx.beginPath();
  ctx.moveTo(bx - 138, by - 20);
  ctx.quadraticCurveTo(bx - 92, by - 2, bx, by - 4);
  ctx.quadraticCurveTo(bx + 96, by - 2, bx + 150, by - 26);
  ctx.strokeStyle = '#f5c451';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  // prow curl
  ctx.beginPath();
  ctx.moveTo(bx - 138, by - 20);
  ctx.quadraticCurveTo(bx - 162, by - 38, bx - 148, by - 58);
  ctx.strokeStyle = '#2e1a0e';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = '#f5c451';
  ctx.lineWidth = 5;
  ctx.stroke();
  // seats & cushions
  fillRR(ctx, bx - 70, by - 18, 64, 10, 4, '#8a2a4a');
  fillRR(ctx, bx + 6, by - 18, 48, 10, 4, '#c8923a');
  // cargo: wrapped rugs and a fruit crate
  fillRR(ctx, bx - 30, by - 34, 44, 22, 6, '#2f8f8a');
  strokeRR(ctx, bx - 30, by - 34, 44, 22, 6, '#123c3a', 2.5);
  line(ctx, bx - 22, by - 30, bx - 22, by - 16, '#ffcf5a', 2.5);
  line(ctx, bx + 2, by - 30, bx + 2, by - 16, '#ffcf5a', 2.5);
  fillRR(ctx, bx - 88, by - 32, 42, 20, 4, '#7a4a24');
  strokeRR(ctx, bx - 88, by - 32, 42, 20, 4, '#2a160a', 2.5);
  for (const [fx, fy, col] of [[-78, -36, '#ff9a3c'], [-68, -34, '#e0506a'], [-58, -36, '#ffcf5a'], [-72, -40, '#45d6c8'], [-62, -40, '#ff9a3c']]) {
    circle(ctx, bx + fx, by + fy, 6, col, '#4a2410', 1.5);
  }
  // boatman silhouette with punting pole
  const mx = bx + 92;
  const my = by - 4;
  line(ctx, mx - 26, my + 30, mx + 48, my - 108, '#d9c08a', 4.5);
  polygon(ctx, [[mx - 18, my - 24], [mx + 6, my - 60], [mx + 26, my - 22]], '#1c1030', '#0a0618', 2.5);
  ellipse(ctx, mx + 6, my - 64, 11, 12, '#1c1030');
  fillRR(ctx, mx - 12, my - 74, 34, 6, 3, '#2a1840');
  ellipse(ctx, mx + 6, my - 78, 11, 5, '#2a1840');
  // bow lantern
  line(ctx, bx - 148, by - 58, bx - 148, by - 74, '#2a1838', 2.5);
  drawLantern(ctx, bx - 148, by - 96, 'oval', '#ff6f85', 0.95);
  // reflection of boat lantern
  ctx.save();
  ctx.globalAlpha = 0.4;
  for (let k = 0; k < 5; k++) {
    line(ctx, bx - 160 + Math.sin(k * 1.7) * 8, by + 40 + k * 12, bx - 136 + Math.sin(k * 1.7) * 8, by + 40 + k * 12, '#ff6f85', 4);
  }
  ctx.restore();
}

function drawQuay(ctx) {
  // stone steps lower left
  fillRR(ctx, 0, 552, 128, 68, 0, '#4a3558');
  fillRR(ctx, 0, 552, 128, 8, 0, '#a98ab8');
  fillRR(ctx, 0, 578, 86, 42, 0, '#3d2c4c');
  fillRR(ctx, 0, 578, 86, 7, 0, '#8f72a0');
  fillRR(ctx, 0, 600, 48, 20, 0, '#31233f');
  ctx.strokeStyle = 'rgba(20,10,30,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) line(ctx, 10 + i * 24, 560, 10 + i * 24, 578, 'rgba(20,10,30,0.4)', 2);
  // stone ledge lower right
  fillRR(ctx, 792, 590, 108, 30, 0, '#3d2c4c');
  fillRR(ctx, 792, 590, 108, 7, 0, '#8f72a0');
  // tiny lantern floating on the water
  circle(ctx, 590, 560, 7, '#ffcf5a', '#5a3410', 2);
  glow(ctx, 590, 560, 26, 'rgba(255,207,90,0.4)', 1);
  // potted palm between stalls and water at far right edge
  ellipse(ctx, 872, 588, 22, 8, '#1c1030');
  fillRR(ctx, 858, 540, 30, 44, 6, '#8a5a34');
  strokeRR(ctx, 858, 540, 30, 44, 6, '#2a160a', 2.5);
  fillRR(ctx, 854, 534, 38, 9, 4, '#b9823a');
  for (const [ang, len] of [[-2.2, 54], [-1.7, 62], [-1.2, 58], [-0.75, 50], [-2.6, 44]]) {
    const ex = 872 + Math.cos(ang) * len * 0.5;
    const ey = 534 + Math.sin(ang) * len;
    ctx.beginPath();
    ctx.moveTo(872, 534);
    ctx.quadraticCurveTo(872 + Math.cos(ang) * len * 0.25, 534 + Math.sin(ang) * len * 0.7, ex, ey);
    ctx.strokeStyle = '#1c4a30';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#3f9a5a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

export default {
  name: 'bazaar',
  title: 'The Lantern Bazaar',
  wingIndex: 1,
  blurb: 'Canal night market, strung with gold.',
  time: 55,
  seed: 104,
  diffs: [
    { id: 'moon-flip', label: 'the crescent moon is mirrored', x: 730, y: 74, r: 42 },
    { id: 'tower-window', label: 'the tower window went dark', x: 143, y: 214, r: 34 },
    { id: 'lantern-missing', label: 'a lantern is missing from the right string', x: Math.round(DIFF_LANTERN_MISSING.x), y: Math.round(DIFF_LANTERN_MISSING.y), r: 34 },
    { id: 'lantern-color', label: 'one lantern changed from gold to teal', x: Math.round(DIFF_LANTERN_COLOR.x), y: Math.round(DIFF_LANTERN_COLOR.y), r: 36 },
    { id: 'bridge-post', label: 'a bridge post is missing', x: 540, y: 318, r: 28 },
    { id: 'canopy-stripe', label: 'a canopy stripe changed to teal', x: 121, y: 332, r: 36 },
    { id: 'spice-count', label: 'the red spice mound is missing', x: 150, y: 446, r: 34 },
    { id: 'rug-diamond', label: 'the rug medallion lost its centre', x: 713, y: 431, r: 34 },
  ],
  draw(ctx, on, seed) {
    const rng = createRng(seed || 104);
    ctx.save();
    drawSky(ctx, rng, on);
    drawTower(ctx, on);
    drawBridge(ctx, on);
    drawWater(ctx, rng);
    drawBoat(ctx);
    drawStrings(ctx, on);
    drawSpiceStall(ctx, on);
    drawRugStall(ctx, on);
    drawQuay(ctx);
    // warm window / lantern glints in the air
    fourPointStar(ctx, 470, 190, 5, 'rgba(255,230,170,0.8)', 0.9);
    fourPointStar(ctx, 320, 250, 4, 'rgba(255,200,220,0.7)', 0.8);
    // vignette
    const vg = ctx.createRadialGradient(450, 310, 300, 450, 310, 680);
    vg.addColorStop(0, 'rgba(8,4,20,0)');
    vg.addColorStop(1, 'rgba(8,4,20,0.5)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 900, 620);
    ctx.restore();
  },
};
