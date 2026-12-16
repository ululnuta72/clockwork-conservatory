// scenes-town.js — Scene 2 (moonlit train station) and Scene 4 (winter
// bakery street). One painter per scene; the changed set marks the
// right-hand panel's differences.

import {
  W, H, verticalGradient, circle, ellipse, roundedRect, polygon, line,
  glowDisc, starField, cloud, pineTree, litWindow, brickWall, roofTiles,
  streetLamp, catSilhouette, bunting, signBoard, clockFace, seededRandom,
} from './art-kit.js';

/* ------------------------------------------------------------------ */
/* Scene 2 — The Moonlit Station                                      */
/* ------------------------------------------------------------------ */

function paintStationSky(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#101c3f'], [0.55, '#27356b'], [1, '#4a4a7d']], 0, 300);
  ctx.fillRect(0, 0, W, 300);
  starField(ctx, 77, 110, 210);
  // crescent moon; its shadow bite flips side
  glowDisc(ctx, 492, 62, 30, '#fdf3d0', 'rgba(253,243,208,0.4)');
  circle(ctx, changed.has('moon-bite') ? 478 : 506, 54, 26, '#16224a');
  cloud(ctx, 120, 64, 0.9, 'rgba(70,84,140,0.75)');
  cloud(ctx, 330, 40, 0.65, 'rgba(70,84,140,0.65)');
  // far hills and pines
  polygon(ctx, [[0, 262], [90, 206], [190, 248], [300, 200], [420, 246], [560, 214], [560, 300], [0, 300]], '#1d2c52');
  for (const [x, h] of [[24, 64], [58, 82], [512, 76], [540, 58], [452, 52]]) {
    pineTree(ctx, x, 272, h, '#14264a', '#1d3560');
  }
}

function paintStationBuilding(ctx, changed) {
  // main hall
  brickWall(ctx, 36, 168, 210, 118, '#7a4a52', 'rgba(40,20,26,0.5)', 3);
  polygon(ctx, [[24, 172], [258, 172], [226, 128], [56, 128]], '#33355e');
  roofTiles(ctx, 40, 138, 202, 30, ['#3d4070', '#33355e', '#484c82']);
  // clock tower
  brickWall(ctx, 118, 84, 52, 92, '#86525c', 'rgba(40,20,26,0.5)', 4);
  polygon(ctx, [[110, 88], [178, 88], [144, 44]], '#2a2c50');
  circle(ctx, 144, 42, 5, '#e8b64c');
  const moved = changed.has('station-clock');
  clockFace(ctx, 144, 116, 21, moved ? 1.2 : 5.9, moved ? 3.4 : 0.15);
  // arched windows; one goes dark
  for (const [x, id] of [[58, null], [104, 'station-window'], [186, null]]) {
    roundedRect(ctx, x, 196, 34, 58, 16, '#3a2430');
    roundedRect(ctx, x + 4, 200, 26, 50, 13, id && changed.has(id) ? '#23233d' : '#ffd98a');
    line(ctx, x + 17, 200, x + 17, 250, '#3a2430', 3);
    line(ctx, x + 4, 224, x + 30, 224, '#3a2430', 3);
  }
  // departure sign — the destination changes
  signBoard(ctx, 52, 150, 178, 26, '#1d2c52',
    changed.has('departure-sign') ? 'SOUTHBOUND · 9:40' : 'NORTHBOUND · 9:40', '#ffe9b8', 16);
  // platform canopy
  polygon(ctx, [[20, 286], [300, 286], [282, 262], [36, 262]], '#2a2c50');
  for (const x of [44, 140, 236, 288]) line(ctx, x, 286, x, 330, '#1d2038', 6);
  bunting(ctx, 40, 290, 292, 290, 18, ['#e85d4d', '#ffd75e', '#43a35e', '#7fd4e8'], 9);
}

function paintTrain(ctx, changed) {
  // locomotive body
  roundedRect(ctx, 318, 216, 196, 62, 12, '#2e6b57');
  roundedRect(ctx, 318, 216, 196, 16, 8, '#e8b64c');
  roundedRect(ctx, 452, 178, 62, 100, 10, '#265c4a'); // cab
  polygon(ctx, [[446, 182], [520, 182], [506, 160], [460, 160]], '#1d4638');
  litWindow(ctx, 466, 192, 34, 32, '#1d4638', '#ffe9a8');
  // chimney and steam; one puff can vanish
  roundedRect(ctx, 336, 182, 22, 38, 4, '#33302e');
  roundedRect(ctx, 330, 174, 34, 12, 4, '#26221f');
  const puffs = [[348, 150, 17], [366, 126, 23], [394, 104, 29], [428, 88, 34]];
  puffs.forEach(([x, y, r], i) => {
    if (i === 2 && changed.has('steam-puff')) return;
    circle(ctx, x, y, r, 'rgba(240,244,255,0.88)');
    circle(ctx, x + r * 0.7, y + 4, r * 0.7, 'rgba(240,244,255,0.75)');
  });
  // brass dome and bell
  ellipse(ctx, 398, 216, 17, 14, '#e8b64c');
  circle(ctx, 432, 208, 9, '#d9a441');
  // carriage windows; one goes dark
  for (let i = 0; i < 4; i++) {
    const x = 330 + i * 34;
    const dark = i === 1 && changed.has('train-window');
    litWindow(ctx, x, 240, 24, 26, '#1d4638', dark ? '#23233d' : '#ffe9a8');
  }
  // headlamp beam
  glowDisc(ctx, 322, 252, 10, '#fff6c8', 'rgba(255,240,180,0.6)');
  polygon(ctx, [[318, 244], [318, 262], [238, 292], [238, 222]], 'rgba(255,240,180,0.16)');
  // wheels with spokes
  for (const [x, r] of [[356, 21], [412, 21], [482, 25]]) {
    circle(ctx, x, 292, r, '#26221f');
    circle(ctx, x, 292, r * 0.78, '#4a4238');
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      line(ctx, x, 292, x + Math.cos(a) * r * 0.74, 292 + Math.sin(a) * r * 0.74, '#c9b896', 3.4);
    }
    circle(ctx, x, 292, 5, '#e8b64c');
  }
  line(ctx, 356, 292, 482, 292, '#c9b896', 4);
}

function paintPlatform(ctx, changed) {
  // platform and track bed
  ctx.fillStyle = '#3d3a52';
  ctx.fillRect(0, 330, W, 90);
  ctx.fillStyle = '#565064';
  ctx.fillRect(0, 330, W, 12);
  for (let x = 8; x < W; x += 30) roundedRect(ctx, x, 362, 20, 7, 2, '#4a3626');
  line(ctx, 0, 360, W, 360, '#9aa4b5', 4);
  line(ctx, 0, 376, W, 376, '#7d8798', 4);
  const rnd = seededRandom(15);
  for (let i = 0; i < 60; i++) circle(ctx, rnd() * W, 384 + rnd() * 32, 2 + rnd() * 3, '#4c4763');
  // signal post — its lamp flips from green to red
  line(ctx, 286, 344, 286, 268, '#26221f', 6);
  roundedRect(ctx, 274, 240, 24, 34, 6, '#26221f');
  circle(ctx, 286, 250, 7, changed.has('signal-lamp') ? '#ff5a4d' : '#3ddc84');
  circle(ctx, 286, 265, 7, changed.has('signal-lamp') ? '#3ddc84' : '#5a2e2e');
  // luggage stack; the top suitcase changes colour
  roundedRect(ctx, 84, 306, 58, 26, 6, '#8a5a30');
  roundedRect(ctx, 92, 282, 44, 25, 6, changed.has('suitcase') ? '#3f7fbf' : '#c0392b');
  line(ctx, 106, 282, 106, 307, '#5d3d22', 4);
  line(ctx, 122, 282, 122, 307, '#5d3d22', 4);
  ctx.beginPath();
  ctx.arc(114, 282, 10, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#5d3d22';
  ctx.lineWidth = 4;
  ctx.stroke();
  // bench, lamp, and the station cat
  roundedRect(ctx, 168, 314, 72, 8, 3, '#6e4525');
  roundedRect(ctx, 172, 294, 64, 7, 3, '#7a4a26');
  line(ctx, 178, 322, 178, 340, '#4a2f18', 5);
  line(ctx, 230, 322, 230, 340, '#4a2f18', 5);
  streetLamp(ctx, 262, 342, 78, !changed.has('platform-lamp'));
  if (!changed.has('station-cat')) catSilhouette(ctx, 204, 306, 0.95, '#1c1a24');
}

export const stationScene = {
  id: 'station',
  name: 'The Moonlit Station',
  subtitle: 'The 9:40 northbound, steam, and one changed sign',
  seconds: 180,
  differences: [
    { id: 'moon-bite', x: 492, y: 62, r: 44, label: 'The crescent moon flipped' },
    { id: 'station-clock', x: 144, y: 116, r: 34, label: 'The tower clock moved' },
    { id: 'departure-sign', x: 141, y: 163, r: 52, label: 'The train now goes southbound' },
    { id: 'station-window', x: 121, y: 224, r: 38, label: 'A station window went dark' },
    { id: 'steam-puff', x: 394, y: 104, r: 40, label: 'A puff of steam vanished' },
    { id: 'train-window', x: 376, y: 253, r: 32, label: 'A carriage window went dark' },
    { id: 'signal-lamp', x: 286, y: 257, r: 34, label: 'The signal turned red' },
    { id: 'suitcase', x: 114, y: 294, r: 38, label: 'The red suitcase turned blue' },
    { id: 'platform-lamp', x: 262, y: 256, r: 36, label: 'The platform lamp went out' },
  ],
  paint(ctx, changed) {
    paintStationSky(ctx, changed);
    paintStationBuilding(ctx, changed);
    paintTrain(ctx, changed);
    paintPlatform(ctx, changed);
  },
};

/* ------------------------------------------------------------------ */
/* Scene 4 — Winter Bakery Street                                     */
/* ------------------------------------------------------------------ */

function paintBakerySky(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#2c3e63'], [0.6, '#5a6fa3'], [1, '#a8bce0']], 0, 300);
  ctx.fillRect(0, 0, W, 300);
  starField(ctx, 55, 60, 130);
  glowDisc(ctx, 70, 56, 24, '#fdf3d0', 'rgba(253,243,208,0.4)');
  circle(ctx, 84, 48, 20, '#33456e');
  // falling snow, seeded so both panels match flake for flake
  const rnd = seededRandom(99);
  for (let i = 0; i < 130; i++) {
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    circle(ctx, rnd() * W, rnd() * 330, 1 + rnd() * 2.4, '#ffffff');
  }
  ctx.globalAlpha = 1;
  // rooftops behind
  polygon(ctx, [[0, 210], [0, 150], [70, 118], [140, 150], [140, 210]], '#3d4a73');
  polygon(ctx, [[420, 210], [420, 142], [492, 110], [560, 144], [560, 210]], '#37456b');
  polygon(ctx, [[-4, 152], [70, 116], [144, 152], [132, 152], [70, 126], [8, 152]], '#eef4ff');
  polygon(ctx, [[416, 144], [492, 108], [564, 146], [552, 146], [492, 118], [428, 144]], '#eef4ff');
  if (!changed.has('chimney-smoke')) {
    circle(ctx, 492, 92, 11, 'rgba(240,244,255,0.85)');
    circle(ctx, 506, 76, 15, 'rgba(240,244,255,0.75)');
    circle(ctx, 524, 58, 19, 'rgba(240,244,255,0.6)');
  }
  roundedRect(ctx, 484, 96, 16, 26, 2, '#5a4a52');
}

function paintBakeryShop(ctx, changed) {
  // the bakery building
  brickWall(ctx, 150, 150, 260, 196, '#9a5a4a', 'rgba(60,30,24,0.45)', 6);
  polygon(ctx, [[138, 154], [422, 154], [386, 104], [174, 104]], '#5d3d4a');
  roofTiles(ctx, 160, 112, 240, 36, ['#6e4a5a', '#5d3d4a', '#7d5566']);
  polygon(ctx, [[138, 154], [422, 154], [410, 142], [150, 142]], '#eef4ff'); // snow cap
  // icicles along the eaves; one cluster can melt away
  const icicle = (x, len) => polygon(ctx, [[x - 4, 154], [x + 4, 154], [x, 154 + len]], 'rgba(210,235,255,0.92)');
  [168, 196, 224, 336, 364, 392].forEach((x, i) => icicle(x, 16 + (i % 3) * 7));
  if (!changed.has('icicles')) [252, 280, 308].forEach((x, i) => icicle(x, 20 + i * 6));
  // sign with a pretzel
  signBoard(ctx, 196, 164, 168, 38, '#3d2a1a', 'WARM CRUMB BAKERY', '#ffd98a', 17);
  // striped awning — its stripes change colour
  const stripeA = changed.has('awning') ? '#3f7fbf' : '#c0392b';
  for (let i = 0; i < 9; i++) {
    polygon(ctx, [[162 + i * 27, 216], [189 + i * 27, 216], [196 + i * 27, 246], [156 + i * 27, 246]],
      i % 2 ? '#fff6dd' : stripeA);
  }
  // big shop window with shelves of bread and the window cat
  roundedRect(ctx, 172, 250, 150, 84, 8, '#3d2a1a');
  roundedRect(ctx, 178, 256, 138, 72, 6, '#ffe0ae');
  for (const shelfY of [282, 308]) {
    line(ctx, 182, shelfY + 12, 312, shelfY + 12, '#8a5a30', 5);
    for (let i = 0; i < 5; i++) {
      const x = 196 + i * 27;
      ellipse(ctx, x, shelfY + 4, 11, 8, i % 2 ? '#d98e4a' : '#b96f35');
      line(ctx, x - 5, shelfY, x + 5, shelfY, '#8a4f22', 2);
    }
  }
  if (!changed.has('window-cat')) catSilhouette(ctx, 292, 318, 0.9, '#4a3220');
  // door with wreath; the bow changes colour
  roundedRect(ctx, 338, 246, 54, 100, 8, '#2e6b57');
  litWindow(ctx, 348, 258, 34, 34, '#1d4638', '#ffe9a8');
  circle(ctx, 384, 306, 4, '#e8b64c');
  ctx.beginPath();
  ctx.arc(365, 322, 15, 0, Math.PI * 2);
  ctx.strokeStyle = '#2e7d46';
  ctx.lineWidth = 8;
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    circle(ctx, 365 + Math.cos(a) * 15, 322 + Math.sin(a) * 15, 3, '#e85d4d');
  }
  const bow = changed.has('wreath-bow') ? '#3f7fbf' : '#e85d4d';
  polygon(ctx, [[365, 338], [350, 330], [350, 346]], bow);
  polygon(ctx, [[365, 338], [380, 330], [380, 346]], bow);
  // upstairs windows
  litWindow(ctx, 176, 206, 26, 30, '#3d2a1a', '#ffe9a8');
  litWindow(ctx, 358, 206, 26, 30, '#3d2a1a', '#ffe9a8');
}

function paintBakeryStreet(ctx, changed) {
  // snowy street
  ctx.fillStyle = verticalGradient(ctx, [[0, '#dfeaf8'], [1, '#b9cde8']], 340, H);
  ctx.fillRect(0, 340, W, H - 340);
  ellipse(ctx, 90, 352, 130, 16, '#eef4ff');
  ellipse(ctx, 470, 356, 140, 18, '#eef4ff');
  // footprints to the bakery door — they can be snowed over
  if (!changed.has('footprints')) {
    const rnd = seededRandom(3);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      ellipse(ctx, 300 + t * 58 + (i % 2 ? 7 : -7), 414 - t * 58, 6, 3.6, '#9db8d8', 0.5 + rnd() * 0.2);
    }
  }
  // snowman with scarf and carrot nose; scarf changes, nose can vanish
  circle(ctx, 84, 372, 30, '#ffffff');
  circle(ctx, 84, 330, 21, '#ffffff');
  circle(ctx, 84, 302, 15, '#ffffff');
  circle(ctx, 79, 299, 2.4, '#26221f');
  circle(ctx, 90, 299, 2.4, '#26221f');
  if (!changed.has('carrot-nose')) polygon(ctx, [[84, 303], [108, 307], [84, 310]], '#ff8c42');
  const scarf = changed.has('snowman-scarf') ? '#43a35e' : '#c0392b';
  roundedRect(ctx, 68, 314, 33, 9, 4, scarf);
  roundedRect(ctx, 92, 320, 10, 26, 4, scarf);
  circle(ctx, 84, 334, 3, '#26221f');
  circle(ctx, 84, 348, 3, '#26221f');
  line(ctx, 62, 336, 36, 318, '#6e4525', 4);
  line(ctx, 106, 336, 132, 322, '#6e4525', 4);
  roundedRect(ctx, 68, 278, 33, 7, 3, '#26221f');
  roundedRect(ctx, 74, 256, 21, 24, 3, '#33302e');
  // lamps, one can go out
  streetLamp(ctx, 140, 356, 92, true);
  streetLamp(ctx, 452, 356, 92, !changed.has('bakery-lamp'));
  // gift parcels by the door; one changes colour
  roundedRect(ctx, 404, 318, 34, 28, 4, changed.has('gift-box') ? '#9b59d0' : '#e85d4d');
  line(ctx, 421, 318, 421, 346, '#ffd75e', 5);
  line(ctx, 404, 332, 438, 332, '#ffd75e', 5);
  roundedRect(ctx, 412, 294, 26, 24, 4, '#2e7d46');
  line(ctx, 425, 294, 425, 318, '#ffe9b8', 4);
  // pine with baubles on the right
  pineTree(ctx, 510, 366, 128, '#1d5c3a', '#2e7d46');
  const rnd = seededRandom(23);
  for (let i = 0; i < 16; i++) {
    const y = 268 + rnd() * 84;
    const spread = (y - 250) * 0.32;
    circle(ctx, 510 - spread + rnd() * spread * 2, y, 3.4,
      ['#e85d4d', '#ffd75e', '#7fd4e8'][i % 3]);
  }
  // neighbouring shop fronts
  roundedRect(ctx, 8, 226, 104, 120, 4, '#4a5a8f');
  polygon(ctx, [[2, 230], [118, 230], [96, 196], [24, 196]], '#33355e');
  litWindow(ctx, 26, 252, 30, 38, '#2a2c50', '#ffe9a8');
  litWindow(ctx, 66, 252, 30, 38, '#2a2c50', '#ffe9a8');
  signBoard(ctx, 18, 302, 84, 24, '#2a2c50', 'TOYS', '#ffe9b8', 15);
}

export const bakeryScene = {
  id: 'bakery',
  name: 'Winter Bakery Street',
  subtitle: 'Snow, warm bread, and a snowman missing something',
  seconds: 195,
  differences: [
    { id: 'awning', x: 280, y: 230, r: 56, label: 'The awning stripes turned blue' },
    { id: 'icicles', x: 280, y: 164, r: 40, label: 'The middle icicles melted' },
    { id: 'window-cat', x: 292, y: 318, r: 36, label: 'The window cat wandered off' },
    { id: 'wreath-bow', x: 365, y: 334, r: 36, label: 'The wreath bow turned blue' },
    { id: 'snowman-scarf', x: 84, y: 326, r: 40, label: 'The snowman swapped scarves' },
    { id: 'carrot-nose', x: 96, y: 306, r: 30, label: 'The carrot nose is gone' },
    { id: 'bakery-lamp', x: 452, y: 256, r: 38, label: 'A street lamp went out' },
    { id: 'gift-box', x: 421, y: 332, r: 36, label: 'A gift box turned violet' },
    { id: 'footprints', x: 330, y: 386, r: 44, label: 'The footprints snowed over' },
    { id: 'chimney-smoke', x: 508, y: 76, r: 42, label: 'The chimney smoke stopped' },
  ],
  paint(ctx, changed) {
    paintBakerySky(ctx, changed);
    paintBakeryShop(ctx, changed);
    paintBakeryStreet(ctx, changed);
  },
};
