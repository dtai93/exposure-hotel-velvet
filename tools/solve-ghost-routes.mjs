// Fill ghost-tweaks.js for missions the base route missed.
//   node tools/solve-ghost-routes.mjs [--level N]
// Verified proof is written by tools/ghost-route-check.mjs after a clean replay of every mission.
// This solver only records a pre-wait when the handcrafted route is early for a photo.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runGhostRoute } from '../game/src/levels/ghost-route-runner.js';
import { HOURS, NIGHTS, WINGS } from '../game/src/levels/shift-variants.js';
import { LEVELS } from '../game/src/levels/level-index.js';
import { ROUTE_TWEAKS } from '../game/src/levels/ghost-tweaks.js';

const PREWAITS = [0.5, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 30, 36, 45];
const args = process.argv.slice(2);
const levelArg = args.indexOf('--level');
const only = levelArg >= 0 ? Number(args[levelArg + 1]) : 0;
const levels = only ? LEVELS.filter((level) => level.id === only) : LEVELS;
const tweaks = { ...ROUTE_TWEAKS };
let solved = 0;
let failed = 0;

for (const level of levels) {
  for (const wing of WINGS) {
    for (const hour of HOURS) {
      for (const night of NIGHTS) {
        const key = `${level.id}:${wing.id}:${hour.id}:${night.id}`;
        const first = runGhostRoute(level.id, hour.id, { wingId: wing.id, nightId: night.id });
        if (first.pass) {
          solved += 1;
          continue;
        }
        let found = null;
        for (const pre of PREWAITS) {
          const again = runGhostRoute(level.id, hour.id, {
            wingId: wing.id,
            nightId: night.id,
            steps: [{ do: 'wait', s: pre }, ...(await stepsFor(level.id, hour.id, wing.id, night.id))],
          });
          if (again.pass && again.timeSec <= again.parSeconds * 2) {
            found = pre;
            break;
          }
        }
        if (found == null) {
          failed += 1;
          console.log(`UNSOLVED ${key} ${first.failReason}`);
        } else {
          tweaks[key] = { pre: found };
          solved += 1;
          console.log(`TWEAK ${key} pre ${found}`);
        }
      }
    }
  }
}

async function stepsFor(id, hour, wing, night) {
  const { ghostRouteSteps } = await import('../game/src/levels/ghost-routes.js');
  return ghostRouteSteps(id, hour, wing, night).filter((step) => !(step.do === 'wait' && step._solver));
}

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'game', 'src', 'levels', 'ghost-tweaks.js');
const body = `/** Per-mission ghost tweaks. Key is \`floor:wing:hour:night\`. Written by tools/solve-ghost-routes.mjs. */\n`
  + `export const ROUTE_TWEAKS = ${JSON.stringify(tweaks, null, 1)};\n`;
if (failed === 0 && !only) writeFileSync(out, body);
console.log(`${solved} solved, ${failed} unsolved`);
if (failed) process.exit(1);
