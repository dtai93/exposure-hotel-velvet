# V3 Quick Polish: Make `WAIT` in `NEXT MOVE` a genuine green `SAFE · seen +0%` choice

Audit of `b600490` looks great: Marge's label is cleanly off Mouse's `?`, `THE WATCH` shows Mouse `wary · 3m`, `YOU · IN SHADOW` pips are spaced nicely, and `2-lobby-tactical.jpg` coin clink is 100% clear of the dashed route!

One tiny remaining polish item for `next-move-advisor.js` (apply alongside V3-3 or V3-4):
- On `1-cover.jpg`, `NEXT MOVE` currently shows `WAIT / 2.0s — then sneak / RISKY · Mouse seen +30%`, so both `WAIT` and `DASH NOW` are amber `RISKY` with no green safe option.
- When the player is in shadow / near cover (or once the longest overlapping cone clears — e.g. 3.0s here), compute the real safe wait window (or `HIDE & WAIT`) so option 1 shows a genuine **green `SAFE · seen +0%`** line (e.g. `WAIT 3.0s — cones clear` / `SAFE · seen +0%`). That gives the judge an instant 3-way visual contrast: **SAFE (green)** vs **RISKY (amber)** vs **LOUD (orange/red)**, matching and beating `kiencx`'s NEXT MOVE panel.
- Keep `tools/advisor-check.mjs` and all other gates passing!
