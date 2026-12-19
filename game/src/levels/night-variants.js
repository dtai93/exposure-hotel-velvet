/** Four hotel nights. Each one changes guards, lamps, cameras, maskers and shadow tiles. */

import { EXACT } from './route-keepout.js';
import { clone, findPost, plain, protectSet } from './mission-geom.js';

export const NIGHTS = [
  { id: 'opening', name: 'REGULAR NIGHT', tagline: 'Full lamp set. Standard door post.' },
  { id: 'gala', name: 'GALA PREMIERE', tagline: 'Re-timed rover, shifted camera, softer lamps.' },
  { id: 'storm', name: 'BLACKOUT STORM', tagline: 'Storm flicker, deep shadow, rain on the glass.' },
  { id: 'lockdown', name: 'VIP LOCKDOWN', tagline: 'Torch sweeper, fast cameras, tight perimeter.' },
];

const POST = {
  opening: { name: 'Door Post', cone: 18, range: 1.35, walkScale: 1, skip: 0, torch: null },
  gala: { name: 'Gala Rover', cone: 22, range: 1.45, walkScale: 0.84, skip: 1, torch: null },
  storm: { name: 'Storm Sentry', cone: 26, range: 1.52, walkScale: 1.08, skip: 3, torch: { coneDeg: 28, range: 1.48, sweepDeg: 20 } },
  lockdown: { name: 'Torch Sweep', cone: 32, range: 1.6, walkScale: 1.22, skip: 2, torch: { coneDeg: 32, range: 1.6, sweepDeg: 12 } },
};

function paintDims(lights, nightId, hourIndex) {
  return (lights || []).map((light, n) => {
    let dim = false;
    // First light is its own mask. Hours 0-6 stay on the formulas the proven routes already replay.
    if (hourIndex === 7) {
      if (nightId === 'opening') dim = (n % 4) === 2 || n % 6 === 1;
      else if (nightId === 'gala') dim = (n % 5) === 2 || (n + 3) % 4 === 0;
      else if (nightId === 'storm') dim = (n % 3) === 2 || n % 8 === 4;
      else dim = n % 2 === 1;
    } else if (nightId === 'opening') dim = (n + hourIndex) % 5 === 0;
    else if (nightId === 'gala') dim = (n + hourIndex) % 3 === 1 || n % 7 === (hourIndex % 7);
    else if (nightId === 'storm') dim = (n + hourIndex * 2) % 4 === 1 || (n % 5) === (hourIndex % 5);
    else dim = (n + hourIndex) % 2 === 0 || (n % 4) !== 1;
    if (hourIndex !== 7) {
      if (n === 0) dim = nightId !== 'opening';
      if (n === 1) dim = nightId === 'lockdown';
    }
    return { ...light, dim };
  });
}

function distToPath(level, col, row) {
  let best = Infinity;
  for (const key of EXACT[level.id] || []) {
    const [x, y] = key.split(',').map(Number);
    const dist = Math.hypot(x + 0.5 - (col + 0.5), y + 0.5 - (row + 0.5));
    if (dist < best) best = dist;
  }
  return best;
}

/** Wall-facing posts far enough that a coin or flash on the ghost route cannot reach them. */
function farPosts(rows, level, avoid, cone, range) {
  const found = [];
  for (let n = 0; n < 90; n += 1) {
    const post = findPost(rows, level, avoid, cone, range, n);
    if (!post) break;
    if (distToPath(level, post.col, post.row) < 8) continue;
    found.push(post);
  }
  return found;
}

function paintShadows(level, nightId) {
  const rows = level.rows.map((row) => [...row]);
  const protect = protectSet(level);
  const storm = nightId === 'storm';
  const salt = nightId === 'opening' ? 0 : nightId === 'gala' ? 1 : 2;
  const picks = [];
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) {
      if (protect.has(`${x},${y}`)) continue;
      if (!plain(rows[y][x])) continue;
      if (storm) {
        if ((x * 4 + y * 7 + 2) % 5 !== 1) continue;
      } else if ((x * 3 + y * 5 + salt) % 3 !== 0) continue;
      picks.push([x, y]);
    }
  }
  for (const [x, y] of picks.slice(0, 3)) rows[y][x] = 'd';
  level.rows = rows.map((row) => row.join(''));
  return rows;
}

/**
 * Night roster on top of an hour. Does not mutate the input.
 * Opening keeps a short-cone door post and the brighter lamp mask.
 * Gala moves the post, lengthens its wait and shifts the new camera.
 * Storm flickers the lamps, pockets a different shadow set and posts a rain sentry.
 * Lockdown arms a torch, speeds the camera and darkens a different lamp set.
 */
export function applyNight(baseLevel, nightId = 'opening') {
  const level = clone(baseLevel);
  const night = NIGHTS.some((item) => item.id === nightId) ? nightId : 'opening';
  const hourIndex = level.hourIndex || 0;
  const spec = POST[night];
  level.nightId = night;
  level.lights = paintDims(level.lights, night, hourIndex);
  if (night === 'storm') level.lights = level.lights.map((light) => ({ ...light, flicker: true }));
  const rows = paintShadows(level, night);
  const avoid = protectSet(level);
  const roster = farPosts(rows, level, avoid, spec.cone, spec.range);
  let post = roster.length ? roster[spec.skip % roster.length] : null;
  let deaf = false;
  if (!post) {
    post = findPost(rows, level, avoid, spec.cone, spec.range, spec.skip)
      || findPost(rows, level, avoid, spec.cone, spec.range, 0);
    deaf = true;
  }
  if (post) {
    const waitBonus = night === 'gala' ? 0.85 : night === 'lockdown' ? 0.2 : night === 'storm' ? 0.62 : 0.45;
    const wait = Math.round(((level.hourCadence || 0.4) + waitBonus) * 100) / 100;
    // One waypoint keeps the post facing the wall. A second point would sway the cone while waiting.
    const guard = {
      id: `night-${night}`,
      type: 'security',
      name: spec.name,
      facing: post.facing,
      cone: deaf ? 8 : spec.cone,
      range: deaf ? 0.8 : spec.range,
      walkScale: Math.round(spec.walkScale * (1 + hourIndex * 0.03) * 100) / 100,
      lookEvery: Math.round((4 + hourIndex * 1.15) * 100) / 100,
      lookFor: night === 'lockdown' ? 3.3 : night === 'gala' ? 2.4 : night === 'storm' ? 2.9 : 1.6,
      torch: spec.torch || undefined,
      reports: deaf ? false : undefined,
      route: [{ col: post.col, row: post.row, wait }],
    };
    level.guards = [...(level.guards || []), guard];
    level.cctv = [...(level.cctv || []), {
      id: `cam-${night}`,
      col: post.col,
      row: post.row,
      sweep: post.facing,
      sweepHalf: deaf ? 0 : 4,
      period: (night === 'lockdown' ? 4.2 : night === 'gala' ? 8.5 : night === 'storm' ? 6.2 : 12) + hourIndex * 0.45,
      phase: hourIndex * 0.65 + (night === 'gala' ? 1.4 : night === 'lockdown' ? 2.2 : night === 'storm' ? 2.8 : 0.15),
      cone: deaf ? 8 : spec.cone,
      range: deaf ? 0.7 : Math.min(1.7, spec.range),
    }];
    avoid.add(`${post.col},${post.row}`);
  }
  const maskers = (level.maskers || []).map((masker) => ({ ...masker }));
  let anchor = post;
  if (!anchor) {
    outer: for (let y = 1; y <= 20; y += 1) {
      for (let x = 1; x <= 38; x += 1) {
        if (plain(rows[y][x]) || rows[y][x] === 'd') { anchor = { col: x, row: y }; break outer; }
      }
    }
  }
  anchor = anchor || { col: 2, row: 2 };
  maskers.push({
    id: `night-hum-${night}`,
    name: night === 'lockdown' ? 'Lockdown hum' : night === 'gala' ? 'Gala wash' : night === 'storm' ? 'Storm rain' : 'Opening wash',
    kind: night === 'storm' ? 'rain' : 'hum',
    col: anchor.col,
    row: anchor.row,
    on: (night === 'gala' ? 14 : night === 'lockdown' ? 7.5 : night === 'storm' ? 5.2 : 9) + hourIndex * 0.35,
    off: night === 'lockdown' ? 8 : night === 'storm' ? 3.5 : 6,
    radius: deaf ? 1.1 : night === 'lockdown' ? 3.5 : night === 'storm' ? 4.4 : 2.5,
  });
  level.maskers = maskers;
  return level;
}
