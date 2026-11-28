// SPDX-License-Identifier: MIT
// sound.js — everything heard is synthesised live with WebAudio: a low,
// slow-breathing pad for the night, a soft chime when a star settles, and a
// warm bloom when the wheel is whole. No audio files, no network.

export function createSound() {
  return {
    ctx: null,
    master: null,
    padGain: null,
    enabled: true,
    started: false,
    chimeNotes: [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5],
  };
}

function ensureContext(sound) {
  if (sound.ctx) return true;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    sound.ctx = new AudioContext();
    sound.master = sound.ctx.createGain();
    sound.master.gain.value = sound.enabled ? 0.9 : 0;
    sound.master.connect(sound.ctx.destination);
    return true;
  } catch {
    return false;
  }
}

/** Start the pad. Browsers need a gesture first, so call this from input. */
export function startPad(sound) {
  if (sound.started) return;
  if (!ensureContext(sound)) return;
  const ctx = sound.ctx;
  if (ctx.state === 'suspended') void ctx.resume();
  sound.padGain = ctx.createGain();
  sound.padGain.gain.value = 0.0;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.Q.value = 0.4;
  sound.padGain.connect(filter);
  filter.connect(sound.master);
  // Two detuned low voices, a fifth apart, breathing very slowly.
  const voices = [
    { freq: 110.0, type: 'sine', gain: 0.05 },
    { freq: 164.81, type: 'triangle', gain: 0.028 },
    { freq: 220.0, type: 'sine', gain: 0.016 },
  ];
  for (const voice of voices) {
    const osc = ctx.createOscillator();
    osc.type = voice.type;
    osc.frequency.value = voice.freq;
    const g = ctx.createGain();
    g.gain.value = voice.gain;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + Math.random() * 0.03;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = voice.gain * 0.5;
    lfo.connect(lfoGain);
    lfoGain.connect(g.gain);
    osc.connect(g);
    g.connect(sound.padGain);
    osc.start();
    lfo.start();
  }
  // Fade the pad in over six unhurried seconds.
  sound.padGain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 6);
  sound.started = true;
}

/** The pad quiets as the night deepens: progress 0 (bright) to 1 (asleep). */
export function setQuiet(sound, progress) {
  if (!sound.started || !sound.padGain) return;
  const target = 0.5 * (1 - progress * 0.72);
  sound.padGain.gain.setTargetAtTime(target, sound.ctx.currentTime, 1.2);
}

/** One soft chime when a star settles, rising gently with each one found. */
export function playChime(sound, settledCount) {
  if (!sound.ctx || !sound.enabled) return;
  const ctx = sound.ctx;
  const freq = sound.chimeNotes[Math.min(settledCount - 1, sound.chimeNotes.length - 1)];
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4);
  osc.connect(g);
  g.connect(sound.master);
  osc.start();
  osc.stop(ctx.currentTime + 2.5);
}

/** A warm three-note bloom when the wheel is whole. */
export function playBloom(sound) {
  if (!sound.ctx || !sound.enabled) return;
  const ctx = sound.ctx;
  [261.63, 329.63, 392.0].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    const t0 = ctx.currentTime + i * 0.35;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4);
    osc.connect(g);
    g.connect(sound.master);
    osc.start(t0);
    osc.stop(t0 + 4.2);
  });
}

export function setEnabled(sound, enabled) {
  sound.enabled = enabled;
  if (sound.master && sound.ctx) {
    sound.master.gain.setTargetAtTime(enabled ? 0.9 : 0, sound.ctx.currentTime, 0.3);
  }
}
