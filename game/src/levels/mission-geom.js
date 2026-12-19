/** Shared geometry for wing edits and night posts. No mirror transforms. */

import { EXACT, MARGIN, STANDS } from './route-keepout.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const PLAIN = '.,_:tc=';
const WALK = '.,_:tc=dDSXRYF$';

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function interior(x, y) {
  return x >= 1 && x <= 38 && y >= 1 && y <= 20;
}

export function plain(ch) {
  return !!ch && PLAIN.includes(ch);
}

export function walkable(ch, keyBlocks = true) {
  if (!ch) return false;
  if (ch === 'k') return !keyBlocks;
  return WALK.includes(ch);
}

export function flood(rows, keyBlocks = true) {
  let sx = 1;
  let sy = 1;
  rows.forEach((row, y) => {
    const x = row.indexOf('S');
    if (x >= 0) { sx = x; sy = y; }
  });
  const seen = new Set([`${sx},${sy}`]);
  const queue = [[sx, sy]];
  while (queue.length) {
    const [x, y] = queue.pop();
    for (const [dx, dy] of DIRS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= 40 || ny >= 22) continue;
      const key = `${nx},${ny}`;
      if (seen.has(key) || !walkable(rows[ny][nx], keyBlocks)) continue;
      seen.add(key);
      queue.push([nx, ny]);
    }
  }
  return seen;
}

function findChar(rows, ch) {
  for (let y = 0; y < rows.length; y += 1) {
    const x = rows[y].indexOf(ch);
    if (x >= 0) return [x, y];
  }
  return null;
}

/** Ghost stands, exit and photo spots still connect when keydoors are shut. */
export function routeSafe(rows, level) {
  const seen = flood(rows, true);
  const exit = findChar(rows, 'X');
  if (!exit || !seen.has(`${exit[0]},${exit[1]}`)) return false;
  for (const [x, y] of STANDS[level.id] || []) {
    if (!seen.has(`${x},${y}`)) return false;
  }
  for (const moment of level.moments || []) {
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (seen.has(`${moment.col + dx},${moment.row + dy}`)) near = true;
      }
    }
    if (!near) return false;
  }
  const open = flood(rows, false);
  for (let y = 0; y < rows.length; y += 1) {
    for (let x = 0; x < rows[y].length; x += 1) {
      if (rows[y][x] === 'Y' && !open.has(`${x},${y}`)) return false;
    }
  }
  return true;
}

function cellsBetween(rows, x0, y0, x1, y1) {
  const out = [];
  if (!walkable(rows[y0]?.[x0], true) || !walkable(rows[y1]?.[x1], true)) return out;
  const startKey = y0 * 40 + x0;
  const goalKey = y1 * 40 + x1;
  if (startKey === goalKey) return [[x0, y0]];
  const open = [startKey];
  const prev = new Map();
  const cost = new Map([[startKey, 0]]);
  const closed = new Set();
  while (open.length) {
    let best = 0;
    let bestScore = Infinity;
    for (let i = 0; i < open.length; i += 1) {
      const key = open[i];
      const x = key % 40;
      const y = (key - x) / 40;
      const score = cost.get(key) + Math.abs(x - x1) + Math.abs(y - y1);
      if (score < bestScore) { bestScore = score; best = i; }
    }
    const current = open.splice(best, 1)[0];
    if (current === goalKey) break;
    if (closed.has(current)) continue;
    closed.add(current);
    const x = current % 40;
    const y = (current - x) / 40;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= 40 || ny >= 22) continue;
      if (!walkable(rows[ny][nx], true)) continue;
      const next = ny * 40 + nx;
      if (closed.has(next)) continue;
      const nextCost = cost.get(current) + 1;
      if (nextCost >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, nextCost);
      prev.set(next, current);
      open.push(next);
    }
  }
  if (!prev.has(goalKey) && startKey !== goalKey) return out;
  let cursor = goalKey;
  const chain = [cursor];
  while (cursor !== startKey && prev.has(cursor)) {
    cursor = prev.get(cursor);
    chain.push(cursor);
  }
  for (const key of chain) out.push([key % 40, (key - (key % 40)) / 40]);
  return out;
}

/** Tiles that must stay walkable: the ghost path, photo spots, patrols and moments. */
export function protectSet(level) {
  const set = new Set(MARGIN[level.id] || []);
  for (const key of EXACT[level.id] || []) set.add(key);
  for (const [x, y] of STANDS[level.id] || []) set.add(`${x},${y}`);
  const rows = level.rows;
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if ('SXY'.includes(ch)) set.add(`${x},${y}`);
  }));
  for (const moment of level.moments || []) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) set.add(`${moment.col + dx},${moment.row + dy}`);
    }
  }
  const markRoute = (points) => {
    if (!points?.length) return;
    const grid = rows.map((row) => [...row]);
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      set.add(`${a.col},${a.row}`);
      if (points.length < 2 || (a.col === b.col && a.row === b.row)) continue;
      for (const [x, y] of cellsBetween(grid, a.col, a.row, b.col, b.row)) set.add(`${x},${y}`);
    }
  };
  for (const guard of level.guards || []) markRoute(guard.route);
  for (const target of level.targets || []) markRoute(target.path);
  for (const cam of level.cctv || []) set.add(`${cam.col},${cam.row}`);
  return set;
}

export function exactKeys(levelId) {
  return EXACT[levelId] || [];
}

const FACE = [
  ['north', 0, -1, -Math.PI / 2],
  ['south', 0, 1, Math.PI / 2],
  ['west', -1, 0, Math.PI],
  ['east', 1, 0, 0],
];

export function facingIntoWall(rows, x, y) {
  for (const [name, dx, dy, angle] of FACE) {
    const ch = rows[y + dy]?.[x + dx];
    if (ch === '#' || ch === 'o') return { name, angle };
  }
  return null;
}

function rayHitsWall(rows, x0, y0, x1, y1) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  for (let i = 1; i < steps; i += 1) {
    const x = x0 + ((x1 - x0) * i) / steps;
    const y = y0 + ((y1 - y0) * i) / steps;
    const ch = rows[Math.floor(y)]?.[Math.floor(x)];
    if (ch === '#' || ch === 'o' || ch === 'k') return true;
  }
  return false;
}

/** True when the cone can see a protected tile. */
export function coneHits(rows, x, y, angle, coneDeg, range, keys) {
  const half = ((coneDeg * Math.PI) / 180) / 2;
  for (const key of keys) {
    const [tx, ty] = key.split(',').map(Number);
    const dx = tx + 0.5 - x;
    const dy = ty + 0.5 - y;
    const dist = Math.hypot(dx, dy);
    if (dist > range || dist < 0.15) continue;
    let diff = Math.atan2(dy, dx) - angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > half) continue;
    if (!rayHitsWall(rows, x, y, tx + 0.5, ty + 0.5)) return true;
  }
  return false;
}

/** A floor tile whose cone dies in a wall before it reaches the ghost path. */
export function findPost(rows, level, avoid, coneDeg, range, skip = 0) {
  const keys = exactKeys(level.id);
  let found = 0;
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) {
      if (avoid.has(`${x},${y}`)) continue;
      if (!plain(rows[y][x]) && rows[y][x] !== 'd') continue;
      const face = facingIntoWall(rows, x, y);
      if (!face) continue;
      if (coneHits(rows, x + 0.5, y + 0.5, face.angle, coneDeg, range, keys)) continue;
      if (found === skip) return { col: x, row: y, facing: face.name, angle: face.angle };
      found += 1;
    }
  }
  return null;
}
