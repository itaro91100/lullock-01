// SPDX-License-Identifier: MIT
// breath.js — the closing breathing cue: four slow breaths, in for four
// seconds and out for six, drawn as a circle that grows and shrinks around
// the wheel's still centre. Then the session rests.

export const BREATHS_TOTAL = 4;
export const INHALE_SECONDS = 4;
export const EXHALE_SECONDS = 6;

export function createBreath() {
  return {
    active: false,
    breathIndex: 0, // 0-based count of the breath now running
    phase: 'in', // 'in' | 'out'
    phaseTime: 0, // seconds inside the current phase
    done: false,
  };
}

export function startBreath(breath) {
  breath.active = true;
  breath.breathIndex = 0;
  breath.phase = 'in';
  breath.phaseTime = 0;
  breath.done = false;
}

/**
 * Advance the cue by `dt` seconds. Returns 'in' | 'out' while a breath runs,
 * 'done' on the breath that finishes the cue, and null while it is idle.
 */
export function updateBreath(breath, dt) {
  if (!breath.active || breath.done) return breath.done ? 'done' : null;
  breath.phaseTime += dt;
  const phaseLength = breath.phase === 'in' ? INHALE_SECONDS : EXHALE_SECONDS;
  if (breath.phaseTime < phaseLength) return breath.phase;
  breath.phaseTime = 0;
  if (breath.phase === 'in') {
    breath.phase = 'out';
    return 'out';
  }
  breath.breathIndex += 1;
  if (breath.breathIndex >= BREATHS_TOTAL) {
    breath.done = true;
    breath.active = false;
    return 'done';
  }
  breath.phase = 'in';
  return 'in';
}

/** 0 (small, empty lungs) to 1 (full) — the circle's size follows the breath. */
export function breathScale(breath) {
  if (!breath.active && !breath.done) return 0;
  if (breath.done) return 0.15;
  const phaseLength = breath.phase === 'in' ? INHALE_SECONDS : EXHALE_SECONDS;
  const t = Math.min(1, breath.phaseTime / phaseLength);
  // Ease in and out so the circle never jumps: a breath has no corners.
  const eased = t * t * (3 - 2 * t);
  return breath.phase === 'in' ? 0.25 + 0.75 * eased : 1 - 0.85 * eased;
}

export function breathWord(breath) {
  if (!breath.active) return '';
  return breath.phase === 'in' ? 'breathe in…' : 'breathe out…';
}

/** Draw the breathing circle over the scene, soft gold on the dark. */
export function drawBreath(ctx, w, h, breath) {
  if (!breath.active && !breath.done) return;
  const cx = w / 2;
  const cy = h / 2 + 10;
  const scale = breathScale(breath);
  const radius = 60 + scale * 120;
  const alpha = breath.done ? 0.25 : 0.35 + scale * 0.45;
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
  glow.addColorStop(0, `rgba(232, 200, 122, ${alpha * 0.35})`);
  glow.addColorStop(0.7, `rgba(232, 200, 122, ${alpha * 0.12})`);
  glow.addColorStop(1, 'rgba(232, 200, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - radius - 10, cy - radius - 10, radius * 2 + 20, radius * 2 + 20);
  ctx.strokeStyle = `rgba(239, 233, 216, ${alpha})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(239, 233, 216, ${alpha * 0.35})`;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.82, 0, Math.PI * 2);
  ctx.stroke();
}
