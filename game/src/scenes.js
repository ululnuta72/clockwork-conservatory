// scenes.js — the six-scene campaign in play order. Difficulty rises by
// hiding more differences (8 → 11) and hiding them in busier corners,
// while the clock grows just enough to stay fair.

import { conservatoryScene, lighthouseScene } from './scenes-glass-and-sea.js';
import { stationScene, bakeryScene } from './scenes-town.js';
import { skyHarborScene, desertScene } from './scenes-sky-and-sand.js';

export const SCENES = [
  conservatoryScene, // 8 differences — a gentle warm-up under glass
  stationScene,      // 9 differences — signs, signals and steam
  lighthouseScene,   // 9 differences — sunset colours hide the changes
  bakeryScene,       // 10 differences — snow softens every edge
  skyHarborScene,    // 10 differences — big shapes, small betrayals
  desertScene,       // 11 differences — the final night watch
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.differences.length, 0);
