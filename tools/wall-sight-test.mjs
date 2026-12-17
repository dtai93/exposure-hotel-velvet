// Guards must not see or draw a cone through walls, frames, or closed doors.
//   node tools/wall-sight-test.mjs
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'game', 'src');
const { getLevel } = await import(pathToFileURL(join(root, 'levels/level-index.js')));
const { loadLevel } = await import(pathToFileURL(join(root, 'world/level-loader.js')));
const { castCone, polygonLeaks, sightOnRuby } = await import(pathToFileURL(join(root, 'ai/vision-cone.js')));

const FACINGS = [
  { name: 'west', dx: -1, dy: 0, angle: Math.PI },
  { name: 'east', dx: 1, dy: 0, angle: 0 },
  { name: 'north', dx: 0, dy: -1, angle: -Math.PI / 2 },
  { name: 'south', dx: 0, dy: 1, angle: Math.PI / 2 },
];

function cell(tiles, col, row) {
  if (row < 0 || col < 0 || row >= tiles.length || col >= tiles[0].length) return null;
  return tiles[row][col];
}

function solid(tiles, col, row) {
  const here = cell(tiles, col, row);
  if (!here) return false;
  if (here.kind === 'wall' || here.kind === 'column') return true;
  return here.kind === 'keydoor' && here.blocksSight;
}

function open(tiles, col, row) {
  const here = cell(tiles, col, row);
  return !!(here && !here.blocksMove && !here.blocksSight && here.kind !== 'water');
}

/** One-tile-thick solids with floor on both sides. The cone is stood close so it cannot wrap the end. */
function sites(tiles) {
  const found = [];
  for (let row = 1; row < tiles.length - 1; row += 1) {
    for (let col = 1; col < tiles[0].length - 1; col += 1) {
      if (!solid(tiles, col, row)) continue;
      if (open(tiles, col - 1, row) && open(tiles, col + 1, row)) {
        found.push({ col, row, axis: 'h' });
      } else if (open(tiles, col, row - 1) && open(tiles, col, row + 1)) {
        found.push({ col, row, axis: 'v' });
      }
    }
  }
  const picked = [];
  const seen = new Set();
  for (const site of found) {
    const key = site.axis + (site.axis === 'h' ? site.row : site.col);
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(site);
    if (picked.length >= 8) break;
  }
  if (picked.length) return picked;
  const edge = [];
  for (let col = 2; col < tiles[0].length - 2; col += 6) {
    if (solid(tiles, col, 0) && open(tiles, col, 1)) edge.push({ col, row: 0, axis: 'v' });
    const last = tiles.length - 1;
    if (solid(tiles, col, last) && open(tiles, col, last - 1)) edge.push({ col, row: last, axis: 'v' });
  }
  return edge.slice(0, 4);
}

function beyond(point, site) {
  if (site.axis === 'h') {
    const guardOnEast = site.guardX > site.col;
    return guardOnEast ? point.x < site.col - 0.02 : point.x > site.col + 1.02;
  }
  const guardOnSouth = site.guardY > site.row;
  return guardOnSouth ? point.y < site.row - 0.02 : point.y > site.row + 1.02;
}

function checkSite(tiles, site) {
  const horizontal = site.axis === 'h';
  const face = horizontal
    ? FACINGS.filter((item) => item.dy === 0)
    : FACINGS.filter((item) => item.dx === 0);
  for (const facing of face) {
    const gx = site.col + 0.5 - facing.dx * 1.05;
    const gy = site.row + 0.5 - facing.dy * 1.05;
    const rx = site.col + 0.5 + facing.dx * 1.05;
    const ry = site.row + 0.5 + facing.dy * 1.05;
    const rubyCol = Math.floor(rx);
    const rubyRow = Math.floor(ry);
    const rubyOutside = rubyRow < 0 || rubyCol < 0 || rubyRow >= tiles.length || rubyCol >= tiles[0].length;
    if (!open(tiles, Math.floor(gx), Math.floor(gy))) continue;
    if (!rubyOutside && !open(tiles, rubyCol, rubyRow)) continue;
    const angle = (70 * Math.PI) / 180;
    const range = 6;
    const guard = { x: gx, y: gy, facing: facing.angle };
    const ruby = { x: rx, y: ry, hidden: false, stance: 'walk' };
    const seen = sightOnRuby(tiles, guard, ruby, angle, range);
    const cone = castCone(tiles, gx, gy, facing.angle, angle, range);
    const leakedPoint = cone.points.some((point) => beyond(point, { ...site, guardX: gx, guardY: gy }));
    const edge = polygonLeaks(tiles, cone);
    if (seen.hit || leakedPoint || edge) {
      return `L${tiles.levelId} ${facing.name} wall ${site.col},${site.row} seen=${seen.hit} vertex=${leakedPoint} edge=${edge}`;
    }
    return null;
  }
  return null;
}

function checkLobbyDoor(tiles) {
  const angle = (60 * Math.PI) / 180;
  const guard = { x: 35.15, y: 4.45, facing: Math.PI };
  const cone = castCone(tiles, guard.x, guard.y, guard.facing, angle, 9);
  if (polygonLeaks(tiles, cone)) return 'lobby bar cone edge crosses a wall';
  const behind = [
    { x: 26.6, y: 4.45 },
    { x: 26.6, y: 2.4 },
    { x: 26.6, y: 1.5 },
  ];
  for (const ruby of behind) {
    const seen = sightOnRuby(tiles, guard, { ...ruby, hidden: false, stance: 'walk' }, angle, 9);
    if (seen.hit) return `lobby saw Ruby through the wall at ${ruby.x},${ruby.y}`;
  }
  const past = cone.points.filter((point) => point.x < 27.98);
  for (const point of past) {
    const dy = point.y - guard.y;
    const dx = point.x - guard.x;
    const t = (28 - guard.x) / dx;
    const yAtWall = guard.y + dy * t;
    const throughDoor = yAtWall > 3.62 && yAtWall < 3.86;
    if (!throughDoor) return `lobby cone vertex crosses the wall at y ${yAtWall.toFixed(2)}`;
  }
  return null;
}

let failed = 0;
for (let id = 1; id <= 6; id += 1) {
  const tiles = loadLevel(getLevel(id)).tiles;
  const list = sites(tiles);
  if (!list.length) {
    console.error(`level ${id}: no wall sites`);
    failed += 1;
    continue;
  }
  let checked = 0;
  for (const site of list) {
    const problem = checkSite(tiles, site);
    if (problem) {
      console.error(problem);
      failed += 1;
    } else checked += 1;
  }
  console.log(`level ${id}: ${checked} wall sites, detection 0, cone stays on the near side`);
}

const lobby = loadLevel(getLevel(2)).tiles;
const doorProblem = checkLobbyDoor(lobby);
if (doorProblem) {
  console.error(doorProblem);
  failed += 1;
} else {
  console.log('lobby bar: cone does not cross the west wall; doorway only');
}

if (failed) {
  console.error(`wall sight FAILED ${failed}`);
  process.exit(1);
}
console.log('wall sight ok');
