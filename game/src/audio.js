// audio.js — tiny synthesized sound effects, no audio files needed.
// A soft music-box arpeggio loops under the hunt; finds chime up a scale
// with the streak, misses thud, and the last ten seconds tick.

let context = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function ensureContext() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, at, length, type = 'sine', gain = 0.12) {
  if (muted) return;
  const ctx = ensureContext();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + length + 0.05);
}

export function setMuted(value) {
  muted = value;
  if (muted) stopMusic();
}

export function isMuted() {
  return muted;
}

// Each find climbs one note of a pentatonic ladder with the streak.
export function playFindSound(streak) {
  const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const base = ladder[Math.min(streak, ladder.length - 1)];
  tone(base, 0, 0.35, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.12);
  tone(base * 2, 0.14, 0.5, 'triangle', 0.08);
}

export function playMissSound() {
  tone(146.83, 0, 0.28, 'triangle', 0.14);
  tone(110, 0.05, 0.32, 'sine', 0.12);
}

export function playHintSound() {
  tone(1318.51, 0, 0.22, 'sine', 0.09);
  tone(1567.98, 0.12, 0.3, 'sine', 0.09);
}

export function playTickSound() {
  tone(1046.5, 0, 0.08, 'square', 0.035);
}

export function playWinFanfare() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
    tone(freq, i * 0.13, 0.55, 'triangle', 0.14);
  });
}

export function playLoseSound() {
  [392, 329.63, 261.63].forEach((freq, i) => tone(freq, i * 0.22, 0.5, 'sine', 0.12));
}

// Gentle music-box loop: a slow waltz figure in C major.
const MUSIC_BOX = [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880, 739.99,
  523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33];

export function startMusic() {
  if (muted || musicTimer) return;
  ensureContext();
  musicTimer = setInterval(() => {
    if (!muted) tone(MUSIC_BOX[musicStep % MUSIC_BOX.length], 0, 0.9, 'sine', 0.028);
    musicStep++;
  }, 460);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}
