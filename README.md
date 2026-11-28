# lullock-01

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/itaro91100/lullock-01/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/itaro91100/lullock-01/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle that dims you to sleep: one slow-turning dream wheel of eight star fragments, a night that grows darker and quieter as each star settles home, and a short breathing cue to close the session. No score, no timer, no fail state — just a calm wind-down.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/` with any static server and open `index.html` — the app needs no install and no network.

## How a session goes

Drag the wheel slowly (or use the ← → keys) to turn it. Each of the eight star fragments has a home in the sky: when one drifts close, it settles with a soft chime and a warm glow. As more stars settle, the scene dims, the stars brighten, and the low ambient pad — synthesised live with WebAudio, no audio files — quiets. When the eighth star is home, the wheel blooms and a breathing circle takes over: four slow breaths, in for four seconds and out for six, with the words "breathe in…" and "breathe out…". Then the session rests on "Sleep well." and offers to begin again.

Sound starts on your first drag or keypress (browsers ask for a gesture first) and can be muted any time with the sound button.

## Files

- `game/index.html` — the page; `game/styles.css` — the soft night styling
- `game/src/main.js` — boot, game loop, phases and input
- `game/src/wheel.js` — the dream wheel: turning, settling, drift
- `game/src/render.js` — the canvas night: sky, moon, wheel, dusk
- `game/src/sound.js` — the WebAudio pad, chimes and bloom (all synthesised)
- `game/src/breath.js` — the closing breathing cue
- `game/src/shots.js` — `?shot=start|mid|dim|breath` presets used to take the screenshots in `screenshots/`
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — tiny static server for local play

---

<sub>Entered on [make.fun](https://make.fun/?ref=vg0kgv1n&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
