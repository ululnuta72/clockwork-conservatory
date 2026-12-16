// scenes-sky-and-sand.js — Scene 5 (sky-harbor airships) and Scene 6
// (desert observatory), the two hardest hunts. One painter per scene;
// the changed set marks the right-hand panel's differences.

import {
  W, H, verticalGradient, circle, ellipse, roundedRect, polygon, line,
  glowDisc, starField, cloud, pineTree, leafyTree, litWindow, streetLamp,
  bird, bunting, signBoard, seededRandom, grassTufts,
} from './art-kit.js';

/* ------------------------------------------------------------------ */
/* Scene 5 — The Sky-Harbor                                           */
/* ------------------------------------------------------------------ */

function airship(ctx, x, y, scale, stripeA, stripeB, changed, ids) {
  // balloon envelope with vertical stripes
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, 86 * scale, 40 * scale, 0, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? stripeB : stripeA;
    ctx.fillRect(x - 86 * scale + i * 20 * scale, y - 42 * scale, 20 * scale, 84 * scale);
  }
  ellipse(ctx, x - 30 * scale, y - 16 * scale, 40 * scale, 16 * scale, 'rgba(255,255,255,0.35)', -0.25);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(x, y, 86 * scale, 40 * scale, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(60,40,30,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // tail fins
  polygon(ctx, [[x - 78 * scale, y - 6 * scale], [x - 108 * scale, y - 34 * scale], [x - 100 * scale, y + 2 * scale]], stripeB);
  polygon(ctx, [[x - 78 * scale, y + 8 * scale], [x - 106 * scale, y + 34 * scale], [x - 98 * scale, y - 2 * scale]], stripeA);
  // rigging and gondola
  line(ctx, x - 44 * scale, y + 32 * scale, x - 30 * scale, y + 58 * scale, '#5d3d22', 2.4);
  line(ctx, x + 44 * scale, y + 32 * scale, x + 30 * scale, y + 58 * scale, '#5d3d22', 2.4);
  line(ctx, x, y + 40 * scale, x, y + 58 * scale, '#5d3d22', 2.4);
  roundedRect(ctx, x - 42 * scale, y + 58 * scale, 84 * scale, 26 * scale, 10 * scale, '#7a4a26');
  roundedRect(ctx, x - 42 * scale, y + 58 * scale, 84 * scale, 8 * scale, 4 * scale, '#96602f');
  for (let i = 0; i < 4; i++) {
    litWindow(ctx, x - 32 * scale + i * 19 * scale, y + 68 * scale, 12 * scale, 11 * scale, '#5d3d22', '#ffe9a8');
  }
  // propeller at the stern — it can go missing
  if (!ids.propeller || !changed.has(ids.propeller)) {
    ellipse(ctx, x - 52 * scale, y + 70 * scale, 5 * scale, 20 * scale, '#c9a35f', 0.5);
    ellipse(ctx, x - 52 * scale, y + 70 * scale, 5 * scale, 20 * scale, '#a87f3d', -0.9);
    circle(ctx, x - 52 * scale, y + 70 * scale, 5 * scale, '#5d3d22');
  }
  // pennant on the nose — it can change colour
  line(ctx, x + 84 * scale, y - 4 * scale, x + 96 * scale, y - 20 * scale, '#5d3d22', 2.4);
  polygon(ctx, [[x + 96 * scale, y - 20 * scale], [x + 118 * scale, y - 14 * scale], [x + 96 * scale, y - 7 * scale]],
    ids.pennant && changed.has(ids.pennant) ? '#43a35e' : '#e85d4d');
}

function floatingIsland(ctx, x, y, scale, changed, waterfallId) {
  polygon(ctx, [[x - 78 * scale, y], [x + 78 * scale, y], [x + 30 * scale, y + 52 * scale], [x, y + 78 * scale], [x - 34 * scale, y + 50 * scale]], '#7a5a44');
  polygon(ctx, [[x - 78 * scale, y], [x + 78 * scale, y], [x + 58 * scale, y + 16 * scale], [x - 58 * scale, y + 16 * scale]], '#8a6a50');
  ellipse(ctx, x, y, 82 * scale, 15 * scale, '#43a35e');
  ellipse(ctx, x - 20 * scale, y - 4 * scale, 46 * scale, 11 * scale, '#57b96e');
  // waterfall spilling off the edge — it can dry up
  if (!waterfallId || !changed.has(waterfallId)) {
    const g = verticalGradient(ctx, [[0, 'rgba(160,225,255,0.9)'], [1, 'rgba(160,225,255,0)']], y, y + 92 * scale);
    ctx.fillStyle = g;
    ctx.fillRect(x + 52 * scale, y + 4 * scale, 11 * scale, 92 * scale);
    ellipse(ctx, x + 57 * scale, y + 98 * scale, 20 * scale, 5 * scale, 'rgba(200,240,255,0.5)');
  }
}

function paintSkyHarbor(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#7fb2e0'], [0.5, '#c9d9f2'], [0.78, '#ffe3c2'], [1, '#ffd9a8']]);
  ctx.fillRect(0, 0, W, H);
  glowDisc(ctx, 86, 66, 30, '#fff3c4', 'rgba(255,230,150,0.55)');
  cloud(ctx, 200, 58, 1.0, 'rgba(255,255,255,0.9)');
  cloud(ctx, 470, 44, 0.8, 'rgba(255,255,255,0.85)');
  cloud(ctx, 90, 356, 1.25, 'rgba(255,255,255,0.92)');
  cloud(ctx, 300, 392, 1.4, 'rgba(255,250,240,0.95)');
  cloud(ctx, 500, 362, 1.15, 'rgba(255,255,255,0.9)');
  cloud(ctx, 392, 322, 0.8, 'rgba(255,255,255,0.75)');

  // distant small airship — it can sail away
  if (!changed.has('far-airship')) {
    airship(ctx, 452, 118, 0.42, '#7fd4e8', '#fff6dd', changed, {});
  }
  // hero airship; its stripes can change colour
  const stripeB = changed.has('airship-stripes') ? '#3f7fbf' : '#e85d4d';
  airship(ctx, 238, 132, 1.12, '#fff6dd', stripeB, changed,
    { propeller: 'airship-propeller', pennant: 'airship-pennant' });

  // left island with the harbor tower; its window can go dark
  floatingIsland(ctx, 104, 288, 0.95, changed, null);
  roundedRect(ctx, 78, 196, 46, 84, 6, '#e8dcc2');
  polygon(ctx, [[70, 200], [132, 200], [101, 162]], '#c0392b');
  litWindow(ctx, 90, 214, 22, 26, '#7a4a26', changed.has('tower-window') ? '#3a3a55' : '#ffe9a8');
  roundedRect(ctx, 92, 250, 18, 30, 8, '#7a4a26');
  line(ctx, 101, 162, 101, 140, '#5d3d22', 3);
  polygon(ctx, [[101, 140], [126, 146], [101, 153]], '#ffd75e');
  pineTree(ctx, 48, 292, 62, '#1d5c3a', '#2e7d46');
  pineTree(ctx, 156, 294, 48, '#1d5c3a', '#2e7d46');
  // banner between tower and a mooring post — it can change colour
  line(ctx, 196, 300, 196, 238, '#5d3d22', 5);
  const banner = changed.has('harbor-banner') ? '#9b59d0' : '#e8b64c';
  bunting(ctx, 124, 224, 196, 242, 16, [banner, '#fff6dd', banner, '#e85d4d'], 5);

  // right island with a cottage and tree; its waterfall can dry up
  floatingIsland(ctx, 446, 300, 1.0, changed, 'island-waterfall');
  roundedRect(ctx, 404, 250, 58, 44, 4, '#f2d8b3');
  polygon(ctx, [[396, 254], [470, 254], [433, 224]], '#7a4a8f');
  litWindow(ctx, 414, 264, 17, 19, '#5d3d22', '#ffe9a8');
  roundedRect(ctx, 440, 266, 15, 28, 6, '#7a4a26');
  leafyTree(ctx, 502, 300, 30, ['#2e9e62', '#43a35e', '#7cc491']);
  // mooring rope from hero ship down to the post — it can be cast off
  if (!changed.has('mooring-rope')) {
    ctx.beginPath();
    ctx.moveTo(196, 240);
    ctx.quadraticCurveTo(216, 206, 232, 196);
    ctx.strokeStyle = 'rgba(93,61,34,0.85)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  // birds riding the thermals; one can leave
  if (!changed.has('sky-bird')) bird(ctx, 356, 64, 1.4, '#3a4a6b');
  bird(ctx, 402, 92, 1.05, '#3a4a6b');
  bird(ctx, 140, 96, 0.95, '#5a6a8f');
  // tiny hot-air balloon far below — it can sink out of sight
  if (!changed.has('tiny-balloon')) {
    circle(ctx, 316, 330, 17, '#c86dd7');
    polygon(ctx, [[302, 342], [330, 342], [324, 354], [308, 354]], '#7a4a26');
    line(ctx, 304, 340, 310, 352, '#5d3d22', 1.8);
    line(ctx, 328, 340, 322, 352, '#5d3d22', 1.8);
  }
}

export const skyHarborScene = {
  id: 'sky-harbor',
  name: 'The Sky-Harbor',
  subtitle: 'Airships, floating islands, and a rope cast off',
  seconds: 210,
  differences: [
    { id: 'airship-stripes', x: 238, y: 132, r: 66, label: 'The airship stripes turned blue' },
    { id: 'airship-propeller', x: 180, y: 210, r: 36, label: 'The propeller is missing' },
    { id: 'airship-pennant', x: 352, y: 116, r: 38, label: 'The nose pennant turned green' },
    { id: 'far-airship', x: 452, y: 118, r: 52, label: 'The far airship sailed away' },
    { id: 'tower-window', x: 101, y: 227, r: 34, label: 'The tower window went dark' },
    { id: 'harbor-banner', x: 160, y: 238, r: 44, label: 'The harbor banner turned violet' },
    { id: 'island-waterfall', x: 503, y: 348, r: 44, label: 'The island waterfall dried up' },
    { id: 'mooring-rope', x: 214, y: 218, r: 38, label: 'The mooring rope was cast off' },
    { id: 'sky-bird', x: 356, y: 64, r: 34, label: 'A bird left the thermal' },
    { id: 'tiny-balloon', x: 316, y: 340, r: 38, label: 'The tiny balloon sank away' },
  ],
  paint(ctx, changed) {
    paintSkyHarbor(ctx, changed);
  },
};

/* ------------------------------------------------------------------ */
/* Scene 6 — The Desert Observatory                                   */
/* ------------------------------------------------------------------ */

function paintDesertSky(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#1c2348'], [0.45, '#5a3a6b'], [0.72, '#c65d5c'], [1, '#e88a5c']], 0, 300);
  ctx.fillRect(0, 0, W, 300);
  starField(ctx, 123, 130, 190);
  // a little constellation; one star can wink out
  const stars = [[96, 58], [128, 84], [164, 70], [196, 102], [232, 88]];
  ctx.strokeStyle = 'rgba(255,240,200,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  stars.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  stars.forEach(([x, y], i) => {
    if (i === 2 && changed.has('constellation-star')) return;
    glowDisc(ctx, x, y, 3.4, '#fff6c8', 'rgba(255,240,200,0.55)');
  });
  // moon; its phase can change
  glowDisc(ctx, 500, 60, 26, '#fdf3d0', 'rgba(253,243,208,0.4)');
  if (changed.has('desert-moon')) circle(ctx, 514, 52, 22, '#232a52');
  cloud(ctx, 330, 66, 0.8, 'rgba(120,80,120,0.55)');
  cloud(ctx, 120, 150, 0.7, 'rgba(160,100,110,0.45)');
  // mesa silhouettes
  polygon(ctx, [[0, 292], [0, 224], [56, 224], [78, 248], [150, 248], [168, 292]], '#6b3a4a');
  polygon(ctx, [[560, 292], [560, 214], [496, 214], [472, 240], [404, 240], [390, 292]], '#5d3244');
  polygon(ctx, [[0, 224], [56, 224], [62, 234], [0, 234]], '#7d4658');
  polygon(ctx, [[560, 214], [496, 214], [490, 224], [560, 224]], '#6e3d50');
}

function paintObservatory(ctx, changed) {
  // stone base building
  roundedRect(ctx, 196, 238, 168, 84, 8, '#c9a37e');
  const rnd = seededRandom(8);
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.14;
    ellipse(ctx, 204 + rnd() * 152, 246 + rnd() * 68, 9 + rnd() * 10, 5 + rnd() * 4, '#8a6a4a');
  }
  ctx.globalAlpha = 1;
  litWindow(ctx, 216, 262, 24, 30, '#6e4a30', '#ffe9a8');
  litWindow(ctx, 320, 262, 24, 30, '#6e4a30', '#ffe9a8');
  roundedRect(ctx, 266, 272, 28, 50, 10, changed.has('observatory-door') ? '#2e7d46' : '#6e4a30');
  circle(ctx, 288, 298, 3, '#ffd75e');
  // dome with an open slit; the slit can close
  ctx.beginPath();
  ctx.arc(280, 240, 86, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = verticalGradient(ctx, [[0, '#e8e2d2'], [1, '#b8ac92']], 150, 242);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,90,64,0.6)';
  ctx.lineWidth = 2;
  for (const dx of [-56, -28, 28, 56]) {
    ctx.beginPath();
    ctx.arc(280, 240, 86, Math.PI, Math.PI * 2);
    ctx.save();
    ctx.clip();
    line(ctx, 280 + dx, 150, 280 + dx, 242, 'rgba(110,90,64,0.45)', 2);
    ctx.restore();
  }
  roundedRect(ctx, 188, 234, 184, 12, 5, '#8a6a4a');
  if (!changed.has('dome-slit')) {
    polygon(ctx, [[268, 158], [296, 158], [306, 240], [258, 240]], '#232a48');
    // telescope poking out of the slit
    const tilt = 0.45;
    ctx.save();
    ctx.translate(282, 206);
    ctx.rotate(-tilt);
    roundedRect(ctx, -11, -86, 22, 92, 8, '#b9822e');
    roundedRect(ctx, -14, -92, 28, 16, 5, '#8a5f1e');
    circle(ctx, 0, -84, 7, '#aee6f2');
    roundedRect(ctx, -8, -40, 16, 12, 3, '#8a5f1e');
    ctx.restore();
    line(ctx, 282, 212, 262, 240, '#5d3d22', 5);
    line(ctx, 282, 212, 302, 240, '#5d3d22', 5);
  }
}

function saguaro(ctx, x, y, h, flower) {
  roundedRect(ctx, x - 11, y - h, 22, h, 11, '#2e7d5b');
  roundedRect(ctx, x - 34, y - h * 0.72, 15, h * 0.34, 7, '#2e7d5b');
  roundedRect(ctx, x - 34, y - h * 0.44, 26, 14, 7, '#2e7d5b');
  roundedRect(ctx, x + 19, y - h * 0.84, 15, h * 0.4, 7, '#35916a');
  roundedRect(ctx, x + 8, y - h * 0.52, 26, 14, 7, '#35916a');
  for (const dx of [-5, 0, 5]) line(ctx, x + dx, y - h + 8, x + dx, y - 8, 'rgba(20,70,48,0.55)', 2);
  if (flower) {
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 6, y - h - 4 + Math.sin(a) * 6, 5, flower);
    }
    circle(ctx, x, y - h - 4, 4, '#ffe9b8');
  }
}

function paintDesertCamp(ctx, changed) {
  // sand
  ctx.fillStyle = verticalGradient(ctx, [[0, '#e0a56b'], [1, '#b97a45']], 292, H);
  ctx.fillRect(0, 292, W, H - 292);
  ellipse(ctx, 110, 330, 190, 34, '#edae74');
  ellipse(ctx, 470, 344, 180, 36, '#e5a368');
  const rnd = seededRandom(17);
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.16 + rnd() * 0.2;
    ellipse(ctx, rnd() * W, 302 + rnd() * 110, 4 + rnd() * 9, 2 + rnd() * 3, '#8a5a30');
  }
  ctx.globalAlpha = 1;
  grassTufts(ctx, 330, 31, ['#a87f3d', '#c9a35f'], 36);

  saguaro(ctx, 66, 368, 118, changed.has('cactus-flower') ? '#7fd4e8' : '#ff6b81');
  saguaro(ctx, 512, 378, 92, '#ffd75e');
  saguaro(ctx, 452, 340, 56, null);

  // tent; its stripe can change colour
  polygon(ctx, [[96, 392], [150, 330], [204, 392]], '#e8dcc2');
  polygon(ctx, [[150, 330], [204, 392], [168, 392]], '#d8c8a8');
  polygon(ctx, [[136, 392], [150, 356], [164, 392]], '#5d3d22');
  const stripe = changed.has('tent-stripe') ? '#43a35e' : '#c0392b';
  polygon(ctx, [[118, 368], [150, 330], [182, 368], [170, 368], [150, 344], [130, 368]], stripe);
  line(ctx, 150, 330, 150, 316, '#5d3d22', 3);
  polygon(ctx, [[150, 316], [170, 321], [150, 327]], '#ffd75e');

  // campfire; its flame can shrink to embers
  ellipse(ctx, 262, 394, 34, 9, '#8a6a4a');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI;
    circle(ctx, 262 + Math.cos(a) * 30, 392 - Math.sin(a) * 5, 6, '#7a6a5e');
  }
  line(ctx, 244, 392, 280, 384, '#5d3d22', 7);
  line(ctx, 280, 392, 244, 384, '#6e4525', 7);
  if (changed.has('campfire')) {
    ellipse(ctx, 262, 388, 13, 5, '#c65d3a');
    circle(ctx, 254, 386, 3, '#ffd75e');
    circle(ctx, 270, 387, 2.6, '#ffd75e');
  } else {
    glowDisc(ctx, 262, 372, 16, '#ffb84d', 'rgba(255,150,60,0.55)');
    polygon(ctx, [[246, 390], [262, 344], [278, 390]], '#ff8c42');
    polygon(ctx, [[254, 390], [262, 360], [271, 390]], '#ffd75e');
    circle(ctx, 250, 352, 2.6, '#ffd75e');
    circle(ctx, 274, 342, 2.2, '#ffb84d');
    circle(ctx, 262, 332, 2, '#ffd75e');
  }

  // camel resting right of the fire; its saddle can change colour
  ellipse(ctx, 392, 372, 42, 20, '#c98f56');
  ellipse(ctx, 378, 352, 17, 13, '#c98f56');
  ellipse(ctx, 406, 350, 16, 12, '#d8a266');
  ctx.beginPath();
  ctx.moveTo(428, 362);
  ctx.quadraticCurveTo(452, 344, 450, 318);
  ctx.strokeStyle = '#c98f56';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.stroke();
  ellipse(ctx, 454, 312, 15, 9, '#d8a266', 0.35);
  circle(ctx, 448, 306, 3.4, '#c98f56');
  circle(ctx, 458, 310, 2.4, '#26221f');
  roundedRect(ctx, 368, 338, 34, 18, 5, changed.has('camel-saddle') ? '#3f7fbf' : '#c0392b');
  line(ctx, 368, 347, 402, 347, '#ffd75e', 3);
  line(ctx, 362, 388, 362, 402, '#b97a45', 8);
  line(ctx, 420, 388, 420, 402, '#b97a45', 8);
  line(ctx, 352, 366, 338, 384, '#b97a45', 6);

  // lanterns on posts; one can go out
  streetLamp(ctx, 222, 398, 58, true);
  streetLamp(ctx, 322, 402, 58, !changed.has('desert-lantern'));
  // wooden sign; its arrow can flip
  line(ctx, 128, 330, 128, 296, '#5d3d22', 6);
  const flip = changed.has('sign-arrow');
  signBoard(ctx, 84, 272, 92, 26, '#7a4a26', flip ? '◀ STARS' : 'STARS ▶', '#ffe9b8', 15);
  // a lone boulder — it can roll away
  if (!changed.has('desert-boulder')) {
    polygon(ctx, [[468, 406], [484, 380], [512, 376], [528, 406]], '#8a6a5e');
    polygon(ctx, [[484, 380], [512, 376], [518, 394], [492, 396]], '#9c7d6e');
  }
}

export const desertScene = {
  id: 'desert',
  name: 'The Desert Observatory',
  subtitle: 'Eleven changes under a very patient moon',
  seconds: 225,
  differences: [
    { id: 'constellation-star', x: 164, y: 70, r: 34, label: 'A constellation star winked out' },
    { id: 'desert-moon', x: 500, y: 60, r: 42, label: 'The moon changed phase' },
    { id: 'dome-slit', x: 282, y: 196, r: 52, label: 'The dome slit closed' },
    { id: 'observatory-door', x: 280, y: 297, r: 36, label: 'The observatory door turned green' },
    { id: 'cactus-flower', x: 66, y: 246, r: 34, label: 'The cactus flower turned blue' },
    { id: 'tent-stripe', x: 150, y: 350, r: 42, label: 'The tent stripe turned green' },
    { id: 'campfire', x: 262, y: 370, r: 42, label: 'The campfire burned down' },
    { id: 'camel-saddle', x: 385, y: 347, r: 38, label: 'The camel saddle turned blue' },
    { id: 'desert-lantern', x: 322, y: 336, r: 38, label: 'A camp lantern went out' },
    { id: 'sign-arrow', x: 130, y: 285, r: 44, label: 'The sign arrow flipped' },
    { id: 'desert-boulder', x: 498, y: 392, r: 40, label: 'The boulder rolled away' },
  ],
  paint(ctx, changed) {
    paintDesertSky(ctx, changed);
    paintObservatory(ctx, changed);
    paintDesertCamp(ctx, changed);
  },
};
