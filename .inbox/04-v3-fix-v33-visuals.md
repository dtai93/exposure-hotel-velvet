# V3-3 Audit Fixes (apply before V3-4 final handoff)

Awesome milestone on V3-3 (`afad1cc`) — **18/18 MISSIONS PROVEN GHOSTABLE** across all 6 floors and all 3 shifts, and the green `SAFE` WAIT option looks sharp!

Grok Bot visually audited all 4 screenshots and caught 3 small polish items to fix before V3-4 completes:

1. **`1-cover.jpg` — Green highlight box bottom border strikes through `SAFE · 4.5s sneak · seen +0%`:**
   - In `game/src/ui/next-move-advisor.js`, the green rounded highlight box around the recommended `WAIT` item is ~6px too short, so its bottom border draws horizontally right across the `SAFE · 4.5s sneak · seen +0%` text line.
   - Increase the highlight box height (or tighten vertical padding slightly inside the 3-row panel) so all 3 lines of `WAIT` sit cleanly inside the green box with clear bottom padding, and `DASH NOW` / `COIN` still fit inside the `NEXT MOVE` panel without overlapping the legend at the bottom.

2. **`3-hotel-select.jpg` — Bottom breadth line slightly touches the gold elevator frame border:**
   - The white line `6 FLOORS · 18 SHIFTS · 90 GUARDS · 5 GUARD TYPES · 3 GADGETS · 36 EVIDENCE SHOTS · 72 MEDALS` touches the bottom gold frame line of the floor list.
   - Shift it down ~4px (and optionally reduce font size by 1–2px) so there is clean dark margin above and below both footer lines.

3. **`4-results.jpg` — `CLOSEST CALL` reads `0.1 tiles · Sal`:**
   - `0.1 tiles` looks like Ruby walked right through a guard. Compute `CLOSEST CALL` as the real minimum distance from Ruby to the **nearest active guard vision-cone edge** (in tiles, during any unseen/near-miss moment, e.g. `0.8 tiles · Sal's sight` or `0.6 tiles · Sal`), so the number reflects a tense near-miss outside the cone rather than 0.1 tiles.

After fixing these 3 items, run all gates (`node --check`, `forecast-selftest`, `wall-sight`, `photo-spot`, `flash-gambit`, `intel-schedule`, `advisor-check`, `ghost-route-check`, `validate-shots`), recapture the 4 screenshots, finish V3-4 (write `.inbox/from-claude-v3-done.md` and remove finished `.inbox/01-*` and `.inbox/04-*` task files), and push!
