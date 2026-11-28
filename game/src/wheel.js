// SPDX-License-Identifier: MIT
// wheel.js — the dream wheel: one slow-turning ring of eight star fragments.
// Each fragment has a home angle in the sky. As the wheel turns, a fragment that
// drifts close to its home settles there with a soft chime and stays. When all
// eight have settled, the constellation is whole and the session can close.

export const FRAGMENT_COUNT = 8;
export const SNAP_TOLERANCE = 0.085; // radians (~5 degrees) — generous, never fussy
export const MAX_TURN_SPEED = 0.55; // radians per second — the wheel never hurries
export const DRIFT_SPEED = 0.018; // the wheel's own barely-there drift

// Home angles are scattered on purpose: no two fragments settle at the same
// turn of the wheel, so the player keeps turning, slowly, one by one.
const HOME_OFFSETS = [-0.62, 0.41, -0.18, 0.73, -0.9, 0.26, -0.44, 0.58];

export function createWheel() {
  const fragments = [];
  for (let i = 0; i < FRAGMENT_COUNT; i++) {
    const base = (i / FRAGMENT_COUNT) * Math.PI * 2;
    fragments.push({
      index: i,
      base, // angle on the wheel, before the wheel turns
      home: base + HOME_OFFSETS[i], // angle in the sky where it belongs
      locked: false,
      settlePulse: 0, // 1 just after settling, fades to 0 — drives the glow
    });
  }
  return {
    angle: 0.9, // start turned away from every home, so nothing settles at once
    velocity: 0,
    fragments,
    settledCount: 0,
    complete: false,
  };
}

export function fragmentAngle(wheel, fragment) {
  return fragment.locked ? fragment.home : wheel.angle + fragment.base;
}

function angleDistance(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Turn the wheel by `delta` radians, clamped so the wheel can never spin fast,
 * then settle any fragment that has drifted home. Returns the fragments that
 * settled on this step, so the caller can chime for each one.
 */
export function turnWheel(wheel, delta, dt) {
  const maxStep = MAX_TURN_SPEED * dt;
  const clamped = Math.max(-maxStep, Math.min(maxStep, delta));
  wheel.angle += clamped;
  wheel.velocity = dt > 0 ? clamped / dt : 0;
  const settled = [];
  for (const fragment of wheel.fragments) {
    if (fragment.locked) continue;
    const gap = angleDistance(wheel.angle + fragment.base, fragment.home);
    if (Math.abs(gap) < SNAP_TOLERANCE) {
      fragment.locked = true;
      fragment.settlePulse = 1;
      wheel.settledCount += 1;
      settled.push(fragment);
    }
  }
  if (wheel.settledCount === FRAGMENT_COUNT) wheel.complete = true;
  return settled;
}

/** The wheel's own drift: a breath-slow turning even when untouched. */
export function driftWheel(wheel, dt) {
  if (wheel.complete) return [];
  return turnWheel(wheel, DRIFT_SPEED * dt, dt);
}

export function updatePulses(wheel, dt) {
  for (const fragment of wheel.fragments) {
    if (fragment.settlePulse > 0) {
      fragment.settlePulse = Math.max(0, fragment.settlePulse - dt * 0.45);
    }
  }
}

export function resetWheel(wheel) {
  wheel.angle = 0.9;
  wheel.velocity = 0;
  wheel.settledCount = 0;
  wheel.complete = false;
  for (const fragment of wheel.fragments) {
    fragment.locked = false;
    fragment.settlePulse = 0;
  }
}
