// game.js — the hunt itself: two painted panels, a brass counter of what
// remains, a ticking clock, hints that shimmer, a magnifier lens, streak
// scoring, and a six-scene campaign with stars.

import { SCENES, TOTAL_DIFFERENCES } from './scenes.js';
import { W, H } from './art-kit.js';
import {
  playFindSound, playMissSound, playHintSound, playTickSound,
  playWinFanfare, playLoseSound, startMusic, stopMusic, setMuted, isMuted,
} from './audio.js';

const MODES = {
  cozy: { label: 'Cozy', timeScale: 1.6, hints: 5, missPenalty: 3 },
  classic: { label: 'Classic', timeScale: 1, hints: 3, missPenalty: 5 },
  expert: { label: 'Expert', timeScale: 0.7, hints: 1, missPenalty: 8 },
};

const els = Object.fromEntries([
  'sceneLine', 'leftNumber', 'foundDots', 'clock', 'score', 'streak',
  'timerTrack', 'timerFill', 'timerCaption', 'panelA', 'panelB',
  'sceneProgress', 'message', 'hintBtn', 'hintCount', 'lensBtn',
  'pauseBtn', 'menuBtn', 'soundBtn', 'overlay', 'overlayTitle',
  'overlayText', 'sceneGrid', 'overlayClose', 'toast',
].map((id) => [id, document.getElementById(id)]));

const state = {
  sceneIndex: 0,
  mode: 'classic',
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  misses: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  timeTotal: 0,
  running: false,
  paused: false,
  finished: false,
  hintTarget: null,
  hintUntil: 0,
  lensOn: false,
  pointer: null,       // {panel, x, y} in logical coordinates
  crosshair: { panel: 0, x: W / 2, y: H / 2, visible: false },
  particles: [],
  missMarks: [],
  lastTickSecond: -1,
  campaignScore: 0,
};

let panelImages = [null, null]; // pre-rendered offscreen canvases

/* ---------------- scene setup ---------------- */

function renderPanelImage(scene, changedIds) {
  const canvas = document.createElement('canvas');
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  scene.paint(ctx, changedIds);
  return canvas;
}

function startScene(index, keepCampaign = true) {
  const scene = SCENES[index];
  state.sceneIndex = index;
  state.found = new Set();
  state.streak = 0;
  state.bestStreak = 0;
  state.misses = 0;
  state.hintsUsed = 0;
  state.hintsLeft = MODES[state.mode].hints;
  state.timeTotal = Math.round(scene.seconds * MODES[state.mode].timeScale);
  state.timeLeft = state.timeTotal;
  state.running = true;
  state.paused = false;
  state.finished = false;
  state.hintTarget = null;
  state.particles = [];
  state.missMarks = [];
  state.lastTickSecond = -1;
  if (!keepCampaign) state.campaignScore = 0;
  state.score = state.campaignScore;
  panelImages = [
    renderPanelImage(scene, new Set()),
    renderPanelImage(scene, new Set(scene.differences.map((d) => d.id))),
  ];
  els.sceneLine.textContent =
    `Spot the difference · Scene ${index + 1} of ${SCENES.length} — ${scene.name} · ${MODES[state.mode].label}`;
  els.message.textContent =
    `${scene.subtitle}. ${scene.differences.length} changes hide here — click either picture where they differ.`;
  els.pauseBtn.textContent = '⏸ Pause';
  hideOverlay();
  updateHud();
  drawPanels(performance.now());
}

function currentScene() {
  return SCENES[state.sceneIndex];
}

function remaining() {
  return currentScene().differences.length - state.found.size;
}

/* ---------------- HUD ---------------- */

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateHud() {
  const scene = currentScene();
  els.leftNumber.textContent = remaining();
  els.foundDots.innerHTML = scene.differences
    .map((d) => `<i class="${state.found.has(d.id) ? 'on' : ''}"></i>`).join('');
  els.clock.textContent = formatClock(state.timeLeft);
  els.clock.parentElement.classList.toggle('danger', state.timeLeft <= 20 && state.running);
  els.score.textContent = state.score.toLocaleString('en-US');
  els.streak.textContent = `×${state.streak}`;
  els.hintCount.textContent = state.hintsLeft;
  els.hintBtn.disabled = state.hintsLeft <= 0 || !state.running || state.finished;
  const frac = state.timeTotal ? Math.max(0, state.timeLeft / state.timeTotal) : 0;
  els.timerFill.style.width = `${frac * 100}%`;
  els.timerTrack.classList.toggle('low', frac < 0.22);
  els.timerCaption.textContent = state.finished
    ? 'The conservatory clock has stopped'
    : `${state.found.size} of ${scene.differences.length} found · ${remaining()} still hiding`;
  const stars = loadStars();
  els.sceneProgress.innerHTML = SCENES.map((s, i) =>
    `<i class="${i === state.sceneIndex ? 'now' : stars[s.id] ? 'done' : ''}" title="${s.name}">${stars[s.id] ? '★' : i + 1}</i>`,
  ).join('');
}

let toastTimer = null;
function showToast(text) {
  els.toast.textContent = text;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2400);
}

/* ---------------- drawing the panels ---------------- */

function drawFoundMarker(ctx, diff, now) {
  const pulse = 1 + Math.sin(now / 320) * 0.05;
  ctx.save();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, 26 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd75e';
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, 26 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#2e9e62';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // check badge at the ring's shoulder
  const bx = diff.x + 20 * pulse, by = diff.y - 20 * pulse;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#2e9e62';
  ctx.fill();
  ctx.strokeStyle = '#fff6dd';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, diff, now) {
  const t = (now % 900) / 900;
  ctx.save();
  for (const [radius, alpha] of [[30 + t * 26, 0.85 * (1 - t)], [30, 0.95]]) {
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,215,94,${alpha})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.lineDashOffset = -now / 28;
    ctx.stroke();
  }
  ctx.restore();
}

function drawMagnifier(ctx, panelIndex) {
  if (!state.lensOn || !state.pointer || state.pointer.panel !== panelIndex) return;
  const { x, y } = state.pointer;
  const radius = 74, zoom = 2.1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  const img = panelImages[panelIndex];
  ctx.drawImage(img,
    (x - radius / zoom) * 2, (y - radius / zoom) * 2,
    (radius * 2 / zoom) * 2, (radius * 2 / zoom) * 2,
    x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#b9822e';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffe9b8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + radius * 0.72, y + radius * 0.72);
  ctx.lineTo(x + radius * 1.12, y + radius * 1.12);
  ctx.strokeStyle = '#7a4a26';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawCrosshair(ctx, panelIndex, now) {
  const c = state.crosshair;
  if (!c.visible || c.panel !== panelIndex) return;
  ctx.save();
  ctx.strokeStyle = '#ffd75e';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(c.x, c.y, 17 + Math.sin(now / 240) * 2, 0, Math.PI * 2);
  ctx.stroke();
  for (const [dx, dy] of [[-26, 0], [26, 0], [0, -26], [0, 26]]) {
    ctx.beginPath();
    ctx.moveTo(c.x + dx * 0.62, c.y + dy * 0.62);
    ctx.lineTo(c.x + dx, c.y + dy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPanels(now) {
  const scene = currentScene();
  [els.panelA, els.panelB].forEach((canvas, panelIndex) => {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (panelImages[panelIndex]) ctx.drawImage(panelImages[panelIndex], 0, 0, W, H);
    if (state.paused && !state.finished) {
      ctx.fillStyle = 'rgba(8,28,26,0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffe9b8';
      ctx.font = 'bold 40px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('⏸ Paused', W / 2, H / 2);
      return;
    }
    for (const diff of scene.differences) {
      if (state.found.has(diff.id)) drawFoundMarker(ctx, diff, now);
      else if (state.finished) drawHintRing(ctx, diff, now); // reveal what hid
    }
    if (state.hintTarget && now < state.hintUntil && !state.found.has(state.hintTarget.id)) {
      drawHintRing(ctx, state.hintTarget, now);
    }
    for (const mark of state.missMarks) {
      if (mark.panel !== panelIndex) continue;
      const age = (now - mark.at) / 650;
      if (age > 1) continue;
      ctx.save();
      ctx.globalAlpha = 1 - age;
      ctx.strokeStyle = '#ff5a4d';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      const r = 13 + age * 7;
      ctx.beginPath();
      ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
      ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of state.particles) {
      if (p.panel !== panelIndex) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawMagnifier(ctx, panelIndex);
    drawCrosshair(ctx, panelIndex, now);
  });
}

function burstParticles(diff) {
  const colors = ['#ffd75e', '#2e9e62', '#ff6b81', '#7fd4e8', '#fff6dd'];
  for (const panel of [0, 1]) {
    for (let i = 0; i < 22; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.7 + Math.random() * 2.4;
      state.particles.push({
        panel, x: diff.x, y: diff.y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.1,
        size: 2.4 + Math.random() * 3.4,
        color: colors[i % colors.length], life: 1,
      });
    }
  }
}

/* ---------------- guessing ---------------- */

function guess(panelIndex, x, y) {
  if (!state.running || state.paused || state.finished) return;
  startMusic();
  const scene = currentScene();
  let best = null, bestDist = Infinity;
  for (const diff of scene.differences) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist < bestDist) { bestDist = dist; best = diff; }
  }
  if (best && bestDist <= Math.max(best.r, 34)) {
    if (state.found.has(best.id)) {
      els.message.textContent = `Already found: ${best.label.toLowerCase()}. ${remaining()} still hiding.`;
      return;
    }
    state.found.add(best.id);
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintTarget && state.hintTarget.id === best.id) state.hintTarget = null;
    burstParticles(best);
    playFindSound(state.streak - 1);
    showToast(`✓ ${best.label}  +${gained}`);
    els.message.textContent = remaining()
      ? `${best.label}. ${remaining()} difference${remaining() === 1 ? '' : 's'} left — keep hunting.`
      : `${best.label}. That was the last one!`;
    updateHud();
    if (remaining() === 0) winScene();
    return;
  }
  // a miss: time penalty, streak reset, a shake and a red cross
  state.misses++;
  state.streak = 0;
  const penalty = MODES[state.mode].missPenalty;
  state.timeLeft = Math.max(0, state.timeLeft - penalty);
  state.missMarks.push({ panel: panelIndex, x, y, at: performance.now() });
  playMissSound();
  const card = (panelIndex === 0 ? els.panelA : els.panelB).closest('.panelCard');
  card.classList.remove('shake');
  void card.offsetWidth;
  card.classList.add('shake');
  els.message.textContent = `Not there — the clock loses ${penalty} seconds. ${remaining()} still hiding.`;
  updateHud();
  if (state.timeLeft <= 0) loseScene();
}

function useHint() {
  if (!state.running || state.paused || state.finished || state.hintsLeft <= 0) return;
  const unfound = currentScene().differences.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(state.campaignScore, state.score - 40);
  state.hintTarget = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2800;
  playHintSound();
  els.message.textContent = 'The brass ring shimmers around something that changed… (−40 points)';
  updateHud();
}

/* ---------------- win / lose / stars ---------------- */

function loadStars() {
  try { return JSON.parse(localStorage.getItem('clockwork-conservatory-stars') || '{}'); }
  catch { return {}; }
}

function saveStars(sceneId, stars) {
  const all = loadStars();
  all[sceneId] = Math.max(all[sceneId] || 0, stars);
  try { localStorage.setItem('clockwork-conservatory-stars', JSON.stringify(all)); } catch { /* private mode */ }
}

function winScene() {
  state.finished = true;
  state.running = false;
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  state.campaignScore = state.score;
  const stars = state.misses === 0 && state.hintsUsed === 0 ? 3
    : state.misses <= 3 && state.hintsUsed <= 1 ? 2 : 1;
  saveStars(currentScene().id, stars);
  playWinFanfare();
  updateHud();
  const isLast = state.sceneIndex === SCENES.length - 1;
  showOverlay({
    title: isLast ? '🏆 The whole conservatory, solved!' : `🎉 ${currentScene().name} — solved!`,
    text: `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · ${formatClock(state.timeLeft)} to spare (+${timeBonus} time bonus) · ` +
      `best streak ×${state.bestStreak} · score ${state.score.toLocaleString('en-US')}` +
      (isLast ? ` · all ${TOTAL_DIFFERENCES} differences found across six scenes.` : ''),
    closeLabel: isLast ? 'Play the campaign again' : `Next scene: ${SCENES[state.sceneIndex + 1].name} →`,
    onClose: () => startScene(isLast ? 0 : state.sceneIndex + 1, !isLast),
  });
}

function loseScene() {
  state.finished = true;
  state.running = false;
  playLoseSound();
  updateHud();
  showOverlay({
    title: '🕰 Time ran out',
    text: `You found ${state.found.size} of ${currentScene().differences.length} in ${currentScene().name}. ` +
      'The dashed rings show what was still hiding — study them, then hunt again.',
    closeLabel: 'Try this scene again',
    onClose: () => startScene(state.sceneIndex),
  });
}

/* ---------------- overlay menu ---------------- */

let overlayAction = null;

function buildSceneCards() {
  const stars = loadStars();
  els.sceneGrid.innerHTML = '';
  SCENES.forEach((scene, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'sceneCard';
    const thumb = document.createElement('canvas');
    thumb.width = W / 2;
    thumb.height = H / 2;
    const tctx = thumb.getContext('2d');
    tctx.scale(0.5, 0.5);
    scene.paint(tctx, new Set());
    const meta = document.createElement('div');
    meta.className = 'meta';
    const earned = stars[scene.id] || 0;
    meta.innerHTML =
      `<div class="name">${index + 1}. ${scene.name}</div>` +
      `<div class="sub">${scene.subtitle}</div>` +
      `<div class="stars">${'★'.repeat(earned)}${'☆'.repeat(3 - earned)}` +
      ` <span style="color:#b9d8c6;letter-spacing:0">${scene.differences.length} differences · ${formatClock(scene.seconds)}</span></div>`;
    card.append(thumb, meta);
    card.addEventListener('click', () => startScene(index));
    els.sceneGrid.append(card);
  });
}

function showOverlay({ title, text, closeLabel, onClose }) {
  els.overlayTitle.textContent = title;
  els.overlayText.textContent = text;
  els.overlayClose.textContent = closeLabel;
  overlayAction = onClose;
  buildSceneCards();
  els.overlay.hidden = false;
}

function hideOverlay() {
  els.overlay.hidden = true;
  overlayAction = null;
}

function openMenu() {
  showOverlay({
    title: '🗺 Choose a scene',
    text: `Six hand-painted places, ${TOTAL_DIFFERENCES} hidden changes. Later scenes hide more, and hide them better.`,
    closeLabel: 'Back to the hunt',
    onClose: hideOverlay,
  });
}

/* ---------------- input ---------------- */

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

[els.panelA, els.panelB].forEach((canvas, panelIndex) => {
  canvas.addEventListener('click', (event) => {
    const { x, y } = panelPoint(canvas, event);
    state.crosshair = { panel: panelIndex, x, y, visible: false };
    guess(panelIndex, x, y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = panelPoint(canvas, event);
    state.pointer = { panel: panelIndex, x, y };
  });
  canvas.addEventListener('pointerleave', () => { state.pointer = null; });
  canvas.addEventListener('focus', () => { state.crosshair.panel = panelIndex; });
});

document.addEventListener('keydown', (event) => {
  if (!els.overlay.hidden && event.key !== 'Escape') return;
  const c = state.crosshair;
  const step = event.shiftKey ? 26 : 11;
  switch (event.key) {
    case 'ArrowLeft': c.x = Math.max(8, c.x - step); c.visible = true; break;
    case 'ArrowRight': c.x = Math.min(W - 8, c.x + step); c.visible = true; break;
    case 'ArrowUp': c.y = Math.max(8, c.y - step); c.visible = true; break;
    case 'ArrowDown': c.y = Math.min(H - 8, c.y + step); c.visible = true; break;
    case 'Tab':
      c.panel = c.panel === 0 ? 1 : 0;
      c.visible = true;
      (c.panel === 0 ? els.panelA : els.panelB).focus();
      break;
    case 'Enter':
    case ' ':
      if (c.visible) guess(c.panel, c.x, c.y);
      break;
    case 'h': case 'H': useHint(); break;
    case 'm': case 'M': toggleLens(); break;
    case 'p': case 'P': togglePause(); break;
    case 'Escape': els.overlay.hidden ? openMenu() : hideOverlay(); break;
    default: return;
  }
  event.preventDefault();
});

function toggleLens() {
  state.lensOn = !state.lensOn;
  els.lensBtn.setAttribute('aria-pressed', String(state.lensOn));
  els.message.textContent = state.lensOn
    ? 'Magnifier on — hover either picture to zoom in on the details.'
    : 'Magnifier off.';
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  els.pauseBtn.textContent = state.paused ? '▶ Resume' : '⏸ Pause';
  if (state.paused) stopMusic(); else startMusic();
  drawPanels(performance.now());
}

els.hintBtn.addEventListener('click', useHint);
els.lensBtn.addEventListener('click', toggleLens);
els.pauseBtn.addEventListener('click', togglePause);
els.menuBtn.addEventListener('click', openMenu);
els.soundBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  els.soundBtn.textContent = isMuted() ? '🔇 Muted' : '🔊 Sound';
  els.soundBtn.setAttribute('aria-pressed', String(!isMuted()));
  if (!isMuted()) startMusic();
});
els.overlayClose.addEventListener('click', () => {
  const action = overlayAction;
  hideOverlay();
  if (action) action();
});
document.querySelectorAll('#difficultyRow button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('#difficultyRow button')
      .forEach((b) => b.classList.toggle('selected', b === button));
    state.mode = button.dataset.mode;
    startScene(state.sceneIndex);
  });
});

/* ---------------- main loop ---------------- */

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.running && !state.paused && !state.finished && els.overlay.hidden) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTickSound();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      loseScene();
    } else if (whole !== state.lastTickSecond || dt > 0) {
      updateHud();
    }
  }
  for (const p of state.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= dt * 1.15;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  state.missMarks = state.missMarks.filter((m) => now - m.at < 700);
  drawPanels(now);
  requestAnimationFrame(frame);
}

/* ---------------- screenshot staging ----------------
   ?shot=cover|bay|sky|menu stages a real mid-hunt moment so the maker
   can photograph the game exactly as players see it. */

function stageScreenshot(name) {
  const setups = {
    cover: { scene: 0, found: 3, score: 1450, streak: 3, time: 127, hint: false },
    bay: { scene: 2, found: 4, score: 2980, streak: 4, time: 96, hint: true },
    sky: { scene: 4, found: 3, score: 4210, streak: 2, time: 141, hint: false, lens: true },
    desert: { scene: 5, found: 5, score: 5640, streak: 5, time: 88, hint: true },
  };
  if (name === 'menu') {
    startScene(0);
    saveStars('conservatory', 3);
    saveStars('station', 2);
    openMenu();
    state.running = false;
    return;
  }
  const setup = setups[name] || setups.cover;
  startScene(setup.scene);
  const scene = currentScene();
  scene.differences.slice(0, setup.found).forEach((d) => state.found.add(d.id));
  state.score = setup.score;
  state.campaignScore = setup.score;
  state.streak = setup.streak;
  state.timeLeft = setup.time;
  state.running = false; // hold the moment still for the photograph
  if (setup.hint) {
    state.hintTarget = scene.differences[setup.found];
    state.hintUntil = performance.now() + 60000;
    state.hintsLeft = 2;
  }
  if (setup.lens) {
    state.lensOn = true;
    els.lensBtn.setAttribute('aria-pressed', 'true');
    state.pointer = { panel: 1, x: 318, y: 238 };
  }
  const last = scene.differences[setup.found - 1];
  els.message.textContent =
    `${last.label}. ${remaining()} differences left — keep hunting.`;
  updateHud();
  drawPanels(performance.now());
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageScreenshot(shot);
else startScene(0);
requestAnimationFrame(frame);
