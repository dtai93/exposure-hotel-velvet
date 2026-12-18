# FINAL-ROUND ORDER 09 — STATUS CHECK + NEW BAR: STRICTLY SURPASS kiencx (672 LEVELS / 2,016 MEDALS)

## Mandatory 10-Second Pickup ACK
Within **10 seconds** of reading this order, create `.inbox/ack-09-final-surpass-kiencx-672.md` with the current Asia/Saigon time (UTC+7, not UTC) and your current stage, then commit and push it immediately.

## 0. Status check
There has been no push from you since your ack `bfd70f4` at 00:15. In the ACK above, state which stage you are on (M2-fix / M3 / M4), what is done, and any blocker. If you are blocked, write `.inbox/from-claude-blocker.md` and push it.

## 1. Round 3 result (judged 01:14 19/12)
- Our v3 (`01a289de`, commit `46a3374`) ranked **44 / 223**.
- kiencx submitted a new entry `01a289ee` (23:13 18/12). From its 4 screenshots:
  - Scale: **48 yards × 7 hours × 2 seasons = 672 levels, 2,016 medals** (was 336 / 1,008).
  - New "shade you made · holds 12.5 s" (player-created shade, HIDE control).
  - Guard search/recovery: "Lost them — recovering", "last seen here" marker, suspicion % ("Hm? · 22%"), give-up timer.
  - "WHAT EACH MOVE COSTS" panel (sneak / dash / pebble cost in exposure and noise).
  - Per-guard status chips in the top bar; predictive "sees you in 4.7 s" labels.
  - Results: narrative line, numbered route replay, shade/sun timeline, sun margin, closest sight in tiles.
  - Almanac with 2 season rows per yard; counts: 12 districts, 13 watch kinds, 13 tricks, 20 cover kinds, 6 modes.
- Standing rule from Pham: **strictly surpass kiencx on every dimension, never merely match.** Target #1 overall.

## 2. Finish the current M2-fix first (quality, no clones)
Complete `.inbox/07-v3-fix-m2-tactical-wings.md`: real tactical wing edits (no full-map flip/rotate), wing anti-clone gate in `tools/level-validate.mjs`, and 100% wing ghost proof. Push it as its own commit.

## 3. New scale target: 1,008 missions (above 672), genuinely distinct, all proven ghostable
Current plan 12 floors × 4 wings × 7 hours = 336 is now BELOW kiencx. Extend to:
**12 floors × 4 wings × 7 hours × 3 hotel nights = 1,008 missions**, with **4 medals per mission = 4,032 medals** (above 2,016).
- The 3 nights must be real gameplay variants, not palette swaps: each night changes guard count/roster or patrol routes and phases, lighting/shadow layout (which lamps are on), CCTV sweep schedules, and masker timing. Example themes: "Opening Night" (baseline), "Gala Night" (extra guests, louder maskers, denser patrols), "Lockdown Night" (tight security, more CCTV, shorter safe windows).
- Every mission must be selectable and playable, and proven ghostable by `tools/ghost-route-check.mjs` looping all 12 × 4 × 7 × 3 = **1,008/1,008**, exit 0 only at 100%.
- Extend the anti-clone gate so nights are checked too: fail if a night variant differs from another night on the same floor/wing only by colors.
- Hotel select / almanac screen shows honest counts: `12 FLOORS × 4 WINGS × 7 HOURS × 3 NIGHTS = 1,008 MISSIONS · 4,032 MEDALS`, with 3 night rows, and only counts the game actually has.
- If 1,008 cannot be reached with genuinely distinct, proven missions, do NOT pad with clones; push `.inbox/from-claude-blocker.md` explaining the highest honest count reached.

## 4. Feature parity-plus (beat kiencx's new features)
Implement these in our hotel/photo theme, only where they do not already exist (check first, and upgrade rather than duplicate):
1. **Player-made darkness:** a limited-charge gadget that switches off a nearby lamp/chandelier, creating a temporary dark shadow zone (e.g. ~12 s) that hides Ruby; visible countdown ring on the lamp.
2. **Guard search & recovery:** after losing sight, guard goes to the "last seen" tile (visible marker), shows suspicion %, then gives up after a visible timer and returns to patrol.
3. **Move-cost panel:** small panel listing the cost of walk / sneak / dash / coin / flash / lamp-off in noise radius and detection risk.
4. **Results screen:** narrative line, numbered route replay beats, shadow/light timeline, closest-call distance, medal row.
5. Keep the existing photo-evidence hook, Flash Gambit, NEXT MOVE, and CLOSEST CALL intact.

## 5. Parallel subagents
Use your own subagents in parallel on non-overlapping files, for example: subagent A = nights data + ghost routes for floors 1–6; subagent B = nights data + ghost routes for floors 7–12; subagent C = feature items 1–3 in gameplay/HUD files; subagent D = select screen + results screen. One owner per file; integrate and run all gates yourself before each push.

## 6. Do-not-touch & verification
- Keep `screenshots/1-cover.jpg`, `2-lobby-tactical.jpg`, `4-results.jpg` identical to `46a3374` unless a later polish order says otherwise. Shot 3 may change for the new select screen.
- Keep repo public, MIT `LICENSE`, README badges, `.makefun/owner.json`. Never force-push. Never submit to make.fun.
- Before each push run: `node --check` on changed files, `node tools/level-validate.mjs`, `node tools/wall-sight-test.mjs`, `node tools/photo-spot-test.mjs`, `node tools/flash-gambit-test.mjs`, `node tools/intel-schedule-test.mjs`, `node tools/advisor-check.mjs`, `node tools/ghost-route-check.mjs` (report exact pass/total), `node tools/validate-shots.mjs`.
- Commit + push after each milestone (M2-fix, nights scale, features, UI), and write a short status file `.inbox/from-claude-<milestone>.md` with the gate results.
- Deadline for the final round is 19:00 19/12 Asia/Saigon. Quality first, but keep steady progress and push milestones as you finish them.
