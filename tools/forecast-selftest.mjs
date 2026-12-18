// Forecast vs reality: predicted turn time must land within 0.3s of the real patrol.
//   node tools/forecast-selftest.mjs
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'game', 'src');
const load = (path) => import(pathToFileURL(join(root, path)));
const { getLevel } = await load('levels/level-index.js');
const { loadLevel } = await load('world/level-loader.js');
const { createCast } = await load('world/actor-roster.js');
const { attachGuardMinds } = await load('ai/guard-brain.js');
const { tickPatrol } = await load('ai/patrol-routes.js');
const { forecastGuardTimeline, timeToNextTurn } = await load('ai/patrol-forecast.js');

function angleDiff(a, b) {
  let diff = a - b;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

let samples = 0;
let hits = 0;
const started = performance.now();
for (let levelId = 1; levelId <= 6; levelId += 1) {
  const world = loadLevel(getLevel(levelId));
  const cast = createCast(world);
  attachGuardMinds(cast);
  const guards = cast.filter((actor) => actor.mind === 'guard' && (actor.route || []).length >= 2);
  for (let warm = 0; warm < 40; warm += 1) {
    for (const guard of guards) {
      guard.age = (guard.age || 0) + 0.25;
      tickPatrol(guard, world, 0.25, guard.walkSpeed || 1.6);
    }
    if (warm % 4 !== 0) continue;
    for (const guard of guards) {
      const timeline = forecastGuardTimeline(guard, world, 6, 0.1);
      const predicted = timeToNextTurn(timeline);
      if (predicted == null) continue;
      const copy = { ...guard, nav: guard.nav ? { ...guard.nav, points: guard.nav.points.map((p) => ({ ...p })) } : null };
      const firstFacing = copy.facing || 0;
      const firstMoving = !!copy.moving;
      let actual = null;
      for (let t = 0.1; t <= 6.01; t += 0.1) {
        copy.age = (copy.age || 0) + 0.1;
        tickPatrol(copy, world, 0.1, copy.walkSpeed || 1.6);
        if (Math.abs(angleDiff(copy.facing || 0, firstFacing)) > 0.6 || (!firstMoving && copy.moving)) {
          actual = t;
          break;
        }
      }
      if (actual == null) continue;
      samples += 1;
      if (Math.abs(actual - predicted) <= 0.3) hits += 1;
      else console.log(`L${levelId} ${guard.id} predicted ${predicted.toFixed(1)} actual ${actual.toFixed(1)}`);
    }
  }
}
const ms = performance.now() - started;
const rate = samples ? hits / samples : 0;
console.log(`forecast selftest: ${hits}/${samples} within 0.3s (${(rate * 100).toFixed(1)}%) in ${ms.toFixed(0)}ms`);
if (rate < 0.9) process.exit(1);
