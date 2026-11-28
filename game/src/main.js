// SPDX-License-Identifier: MIT
// main.js — Lullock's loop: one canvas, one slow wheel, one quiet night.
// Phases: 'puzzle' (turn the wheel, settle the stars) → 'bloom' (the wheel
// is whole, a short pause) → 'breath' (four slow breaths) → 'rest'.

import { createWheel, turnWheel, driftWheel, updatePulses, resetWheel, FRAGMENT_COUNT } from './wheel.js';
import { renderScene } from './render.js';
import { createSound, startPad, setQuiet, playChime, playBloom, setEnabled } from './sound.js';
import { createBreath, startBreath, updateBreath, breathWord, drawBreath } from './breath.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const countEl = document.getElementById('count');
const breathWordEl = document.getElementById('breathWord');
const endingEl = document.getElementById('ending');
const againBtn = document.getElementById('againBtn');
const soundBtn = document.getElementById('soundBtn');

const wheel = createWheel();
const breath = createBreath();
const sound = createSound();

let phase = 'puzzle';
let bloomTime = 0;
let shotMode = false;
let lastFrame = performance.now();

const params = new URLSearchParams(window.location.search);
shotMode = applyShotPreset(wheel, breath, params);
if (shotMode && params.get('shot') === 'breath') phase = 'breath';

function progress() {
  return wheel.settledCount / FRAGMENT_COUNT;
}

/** The dusk deepens with progress: 0 at the bright opening, 1 at deep night. */
function dimLevel() {
  const p = progress();
  return Math.min(1, p * 0.9 + (phase === 'breath' || phase === 'rest' ? 0.15 : 0));
}

function refreshText() {
  const left = FRAGMENT_COUNT - wheel.settledCount;
  if (phase === 'puzzle') {
    countEl.textContent = wheel.settledCount === 0
      ? 'eight stars asleep in the wheel'
      : `${wheel.settledCount} of eight stars home · ${left} still turning`;
  } else if (phase === 'breath' || phase === 'rest') {
    countEl.textContent = 'the wheel is whole';
  }
}

function onSettled(settled) {
  for (const fragment of settled) {
    void fragment;
    playChime(sound, wheel.settledCount);
  }
  setQuiet(sound, progress());
  refreshText();
  if (wheel.complete && phase === 'puzzle') {
    phase = 'bloom';
    bloomTime = 0;
    playBloom(sound);
    hintEl.textContent = 'The constellation is whole. Stay a moment, then breathe.';
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const time = now / 1000;

  if (phase === 'puzzle') {
    if (!shotMode) {
      const settled = driftWheel(wheel, dt);
      if (settled.length > 0) onSettled(settled);
    }
  } else if (phase === 'bloom') {
    bloomTime += dt;
    if (bloomTime > 1.6) {
      phase = 'breath';
      startBreath(breath);
    }
  } else if (phase === 'breath') {
    if (!shotMode) {
      const state = updateBreath(breath, dt);
      const word = breathWord(breath);
      breathWordEl.textContent = word;
      breathWordEl.classList.toggle('show', word !== '');
      if (state === 'done') {
        phase = 'rest';
        breathWordEl.classList.remove('show');
        endingEl.hidden = false;
        hintEl.textContent = 'The session is over. There is nothing left to do.';
      }
    } else {
      breathWordEl.textContent = 'breathe in…';
      breathWordEl.classList.add('show');
      hintEl.textContent = 'Breathe with the circle. Four slow breaths, then sleep.';
      countEl.textContent = 'the wheel is whole';
    }
  }

  updatePulses(wheel, dt);
  renderScene(ctx, canvas.width, canvas.height, wheel, time, dimLevel());
  if (phase === 'breath' || phase === 'rest') {
    drawBreath(ctx, canvas.width, canvas.height, breath);
  }
  requestAnimationFrame(frame);
}

// --- Input: drag to turn, arrows to nudge. Everything is damped slow. ---

let dragging = false;
let lastPointerAngle = 0;

function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2 - 10;
  return Math.atan2(y, x);
}

canvas.addEventListener('pointerdown', (event) => {
  if (phase !== 'puzzle') return;
  dragging = true;
  lastPointerAngle = pointerAngle(event);
  startPad(sound);
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (!dragging || phase !== 'puzzle') return;
  const angle = pointerAngle(event);
  let delta = angle - lastPointerAngle;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  lastPointerAngle = angle;
  // The drag is halved on purpose: the wheel answers, never rushes.
  const settled = turnWheel(wheel, delta * 0.5, 1 / 60);
  if (settled.length > 0) onSettled(settled);
});

function endDrag() {
  dragging = false;
}

canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (event) => {
  if (phase !== 'puzzle') return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    startPad(sound);
    const dir = event.key === 'ArrowRight' ? 1 : -1;
    const settled = turnWheel(wheel, dir * 0.22, 1);
    if (settled.length > 0) onSettled(settled);
  }
});

againBtn.addEventListener('click', () => {
  resetWheel(wheel);
  breath.active = false;
  breath.done = false;
  phase = 'puzzle';
  endingEl.hidden = true;
  breathWordEl.classList.remove('show');
  hintEl.textContent = 'Drag the wheel, slowly. When a star drifts home it settles and the night grows darker and quieter.';
  setQuiet(sound, 0);
  refreshText();
});

soundBtn.addEventListener('click', () => {
  const enabled = !sound.enabled;
  setEnabled(sound, enabled);
  soundBtn.textContent = enabled ? 'sound on' : 'sound off';
  soundBtn.setAttribute('aria-pressed', String(enabled));
  if (enabled) startPad(sound);
});

refreshText();
requestAnimationFrame(frame);
