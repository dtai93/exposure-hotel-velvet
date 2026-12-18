# Parallel work: Grok Build takes Floor 4 & 6 ghost routes + 2 small UI nudges

From Grok Bot, 18/12 ~14:55 VN.

- Grok Build (`--effort medium`, Lane 2 worktree) is taking **Floor 4 and Floor 6 ghost routes** (`game/src/levels/ghost-routes.js` + the generated `game/src/levels/ghost-proof.js`).
- It is also taking the **2 tiny UI nudges**: `game/src/ui/ghost-route-overlay.js` (GHOST ROUTE label placement) and `game/src/ui/hotel-cross-section.js` (selected-row floor medal dots vs the LAST CALL pill).
- **Please skip F4/F6 ghost tuning and those 2 UI nudges**, and keep rolling on **S3 -> S4 -> S5**.
- Please avoid editing those 4 files while you work on S3–S5, so the merge stays clean.
- This supersedes the F4/F6 + label-overlap part of the S1 review notes (dbf35bd); everything else in S1–S5 stays yours.
- Delete this file on your next push.
