import { CONFIG } from '../config.js';
import { cellAt, inBounds } from '../world/tile-grid.js';

/** Furniture that dims cone light instead of cutting a hard notch. Detection is unchanged. */
const SOFT = new Set(['CAR', 'SOFA', 'LOUNGER', 'BED', 'DESK']);
const STEP = 0.75 * Math.PI / 180;
const FRAME = 0.16;
const LEAF = 18 / 32;

function cellOf(tiles, col, row) {
  if (!inBounds(col, row)) return null;
  return tiles[row][col];
}

function isOpenDoor(cell) {
  if (!cell) return false;
  if (cell.kind === 'door') return true;
  return cell.kind === 'keydoor' && !cell.blocksSight;
}

function isSoftCell(cell) {
  return !!(cell && cell.kind === 'prop' && SOFT.has(cell.short));
}

/** Walls, columns, closed doors, tall props. Cars stay hard for sight, soft for light. */
function isHardCell(cell, mode) {
  if (!cell) return true;
  if (cell.kind === 'wall' || cell.kind === 'column' || cell.kind === 'hiding') return true;
  if (cell.kind === 'keydoor' && cell.blocksSight) return true;
  if (cell.kind === 'prop' && cell.blocksSight) {
    if (mode === 'light' && isSoftCell(cell)) return false;
    return true;
  }
  return false;
}

function wallAt(tiles, col, row) {
  const cell = cellOf(tiles, col, row);
  return !cell || cell.kind === 'wall' || cell.kind === 'column';
}

/** Jambs and the swung-open leaf. The gap between them is the only opening. */
export function doorSolids(tiles, col, row) {
  const cell = cellOf(tiles, col, row);
  if (!isOpenDoor(cell)) return [];
  const boxes = [];
  if (wallAt(tiles, col, row - 1)) boxes.push({ x: col, y: row, w: 1, h: FRAME });
  if (wallAt(tiles, col, row + 1)) boxes.push({ x: col, y: row + 1 - FRAME, w: 1, h: FRAME });
  if (wallAt(tiles, col - 1, row)) boxes.push({ x: col, y: row, w: FRAME, h: 1 });
  if (wallAt(tiles, col + 1, row)) boxes.push({ x: col + 1 - FRAME, y: row, w: FRAME, h: 1 });
  const ns = wallAt(tiles, col - 1, row) || wallAt(tiles, col + 1, row);
  const ew = wallAt(tiles, col, row - 1) || wallAt(tiles, col, row + 1);
  if (ew && !ns) {
    if (wallAt(tiles, col, row - 1)) boxes.push({ x: col + 0.04, y: row + FRAME * 0.4, w: 0.92, h: LEAF });
    else boxes.push({ x: col + 0.04, y: row + 1 - FRAME * 0.4 - LEAF, w: 0.92, h: LEAF });
  } else if (wallAt(tiles, col - 1, row)) {
    boxes.push({ x: col + FRAME * 0.4, y: row + 0.04, w: LEAF, h: 0.92 });
  } else {
    boxes.push({ x: col + 1 - FRAME * 0.4 - LEAF, y: row + 0.04, w: LEAF, h: 0.92 });
  }
  return boxes;
}

function aabbEnter(ox, oy, dx, dy, box, tMin, tMax) {
  let t0 = tMin;
  let t1 = tMax;
  const slabs = [[dx, ox, box.x, box.x + box.w], [dy, oy, box.y, box.y + box.h]];
  for (const [d, o, min, max] of slabs) {
    if (Math.abs(d) < 1e-8) {
      if (o < min || o > max) return null;
      continue;
    }
    let a = (min - o) / d;
    let b = (max - o) / d;
    if (a > b) { const s = a; a = b; b = s; }
    if (a > t0) t0 = a;
    if (b < t1) t1 = b;
    if (t0 > t1) return null;
  }
  if (t0 < tMin || t0 > tMax) return null;
  return t0;
}

function firstBox(ox, oy, dx, dy, boxes, tMin, tMax) {
  const px = ox + dx * Math.max(0, tMin);
  const py = oy + dy * Math.max(0, tMin);
  let best = null;
  for (const box of boxes) {
    const inside = px >= box.x - 1e-4 && px <= box.x + box.w + 1e-4
      && py >= box.y - 1e-4 && py <= box.y + box.h + 1e-4;
    const hit = inside ? Math.max(0, tMin) : aabbEnter(ox, oy, dx, dy, box, tMin, tMax);
    if (hit == null) continue;
    if (best == null || hit < best) best = hit;
  }
  return best;
}

function tableBoxes(tiles) {
  if (tiles.levelId !== 3) return [];
  const spots = [[4, 14.9], [10, 14.9], [16, 14.9], [4, 18.85], [10, 18.85], [16, 18.85]];
  return spots.map(([col, row]) => ({ x: col - 0.5, y: row - 0.38, w: 1, h: 0.75 }));
}

function collectSoft(tiles, x, y, range) {
  const boxes = [];
  const limit = (range + 1.2) * (range + 1.2);
  for (let row = 0; row < tiles.length; row += 1) {
    for (let col = 0; col < tiles[row].length; col += 1) {
      if (!isSoftCell(tiles[row][col])) continue;
      const dx = col + 0.5 - x;
      const dy = row + 0.5 - y;
      if (dx * dx + dy * dy > limit) continue;
      boxes.push({ x: col + 0.1, y: row + 0.1, w: 0.8, h: 0.8 });
    }
  }
  return boxes.concat(tableBoxes(tiles));
}

function finish(x, y, dx, dy, t, blocked, soft) {
  const dist = Math.max(0, blocked ? t - 0.02 : t);
  const softDist = soft != null && soft < dist - 0.05 ? soft : null;
  return {
    x: x + dx * dist,
    y: y + dy * dist,
    blocked: !!blocked,
    dist,
    softDist,
  };
}

/**
 * Grid DDA that steps both axes on a corner so a ray cannot slip through a wall.
 * Open doors block on the leaf and the frame, and pass only through the gap.
 */
function march(tiles, x, y, dx, dy, range, ruby, mode, softBoxes) {
  const maxDist = range;
  let col = Math.floor(x);
  let row = Math.floor(y);
  const stepX = dx < 0 ? -1 : 1;
  const stepY = dy < 0 ? -1 : 1;
  const tDeltaX = Math.abs(dx) < 1e-8 ? Infinity : Math.abs(1 / dx);
  const tDeltaY = Math.abs(dy) < 1e-8 ? Infinity : Math.abs(1 / dy);
  let tMaxX = Math.abs(dx) < 1e-8 ? Infinity : (dx > 0 ? (col + 1 - x) : (x - col)) * tDeltaX;
  let tMaxY = Math.abs(dy) < 1e-8 ? Infinity : (dy > 0 ? (row + 1 - y) : (y - row)) * tDeltaY;
  let soft = null;
  const noteSoft = (t) => {
    if (mode === 'light' && t != null && (soft == null || t < soft)) soft = t;
  };
  if (mode === 'light' && softBoxes?.length) noteSoft(firstBox(x, y, dx, dy, softBoxes, 0.02, maxDist));
  const home = cellOf(tiles, col, row);
  if (isOpenDoor(home)) {
    const hit = firstBox(x, y, dx, dy, doorSolids(tiles, col, row), 0, Math.min(tMaxX, tMaxY, maxDist));
    if (hit != null && hit < maxDist) return finish(x, y, dx, dy, hit, true, soft);
  }

  for (let i = 0; i < 72; i += 1) {
    const corner = Math.abs(tMaxX - tMaxY) <= 1e-5;
    const tEnter = corner ? tMaxX : Math.min(tMaxX, tMaxY);
    if (tEnter >= maxDist) return finish(x, y, dx, dy, maxDist, false, soft);
    let nextCol = col;
    let nextRow = row;
    const touched = [];
    if (corner) {
      touched.push([col + stepX, row], [col, row + stepY], [col + stepX, row + stepY]);
      nextCol += stepX;
      nextRow += stepY;
      tMaxX += tDeltaX;
      tMaxY += tDeltaY;
    } else if (tMaxX < tMaxY) {
      nextCol += stepX;
      touched.push([nextCol, nextRow]);
      tMaxX += tDeltaX;
    } else {
      nextRow += stepY;
      touched.push([nextCol, nextRow]);
      tMaxY += tDeltaY;
    }
    const tExit = Math.min(Math.min(tMaxX, tMaxY), maxDist);
    for (const [c, r] of touched) {
      const cell = cellOf(tiles, c, r);
      if (isSoftCell(cell)) noteSoft(tEnter);
      if (isHardCell(cell, mode)) return finish(x, y, dx, dy, tEnter, true, soft);
      if (ruby?.stance === 'sneak' && cell?.height === 'low' && maxDist - tEnter < 1.35) {
        return finish(x, y, dx, dy, tEnter, true, soft);
      }
    }
    const door = cellOf(tiles, nextCol, nextRow);
    if (isOpenDoor(door)) {
      const hit = firstBox(x, y, dx, dy, doorSolids(tiles, nextCol, nextRow), tEnter - 1e-4, tExit + 1e-4);
      if (hit != null) return finish(x, y, dx, dy, hit, true, soft);
    }
    col = nextCol;
    row = nextRow;
  }
  return finish(x, y, dx, dy, maxDist, false, soft);
}

function wrapAngle(delta) {
  let diff = delta;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function addCorner(angles, facing, half, x, y, cx, cy, range) {
  const dx = cx - x;
  const dy = cy - y;
  if (dx * dx + dy * dy > (range + 0.25) * (range + 0.25)) return;
  const unwrapped = facing + wrapAngle(Math.atan2(dy, dx) - facing);
  if (Math.abs(unwrapped - facing) > half + 0.03) return;
  const eps = 0.00055;
  angles.push(unwrapped - eps, unwrapped + eps);
}

function collectAngles(tiles, x, y, facing, angle, range, softBoxes) {
  const half = angle / 2;
  const angles = [];
  const count = Math.max(2, Math.ceil(angle / STEP));
  for (let i = 0; i <= count; i += 1) angles.push(facing - half + (angle * i) / count);
  const c0 = Math.max(0, Math.floor(x - range - 1));
  const c1 = Math.min(CONFIG.cols - 1, Math.ceil(x + range + 1));
  const r0 = Math.max(0, Math.floor(y - range - 1));
  const r1 = Math.min(CONFIG.rows - 1, Math.ceil(y + range + 1));
  for (let row = r0; row <= r1; row += 1) {
    for (let col = c0; col <= c1; col += 1) {
      const cell = tiles[row][col];
      const interesting = isHardCell(cell, 'light') || isSoftCell(cell) || isOpenDoor(cell);
      if (!interesting) continue;
      addCorner(angles, facing, half, x, y, col, row, range);
      addCorner(angles, facing, half, x, y, col + 1, row, range);
      addCorner(angles, facing, half, x, y, col, row + 1, range);
      addCorner(angles, facing, half, x, y, col + 1, row + 1, range);
      if (!isOpenDoor(cell)) continue;
      for (const box of doorSolids(tiles, col, row)) {
        addCorner(angles, facing, half, x, y, box.x, box.y, range);
        addCorner(angles, facing, half, x, y, box.x + box.w, box.y, range);
        addCorner(angles, facing, half, x, y, box.x, box.y + box.h, range);
        addCorner(angles, facing, half, x, y, box.x + box.w, box.y + box.h, range);
      }
    }
  }
  for (const box of softBoxes) {
    addCorner(angles, facing, half, x, y, box.x, box.y, range);
    addCorner(angles, facing, half, x, y, box.x + box.w, box.y + box.h, range);
  }
  angles.sort((a, b) => a - b);
  return angles;
}

/** Close light cracks narrower than ~2 px. A real doorway is wider and stays open. */
function smoothSlivers(points) {
  const minWidth = 2 / CONFIG.tileSize;
  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];
    if (!prev.blocked || !next.blocked) continue;
    if (curr.dist < prev.dist + 0.35 || curr.dist < next.dist + 0.35) continue;
    const width = curr.dist * Math.abs(wrapAngle(next.angle - prev.angle));
    if (width > minWidth) continue;
    const neighbor = Math.max(prev.dist, next.dist);
    const ox = curr.x - Math.cos(curr.angle) * curr.dist;
    const oy = curr.y - Math.sin(curr.angle) * curr.dist;
    curr.dist = neighbor;
    curr.x = ox + Math.cos(curr.angle) * neighbor;
    curr.y = oy + Math.sin(curr.angle) * neighbor;
    curr.blocked = true;
    curr.softDist = null;
  }
}

/** Occluded fan in tile space. Light continues, dimmed, through cars and soft furniture. */
export function castCone(tiles, x, y, facing, angle, range) {
  const softBoxes = collectSoft(tiles, x, y, range);
  const angles = collectAngles(tiles, x, y, facing, angle, range, softBoxes);
  const points = [];
  const half = angle / 2;
  let previous = -99;
  for (const ray of angles) {
    if (Math.abs(wrapAngle(ray - facing)) > half + 1e-4) continue;
    if (ray - previous < 0.00035) continue;
    previous = ray;
    const hit = march(tiles, x, y, Math.cos(ray), Math.sin(ray), range, null, 'light', softBoxes);
    points.push({ ...hit, angle: ray });
  }
  smoothSlivers(points);
  return { points, angle, range, facing };
}

function deepInside(tiles, x, y) {
  const col = Math.floor(x);
  const row = Math.floor(y);
  const cell = cellOf(tiles, col, row);
  const fx = x - col;
  const fy = y - row;
  const inset = 0.06;
  if (isHardCell(cell, 'light') && fx > inset && fx < 1 - inset && fy > inset && fy < 1 - inset) return true;
  if (!isOpenDoor(cell)) return false;
  for (const box of doorSolids(tiles, col, row)) {
    if (x > box.x + inset && x < box.x + box.w - inset && y > box.y + inset && y < box.y + box.h - inset) {
      return true;
    }
  }
  return false;
}

/** True when a fan edge cuts through a wall, a door leaf or a closed door, not just a corner graze. */
export function segmentHitsBlocker(tiles, x0, y0, x1, y1) {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  if (dist < 0.08) return false;
  const steps = Math.max(2, Math.ceil(dist / 0.12));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    if (deepInside(tiles, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return true;
  }
  return false;
}

export function polygonLeaks(tiles, cone) {
  const points = cone?.points || [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    if (segmentHitsBlocker(tiles, a.x, a.y, b.x, b.y)) return true;
  }
  return false;
}

/**
 * Ruby is inside the cone when the wedge contains her and the ray arrives.
 * A low prop blocks only a sneaking Ruby standing against it.
 * Walls, frames and closed doors always block. Cars still block sight.
 */
export function sightOnRuby(tiles, guard, ruby, angle, range) {
  const dx = ruby.x - guard.x;
  const dy = ruby.y - guard.y;
  const distance = Math.hypot(dx, dy);
  const miss = { hit: false, distance, inner: false };
  if (ruby.hidden || distance < 0.08 || distance > range) return miss;
  const diff = wrapAngle(Math.atan2(dy, dx) - guard.facing);
  if (Math.abs(diff) > angle / 2 + 0.02) return miss;
  const hit = march(tiles, guard.x, guard.y, dx / distance, dy / distance, distance, ruby, 'sight', null);
  if (hit.blocked) return miss;
  return { hit: true, distance, inner: distance <= range * 0.4 };
}

/** White camera wedge. Lens t is 0 at 28 mm and 1 at 200 mm. */
export function updateCameraCone(ruby, tiles, lensT) {
  if (!ruby.aiming) {
    ruby.aimCone = null;
    return;
  }
  const t = Math.max(0, Math.min(1, lensT || 0));
  let degrees = CONFIG.camera.coneDegWide
    + (CONFIG.camera.coneDegTight - CONFIG.camera.coneDegWide) * t;
  if (ruby.hidden) degrees = Math.min(40, degrees);
  const range = CONFIG.camera.rangeTilesWide
    + (CONFIG.camera.rangeTilesTight - CONFIG.camera.rangeTilesWide) * t;
  ruby.aimCone = castCone(tiles, ruby.x, ruby.y, ruby.facing || 0, (degrees * Math.PI) / 180, range);
  ruby.aimCone.kind = 'camera';
  ruby.aimCone.lensT = t;
}
