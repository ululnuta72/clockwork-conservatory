// art-kit.js — shared painting helpers for every scene.
// All scenes are drawn on a 560x420 logical canvas with flat shapes, soft
// gradients and seeded detail, so both panels render identically except for
// the deliberate differences.

export const W = 560;
export const H = 420;

// Deterministic pseudo-random generator: same seed, same speckles, both panels.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function verticalGradient(ctx, stops, y0 = 0, y1 = H) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function roundedRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// A soft glowing disc: sun, moon, lamp halo.
export function glowDisc(ctx, x, y, r, core, halo) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2);
  g.addColorStop(0, halo);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  circle(ctx, x, y, r, core);
}

export function starField(ctx, seed, count, maxY, color = '#ffffff') {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * W, y = rnd() * maxY, r = 0.7 + rnd() * 1.7;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    circle(ctx, x, y, r, color);
    if (r > 1.9) { // four-point sparkle on the brightest stars
      line(ctx, x - r * 3, y, x + r * 3, y, color, 1);
      line(ctx, x, y - r * 3, x, y + r * 3, color, 1);
    }
  }
  ctx.globalAlpha = 1;
}

export function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 42 * scale, 15 * scale, fill);
  ellipse(ctx, x - 26 * scale, y + 5 * scale, 28 * scale, 12 * scale, fill);
  ellipse(ctx, x + 28 * scale, y + 5 * scale, 30 * scale, 12 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 10 * scale, 26 * scale, 14 * scale, fill);
}

export function pineTree(ctx, x, y, h, dark, light) {
  roundedRect(ctx, x - 3, y - h * 0.16, 6, h * 0.16, 2, '#5d3d22');
  for (let i = 0; i < 3; i++) {
    const wHalf = h * (0.30 - i * 0.07);
    const baseY = y - h * 0.10 - i * h * 0.26;
    polygon(ctx, [[x - wHalf, baseY], [x + wHalf, baseY], [x, baseY - h * 0.42]], i % 2 ? light : dark);
  }
}

export function leafyTree(ctx, x, y, r, greens, trunk = '#5d3d22') {
  line(ctx, x, y, x - r * 0.35, y - r * 0.9, trunk, 7);
  line(ctx, x, y, x + r * 0.4, y - r * 1.0, trunk, 6);
  line(ctx, x, y, x, y - r * 1.15, trunk, 8);
  const blobs = [[0, -1.55, 1], [-0.75, -1.2, 0.72], [0.78, -1.25, 0.75], [-0.4, -1.95, 0.66], [0.45, -1.9, 0.7]];
  blobs.forEach(([dx, dy, s], i) => circle(ctx, x + dx * r, y + dy * r, r * s, greens[i % greens.length]));
}

export function leafCluster(ctx, x, y, r, colors, seed) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * r;
    ellipse(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72,
      7 + rnd() * 9, 4 + rnd() * 5, colors[i % colors.length], a);
  }
}

export function flowerBed(ctx, x, y, w, colors, seed, count = 34) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const fx = x + rnd() * w, fy = y + rnd() * 16;
    line(ctx, fx, fy + 8, fx, fy, '#2e7d46', 1.6);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 3, colors[i % colors.length]);
    }
    circle(ctx, fx, fy, 2.2, '#ffe9b8');
  }
}

export function gear(ctx, x, y, r, teeth, fill, hole) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.14, -r * 1.18, r * 0.28, r * 0.34);
    ctx.restore();
  }
  circle(ctx, 0, 0, r, fill);
  circle(ctx, 0, 0, r * 0.62, hole);
  circle(ctx, 0, 0, r * 0.24, fill);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    circle(ctx, Math.cos(a) * r * 0.43, Math.sin(a) * r * 0.43, r * 0.11, fill);
  }
  ctx.restore();
}

export function butterfly(ctx, x, y, scale, wing, spot) {
  ellipse(ctx, x - 9 * scale, y - 5 * scale, 10 * scale, 6 * scale, wing, -0.6);
  ellipse(ctx, x + 9 * scale, y - 5 * scale, 10 * scale, 6 * scale, wing, 0.6);
  ellipse(ctx, x - 7 * scale, y + 5 * scale, 8 * scale, 5 * scale, wing, 0.5);
  ellipse(ctx, x + 7 * scale, y + 5 * scale, 8 * scale, 5 * scale, wing, -0.5);
  circle(ctx, x - 10 * scale, y - 6 * scale, 2.4 * scale, spot);
  circle(ctx, x + 10 * scale, y - 6 * scale, 2.4 * scale, spot);
  ellipse(ctx, x, y, 2.6 * scale, 9 * scale, '#33302e');
  line(ctx, x, y - 8 * scale, x - 6 * scale, y - 15 * scale, '#33302e', 1.4);
  line(ctx, x, y - 8 * scale, x + 6 * scale, y - 15 * scale, '#33302e', 1.4);
}

export function bird(ctx, x, y, scale, fill) {
  ctx.beginPath();
  ctx.arc(x - 7 * scale, y, 7 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.arc(x + 7 * scale, y, 7 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = fill;
  ctx.lineWidth = 2.2 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function litWindow(ctx, x, y, w, h, frame, glass) {
  roundedRect(ctx, x - 2, y - 2, w + 4, h + 4, 3, frame);
  roundedRect(ctx, x, y, w, h, 2, glass);
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 2);
}

export function brickWall(ctx, x, y, w, h, base, mortar, seed) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rnd = seededRandom(seed);
  ctx.strokeStyle = mortar;
  ctx.lineWidth = 1.4;
  const bh = 13, bw = 34;
  for (let row = 0; row * bh < h; row++) {
    const yy = y + row * bh;
    line(ctx, x, yy, x + w, yy, mortar, 1.4);
    const offset = row % 2 ? bw / 2 : 0;
    for (let bx = x + offset; bx < x + w; bx += bw) line(ctx, bx, yy, bx, Math.min(yy + bh, y + h), mortar, 1.4);
  }
  for (let i = 0; i < w * h / 900; i++) { // weather speckles
    ctx.globalAlpha = 0.10 + rnd() * 0.14;
    circle(ctx, x + rnd() * w, y + rnd() * h, 2 + rnd() * 5, rnd() > 0.5 ? '#000000' : '#ffffff');
  }
  ctx.globalAlpha = 1;
}

export function roofTiles(ctx, x, y, w, h, colors) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const tw = 22, th = 13;
  for (let row = 0; row * th < h + th; row++) {
    for (let col = -1; col * tw < w + tw; col++) {
      const tx = x + col * tw + (row % 2 ? tw / 2 : 0);
      const ty = y + row * th;
      ctx.beginPath();
      ctx.arc(tx + tw / 2, ty, tw / 2, 0, Math.PI);
      ctx.fillStyle = colors[(row + col + 10) % colors.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function streetLamp(ctx, x, y, h, lit = true) {
  line(ctx, x, y, x, y - h, '#26302e', 5);
  ellipse(ctx, x, y, 10, 4, '#26302e');
  if (lit) glowDisc(ctx, x, y - h - 8, 9, '#ffe9a8', 'rgba(255,214,120,0.55)');
  else circle(ctx, x, y - h - 8, 9, '#5a6660');
  polygon(ctx, [[x - 13, y - h - 14], [x + 13, y - h - 14], [x, y - h - 26]], '#26302e');
  circle(ctx, x, y - h - 27, 3, '#e8b64c');
}

export function catSilhouette(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 15 * scale, 9 * scale, fill);               // body
  circle(ctx, x + 14 * scale, y - 8 * scale, 8 * scale, fill);   // head
  polygon(ctx, [[x + 8 * scale, y - 14 * scale], [x + 11 * scale, y - 22 * scale], [x + 14 * scale, y - 14 * scale]], fill);
  polygon(ctx, [[x + 15 * scale, y - 14 * scale], [x + 19 * scale, y - 22 * scale], [x + 21 * scale, y - 13 * scale]], fill);
  ctx.beginPath();                                                // tail curl
  ctx.arc(x - 16 * scale, y - 8 * scale, 9 * scale, Math.PI * 0.4, Math.PI * 1.5);
  ctx.strokeStyle = fill;
  ctx.lineWidth = 4.5 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
  line(ctx, x + 8 * scale, y + 6 * scale, x + 8 * scale, y + 12 * scale, fill, 4 * scale);
  line(ctx, x - 8 * scale, y + 6 * scale, x - 8 * scale, y + 12 * scale, fill, 4 * scale);
}

export function sailBoat(ctx, x, y, scale, hull, sail, flag) {
  polygon(ctx, [[x - 34 * scale, y], [x + 38 * scale, y], [x + 26 * scale, y + 15 * scale], [x - 22 * scale, y + 15 * scale]], hull);
  line(ctx, x, y, x, y - 62 * scale, '#5d3d22', 3.5 * scale);
  polygon(ctx, [[x + 3 * scale, y - 60 * scale], [x + 3 * scale, y - 6 * scale], [x + 32 * scale, y - 6 * scale]], sail);
  polygon(ctx, [[x - 3 * scale, y - 54 * scale], [x - 3 * scale, y - 6 * scale], [x - 26 * scale, y - 6 * scale]], sail);
  polygon(ctx, [[x, y - 62 * scale], [x + 16 * scale, y - 57 * scale], [x, y - 52 * scale]], flag);
  circle(ctx, x - 14 * scale, y + 7 * scale, 3.4 * scale, '#ffe9b8');
  circle(ctx, x + 2 * scale, y + 7 * scale, 3.4 * scale, '#ffe9b8');
  circle(ctx, x + 18 * scale, y + 7 * scale, 3.4 * scale, '#ffe9b8');
}

export function waves(ctx, y0, seed, color, count = 46) {
  const rnd = seededRandom(seed);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = rnd() * W, y = y0 + rnd() * (H - y0 - 8), len = 14 + rnd() * 30;
    ctx.globalAlpha = 0.16 + rnd() * 0.4;
    ctx.lineWidth = 2 + rnd() * 2;
    ctx.beginPath();
    ctx.arc(x, y, len / 2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function grassTufts(ctx, y0, seed, colors, count = 70) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * W, y = y0 + rnd() * (H - y0 - 4), h = 7 + rnd() * 11;
    const c = colors[i % colors.length];
    line(ctx, x, y, x - 3, y - h, c, 1.8);
    line(ctx, x, y, x, y - h - 3, c, 1.8);
    line(ctx, x, y, x + 3, y - h, c, 1.8);
  }
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors, flags = 9) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = 'rgba(40,30,20,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const mt = 1 - t;
    const px = mt * mt * x1 + 2 * mt * t * ((x1 + x2) / 2) + t * t * x2;
    const py = mt * mt * y1 + 2 * mt * t * (Math.max(y1, y2) + sag) + t * t * y2;
    polygon(ctx, [[px - 9, py], [px + 9, py], [px, py + 17]], colors[i % colors.length]);
  }
}

export function signBoard(ctx, x, y, w, h, board, text, ink, fontPx = 17) {
  roundedRect(ctx, x, y, w, h, 6, board);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 4);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `bold ${fontPx}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}

export function clockFace(ctx, x, y, r, hourAngle, minuteAngle, rim = '#b9822e') {
  circle(ctx, x, y, r + 4, rim);
  circle(ctx, x, y, r, '#fff6dd');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8,
      x + Math.sin(a) * r * 0.93, y - Math.cos(a) * r * 0.93, '#4a2f10', i % 3 ? 2 : 3.4);
  }
  line(ctx, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#33302e', 4.5);
  line(ctx, x, y, x + Math.sin(minuteAngle) * r * 0.78, y - Math.cos(minuteAngle) * r * 0.78, '#33302e', 3);
  circle(ctx, x, y, 4, rim);
}
