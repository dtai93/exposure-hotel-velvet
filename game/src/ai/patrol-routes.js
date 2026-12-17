import { CONFIG } from '../config.js';
import { circleHitsSolid } from '../player/ruby-controller.js';
import { cellAt, inBounds } from '../world/tile-grid.js';

const DIRS = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
];

function walkable(tiles, col, row) {
  const cell = cellAt(tiles, col, row);
  return !!(cell && !cell.blocksMove);
}

function nearestOpen(tiles, x, y) {
  const col = Math.floor(x);
  const row = Math.floor(y);
  if (walkable(tiles, col, row)) return { col, row, x: col + 0.5, y: row + 0.5 };
  for (let radius = 1; radius <= 6; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
        const nc = col + dx;
        const nr = row + dy;
        if (!walkable(tiles, nc, nr)) continue;
        return { col: nc, row: nr, x: nc + 0.5, y: nr + 0.5 };
      }
    }
  }
  return { col, row, x, y };
}

function cellKey(col, row) {
  return row * CONFIG.cols + col;
}

/** Grid A*. Returns tile-centre points, or null when nothing connects. */
export function findPath(tiles, x0, y0, x1, y1) {
  const start = nearestOpen(tiles, x0, y0);
  const goal = nearestOpen(tiles, x1, y1);
  if (!inBounds(start.col, start.row) || !inBounds(goal.col, goal.row)) return null;
  if (start.col === goal.col && start.row === goal.row) return [{ x: goal.x, y: goal.y }];
  const startKey = cellKey(start.col, start.row);
  const goalKey = cellKey(goal.col, goal.row);
  const open = [startKey];
  const cost = new Map([[startKey, 0]]);
  const prev = new Map();
  const closed = new Set();
  let spins = 0;
  while (open.length && spins < 1400) {
    spins += 1;
    let bestIndex = 0;
    let bestScore = Infinity;
    for (let i = 0; i < open.length; i += 1) {
      const key = open[i];
      const col = key % CONFIG.cols;
      const row = (key - col) / CONFIG.cols;
      const score = cost.get(key) + Math.hypot(col - goal.col, row - goal.row);
      if (score < bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }
    const current = open.splice(bestIndex, 1)[0];
    if (current === goalKey) break;
    if (closed.has(current)) continue;
    closed.add(current);
    const col = current % CONFIG.cols;
    const row = (current - col) / CONFIG.cols;
    for (const [dx, dy, step] of DIRS) {
      const nc = col + dx;
      const nr = row + dy;
      if (!walkable(tiles, nc, nr)) continue;
      if (dx !== 0 && dy !== 0 && (!walkable(tiles, col + dx, row) || !walkable(tiles, col, row + dy))) continue;
      const next = cellKey(nc, nr);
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
  return chain.map((key) => {
    const col = key % CONFIG.cols;
    const row = (key - col) / CONFIG.cols;
    return { x: col + 0.5, y: row + 0.5 };
  });
}

export function ensureDestination(actor, world, x, y, key) {
  if (actor.nav && actor.nav.key === key && !actor.nav.dirty) return;
  const points = findPath(world.tiles, actor.x, actor.y, x, y);
  actor.nav = { key, points: points || [], index: 0, failed: !points, dirty: false };
}

/** Slide toward the cached path. 'arrived' when the last point is reached. */
export function stepToward(actor, world, dt, speed) {
  const nav = actor.nav;
  if (!nav || nav.failed || nav.index >= nav.points.length) {
    actor.moving = false;
    return nav?.failed ? 'stuck' : 'arrived';
  }
  const target = nav.points[nav.index];
  const dx = target.x - actor.x;
  const dy = target.y - actor.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.07) {
    nav.index += 1;
    if (nav.index >= nav.points.length) {
      actor.moving = false;
      return 'arrived';
    }
    return stepToward(actor, world, dt, speed);
  }
  const step = Math.min(dist, Math.max(0, speed) * dt);
  const nx = actor.x + (dx / dist) * step;
  const ny = actor.y + (dy / dist) * step;
  if (!circleHitsSolid(world, nx, ny)) {
    actor.x = nx;
    actor.y = ny;
    actor.stuck = 0;
    actor.blocked = 0;
  } else if (!circleHitsSolid(world, nx, actor.y)) {
    actor.x = nx;
    actor.stuck = 0;
    actor.blocked = 0;
  } else if (!circleHitsSolid(world, actor.x, ny)) {
    actor.y = ny;
    actor.stuck = 0;
    actor.blocked = 0;
  } else {
    actor.stuck = (actor.stuck || 0) + dt;
    actor.blocked = (actor.blocked || 0) + dt;
    actor.moving = false;
    if (actor.stuck > 0.45) {
      nav.dirty = true;
      actor.stuck = 0;
    }
    return 'stuck';
  }
  actor.facing = Math.atan2(dy, dx);
  actor.moving = step > 0.0001;
  if (actor.moving) actor.walkPhase = (actor.walkPhase || 0) + dt * 7.4;
  return 'moving';
}

export function nearestWaypoint(actor) {
  let best = 0;
  let bestDist = Infinity;
  (actor.route || []).forEach((point, index) => {
    const dist = Math.hypot(point.col + 0.5 - actor.x, point.row + 0.5 - actor.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = index;
    }
  });
  return best;
}

function faceIdle(actor) {
  actor.moving = false;
  if (actor.turnPeriod) {
    actor.turnClock = (actor.turnClock || 0) + (actor._idleDt || 0);
    if (actor.turnClock >= actor.turnPeriod) {
      actor.turnClock = 0;
      actor.baseFacing = (actor.baseFacing || 0) + Math.PI;
    }
    actor.facing = actor.baseFacing || 0;
    return;
  }
  if (actor.scan) {
    const sweep = (actor.scan * Math.PI) / 180;
    actor.facing = (actor.baseFacing || 0) + Math.sin((actor.age || 0) * 0.7) * sweep;
  }
}

/** Waypoint loop with corner waits and a head-turn while they stand. */
export function tickPatrol(actor, world, dt, speed) {
  actor._idleDt = dt;
  const route = actor.route || [];
  if (route.length < 2 || speed <= 0) {
    faceIdle(actor);
    return;
  }
  if (actor.waitLeft > 0) {
    actor.waitLeft -= dt;
    actor.moving = false;
    actor.facing = (actor.baseFacing || actor.facing || 0) + Math.sin((actor.age || 0) * 1.7) * 0.62;
    return;
  }
  const index = actor.routeIndex % route.length;
  const point = route[index];
  ensureDestination(actor, world, point.col + 0.5, point.row + 0.5, `p${index}`);
  if (actor.nav?.failed) {
    actor.routeIndex = (index + 1) % route.length;
    actor.nav = null;
    actor.moving = false;
    return;
  }
  const status = stepToward(actor, world, dt, speed);
  if (status === 'arrived') {
    actor.waitLeft = point.wait || 0;
    actor.baseFacing = actor.facing;
    actor.routeIndex = (index + 1) % route.length;
    actor.nav = null;
    actor.moving = false;
  }
}
