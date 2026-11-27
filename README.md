[![Gobble Run](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/mattchen1029/turkey-run-game-20261127/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/mattchen1029/turkey-run-game-20261127/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble Run — A Thanksgiving Escape

An original turkey escape game built for make.fun's
[“Make the best turkey escape game” bounty](https://make.fun/bounty/turkey-run-game-01)
($250 in USDC, top 20 entries share the prize). Thanksgiving is coming, and
so is the farmer: outrun him from the farmyard, through the barn, past the
oven — and out the kitchen door to freedom.

## How to play

- **Jump:** SPACE / ↑ / W / click (press twice for a double jump)
- **Slide:** ↓ / S — slide under the swinging carving knife, or duck into a
  haystack to hide while the farmer runs past
- **Sprint:** → / D · **Ease off:** ← / A (time the carving knife)
- **Pause:** P · **Mute:** M · **Start / restart:** SPACE or click

## The run

Three stages, one escape — 2,700 feet in all:

1. **The Farmyard** — fences, hay bales, pumpkin piles and mud puddles.
2. **The Barn** — crates, hay bales, and the first swinging carving knife.
3. **The Kitchen** — the hot oven, carving knives, pots and tables.

The farmer chases from behind the whole way: every stumble lets him gain,
every clean dodge and every corn cob pushes him back. Grab corn for points,
catch a golden feather for a 4-second dash, and find a rare slice of pie for
an extra life. Three hearts — lose them all, or let the farmer catch up, and
it's dinner time. Reach the forest gate and the turkey is free.

## What's inside

- `game/index.html` — the page; `game/style.css` — autumn styling
- `game/src/config.js` — all tuning numbers (physics, stages, obstacles)
- `game/src/random.js` — seeded random numbers for deterministic scenes
- `game/src/art.js` — every sprite drawn in canvas (turkey, farmer, farm,
  kitchen — no image files)
- `game/src/audio.js` — synthesized WebAudio sounds (gobbles, clucks, alarm,
  fanfare — no audio files)
- `game/src/world.js` — game state, physics, spawning, collisions, the
  farmer chase, stages, win/lose
- `game/src/input.js` — keyboard and mouse input
- `game/src/render.js` — the world, HUD and title/end screens
- `game/src/shots.js` — the staged screenshot scenes (`?shot=start|play|
  kitchen|end&seed=7`)
- `game/src/main.js` — bootstrap and game loop
- `main.ts` — the Node 22 entry program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the game: title, farmyard play,
  kitchen play, escaped

## Play it locally

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: the game is plain static files under
`game/`. Screenshots are staged with `?shot=start|play|kitchen|end&seed=7`
(see `shots.json`).
