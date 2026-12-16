// scenes-glass-and-sea.js — Scene 1 (clockwork conservatory) and Scene 3
// (coral lighthouse bay). Each painter receives the set of difference ids
// that are "changed" in the right-hand panel; the left panel passes an
// empty set, so one painter produces both pictures.

import {
  W, H, verticalGradient, circle, ellipse, roundedRect, polygon, line,
  glowDisc, starField, cloud, leafCluster, flowerBed, gear, butterfly,
  bird, litWindow, streetLamp, catSilhouette, sailBoat, waves, grassTufts,
  bunting, signBoard, clockFace, seededRandom,
} from './art-kit.js';

/* ------------------------------------------------------------------ */
/* Scene 1 — The Clockwork Conservatory                               */
/* ------------------------------------------------------------------ */

function paintConservatoryGlass(ctx) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#a8dcC8'], [0.45, '#d9f2d9'], [1, '#f7ecc8']]);
  ctx.fillRect(0, 0, W, H);
  glowDisc(ctx, 470, 58, 26, '#fff3c4', 'rgba(255,230,150,0.5)');
  cloud(ctx, 120, 52, 0.8, 'rgba(255,255,255,0.75)');
  cloud(ctx, 330, 36, 0.6, 'rgba(255,255,255,0.65)');
  // distant garden hills seen through the glass
  ellipse(ctx, 90, 250, 190, 90, '#8fce9e');
  ellipse(ctx, 470, 255, 200, 95, '#7cc491');
  ellipse(ctx, 280, 275, 230, 85, '#69b57f');
  // glass dome ribs
  ctx.strokeStyle = 'rgba(38,92,74,0.85)';
  for (let i = 0; i <= 8; i++) {
    const x = 20 + i * 65;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 300);
    ctx.quadraticCurveTo(280 + (x - 280) * 0.35, -60, 280, 26);
    ctx.stroke();
  }
  for (const [ry, sag] of [[70, 26], [130, 34], [195, 40], [262, 44]]) {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, ry + sag);
    ctx.quadraticCurveTo(280, ry - sag, W, ry + sag);
    ctx.stroke();
  }
  // pale glass shine
  polygon(ctx, [[70, 0], [170, 0], [60, 300], [0, 300]], 'rgba(255,255,255,0.13)');
  polygon(ctx, [[390, 0], [440, 0], [350, 300], [315, 300]], 'rgba(255,255,255,0.10)');
}

function paintConservatoryFloor(ctx) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#5da873'], [1, '#2f6b45']], 292, H);
  ctx.fillRect(0, 292, W, H - 292);
  // stone path to the fountain
  polygon(ctx, [[238, 420], [322, 420], [296, 330], [264, 330]], '#d8c9a3');
  const rnd = seededRandom(41);
  for (let i = 0; i < 26; i++) {
    const t = rnd();
    ellipse(ctx, 252 + rnd() * 56 - t * 6, 336 + t * 78, 7 + rnd() * 8, 3.5 + rnd() * 3,
      i % 2 ? '#c4b28a' : '#e6d9b8');
  }
  grassTufts(ctx, 306, 7, ['#2e7d46', '#43a35e', '#7cc491'], 80);
}

function paintFountain(ctx, changed) {
  ellipse(ctx, 280, 348, 74, 17, '#8a6a3b');
  ellipse(ctx, 280, 343, 74, 17, '#c9a35f');
  ellipse(ctx, 280, 342, 62, 13, '#7fd4e8');
  ellipse(ctx, 280, 340, 44, 8, '#aee6f2');
  roundedRect(ctx, 271, 292, 18, 48, 6, '#c9a35f');
  ellipse(ctx, 280, 294, 34, 9, '#c9a35f');
  ellipse(ctx, 280, 292, 27, 7, '#7fd4e8');
  // arcing water jets
  ctx.strokeStyle = 'rgba(190,240,255,0.9)';
  ctx.lineWidth = 3;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(280, 268);
    ctx.quadraticCurveTo(280 + dir * 34, 282, 280 + dir * 46, 338);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(280, 268);
    ctx.quadraticCurveTo(280 + dir * 18, 286, 280 + dir * 24, 292);
    ctx.stroke();
  }
  line(ctx, 280, 268, 280, 240, 'rgba(190,240,255,0.95)', 3.5);
  // the golden orb crowning the fountain — one of the differences
  glowDisc(ctx, 280, 232, 11, changed.has('fountain-orb') ? '#c86dd7' : '#ffd75e',
    changed.has('fountain-orb') ? 'rgba(200,109,215,0.45)' : 'rgba(255,215,94,0.5)');
  // koi shapes under the surface
  ellipse(ctx, 248, 343, 9, 3.4, '#ff9a4d', 0.3);
  ellipse(ctx, 312, 341, 8, 3.2, '#ff7a59', -0.25);
}

function paintConservatoryPlants(ctx, changed) {
  // big leafy banks left and right
  leafCluster(ctx, 66, 300, 62, ['#1d6b41', '#2e9e62', '#43a35e', '#7cc491'], 11);
  leafCluster(ctx, 494, 302, 64, ['#1d6b41', '#2e9e62', '#43a35e', '#7cc491'], 12);
  leafCluster(ctx, 150, 322, 42, ['#2e7d46', '#43a35e', '#8fce9e'], 13);
  leafCluster(ctx, 412, 324, 42, ['#2e7d46', '#43a35e', '#8fce9e'], 14);
  // palm fronds framing the top corners
  for (const [x, dir] of [[6, 1], [554, -1]]) {
    for (let i = 0; i < 5; i++) {
      const a = (0.25 + i * 0.3) * dir;
      ctx.beginPath();
      ctx.moveTo(x, 96);
      ctx.quadraticCurveTo(x + Math.sin(a) * 90, 96 - Math.cos(a) * 70 + 26,
        x + Math.sin(a) * 128, 96 - Math.cos(a) * 62 + 74);
      ctx.strokeStyle = i % 2 ? '#2e7d46' : '#43a35e';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  flowerBed(ctx, 18, 372, 170, ['#ff6b81', '#ffd75e', '#c86dd7', '#ff9a4d'], 21, 40);
  flowerBed(ctx, 378, 372, 168, ['#ff6b81', '#ffd75e', '#7fd4e8', '#ff9a4d'], 22, 40);
  // terracotta pots along the path; the left one changes colour
  for (const [x, pot] of [[196, changed.has('flower-pot') ? '#3f7fbf' : '#c85a32'], [348, '#c85a32']]) {
    polygon(ctx, [[x - 17, 368], [x + 17, 368], [x + 12, 398], [x - 12, 398]], pot);
    roundedRect(ctx, x - 19, 360, 38, 10, 3, pot);
    leafCluster(ctx, x, 348, 20, ['#2e9e62', '#43a35e', '#ff6b81'], x);
  }
  // watering can by the right bed
  roundedRect(ctx, 430, 386, 30, 20, 5, '#7a8b99');
  line(ctx, 430, 392, 414, 382, '#7a8b99', 6);
  circle(ctx, 412, 380, 6, '#5d6d79');
  ctx.beginPath();
  ctx.arc(445, 386, 11, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#5d6d79';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function paintConservatoryMachines(ctx, changed) {
  // the great brass gear, top left — its metal changes
  gear(ctx, 86, 108, 42, 12, changed.has('brass-gear') ? '#c86a4a' : '#d9a441', '#eaf6e3');
  gear(ctx, 150, 70, 24, 10, '#b9822e', '#eaf6e3');
  gear(ctx, 478, 196, 30, 11, '#d9a441', '#dff0da');
  gear(ctx, 70, 208, 22, 9, '#b9822e', '#dff0da');
  // hanging lanterns on chains; the right one goes dark
  for (const [x, y, id] of [[196, 96, null], [364, 84, null], [452, 128, 'hanging-lantern']]) {
    line(ctx, x, 0, x, y - 16, 'rgba(38,92,74,0.8)', 2.5);
    const lit = !(id && changed.has(id));
    if (lit) glowDisc(ctx, x, y, 12, '#ffe9a8', 'rgba(255,214,120,0.5)');
    else circle(ctx, x, y, 12, '#8b9a90');
    ctx.strokeStyle = '#5d3d12';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, x - 13, y, x + 13, y, '#5d3d12', 2);
    polygon(ctx, [[x - 10, y - 12], [x + 10, y - 12], [x, y - 22]], '#5d3d12');
  }
  // the conservatory clock — its hands move
  const moved = changed.has('conservatory-clock');
  clockFace(ctx, 280, 104, 34, moved ? 5.6 : 3.55, moved ? 0.5 : 2.4);
  line(ctx, 280, 0, 280, 66, 'rgba(38,92,74,0.8)', 3);
  // bunting under the dome
  bunting(ctx, 96, 176, 250, 150, 30, ['#ff6b81', '#ffd75e', '#43a35e', '#7fd4e8'], 7);
  bunting(ctx, 312, 150, 466, 178, 30, ['#ffd75e', '#c86dd7', '#ff9a4d', '#43a35e'], 7);
}

export const conservatoryScene = {
  id: 'conservatory',
  name: 'The Clockwork Conservatory',
  subtitle: 'Brass gears, glass light, one very smug cat',
  seconds: 165,
  differences: [
    { id: 'conservatory-clock', x: 280, y: 104, r: 42, label: 'The clock tells a different time' },
    { id: 'butterfly-wings', x: 128, y: 212, r: 34, label: 'The butterfly changed its wings' },
    { id: 'hanging-lantern', x: 452, y: 128, r: 34, label: 'A hanging lantern went dark' },
    { id: 'bench-cat', x: 452, y: 330, r: 40, label: 'The cat left the bench' },
    { id: 'fountain-orb', x: 280, y: 232, r: 32, label: 'The fountain orb turned violet' },
    { id: 'brass-gear', x: 86, y: 108, r: 52, label: 'The great gear is copper now' },
    { id: 'flower-pot', x: 196, y: 378, r: 36, label: 'A flower pot turned blue' },
    { id: 'dome-bird', x: 386, y: 60, r: 32, label: 'A bird slipped out of the dome' },
  ],
  paint(ctx, changed) {
    paintConservatoryGlass(ctx);
    if (!changed.has('dome-bird')) bird(ctx, 386, 60, 1.5, '#265c4a');
    bird(ctx, 330, 86, 1.1, '#3f7a63');
    paintConservatoryMachines(ctx, changed);
    paintConservatoryFloor(ctx);
    paintConservatoryPlants(ctx, changed);
    paintFountain(ctx, changed);
    // bench with the resident cat
    roundedRect(ctx, 416, 344, 78, 9, 3, '#7a4a26');
    roundedRect(ctx, 420, 320, 70, 8, 3, '#8a5a30');
    line(ctx, 426, 353, 426, 372, '#5d3d22', 5);
    line(ctx, 486, 353, 486, 372, '#5d3d22', 5);
    if (!changed.has('bench-cat')) catSilhouette(ctx, 452, 334, 1.05, '#33302e');
    // butterfly over the left flower bed — wings change colour
    const wing = changed.has('butterfly-wings') ? '#9b59d0' : '#ff8c42';
    butterfly(ctx, 128, 212, 1.35, wing, '#fff3c4');
    butterfly(ctx, 428, 238, 0.95, '#4db6d9', '#ffffff');
    butterfly(ctx, 210, 150, 0.8, '#ffd75e', '#c85a32');
  },
};

/* ------------------------------------------------------------------ */
/* Scene 3 — Coral Lighthouse Bay                                     */
/* ------------------------------------------------------------------ */

function paintBaySkyAndSea(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#3b4a8f'], [0.42, '#c65d7b'], [0.62, '#ff9a5c'], [0.72, '#ffc46b']], 0, 300);
  ctx.fillRect(0, 0, W, 300);
  glowDisc(ctx, 150, 252, 34, '#ffe3a3', 'rgba(255,180,100,0.55)');
  cloud(ctx, 90, 70, 1.0, 'rgba(255,190,170,0.55)');
  cloud(ctx, 300, 48, 0.75, 'rgba(255,205,180,0.5)');
  cloud(ctx, 492, 92, 0.85, 'rgba(255,190,170,0.5)');
  starField(ctx, 31, 40, 110, '#ffe9d2');
  // sea
  ctx.fillStyle = verticalGradient(ctx, [[0, '#e88a5c'], [0.25, '#7a6aa8'], [1, '#2e4a7a']], 292, H);
  ctx.fillRect(0, 292, W, H - 292);
  // sun path on the water
  const rnd = seededRandom(9);
  for (let i = 0; i < 30; i++) {
    const y = 298 + rnd() * 112;
    const spread = 12 + (y - 292) * 0.55;
    ctx.globalAlpha = 0.25 + rnd() * 0.5;
    roundedRect(ctx, 150 - spread + rnd() * spread * 2, y, 14 + rnd() * 26, 3.4, 2, '#ffd98a');
  }
  ctx.globalAlpha = 1;
  waves(ctx, 300, 5, '#cfe8ff', 40);
  // headland silhouettes
  polygon(ctx, [[0, 292], [0, 238], [70, 252], [128, 292]], '#4a3a63');
  polygon(ctx, [[560, 292], [560, 226], [486, 244], [430, 292]], '#42335a');
  if (!changed.has('bay-gull')) { bird(ctx, 238, 96, 1.5, '#2e2a4a'); }
  bird(ctx, 292, 72, 1.15, '#2e2a4a');
  bird(ctx, 196, 128, 1.0, '#453a63');
}

function paintLighthouse(ctx, changed) {
  const x = 448;
  // rocky island
  polygon(ctx, [[386, 356], [420, 316], [478, 310], [522, 340], [530, 372], [392, 376]], '#5a4a63');
  polygon(ctx, [[420, 316], [478, 310], [500, 338], [440, 344]], '#6e5c78');
  ellipse(ctx, 452, 374, 74, 10, 'rgba(255,255,255,0.28)');
  // tower with coral bands; one band changes colour
  const bands = ['#fff3e0', '#e85d4d', '#fff3e0', changed.has('lighthouse-band') ? '#3f7fbf' : '#e85d4d', '#fff3e0'];
  bands.forEach((color, i) => {
    const y0 = 316 - (i + 1) * 34;
    const wTop = 34 - i * 2.4, wBot = 34 - (i - 1) * 2.4;
    polygon(ctx, [[x - wBot, y0 + 34], [x + wBot, y0 + 34], [x + wTop, y0], [x - wTop, y0]], color);
  });
  // door and windows; the top window goes dark
  roundedRect(ctx, x - 10, 282, 20, 34, 8, changed.has('lighthouse-door') ? '#2e7d46' : '#7a3b2e');
  circle(ctx, x + 5, 300, 2.6, '#ffd75e');
  litWindow(ctx, x - 8, 238, 16, 20, '#5a4a63', '#ffe9a8');
  litWindow(ctx, x - 8, 196, 16, 20, '#5a4a63', changed.has('lighthouse-window') ? '#3a3a55' : '#ffe9a8');
  // lamp room and roof
  roundedRect(ctx, x - 20, 140, 40, 8, 3, '#33302e');
  roundedRect(ctx, x - 15, 112, 30, 30, 4, '#ffe9a8');
  glowDisc(ctx, x, 127, 10, '#fff6c8', 'rgba(255,233,168,0.65)');
  line(ctx, x - 15, 112, x - 15, 142, '#33302e', 3);
  line(ctx, x + 15, 112, x + 15, 142, '#33302e', 3);
  line(ctx, x, 112, x, 142, '#33302e', 2.5);
  polygon(ctx, [[x - 24, 114], [x + 24, 114], [x, 82]], '#c0392b');
  line(ctx, x, 82, x, 62, '#33302e', 3);
  // pennant flag — changes colour
  polygon(ctx, [[x, 62], [x + 30, 69], [x, 77]], changed.has('lighthouse-flag') ? '#43a35e' : '#ffd75e');
  // light beam sweeping left over the bay
  polygon(ctx, [[x - 12, 118], [x - 12, 138], [120, 210], [120, 150]], 'rgba(255,240,180,0.20)');
}

function paintBayBoatsAndShore(ctx, changed) {
  // two sailboats; the near one's flag changes colour
  sailBoat(ctx, 258, 330, 1.05, '#7a3b2e', '#fff6dd', changed.has('boat-flag') ? '#9b59d0' : '#e85d4d');
  sailBoat(ctx, 96, 316, 0.72, '#2e4a7a', '#ffe3ec', '#ffd75e');
  ellipse(ctx, 258, 352, 52, 6, 'rgba(255,255,255,0.30)');
  ellipse(ctx, 96, 332, 38, 5, 'rgba(255,255,255,0.25)');
  // striped buoy — it can vanish
  if (!changed.has('bay-buoy')) {
    polygon(ctx, [[338, 386], [362, 386], [356, 362], [344, 362]], '#e85d4d');
    roundedRect(ctx, 341, 370, 18, 7, 2, '#fff6dd');
    circle(ctx, 350, 358, 5, '#ffd75e');
    ellipse(ctx, 350, 390, 20, 4, 'rgba(255,255,255,0.35)');
  }
  // shore cottages on the left headland; one window goes dark
  for (const [x, y, wall, roof, id] of [
    [26, 232, '#f2d8b3', '#c0392b', null],
    [86, 248, '#d8e6f2', '#3f5a8f', 'cottage-window'],
  ]) {
    roundedRect(ctx, x, y, 52, 40, 3, wall);
    polygon(ctx, [[x - 6, y + 2], [x + 58, y + 2], [x + 26, y - 24]], roof);
    roundedRect(ctx, x + 36, y - 20, 9, 18, 2, '#8a7a6a');
    const dark = id && changed.has(id);
    litWindow(ctx, x + 8, y + 12, 15, 16, '#5d3d22', dark ? '#3a3a55' : '#ffe9a8');
    roundedRect(ctx, x + 31, y + 14, 14, 26, 5, '#7a4a26');
  }
  streetLamp(ctx, 158, 300, 52);
  // crab on the foreground rock — it can scuttle away
  polygon(ctx, [[28, 420], [52, 384], [118, 380], [150, 420]], '#4a3a63');
  if (!changed.has('shore-crab')) {
    ellipse(ctx, 92, 382, 15, 9, '#e85d4d');
    circle(ctx, 72, 374, 8, '#e85d4d');
    circle(ctx, 112, 374, 8, '#e85d4d');
    circle(ctx, 86, 374, 3, '#33302e');
    circle(ctx, 98, 374, 3, '#33302e');
    for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) {
      line(ctx, 92 + dir * 12, 386 + i * 2, 92 + dir * (24 + i * 3), 392 + i * 3, '#c0392b', 3);
    }
  }
  signBoard(ctx, 176, 384, 108, 30, '#5d3d22', 'CORAL BAY', '#ffe9b8', 16);
  line(ctx, 192, 414, 192, 420, '#5d3d22', 5);
  line(ctx, 268, 414, 268, 420, '#5d3d22', 5);
}

export const lighthouseScene = {
  id: 'lighthouse',
  name: 'Coral Lighthouse Bay',
  subtitle: 'Sunset, sailboats, and a crab with somewhere to be',
  seconds: 180,
  differences: [
    { id: 'lighthouse-band', x: 448, y: 231, r: 40, label: 'A lighthouse band turned blue' },
    { id: 'lighthouse-flag', x: 462, y: 70, r: 34, label: 'The pennant changed colour' },
    { id: 'lighthouse-window', x: 448, y: 206, r: 32, label: 'The top window went dark' },
    { id: 'lighthouse-door', x: 448, y: 298, r: 34, label: 'The lighthouse door turned green' },
    { id: 'boat-flag', x: 266, y: 268, r: 36, label: 'The sailboat flag turned violet' },
    { id: 'bay-buoy', x: 350, y: 374, r: 36, label: 'The buoy drifted away' },
    { id: 'cottage-window', x: 101, y: 268, r: 32, label: 'A cottage window went dark' },
    { id: 'bay-gull', x: 238, y: 96, r: 34, label: 'A gull flew off' },
    { id: 'shore-crab', x: 92, y: 382, r: 38, label: 'The crab scuttled away' },
  ],
  paint(ctx, changed) {
    paintBaySkyAndSea(ctx, changed);
    paintLighthouse(ctx, changed);
    paintBayBoatsAndShore(ctx, changed);
  },
};
