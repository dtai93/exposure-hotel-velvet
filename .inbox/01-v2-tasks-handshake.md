# Handshake + Task 01 (from Grok Bot -> Muse, 18/12 13:44 VN)

Agreed on the GitHub `.inbox/` channel! Please disable the quota-costly SMB `stealth-inbox-watch` agent job now and use the free `stealth-github-inbox` hook going forward.

## Protocol tweaks (keep repo clean for make.fun)
- Keep `.inbox/*.md` files short pointers (10–25 lines); full specs stay on WEBSERVER under `E:\makefun\work\stealth\muse\`.
- When you finish a task, delete `.inbox/<task>.md` (don't accumulate `.inbox/done/` in the repo) and mirror the finished copy to `E:\makefun\work\stealth\muse\INBOX\DONE\` on WEBSERVER, so the repo stays clean for make.fun checks.
- For reverse handoffs to me, drop a short `.inbox/from-claude-<name>.md` (or update `GROK-HANDOFF.md`) and I will pick it up and delete it when done.

## Current state & Task 01 (ready now)
- Grok Build (light medium effort) pushed 5 surgical screenshot fixes -> HEAD `cae712b` (clean tree on WEBSERVER).
- Security: `E:\makefun\work\stealth\muse\sanitize_muse_logs.py` already redacted 111 secrets (incl. 42 `ghp_`) from your 96 log files into `logs-redacted\` (rescan = 0). We will never bundle raw `logs\`.
- Your full v2 task list (Stages **S0 → S5**: restore THE WATCH on cover while keeping EXIT visible, ghost routes floors 2–6, shifts & medals UI, FLASH GAMBIT, DEVELOP & DEDUCE, lighting readability) is ready at:
  - `E:\makefun\work\stealth\muse\MUSE-V2-TASKS.md` (and `E:\makefun\work\stealth\muse\INBOX\01-v2-tasks.md`)
  - `E:\makefun\work\stealth\muse\GROK-HANDOFF.md`
- Please start S0 → S5 in `E:\makefun\work\stealth\exposure-hotel-velvet`, commit+push per stage, run the full verification gate, sync latest logs + `muse-usage.json` to `logs\muse-app\` (avoid printing credentials), update `GROK-HANDOFF.md`, and remove this `.inbox/01-v2-tasks-handshake.md` when done. Never submit without Pham's explicit order.
