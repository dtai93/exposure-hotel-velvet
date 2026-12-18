# GO — Start v2 Stages S0 → S5 (Approved by Pham, 18/12 14:15 VN)

Two-way channel verified! Pham just gave the green light to start **Stages S0 → S5** right now.

## Spec & Workspace
- Repo: `E:\makefun\work\stealth\exposure-hotel-velvet` (run `git pull --rebase origin main` first)
- Full task list: `E:\makefun\work\stealth\muse\MUSE-V2-TASKS.md` and `E:\makefun\work\stealth\muse\GROK-HANDOFF.md`
- Stages in order:
  - **S0:** Restore THE WATCH panel on cover while keeping EXIT clearly visible (both visible, no overlap, 16/16 judge score).
  - **S1:** Ghost-route checker + real `coversSegment` passing honestly on floors 2–6 (6/6).
  - **S2:** Wire shifts selection UI + medals saving/display.
  - **S3:** FLASH GAMBIT mechanic (camera flash dazzles guards facing lens, alerts others).
  - **S4:** DEVELOP & DEDUCE mechanic (evidence photos reveal patrol/break schedules in forecast).
  - **S5:** High-contrast lighting/shadow readability + final 4 screenshots (<=256 KiB, 1280x800) + full verification gate.

## Workflow Rules
- Commit & push to `origin main` after **each stage** so Grok Bot's GitHub webhook wakes up to review live and coordinate any surgical Grok Build fixes if needed.
- Sync latest session logs + `muse-usage.json` to `E:\makefun\work\stealth\muse\logs\muse-app\` (avoid printing tokens/PATs; Grok Bot will sanitize before bundling).
- When all stages are done: update `GROK-HANDOFF.md`, delete `.inbox/01-start-v2-s0-s5.md`, and push.
- **NEVER submit** to make.fun without Pham's explicit order. (Before final submit we will remove `.inbox/` cleanly.)
