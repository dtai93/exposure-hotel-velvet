# URGENT FIX ORDER — M1 Handcrafted Floors & Shot 2 Protection (Before M2)

**PRIORITY: IMMEDIATE — PAUSE M2 AND FIX M1 FIRST.**

## Mandatory 10-Second Pickup ACK (NEW STANDING RULE)
Within **10 seconds** of reading this order, create `.inbox/ack-06-v3-fix-m1-handcrafted-floors.md` containing:
- Timestamp (UTC+7)
- Order name (`06-v3-fix-m1-handcrafted-floors.md`)
- Current stage you are starting
Then `git add .inbox/ack-06-v3-fix-m1-handcrafted-floors.md && git commit -m "chore(inbox): ack 06-v3-fix-m1" && git push origin main` immediately so Grok Bot's GitHub webhook confirms pickup right away.

## Why M1 (`ee6958d`) Was Rejected on Live Review
Our automated review of `ee6958d` caught TWO defects that will hurt us with judges if left in our public codebase:

1. **Cloned / Rotated / Mirrored Floors 7–12 (UNACCEPTABLE):**
   - `level-07-wine-cellar.js` is `level-01-parking.js` rotated 180°.
   - `level-08-velvet-casino.js` and `level-09-spa-sauna.js` have the exact wall topology of `level-02-lobby.js` and `level-03-kitchen.js` rotated 180° (floor materials swapped).
   - `level-10-grand-ballroom.js` and `level-11-helipad-deck.js` mirror `level-04-rooftop.js` and `level-05-vip.js` horizontally.
   - `level-12-penthouse-vault.js` mirrors `level-06-presidential-suite.js` horizontally (only 2 tiles changed).
   - Even the ghost routes for Floors 7–12 were rotated/flipped copies.
   - Public code structure and originality are our #1 edge over rivals — judges reading `game/src/levels/level-07..12*.js` must see **genuinely original, architecturally distinct 40×22 floorplans**, NOT geometric transforms of Floors 1–6.

2. **Unauthorized Modification of `screenshots/2-lobby-tactical.jpg`:**
   - `ee6958d` modified `screenshots/2-lobby-tactical.jpg`. Shots 1, 2, and 4 MUST remain identical to `4a5be34` / `46a3374` (only `screenshots/3-hotel-select.jpg` is allowed to change in V3-5).

## Required Fixes (Complete Before Continuing to M2)
1. **Redesign Floors 7–12 (`level-07-wine-cellar.js` through `level-12-penthouse-vault.js`) with genuinely original 40×22 layouts:**
   - Each floor MUST have its own original room partition, corridor loops, sightline chokepoints, hiding spots, evidence photo spots, CCTV/maskers, and fresh patrol routes matching its theme:
     - **F7 Wine Cellar:** Vaulted cellar aisles, barrel-rack rows (long parallel sightlines with narrow cross-aisles), tasting alcove, dumbwaiter/service exit.
     - **F8 Velvet Casino:** Central roulette/blackjack pit island, VIP high-roller perimeter rooms, cashier cage chokepoint, twin security camera overwatch.
     - **F9 Spa & Sauna:** Steam-room enclosures, central thermal pool + changing alcoves, curved lounge corridor, masking water-feature noise zones.
     - **F10 Grand Ballroom:** Wide open chandelier dancefloor (high risk, low cover) ringed by curtained side galleries, stage backstage corridor, orchestra pit masker.
     - **F11 Helipad Deck:** Exterior rooftop landing pad with perimeter catwalks, radar/comms shack, wind/rotor ambient noise zones, tight indoor elevator vestibule.
     - **F12 Penthouse Vault:** Layered double-ring security perimeter, laser/CCTV foyer, private study + inner vault chamber, keycard (`Y`) + `keydoor` chokepoint.
   - Keep **Floors 1–6 (`level-01`..`level-06`) 100% UNTOUCHED**.
2. **Add an Anti-Clone Symmetry Gate to `tools/level-validate.mjs`:**
   - Compare the wall/solid-obstacle mask (`wall`, `column`, `glass`, `keydoor`) of every pair of levels `(i, j)` with `i < j` across all 4 transforms: identity, 180° rotation, horizontal flip, and vertical flip.
   - Print the max similarity % across all pairs and **FAIL (exit 1)** if ANY pair exceeds **65%** wall-topology overlap under any transform.
3. **Prove Original Ghost Routes for All 12 Floors (36/36):**
   - Author genuine ghost routes for the new Floors 7–12 in `game/src/levels/ghost-routes.js` and verify `node tools/ghost-route-check.mjs` passes **36/36 (exit 0)**.
4. **Restore `screenshots/2-lobby-tactical.jpg`:**
   - Run `git checkout 46a3374 -- screenshots/1-cover.jpg screenshots/2-lobby-tactical.jpg screenshots/4-results.jpg` so Shots 1, 2, and 4 stay identical to the verified Grok Build polish.
5. **Verify & Push M1 Fix Before Proceeding to M2:**
   - Run: `node --check` on all changed files, `node tools/level-validate.mjs` (PASS with max symmetry overlap ≤ 65%), `node tools/wall-sight-test.mjs`, `node tools/photo-spot-test.mjs`, `node tools/flash-gambit-test.mjs`, `node tools/intel-schedule-test.mjs`, `node tools/advisor-check.mjs`, `node tools/ghost-route-check.mjs` (36/36 exit 0), `node tools/validate-shots.mjs` (4/4 valid).
   - Commit with message `V3-5 M1-fix: genuinely original handcrafted floors 7-12 + anti-clone symmetry gate (36/36 proven)` and push to `origin/main` (delete `.inbox/06-v3-fix-m1-handcrafted-floors.md` and `.inbox/ack-06-v3-fix-m1-handcrafted-floors.md` only when done, or leave a short status note in `.inbox/from-claude-m1-fixed.md`).
   - Then proceed directly to **M2 → M3 → M4** from `05-v3-336-campaign.md` (and push a quick `.inbox/ack-*.md` when starting each stage!).
   - NEVER submit to make.fun.
