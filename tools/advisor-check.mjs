// Sample NEXT MOVE options on levels 2 and 4, then walk the lead option in the
// real guard sim and check Ruby is never held in a cone.
//   node tools/advisor-check.mjs
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'game', 'src');
const load = (path) => import(pathToFileURL(join(root, path)));
const { getLevel } = await load('levels/level-index.js');
const { loadLevel } = await load('world/level-loader.js');
const { createPlaySession, updatePlaySession } = await load('world/play-session.js');
const { computeNextMoves } = await load('ui/next-move-advisor.js');
const { refreshForecastCache } = await load('ai/patrol-forecast.js');
const { tickPatrol } = await load('ai/patrol-routes.js');
const { sightOnRuby } = await load('ai/vision-cone.js');
const { profileFor } = await load('ai/guard-types.js');
const { CONFIG } = await load('config.js');

const idleInput = {
  pressed: () => false,
  held: () => false,
  mouse: { x: 640, y: 400, left: false, right: false, inside: false },
};

function cloneGuard(guard) {
  return {
    ...guard,
    nav: guard.nav ? { ...guard.nav, points: guard.nav.points.map((p) => ({ ...p })) } : null,
    checked: new Set(guard.checked || []),
  };
}

function walkOption(session, world, option) {
  const points = option.points;
  const speed = option.verb === 'DASH NOW'
    ? CONFIG.player.walkTilesPerSec
    : CONFIG.player.walkTilesPerSec * CONFIG.player.sneakSpeed;
  const guards = session.cast.filter((actor) => actor.mind === 'guard').map(cloneGuard);
  let dist = 0;
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  const ruby = { x: points[0].x, y: points[0].y, hidden: false, inShadow: false, stance: 'sneak', disguised: false, aiming: false };
  let heldInCone = 0;
  let maxHeld = 0;
  const step = 0.1;
  const delay = option.delay || 0;
  for (let t = 0; t <= delay + total / speed + step; t += step) {
    for (const guard of guards) {
      guard.age = (guard.age || 0) + step;
      if (!guard.state || guard.state === 'PATROL') tickPatrol(guard, world, step, guard.walkSpeed || 1.6);
    }
    if (t < delay) continue;
    dist = Math.min(total, dist + speed * step);
    let left = dist;
    for (let i = 1; i < points.length; i += 1) {
      const seg = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      if (left <= seg) {
        const u = seg ? left / seg : 0;
        ruby.x = points[i - 1].x + (points[i].x - points[i - 1].x) * u;
        ruby.y = points[i - 1].y + (points[i].y - points[i - 1].y) * u;
        break;
      }
      left -= seg;
    }
    let seen = false;
    for (const guard of guards) {
      const profile = profileFor(guard);
      const hit = sightOnRuby(world.tiles, guard, ruby, (profile.cone * Math.PI) / 180, profile.range);
      if (hit.hit) seen = true;
    }
    heldInCone = seen ? heldInCone + step : 0;
    maxHeld = Math.max(maxHeld, heldInCone);
  }
  return maxHeld;
}

let checked = 0;
let passed = 0;
for (const levelId of [2, 4]) {
  const world = loadLevel(getLevel(levelId));
  const save = { settings: {}, cleared: {}, grades: {}, album: [], endings: {} };
  const session = createPlaySession(world, save, '', '');
  session.headless = true;
  for (let sample = 0; sample < 5; sample += 1) {
    for (let i = 0; i < 60 * 7; i += 1) updatePlaySession(session, idleInput, world, save, 1 / 60);
    session.forecast = null;
    refreshForecastCache(session, world, 1);
    const options = computeNextMoves(session, world);
    const lead = options.find((option) => option.points);
    const label = options.map((option) => `${option.verb} ${option.text} [${option.detail}]`).join(' | ') || 'none';
    if (!lead) {
      console.log(`L${levelId} sample ${sample + 1}: ${label} -> SKIP (no walk option)`);
      continue;
    }
    const maxHeld = walkOption(session, world, lead);
    const costed = options.every((option) => !option.detail.includes('+35%'))
      && options.some((option) => option.recommended)
      && lead.cost && typeof lead.cost.peakSeenPct === 'number';
    const ok = maxHeld < 0.6 && costed;
    checked += 1;
    if (ok) passed += 1;
    console.log(`L${levelId} sample ${sample + 1}: ${label} -> ${ok ? 'PASS' : 'FAIL'} maxHeldInCone=${maxHeld.toFixed(1)}s`);
  }
  const tickerKinds = [...new Set((session.ticker || []).map((line) => line.kind))];
  console.log(`L${levelId} ticker kinds seen: ${tickerKinds.join(', ') || 'none'}`);
}
console.log(`advisor-check: ${passed}/${checked} walk options held`);
if (checked && passed / checked < 0.8) process.exit(1);
