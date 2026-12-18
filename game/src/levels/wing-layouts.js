/** Four wing layouts per floor: real tactical variants as data transforms. */

import { applyShift } from './shift-variants.js';

export const WINGS = [
  { id: 'main', name: 'MAIN WING', short: 'MAIN' },
  { id: 'east', name: 'EAST WING', short: 'EAST' },
  { id: 'service', name: 'SERVICE WING', short: 'SERV' },
  { id: 'suite', name: 'SUITE WING', short: 'SUIT' },
];

const FACE = {
  mirrorH: { north: 'north', south: 'south', east: 'west', west: 'east', 'north-east': 'north-west', 'north-west': 'north-east', 'south-east': 'south-west', 'south-west': 'south-east' },
  mirrorV: { north: 'south', south: 'north', east: 'east', west: 'west', 'north-east': 'south-east', 'south-east': 'north-east', 'north-west': 'south-west', 'south-west': 'north-west' },
  rot: { north: 'south', south: 'north', east: 'west', west: 'east', 'north-east': 'south-west', 'south-west': 'north-east', 'north-west': 'south-east', 'south-east': 'north-west' },
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function transform(value, mode) {
  if (Array.isArray(value)) return value.map((v) => transform(v, mode));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'col' && typeof v === 'number') out[k] = mode === 'mirrorV' ? v : 39 - v;
      else if (k === 'row' && typeof v === 'number') out[k] = mode === 'mirrorH' ? v : 21 - v;
      else if ((k === 'facing' || k === 'sweep') && typeof v === 'string') out[k] = FACE[mode][v] || v;
      else out[k] = transform(v, mode);
    }
    return out;
  }
  return value;
}

function transformRows(rows, mode) {
  const flipRow = (row) => [...row].reverse().join('');
  if (mode === 'mirrorH') return rows.map(flipRow);
  if (mode === 'mirrorV') return rows.slice().reverse();
  return rows.slice().reverse().map(flipRow);
}

function renameMoments(level, wingId) {
  const rename = {};
  for (const m of level.moments || []) {
    rename[m.id] = `${m.id}-${wingId}`;
    m.id = rename[m.id];
    if (/plate|ticket|licence/.test(m.id)) m.static = true;
    if (m.camera?.from) delete m.camera.from;
    if (m.bestFrom) {
      const mode = wingId === 'east' ? 'mirrorH' : wingId === 'service' ? 'mirrorV' : 'rot';
      m.bestFrom = {
        cols: mode === 'mirrorV' ? m.bestFrom.cols : m.bestFrom.cols.map((c) => 39 - c).reverse(),
        rows: mode === 'mirrorH' ? m.bestFrom.rows : m.bestFrom.rows.map((r) => 21 - r).reverse(),
      };
    }
  }
  for (const t of level.targets || []) {
    for (const p of t.path || []) if (p.moment && rename[p.moment]) p.moment = rename[p.moment];
  }
}

function serviceEdits(level) {
  const rows = level.rows.map((r) => [...r]);
  const protectedTiles = new Set();
  const protect = (x, y) => { for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) protectedTiles.add(`${x + dx},${y + dy}`); };
  rows.forEach((r, y) => r.forEach((ch, x) => { if (ch === 'S' || ch === 'X') protect(x, y); }));
  for (const m of level.moments || []) protect(m.col, m.row);
  for (const g of level.guards || []) for (const p of g.route || []) protectedTiles.add(`${p.col},${p.row}`);
  // Open a staff corridor: two interior walls with floor on both sides.
  let opened = 0;
  for (let y = 2; y < 20 && opened < 2; y += 1) {
    for (let x = 2; x < 38 && opened < 2; x += 1) {
      if (rows[y][x] === '#' && rows[y][x - 1] !== '#' && rows[y][x + 1] !== '#'
        && !protectedTiles.has(`${x},${y}`) && (x + y) % 7 === 0) {
        rows[y][x] = level.defaultFloor || '.';
        opened += 1;
      }
    }
  }
  // Close a guest corridor: two plain floor tiles become wall, only
  // while start can still reach the exit and every evidence moment.
  const reachable = () => {
    let start = null;
    rows.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) start = [x, y]; });
    const hasKey = rows.some((r) => r.includes('Y'));
    const walk = (ch) => !'#gMwlup'.includes(ch) && (ch !== 'k' || hasKey)
      && !'ABCEGHT'.includes(ch);
    const seen = new Set([start.join(',')]);
    const queue = [start];
    while (queue.length) {
      const [x, y] = queue.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx; const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= 40 || ny >= 22) continue;
        const key = `${nx},${ny}`;
        if (seen.has(key) || !walk(rows[ny][nx])) continue;
        seen.add(key); queue.push([nx, ny]);
      }
    }
    const exitY = rows.findIndex((r) => r.includes('X'));
    if (!seen.has(`${rows[exitY].indexOf('X')},${exitY}`)) return false;
    return (level.moments || []).every((m) => {
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) if (seen.has(`${m.col + dx},${m.row + dy}`)) return true;
      }
      return false;
    });
  };
  let closed = 0;
  for (let y = 19; y > 1 && closed < 2; y -= 1) {
    for (let x = 37; x > 1 && closed < 2; x -= 1) {
      if ('.,_:tc='.includes(rows[y][x]) && !protectedTiles.has(`${x},${y}`) && (x * 3 + y) % 11 === 0) {
        const keep = rows[y][x];
        rows[y][x] = '#';
        if (reachable()) closed += 1;
        else rows[y][x] = keep;
      }
    }
  }
  // Keydoor on the last door, keycard near the start.
  let door = null;
  let start = null;
  let exit = null;
  rows.forEach((r, y) => r.forEach((ch, x) => { if (ch === 'X') exit = [x, y]; }));
  rows.forEach((r, y) => r.forEach((ch, x) => {
    if (ch === 'D' && (!door || Math.abs(x - exit[0]) + Math.abs(y - exit[1]) > Math.abs(door[0] - exit[0]) + Math.abs(door[1] - exit[1]))) door = [x, y];
    if (ch === 'S') start = [x, y];
  }));
  if (door) rows[door[1]][door[0]] = 'k'; // keycard below makes it passable
  if (start) {
    outer: for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const x = start[0] + dx; const y = start[1] + dy;
        if (rows[y]?.[x] && '.,_:tc='.includes(rows[y][x])) { rows[y][x] = 'Y'; break outer; }
      }
    }
  }
  level.rows = rows.map((r) => r.join(''));
}

function suiteEdits(level) {
  const rows = level.rows.map((r) => [...r]);
  // Shadow hiding line along the south wall.
  let shaded = 0;
  for (let x = 2; x < 38 && shaded < 6; x += 3) {
    if ('.,_:tc='.includes(rows[19][x])) { rows[19][x] = 'd'; shaded += 1; }
  }
  level.rows = rows.map((r) => r.join(''));
  // Extra seated watch in a corner, facing the wall.
  let spot = null;
  outer: for (const [x, y] of [[1, 1], [38, 1], [1, 20], [38, 20], [2, 2], [37, 2]]) {
    if ('.,_:tc=d'.includes(level.rows[y][x])) { spot = [x, y]; break outer; }
  }
  if (spot) {
    level.guards = [...(level.guards || []), {
      id: 'suite-watch', type: 'seated', name: 'Suite Watch',
      facing: spot[1] < 11 ? 'north' : 'south',
      route: [{ col: spot[0], row: spot[1], wait: 0 }],
    }];
  }
  // Relocate/add a camera watching the exit approach from a corner.
  level.cctv = [...(level.cctv || []), {
    id: 'cam-suite', col: 38, row: 1, sweep: 'east', sweepHalf: 25, period: 10, cone: 50, range: 5,
  }];
}

/** Wing variant of a base level. Main returns the level unchanged but tagged. */
export function applyWing(baseLevel, wingId = 'main') {
  if (wingId === 'main' || !WINGS.some((w) => w.id === wingId)) {
    const level = clone(baseLevel);
    level.wingId = 'main';
    return level;
  }
  const mode = wingId === 'east' ? 'mirrorH' : wingId === 'service' ? 'mirrorV' : 'rot';
  const level = transform(clone(baseLevel), mode);
  level.rows = transformRows(baseLevel.rows, mode);
  level.wingId = wingId;
  renameMoments(level, wingId);
  if (wingId === 'service') serviceEdits(level);
  if (wingId === 'suite') suiteEdits(level);
  delete level.elevator;
  return level;
}

/** Full mission level: wing first, then the nightly hour. */
export function wingMissionLevel(baseLevel, wingId = 'main', hourId = 'evening') {
  return applyShift(applyWing(baseLevel, wingId), hourId);
}
