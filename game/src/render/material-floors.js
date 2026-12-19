import { CONFIG } from '../config.js';

export const TILE = CONFIG.tileSize;
export const MAP_W = CONFIG.logicalWidth;
export const MAP_H = CONFIG.rows * TILE;

const floorCache = new WeakMap();

/** Deterministic 0..1 value. Same coordinates and salt always match. */
export function hash01(x, y, salt = 0) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(salt | 0, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function at(world, col, row) {
  return world.tiles[row]?.[col] ?? null;
}

function explicitFloor(cell) {
  if (!cell) return null;
  if (cell.kind === 'wall' || cell.kind === 'glass' || cell.kind === 'column') return null;
  if (cell.kind === 'water') return '~';
  // Deep shadow and unknown cells take the floor around them. Darkness is a later lighting pass.
  if (cell.kind === 'shadow' || cell.kind === 'unknown') return null;
  if (cell.kind === 'floor') return cell.floor;
  return null;
}

function inferFloor(cell, world) {
  const counts = new Map();
  for (let radius = 1; radius <= 5; radius += 1) {
    for (let dr = -radius; dr <= radius; dr += 1) {
      for (let dc = -radius; dc <= radius; dc += 1) {
        if (Math.max(Math.abs(dc), Math.abs(dr)) !== radius) continue;
        const key = explicitFloor(at(world, cell.col + dc, cell.row + dr));
        if (!key || key === '~') continue;
        const weight = radius === 1 ? 4 : 1;
        counts.set(key, (counts.get(key) ?? 0) + weight);
      }
    }
    if (counts.size) break;
  }
  let best = null;
  let score = -1;
  let tie = false;
  for (const [key, n] of counts) {
    if (n > score) {
      best = key;
      score = n;
      tie = false;
    } else if (n === score) tie = true;
  }
  if (tie && counts.get(world.defaultFloor) === score) best = world.defaultFloor;
  return best ?? cell.floor ?? world.defaultFloor;
}

export function resolvedFloor(cell, world) {
  if (!cell || cell.kind === 'wall') return null;
  const direct = explicitFloor(cell);
  if (direct) return direct;
  return inferFloor(cell, world);
}

export function floorAt(world, col, row) {
  let table = floorCache.get(world);
  if (!table) {
    table = world.tiles.map((line) => line.map((cell) => resolvedFloor(cell, world)));
    floorCache.set(world, table);
  }
  return table[row]?.[col] ?? null;
}

export function clipCells(ctx, cells) {
  ctx.beginPath();
  for (const cell of cells) ctx.rect(cell.col * TILE, cell.row * TILE, TILE, TILE);
  ctx.clip();
}

function cellsWith(world, key) {
  const found = [];
  for (const line of world.tiles) {
    for (const cell of line) if (floorAt(world, cell.col, cell.row) === key) found.push(cell);
  }
  return found;
}

const MARBLE = {
  2: {
    base: '#e8d5b0',
    cloud: 'rgba(217, 190, 140, 0.42)',
    mist: 'rgba(255, 244, 214, 0.32)',
    vein: 'rgba(160, 108, 42, 0.42)',
    gold: 'rgba(201, 156, 74, 0.92)',
  },
  6: {
    base: '#f4e6d4',
    cloud: 'rgba(214, 168, 120, 0.22)',
    mist: 'rgba(255, 248, 236, 0.26)',
    vein: 'rgba(150, 96, 52, 0.32)',
    gold: 'rgba(201, 156, 74, 0.62)',
  },
  10: {
    base: '#f6d4c4',
    cloud: 'rgba(232, 140, 112, 0.22)',
    mist: 'rgba(255, 236, 220, 0.26)',
    vein: 'rgba(168, 84, 64, 0.34)',
    gold: 'rgba(212, 156, 64, 0.75)',
  },
};

function veinJoints(x, y, angle, length, seed, salt) {
  const joints = [{ x, y, ang: angle }];
  let px = x;
  let py = y;
  const steps = 7;
  const step = length / steps;
  const waves = 0.7 + hash01(salt, seed, 1) * 0.5;
  const amp = 0.06 + hash01(salt, seed, 2) * 0.08;
  for (let s = 0; s < steps; s += 1) {
    const jitter = (hash01(salt + s * 3, seed, 5) - 0.5) * 0.05;
    const ang = angle + Math.sin((s / steps) * Math.PI * waves) * amp + jitter;
    const nx = px + Math.cos(ang) * step;
    const ny = py + Math.sin(ang) * step;
    joints.push({
      x: nx,
      y: ny,
      cx: (px + nx) / 2 + (hash01(s, salt, seed + 2) - 0.5) * 1.4,
      cy: (py + ny) / 2 + (hash01(salt, s, seed + 4) - 0.5) * 1.4,
      ang,
    });
    px = nx;
    py = ny;
  }
  return joints;
}

function strokeJoints(ctx, joints, color, width) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 1; i < joints.length; i += 1) {
    const t = i / joints.length;
    ctx.lineWidth = width * (0.5 + Math.sin(t * Math.PI) * 0.75);
    ctx.beginPath();
    ctx.moveTo(joints[i - 1].x, joints[i - 1].y);
    ctx.quadraticCurveTo(joints[i].cx, joints[i].cy, joints[i].x, joints[i].y);
    ctx.stroke();
  }
}

function paintOneVein(ctx, x, y, angle, length, width, color, gold, seed, salt, depth) {
  const joints = veinJoints(x, y, angle, length, seed, salt);
  strokeJoints(ctx, joints, color, width);
  if (gold) strokeJoints(ctx, joints, gold, 0.6);
  if (depth >= 1 || hash01(salt, seed, 11) < 0.62) return;
  const joint = joints[4] ?? joints[joints.length - 2];
  const sign = hash01(salt, seed, 6) > 0.5 ? 1 : -1;
  const fork = 0.38 + hash01(salt, seed, 12) * 0.35;
  paintOneVein(
    ctx, joint.x, joint.y, joint.ang + sign * fork, length * 0.4,
    Math.max(0.75, width * 0.55), color, null, seed, salt + 90, depth + 1,
  );
}

/** One to three thin grey veins on each 2×2-tile slab. No fat halo. */
function paintMarbleVeins(ctx, seed, look) {
  const layer = document.createElement('canvas');
  layer.width = MAP_W;
  layer.height = MAP_H;
  const pen = layer.getContext('2d');
  const slab = 64;
  for (let sy = 0; sy < MAP_H; sy += slab) {
    for (let sx = 0; sx < MAP_W; sx += slab) {
      const roll = hash01(sx, sy, seed + 20);
      const count = roll > 0.84 ? 3 : roll > 0.42 ? 2 : 1;
      const region = hash01((sx / 192) | 0, (sy / 192) | 0, seed) * Math.PI;
      for (let i = 0; i < count; i += 1) {
        const x = sx + 8 + hash01(i, sx, seed + 2) * (slab - 16);
        const y = sy + 8 + hash01(sy, i, seed + 3) * (slab - 16);
        const ang = region + (hash01(i + sx, sy, seed + 4) - 0.5) * 0.85;
        const len = 28 + hash01(i, sx + sy, seed + 8) * 30;
        const width = 1 + hash01(i, sy, seed + 7) * 0.85;
        const gold = hash01(i, sx + 3, seed + 6) > 0.88 ? look.gold : null;
        paintOneVein(
          pen, x, y, ang, len, width, look.vein, gold,
          seed + i * 17, (sx + sy + i * 13) | 0, 0,
        );
      }
    }
  }
  ctx.drawImage(layer, 0, 0);
}

function paintAggregate(ctx, cells, seed, cool) {
  for (const cell of cells) {
    for (let k = 0; k < 8; k += 1) {
      const x = cell.col * TILE + hash01(cell.col * 5 + k, cell.row, seed + 8) * TILE;
      const y = cell.row * TILE + hash01(cell.col, cell.row * 5 + k, seed + 9) * TILE;
      const roll = hash01(k, cell.col * 3 + cell.row, seed + 12);
      const size = roll > 0.86 ? 2 : 1;
      if (roll > 0.62) ctx.fillStyle = cool ? 'rgba(214, 222, 228, 0.42)' : 'rgba(236, 230, 220, 0.35)';
      else if (roll > 0.28) ctx.fillStyle = 'rgba(16, 18, 22, 0.38)';
      else ctx.fillStyle = cool ? 'rgba(96, 108, 118, 0.28)' : 'rgba(120, 108, 96, 0.25)';
      ctx.fillRect(x | 0, y | 0, size, size);
    }
  }
}

function paintTyreMarks(ctx, seed) {
  const rows = [1, 4, 5, 8, 9, 14, 15, 18, 19];
  for (const row of rows) {
    for (const offset of [9, 22]) {
      const y = row * TILE + offset;
      let x = (hash01(row, offset, seed) * 36) | 0;
      while (x < MAP_W) {
        const len = 36 + ((hash01(x, row, seed + offset) * 90) | 0);
        const gap = 14 + ((hash01(x, offset, seed + row) * 28) | 0);
        if (hash01(x, y, seed + 4) > 0.22) {
          ctx.strokeStyle = 'rgba(14, 16, 20, 0.16)';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + len, y);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(18, 20, 24, 0.4)';
          ctx.lineWidth = 2.25;
          ctx.beginPath();
          const wobble = (hash01(x, row, seed + 9) - 0.5) * 1.6;
          ctx.moveTo(x, y + wobble);
          ctx.lineTo(x + len, y - wobble);
          ctx.stroke();
        }
        x += len + gap;
      }
    }
  }
}

function paintOilStains(ctx, world, cells, seed) {
  const spots = [];
  for (const prop of world.props ?? []) {
    if (prop.char !== 'A' || world.id !== 1) continue;
    if (prop.note?.role !== 'limo' && hash01(prop.col, prop.row, seed + 15) < 0.4) continue;
    let south = 0;
    let north = 0;
    for (let i = 0; i < prop.w; i += 1) {
      const below = world.tiles[prop.row + prop.h]?.[prop.col + i];
      const above = world.tiles[prop.row - 1]?.[prop.col + i];
      if (below && below.kind !== 'wall') south += 1;
      if (above && above.kind !== 'wall') north += 1;
    }
    const row = south >= north ? prop.row + prop.h + 0.2 : prop.row - 0.25;
    spots.push({
      x: (prop.col + prop.w * 0.5) * TILE,
      y: row * TILE,
      r: 16 + hash01(prop.col, prop.row, seed) * 14,
    });
  }
  const extra = world.id === 1 ? 3 : 2;
  for (let i = 0; i < extra; i += 1) {
    const cell = cells[(hash01(i, seed, 70) * cells.length) | 0];
    spots.push({
      x: (cell.col + 0.5) * TILE,
      y: (cell.row + 0.5) * TILE,
      r: 8 + hash01(i, seed, 71) * 9,
    });
  }
  for (const spot of spots) {
    const g = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, spot.r);
    g.addColorStop(0, 'rgba(10, 12, 14, 0.55)');
    g.addColorStop(0.4, 'rgba(36, 34, 28, 0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, spot.r, spot.r * 0.62, hash01(spot.x | 0, spot.y | 0, seed) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintConcrete(ctx, world, cells, seed) {
  if (world.id === 14) {
    paintLongPlanks(ctx, seed, false);
    ctx.fillStyle = 'rgba(176, 28, 42, 0.18)';
    ctx.fillRect(0, 0, MAP_W, MAP_H);
    return;
  }
  const wine = world.id === 7;
  const pad = world.id === 11;
  const cool = false;
  ctx.fillStyle = wine ? '#7a3044' : pad ? '#d7c4a4' : '#8d7464';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (let i = 0; i < 16; i += 1) {
    const cell = cells[(hash01(i, seed, 1) * cells.length) | 0];
    const x = (cell.col + 0.5) * TILE;
    const y = (cell.row + 0.5) * TILE;
    const r = 34 + hash01(i, seed, 2) * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = hash01(i, seed, 3) > 0.5;
    g.addColorStop(0, light
      ? (wine ? 'rgba(232, 120, 130, 0.2)' : pad ? 'rgba(255, 236, 200, 0.22)' : 'rgba(236, 210, 180, 0.18)')
      : (wine ? 'rgba(48, 12, 20, 0.22)' : 'rgba(48, 32, 24, 0.16)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  paintAggregate(ctx, cells, seed, cool);
  if (world.id === 1) paintTyreMarks(ctx, seed);
  paintOilStains(ctx, world, cells, seed);
  const joint = wine ? 'rgba(40, 12, 18, 0.45)' : pad ? 'rgba(40, 90, 110, 0.35)' : 'rgba(72, 42, 28, 0.4)';
  const jointHi = wine ? 'rgba(232, 160, 120, 0.2)' : 'rgba(255, 220, 160, 0.22)';
  for (let x = TILE * 8; x < MAP_W; x += TILE * 8) {
    ctx.fillStyle = joint;
    ctx.fillRect(x, 0, 2, MAP_H);
    ctx.fillStyle = jointHi;
    ctx.fillRect(x + 2, 0, 1, MAP_H);
  }
  for (let y = TILE * 6; y < MAP_H; y += TILE * 8) {
    ctx.fillStyle = joint;
    ctx.fillRect(0, y, MAP_W, 2);
    ctx.fillStyle = jointHi;
    ctx.fillRect(0, y + 2, MAP_W, 1);
  }
}

function paintMarble(ctx, world, _cells, seed) {
  const look = MARBLE[world.id] ?? MARBLE[2];
  ctx.fillStyle = look.base;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (let i = 0; i < 8; i += 1) {
    const x = hash01(i, seed, 1) * MAP_W;
    const y = hash01(i, seed, 2) * MAP_H;
    const r = 110 + hash01(i, seed, 3) * 170;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? look.cloud : look.mist);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  paintMarbleVeins(ctx, seed, look);
  const sheen = ctx.createLinearGradient(0, 0, MAP_W * 0.85, MAP_H);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.42, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.1)');
  sheen.addColorStop(0.58, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  if (world.id === 2) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = 'rgba(255, 236, 196, 0.46)';
    ctx.fillRect(0, 0, MAP_W, MAP_H);
    ctx.restore();
    paintBrassInlay(ctx);
  }
  const slab = 64;
  for (let x = 0; x <= MAP_W; x += slab) {
    ctx.fillStyle = 'rgba(128, 132, 138, 0.2)';
    ctx.fillRect(x, 0, 1, MAP_H);
    ctx.fillStyle = 'rgba(255, 252, 248, 0.28)';
    ctx.fillRect(x + 1, 0, 1, MAP_H);
  }
  for (let y = 0; y <= MAP_H; y += slab) {
    ctx.fillStyle = 'rgba(128, 132, 138, 0.18)';
    ctx.fillRect(0, y, MAP_W, 1);
    ctx.fillStyle = 'rgba(255, 252, 248, 0.22)';
    ctx.fillRect(0, y + 1, MAP_W, 1);
  }
}

/** Subtle diamond brass inlay. Drawn inside the marble clip. */
function paintBrassInlay(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(201, 156, 74, 0.72)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let y = 0; y < MAP_H; y += step) {
    for (let x = 0; x < MAP_W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 10);
      ctx.lineTo(x + step - 10, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 10);
      ctx.lineTo(x + 10, y + step / 2);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Rooftop deck: sunlit sandstone pavers, not veined marble. */
function paintTravertine(ctx, seed) {
  ctx.fillStyle = '#e4c48e';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const pw = 104;
  const ph = 52;
  for (let row = 0, y = 0; y < MAP_H; row += 1, y += ph) {
    const shift = (row % 2) * (pw / 2);
    for (let x = -pw; x < MAP_W + pw; x += pw) {
      const sx = x + shift;
      const tone = hash01((sx / pw) | 0, row, seed + 4);
      const r = 228 + tone * 22;
      const g = 188 + tone * 24;
      const b = 128 + tone * 22;
      ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
      ctx.fillRect(sx + 1, y + 1, pw - 2, ph - 2);
      const blot = ctx.createRadialGradient(sx + pw * 0.42, y + ph * 0.4, 2, sx + pw * 0.5, y + ph * 0.5, 26);
      blot.addColorStop(0, tone > 0.5 ? 'rgba(255, 246, 230, 0.16)' : 'rgba(140, 112, 82, 0.12)');
      blot.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = blot;
      ctx.fillRect(sx + 1, y + 1, pw - 2, ph - 2);
      for (let p = 0; p < 7; p += 1) {
        const px = sx + 6 + hash01(p, (sx | 0) + row, seed) * (pw - 14);
        const py = y + 5 + hash01((sx | 0), p + row, seed + 2) * (ph - 12);
        const pr = 1.2 + hash01(p, row + (sx | 0), seed + 3) * 2.4;
        ctx.fillStyle = hash01(p, row, seed + 8) > 0.4 ? 'rgba(112, 88, 62, 0.28)' : 'rgba(255, 250, 240, 0.2)';
        ctx.beginPath();
        ctx.ellipse(px, py, pr, pr * 0.65, hash01(p, sx | 0, seed) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function paintStoneFloor(ctx, world, cells, seed) {
  if (world.id === 4) paintTravertine(ctx, seed);
  else if (world.id === 13) {
    paintLongPlanks(ctx, seed, false);
    const glow = ctx.createLinearGradient(0, 0, 0, MAP_H);
    glow.addColorStop(0, 'rgba(255, 186, 64, 0.16)');
    glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, MAP_W, MAP_H);
  } else paintMarble(ctx, world, cells, seed);
}

const CARPET = {
  2: { base: [142, 31, 56], deep: [168, 40, 68], gold: '#e5b85c' },
  3: { base: [196, 92, 48], deep: [232, 140, 72], gold: '#f0d08a' },
  4: { base: [196, 72, 88], deep: [232, 112, 104], gold: '#f0d08a' },
  5: { base: [176, 28, 52], deep: [214, 48, 72], gold: '#e5b85c' },
  6: { base: [42, 58, 148], deep: [78, 98, 196], gold: '#e5c56a' },
  7: { base: [128, 28, 48], deep: [168, 42, 62], gold: '#e5b85c' },
  8: { base: [176, 24, 48], deep: [214, 40, 64], gold: '#e5b85c' },
  9: { base: [24, 140, 142], deep: [56, 196, 186], gold: '#f0d08a' },
  10: { base: [184, 56, 84], deep: [220, 92, 108], gold: '#e5b85c' },
  11: { base: [36, 96, 168], deep: [64, 148, 210], gold: '#e5c56a' },
  12: { base: [104, 36, 140], deep: [150, 64, 186], gold: '#e5c56a' },
  13: { base: [148, 24, 44], deep: [196, 48, 64], gold: '#e8b04a' },
  14: { base: [156, 22, 36], deep: [196, 36, 48], gold: '#e08a55' },
  15: { base: [36, 64, 118], deep: [58, 98, 168], gold: '#e0b45a' },
  16: { base: [32, 48, 148], deep: [56, 78, 196], gold: '#e8d48a' },
};

function clampByte(value) {
  if (value < 0) return 0;
  if (value > 255) return 255;
  return value;
}

/** 20px art-deco repeat, stamped into a larger tile so the fibre noise does not grid. */
function carpetTile(levelId) {
  const look = CARPET[levelId] ?? CARPET[5];
  const motif = document.createElement('canvas');
  motif.width = 20;
  motif.height = 20;
  const pen = motif.getContext('2d');
  pen.fillStyle = `rgb(${look.base[0]},${look.base[1]},${look.base[2]})`;
  pen.fillRect(0, 0, 20, 20);
  pen.globalAlpha = 0.3;
  pen.fillStyle = `rgb(${look.deep[0]},${look.deep[1]},${look.deep[2]})`;
  pen.beginPath();
  pen.moveTo(10, 4.5);
  pen.lineTo(15.5, 10);
  pen.lineTo(10, 15.5);
  pen.lineTo(4.5, 10);
  pen.closePath();
  pen.fill();
  pen.globalAlpha = 0.42;
  pen.strokeStyle = look.gold;
  pen.lineWidth = 1;
  const fans = [[0, 0, 0], [20, 0, Math.PI / 2], [20, 20, Math.PI], [0, 20, -Math.PI / 2]];
  for (const [cx, cy, angle] of fans) {
    pen.beginPath();
    pen.arc(cx, cy, 7, angle, angle + Math.PI / 2);
    pen.stroke();
    pen.beginPath();
    pen.arc(cx, cy, 3.5, angle, angle + Math.PI / 2);
    pen.stroke();
  }
  pen.beginPath();
  pen.moveTo(10, 4.5);
  pen.lineTo(15.5, 10);
  pen.lineTo(10, 15.5);
  pen.lineTo(4.5, 10);
  pen.closePath();
  pen.stroke();
  pen.beginPath();
  pen.moveTo(10, 7.5);
  pen.lineTo(12.5, 10);
  pen.lineTo(10, 12.5);
  pen.lineTo(7.5, 10);
  pen.closePath();
  pen.stroke();
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const g = canvas.getContext('2d');
  for (let y = 0; y < 160; y += 20) {
    for (let x = 0; x < 160; x += 20) g.drawImage(motif, x, y);
  }
  const img = g.getImageData(0, 0, 160, 160);
  const data = img.data;
  for (let y = 0; y < 160; y += 1) {
    for (let x = 0; x < 160; x += 1) {
      const i = (y * 160 + x) * 4;
      const n = (hash01(x, y, levelId + 41) - 0.5) * 14;
      const fibre = hash01(x * 5 + 1, y * 3, levelId + 88) > 0.78 ? 11 : 0;
      data[i] = clampByte(data[i] + n + fibre);
      data[i + 1] = clampByte(data[i + 1] + n * 0.9 + fibre * 0.75);
      data[i + 2] = clampByte(data[i + 2] + n * 0.72);
    }
  }
  g.putImageData(img, 0, 0);
  return canvas;
}

function paintCarpet(ctx, world, cells, seed) {
  const tile = carpetTile(world.id);
  for (let y = 0; y < MAP_H; y += 160) {
    for (let x = 0; x < MAP_W; x += 160) ctx.drawImage(tile, x, y);
  }
  for (let i = 0; i < 9; i += 1) {
    const cell = cells[(hash01(i, seed, 3) * cells.length) | 0];
    const x = (cell.col + 0.5) * TILE;
    const y = (cell.row + 0.5) * TILE;
    const r = 48 + hash01(i, seed, 4) * 100;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = hash01(i, seed, 5) > 0.5;
    g.addColorStop(0, light ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.07)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function woodRgb(h, teak) {
  const tone = Math.pow(h, 1.25);
  if (teak) return [168 + tone * 36, 118 + tone * 28, 72 + tone * 18];
  return [122 + tone * 42, 52 + tone * 30, 28 + tone * 16];
}

function paintGrain(ctx, x, y, w, h, salt, teak) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
  ctx.clip();
  const across = w >= h;
  const span = across ? h : w;
  const lines = Math.max(2, (span / 3) | 0);
  for (let i = 1; i < lines; i += 1) {
    const t = i / lines;
    const wobble = (hash01(i, (x | 0) + (y | 0), salt) - 0.5) * 1.2;
    const dark = hash01(i, salt, (y | 0) + 4) > 0.45;
    ctx.strokeStyle = teak
      ? (dark ? 'rgba(42, 36, 30, 0.42)' : 'rgba(255, 244, 228, 0.14)')
      : (dark ? 'rgba(36, 18, 8, 0.48)' : 'rgba(255, 214, 170, 0.16)');
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (across) {
      const yy = y + t * h + wobble;
      const bow = (hash01(i, x | 0, salt) - 0.5) * 1.4;
      ctx.moveTo(x + 1, yy);
      ctx.quadraticCurveTo(x + w * 0.5, yy + bow, x + w - 1, yy);
    } else {
      const xx = x + t * w + wobble;
      const bow = (hash01(i, y | 0, salt) - 0.5) * 1.4;
      ctx.moveTo(xx, y + 1);
      ctx.quadraticCurveTo(xx + bow, y + h * 0.5, xx, y + h - 1);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function fillPlank(ctx, x, y, w, h, salt, teak) {
  const tone = hash01(x | 0, y | 0, salt);
  const [r, g, b] = woodRgb(tone, teak);
  ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
  ctx.fillRect(x, y, w, h);
  const across = w >= h;
  const sheen = ctx.createLinearGradient(x, y, across ? x : x + w, across ? y + h : y);
  sheen.addColorStop(0, teak ? 'rgba(255,248,236,0.07)' : 'rgba(255,236,210,0.08)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.1)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  paintGrain(ctx, x, y, w, h, salt, teak);
  if (!teak && w > 20 && hash01(x | 0, y | 0, salt + 9) > 0.86) {
    ctx.fillStyle = 'rgba(48, 28, 16, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x + 10 + hash01(x | 0, y | 0, 3) * Math.max(0, w - 20), y + h * 0.5, 2.1, 1.3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = teak ? 'rgba(28, 22, 16, 0.72)' : 'rgba(22, 12, 6, 0.78)';
  if (across) ctx.fillRect(x, y + h - 1, w, 1);
  else ctx.fillRect(x + w - 1, y, 1, h);
}

/** Bar lounge and the presidential suite are herringbone. Guest rooms are long planks. */
function usesHerringbone(world) {
  return world.id === 2 || world.id === 6;
}

function paintHerringbone(ctx, seed, boost = 0) {
  ctx.fillStyle = '#7a3b24';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const band = 8;
  const span = 26;
  const slant = 8;
  const step = span - slant;
  for (let row = -2; row < MAP_H / band + 4; row += 1) {
    const y = row * band;
    const shift = (row % 2) * (step * 0.5);
    for (let x = -span * 2; x < MAP_W + span * 2; x += step) {
      const x0 = x + shift;
      const tone = hash01(x0 | 0, y | 0, seed + 3);
      const [r, g, b] = woodRgb(tone, false);
      const rr = Math.min(255, r + boost);
      const gg = Math.min(255, g + boost * 0.75);
      const bb = Math.min(255, b + boost * 0.42);
      ctx.beginPath();
      ctx.moveTo(x0 + slant, y);
      ctx.lineTo(x0 + span, y);
      ctx.lineTo(x0 + span - slant, y + band);
      ctx.lineTo(x0, y + band);
      ctx.closePath();
      ctx.fillStyle = `rgb(${rr | 0},${gg | 0},${bb | 0})`;
      ctx.fill();
      ctx.fillStyle = boost ? 'rgba(255, 236, 214, 0.12)' : 'rgba(255, 232, 206, 0.07)';
      ctx.beginPath();
      ctx.moveTo(x0 + slant, y);
      ctx.lineTo(x0 + span, y);
      ctx.lineTo(x0 + span - slant * 0.45, y + band * 0.42);
      ctx.lineTo(x0 + slant * 0.55, y + band * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = tone > 0.5 ? 'rgba(36, 18, 8, 0.5)' : 'rgba(255, 220, 180, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0 + slant * 0.7, y + 2.5);
      ctx.lineTo(x0 + span - 3, y + 2.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(26, 14, 8, 0.5)';
      ctx.beginPath();
      ctx.moveTo(x0 + span, y);
      ctx.lineTo(x0 + span - slant, y + band);
      ctx.stroke();
    }
  }
}

function paintLongPlanks(ctx, seed, teak) {
  ctx.fillStyle = teak ? '#c49258' : '#7a3b24';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const plankH = teak ? 8 : 10;
  let row = 0;
  for (let y = 0; y < MAP_H; y += plankH, row += 1) {
    const stagger = (row % 2) * 48;
    let x = -stagger - ((hash01(0, y, seed) * 36) | 0);
    while (x < MAP_W) {
      const len = 58 + ((hash01(x + 3, y, seed) * 86) | 0);
      fillPlank(ctx, x, y, len, plankH, seed + 2, teak);
      ctx.fillStyle = teak ? 'rgba(24, 18, 14, 0.8)' : 'rgba(18, 10, 6, 0.82)';
      ctx.fillRect(x + len - 1, y, 1, plankH);
      x += len;
    }
  }
}

/** Casino floor: emerald felt with a ruby diamond nap. */
function paintEmeraldFelt(ctx, seed) {
  ctx.fillStyle = '#1f9a5c';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const step = 28;
  for (let y = 0; y < MAP_H; y += step) {
    for (let x = 0; x < MAP_W; x += step) {
      const flip = hash01(x, y, seed) > 0.5;
      ctx.fillStyle = flip ? 'rgba(16, 110, 64, 0.35)' : 'rgba(46, 196, 112, 0.18)';
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 4);
      ctx.lineTo(x + step - 4, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 4);
      ctx.lineTo(x + 4, y + step / 2);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(168, 32, 52, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, MAP_W - 36, MAP_H - 36);
  ctx.strokeStyle = '#e5b85c';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(24, 24, MAP_W - 48, MAP_H - 48);
}

/** Security annex: brushed slate with amber brass seams. */
function paintSlateDeck(ctx) {
  const g = ctx.createLinearGradient(0, 0, MAP_W, MAP_H);
  g.addColorStop(0, '#4a6284');
  g.addColorStop(0.5, '#3a5274');
  g.addColorStop(1, '#5a7094');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  ctx.strokeStyle = 'rgba(224, 180, 90, 0.55)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= MAP_W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, MAP_H);
    ctx.stroke();
  }
  for (let y = 0; y <= MAP_H; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(MAP_W, y);
    ctx.stroke();
  }
}

/** Observatory: royal sapphire terrazzo and brushed gold stars. */
function paintSapphire(ctx, seed) {
  ctx.fillStyle = '#243f9a';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (let i = 0; i < 420; i += 1) {
    const x = hash01(i, seed, 2) * MAP_W;
    const y = hash01(seed, i, 3) * MAP_H;
    const roll = hash01(i, 9, seed);
    ctx.fillStyle = roll > 0.72 ? '#e8d48a' : roll > 0.4 ? '#7eb0ff' : '#f4f7ff';
    ctx.fillRect(x, y, roll > 0.85 ? 2 : 1, roll > 0.85 ? 2 : 1);
  }
  ctx.fillStyle = '#f0d78a';
  for (let i = 0; i < 18; i += 1) {
    const x = 40 + hash01(i, seed, 11) * (MAP_W - 80);
    const y = 28 + hash01(seed, i, 12) * (MAP_H - 56);
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x + 1.4, y - 1.2);
    ctx.lineTo(x + 5, y);
    ctx.lineTo(x + 1.4, y + 1.2);
    ctx.lineTo(x, y + 5);
    ctx.lineTo(x - 1.4, y + 1.2);
    ctx.lineTo(x - 5, y);
    ctx.lineTo(x - 1.4, y - 1.2);
    ctx.closePath();
    ctx.fill();
  }
}

function paintWood(ctx, world, _cells, seed) {
  if (world.id === 8) {
    paintEmeraldFelt(ctx, seed);
    return;
  }
  if (world.id === 15) {
    paintSlateDeck(ctx);
    return;
  }
  if (world.id === 4) paintLongPlanks(ctx, seed, true);
  else if (usesHerringbone(world)) paintHerringbone(ctx, seed, world.id === 2 ? 16 : 0);
  else paintLongPlanks(ctx, seed, false);
  if (world.id === 4) return;
  const sheen = ctx.createLinearGradient(0, 0, MAP_W, MAP_H * 0.65);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.47, 'rgba(255, 230, 200, 0.03)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.07)');
  sheen.addColorStop(0.53, 'rgba(255, 230, 200, 0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  if (world.id === 2) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = 'rgba(255, 224, 186, 0.22)';
    ctx.fillRect(0, 0, MAP_W, MAP_H);
    ctx.restore();
  }
}

function paintKitchenTile(ctx, world, cells, seed) {
  const spa = world.id === 9;
  ctx.fillStyle = spa ? '#b7ece8' : '#f3e2cc';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const size = 16;
  for (let y = 0; y < MAP_H; y += size) {
    for (let x = 0; x < MAP_W; x += size) {
      const h = hash01(x, y, seed + 6);
      ctx.fillStyle = spa
        ? (h > 0.75 ? '#7ed8e4' : h > 0.4 ? '#3ec8d4' : '#1aa8c4')
        : (h > 0.93 ? '#f7c9a4' : h > 0.78 ? '#e7a06a' : h > 0.4 ? '#f6ead8' : '#fff6ec');
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(x + 1, y + 1, size - 2, 1);
      ctx.fillStyle = 'rgba(60, 70, 74, 0.16)';
      ctx.fillRect(x + 1, y + size - 2, size - 2, 1);
      if (h > 0.97) {
        ctx.strokeStyle = 'rgba(80, 86, 88, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 3, y + 11);
        ctx.lineTo(x + 13, y + 6);
        ctx.stroke();
      }
    }
  }
  paintFloorDrains(ctx, cells);
}

function paintFloorDrains(ctx, cells) {
  const seen = new Set();
  for (const start of cells) {
    const id = start.row * 100 + start.col;
    if (seen.has(id)) continue;
    const stack = [start];
    const group = [];
    seen.add(id);
    while (stack.length) {
      const cell = stack.pop();
      group.push(cell);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = cells.find((item) => item.col === cell.col + dc && item.row === cell.row + dr);
        if (!n) continue;
        const key = n.row * 100 + n.col;
        if (seen.has(key)) continue;
        seen.add(key);
        stack.push(n);
      }
    }
    if (group.length < 24) continue;
    let sx = 0;
    let sy = 0;
    for (const cell of group) {
      sx += cell.col;
      sy += cell.row;
    }
    sx /= group.length;
    sy /= group.length;
    let spot = group[0];
    let best = 1e9;
    for (const cell of group) {
      const d = (cell.col - sx) ** 2 + (cell.row - sy) ** 2;
      if (d < best) {
        best = d;
        spot = cell;
      }
    }
    const cx = spot.col * TILE + TILE / 2;
    const cy = spot.row * TILE + TILE / 2;
    ctx.fillStyle = '#9aa3a6';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#eef3f4';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#5e686c';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f383c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 3.5, cy);
    ctx.lineTo(cx + 3.5, cy);
    ctx.moveTo(cx, cy - 3.5);
    ctx.lineTo(cx, cy + 3.5);
    ctx.stroke();
  }
}

function paintDiamond(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x, y - 4.5);
  ctx.lineTo(x + 7, y);
  ctx.lineTo(x, y + 4.5);
  ctx.lineTo(x - 7, y);
  ctx.closePath();
  ctx.fillStyle = '#7c8792';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y - 4.5);
  ctx.lineTo(x + 7, y);
  ctx.lineTo(x, y + 0.5);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y + 0.5);
  ctx.lineTo(x + 7, y);
  ctx.lineTo(x, y + 4.5);
  ctx.closePath();
  ctx.fillStyle = 'rgba(16, 20, 26, 0.38)';
  ctx.fill();
}

function paintGrate(ctx, _world, _cells, seed) {
  if (_world.id === 16) {
    paintSapphire(ctx, seed);
    return;
  }
  const g = ctx.createLinearGradient(0, 0, MAP_W, MAP_H);
  g.addColorStop(0, '#6a7580');
  g.addColorStop(0.5, '#59636e');
  g.addColorStop(1, '#6e7a84');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const step = 16;
  for (let y = 2; y < MAP_H; y += step) {
    const ox = (Math.floor(y / step) % 2) * 8;
    for (let x = ox; x < MAP_W; x += step) paintDiamond(ctx, x + 8, y + 6);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    const y = hash01(i, seed, 12) * MAP_H;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(MAP_W, y + 8);
    ctx.stroke();
  }
}

function paintWater(ctx, world, cells) {
  const deep = world.id === 4 ? '#1498c4' : world.id === 2 ? '#18a0c4' : world.id === 9 ? '#14b0c0' : '#0e78a4';
  ctx.fillStyle = deep;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const minC = Math.min(...cells.map((cell) => cell.col));
  const minR = Math.min(...cells.map((cell) => cell.row));
  const maxC = Math.max(...cells.map((cell) => cell.col));
  const maxR = Math.max(...cells.map((cell) => cell.row));
  const mosaic = ['#2ed8e8', '#18a0c4', '#7eecf4', '#1490c8'];
  for (const cell of cells) {
    const tone = mosaic[(cell.col + cell.row * 2) % mosaic.length];
    ctx.fillStyle = tone;
    ctx.fillRect(cell.col * TILE + 1, cell.row * TILE + 1, TILE - 2, TILE - 2);
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1;
  for (let col = minC; col <= maxC + 1; col += 1) {
    ctx.beginPath();
    ctx.moveTo(col * TILE, minR * TILE);
    ctx.lineTo(col * TILE, (maxR + 1) * TILE);
    ctx.stroke();
  }
  for (let row = minR; row <= maxR + 1; row += 1) {
    ctx.beginPath();
    ctx.moveTo(minC * TILE, row * TILE);
    ctx.lineTo((maxC + 1) * TILE, row * TILE);
    ctx.stroke();
  }
}

const PAINTERS = {
  c: paintConcrete,
  ':': paintStoneFloor,
  ',': paintCarpet,
  _: paintWood,
  t: paintKitchenTile,
  '=': paintGrate,
  '~': paintWater,
};

const FLOOR_KEYS = ['c', ':', ',', '_', 't', '=', '~'];

/** Floors, including the material hidden under props, doors and glass. */
export function paintFloorMaterials(ctx, world) {
  const seed = world.id * 9973 + 17;
  ctx.fillStyle = '#1c1424';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (const key of FLOOR_KEYS) {
    const cells = cellsWith(world, key);
    if (!cells.length) continue;
    ctx.save();
    clipCells(ctx, cells);
    PAINTERS[key](ctx, world, cells, seed);
    ctx.restore();
  }
  const stray = [];
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind === 'wall') continue;
      const key = floorAt(world, cell.col, cell.row);
      if (!FLOOR_KEYS.includes(key)) stray.push(cell);
    }
  }
  if (stray.length) {
    ctx.save();
    clipCells(ctx, stray);
    const paint = PAINTERS[world.defaultFloor] ?? paintConcrete;
    paint(ctx, world, stray, seed);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(22, 27, 68, 0.16)';
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'shadow') continue;
      ctx.fillRect(cell.col * TILE, cell.row * TILE, TILE, TILE);
    }
  }
}
