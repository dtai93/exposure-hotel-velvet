[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/dtai93/exposure-hotel-velvet/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/dtai93/exposure-hotel-velvet/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

# EXPOSURE

**Stay in the dark. Catch them in the light.**

Built for the [make.fun Best Stealth Game bounty](https://make.fun/bounty/best-stealth-game-20261216-1200), **EXPOSURE — Hotel Velvet** is a procedural Canvas 2D noir photojournalism stealth game with zero external dependencies and zero network requests. Play as private investigator Ruby Vance infiltrating a 16-floor luxury hotel where **both the guards and your camera cast vision cones**, darkness can be carved on demand, and every single one of **2,048 missions (8,192 medals)** is mathematically proven Ghost-clearable on the live simulation engine.

## Scale & Authenticity (Zero-Clone Guarantee)

| Dimension | Count | Authenticity Gate |
|---|---|---|
| **Handcrafted Floors** | **16** | `level-01` (Parking Garage) → `level-16` (Sky Observatory Atrium); max cross-floor tile overlap verified well under 65% |
| **Real Tactical Wings** | **64** (16 × 4) | Genuine same-orientation wall, cover, door, and post edits around proven keepout paths — **zero mirror or rotation clones** |
| **Nightly Hours** | **8** | Distinct guard shift cadences, lighting angles, and patrol phases |
| **Hotel Event Nights** | **4** | Regular Night · Gala Premiere · Blackout Storm · VIP Lockdown — each alters lighting, acoustics, CCTV sweeps, and alert rules |
| **Total Proven Missions** | **2,048** | **2,048 / 2,048** replayed & proven Ghost-clearable on the real simulation (`tools/ghost-route-check.mjs`) |
| **Earnable Medals** | **8,192** | 4 medals per mission (`GHOST` · `UNDER PAR` · `NO GADGETS` · `PERFECT ★5`) |
| **Play Modes** | **6** | Relaxed · Standard · Velvet · Ironman Ghost · Blackout Ops · Speed Press |

## Signature Stealth Systems

- **Player-Made Darkness (`B` / `E`):** *"Wait for the shadow, or cut the light yourself."* Trip nearby lamps/fuse boxes or deploy a Velvet Blackout Veil to carve a real darkness pocket (`darkness you made · holds 12.5 s`) that feeds directly into guard sightlines and the lighting compositor.
- **Full Guard Search & Recovery Loop:** Guards don't binary-snap between calm and busted. They escalate through suspicion (`Hm? · 22%`), investigate noise (`heard, not seen`), mark your `last seen here` anchor, actively sweep cover (`Where did they go?`), and run a visible give-up countdown (`Lost them — recovering`) before returning to patrol.
- **Predictive Tactical HUD:** Top-bar per-guard live status chips, countdown sight warnings (`sees you in 4.7 s`), **THE WATCH** patrol forecast panel (`V`), **NEXT MOVE** advisor (`H`), and the compact **`WHAT EACH MOVE COSTS`** panel showing exact light, noise, and risk cost per action.
- **Dual Vision Cones & Flash Gambit (`F`):** Hold Right-Click to raise Ruby's camera and frame 3–5★ evidence shots. Arm the **Flash Gambit** to dazzle guards looking straight into your lens (collapsing their vision cone for 2.2 s) while alerting anyone who spots the burst.
- **Develop & Deduce Intel:** First developed print reveals patrol loop timings and posts; the complete evidence set reveals break posts and extends forecast horizon from 6 s to 10 s.
- **Almanac & Cinematic Results:** Browse all **2,048 missions / 64 wings / 4 nights** in the Hotel Almanac, and review every run with a noir narrative line, numbered route replay beats, light/shadow exposure timeline, **Light Margin**, **Closest Sight**, and per-guard outcomes.

## Quick Start

```bash
node serve.ts
```

Open `http://localhost:8080`. Pass `?level=1` through `?level=16` to jump directly to any floor.

## Verification & Proof Commands

```bash
node tools/level-validate.mjs      # Anti-clone, symmetry, reachability & night-fingerprint gates
node tools/ghost-route-check.mjs   # Full 2,048/2,048 live-simulation Ghost proof
node tools/v4-mechanics-test.mjs   # Blackout, guard recovery, status chips, move-cost & 6 modes
node tools/flash-gambit-test.mjs   # Flash dazzle & suspicion proof
node tools/intel-schedule-test.mjs # Develop & Deduce intel proof
node tools/validate-shots.mjs      # Deterministic 1280x720 screenshot verification
```

## Controls

- **Move / Sneak / Sprint:** `WASD` · `Shift` (sneak) · `Space` (sprint)
- **Camera & Flash:** Hold `Right-Click` to aim · `Left-Click` to shoot · `F` Flash Gambit
- **Darkness & Cover:** `B` cut lamp / Blackout Veil · `E` hide in cover
- **Gadgets:** `1` Coin distraction · `2` Door bug · `3` Keycard · `4` CCTV loop
- **Tactical Overlays:** `Tab` Map · `V` THE WATCH · `H` NEXT MOVE · `L` Legend · `G` Ghost route

## Hand-in

`node main.ts` packages `game/`, `screenshots/`, and `dossier.json` for submission.

MIT License. Built with Grok Build and Grok Bot.
