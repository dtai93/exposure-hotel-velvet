# FINAL-ROUND ORDER 10 — 3 SMALL, ISOLATED STAGES FOR MUSE (V4-A, V4-B, V4-C)

## Mandatory Rules from Pham (Effective Immediately)
1. **10-Second Pickup ACK:** Within 10 seconds of reading this order, create `.inbox/ack-10-v4-muse-small-stages.md` (with UTC+7 timestamp + starting stage) and commit + push it to `origin/main`.
2. **Commit & Push After EVERY Small Stage:** Do NOT bundle all stages into one giant diff. Finish **V4-A** → test → commit + push → then **V4-B** → test → commit + push → then **V4-C** → test → commit + push.
3. **Dual Blocker Reporting (NEW RULE FROM PHAM):** If ANY stage hits a safety filter, sync/push block, or error, **immediately**:
   - Write `.inbox/from-claude-blocker-<stage>.md` (and push if allowed, OR write `E:\makefun\work\stealth\muse\FROM-CLAUDE-BLOCKER-<stage>.md` if push is blocked), **AND**
   - **Simultaneously report the exact error/stage to Pham directly in your chat with Pham!**
   - Grok Bot will immediately hand that blocked stage to Grok Build so zero time is lost.
4. **Parallel Subagents:** You may run subagents in parallel across non-overlapping files (e.g., V4-A, V4-B, V4-C each own distinct new files), as long as you integrate and push each stage cleanly.
5. **DO-NOT-TOUCH BOUNDARY (Grok Build is running Phase GB-1 in parallel!):**
   - Do **NOT** edit: `game/src/levels/wing-layouts.js`, `game/src/levels/shift-variants.js`, `game/src/levels/ghost-routes.js`, `game/src/levels/ghost-proof.js`, `game/src/levels/ghost-route-runner.js`, `tools/level-validate.mjs`, `tools/ghost-route-check.mjs`, or `screenshots/*`.
   - Always `git pull --rebase origin main` before pushing each stage.
   - NEVER submit to make.fun.

---

## Stage V4-A — Player-Made Darkness / Lamp Blackout Gadget (`HIDE [E]`)
- **Files to create/update:**
  - Create `game/src/systems/lamp-blackout.js`: exports `createLampBlackoutState(level)`, `triggerLampBlackout(state, playerPos, timeSec)`, `updateLampBlackout(state, dt)`, `isPointInPlayerShade(state, x, y)`, and `getActiveBlackoutCallouts(state)` (returning `{ x, y, remainingSec, label: "blackout · holds X.X s" }`).
  - Support limited charges (e.g. 2 charges per mission), ~12.5 s duration per killed chandelier/lamp, cool blue-teal temporary shadow zone around the darkened lamp that hides Ruby from guard sight cones, and a visible countdown ring/label.
  - Create `tools/lamp-blackout-test.mjs` testing trigger, duration decay, charge limit, and `isPointInPlayerShade` (exit 0).
- **Verify:** `node --check game/src/systems/lamp-blackout.js && node tools/lamp-blackout-test.mjs`.
- **Commit & push:** `V4-A: player-made lamp blackout darkness module + unit test`.

---

## Stage V4-B — Guard Search & Recovery Loop (`last seen here` + `Hm? · XX%` + Give-Up Timer)
- **Files to create/update:**
  - Create `game/src/systems/guard-recovery.js`: exports `createRecoveryState()`, `onGuardLostSight(recovery, guard, lastSeenPos, timeSec)`, `updateGuardRecovery(recovery, guard, dt)`, and `getRecoveryBanner(recovery)` (returning `{ headline: "Lost them — recovering.", subline: "<Name> gives up in X.X s", lastSeen: { x, y, label: "last seen here" }, guardChip: "<Name> · Hm? · XX%", dialogue: "<Name>: \"Where did she go?\"" }`).
  - Clean, deterministic state machine: `PATROL -> ALERT/CHASE -> SEARCH_LAST_SEEN (with countdown timer ~5.0s and decaying suspicion %) -> RECOVERED -> PATROL`.
  - Create `tools/guard-recovery-test.mjs` verifying every state transition, banner fields, and timer expiry (exit 0).
- **Verify:** `node --check game/src/systems/guard-recovery.js && node tools/guard-recovery-test.mjs`.
- **Commit & push:** `V4-B: guard search & recovery state machine + last-seen banner + unit test`.

---

## Stage V4-C — Top-Bar Per-Guard Chips, `WHAT EACH MOVE COSTS` Panel & `6 MODES`
- **Files to create/update:**
  - Create `game/src/levels/play-modes.js`: exports `PLAY_MODES` (6 distinct playable modes: `standard`, `ghost-ironman`, `speedrun`, `one-flash`, `blackout-master`, `photo-master`, each with `{ id, name, short, summary, rules }`) and `getPlayMode(id)`.
  - Create `game/src/ui/guard-status-bar.js`: exports `drawGuardStatusChips(ctx, guards, layout)` rendering compact high-contrast per-guard chips in the top HUD bar (guard color dot, name, suspicion meter bar, eye / `?` / `!` icon).
  - Create `game/src/ui/move-cost-panel.js`: exports `drawMoveCostPanel(ctx, moveCosts, layout)` rendering a clean compact `"WHAT EACH MOVE COSTS"` card (`WAIT`, `SNEAK`, `DASH`, `COIN`, `LAMP OFF`) with noise radius in tiles and detection risk % (green for safe `+0%`, amber/red for risky moves), sized so it never overlaps world labels or EXIT.
  - Create `tools/v4-ui-modules-test.mjs` validating `PLAY_MODES.length === 6` and syntax/exports of all 3 modules (exit 0).
- **Verify:** `node --check game/src/levels/play-modes.js game/src/ui/guard-status-bar.js game/src/ui/move-cost-panel.js && node tools/v4-ui-modules-test.mjs`.
- **Commit & push:** `V4-C: 6 play modes, top-bar per-guard status chips & WHAT EACH MOVE COSTS panel`.

---

Once V4-A, V4-B, V4-C are pushed, write `.inbox/from-claude-v4-abc-done.md` summarizing the 3 commits and stop — Grok Build will integrate them with the 1,008-mission campaign and polish all 4 final screenshots!
