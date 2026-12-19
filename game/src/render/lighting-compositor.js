import { CONFIG } from '../config.js';
import { difficultyNow } from '../core/difficulty.js';
import { blackoutDarknessAt } from '../systems/lamp-blackout.js';
import { spriteSliced } from './frame-cull.js';

const TILE = CONFIG.tileSize;
const COLS = CONFIG.cols;
const ROWS = CONFIG.rows;
const MAP_W = COLS * TILE;
const MAP_H = ROWS * TILE;
const HALF_W = MAP_W / 2;
const HALF_H = MAP_H / 2;

/** Pale morning air. A light sky wash, never a night sheet.
 *  Alpha stays inside 0.07–0.12 so champagne marble and carpet stay bright.
 *  Lamp pools ease it back; architectural shade is a separate pass. */
const NIGHT = {
  1: { hex: '#d4e4f4', alpha: 0.1 },
  2: { hex: '#d6e6f6', alpha: 0.09 },
  3: { hex: '#d6e6f6', alpha: 0.09 },
  4: { hex: '#e4eef8', alpha: 0.07 },
  5: { hex: '#d4e4f4', alpha: 0.1 },
  6: { hex: '#d8e6f4', alpha: 0.09 },
  7: { hex: '#d4e2f2', alpha: 0.1 },
  8: { hex: '#d6eae8', alpha: 0.08 },
  9: { hex: '#d4eaf0', alpha: 0.08 },
  10: { hex: '#d6e6f6', alpha: 0.09 },
  11: { hex: '#e2eef8', alpha: 0.07 },
  12: { hex: '#d6e4f4', alpha: 0.09 },
  13: { hex: '#f0e4d4', alpha: 0.08 },
  14: { hex: '#e8dce8', alpha: 0.09 },
  15: { hex: '#d6e2f2', alpha: 0.09 },
  16: { hex: '#d8e6f8', alpha: 0.08 },
};

const WARM_LIGHT = new Set([
  'chandelier', 'lamp', 'pendant', 'sconce', 'bulb', 'downlight', 'candle', 'banker', 'fluorescent',
]);

const POWER = {
  fluorescent: 0.7, chandelier: 0.86, pendant: 0.58, lamp: 0.6, downlight: 0.64,
  underwater: 0.66, aquarium: 0.58, neon: 0.55, bulb: 0.55, sconce: 0.6,
  exit: 0.34, headlight: 0.62, street: 0.4, city: 0.42, fridge: 0.42,
  candle: 0.4, emergency: 0.36, banker: 0.58, spot: 0.5, moon: 0.32,
};

const DIR = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2 };

let active = null;
let burst = null;

/** A short camera-flash lamp. x and y are map pixels, under the HUD. */
export function setFlashLamp(lamp) {
  burst = lamp && lamp.power > 0 ? lamp : null;
}

export function hasLightmap() {
  return !!active?.grid;
}

/** Flat grid for tests and headless probes. Does not bake fixtures. */
export function installFlatLightmap(level = 0.85) {
  const grid = [];
  const value = Math.max(0, Math.min(1, level));
  for (let row = 0; row < ROWS; row += 1) grid.push(new Array(COLS).fill(value));
  active = { grid, id: 'flat' };
  return grid;
}

function scaleLampTime(time) {
  const cycle = difficultyNow().lampCycle || 1;
  if (cycle === 1) return time || 0;
  return (time || 0) * cycle;
}

/** Light 0..1 at a map pixel. y starts at the top row of the level, under the HUD. */
export function getLightLevelAt(x, y) {
  const grid = active?.grid;
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);
  let level = 0;
  if (grid && col >= 0 && row >= 0 && col < COLS && row < ROWS) level = grid[row][col];
  if (burst && burst.power > 0.04) {
    const dx = x - burst.x;
    const dy = y - burst.y;
    const reach = 8 * TILE;
    const dist = Math.hypot(dx, dy);
    if (dist < reach) {
      const fall = 1 - dist / reach;
      level = Math.min(1, level + burst.power * fall * fall * 1.15);
    }
  }
  const depth = difficultyNow().shadowDepth || 1;
  if (depth !== 1 && level <= CONFIG.light.deepShadowCap + 0.02) level /= depth;
  const dark = blackoutDarknessAt(x, y);
  if (dark > 0) {
    const cap = CONFIG.light.deepShadowCap * 0.85;
    level = level * (1 - dark) + Math.min(level, cap) * dark;
  }
  return level;
}

function parseHex(hex) {
  const value = String(hex || '#fff').replace('#', '');
  return {
    r: parseInt(value.slice(0, 2), 16) || 0,
    g: parseInt(value.slice(2, 4), 16) || 0,
    b: parseInt(value.slice(4, 6), 16) || 0,
  };
}

function rgba(color, alpha) {
  return `rgba(${color.r},${color.g},${color.b},${alpha})`;
}

function blocks(tiles, col, row) {
  if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return true;
  return !!tiles[row][col].blocksSight;
}

function collectSegments(tiles) {
  const segments = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      if (!tiles[row][col].blocksSight) continue;
      const x = col * TILE;
      const y = row * TILE;
      if (!blocks(tiles, col, row - 1)) segments.push({ x1: x, y1: y, x2: x + TILE, y2: y });
      if (!blocks(tiles, col, row + 1)) segments.push({ x1: x, y1: y + TILE, x2: x + TILE, y2: y + TILE });
      if (!blocks(tiles, col - 1, row)) segments.push({ x1: x, y1: y, x2: x, y2: y + TILE });
      if (!blocks(tiles, col + 1, row)) segments.push({ x1: x + TILE, y1: y, x2: x + TILE, y2: y + TILE });
    }
  }
  return segments;
}

function segmentsNear(x, y, radius, segments) {
  const near = [];
  const limit = (radius + 4) * (radius + 4);
  for (const segment of segments) {
    const minX = Math.min(segment.x1, segment.x2);
    const maxX = Math.max(segment.x1, segment.x2);
    const minY = Math.min(segment.y1, segment.y2);
    const maxY = Math.max(segment.y1, segment.y2);
    const cx = Math.max(minX, Math.min(x, maxX));
    const cy = Math.max(minY, Math.min(y, maxY));
    const dx = x - cx;
    const dy = y - cy;
    if (dx * dx + dy * dy <= limit) near.push(segment);
  }
  return near;
}

function rayDistance(ox, oy, dx, dy, maxDist, segments) {
  let best = maxDist;
  for (const segment of segments) {
    const sx = segment.x2 - segment.x1;
    const sy = segment.y2 - segment.y1;
    const den = dx * sy - dy * sx;
    if (Math.abs(den) < 1e-8) continue;
    const t = ((segment.x1 - ox) * sy - (segment.y1 - oy) * sx) / den;
    const u = ((segment.x1 - ox) * dy - (segment.y1 - oy) * dx) / den;
    if (t > 0.75 && t < best && u >= 0 && u <= 1) best = t;
  }
  return best;
}

function coneSpan(raw, index, time) {
  const scaled = scaleLampTime(time);
  const radius = Math.max(14, raw.radius * TILE);
  if (raw.type === 'spot') {
    const sweep = Math.sin(scaled * 0.55 + index * 1.7) * 0.55;
    const aim = -Math.PI / 2 + (index % 2 === 0 ? -0.35 : 0.42) + sweep;
    return { a0: aim - 0.36, a1: aim + 0.36, reach: radius };
  }
  if (raw.type === 'moon' && DIR[raw.cone] != null) {
    const aim = DIR[raw.cone];
    return { a0: aim - 1.05, a1: aim + 1.05, reach: radius };
  }
  if (raw.cone && DIR[raw.cone] != null) {
    const aim = DIR[raw.cone];
    return { a0: aim - 0.48, a1: aim + 0.48, reach: radius };
  }
  const reach = raw.type === 'fluorescent' ? radius * 1.08 : radius;
  return { a0: -Math.PI, a1: Math.PI, reach };
}

function visibilityPolygon(ox, oy, radius, segments, a0, a1) {
  const full = a1 - a0 > 6;
  const angles = [];
  const steps = full ? 80 : 48;
  for (let i = 0; i <= steps; i += 1) angles.push(a0 + ((a1 - a0) * i) / steps);
  const limit = (radius + TILE) * (radius + TILE);
  for (const segment of segments) {
    for (const [ex, ey] of [[segment.x1, segment.y1], [segment.x2, segment.y2]]) {
      const dx = ex - ox;
      const dy = ey - oy;
      if (dx * dx + dy * dy > limit) continue;
      const angle = Math.atan2(dy, dx);
      if (!full && (angle < a0 - 0.02 || angle > a1 + 0.02)) continue;
      angles.push(angle - 0.001, angle, angle + 0.001);
    }
  }
  angles.sort((left, right) => left - right);
  const points = [];
  let previous = -99;
  for (const angle of angles) {
    if (angle - previous < 0.00035) continue;
    previous = angle;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const dist = rayDistance(ox, oy, dx, dy, radius, segments);
    points.push({ x: ox + dx * dist, y: oy + dy * dist });
  }
  if (!full) points.unshift({ x: ox, y: oy });
  return points;
}

function resolveOrigin(raw, tiles) {
  const here = tiles[raw.row]?.[raw.col];
  if (here && !here.blocksSight) {
    return { x: (raw.col + 0.5) * TILE, y: (raw.row + 0.5) * TILE };
  }
  const steps = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [dc, dr] of steps) {
    const next = tiles[raw.row + dr]?.[raw.col + dc];
    if (!next || next.blocksSight) continue;
    return { x: (raw.col + dc + 0.5) * TILE, y: (raw.row + dr + 0.5) * TILE };
  }
  return { x: (raw.col + 0.5) * TILE, y: (raw.row + 0.5) * TILE };
}

function isDynamic(raw) {
  return !!(raw.flicker || raw.broken || raw.type === 'spot' || raw.type === 'neon' || raw.type === 'flash');
}

function nominalGain(raw) {
  let gain = raw.dim ? 0.4 : 1;
  if (raw.broken) gain *= 0.32;
  if (raw.type === 'street' || raw.type === 'city') gain *= 0.72;
  return gain;
}

function flickerWave(time, seed) {
  if (time < 0.04) return 0.46;
  const phase = time * 8 + seed;
  if (Math.sin(phase * 0.31) < 0.35) return 0.72 + 0.28 * Math.sin(phase);
  return Math.sin(phase * 6.5) > -0.15 ? 1 : 0.1;
}

function visualGain(raw, time) {
  if (raw.suppressed) return 0.04;
  const scaled = scaleLampTime(time);
  let gain = nominalGain(raw);
  if (raw.broken) gain = (raw.dim ? 0.4 : 1) * (scaled < 0.04 ? 0.42 : flickerWave(scaled, raw.col * 13 + raw.row));
  else if (raw.flicker) gain *= flickerWave(scaled, raw.col * 9 + raw.row);
  if (raw.type === 'underwater' || raw.type === 'aquarium') gain *= 0.84 + 0.16 * Math.sin(scaled * 1.6 + raw.col);
  if (raw.type === 'candle') gain *= 0.8 + 0.2 * Math.sin(scaled * 7.5 + raw.row);
  if (raw.type === 'neon' && raw.label) {
    gain *= scaled < 0.04 || Math.sin(scaled * 0.7) < 0.93 ? 1 : (Math.sin(scaled * 42) > 0 ? 1 : 0.12);
  }
  return gain;
}

function pointInPoly(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const yi = points[i].y;
    const yj = points[j].y;
    if ((yi > y) === (yj > y)) continue;
    const xi = points[i].x;
    const xj = points[j].x;
    const cross = ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (x < cross) inside = !inside;
  }
  return inside;
}

function prepareLight(raw, index, segments, tiles) {
  const origin = resolveOrigin(raw, tiles);
  const span = coneSpan(raw, index, 0);
  const near = segmentsNear(origin.x, origin.y, span.reach, segments);
  const polygon = visibilityPolygon(origin.x, origin.y, span.reach, near, span.a0, span.a1);
  return {
    raw,
    index,
    origin,
    radius: Math.max(14, raw.radius * TILE),
    near,
    polygon,
    dynamic: isDynamic(raw),
    color: parseHex(raw.color),
    power: raw.intensity != null ? raw.intensity : (POWER[raw.type] ?? 0.45) * nominalGain(raw),
  };
}

function buildGrid(world, lights) {
  const ambient = world.ambient?.level ?? 0.2;
  const cap = CONFIG.light.deepShadowCap;
  const grid = [];
  for (let row = 0; row < ROWS; row += 1) {
    const line = new Array(COLS);
    for (let col = 0; col < COLS; col += 1) {
      const x = (col + 0.5) * TILE;
      const y = (row + 0.5) * TILE;
      let level = ambient;
      for (const light of lights) {
        const dx = x - light.origin.x;
        const dy = y - light.origin.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= light.radius || !pointInPoly(light.polygon, x, y)) continue;
        const falloff = 1 - dist / light.radius;
        level += light.power * falloff * falloff;
      }
      level = 1 - Math.exp(-level * 1.15); // soft tone-map: fluorescent pools keep tile detail
      if (world.tiles[row][col].kind === 'shadow') level = Math.min(level, cap);
      line[col] = level;
    }
    grid.push(line);
  }
  return grid;
}

function shadowCells(tiles) {
  const cells = [];
  for (const row of tiles) {
    for (const cell of row) if (cell.kind === 'shadow') cells.push(cell);
  }
  return cells;
}

/** Dim lobby tiles that should read as safe shade, not as more dark wood. */
function lobbyShade(tiles, grid) {
  const cells = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const cell = tiles[row][col];
      if (!cell || cell.kind === 'wall' || cell.kind === 'glass' || cell.kind === 'column' || cell.kind === 'water') continue;
      const wood = cell.floor === '_' || cell.char === '_';
      if (!wood || cell.kind === 'shadow') continue;
      const level = grid[row][col];
      if (level >= 0.42) continue;
      const strength = Math.max(0, Math.min(1, (0.42 - level) / 0.28));
      cells.push({ col, row, strength });
    }
  }
  return cells;
}

/** Cool morning shade on dim wood. Marble is not shaded here. Alpha stays 0.18–0.26. */
function paintLobbyShade(ctx, cells, top) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  for (const cell of cells) {
    const alpha = 0.18 + 0.08 * cell.strength;
    ctx.fillStyle = `rgba(108, 142, 174, ${alpha.toFixed(3)})`;
    ctx.fillRect(cell.col * TILE, top + cell.row * TILE, TILE, TILE);
  }
  ctx.restore();
}

const CAST_SHORT = new Set(['SOFA', 'BED', 'DESK', 'CABANA']);

function addBox(segments, x, y, w, h) {
  if (w < 8 || h < 8) return;
  segments.push({ x1: x, y1: y, x2: x + w, y2: y });
  segments.push({ x1: x, y1: y + h, x2: x + w, y2: y + h });
  segments.push({ x1: x, y1: y, x2: x, y2: y + h });
  segments.push({ x1: x + w, y1: y, x2: x + w, y2: y + h });
}

/** Low furniture still blocks a lamp. Tall props already stop rays as tiles. */
function extraSegments(world) {
  const segments = [];
  for (const prop of world.props ?? []) {
    if (prop.height === 'tall' || !CAST_SHORT.has(prop.short)) continue;
    const pad = 5;
    addBox(
      segments,
      prop.col * TILE + pad,
      prop.row * TILE + pad,
      prop.w * TILE - pad * 2,
      prop.h * TILE - pad * 2,
    );
  }
  if (world.id === 3) {
    const tables = [[4, 14.9], [10, 14.9], [16, 14.9], [4, 18.85], [10, 18.85], [16, 18.85]];
    for (const [col, row] of tables) {
      addBox(segments, col * TILE - 16, row * TILE - 12, 32, 24);
    }
  }
  return segments;
}

function floorish(cell) {
  if (!cell || cell.blocksSight) return false;
  return cell.kind !== 'wall' && cell.kind !== 'glass' && cell.kind !== 'column';
}

/** Cool cones from glass into the room. Stride keeps the wash from flooding. */
function windowLights(tiles) {
  const found = [];
  const dirs = [
    { name: 'north', dc: 0, dr: -1 },
    { name: 'south', dc: 0, dr: 1 },
    { name: 'west', dc: -1, dr: 0 },
    { name: 'east', dc: 1, dr: 0 },
  ];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      if (tiles[row][col].kind !== 'glass') continue;
      const open = [];
      for (const dir of dirs) {
        if (floorish(tiles[row + dir.dr]?.[col + dir.dc])) open.push(dir);
      }
      if (!open.length) continue;
      const along = open[0].dc === 0 ? col : row;
      if (along % 4 !== 1) continue;
      for (const dir of open) {
        found.push({
          col,
          row,
          color: '#ffd7a6',
          radius: 3.15,
          type: 'moon',
          cone: dir.name,
          flicker: false,
        });
      }
    }
  }
  return found;
}

function etchMullions(ctx, lights) {
  ctx.save();
  ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  for (const light of lights) {
    if (light.raw.type !== 'moon' || !light.polygon || light.polygon.length < 3) continue;
    tracePoly(ctx, light.polygon);
    ctx.save();
    ctx.clip();
    const aim = DIR[light.raw.cone] ?? 0;
    const px = Math.cos(aim);
    const py = Math.sin(aim);
    const nx = -py;
    const ny = px;
    const { x, y } = light.origin;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    for (let i = -5; i <= 5; i += 1) {
      const ox = x + nx * i * 22;
      const oy = y + ny * i * 22;
      const reach = light.radius;
      ctx.beginPath();
      ctx.moveTo(ox - px * 4 - nx * 1.7, oy - py * 4 - ny * 1.7);
      ctx.lineTo(ox + px * reach - nx * 1.7, oy + py * reach - ny * 1.7);
      ctx.lineTo(ox + px * reach + nx * 1.7, oy + py * reach + ny * 1.7);
      ctx.lineTo(ox - px * 4 + nx * 1.7, oy - py * 4 + ny * 1.7);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function sheenKind(tiles, x, y) {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);
  let marble = false;
  let wood = false;
  let wet = false;
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      const cell = tiles[row + dr]?.[col + dc];
      if (!cell) continue;
      if (cell.floor === ':' || cell.char === ':') marble = true;
      if (cell.floor === '_' || cell.char === '_') wood = true;
      if (cell.kind === 'water') wet = true;
    }
  }
  if (wet) return 'wet';
  if (marble) return 'marble';
  if (wood) return 'wood';
  return '';
}

function paintWetEdges(ctx, tiles) {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const cell = tiles[row][col];
      if (!cell || cell.kind === 'wall' || cell.kind === 'water') continue;
      let side = '';
      if (tiles[row - 1]?.[col]?.kind === 'water') side = 'n';
      else if (tiles[row + 1]?.[col]?.kind === 'water') side = 's';
      else if (tiles[row]?.[col - 1]?.kind === 'water') side = 'w';
      else if (tiles[row]?.[col + 1]?.kind === 'water') side = 'e';
      if (!side) continue;
      ctx.save();
      ctx.translate((col + 0.5) * TILE, (row + 0.5) * TILE);
      if (side === 'w' || side === 'e') ctx.rotate(Math.PI / 2);
      const fade = ctx.createLinearGradient(0, -18, 0, 18);
      fade.addColorStop(0, 'rgba(214,244,255,0)');
      fade.addColorStop(0.5, 'rgba(226,248,255,0.34)');
      fade.addColorStop(1, 'rgba(214,244,255,0)');
      ctx.fillStyle = fade;
      ctx.fillRect(-15, -5, 30, 10);
      ctx.restore();
    }
  }
}

/** Elongated gloss under lamps on marble, wood and wet stone. Baked once. */
function bakeSheen(world, lights) {
  const layer = makeCanvas(HALF_W, HALF_H);
  const ctx = layer.ctx;
  ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  paintWetEdges(ctx, world.tiles);
  for (const light of lights) {
    if (light.dynamic || light.raw.type === 'moon' || light.raw.type === 'exit') continue;
    const kind = sheenKind(world.tiles, light.origin.x, light.origin.y);
    if (!kind && light.raw.type !== 'underwater') continue;
    const wet = kind === 'wet' || light.raw.type === 'underwater' || light.raw.type === 'aquarium';
    const polished = kind === 'marble' || kind === 'wood';
    if (!wet && !polished) continue;
    ctx.save();
    ctx.translate(light.origin.x, light.origin.y + (polished ? 10 : 4));
    ctx.rotate(0.35 + (light.index % 4) * 0.18);
    const len = Math.min(68, light.radius * (polished ? 0.34 : 0.22));
    const tone = wet ? { r: 214, g: 246, b: 255 } : { r: 255, g: 196, b: 120 };
    const fade = ctx.createRadialGradient(0, 0, 1, 0, 0, len);
    fade.addColorStop(0, rgba(tone, polished ? 0.34 : 0.26));
    fade.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = fade;
    ctx.scale(polished ? 2.15 : 1.5, 0.32);
    ctx.beginPath();
    ctx.arc(0, 0, len, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return layer.canvas;
}

function tracePoly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
}

function livePolygon(light, time) {
  if (light.raw.type !== 'spot') return light.polygon;
  const span = coneSpan(light.raw, light.index, time);
  return visibilityPolygon(light.origin.x, light.origin.y, span.reach, light.near, span.a0, span.a1);
}

function fillLight(ctx, light, gain, time, mode) {
  gain *= light.visualMul == null ? 1 : light.visualMul;
  const warmOn = WARM_LIGHT.has(light.raw.type) && !light.raw.suppressed;
  // Visual only. Blacked-out lamps stay on the dim visualGain path.
  if (warmOn) gain *= 1.12;
  const points = livePolygon(light, time);
  if (!points || points.length < 3 || gain < 0.03) return;
  const { x, y } = light.origin;
  ctx.save();
  tracePoly(ctx, points);
  ctx.clip();
  ctx.translate(x, y);
  if (light.raw.type === 'fluorescent') ctx.scale(1.75, 0.52);
  const reach = light.radius;
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
  const wide = light.raw.type === 'chandelier' || light.raw.type === 'fluorescent'
    || light.raw.type === 'underwater' || light.raw.type === 'aquarium' || light.raw.type === 'neon';
  const mid = light.raw.type === 'sconce' || light.raw.type === 'lamp' || light.raw.type === 'pendant'
    || light.raw.type === 'moon' || light.raw.type === 'street' || light.raw.type === 'bulb';
  if (mode === 'punch') {
    const alpha = Math.min(1, gain);
    // Soft mask. Alpha lifts the twilight veil; the amber is the later screen pass.
    // Gameplay light is untouched.
    const core = warmOn ? '255,176,72' : '255,210,150';
    const halo = warmOn ? '255,196,110' : '230,214,190';
    const edge = warmOn ? '255,214,150' : '220,210,196';
    if (wide && light.tightPool) {
      gradient.addColorStop(0, `rgba(${core},${(0.78 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.28, `rgba(${halo},${(0.48 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.55, `rgba(${edge},${(0.2 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.82, `rgba(${edge},${(0.05 * alpha).toFixed(3)})`);
      gradient.addColorStop(1, `rgba(${edge},0)`);
    } else if (wide) {
      gradient.addColorStop(0, `rgba(${core},${(0.82 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.3, `rgba(${halo},${(0.5 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.58, `rgba(${edge},${(0.2 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.84, `rgba(${edge},${(0.04 * alpha).toFixed(3)})`);
      gradient.addColorStop(1, `rgba(${edge},0)`);
    } else if (mid) {
      gradient.addColorStop(0, `rgba(${core},${(0.76 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.24, `rgba(${halo},${(0.42 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.52, `rgba(${edge},${(0.16 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.8, `rgba(${edge},${(0.03 * alpha).toFixed(3)})`);
      gradient.addColorStop(1, `rgba(${edge},0)`);
    } else {
      gradient.addColorStop(0, `rgba(${core},${(0.68 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.22, `rgba(${halo},${(0.34 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.48, `rgba(${edge},${(0.12 * alpha).toFixed(3)})`);
      gradient.addColorStop(0.74, `rgba(${edge},0)`);
      gradient.addColorStop(1, `rgba(${edge},0)`);
    }
  } else {
    const color = warmOn ? {
      r: Math.round(light.color.r * 0.28 + 255 * 0.72),
      g: Math.round(light.color.g * 0.28 + 164 * 0.72),
      b: Math.round(light.color.b * 0.22 + 64 * 0.78),
    } : light.color;
    const alpha = 0.62 * gain;
    gradient.addColorStop(0, rgba(color, alpha * 0.82));
    gradient.addColorStop(0.22, rgba(color, alpha * (warmOn ? 0.5 : 0.38)));
    gradient.addColorStop(0.5, rgba(color, alpha * (warmOn ? 0.2 : 0.12)));
    gradient.addColorStop(0.78, rgba(color, alpha * 0.05));
    gradient.addColorStop(1, rgba(color, 0));
  }
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, reach, 0, Math.PI * 2);
  ctx.fill();
  if (mode === 'color' && light.raw.type === 'underwater') {
    ctx.strokeStyle = `rgba(220,255,255,${0.55 * gain})`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      const y = -reach * 0.22 + i * (reach * 0.1);
      ctx.moveTo(-reach * 0.4, y);
      ctx.quadraticCurveTo(Math.sin(time * 1.3 + i) * 22, y + 8, reach * 0.42, y + 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paintGroup(ctx, lights, time, dynamicOnly, mode) {
  ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  for (const light of lights) {
    if (light.dynamic !== dynamicOnly) continue;
    fillLight(ctx, light, visualGain(light.raw, dynamicOnly ? time : 0), time, mode);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function blurCopy(target, source) {
  target.filter = 'blur(6px)';
  target.drawImage(source, 0, 0);
  target.filter = 'none';
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  return { canvas, ctx };
}

function lightsWithFlash(data, world) {
  if (!burst || burst.power < 0.04 || !data.segments) return data.lights;
  const col = Math.max(0, Math.min(COLS - 1, Math.floor(burst.x / TILE)));
  const row = Math.max(0, Math.min(ROWS - 1, Math.floor(burst.y / TILE)));
  const raw = { col, row, radius: 8, type: 'flash', color: '#fff6ea' };
  const light = prepareLight(raw, 90, data.segments, world.tiles);
  light.dynamic = true;
  light.power = 1.7 * burst.power;
  return data.lights.concat(light);
}

/** Visibility polygons, soft light, bloom. Static lights stay cached. */
export function createLightingCompositor() {
  const scratch = makeCanvas(HALF_W, HALF_H);
  const dynamicLayer = makeCanvas(HALF_W, HALF_H);
  const punch = makeCanvas(HALF_W, HALF_H);
  const tint = makeCanvas(HALF_W, HALF_H);
  const bloomQuarter = makeCanvas(320, 176);
  const bloomBlur = makeCanvas(320, 176);
  const overlay = makeCanvas(MAP_W, MAP_H);
  let cache = null;

  function bakeStatic(lights, mode) {
    scratch.ctx.clearRect(0, 0, HALF_W, HALF_H);
    paintGroup(scratch.ctx, lights, 0, false, mode);
    if (mode === 'punch') etchMullions(scratch.ctx, lights);
    const baked = makeCanvas(HALF_W, HALF_H);
    blurCopy(baked.ctx, scratch.canvas);
    return baked.canvas;
  }

  function ensure(world) {
    if (cache?.id === world.id) {
      active = cache;
      return cache;
    }
    const segments = collectSegments(world.tiles).concat(extraSegments(world));
    const rawLights = (world.lights ?? []).concat(windowLights(world.tiles));
    const exit = world.exit;
    if (exit && !rawLights.some((light) => Math.hypot((light.col ?? -99) - exit.col, (light.row ?? -99) - exit.row) < 1.5)) {
      rawLights.push({
        col: exit.col,
        row: exit.row,
        radius: 3,
        type: 'exit',
        color: '#2BFF88',
        intensity: 0.5,
      });
    }
    const lights = rawLights.map((light, index) => prepareLight(light, index, segments, world.tiles));
    if (world.id === 2) {
      for (const light of lights) {
        if (light.raw.type === 'moon') light.visualMul = 0.62;
        if (light.raw.type === 'chandelier') light.tightPool = true;
      }
    }
    const grid = buildGrid(world, lights);
    cache = {
      id: world.id,
      lights,
      segments,
      grid,
      staticPunch: bakeStatic(lights, 'punch'),
      staticTint: bakeStatic(lights, 'color'),
      sheen: bakeSheen(world, lights),
      shadows: shadowCells(world.tiles),
      shade: world.id === 2 ? lobbyShade(world.tiles, grid) : null,
      night: NIGHT[world.id] ?? NIGHT[1],
    };
    active = cache;
    return cache;
  }

  function buildLayer(target, staticCanvas, lights, time, mode) {
    const ctx = target.ctx;
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = 'none';
    ctx.clearRect(0, 0, HALF_W, HALF_H);
    ctx.drawImage(staticCanvas, 0, 0);
    dynamicLayer.ctx.clearRect(0, 0, HALF_W, HALF_H);
    paintGroup(dynamicLayer.ctx, lights, time, true, mode);
    ctx.filter = 'blur(6px)';
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(dynamicLayer.canvas, 0, 0);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'source-over';
  }

  function buildOverlay(data) {
    const ctx = overlay.ctx;
    const night = data.night;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, MAP_W, MAP_H);
    ctx.fillStyle = hexAlpha(night.hex, night.alpha);
    ctx.fillRect(0, 0, MAP_W, MAP_H);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(punch.canvas, 0, 0, MAP_W, MAP_H);
    ctx.globalCompositeOperation = 'source-over';
    // Architectural shade: light sky-slate, about 0.22, still shows the floor.
    ctx.fillStyle = 'rgba(102, 138, 172, 0.22)';
    for (const cell of data.shadows) {
      ctx.fillRect(cell.col * TILE, cell.row * TILE, TILE, TILE);
    }
  }

  return {
    sync(world) {
      return ensure(world).grid;
    },
    invalidate() {
      cache = null;
    },
    composite(ctx, world, time) {
      const data = ensure(world);
      const now = time || 0;
      const lights = lightsWithFlash(data, world);
      buildLayer(punch, data.staticPunch, lights, now, 'punch');
      buildLayer(tint, data.staticTint, lights, now, 'color');
      buildOverlay(data);
      const top = CONFIG.hudTop;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, MAP_W, MAP_H);
      ctx.clip();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(overlay.canvas, 0, top);
      if (data.shade?.length) paintLobbyShade(ctx, data.shade, top);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = world.id === 6 ? 0.16 : world.id === 2 ? 0.18 : 0.14;
      ctx.drawImage(punch.canvas, 0, top, MAP_W, MAP_H);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = world.id === 2 ? 0.3 : 0.22;
      ctx.drawImage(tint.canvas, 0, top, MAP_W, MAP_H);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = world.id === 2 ? 0.16 : 0.12;
      ctx.drawImage(tint.canvas, 0, top, MAP_W, MAP_H);
      ctx.globalAlpha = world.id === 2 ? 0.22 : 0.16;
      ctx.drawImage(data.sheen, 0, top, MAP_W, MAP_H);
      paintBloom(ctx, tint.canvas, bloomQuarter, bloomBlur, top);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      paintFixtures(ctx, data.lights, time || 0, top);
      ctx.restore();
    },
  };
}

function hexAlpha(hex, alpha) {
  const color = parseHex(hex);
  return rgba(color, alpha);
}

function paintBloom(ctx, source, quarter, blur, top) {
  quarter.ctx.clearRect(0, 0, 320, 176);
  quarter.ctx.drawImage(source, 0, 0, 320, 176);
  blur.ctx.clearRect(0, 0, 320, 176);
  blur.ctx.filter = 'blur(8px)';
  blur.ctx.drawImage(quarter.canvas, 0, 0);
  blur.ctx.filter = 'none';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.18;
  ctx.drawImage(blur.canvas, 0, top, MAP_W, MAP_H);
  ctx.restore();
}

function fixtureAlpha(light, time) {
  return Math.max(0.15, Math.min(1, visualGain(light.raw, time)));
}

function paintGlow(ctx, x, y, radius, color, alpha) {
  const fade = ctx.createRadialGradient(x, y, 0, x, y, radius);
  fade.addColorStop(0, `rgba(${color.r},${color.g},${color.b},${alpha})`);
  fade.addColorStop(1, `rgba(${color.r},${color.g},${color.b},0)`);
  ctx.fillStyle = fade;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function paintFixtures(ctx, lights, time, top) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  for (const light of lights) {
    const x = light.raw.col * TILE + TILE / 2;
    const y = top + light.raw.row * TILE + TILE / 2;
    const alpha = fixtureAlpha(light, time);
    const type = light.raw.type;
    const fixtureScale = type === 'chandelier' ? 1.34
      : type === 'sconce' ? 1.32
        : (type === 'lamp' || type === 'downlight' || type === 'pendant' || type === 'bulb') ? 1.3
          : 1;
    const reach = (type === 'chandelier' ? 22
      : (type === 'lamp' || type === 'downlight' || type === 'pendant' || type === 'bulb' || type === 'sconce') ? 16
        : 0) * fixtureScale;
    if (reach && spriteSliced(ctx, x, y, reach)) continue;
    ctx.globalAlpha = alpha;
    ctx.save();
    if (fixtureScale !== 1) {
      ctx.translate(x, y);
      ctx.scale(fixtureScale, fixtureScale);
      ctx.translate(-x, -y);
    }
    if (type === 'chandelier') paintChandelier(ctx, x, y, light.index);
    else if (type === 'fluorescent') paintTube(ctx, x, y, light);
    else if (type === 'neon') paintNeon(ctx, x, y, light, alpha);
    else if (type === 'exit') paintExitGlow(ctx, x, y, light);
    else if (type === 'sconce') paintSconce(ctx, x, y, light);
    else if (type === 'headlight') paintHeadlamp(ctx, x, y);
    else if (type === 'aquarium') paintFish(ctx, x, y, time);
    else if (type === 'underwater') paintPoolLight(ctx, x, y, light);
    else if (type === 'bulb' || type === 'pendant' || type === 'downlight' || type === 'lamp' || type === 'banker' || type === 'candle') {
      paintBulb(ctx, x, y, light, type);
    } else if (type === 'fridge' || type === 'emergency') {
      paintBulb(ctx, x, y, light, type);
    }
    ctx.restore();
    if (type === 'lamp' || type === 'sconce') paintBreaker(ctx, x, y);
  }
  ctx.restore();
}

function paintChandelier(ctx, x, y, index) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  paintGlow(ctx, x, y, 48, { r: 255, g: 186, b: 96 }, 0.58);
  ctx.restore();
  ctx.strokeStyle = '#c48a3a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 9.2, index * 0.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#120a1c';
  ctx.lineWidth = 1.15;
  ctx.stroke();
  ctx.strokeStyle = '#f6e2a4';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.ellipse(x, y, 8.2, 5.6, index * 0.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff6e4';
  ctx.beginPath();
  ctx.arc(x, y, 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#120a1c';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const angle = index * 0.15 + (i / 8) * Math.PI * 2;
    const px = x + Math.cos(angle) * 13;
    const py = y + Math.sin(angle) * 9.2;
    ctx.fillStyle = i % 2 === 0 ? '#fffaf0' : '#ffd08a';
    ctx.beginPath();
    ctx.arc(px, py, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#120a1c';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
}

/** Small wall box beside a lamp so the breaker reads at thumbnail size. */
function paintBreaker(ctx, x, y) {
  const bx = x + 12;
  const by = y + 7;
  ctx.fillStyle = 'rgba(18,10,28,0.45)';
  ctx.fillRect(bx + 1, by + 2, 13, 16);
  ctx.fillStyle = '#120a1c';
  ctx.fillRect(bx - 1, by - 1, 15, 18);
  ctx.fillStyle = '#3c4654';
  ctx.fillRect(bx, by, 13, 16);
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(bx, by, 13, 16);
  ctx.fillStyle = '#fff6e0';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(bx + 2.2, by + 2.4 + i * 4.4, 8.4, 1.8);
  ctx.fillStyle = '#ff4d62';
  ctx.fillRect(bx + 2.2, by + 2.4, 2.2, 1.8);
}

function paintTube(ctx, x, y, light) {
  const broken = !!light.raw.broken;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  paintGlow(ctx, x, y, 26, broken ? { r: 255, g: 186, b: 110 } : { r: 206, g: 228, b: 255 }, broken ? 0.28 : 0.5);
  ctx.restore();
  ctx.fillStyle = '#222830';
  ctx.fillRect(x - 20, y - 3.5, 40, 7);
  ctx.fillStyle = broken ? '#ffd0a4' : '#f4fbff';
  ctx.fillRect(x - 18, y - 2.2, 36, 4.4);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(x - 16, y - 1.2, 12, 1.5);
  ctx.fillStyle = '#8e98a4';
  ctx.fillRect(x - 20, y - 3.5, 2, 7);
  ctx.fillRect(x + 18, y - 3.5, 2, 7);
}

function paintBulb(ctx, x, y, light, type) {
  const color = light.color;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const tungsten = type === 'pendant' || type === 'lamp' || type === 'downlight' || type === 'candle' || type === 'bulb' || type === 'banker';
  const glow = type === 'pendant' ? 26 : type === 'candle' ? 12 : tungsten ? 18 : 14;
  const tint = tungsten ? { r: 255, g: 186, b: 96 } : color;
  paintGlow(ctx, x, y, glow, tint, type === 'emergency' ? 0.34 : tungsten ? 0.52 : 0.44);
  ctx.restore();
  if (type === 'pendant') {
    ctx.strokeStyle = '#3a342c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y - 11);
    ctx.lineTo(x, y - 3);
    ctx.stroke();
    ctx.fillStyle = '#f6f1e6';
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgb(${color.r},${color.g},${color.b})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 3.4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (type === 'banker') {
    ctx.strokeStyle = '#243028';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 3);
    ctx.lineTo(x + 1, y);
    ctx.stroke();
    ctx.fillStyle = '#163222';
    ctx.beginPath();
    ctx.ellipse(x + 3, y - 1, 6.5, 3.6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8ffb0';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 1, 3.2, 1.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (type === 'lamp' || type === 'downlight') {
    ctx.strokeStyle = '#120a1c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 6);
    ctx.lineTo(x + 1, y - 3);
    ctx.stroke();
    ctx.strokeStyle = '#e6c56a';
    ctx.lineWidth = 1.15;
    ctx.stroke();
    ctx.fillStyle = '#f4efe2';
    ctx.beginPath();
    ctx.ellipse(x + 4, y - 4, 6.4, 3.8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#120a1c';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.ellipse(x + 3.2, y - 4.2, 3.2, 1.7, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const radius = type === 'candle' ? 2.6 : type === 'fridge' ? 2.3 : 3.1;
  ctx.fillStyle = `rgb(${color.r},${color.g},${color.b})`;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.arc(x - 0.5, y - 0.5, radius * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function paintPoolLight(ctx, x, y, light) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  paintGlow(ctx, x, y, 18, light.color, 0.55);
  ctx.restore();
  ctx.fillStyle = '#e7fbff';
  ctx.beginPath();
  ctx.ellipse(x, y, 4.2, 1.8, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(x - 2, y - 0.4, 3, 0.8);
}

function paintSconce(ctx, x, y, light) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  paintGlow(ctx, x, y, 26, { r: 255, g: 186, b: 96 }, 0.56);
  ctx.restore();
  ctx.fillStyle = '#8a6230';
  ctx.fillRect(x - 2.1, y - 10, 4.2, 20);
  ctx.strokeStyle = '#120a1c';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(x - 2.1, y - 10, 4.2, 20);
  ctx.fillStyle = '#f0d48a';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 1);
  ctx.lineTo(x, y - 7.5);
  ctx.lineTo(x + 8, y - 1);
  ctx.quadraticCurveTo(x, y + 6, x - 8, y - 1);
  ctx.fill();
  ctx.strokeStyle = '#120a1c';
  ctx.lineWidth = 1.15;
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.ellipse(x, y - 0.4, 3.2, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintHeadlamp(ctx, x, y) {
  ctx.fillStyle = '#fff8e4';
  ctx.beginPath();
  ctx.ellipse(x, y, 4, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintExitGlow(ctx, x, y, light) {
  ctx.fillStyle = `rgba(${light.color.r},${light.color.g},${light.color.b},0.9)`;
  ctx.beginPath();
  ctx.arc(x, y, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function paintNeon(ctx, x, y, light, alpha) {
  if (!light.raw.label) {
    paintBulb(ctx, x, y, light, 'neon');
    return;
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  paintGlow(ctx, x, y, 36, { r: 255, g: 80, b: 180 }, 0.45 * alpha);
  ctx.restore();
  ctx.globalAlpha = alpha;
  const text = light.raw.label;
  ctx.font = '700 15px Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#9b6bff';
  ctx.strokeText(text, x, y);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#ff4fd8';
  ctx.strokeText(text, x, y);
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#fff6ff';
  ctx.strokeText(text, x, y);
}

function paintFish(ctx, x, y, time) {
  const span = 128;
  for (let i = 0; i < 5; i += 1) {
    const phase = time * (0.32 + i * 0.05) + i * 1.3;
    const px = x + Math.sin(phase) * span;
    const py = y + Math.sin(time * 1.2 + i * 1.7) * 4;
    const face = Math.cos(phase) >= 0 ? 1 : -1;
    ctx.fillStyle = 'rgba(3, 24, 36, 0.85)';
    ctx.beginPath();
    ctx.ellipse(px, py, 5.5, 2.2, face * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px - face * 4.5, py);
    ctx.lineTo(px - face * 9, py - 2.4);
    ctx.lineTo(px - face * 9, py + 2.4);
    ctx.fill();
  }
}
