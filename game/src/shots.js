// SPDX-License-Identifier: MIT
// shots.js — screenshot presets, read from the page's own query string.
// ?shot=start shows the bright opening, ?shot=mid a half-settled wheel in a
// dimming room, ?shot=dim a nearly whole wheel in deep night, and
// ?shot=breath the closing breathing cue. Players never see these: the page
// without a query opens exactly as the brief asks, at the bright beginning.

import { FRAGMENT_COUNT } from './wheel.js';

function lockFragments(wheel, count) {
  for (let i = 0; i < count && i < FRAGMENT_COUNT; i++) {
    const fragment = wheel.fragments[i];
    fragment.locked = true;
    fragment.settlePulse = 0;
  }
  wheel.settledCount = count;
  wheel.complete = count >= FRAGMENT_COUNT;
}

/**
 * Apply a shot preset. Returns true when a preset ran, so the caller can
 * freeze the wheel's drift and hold the frame still for the camera.
 */
export function applyShotPreset(wheel, breath, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    return true; // the opening, exactly as a player finds it
  }
  if (shot === 'mid') {
    lockFragments(wheel, 4);
    return true;
  }
  if (shot === 'dim') {
    lockFragments(wheel, 7);
    return true;
  }
  if (shot === 'breath') {
    lockFragments(wheel, FRAGMENT_COUNT);
    breath.active = true;
    breath.breathIndex = 1;
    breath.phase = 'in';
    breath.phaseTime = 2.4; // mid-inhale: the circle wide, the word showing
    breath.done = false;
    return true;
  }
  return false;
}
