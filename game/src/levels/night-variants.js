/** Three hotel nights. Each one changes guards, lamps, cameras, maskers and shadow tiles. */

import { EXACT } from './route-keepout.js';
import { clone, findPost, plain, protectSet } from './mission-geom.js';

export const NIGHTS = [
  { id: 'opening', name: 'OPENING NIGHT', tagline: 'Full lamp set. Standard door post.' },
  { id: 'gala', name: 'GALA NIGHT', tagline: 'Re-timed rover, shifted camera, softer lamps.' },
  { id: 'lockdown', name: 'LOCKDOWN NIGHT', tagline: 'Torch sweeper, fast cameras, deep shadow.' },
];

const POST = {
  opening: { name: 'Door Post', cone: 18, range: 1.35, walkScale: 1, skip: 0, torch: null },
  gala: { name: 'Gala Rover', cone: 22, range: 1.45, walkScale: 0.84, skip: 1, torch: null },
  lockdown: { name: 'Torch Sweep', cone: 32, range: 1.6, walkScale: 1.22, skip: 2, torch: { coneDeg: 32, range: 1.6, sweepDeg: 12 } },
};

function paintDims(lights, nightId, hourIndex) {
  return (lights || []).map((light, n) => {
    let dim = false;
    if (nightId === 'opening') dim = (n + hourIndex) % 5 === 0;
    else if (nightId === 'gala') dim = (n + hourIndex) % 3 === 1 || n % 7 === (hourIndex % 7);
    else dim = (n + hourIndex) % 2 === 0 || (n % 4) !== 1;
    if (n === 0) dim = nightId !== 'opening';
    if (n === 1) dim = nightId === 'lockdown';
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
  const salt = nightId === 'opening' ? 0 : nightId === 'gala' ? 1 : 2;
  const picks = [];
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) {
      if (protect.has(`${x},${y}`)) continue;
      if (!plain(rows[y][x])) continue;
      if ((x * 3 + y * 5 + salt) % 3 !== 0) continue;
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
 * Lockdown arms a torch, speeds the camera and darkens a different lamp set.
 */
export function applyNight(baseLevel, nightId = 'opening') {
  const level = clone(baseLevel);
  const night = NIGHTS.some((item) => item.id === nightId) ? nightId : 'opening';
  const hourIndex = level.hourIndex || 0;
  const spec = POST[night];
  level.nightId = night;
  level.lights = paintDims(level.lights, night, hourIndex);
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
    const wait = Math.round(((level.hourCadence || 0.4) + (night === 'gala' ? 0.85 : night === 'lockdown' ? 0.2 : 0.45)) * 100) / 100;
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
      lookFor: night === 'lockdown' ? 3.3 : night === 'gala' ? 2.4 : 1.6,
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
      period: (night === 'lockdown' ? 4.2 : night === 'gala' ? 8.5 : 12) + hourIndex * 0.45,
      phase: hourIndex * 0.65 + (night === 'gala' ? 1.4 : night === 'lockdown' ? 2.2 : 0.15),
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
    name: night === 'lockdown' ? 'Lockdown hum' : night === 'gala' ? 'Gala wash' : 'Opening wash',
    kind: 'hum',
    col: anchor.col,
    row: anchor.row,
    on: (night === 'gala' ? 14 : night === 'lockdown' ? 7.5 : 9) + hourIndex * 0.35,
    off: night === 'lockdown' ? 8 : 6,
    radius: deaf ? 1.1 : night === 'lockdown' ? 3.5 : 2.5,
  });
  level.maskers = maskers;
  return level;
}
