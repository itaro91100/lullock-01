// SPDX-License-Identifier: MIT
// render.js — draws the night: a deep indigo sky, the dream wheel at its
// centre, home glimmers waiting in the dark, and the dusk that deepens as
// the puzzle settles. Everything is drawn, nothing is loaded: no images.

import { FRAGMENT_COUNT, fragmentAngle } from './wheel.js';

const TAU = Math.PI * 2;

function makeStars(seed) {
  // A fixed, seeded field of stars so the sky is the same every visit.
  let s = seed;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const stars = [];
  for (let i = 0; i < 130; i++) {
    stars.push({
      x: next(),
      y: next() * 0.92,
      r: 0.5 + next() * 1.3,
      twinkle: next() * TAU,
      speed: 0.2 + next() * 0.5,
    });
  }
  return stars;
}

const STARS = makeStars(20261128);

function drawSky(ctx, w, h, time, dim) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1b1745');
  sky.addColorStop(0.55, '#100e2c');
  sky.addColorStop(1, '#070818');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Stars grow a little brighter as the room darkens — the night takes over.
  const starBoost = 0.45 + dim * 0.55;
  for (const star of STARS) {
    const tw = 0.6 + 0.4 * Math.sin(time * star.speed + star.twinkle);
    ctx.globalAlpha = starBoost * tw;
    ctx.fillStyle = '#e8e4ff';
    ctx.beginPath();
    ctx.arc(star.x * w, star.y * h, star.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, cx, cy, dim) {
  // A low, sleepy moon behind the wheel, barely there at first.
  const glow = ctx.createRadialGradient(cx, cy - 190, 10, cx, cy - 190, 150);
  const a = 0.10 + dim * 0.16;
  glow.addColorStop(0, `rgba(232, 200, 122, ${a})`);
  glow.addColorStop(1, 'rgba(232, 200, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 160, cy - 350, 320, 320);
  ctx.fillStyle = `rgba(239, 233, 216, ${0.55 + dim * 0.3})`;
  ctx.beginPath();
  ctx.arc(cx, cy - 190, 26, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(16, 14, 38, 0.35)';
  ctx.beginPath();
  ctx.arc(cx - 8, cy - 196, 6, 0, TAU);
  ctx.arc(cx + 7, cy - 184, 4, 0, TAU);
  ctx.fill();
}

function drawHomeGlimmers(ctx, cx, cy, radius, wheel, dim) {
  // Faint rings mark where each star belongs, so the player can feel the
  // constellation taking shape long before it is whole.
  for (const fragment of wheel.fragments) {
    if (fragment.locked) continue;
    const x = cx + Math.cos(fragment.home) * radius;
    const y = cy + Math.sin(fragment.home) * radius;
    ctx.strokeStyle = `rgba(185, 168, 232, ${0.10 + dim * 0.12})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = `rgba(185, 168, 232, ${0.14 + dim * 0.14})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, TAU);
    ctx.fill();
  }
}

function drawFragment(ctx, x, y, angle, locked, pulse, dim) {
  // One petal-star: a soft four-point star inside a petal, drawn at its angle.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  const gold = locked ? 232 : 185;
  const glow = locked ? 0.95 : 0.55 + dim * 0.2;
  const pulseGlow = pulse * 0.8;
  ctx.globalAlpha = Math.min(1, glow + pulseGlow);
  ctx.fillStyle = locked
    ? `rgba(232, 200, 122, ${0.85 + pulse * 0.15})`
    : 'rgba(185, 168, 232, 0.75)';
  // Petal.
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.quadraticCurveTo(13, -8, 9, 8);
  ctx.quadraticCurveTo(0, 16, -9, 8);
  ctx.quadraticCurveTo(-13, -8, 0, -20);
  ctx.fill();
  // Four-point star at the petal's heart.
  ctx.fillStyle = locked ? '#fff6dd' : '#e8e4ff';
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(2, -2, 9, 0);
  ctx.quadraticCurveTo(2, 2, 0, 9);
  ctx.quadraticCurveTo(-2, 2, -9, 0);
  ctx.quadraticCurveTo(-2, -2, 0, -9);
  ctx.fill();
  if (pulse > 0) {
    ctx.strokeStyle = `rgba(232, 200, 122, ${pulse * 0.7})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 20 + (1 - pulse) * 22, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawWheel(ctx, cx, cy, radius, wheel, time, dim) {
  // The ring the fragments ride on.
  ctx.strokeStyle = 'rgba(185, 168, 232, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(185, 168, 232, 0.12)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 26, 0, TAU);
  ctx.stroke();

  // A slow shimmer runs around the ring so the wheel always feels alive.
  const shimmer = (time * 0.05) % TAU;
  const sx = cx + Math.cos(shimmer) * radius;
  const sy = cy + Math.sin(shimmer) * radius;
  const shimmerGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 40);
  shimmerGlow.addColorStop(0, 'rgba(232, 200, 122, 0.18)');
  shimmerGlow.addColorStop(1, 'rgba(232, 200, 122, 0)');
  ctx.fillStyle = shimmerGlow;
  ctx.fillRect(sx - 42, sy - 42, 84, 84);

  for (const fragment of wheel.fragments) {
    const a = fragmentAngle(wheel, fragment);
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    drawFragment(ctx, x, y, a, fragment.locked, fragment.settlePulse, dim);
  }

  // The hub: a quiet crescent that never moves, the wheel's still centre.
  ctx.fillStyle = 'rgba(239, 233, 216, 0.8)';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#100e2c';
  ctx.beginPath();
  ctx.arc(cx + 6, cy - 3, 13, 0, TAU);
  ctx.fill();
}

/** The dusk: a veil of night that deepens with progress, never in one jump. */
function drawDusk(ctx, w, h, dim) {
  if (dim <= 0) return;
  const veil = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.75);
  veil.addColorStop(0, `rgba(4, 5, 20, ${dim * 0.28})`);
  veil.addColorStop(1, `rgba(4, 5, 20, ${dim * 0.62})`);
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);
}

export function renderScene(ctx, w, h, wheel, time, dim) {
  const cx = w / 2;
  const cy = h / 2 + 10;
  const radius = 185;
  drawSky(ctx, w, h, time, dim);
  drawMoon(ctx, cx, cy, dim);
  drawHomeGlimmers(ctx, cx, cy, radius, wheel, dim);
  drawWheel(ctx, cx, cy, radius, wheel, time, dim);
  drawDusk(ctx, w, h, dim);
}
