# URGENT FIX ORDER — M2 Real Tactical Wings & 100% Wing Ghost Proof (Pause M3, Fix M2 First)

**PRIORITY: IMMEDIATE — PAUSE M3 AND FIX M2 FIRST.**

## Mandatory 10-Second Pickup ACK
Within **10 seconds** of reading this order, create `.inbox/ack-07-v3-fix-m2-tactical-wings.md` with:
- Timestamp (Asia/Saigon UTC+7 — verify local time, do not label UTC as UTC+7)
- Order name (`07-v3-fix-m2-tactical-wings.md`)
- Current stage you are starting
Then `git add .inbox/ack-07-v3-fix-m2-tactical-wings.md && git commit -m "chore(inbox): ack 07-v3-fix-m2" && git push origin main` immediately.

## Why M2 (`5936c7e`) Was Rejected on Live Review
Our automated review of `5936c7e` caught TWO defects:

1. **Wings (`east`, `service`, `suite`) Are Full-Map Mirror/Rotation Clones (UNACCEPTABLE):**
   - `east` is a 100% horizontal flip of `main` on 11/12 floors (Floor 4 `east` has identical walls to `main`).
   - `service` is a ~99.4% vertical flip of `main`.
   - `suite` is a 100% 180° rotation of `main` on 11/12 floors (Floor 4 `suite` has identical walls to `main`).
   - Do **NOT** apply horizontal flip, vertical flip, or 180° rotation to generate wings! Judges inspecting `game/src/levels/wing-layouts.js` will immediately flag full-map mirror/rotation functions as cheap padding.

2. **Wing Ghost Routes Are Not 100% Proven:**
   - `tools/ghost-route-check.mjs` still only loops 36/36 (not all 4 wings).
   - Running `runGhostRoute` across 12 floors × 4 wings × 3 shifts only passes **124/144** (20 failures, mostly floors 2–6 including `6:service` evening).

## Required Fixes (Complete Before Continuing M3/M4)
1. **Rewrite `game/src/levels/wing-layouts.js` Using Real Tactical Edits (NO Full-Map Mirror/Rotate):**
   - Keep each floor in its **original orientation** (zero `flipX`, zero `flipY`, zero `rot180` transforms!).
   - Build each wing (`east`, `service`, `suite`) by applying genuine tactical architectural & security changes to the floor's base layout:
     - **`east` (East Wing):** Relocate/carve 2+ interior doorways/wall openings (closing old shortcut tiles and opening alternate corridor links), shift the `EXIT` to an alternate valid perimeter/wing room, and re-phase/adjust guard patrol timing & waypoints.
     - **`service` (Service Wing):** Open/close distinct service corridors (different interior wall edits from `east`), add a `keycard` (`Y`) + `keydoor` security chokepoint (or relocate the keycard/keydoor pair if the floor already has one), and add/adjust a service guard or sound masker.
     - **`suite` (Private Suite):** Carve distinct private-suite partition edits (different from `east` and `service`), add an extra patrol guard + CCTV camera + 2+ dark shadow/hiding alcoves, and adjust evidence/exit placement for a genuinely harder tactical puzzle.
   - Ensure every wing (`east`, `service`, `suite`) differs materially from `main` AND from the other two wings on the same floor (different interior wall/door tiles, different guard count or waypoints, different exit or keydoor/CCTV setup).
2. **Strengthen `tools/level-validate.mjs` Against Wing Mirror/Rotate Cloning:**
   - For every floor `f` and every wing `w` in `['east', 'service', 'suite']`:
     - Compute interior wall-topology overlap between `(f, w)` and `(f, main)` under **H-flip, V-flip, and 180° rotation**; **FAIL (exit 1)** if ANY transformed overlap exceeds **85%** (banning mirror/rotation clones).
     - Also verify `(f, w)` actually modifies at least **8 interior wall/door/keydoor tiles** relative to `(f, main)` (and differs from the other two wings by at least 8 interior tiles) AND passes full connectivity/playability checks.
3. **Prove 100% of Wing Ghost Routes (`144/144` for 3 hours, or `336/336` if you already wired 7 hours):**
   - Update `tools/ghost-route-check.mjs` so it loops **ALL 12 floors × ALL 4 wings × ALL active hours** (no more 36-only loop!) and exits 0 ONLY when **100% pass** (`0` failures, suspicion < 0.50, unseen, all evidence snapped, reached EXIT).
   - Fix all failing routes/wing placements on Floors 1–12 until `node tools/ghost-route-check.mjs` exits 0 with 100% PASS.
4. **Keep Shots 1, 2, 4 Untouched** (`46a3374`).
5. **Verify, Commit & Push M2-Fix, Then Continue Directly to M3 → M4:**
   - Run all gates: `node --check` on changed files, `node tools/level-validate.mjs` (48 layouts + anti-clone floor & wing checks PASS), `node tools/wall-sight-test.mjs`, `node tools/photo-spot-test.mjs`, `node tools/flash-gambit-test.mjs`, `node tools/intel-schedule-test.mjs`, `node tools/advisor-check.mjs`, `node tools/ghost-route-check.mjs` (100% PASS across all wings, exit 0), `node tools/validate-shots.mjs`.
   - Commit with `V3-5 M2-fix: real tactical wing edits (no mirror/rotate) + 100% wing ghost proof` and push to `origin/main` (delete `.inbox/07-v3-fix-m2-tactical-wings.md` and its ack when done, or write `.inbox/from-claude-m2-fixed.md`).
   - Then proceed directly to M3 → M4 (pushing a quick 10s `.inbox/ack-*.md` at the start of each stage).
   - NEVER submit to make.fun.
