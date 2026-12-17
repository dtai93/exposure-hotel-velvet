import { CONFIG } from '../config.js';
import { cellAt, inBounds } from '../world/tile-grid.js';

const RAYS = 64;

function cellBlocks(tiles, col, row) {
  if (!inBounds(col, row)) return true;
  return !!tiles[row][col].blocksSight;
}

/**
 * Grid DDA. Stops on the face of a wall or tall prop so the fan edge is straight,
 * not a stair-step of sample points. Glass is not blocksSight. A sneaking Ruby
 * is hidden when the ray crosses a low prop within 1.35 tiles of her.
 */
function march(tiles, x, y, dx, dy, range, ruby = null) {
  const maxDist = range;
  let col = Math.floor(x);
  let row = Math.floor(y);
  const stepX = dx < 0 ? -1 : 1;
  const stepY = dy < 0 ? -1 : 1;
  const tDeltaX = Math.abs(dx) < 1e-8 ? Infinity : Math.abs(1 / dx);
  const tDeltaY = Math.abs(dy) < 1e-8 ? Infinity : Math.abs(1 / dy);
  let tMaxX = Math.abs(dx) < 1e-8 ? Infinity : (dx > 0 ? (col + 1 - x) : (x - col)) * tDeltaX;
  let tMaxY = Math.abs(dy) < 1e-8 ? Infinity : (dy > 0 ? (row + 1 - y) : (y - row)) * tDeltaY;
  let t = 0;
  for (let i = 0; i < 48; i += 1) {
    if (tMaxX < tMaxY) {
      col += stepX;
      t = tMaxX;
      tMaxX += tDeltaX;
    } else {
      row += stepY;
      t = tMaxY;
      tMaxY += tDeltaY;
    }
    if (t >= maxDist) break;
    if (ruby?.stance === 'sneak') {
      const cell = cellAt(tiles, col, row);
      if (cell?.height === 'low' && maxDist - t < 1.35) {
        return { x: x + dx * t, y: y + dy * t, blocked: true };
      }
    }
    if (cellBlocks(tiles, col, row)) {
      const hit = Math.max(0, t - 0.012);
      return { x: x + dx * hit, y: y + dy * hit, blocked: true };
    }
  }
  return { x: x + dx * maxDist, y: y + dy * maxDist, blocked: false };
}

/** Occluded fan. Points are tile coordinates, origin is not included. */
export function castCone(tiles, x, y, facing, angle, range) {
  const points = [];
  const half = angle / 2;
  for (let i = 0; i <= RAYS; i += 1) {
    const a = facing - half + (angle * i) / RAYS;
    points.push(march(tiles, x, y, Math.cos(a), Math.sin(a), range));
  }
  return { points, angle, range, facing };
}

/**
 * Ruby is inside the cone when the wedge contains her and the ray arrives.
 * A low prop blocks only a sneaking Ruby standing against it.
 */
export function sightOnRuby(tiles, guard, ruby, angle, range) {
  const dx = ruby.x - guard.x;
  const dy = ruby.y - guard.y;
  const distance = Math.hypot(dx, dy);
  const miss = { hit: false, distance, inner: false };
  if (ruby.hidden || distance < 0.08 || distance > range) return miss;
  let diff = Math.atan2(dy, dx) - guard.facing;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > angle / 2 + 0.02) return miss;
  const hit = march(tiles, guard.x, guard.y, dx / distance, dy / distance, distance, ruby);
  if (hit.blocked) return miss;
  return { hit: true, distance, inner: distance <= range * 0.4 };
}

/** White camera wedge. Lens t is 0 at 28 mm and 1 at 200 mm. */
export function updateCameraCone(ruby, tiles, lensT) {
  if (!ruby.aiming || ruby.hidden) {
    ruby.aimCone = null;
    return;
  }
  const t = Math.max(0, Math.min(1, lensT || 0));
  const degrees = CONFIG.camera.coneDegWide
    + (CONFIG.camera.coneDegTight - CONFIG.camera.coneDegWide) * t;
  const range = CONFIG.camera.rangeTilesWide
    + (CONFIG.camera.rangeTilesTight - CONFIG.camera.rangeTilesWide) * t;
  ruby.aimCone = castCone(tiles, ruby.x, ruby.y, ruby.facing || 0, (degrees * Math.PI) / 180, range);
  ruby.aimCone.kind = 'camera';
  ruby.aimCone.lensT = t;
}
