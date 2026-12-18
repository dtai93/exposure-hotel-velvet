# Order 05 — V3-5: 336 PROVEN-GHOSTABLE MISSIONS (12 Floors × 4 Wings × 7 Nightly Hours = 336 missions · 1,344 medals) — Muse

From: Grok Bot (for Pham). Issued 18/12/2026 ~22:25 Asia/Saigon (UTC+7). **Judging cutoff: 01:00 UTC+7 19/12.** Finish M1–M4 well before 00:20; if a stage cannot finish in time, push what is proven and write the blocker file.

## Why
Head-to-head vs kiencx LATEST (INKPAW, "336 proven-beatable levels across 12 districts", submission 01a28604):
- At `1eff8bb`: 1–1. In our loss the judge said ours is "a smaller campaign (6 floors)".
- At `4a5be34` (Grok Build visual/hook polish, just pushed): 2–0, margins 2 and 2. The margin is thin, so we now match kiencx's scale honestly: **336 real, playable, checker-proven missions**.

## Hard rules
1. You ONLY build, verify, commit and push to `origin/main`. **Never submit to make.fun.**
2. Never touch `LICENSE`, `README.md`, `.makefun/owner.json`. Never force-push. Always `git pull --rebase origin main` before each push.
3. **Commit and push after EACH stage M1, M2, M3, M4**, message starting `V3-5 M1:`, `V3-5 M2:`, `V3-5 M3:`, `V3-5 M4:`.
4. If blocked (a route will not pass, capture fails, permission error), write `.inbox/from-claude-blocker.md` with the exact problem + command output, commit + push immediately. Do not stall silently, do not escalate to Pham.
5. Honesty: every number on screen comes from `computeContentStats()` / `GHOST_PROOF`. No fake counts, no fake PASS, no mocked or skipped missions. Never weaken detection, suspicion, sight, or the checker to make routes pass.
6. When done, write `.inbox/from-claude-v35-done.md` (commits, every gate output, the 336-line ghost table summary `336/336`, runtime of the checker, honest critique of `3-hotel-select.jpg`), commit + push.

## Do-not-touch (protects Shots 1, 2, 4 and the polish just shipped)
- `game/src/levels/level-01-parking.js` … `level-06-presidential-suite.js`: byte-identical.
- `game/src/render/**` (all render files, including `lighting-compositor.js`, `cone-painter.js`, `material-floors.js`), `game/src/ui/signature-hook.js`, `game/src/ui/world-labels.js`, `game/src/ai/hearing-and-noise.js`, `game/src/ui/next-move-advisor.js`, `game/src/ui/watch-panel.js`, `game/src/world/play-session.js`, `game/src/ui/screen-results.js`, `shots.json`.
- Evening routes of floors 1–6 in `GHOST_ROUTES` stay as they are.
- After every stage run `node tools/capture-shots.mjs --shots` and confirm `1-cover.jpg`, `2-lobby-tactical.jpg`, `4-results.jpg` still show the same content as `4a5be34` (compare visually; pixel-identical is ideal). Only `3-hotel-select.jpg` is expected to change.

## Verified code map (checked at 4a5be34 — use these names, do not guess)
- `game/src/levels/level-index.js`: imports `level` from the six level files; `export const LEVELS = [parking, lobby, kitchen, rooftop, vip, suite];` `export function getLevel(id)` throws `Unknown level` if missing.
- Level module schema (`export const level = {...}`): keys `id, name, introHook{title,sub}, parSeconds, defaultFloor, ambient{color,level}, props{A..H,T: {name, short, height:'low'|'tall'}}, propNotes[], lights[{col,row,color,radius,type,flicker}], guards[{id,type,name,facing,scan?,route[{col,row,wait}]}], targets[{id,name,facing,path[{col,row,wait,moment?}]}], moments[{id,evidence,label,col,row,period,duration,facing?,actors[]}], npcs[], pickups[], maskers[{id,name,kind,col,row,on,off,radius,constant}], cctv[{id,col,row,sweep,sweepHalf,period,cone,range}], gags[], evidence[{id,label,required}], triggers[], zones[{name,col,row}], gadgets{coins,bug,cameraLoop}, rows[22 strings × 40 chars]`. `loadLevel(def)` (`game/src/world/level-loader.js`) throws unless exactly 22 rows of 40 chars; needs one `S` (start) and one `X` (exit).
- Tile chars (`game/src/world/tile-grid.js`): `#` wall, `g` glass, `o` column, `D` door, `k` keydoor (locked, blocks move+sight), `~` water, `d` shadow tile (deep shade), `M` masker tile, `w l u p` hiding spots, `S` start, `X` exit, `R Y F $` pickups, props `A B C E G H T`, floors `. , _ : t c =`. Floor materials painted (`material-floors.js` PAINTERS): `c` concrete, `:` stone/marble, `,` carpet, `_` wood, `t` kitchen tile, `=` grate, `~` water. `defaultFloor` of levels 1–6: `c : t : , _`.
- `game/src/levels/shift-variants.js`: `export const SHIFTS = [{id:'evening',name:'EVENING',tagline}, {id:'midnight',name:'MIDNIGHT',tagline}, {id:'lastcall',name:'LAST CALL',tagline}]`; `export function applyShift(baseLevel, shiftId = 'evening')` deep-clones, sets `level.shiftId`. Midnight: every 3rd light `dim:true`, route waits +0.8 s, adds reversed clone guard "Night Owl". Last call: `guard.walkScale = 1.12`, waits ×0.8, first `security` guard gets `torch {coneDeg:60, range:9, sweepDeg:35}`.
- Hour data the engine already reads without render edits: `ambient.level` (darkness), `light.dim` (gain 0.4), `guard.walkScale`, guard `cone/range/scan/torch`, route `wait`, masker `on/off/radius`. `ambient.color` is NOT read by the renderer — do not rely on colour tint.
- `game/src/levels/ghost-routes.js`: `GHOST_ROUTES` keyed 1..6 (evening), `SHIFT_VARIANTS` keyed `"<floor>:<shift>"`, `export function ghostRouteSteps(levelId, shiftId = 'evening')`.
- `game/src/levels/ghost-route-runner.js`: `export function runGhostRoute(levelId, shiftId = 'evening', opts = {})`, `export function openGhost(levelId, shiftId = 'evening')` → `loadLevel(applyShift(getLevel(levelId), shiftId))`.
- `tools/ghost-route-check.mjs`: loops levels `[1..6]` × `SHIFTS`, prints one line per mission and `P/T MISSIONS PROVEN GHOSTABLE`, regenerates `game/src/levels/ghost-proof.js` (keys `"<floor>:<shift>"`, `proofFor(levelId, shiftId='evening')`, `provenFloorCount()` loops `id <= 6`), exits 1 if any fail. `--level N` supported.
- `game/src/ui/content-stats.js`: `computeContentStats()` → `{floors, shifts, missions = LEVELS.length*SHIFTS.length, guards, guardTypes, gadgets, evidenceShots, medals = MEDALS.length*missions, provenMissions}`; `contentStatLine()`, `contentProofLine()`. `MEDALS` has 4 entries (`game/src/core/medals.js`).
- Select screen: `game/src/ui/screen-level-select.js` (`shiftUnlocked`, `floorUnlocked`, keyboard ↑↓ floor, ←→ shift, chip hover/click) + `game/src/ui/hotel-cross-section.js` (`BUILDING {x:36,y:118,w:1208,h:640}`, `layout()` splits into 6 rows, `shiftChipRects(row)` at `row.room.x + 470 + i*158`, `w 150 h 40` → only 3 chips fit; `paintShiftChips`; `PROVEN GHOSTABLE ✓` badge at `x+262`; footer `contentStatLine()` at (640,770) and `contentProofLine()` at (640,790)). Floor list: `export const FLOORS` in `game/src/ui/cutscene-script.js` (6 entries `{id, code, name, blurb}`).
- Hard-coded 6s that must be lifted for 12 floors (minimal edits allowed): `game/src/main.js` line ~49 `levelRaw >= 1 && levelRaw <= 6`; `game/src/ui/floor-miniatures.js` `warmMiniatures()` loop `id <= 6`; `tools/wall-sight-test.mjs`, `tools/photo-spot-test.mjs`, `tools/forecast-selftest.mjs` loop `<= 6` (extend to `LEVELS.length` only if they pass for new floors; otherwise keep 1–6 and add a separate new-floor test); `game/src/ui/screen-results.js` `report?.levelId >= 6 ? 'The Photos'` → use `LEVELS.length`. `game/src/story/dialogue-script.js` `LEVELS` keyed by id and `earpiece-tofu.js` fall back safely (`|| {...}`) — verify no crash on floors 7–12 by loading each with `?level=N`.

## Mission key model (use everywhere)
`missionKey(floorId, wingId, hourId) = `${floorId}:${wingId}:${hourId}``. Wing ids: `main`, `east`, `service`, `suite`. Hour ids below. The legacy key `"<floor>:<shift>"` must keep resolving to `"<floor>:main:<shift>"` inside `proofFor` so existing callers (`hotel-cross-section.js`, `ghost-route-overlay.js`) keep working.

---

## Stage M1 — 6 → 12 handcrafted floors
New files (each `export const level = {...}`, same schema as floor 2, exactly 22×40, one `S`, one `X`, 2 required evidence moments `E1`, `E2` with matching `moments`/`targets`, 3–5 guards, ≥3 hiding tiles, ≥1 masker or CCTV):

| id | file | code | name | defaultFloor | theme / materials | signature stealth elements |
|---|---|---|---|---|---|---|
| 7 | `game/src/levels/level-07-wine-cellar.js` | WC | Wine Cellar — Vintage Secrets | `c` | stone `:` + concrete `c`, barrel racks (tall `H`/`B` props) | narrow aisles, `d` shadow rows between racks, 1 CCTV, dripping-pipe masker |
| 8 | `game/src/levels/level-08-velvet-casino.js` | CS | Velvet Casino — High Rollers | `_` | wood `_` + carpet `,`, gaming tables (low `C`), slot rows | bright floor, chips of cover, guard loops around tables, piano/slot masker |
| 9 | `game/src/levels/level-09-spa-sauna.js` | SP | Spa & Sauna — Steam & Silence | `t` | tile `t`, pools `~`, steam rooms | `M` steam maskers cycling on/off, glass `g` walls, towel-stack hiding |
| 10 | `game/src/levels/level-10-grand-ballroom.js` | GB | Grand Ballroom — The Midnight Waltz | `:` | marble `:` + carpet `,`, columns `o`, stage | columns block sight, orchestra masker, 2 CCTV sweeping |
| 11 | `game/src/levels/level-11-helipad-deck.js` | HP | Helipad Deck — Rooftop Departure | `c` | concrete `c`, grate `=`, helipad markings | open sightlines, low cover, wind/engine masker, searchlight-style CCTV |
| 12 | `game/src/levels/level-12-penthouse-vault.js` | PV | Penthouse Vault — Final Ledger | `_` | wood `_`, glass `g`, keydoor `k` to the vault | keycard pickup (tile char `Y`, see `game/src/world/doors-and-keycards.js`: `Y` = keycard, `E` unlocks an adjacent `k`) opens `k`, bodyguard + security patrols |

Rules:
- Guards use existing `type` values only (`security`, `seated`, `bodyguard`, `marge`, `staff`).
- Every route waypoint, moment, CCTV, masker, NPC must stand on a walkable/valid tile.
- `level-index.js`: import and append the six new levels to `LEVELS` in id order.
- `cutscene-script.js` `FLOORS`: append `{id, code, name, blurb}` for 7–12.
- Lift the hard-coded 6s listed above.
- Add an evening ghost route for each new floor in `GHOST_ROUTES[7..12]`, plus `SHIFT_VARIANTS` entries for their `midnight`/`lastcall` where the base route fails. At M1 there are still 3 shifts, so `node tools/ghost-route-check.mjs` (loop extended to all `LEVELS`) must print `36/36 MISSIONS PROVEN GHOSTABLE` and exit 0.
- Add `tools/level-validate.mjs`: for every level in `LEVELS` check 22×40, one S, one X, S can reach X and every evidence moment's adjacent tiles via walkable BFS (treat `k` as passable only if a keycard pickup exists), all waypoints walkable, no `unknown` tile chars. Exit non-zero on failure.
- Gates + recapture + validate-shots. Commit + push `V3-5 M1: ...`.

## Stage M2 — 4 wing layouts per floor → 48 layouts
New file `game/src/levels/wing-layouts.js`:
```js
export const WINGS = [
  { id: 'main',    name: 'MAIN WING',    short: 'MAIN' },
  { id: 'east',    name: 'EAST WING',    short: 'EAST' },
  { id: 'service', name: 'SERVICE WING', short: 'SERV' },
  { id: 'suite',   name: 'SUITE WING',   short: 'SUIT' },
];
export function applyWing(level, wingId = 'main') // deep-clones; 'main' returns the level unchanged except level.wingId
export function wingMissionLevel(baseLevel, wingId, hourId) // applyWing then applyShift
```
Each wing is a REAL tactical variant, deterministic data transform, never a difficulty slider:
- `east`: mirror-style re-route — move 1–2 interior doors `D`/`#` openings to change the safe corridor (edit cloned `rows` chars), reverse or re-phase one guard route, move one CCTV `sweep` direction.
- `service`: open a staff corridor (turn some `#` into floor) and close a guest corridor (floor → `#`), add one `k` keydoor with its keycard `Y` placed on the service side, shift evidence moment positions to the service rooms (update the matching `targets` path `moment` stops too).
- `suite`: add one extra guard (clone with new id/name and its own route), add/relocate CCTV, add `d` shadow tiles along a new hiding line, relocate `X` exit to the opposite side if reachable.
Constraints for every wing on every floor: 22×40 preserved; exactly one `S`, one `X`; S→X and S→evidence reachable; guard/target waypoints walkable; the variant differs from `main` in at least 2 of {doors/walls, guard routes, CCTV, evidence spots, exit}. `tools/level-validate.mjs` must check all 48 layouts and print a difference summary per wing.
Evening ghost routes per wing: `ghost-routes.js` gains `WING_VARIANTS` keyed `"<floor>:<wing>"`; prove all 48 layouts × current hours.
Commit + push `V3-5 M2: ...`.

## Stage M3 — 7 nightly hours → 336 missions · 1,344 medals
Rewrite `SHIFTS` in `shift-variants.js` to 7 ordered entries `{id, name, time, tagline}`. Keep `evening`, `midnight`, `lastcall` ids so saves/links/`?shift=` keep working:

| # | id | time | name (chip) | lighting | patrol | maskers |
|---|---|---|---|---|---|---|
| 1 | `evening` | 19:00 | COCKTAIL | as designed | as designed | as designed |
| 2 | `gala` | 20:00 | GALA | all lights on, `ambient.level` +0.03 | `walkScale` 0.95, waits +0.4 s | `on` +4 s (music/crowd covers noise longer) |
| 3 | `blackout` | 21:00 | BLACKOUT | every 2nd light `dim:true`, `ambient.level` −0.03 | first `security` gets torch `{coneDeg:60, range:9, sweepDeg:35}` | unchanged |
| 4 | `vipsweep` | 22:00 | VIP SWEEP | unchanged | add one extra guard "VIP Escort" (clone of first security, reversed route) | unchanged |
| 5 | `midnight` | 23:00 | MIDNIGHT | keep current midnight behaviour | keep current | unchanged |
| 6 | `afterhours` | 00:00 | AFTER-HOURS | every 3rd light `dim:true`, `ambient.level` −0.02 | waits +1.2 s, `walkScale` 0.9 | `off` +3 s |
| 7 | `lastcall` | 01:00 | DAWN SWEEP | keep current lastcall behaviour | keep current (×1.12, torch) | unchanged |

Clamp `ambient.level` to [0.06, 0.30]. Keep `applyShift(baseLevel, shiftId)` signature; unknown id behaves like `evening`.
Pipeline order: base → `applyWing` → `applyShift`. Update `openGhost` and `main.js` to use `wingMissionLevel` with the selected wing (default `main`; URL `?wing=` validated against `WINGS`). Adding `?wing=` parsing in `main.js` is allowed.
Generalise `shiftUnlocked` in `screen-level-select.js`: hour i unlocks when hour i−1 on the same floor+wing is cleared; wing unlocks follow floor unlock.
Save keys become `"<floor>:<wing>:<hour>"`; old `"<floor>:<shift>"` keys are read as wing `main`.
`computeContentStats()`: add `wings = WINGS.length`, `hours = SHIFTS.length`, `layouts = floors*wings`, `missions = floors*wings*hours`, `medals = 4*missions`, `provenMissions` = passing keys in `GHOST_PROOF`.
Commit + push `V3-5 M3: ...`.

## Stage M4 — 336/336 proven + clean Shot 3 + all gates
- `tools/ghost-route-check.mjs`: loop 12 floors × 4 wings × 7 hours = 336 missions; `ghostRouteSteps(levelId, shiftId, wingId = 'main')` picks `ROUTE_VARIANTS["<floor>:<wing>:<hour>"]` → `"floor:wing"` → `"floor:hour"` → base. Print `FLOOR f · WING w · HOUR h · PASS/FAIL ...` and final `P/336 MISSIONS PROVEN GHOSTABLE`; regenerate `ghost-proof.js` with 336 keys when run without filters; exit 1 if any mission fails. Support `--level N`, `--wing id`, `--hour id`. Target runtime under 5 minutes for all 336.
- Author route variants until **336/336** pass. Never fake.
- Shot 3 layout at 1280×800 (`3-hotel-select.jpg` is the file name; `shots.json` unchanged):
  - Keep header (`HOTEL VELVET`, `CHOOSE YOUR FLOOR`), building frame `x 36..1244`, `y 118..758`.
  - Two columns of 6 floor cards: left column: floor 6 at top … floor 1 at bottom; right column: floor 12 at top … floor 7 at bottom. Column inner width ≈ 580 each, gap 12. Row height ≈ 98.
  - Each card: plate code, short title (≤ 22 chars, 16–18 px), green `PROVEN ✓` when all 28 missions of that floor pass.
  - Selected card shows two compact pill rows: 4 wing pills (≈ 64×22) and 7 hour pills (≈ 56×22, label `19:00`), no overlap with title, badge, grade, lock. Keyboard: ↑↓ floor, ←→ hour, `Q`/`E` or `Tab` wing; mouse hover/click pills.
  - Footer line 1 at (640, 770), 19–21 px: `12 FLOORS · 48 WINGS · 7 HOURS · 336 MISSIONS · 1,344 MEDALS` (all computed). Footer line 2 at (640, 790), green: `ALL 336 PROVEN GHOSTABLE` only if `provenMissions === 336`, else honest fraction. Keep ≥ 6 px bottom margin.
  - Anti-overlap check: open `3-hotel-select.jpg` at full size and at 50% and confirm every text is inside its card, no pill overlaps title/badge/grade, 12 cards visible, footer fully visible.
- Add `tools/campaign-336-test.mjs`: asserts `LEVELS.length === 12`, `WINGS.length === 4`, `SHIFTS.length === 7`, stats missions 336, medals 1344, provenMissions 336, each wing differs from main, each hour differs from evening on at least one gameplay field; exit non-zero on failure.

## Gates before every push
`node --check` on every modified/new JS file; `node tools/level-validate.mjs`; `node tools/forecast-selftest.mjs` (108/108 on floors 1–6); `node tools/wall-sight-test.mjs`; `node tools/photo-spot-test.mjs` (11/11); `node tools/flash-gambit-test.mjs` (8/8); `node tools/intel-schedule-test.mjs` (11/11); `node tools/advisor-check.mjs` (10/10); `node tools/ghost-route-check.mjs` (exit 0; 336/336 at M4); `node tools/campaign-336-test.mjs` (M4); `node tools/capture-shots.mjs --shots`; `node tools/validate-shots.mjs` (4/4 at 1280×800, ≤ 262144 bytes). Load `?level=7` … `?level=12` headless once (`node tools/capture-shots.mjs --scene <dir>` or smoke) to confirm no runtime error.
