import { CONFIG } from '../config.js';

const TILE = CONFIG.tileSize;
const COLS = CONFIG.cols;
const ROWS = CONFIG.rows;
const MAP_W = COLS * TILE;
const MAP_H = ROWS * TILE;
const HALF_W = MAP_W / 2;
const HALF_H = MAP_H / 2;

/** Night veil per level. Lit floors are punched back to their true colour. */
const NIGHT = {
  1: { hex: '#0b1018', alpha: 0.62 },
  2: { hex: '#120c10', alpha: 0.44 },
  3: { hex: '#0c1214', alpha: 0.48 },
  4: { hex: '#0a0620', alpha: 0.62 },
  5: { hex: '#120a10', alpha: 0.58 },
  6: { hex: '#070b16', alpha: 0.5 },
};

const POWER = {
  fluorescent: 0.62, chandelier: 0.74, pendant: 0.5, lamp: 0.52, downlight: 0.58,
  underwater: 0.6, aquarium: 0.52, neon: 0.48, bulb: 0.5, sconce: 0.52,
  exit: 0.3, headlight: 0.58, street: 0.42, city: 0.46, fridge: 0.38,
  candle: 0.36, emergency: 0.32, banker: 0.5, spot: 0.44,
};

const DIR = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2 };

let active = null;

/** Light 0..1 at a map pixel. y starts at the top row of the level, under the HUD. */
export function getLightLevelAt(x, y) {
  const grid = active?.grid;
  if (!grid) return 0;
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);
  if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return 0;
  return grid[row][col];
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
  const radius = Math.max(14, raw.radius * TILE);
  if (raw.type === 'spot') {
    const sweep = Math.sin(time * 0.55 + index * 1.7) * 0.55;
    const aim = -Math.PI / 2 + (index % 2 === 0 ? -0.35 : 0.42) + sweep;
    return { a0: aim - 0.36, a1: aim + 0.36, reach: radius };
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
  return !!(raw.flicker || raw.broken || raw.type === 'spot' || raw.type === 'underwater'
    || raw.type === 'aquarium' || raw.type === 'candle' || raw.type === 'neon');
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
  let gain = nominalGain(raw);
  if (raw.broken) gain = (raw.dim ? 0.4 : 1) * (time < 0.04 ? 0.42 : flickerWave(time, raw.col * 13 + raw.row));
  else if (raw.flicker) gain *= flickerWave(time, raw.col * 9 + raw.row);
  if (raw.type === 'underwater' || raw.type === 'aquarium') gain *= 0.84 + 0.16 * Math.sin(time * 1.6 + raw.col);
  if (raw.type === 'candle') gain *= 0.8 + 0.2 * Math.sin(time * 7.5 + raw.row);
  if (raw.type === 'neon' && raw.label) {
    gain *= time < 0.04 || Math.sin(time * 0.7) < 0.93 ? 1 : (Math.sin(time * 42) > 0 ? 1 : 0.12);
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
    power: (POWER[raw.type] ?? 0.45) * nominalGain(raw),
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
      if (level > 1) level = 1;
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
  if (mode === 'punch') {
    const alpha = Math.min(1, gain);
    gradient.addColorStop(0, `rgba(255,255,255,${0.9 * alpha})`);
    gradient.addColorStop(0.1, `rgba(255,255,255,${0.55 * alpha})`);
    gradient.addColorStop(0.38, `rgba(255,255,255,${0.24 * alpha})`);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
  } else {
    const alpha = 0.8 * gain;
    gradient.addColorStop(0, rgba(light.color, alpha));
    gradient.addColorStop(0.18, rgba(light.color, 0.5 * alpha));
    gradient.addColorStop(0.55, rgba(light.color, 0.12 * alpha));
    gradient.addColorStop(1, rgba(light.color, 0));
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
    const baked = makeCanvas(HALF_W, HALF_H);
    blurCopy(baked.ctx, scratch.canvas);
    return baked.canvas;
  }

  function ensure(world) {
    if (cache?.id === world.id) {
      active = cache;
      return cache;
    }
    const segments = collectSegments(world.tiles);
    const lights = (world.lights ?? []).map((light, index) => prepareLight(light, index, segments, world.tiles));
    cache = {
      id: world.id,
      lights,
      grid: buildGrid(world, lights),
      staticPunch: bakeStatic(lights, 'punch'),
      staticTint: bakeStatic(lights, 'color'),
      shadows: shadowCells(world.tiles),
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
    ctx.fillStyle = 'rgba(4, 7, 16, 0.58)';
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
      buildLayer(punch, data.staticPunch, data.lights, now, 'punch');
      buildLayer(tint, data.staticTint, data.lights, now, 'color');
      buildOverlay(data);
      const top = CONFIG.hudTop;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, MAP_W, MAP_H);
      ctx.clip();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(overlay.canvas, 0, top);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.72;
      ctx.drawImage(tint.canvas, 0, top, MAP_W, MAP_H);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.08;
      ctx.drawImage(tint.canvas, 0, top, MAP_W, MAP_H);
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
  blur.ctx.filter = 'blur(5px)';
  blur.ctx.drawImage(quarter.canvas, 0, 0);
  blur.ctx.filter = 'none';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.22;
  ctx.drawImage(blur.canvas, 0, top, MAP_W, MAP_H);
  ctx.restore();
}

function fixtureAlpha(light, time) {
  return Math.max(0.15, Math.min(1, visualGain(light.raw, time)));
}

function paintFixtures(ctx, lights, time, top) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  for (const light of lights) {
    const x = light.raw.col * TILE + TILE / 2;
    const y = top + light.raw.row * TILE + TILE / 2;
    const alpha = fixtureAlpha(light, time);
    const type = light.raw.type;
    ctx.globalAlpha = alpha;
    if (type === 'chandelier') paintChandelier(ctx, x, y, time, light.index);
    else if (type === 'fluorescent') paintTube(ctx, x, y, light);
    else if (type === 'neon') paintNeon(ctx, x, y, light, alpha);
    else if (type === 'exit') paintExitGlow(ctx, x, y, light);
    else if (type === 'sconce') paintSconce(ctx, x, y, light);
    else if (type === 'headlight') paintHeadlamp(ctx, x, y);
    else if (type === 'aquarium') paintFish(ctx, x, y, time);
    else if (type === 'bulb' || type === 'pendant' || type === 'downlight' || type === 'lamp' || type === 'banker' || type === 'candle') {
      paintBulb(ctx, x, y, light, type);
    } else if (type === 'fridge' || type === 'emergency') {
      paintBulb(ctx, x, y, light, type);
    }
  }
  ctx.restore();
}

function paintChandelier(ctx, x, y, time, index) {
  const alpha = ctx.globalAlpha;
  ctx.fillStyle = '#ffe6b0';
  ctx.beginPath();
  ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 6; i += 1) {
    const angle = time * 0.4 + index + i * 1.05;
    const radius = 5 + (i % 3) * 3;
    ctx.globalAlpha = alpha * (i % 2 === 0 ? 1 : 0.65);
    ctx.fillStyle = i % 3 === 0 ? '#fffaf2' : '#ffd48a';
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * 0.72, i % 3 === 0 ? 1.5 : 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = alpha;
}

function paintTube(ctx, x, y, light) {
  ctx.fillStyle = light.raw.broken ? 'rgba(255, 214, 150, 0.85)' : '#f4fbff';
  ctx.fillRect(x - 16, y - 2, 32, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(x - 12, y - 1, 8, 1);
}

function paintBulb(ctx, x, y, light, type) {
  const radius = type === 'candle' ? 2.2 : type === 'fridge' ? 2 : 2.6;
  ctx.fillStyle = `rgb(${light.color.r},${light.color.g},${light.color.b})`;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(x - 0.6, y - 0.6, radius * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function paintSconce(ctx, x, y, light) {
  ctx.fillStyle = '#c8b08a';
  ctx.fillRect(x - 3, y - 5, 6, 10);
  ctx.fillStyle = `rgb(${light.color.r},${light.color.g},${light.color.b})`;
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 3.5, 2.2, 0, 0, Math.PI * 2);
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
