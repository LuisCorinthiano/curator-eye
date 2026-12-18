// Twinspot Atelier scene code reused from TWINSPOT v3. Original TWINSPOT code, (c) 2026 Luis Corinthiano, MIT License.
// Canvas drawing helpers shared by all twelve painted scenes (logical 900x620 space).

export function createRng(seed) {
  let s = (seed | 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, fill) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, stroke, lw = 2) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
}

export function circle(ctx, x, y, r, fill = null, stroke = null, lw = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function ellipse(ctx, x, y, rx, ry, fill = null, stroke = null, lw = 2, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function polygon(ctx, pts, fill = null, stroke = null, lw = 2) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, color, lw = 2, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = cap;
  ctx.stroke();
}

export function path(ctx, pts, color, lw = 2, cap = 'round', close = false) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  if (close) ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([stop, color]) => g.addColorStop(stop, color));
  return g;
}

export function radial(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([stop, color]) => g.addColorStop(stop, color));
  return g;
}

export function glow(ctx, x, y, r, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function starPath(ctx, cx, cy, points, outer, inner, rot = -Math.PI / 2) {
  ctx.beginPath();
  const n = points * 2;
  for (let i = 0; i < n; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function star(ctx, cx, cy, points, outer, inner, fill, stroke = null, lw = 2, rot = -Math.PI / 2) {
  starPath(ctx, cx, cy, points, outer, inner, rot);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function text(ctx, str, x, y, opts = {}) {
  const {
    size = 14, weight = 'bold', fill = '#ffffff', align = 'center', baseline = 'middle',
    font = 'Georgia, "Times New Roman", serif', stroke = null, lw = 3, alpha = 1,
  } = opts;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = 'round';
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Scatter small deterministic flecks (stars, crumbs, bubbles, snow). */
export function flecks(ctx, rng, count, x, y, w, h, rMin, rMax, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const r = rMin + rng() * (rMax - rMin);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function fourPointStar(ctx, cx, cy, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
  ctx.fill();
  ctx.restore();
}

export function cloud(ctx, x, y, scale, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 26 * scale, 0, Math.PI * 2);
  ctx.arc(x + 30 * scale, y - 14 * scale, 32 * scale, 0, Math.PI * 2);
  ctx.arc(x + 68 * scale, y - 4 * scale, 26 * scale, 0, Math.PI * 2);
  ctx.arc(x + 94 * scale, y + 8 * scale, 20 * scale, 0, Math.PI * 2);
  ctx.arc(x + 40 * scale, y + 12 * scale, 28 * scale, 0, Math.PI * 2);
  ctx.rect(x - 6 * scale, y + 4 * scale, 104 * scale, 24 * scale);
  ctx.fill();
  ctx.restore();
}

export function brickPattern(ctx, x, y, w, h, brick, mortar, rowH = 18, brickW = 42, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = mortar;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = brick;
  let row = 0;
  for (let ry = y; ry < y + h; ry += rowH) {
    const offset = row % 2 === 0 ? 0 : brickW / 2;
    for (let bx = x - offset; bx < x + w; bx += brickW) {
      const bx0 = Math.max(x, bx);
      const bx1 = Math.min(x + w, bx + brickW - 2);
      if (bx1 > bx0) ctx.fillRect(bx0, ry, bx1 - bx0, rowH - 2);
    }
    row += 1;
  }
  ctx.restore();
}

export function stringLights(ctx, x1, y1, x2, y2, sag, count, colors, radius = 6, lit = () => true) {
  ctx.save();
  // wire
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2);
  ctx.strokeStyle = 'rgba(20,16,24,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const mx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const my = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag * 2) + t * t * y2;
    const on = lit(i);
    const col = colors[i % colors.length];
    if (on) {
      glow(ctx, mx, my + radius * 0.7, radius * 4.2, col, 0.28);
    }
    circle(ctx, mx, my + radius * 0.7, radius, on ? col : '#3a3f52', 'rgba(0,0,0,0.35)', 1.2);
    if (on) circle(ctx, mx - radius * 0.28, my + radius * 0.45, radius * 0.3, 'rgba(255,255,255,0.55)');
  }
  ctx.restore();
}
