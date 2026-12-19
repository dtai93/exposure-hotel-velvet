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
} catch (error) {
  console.error(error);
  process.exit(1);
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


// Anti-clone symmetry gate: wall/solid topology of every floor pair must
// stay below 65% overlap under identity, rotation and both flips.
{
  const solid = (level) => level.rows.map((r, y) => [...r].map((ch, x) => '#ogk'.includes(ch) && x > 0 && x < 39 && y > 0 && y < 21)); // shared outer shell excluded
  const transforms = [
    (m) => m,
    (m) => m.slice().reverse().map((r) => r.slice().reverse()),
    (m) => m.map((r) => r.slice().reverse()),
    (m) => m.slice().reverse(),
  ];
  let maxSim = 0;
  let worst = '';
  for (let i = 0; i < LEVELS.length; i += 1) {
    for (let j = i + 1; j < LEVELS.length; j += 1) {
      const a = solid(LEVELS[i]);
      const b = solid(LEVELS[j]);
      for (const t of transforms) {
        const tb = t(b);
        let both = 0; let either = 0;
        for (let y = 0; y < 22; y += 1) for (let x = 0; x < 40; x += 1) {
          if (a[y][x] && tb[y][x]) both += 1;
          if (a[y][x] || tb[y][x]) either += 1;
        }
        const sim = either ? both / either : 0;
        if (sim > maxSim) { maxSim = sim; worst = `floors ${LEVELS[i].id}/${LEVELS[j].id}`; }
      }
    }
  }
  console.log(`anti-clone max wall-topology similarity ${(maxSim * 100).toFixed(1)}% (${worst})`);
  check(maxSim <= 0.65, `anti-clone similarity ${(maxSim * 100).toFixed(1)}% > 65% (${worst})`);
}

function solidMask(level) {
  return level.rows.map((row, y) => [...row].map((ch, x) => '#ogk'.includes(ch) && x > 0 && x < 39 && y > 0 && y < 21));
}

function jaccard(a, b) {
  let both = 0;
  let either = 0;
  for (let y = 0; y < a.length; y += 1) {
    for (let x = 0; x < a[0].length; x += 1) {
      if (a[y][x] && b[y][x]) both += 1;
      if (a[y][x] || b[y][x]) either += 1;
    }
  }
  return either ? both / either : 0;
}

function interiorDiff(a, b) {
  let count = 0;
  for (let y = 1; y <= 20; y += 1) {
    for (let x = 1; x <= 38; x += 1) if (a.rows[y][x] !== b.rows[y][x]) count += 1;
  }
  return count;
}

const flipH = (mask) => mask.map((row) => row.slice().reverse());
const flipV = (mask) => mask.slice().reverse();
const rot180 = (mask) => mask.slice().reverse().map((row) => row.slice().reverse());

{
  const { applyWing, WINGS } = await import('../game/src/levels/wing-layouts.js');
  let wingMax = 0;
  let wingWorst = '';
  for (const base of LEVELS) {
    const built = {};
    for (const wing of WINGS) built[wing.id] = applyWing(base, wing.id);
    const mainMask = solidMask(built.main);
    for (const wing of WINGS) {
      if (wing.id === 'main') continue;
      const other = built[wing.id];
      const edits = interiorDiff(built.main, other);
      check(edits >= 8, `floor ${base.id} ${wing.id}: ${edits} interior edits vs main`);
      for (const sibling of WINGS) {
        if (sibling.id === 'main' || sibling.id === wing.id) continue;
        if (sibling.id < wing.id) continue;
        const pair = interiorDiff(other, built[sibling.id]);
        check(pair >= 8, `floor ${base.id} ${wing.id} vs ${sibling.id}: ${pair} interior edits`);
      }
      const mask = solidMask(other);
      for (const [name, transform] of [['H', flipH], ['V', flipV], ['180', rot180]]) {
        const sim = jaccard(mask, transform(mainMask));
        if (sim > wingMax) {
          wingMax = sim;
          wingWorst = `floor ${base.id} ${wing.id} ${name}`;
        }
        check(sim <= 0.85, `floor ${base.id} ${wing.id} ${name}-flip overlap ${(sim * 100).toFixed(1)}% > 85%`);
      }
      if (wing.id === 'service') {
        const flat = other.rows.join('');
        check(flat.includes('Y'), `floor ${base.id} service: missing keycard`);
        check(flat.includes('k'), `floor ${base.id} service: missing keydoor`);
      }
      if (wing.id === 'suite') {
        check((other.guards || []).length >= (built.main.guards || []).length + 1, `floor ${base.id} suite: no extra guard`);
        check((other.cctv || []).length >= (built.main.cctv || []).length + 1, `floor ${base.id} suite: no extra camera`);
      }
    }
  }
  console.log(`wing anti-clone max mirrored overlap ${(wingMax * 100).toFixed(1)}% (${wingWorst})`);
}

function gameplaySig(level) {
  return JSON.stringify({
    guards: (level.guards || []).map((guard) => ({
      id: guard.id,
      type: guard.type,
      walkScale: guard.walkScale ?? null,
      cone: guard.cone ?? null,
      range: guard.range ?? null,
      torch: guard.torch || null,
      facing: guard.facing || null,
      scan: guard.scan || null,
      lookEvery: guard.lookEvery ?? null,
      lookFor: guard.lookFor ?? null,
      reports: guard.reports !== false,
      route: guard.route || [],
    })),
    lights: (level.lights || []).map((light) => ({
      col: light.col, row: light.row, dim: !!light.dim, radius: light.radius ?? null,
    })),
    cctv: (level.cctv || []).map((cam) => ({
      id: cam.id, col: cam.col, row: cam.row, period: cam.period ?? null, phase: cam.phase ?? null,
      sweep: cam.sweep, range: cam.range ?? null, cone: cam.cone ?? null, sweepHalf: cam.sweepHalf ?? null,
    })),
    maskers: (level.maskers || []).map((masker) => ({
      id: masker.id, col: masker.col, row: masker.row, on: masker.on ?? null,
      off: masker.off ?? null, radius: masker.radius ?? null, constant: !!masker.constant,
    })),
    shadows: level.rows.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === 'd' ? [`${x},${y}`] : []))),
  });
}

function auditMission(level, tag) {
  check(level.rows.length === 22, `${tag}: rows ${level.rows.length}`);
  level.rows.forEach((row, y) => check(row.length === 40, `${tag}: row ${y} len ${row.length}`));
  const flat = level.rows.join('');
  check([...flat].filter((ch) => ch === 'S').length === 1, `${tag}: S count`);
  check([...flat].filter((ch) => ch === 'X').length === 1, `${tag}: X count`);
  for (const ch of new Set(flat)) {
    check(describeCell(ch, level).kind !== 'unknown', `${tag}: unknown tile ${ch}`);
  }
  const seen = reachable(level);
  const exitRow = level.rows.findIndex((row) => row.includes('X'));
  check(seen.has(`${level.rows[exitRow].indexOf('X')},${exitRow}`), `${tag}: exit unreachable`);
  level.rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === 'Y') check(seen.has(`${x},${y}`), `${tag}: keycard ${x},${y} unreachable`);
  }));
  for (const moment of level.moments || []) {
    let adj = false;
    for (let dy = -2; dy <= 2 && !adj; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) if (seen.has(`${moment.col + dx},${moment.row + dy}`)) adj = true;
    }
    check(adj, `${tag}: moment ${moment.id} unreachable`);
  }
  for (const guard of level.guards || []) {
    for (const point of guard.route || []) {
      const ch = level.rows[point.row]?.[point.col];
      check(ch && !'#gk'.includes(ch), `${tag}: guard ${guard.id} on ${ch} at ${point.col},${point.row}`);
      const added = /^(east-post|service-post|suite-watch|night-)/.test(String(guard.id || ''));
      if (added) check(ch !== 'o', `${tag}: guard ${guard.id} inside column`);
    }
  }
  for (const cam of level.cctv || []) {
    const ch = level.rows[cam.row]?.[cam.col];
    const added = /^(cam-wing|cam-opening|cam-gala|cam-storm|cam-lockdown)/.test(String(cam.id || ''));
    if (added) check(ch && !'#o'.includes(ch), `${tag}: camera ${cam.id} inside ${ch}`);
  }
  for (const target of level.targets || []) {
    for (const point of target.path || []) {
      const ch = level.rows[point.row]?.[point.col];
      check(ch && !'#g'.includes(ch), `${tag}: target on ${ch}`);
    }
  }
}

{
  const { applyMission, WINGS } = await import('../game/src/levels/wing-layouts.js');
  const { HOURS } = await import('../game/src/levels/shift-variants.js');
  const { NIGHTS } = await import('../game/src/levels/night-variants.js');
  let missions = 0;
  for (const base of LEVELS) {
    for (const wing of WINGS) {
      for (const hour of HOURS) {
        const nights = [];
        for (const night of NIGHTS) {
          const level = applyMission(base, { wingId: wing.id, hourId: hour.id, nightId: night.id });
          nights.push(level);
          auditMission(level, `mission ${base.id} ${wing.id} ${hour.id} ${night.id}`);
          missions += 1;
        }
        for (let a = 0; a < nights.length; a += 1) {
          for (let b = a + 1; b < nights.length; b += 1) {
            check(gameplaySig(nights[a]) !== gameplaySig(nights[b]),
              `floor ${base.id} ${wing.id} ${hour.id}: ${nights[a].nightId} matches ${nights[b].nightId}`);
          }
        }
      }
    }
  }
  const expected = LEVELS.length * WINGS.length * HOURS.length * NIGHTS.length;
  check(missions === expected, `mission count ${missions}`);
  console.log(`validated ${missions} missions`);
}

console.log(summaries.join('\n'));
if (failures.length) {
  console.error(`level-validate FAIL (${failures.length})\n${failures.slice(0, 40).join('\n')}`);
  process.exit(1);
}
console.log(`level-validate ok (${layouts.length} layouts)`);
