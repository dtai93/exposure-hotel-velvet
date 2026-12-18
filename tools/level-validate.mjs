// Validate every floor layout: shape, start/exit, reachability, waypoints.
import { LEVELS } from '../game/src/levels/level-index.js';
import { describeCell } from '../game/src/world/tile-grid.js';

let layouts = [{ level: null, wing: 'main' }];
try {
  const wings = await import('../game/src/levels/wing-layouts.js');
  layouts = [];
  for (const base of LEVELS) {
    for (const wing of wings.WINGS) layouts.push({ level: wings.applyWing(base, wing.id), wing: wing.id });
  }
} catch {
  layouts = LEVELS.map((level) => ({ level, wing: 'main' }));
}

const failures = [];
function check(cond, msg) { if (!cond) failures.push(msg); }

function reachable(level) {
  const rows = level.rows;
  const hasKey = rows.some((r) => r.includes('Y'));
  const walk = (ch) => describeCell(ch, level).blocksMove === false || (ch === 'k' && hasKey);
  let start = null;
  rows.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) start = [x, y]; });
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
  return seen;
}

const summaries = [];
for (const { level, wing } of layouts) {
  const tag = `floor ${level.id} ${wing}`;
  check(level.rows.length === 22, `${tag}: rows ${level.rows.length}`);
  level.rows.forEach((r, y) => check(r.length === 40, `${tag}: row ${y} len ${r.length}`));
  const flat = level.rows.join('');
  check([...flat].filter((c) => c === 'S').length === 1, `${tag}: S count`);
  check([...flat].filter((c) => c === 'X').length === 1, `${tag}: X count`);
  for (const ch of new Set(flat)) {
    check(describeCell(ch, level).kind !== 'unknown', `${tag}: unknown tile ${ch}`);
  }
  const seen = reachable(level);
  const exitRow = level.rows.findIndex((r) => r.includes('X'));
  check(seen.has(`${level.rows[exitRow].indexOf('X')},${exitRow}`), `${tag}: exit unreachable`);
  for (const m of level.moments || []) {
    let adj = false;
    for (let dy = -2; dy <= 2 && !adj; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) if (seen.has(`${m.col + dx},${m.row + dy}`)) adj = true;
    }
    check(adj, `${tag}: moment ${m.id} unreachable`);
  }
  for (const g of level.guards || []) {
    for (const p of g.route || []) {
      const ch = level.rows[p.row]?.[p.col];
      check(ch && !'#gk'.includes(ch), `${tag}: guard waypoint ${p.col},${p.row} on ${ch}`);
    }
  }
  for (const t of level.targets || []) {
    for (const p of t.path || []) {
      const ch = level.rows[p.row]?.[p.col];
      check(ch && !'#g'.includes(ch), `${tag}: target waypoint ${p.col},${p.row} on ${ch}`);
    }
  }
  summaries.push(`${tag} ok`);
}

if (layouts.length > LEVELS.length) {
  for (const base of LEVELS) {
    const { applyWing, WINGS } = await import('../game/src/levels/wing-layouts.js');
    const main = applyWing(base, 'main');
    for (const wing of WINGS.slice(1)) {
      const other = applyWing(base, wing.id);
      const diffs = [];
      if (other.rows.join('') !== main.rows.join('')) diffs.push('walls/doors');
      if (JSON.stringify(other.guards) !== JSON.stringify(main.guards)) diffs.push('guards');
      if (JSON.stringify(other.cctv) !== JSON.stringify(main.cctv)) diffs.push('cctv');
      if (JSON.stringify(other.moments) !== JSON.stringify(main.moments)) diffs.push('evidence');
      const exitOf = (l) => { const y = l.rows.findIndex((r) => r.includes('X')); return `${l.rows[y].indexOf('X')},${y}`; };
      if (exitOf(other) !== exitOf(main)) diffs.push('exit');
      check(diffs.length >= 2, `floor ${base.id} ${wing.id}: only differs in ${diffs.join(',')}`);
      summaries.push(`floor ${base.id} ${wing.id} differs: ${diffs.join(' + ')}`);
    }
  }
}

console.log(summaries.join('\n'));
if (failures.length) {
  console.error(`level-validate FAIL\n${failures.join('\n')}`);
  process.exit(1);
}
console.log(`level-validate ok (${layouts.length} layouts)`);
