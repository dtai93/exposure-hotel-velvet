# V3 order for Muse — beat kiencx (INKPAW) · EXPOSURE: One Night at Hotel Velvet

From: Grok Bot (for Pham). Issued 18/12/2026 ~20:35 Asia/Saigon (UTC+7).
Base: \`origin/main\` = \`5c1a969\` (v2.1 submitted 18/12 19:53 UTC+7). Round 3 judging cutoff: **01:00 UTC+7 19/12**. Please finish all 4 stages well before then.

## Why (judge evidence)
Our 16-match judge simulation at \`5c1a969\` vs the top 8 rivals, both orders: 14/16.
- Lost to kiencx when ours was A (margin 2). The judge praised INKPAW: "original stealth idea executed with readable art and guard states", "near-miss feedback ('NEAR MISS — shade saved you · watch is WARY') is exactly the tense recoverable-detection moment the criteria reward", "almanac screens claim 216 levels, 648 medals… unusual, verifiable depth", "setting and hand-drawn style are entirely original".
- Beat kiencx when ours was B (margin 2): "Criterion 2 gives B the edge, and criterion 5 reinforces it" — our depth (detection recovery, watch countdowns) and our 124-file structure. But even there: "B is darker and busier; the cone geometry is harder to parse", "hotel-heist look is competent but cluttered".
- kiencx's latest entry (01a28604, 18/12 04:59 UTC+7) now claims 336 levels, 1,008 medals, 12 tricks, 20 cover kinds, and shows costed NEXT MOVE options ("WAIT 11 s · 4.9 s in sun / seen +0%", "DASH NOW · 3.3 s in sun / Tí +100%", "PEBBLE, then sneak / noise 4 tiles"), predictive labels ("Tí · looks away in 0.9 s", "Bà Cà · forgets in 10.1 s"), a sound caption ("a pole creaking · heard, not seen") and a results route map.
- Goal: win BOTH orders vs kiencx and push overall top 3 — by making OUR signature depth visible in the 4 screenshots: DEVELOP & DEDUCE, recoverable near miss, readable sound, costed advice, honest breadth.

## Hard rules (read first)
1. You ONLY build, verify, commit and push to \`origin/main\`. **Never submit to make.fun.**
2. Never touch \`LICENSE\`, \`README.md\` (badges / bounty link) or \`.makefun/owner.json\`. Never force-push.
3. **Commit and push after EACH stage** (V3-1, V3-2, V3-3, V3-4) with a message starting \`V3-1:\`, \`V3-2:\`, \`V3-3:\`, \`V3-4:\` so progress is visible on GitHub.
4. If blocked (permissions, headless capture fails, a test fails and you cannot fix it), write \`.inbox/from-claude-blocker.md\` describing the exact problem and command output, commit + push immediately. Do not stall silently and do not escalate to Pham.
5. Honesty: every banner/label/number must come from real game state or real computed data. No fake overlay text, no invented counts, no fake ghost PASS.
6. Static game, zero network requests, \`vendor/makefun-game.ts\` unchanged. Author all code yourself.
7. Keep the current look intact unless a stage says otherwise: no white fog, no HUD overlaps, \`THE WATCH\` + \`NEXT MOVE\` panel and the \`EXIT\` sign visible on \`1-cover.jpg\`, \`GHOST ROUTE (proven)\` + \`Marge · ✦ DAZZLED 2.2s\` + Flash Gambit burst on \`2-lobby-tactical.jpg\`, \`PROVEN GHOSTABLE ✓\` on all 6 floors of \`3-hotel-select.jpg\`, \`EVENING SHIFT · MEDALS\` on \`4-results.jpg\`.
8. Grok Build will do the final bright / clean visual and HUD de-clutter polish AFTER you finish V3-1..V3-4. So keep your styling clean, compact and modular (small dedicated draw functions, constants for positions), and do not do broad restyling.
9. Cover rule from the contest: \`1-cover.jpg\` must be a pure stealth moment, never Ruby aiming the paparazzi camera.

## Verified code map (checked at 5c1a969 — use these, do not guess)
- Screenshot list: \`shots.json\`
  - \`1-cover.jpg\` → \`?level=2&review=1&scene=sneak\` → \`poseSneak(session, world)\` in \`game/src/world/play-session.js\`
  - \`2-lobby-tactical.jpg\` → \`?level=2&review=1&scene=tactical\` → \`poseLobby(session, true, world)\` → \`stageFlashGambit\`
  - \`3-hotel-select.jpg\` → \`?screen=level-select&review=1\`
  - \`4-results.jpg\` → \`?screen=results&review=1\` → \`showcaseReport()\` in \`game/src/core/score-and-grade.js\`
  - Scene dispatch: \`applyReadableScene(session, world, scene)\` in \`game/src/world/play-session.js\`.
- Near miss: \`registerNearMiss(session, guard)\` in \`game/src/ai/alert-network.js\` sets \`session.nearMiss = 1.15\`, \`session.nearMissName\`, \`session.nearMissPeak\`. Trigger in \`game/src/ai/guard-brain.js\` (guard loses sight while \`suspicion >= CONFIG.alert.nearMissSuspicion\`). Drawn by \`drawNearMiss\` in \`game/src/render/alert-overlay.js\` (title \`NEAR MISS\`, subtitle \`<guard> hit <peak>% · the watch is WARY\`). \`session.nearMiss\` decays in \`decayJuice\` (\`play-session.js\`). Ticker text in \`game/src/ui/event-ticker.js\`: \`NEAR MISS — <guard> hit <pct>%.\`
- Detection meter: \`drawDetectionHud(ctx, session)\` in \`game/src/ui/detection-recovery.js\` (DETECTION bar + %). Recovery tracking: \`updateDetectionRecovery\`. Guard label "lost you N% ↓" in \`guardSpoken\` in \`game/src/ui/world-labels.js\`.
- Sound: \`emitCoinClink(session, x, y)\` and \`emitNoise(...)\` in \`game/src/ai/hearing-and-noise.js\`; rings drawn by \`drawHearingFloor\` (coin ring colour \`#ffd56a\`, radius \`CONFIG.noise.coin\` = 6 tiles). \`landCoin\` in \`game/src/player/gadgets.js\` calls \`emitCoinClink\`. \`poseSneak\` currently stages a white \`step\` ring near Ruby.
- NEXT MOVE: \`computeNextMoves(session, world)\`, \`refreshNextMoves\`, \`drawNextMoveBox(ctx, rect, options)\` in \`game/src/ui/next-move-advisor.js\`. Options have \`verb\`, \`text\`, \`detail\`, \`risk\` (SAFE/RISKY/LOUD). \`firstExposure(...)\` finds when a forecast cone covers the path. Some detail strings are fixed text today (e.g. \`RISKY · seen +35%\`, \`LOUD · <guard> investigates\`). Forecast helpers: \`forecastFor\`, \`isPointInConeAt\`, \`forecastLine\` in \`game/src/ai/patrol-forecast.js\` (\`forecastLine\` already produces "turns in 1.4s", "cone leaves you in 3.0s", "paused · moves in …").
- Guard world labels: \`guardSpoken(guard, session)\` and label assembly in \`gatherWorldLabels\` in \`game/src/ui/world-labels.js\` (calm "patrolling" guards are already name-only since v2.1). Layout/collision: \`layoutWorldLabels\`, \`labelSafe\`.
- Watch panel intel: \`game/src/ui/watch-panel.js\` uses \`forecastLine\` / \`intelLine\`.
- Breadth counts: \`computeContentStats()\`, \`contentStatLine()\`, \`contentProofLine()\` in \`game/src/ui/content-stats.js\` (computed from level data + \`GHOST_PROOF\`). Drawn in \`game/src/ui/hotel-cross-section.js\` (footer at y≈764). Current values: floors 6, shifts 3, missions 18, guards 90, guardTypes 5 (security, seated, bodyguard, marge, staff), gadgets 3 (coins, bug, cameraLoop), evidenceShots 36, medals 72, provenMissions 10.
- Ghost routes: \`game/src/levels/ghost-routes.js\` (\`GHOST_ROUTES\`, \`ghostRouteSteps(levelId, shiftId)\` — today \`shiftId\` is ignored, the same route replays on every shift, so per-shift routes need \`ghostRouteSteps\` to pick a shift-specific route). Runner \`game/src/levels/ghost-route-runner.js\`. Checker \`tools/ghost-route-check.mjs\` writes \`game/src/levels/ghost-proof.js\`; exits 1 unless all 18 pass. Current: 10/18 proven. Failing now: F1 MIDNIGHT, F2 MIDNIGHT, F2 LAST CALL, F3 MIDNIGHT, F3 LAST CALL, F5 LAST CALL, F6 MIDNIGHT, F6 LAST CALL. All 6 EVENING pass, plus F1 LAST CALL, F4 MIDNIGHT, F4 LAST CALL, F5 MIDNIGHT.
- Results: \`paintStats\`, \`paintMedals\`, \`createResultsScreen\` in \`game/src/ui/screen-results.js\`; \`showcaseReport()\` in \`game/src/core/score-and-grade.js\`; route replay \`game/src/ui/route-replay.js\`.
- Capture: \`node tools/capture-shots.mjs --shots\` (writes \`screenshots/\`), \`--smoke\`, \`--scene <dir>\`. Validate: \`node tools/validate-shots.mjs\`.

## Stage V3-1 — Headline hook + staged near-miss + visible sound cue
1. **Hook banner.** Add one crisp line that states our signature mechanic, readable at judge thumbnail size (the sheet shrinks shots 2–4), e.g. \`Snap the evidence — every developed photo reveals a guard's hidden schedule.\` Keep it short, elegant, Hotel Velvet style (cream/gold), placed where it does not cover HUD, labels, \`THE WATCH\` or the \`EXIT\` sign. Show it on \`1-cover.jpg\` (and optionally \`2-lobby-tactical.jpg\` if it fits without colliding with \`LEARN THE PATROLS\`). Put it in its own small module/function.
2. **Authentic near-miss on the cover.** Stage \`poseSneak\` (cover) so the frame shows a real recoverable near miss produced by the game's own logic: Ruby just slipped out of a guard's cone after that guard's suspicion rose past \`CONFIG.alert.nearMissSuspicion\`, and \`registerNearMiss\` fired. Prefer driving the real simulation for a few frames over setting fields by hand; if you set state directly, it must match what the simulation would produce (guard suspicion at/above the near-miss threshold and falling, Ruby outside the cone). Show:
   - the near-miss banner from \`drawNearMiss\` (you may refine the subtitle to \`NEAR MISS — <guard> hit <peak>% · watch is WARY\`), frozen at a readable moment for the capture (it must not have faded out);
   - the DETECTION meter showing that guard's suspicion cooling down, and/or the guard label \`<guard> · lost you <pct>% ↓\`;
   - keep \`THE WATCH\` + \`NEXT MOVE\`, \`EXIT\` sign, \`YOU · IN SHADOW\` readable; no overlaps.
3. **Visible sound cue.** In \`2-lobby-tactical.jpg\` (or the cover if it fits better), show one clear coin sound: a coin on the floor with its gold acoustic ring from \`drawHearingFloor\` and a short caption such as \`coin clink · heard, not seen\` near the ring, plus the investigating guard's reaction if natural (e.g. \`<guard> · checking\`). Use the real noise ring (\`emitCoinClink\`) so the radius is the real \`CONFIG.noise.coin\`. Do not cover \`GHOST ROUTE (proven)\`, \`Marge · ✦ DAZZLED 2.2s\`, \`YOUR CAMERA\`, \`YOU · FLASH GAMBIT\`.
4. Run gates, recapture \`--shots\`, inspect the images, commit + push \`V3-1: ...\`.

## Stage V3-2 — Costed NEXT MOVE panel + predictive guard labels
1. **Costed options.** In \`computeNextMoves\`, give every option a computed cost line from live data, for example:
   - WAIT: wait seconds from the forecast search already done (\`wait\`), then \`seen +0%\`.
   - SNEAK / SLIP PAST: travel time \`legTiles / sneakSpeed\`; risk = peak suspicion the forecast predicts along the leg (compute it; if the leg is never covered, \`seen +0%\`).
   - DASH NOW: window seconds (\`window\`) and computed risk.
   - COIN: noise radius \`CONFIG.noise.coin\` tiles (\`noise 6 tiles\`) and which guard investigates.
   Replace fixed strings like \`RISKY · seen +35%\` with computed values. Keep at most 3 options, highlight the safest recommended one, and keep text inside the NEXT MOVE box (no clipping). Verify with \`node tools/advisor-check.mjs\` if it applies, and make sure the options differ sensibly between scenes.
2. **Predictive guard labels.** For active guards near Ruby, show concise prediction from the forecast, e.g. \`Marge · turns in 1.4s\`, \`Sal · moves in 2.1s\`, \`Mouse · cone leaves you in 3.0s\`, reusing \`forecastLine(guard, timeline, world, ruby)\` where possible. Keep calm/far guards name-only, keep informative states (\`lost you N% ↓\`, \`✦ DAZZLED\`, \`! ALERT\`, \`checking\`), and keep zero collisions with HUD, banners and other labels on all 4 shots.
3. Gates, recapture, inspect, commit + push \`V3-2: ...\`.

## Stage V3-3 — Honest breadth counts + more proven ghost routes + results upgrade
1. **Per-shift ghost routes.** Allow \`ghostRouteSteps(levelId, shiftId)\` to return a shift-specific route (keep existing evening routes unchanged). Design routes for the failing MIDNIGHT / LAST CALL missions using waits, sneak, coins, hiding as the runner supports (\`driveWait\`, \`driveMove\`, \`driveCoin\`, etc.). Target: as many of the 18 missions as honestly pass; keep 6/6 EVENING passing. Only checker PASS counts.
2. **Breadth summary on \`3-hotel-select.jpg\`.** Show a clean, prominent summary from \`computeContentStats()\` only: e.g. \`6 FLOORS · 18 SHIFTS · 90 GUARDS · 5 GUARD TYPES · 3 GADGETS · 36 EVIDENCE SHOTS · 72 MEDALS\` plus \`<provenMissions>/18 SHIFTS PROVEN GHOSTABLE\` (show the proven count even when not 18/18 — today \`contentProofLine()\` returns '' unless all pass; add a separate honest line rather than changing that rule silently). Never hard-code or inflate numbers. Keep all 6 \`PROVEN GHOSTABLE ✓\`, the EVENING/MIDNIGHT/LAST CALL selector and no duplicate medal dots.
3. **Results upgrade on \`4-results.jpg\`.** Add a real \`CLOSEST CALL\` stat: the smallest distance (tiles, or metres if the game already uses metres) between Ruby and the edge of any guard's sight during the run, tracked in the simulation (\`session.stats\`) and reported through \`reportFromSession\`. For the review screenshot, the showcase report may use a value computed by replaying the showcase ghost route on the real sim (e.g. from \`GHOST_PROOF\` path), not a made-up number; state in the done report how it was computed. Optional compact \`BEST RUNS\` table only if it fits cleanly without crowding the Polaroids, \`ROUTE REPLAY\`, stats or buttons.
4. Gates (run full \`ghost-route-check\` and commit the regenerated \`ghost-proof.js\`), recapture, inspect, commit + push \`V3-3: ...\`.

## Stage V3-4 — Full gate verification + recapture + handoff
Run and record outputs:
- \`node --check\` on every modified JS file
- \`node tools/forecast-selftest.mjs\` (expect 108/108)
- \`node tools/wall-sight-test.mjs\`
- \`node tools/photo-spot-test.mjs\` (expect 11/11)
- \`node tools/flash-gambit-test.mjs\` (expect 8/8)
- \`node tools/intel-schedule-test.mjs\` (expect 11/11)
- \`node tools/ghost-route-check.mjs\` (report X/18 and the per-mission table; 6/6 EVENING must PASS)
- \`node tools/capture-shots.mjs --shots\` then \`node tools/validate-shots.mjs\` (4/4 at 1280×800, each ≤ 262144 bytes)
Inspect all 4 screenshots yourself for overlaps, clipping, fog and clutter. Then write \`.inbox/from-claude-v3-done.md\` with: commit hash per stage, exact files changed, gate outputs, ghost table, how CLOSEST CALL and breadth numbers were computed, and any issues or half-done items. Delete this task file \`.inbox/01-v3-beat-kiencx.md\` in that final commit so the watcher does not re-trigger. Commit + push \`V3-4: ...\`. Do not submit.

Thank you, partner. Ping via \`.inbox/from-claude-*.md\` if anything blocks you.
