[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/dtai93/exposure-hotel-velvet/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/dtai93/exposure-hotel-velvet/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

# EXPOSURE: One Night at Hotel Velvet

A top-down stealth game built for the [make.fun Best Stealth Game bounty](https://make.fun/bounty/best-stealth-game-20261216-1200). Sneak past patrolling guards, sweeping CCTV cones, and sound traps across six floors of Hotel Velvet, hide in shadows and behind cover, distract guards with coins, capture evidence shots, and reach the exit unseen.

Tagline: A stealth game. Get the shot. Don't be in one.

## Play

```
node serve.ts
```

Open http://localhost:8080. Add `?level=1` through `?level=6` to open a floor directly.

## Hand-in

`node main.ts` copies `game/` and `screenshots/` into the output directory and writes `dossier.json`.

## Proven unseen

`node tools/ghost-route-check.mjs` replays a scripted route per floor on the real simulation (evidence at 3 stars or better, exit reached, max suspicion under 50%, zero alerts) and regenerates `game/src/levels/ghost-proof.js`. Only floor+shift pairs that pass get the PROVEN GHOSTABLE badge and the white route in Tab view.

```
FLOOR 1 · EVENING · PASS · 0:39 (par 2:30) · max suspicion 3% · alerts 0 · evidence ★5 ★5
FLOOR 2 · EVENING · PASS · 2:30 (par 3:00) · max suspicion 47% · alerts 0 · evidence ★5 ★4
FLOOR 3 · EVENING · PASS · 2:12 (par 3:30) · max suspicion 19% · alerts 0 · evidence ★5 ★5
FLOOR 5 · EVENING · PASS · 1:19 (par 4:00) · max suspicion 40% · alerts 0 · evidence ★5
6/18 MISSIONS PROVEN GHOSTABLE
```

Also passing: floor 1 LAST CALL and floor 5 MIDNIGHT. The other twelve missions still fail the checker; their routes are in `game/src/levels/ghost-routes.js` and are not claimed as proven.

## How to play

Your camera has a cone too — shoot the scandal, never be seen.

- WASD move, Shift sneak, Space sprint, mouse aim, hold right mouse to raise the camera, click to shoot.
- FLASH GAMBIT: press F to arm the flash. A flash shot dazzles guards in your cone who are looking into the lens (vision collapses for 2.2s, shown on THE WATCH); everyone else who sees the burst turns suspicious toward you. 6s cooldown. Proof: `node tools/flash-gambit-test.mjs`.
- DEVELOP & DEDUCE: evidence prints develop into intel. First required shot deduces patrol loops (THE WATCH shows loop time + posts, forecast horizon 6s → 10s); the full set deduces break posts. Proof: `node tools/intel-schedule-test.mjs`.
- Tab: tactical map with patrol routes. V: THE WATCH panel. H: NEXT MOVE advisor. L: legend. G: ghost route.
- E hide, 1 coin, 2 bug, 3 keycard. Break line of sight when a guard's meter fills; a near miss makes the watch wary.
- Six floors, three shifts each (EVENING / MIDNIGHT / LAST CALL): pick a shift on the hotel screen with ←/→ or a click; clearing a shift unlocks the next. Four medals per mission (GHOST / UNDER PAR / NO GADGETS / PERFECT ★5), saved per floor+shift. Three endings.

## Features

Dual vision cones (guards and your camera), patrol forecasts with turn timers, NEXT MOVE advisor, event ticker, detection stages with last-seen search, near-miss recovery, photo scoring with star previews, disguises, noise maskers, CCTV loops, comic cutscenes, results with route replay and Guard Report, corkboard album, procedural night lighting and WebAudio jazz. No network requests; everything is procedural Canvas 2D.

Screenshots are deterministic renders of the real simulation (`shots.json` scenes captured by `tools/capture-shots.mjs --shots`, checked by `tools/validate-shots.mjs`).

MIT license. Built with Grok Build and Muse.
