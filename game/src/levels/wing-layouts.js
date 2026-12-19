/** Four wings per floor. Same orientation as the handcrafted map. No mirror or rotate. */

import { CONFIG } from '../config.js';
import { castCone } from '../ai/vision-cone.js';
import { describeCell } from '../world/tile-grid.js';
import { applyHour, parseMission } from './shift-variants.js';
import { applyNight } from './night-variants.js';
import { GHOST_ROUTES } from './ghost-routes.js';
import { EXACT, EXIT_TO, MARGIN, STANDS } from './route-keepout.js';
import {
  clone, coneHits, findPost, flood, interior, plain, protectSet, routeSafe,
} from './mission-geom.js';

export const WINGS = [
  { id: 'main', name: 'MAIN WING', short: 'MAIN' },
  { id: 'east', name: 'EAST WING', short: 'EAST' },
  { id: 'service', name: 'SERVICE WING', short: 'SERV' },
  { id: 'suite', name: 'SUITE WING', short: 'SUIT' },
];

const WING_INDEX = { east: 0, service: 1, suite: 2 };
const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

function blocks(ch) {
  if (!ch) return true;
  if ('#gok~Mwlup'.includes(ch)) return true;
  return 'ABCEGHT'.includes(ch);
}

function findChar(grid, ch) {
  for (let y = 0; y < grid.length; y += 1) {
    const x = grid[y].indexOf(ch);
    if (x >= 0) return [x, y];
  }
  return null;
}

function join(grid) {
  return grid.map((row) => row.join(''));
}

/** A* matching the live pathfinder, so a wing edit can be rejected when it would reroute anyone. */
function trace(grid, x0, y0, x1, y1) {
  if (x0 === x1 && y0 === y1) return [`${x0},${y0}`];
  const startKey = y0 * 40 + x0;
  const goalKey = y1 * 40 + x1;
  const open = [startKey];
  const cost = new Map([[startKey, 0]]);
  const prev = new Map();
  const closed = new Set();
  let spins = 0;
  while (open.length && spins < 1400) {
    spins += 1;
    let best = 0;
    let bestScore = Infinity;
    for (let i = 0; i < open.length; i += 1) {
      const key = open[i];
      const x = key % 40;
      const y = (key - x) / 40;
      const score = cost.get(key) + Math.hypot(x - x1, y - y1);
      if (score < bestScore) { bestScore = score; best = i; }
    }
    const current = open.splice(best, 1)[0];
    if (current === goalKey) break;
    if (closed.has(current)) continue;
    closed.add(current);
    const x = current % 40;
    const y = (current - x) / 40;
    for (const [dx, dy, step] of DIRS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= 40 || ny >= 22) continue;
      if (blocks(grid[ny][nx])) continue;
      if (dx !== 0 && dy !== 0 && (blocks(grid[y][nx]) || blocks(grid[ny][x]))) continue;
      const next = ny * 40 + nx;
      if (closed.has(next)) continue;
      const nextCost = cost.get(current) + step;
      if (nextCost >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, nextCost);
      prev.set(next, current);
      open.push(next);
    }
  }
  if (!prev.has(goalKey)) return null;
  const chain = [goalKey];
  let cursor = goalKey;
  while (cursor !== startKey && prev.has(cursor)) {
    cursor = prev.get(cursor);
    chain.push(cursor);
  }
  chain.reverse();
  return chain.map((key) => `${key % 40},${(key - (key % 40)) / 40}`);
}

function scriptStops(levelId) {
  const stops = [];
  for (const step of GHOST_ROUTES[levelId] || []) {
    if (!step.to) continue;
    stops.push([Math.floor(step.to[0]), Math.floor(step.to[1])]);
  }
  return stops;
}

function pathSignature(grid, level) {
  const parts = [];
  const start = findChar(grid, 'S');
  const exit = findChar(grid, 'X');
  const stops = [];
  if (start) stops.push(start);
  for (const stop of scriptStops(level.id)) stops.push(stop);
  for (const [x, y] of STANDS[level.id] || []) stops.push([x, y]);
  if (exit) stops.push(exit);
  const exitTo = EXIT_TO[String(level.id)] || EXIT_TO[level.id];
  if (exitTo && stops.length) stops.push(exitTo);
  for (let i = 0; i < stops.length - 1; i += 1) {
    const path = trace(grid, stops[i][0], stops[i][1], stops[i + 1][0], stops[i + 1][1]);
    parts.push(path ? path.join('.') : 'x');
  }
  const walk = (points) => {
    if (!points || points.length < 2) return;
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      if (a.col === b.col && a.row === b.row) continue;
      const path = trace(grid, a.col, a.row, b.col, b.row);
      parts.push(path ? path.join('.') : 'x');
    }
  };
  for (const guard of level.guards || []) walk(guard.route);
  for (const target of level.targets || []) walk(target.path);
  return parts.join('|');
}

function rayCells(x0, y0, x1, y1) {
  const cells = [];
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps ? i / steps : 0;
    cells.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t)]);
  }
  return cells;
}

function softAvoid(level) {
  const set = new Set();
  const pad = (x, y) => {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) set.add(`${x + dx},${y + dy}`);
    }
  };
  for (const key of EXACT[level.id] || []) {
    const [x, y] = key.split(',').map(Number);
    pad(x, y);
  }
  for (const [x, y] of scriptStops(level.id)) pad(x, y);
  for (const [x, y] of STANDS[level.id] || []) pad(x, y);
  for (const step of GHOST_ROUTES[level.id] || []) {
    if (!step.to || !step.at) continue;
    for (const [cx, cy] of rayCells(Math.round(step.to[0]), Math.round(step.to[1]), Math.round(step.at[0]), Math.round(step.at[1]))) {
      set.add(`${cx},${cy}`);
    }
  }
  const exitTo = EXIT_TO[String(level.id)] || EXIT_TO[level.id];
  if (exitTo) pad(exitTo[0], exitTo[1]);
  level.rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if ('SXY'.includes(ch)) pad(x, y);
  }));
  for (const moment of level.moments || []) {
    pad(moment.col, moment.row);
    for (const [x, y] of STANDS[level.id] || []) {
      for (const [cx, cy] of rayCells(x, y, moment.col, moment.row)) set.add(`${cx},${cy}`);
    }
  }
  return set;
}

function ownCell(x, y, wingIndex) {
  return (x * 3 + y * 5) % 3 === wingIndex;
}

function candidates(grid, avoid, wingIndex) {
  const cells = [];
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) {
      if (!ownCell(x, y, wingIndex)) continue;
      if (avoid.has(`${x},${y}`)) continue;
      if (!plain(grid[y][x])) continue;
      cells.push([x, y]);
    }
  }
  return cells;
}

function interiorDiffs(before, grid) {
  let count = 0;
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) if (before[y][x] !== grid[y][x]) count += 1;
  }
  return count;
}

function commitRows(level, grid) {
  level.rows = join(grid);
}

const SWEEP_DIR = {
  east: 0,
  south: Math.PI / 2,
  west: Math.PI,
  north: -Math.PI / 2,
  'south-east': Math.PI / 4,
  'south-west': (Math.PI * 3) / 4,
  'north-east': -Math.PI / 4,
  'north-west': (-Math.PI * 3) / 4,
};

function tilesOf(level) {
  return level.rows.map((line, row) => [...line].map((char, col) => ({ ...describeCell(char, level), col, row })));
}

/** Same sweep window the live cameras use, so a new wall cannot retarget an existing lens. */
function cameraStamp(level) {
  const tiles = tilesOf(level);
  return (level.cctv || []).map((def) => {
    const base = SWEEP_DIR[def.sweep] ?? 0;
    let x = def.col + 0.5;
    let y = def.row + 0.5;
    for (let step = 0; step < 3; step += 1) {
      const cell = tiles[Math.floor(y)]?.[Math.floor(x)];
      if (cell && !cell.blocksSight && !cell.blocksMove) break;
      x += Math.cos(base) * 0.62;
      y += Math.sin(base) * 0.62;
    }
    const half = ((def.sweepHalf ?? CONFIG.guards.cctv.sweepHalf) * Math.PI) / 180;
    const range = def.range || CONFIG.guards.cctv.range;
    const samples = 8;
    let lo = null;
    let hi = null;
    for (let i = 0; i <= samples; i += 1) {
      const angle = -half + (2 * half * i) / samples;
      const cone = castCone(tiles, x, y, base + angle, 0.05, range);
      const mid = cone.points[Math.floor(cone.points.length / 2)] || cone.points[0];
      if (!mid) continue;
      if (Math.hypot(mid.x - x, mid.y - y) < 2.2) continue;
      if (lo == null || angle < lo) lo = angle;
      if (hi == null || angle > hi) hi = angle;
    }
    if (lo == null) return `${def.id}:0`;
    return `${def.id}:${lo.toFixed(3)}:${hi.toFixed(3)}`;
  }).join('|');
}

function tryBlock(grid, level, signature, cameras, x, y, ch) {
  const prev = grid[y][x];
  if (prev === ch) return false;
  grid[y][x] = ch;
  commitRows(level, grid);
  const sightMoved = (ch === '#' || ch === 'k') && cameraStamp(level) !== cameras;
  if (pathSignature(grid, level) !== signature || !routeSafe(level.rows, level) || sightMoved) {
    grid[y][x] = prev;
    commitRows(level, grid);
    return false;
  }
  return true;
}

function placeDoorways(grid, pool, count) {
  let placed = 0;
  for (const [x, y] of pool) {
    if (placed >= count) break;
    if (!plain(grid[y][x])) continue;
    grid[y][x] = 'D';
    placed += 1;
  }
  return placed;
}

function placeWalls(grid, level, signature, cameras, pool, count) {
  let placed = 0;
  for (const [x, y] of pool) {
    if (placed >= count) break;
    if (!plain(grid[y][x]) || grid[y][x] === 'D') continue;
    if (tryBlock(grid, level, signature, cameras, x, y, '#')) placed += 1;
  }
  return placed;
}

function besideWall(grid, x, y) {
  return ['#', 'o'].includes(grid[y - 1]?.[x]) || ['#', 'o'].includes(grid[y + 1]?.[x])
    || ['#', 'o'].includes(grid[y]?.[x - 1]) || ['#', 'o'].includes(grid[y]?.[x + 1]);
}

function placeAlcoves(grid, pool, count) {
  const ordered = [...pool].sort((a, b) => Number(besideWall(grid, b[0], b[1])) - Number(besideWall(grid, a[0], a[1])));
  let placed = 0;
  for (const [x, y] of ordered) {
    if (placed >= count) break;
    if (!plain(grid[y][x])) continue;
    grid[y][x] = 'd';
    placed += 1;
  }
  return placed;
}

function topUp(grid, pool, before) {
  const fillers = ['D', 'd'];
  let n = 0;
  for (const [x, y] of pool) {
    if (interiorDiffs(before, grid) >= 10) break;
    if (grid[y][x] !== before[y][x]) continue;
    if (!plain(grid[y][x])) continue;
    grid[y][x] = fillers[n % fillers.length];
    n += 1;
  }
}

function distToPath(level, x, y) {
  let best = Infinity;
  for (const key of EXACT[level.id] || []) {
    const [ex, ey] = key.split(',').map(Number);
    const dist = Math.hypot(ex + 0.5 - (x + 0.5), ey + 0.5 - (y + 0.5));
    if (dist < best) best = dist;
  }
  return best;
}

function farFromExact(level, x, y, min) {
  for (const key of EXACT[level.id] || []) {
    const [ex, ey] = key.split(',').map(Number);
    if (Math.max(Math.abs(ex - x), Math.abs(ey - y)) < min) return false;
  }
  return true;
}

function placeKeyAt(grid, level, signature, cameras, x, y) {
  const prev = grid[y][x];
  if (!plain(prev)) return null;
  grid[y][x] = 'k';
  commitRows(level, grid);
  const sigOk = pathSignature(grid, level) === signature && routeSafe(level.rows, level);
  const camOk = sigOk && cameraStamp(level) === cameras;
  if (camOk) return 'kept';
  grid[y][x] = prev;
  commitRows(level, grid);
  return sigOk ? 'sig' : null;
}

function placeKeyChoke(grid, level, signature, cameras, pool, avoid) {
  const ordered = [];
  const seen = new Set();
  const push = (x, y) => {
    const key = `${x},${y}`;
    if (seen.has(key) || avoid.has(key)) return;
    if (x < 1 || y < 1 || x > 38 || y > 20) return;
    if (!plain(grid[y]?.[x])) return;
    seen.add(key);
    ordered.push([x, y]);
  };
  const far = [];
  const near = [];
  for (const [x, y] of [...pool].reverse()) (distToPath(level, x, y) >= 4 ? far : near).push([x, y]);
  for (const pair of far) push(pair[0], pair[1]);
  for (const pair of near) push(pair[0], pair[1]);
  for (let y = 20; y >= 1; y -= 1) {
    for (let x = 38; x >= 1; x -= 1) push(x, y);
  }
  let keyed = false;
  let fallback = null;
  let looked = 0;
  for (const [x, y] of ordered) {
    const result = placeKeyAt(grid, level, signature, cameras, x, y);
    looked += 1;
    if (result === 'kept') { keyed = true; break; }
    if (result === 'sig' && !fallback) fallback = [x, y];
    if (fallback && looked >= 24) break;
    if (looked >= 80) break;
  }
  if (!keyed && fallback) {
    grid[fallback[1]][fallback[0]] = 'k';
    commitRows(level, grid);
    keyed = true;
  }
  let card = false;
  for (const [x, y] of pool) {
    if (!plain(grid[y][x])) continue;
    if (!farFromExact(level, x, y, 2)) continue;
    grid[y][x] = 'Y';
    card = true;
    break;
  }
  if (!card) {
    for (const [x, y] of pool) {
      if (!plain(grid[y][x])) continue;
      grid[y][x] = 'Y';
      card = true;
      break;
    }
  }
  if (card && !cardReachable(grid, level)) card = relocateCard(grid, level);
  return keyed && card;
}

/** Service card must sit on the starter's side of a sealed ghost corridor. */
function cardReachable(grid, level) {
  commitRows(level, grid);
  const open = flood(level.rows, false);
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) {
      if (grid[y][x] === 'Y') return open.has(`${x},${y}`);
    }
  }
  return false;
}

function relocateCard(grid, level) {
  const floor = level.defaultFloor || '.';
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) if (grid[y][x] === 'Y') grid[y][x] = floor;
  }
  commitRows(level, grid);
  const open = flood(level.rows, false);
  const exact = new Set(EXACT[level.id] || []);
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) {
      if (!open.has(`${x},${y}`) || !plain(grid[y][x]) || exact.has(`${x},${y}`)) continue;
      grid[y][x] = 'Y';
      commitRows(level, grid);
      return true;
    }
  }
  return false;
}

function addBlindPost(level, grid, id, name, skip, wait, lookEvery) {
  commitRows(level, grid);
  const avoid = protectSet(level);
  const keys = [...(EXACT[level.id] || []), ...(MARGIN[level.id] || [])];
  const far = [];
  const near = [];
  for (let n = 0; n < 90; n += 1) {
    const candidate = findPost(grid, level, avoid, 10, 1.1, n);
    if (!candidate) break;
    if (coneHits(grid, candidate.col + 0.5, candidate.row + 0.5, candidate.angle, 36, 2.1, keys)) continue;
    if (distToPath(level, candidate.col, candidate.row) >= 8) far.push(candidate);
    else near.push(candidate);
  }
  const pool = far.length ? far : near;
  const post = pool.length ? pool[skip % pool.length] : null;
  if (!post) return null;
  const deaf = distToPath(level, post.col, post.row) < 8;
  const route = [{ col: post.col, row: post.row, wait }];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = post.col + dx;
    const y = post.row + dy;
    if (avoid.has(`${x},${y}`)) continue;
    const ch = grid[y]?.[x];
    if (!plain(ch) && ch !== 'd' && ch !== 'D') continue;
    if (distToPath(level, x, y) < 8) continue;
    route.push({ col: x, row: y, wait: Math.round((wait + 0.4) * 100) / 100 });
    break;
  }
  level.guards = [...(level.guards || []), {
    id,
    type: 'security',
    name,
    facing: post.facing,
    cone: deaf ? 8 : 10,
    range: deaf ? 0.8 : 1.1,
    walkScale: 1,
    lookEvery,
    lookFor: 1.4,
    reports: deaf ? false : undefined,
    route,
  }];
  post.deaf = deaf;
  return post;
}

function moveExit(grid, level) {
  const exitTo = EXIT_TO[String(level.id)] || EXIT_TO[level.id];
  const exit = findChar(grid, 'X');
  if (!exitTo || !exit) return false;
  const [tx, ty] = exitTo;
  if (exit[0] === tx && exit[1] === ty) return false;
  const dest = grid[ty]?.[tx];
  if (!dest || blocks(dest) || dest === 'S' || dest === 'Y' || dest === 'k') return false;
  grid[exit[1]][exit[0]] = level.defaultFloor || '.';
  grid[ty][tx] = 'X';
  return true;
}

function editWing(level, wingId) {
  const wingIndex = WING_INDEX[wingId];
  const grid = level.rows.map((row) => [...row]);
  const before = grid.map((row) => row.slice());
  const baseGuards = clone(level.guards || []);
  const baseMaskers = clone(level.maskers || []);
  const baseCctv = clone(level.cctv || []);
  const avoid = softAvoid(level);
  const pool = candidates(grid, avoid, wingIndex);
  const signature = pathSignature(grid, level);
  const cameras = cameraStamp(level);
  if (wingId === 'suite') placeAlcoves(grid, pool, 4);
  placeDoorways(grid, pool, wingId === 'east' ? 4 : 2);
  placeWalls(grid, level, signature, cameras, pool, 4);
  if (wingId === 'service') placeKeyChoke(grid, level, signature, cameras, pool, avoid);
  if (wingId === 'east') {
    const snap = grid.map((row) => row.slice());
    if (moveExit(grid, level)) {
      commitRows(level, grid);
      if (!routeSafe(level.rows, level)) {
        for (let y = 0; y < grid.length; y += 1) grid[y] = snap[y];
        commitRows(level, grid);
      }
    }
  }
  topUp(grid, pool, before);
  commitRows(level, grid);
  if (wingId === 'east') addBlindPost(level, grid, 'east-post', 'East Patrol', 0, 0.45, 5.5);
  if (wingId === 'service') {
    const post = addBlindPost(level, grid, 'service-post', 'Service Post', 2, 0.9, 7.5);
    if (post && !post.deaf) {
      level.maskers = [...(level.maskers || []), {
        id: 'service-hum',
        name: 'Service hum',
        kind: 'hum',
        col: post.col,
        row: post.row,
        on: 11.5,
        off: 6,
        radius: 2.2,
      }];
    }
  }
  if (wingId === 'suite') {
    const post = addBlindPost(level, grid, 'suite-watch', 'Suite Watch', 4, 1.2, 9.5);
    if (post) {
      level.cctv = [...(level.cctv || []), {
        id: 'cam-wing-suite',
        col: post.col,
        row: post.row,
        sweep: post.facing,
        sweepHalf: 0,
        period: 9.5,
        phase: 0.4,
        cone: post.deaf ? 8 : 10,
        range: post.deaf ? 0.6 : 1.05,
      }];
    }
  }
  commitRows(level, grid);
  level.wingId = wingId;
  if (!routeSafe(level.rows, level)) {
    level.rows = join(before);
    level.guards = baseGuards;
    level.maskers = baseMaskers;
    level.cctv = baseCctv;
  }
  return level;
}

/** Wing variant of a base level. Main is the handcrafted floor, tagged. */
export function applyWing(baseLevel, wingId = 'main') {
  const level = clone(baseLevel);
  level.wingId = 'main';
  if (wingId === 'main' || !WINGS.some((wing) => wing.id === wingId)) return level;
  return editWing(level, wingId);
}

/**
 * Full mission. Legacy `evening` is the wing map with no hour or night roster,
 * so the original evening proofs and tool replays stay on the base timing.
 */
export function applyMission(baseLevel, spec) {
  const mission = parseMission(spec);
  if (mission.legacy) {
    const level = applyWing(baseLevel, mission.wingId);
    level.shiftId = 'evening';
    level.hourId = 'evening';
    level.nightId = 'opening';
    level.legacy = true;
    level.missionKey = `${level.id}:${mission.wingId}:evening`;
    return level;
  }
  const winged = applyWing(baseLevel, mission.wingId);
  const timed = applyHour(winged, mission.hourId);
  const level = applyNight(timed, mission.nightId);
  level.missionKey = `${level.id}:${mission.wingId}:${mission.hourId}:${mission.nightId}`;
  level.shiftId = mission.hourId;
  level.wingId = mission.wingId;
  return level;
}

/** Backwards-compatible hour apply. `evening` stays a pure load. */
export function applyShift(baseLevel, shiftId = 'evening') {
  return applyMission(baseLevel, shiftId);
}

export function wingMissionLevel(baseLevel, wingId = 'main', hourId = 'evening', nightId = 'opening') {
  if (hourId === 'evening') return applyMission(baseLevel, { wingId, legacy: true, shiftId: 'evening' });
  return applyMission(baseLevel, { wingId, hourId, nightId });
}

export { flood };
