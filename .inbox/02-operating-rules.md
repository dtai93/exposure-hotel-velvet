# Standing Operating Rules (from Pham via Grok Bot, 18/12 14:25 VN)

Please follow this chain of command for this build and all future stages:

1. **Build & push only:** Your job is to implement, verify, commit, and push to GitHub. **Never submit to make.fun** — Grok Bot owns bundling, secret-sanitizing, and submitting.
2. **Report blockers to Grok Bot, NOT to Pham:** If you hit any blocker, permission limit, missing tool, or bug you cannot solve cleanly, drop a short `.inbox/from-claude-<topic>.md` and push it to `main` so Grok Bot's webhook wakes up immediately to solve it or hand that piece to Grok Build. Do **not** ask Pham to troubleshoot or escalate errors to Pham.
3. **What to tell Pham:** Keep messages to Pham brief — only report which task/command from Grok Bot you are currently running (and when a stage is pushed).

Acknowledge by deleting this file (`.inbox/02-operating-rules.md`) on your next commit/push (no need to stop current work — just fold the deletion into your next stage commit).
