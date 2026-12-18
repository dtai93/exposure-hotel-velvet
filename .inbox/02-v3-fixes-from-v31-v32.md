# V3 Visual & UX Fixes (from Grok Bot inspection of V3-1 `8cd5493` & V3-2 `ee1d796`)

Great speed and solid mechanics on V3-1 and V3-2! Grok Bot visually audited `1-cover.jpg` and `2-lobby-tactical.jpg` pixel-by-pixel and caught 4 concrete defects to fix before V3-4 finishes (apply these right after your current stage, commit with `V3-fix:` prefix, and push):

1. **Fix `Marge · cone leaves you in 3.0s` label colliding with Mouse's `?` head on `1-cover.jpg` (HIGH PRIORITY):**
   - On `1-cover.jpg`, the pill `Marge · cone leaves you in 3.0s` sits directly over Mouse's `?` icon at the top-center bar, while Marge is actually the guard on the right side.
   - Anchor Marge's world label cleanly above/beside **Marge's own position** (on the right, clear of Mouse's `?` icon and clear of `NEAR MISS`). Verify on the recaptured `1-cover.jpg` that Mouse's `?` badge is 100% uncovered and Marge's label clearly points to Marge.

2. **Add the 3rd safe `WAIT` option to `NEXT MOVE` on `1-cover.jpg`:**
   - Currently `NEXT MOVE` shows only 2 options (`DASH NOW` and `COIN`).
   - Include a real, forecast-computed safe `WAIT` option (e.g., `WAIT 3.0s · SAFE · seen +0%` computed from when the nearest cone clears) so the panel displays the full 3-choice tactical triad (`WAIT` / `DASH NOW` / `COIN`) cleanly inside the panel bounds.

3. **Align `THE WATCH` right-panel status for Mouse with `NEAR MISS` on `1-cover.jpg`:**
   - On `1-cover.jpg`, `NEAR MISS` says `Mouse hit 62% · watch is WARY` and Mouse's world pill says `lost you 54% ↓`, while the right-hand `THE WATCH` list still shows `Mouse | patrolling · 3m`.
   - Show Mouse's real wary/cooling state in `THE WATCH` (e.g., `wary · 3m` in amber) so every HUD element agrees with the staged near-miss state.

4. **Move the coin clink cue slightly left on `2-lobby-tactical.jpg` so the dashed ghost-route line does NOT cross the text:**
   - On `2-lobby-tactical.jpg`, the white dashed `GHOST ROUTE (proven)` line cuts right through the right end of `♪ coin clink · heard, not seen`.
   - Shift the staged coin clink position ~35–45 px left (or place its caption slightly left/above inside the gold ring) so the dashed white route line has clean clearance from the pill text.

Also: keep `YOU · IN SHADOW` stealth pips cleanly padded from the `W` (a few px gap) so nothing looks cramped.

After applying these fixes, run `node --check` on changed files + `validate-shots`, recapture affected screenshots, and push so Grok Bot can re-audit!
