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
  if (cell.kind === 'floor' || cell.kind === 'shadow') return cell.floor;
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
  2: { base: '#f4ecdf', wash: 'rgba(214, 186, 150, 0.28)', vein: 'rgba(110, 104, 98, 0.62)', gold: 'rgba(168, 128, 62, 0.7)' },
  4: { base: '#e7e6e1', wash: 'rgba(150, 156, 160, 0.22)', vein: 'rgba(96, 102, 108, 0.55)', gold: 'rgba(120, 118, 110, 0.28)' },
  6: { base: '#f7f1e6', wash: 'rgba(206, 184, 150, 0.26)', vein: 'rgba(118, 108, 98, 0.58)', gold: 'rgba(176, 138, 68, 0.62)' },
};

function paintVeins(ctx, seed, color, count, width, bend) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  const base = 0.55 + hash01(seed, 3, 11) * 0.4;
  for (let i = 0; i < count; i += 1) {
    const ang = base + (hash01(i, seed, 21) - 0.5) * bend;
    let x = hash01(i, seed, 22) * MAP_W;
    let y = hash01(i, seed, 23) * MAP_H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 3;
    const stepLen = 90 + hash01(i, seed, 25) * 70;
    for (let s = 0; s < steps; s += 1) {
      const a = ang + (hash01(i + s * 17, seed, 26) - 0.5) * 0.28;
      const cx = x + Math.cos(a) * stepLen * 0.55;
      const cy = y + Math.sin(a) * stepLen * 0.45;
      x += Math.cos(a) * stepLen;
      y += Math.sin(a) * stepLen;
      ctx.quadraticCurveTo(cx, cy, x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function paintConcrete(ctx, world, cells, seed) {
  ctx.fillStyle = world.id === 3 ? '#b7aea4' : '#a7adb4';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (let i = 0; i < 7; i += 1) {
    const cell = cells[(hash01(i, seed, 1) * cells.length) | 0];
    const x = (cell.col + 0.5) * TILE;
    const y = (cell.row + 0.5) * TILE;
    const r = 36 + hash01(i, seed, 2) * 50;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, i % 2 ? 'rgba(255,252,248,0.14)' : 'rgba(60, 56, 50, 0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 5; i += 1) {
    const cell = cells[(hash01(i, seed, 5) * cells.length) | 0];
    const x = (cell.col + 0.5) * TILE;
    const y = (cell.row + 0.5) * TILE;
    const r = 7 + hash01(i, seed, 6) * 8;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(22, 24, 28, 0.55)');
    g.addColorStop(0.6, 'rgba(70, 64, 48, 0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const cell of cells) {
    for (let k = 0; k < 3; k += 1) {
      const x = cell.col * TILE + hash01(cell.col * 5 + k, cell.row, seed + 8) * TILE;
      const y = cell.row * TILE + hash01(cell.col, cell.row * 5 + k, seed + 9) * TILE;
      ctx.fillStyle = hash01(k, cell.col + cell.row * 3, seed) > 0.55 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(x | 0, y | 0, 1, 1);
    }
  }
  for (let x = TILE * 8; x < MAP_W; x += TILE * 8) {
    ctx.fillStyle = 'rgba(48, 46, 44, 0.55)';
    ctx.fillRect(x, 0, 2, MAP_H);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x + 2, 0, 1, MAP_H);
  }
  for (let y = TILE * 6; y < MAP_H; y += TILE * 8) {
    ctx.fillStyle = 'rgba(48, 46, 44, 0.5)';
    ctx.fillRect(0, y, MAP_W, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, y + 2, MAP_W, 1);
  }
}

function paintMarble(ctx, world, _cells, seed) {
  const look = MARBLE[world.id] ?? MARBLE[2];
  ctx.fillStyle = look.base;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (let i = 0; i < 14; i += 1) {
    const x = hash01(i, seed, 1) * MAP_W;
    const y = hash01(i, seed, 2) * MAP_H;
    const r = 40 + hash01(i, seed, 3) * 110;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, i % 3 === 0 ? look.wash : 'rgba(255,255,255,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = 0; y < MAP_H; y += 64) {
    for (let x = 0; x < MAP_W; x += 64) {
      const h = hash01(x, y, seed + 4);
      ctx.fillStyle = h > 0.55 ? 'rgba(255,255,255,0.07)' : 'rgba(90, 70, 50, 0.05)';
      ctx.fillRect(x, y, 64, 64);
    }
  }
  paintVeins(ctx, seed, 'rgba(140, 134, 126, 0.2)', 4, 2.2, 0.3);
  paintVeins(ctx, seed + 3, look.vein, 5, 1.35, 0.3);
  paintVeins(ctx, seed + 9, look.gold, 2, 0.75, 0.22);
  const sheen = ctx.createLinearGradient(0, 0, MAP_W * 0.8, MAP_H);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.46, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.11)');
  sheen.addColorStop(0.54, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (let x = 0; x <= MAP_W; x += 64) {
    ctx.fillStyle = 'rgba(90, 78, 64, 0.28)';
    ctx.fillRect(x, 0, 1, MAP_H);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.32)';
    ctx.fillRect(x + 1, 0, 1, MAP_H);
  }
  for (let y = 0; y <= MAP_H; y += 64) {
    ctx.fillStyle = 'rgba(90, 78, 64, 0.26)';
    ctx.fillRect(0, y, MAP_W, 1);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.28)';
    ctx.fillRect(0, y + 1, MAP_W, 1);
  }
}

const CARPET = {
  2: { base: [16, 118, 86], deep: [7, 72, 54], gold: '#f0d078', gold2: '#fff0c4' },
  3: { base: [132, 48, 68], deep: [86, 24, 42], gold: '#f3d7a6', gold2: '#fff4d8' },
  4: { base: [58, 42, 102], deep: [32, 20, 64], gold: '#e8c56e', gold2: '#f8e2b0' },
  5: { base: [142, 36, 60], deep: [92, 16, 38], gold: '#f6d7a2', gold2: '#fff3d4' },
  6: { base: [36, 58, 112], deep: [18, 32, 70], gold: '#e6c47a', gold2: '#f8e4b4' },
};

function carpetTile(levelId) {
  const look = CARPET[levelId] ?? CARPET[5];
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const g = canvas.getContext('2d');
  g.fillStyle = `rgb(${look.base[0]},${look.base[1]},${look.base[2]})`;
  g.fillRect(0, 0, 64, 64);
  const img = g.getImageData(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const i = (y * 64 + x) * 4;
      const n = (hash01(x, y, levelId + 40) - 0.5) * 22;
      img.data[i] = Math.max(0, Math.min(255, img.data[i] + n));
      img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n * 0.85));
      img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n * 0.7));
    }
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = look.gold;
  g.lineWidth = 2;
  g.strokeRect(3, 3, 58, 58);
  g.lineWidth = 1;
  g.strokeStyle = look.gold2;
  g.globalAlpha = 0.7;
  g.strokeRect(7.5, 7.5, 49, 49);
  g.globalAlpha = 1;
  const fans = [[8, 8, 0], [56, 8, Math.PI / 2], [56, 56, Math.PI], [8, 56, -Math.PI / 2]];
  g.strokeStyle = look.gold;
  g.lineWidth = 1.5;
  for (const [cx, cy, a] of fans) {
    g.beginPath();
    g.arc(cx, cy, 14, a, a + Math.PI / 2);
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, 8, a, a + Math.PI / 2);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(32, 14);
  g.lineTo(50, 32);
  g.lineTo(32, 50);
  g.lineTo(14, 32);
  g.closePath();
  g.fillStyle = `rgb(${look.deep[0]},${look.deep[1]},${look.deep[2]})`;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = look.gold;
  g.stroke();
  g.beginPath();
  g.moveTo(32, 24);
  g.lineTo(40, 32);
  g.lineTo(32, 40);
  g.lineTo(24, 32);
  g.closePath();
  g.fillStyle = look.gold;
  g.fill();
  return canvas;
}

function paintCarpet(ctx, world) {
  const tile = carpetTile(world.id);
  for (let y = 0; y < MAP_H; y += 64) {
    for (let x = 0; x < MAP_W; x += 64) ctx.drawImage(tile, x, y);
  }
}

function woodTone(x, y, salt) {
  const h = hash01(x | 0, y | 0, salt);
  const r = 132 + h * 48;
  const g = 78 + h * 32;
  const b = 40 + h * 16;
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

function fillPlank(ctx, x, y, w, h, salt) {
  ctx.fillStyle = woodTone(x, y, salt);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255, 226, 190, 0.22)';
  if (w >= h) ctx.fillRect(x, y, w, 1);
  else ctx.fillRect(x, y, 1, h);
  ctx.fillStyle = 'rgba(48, 26, 12, 0.4)';
  if (w >= h) ctx.fillRect(x, y + h - 1, w, 1);
  else ctx.fillRect(x + w - 1, y, 1, h);
  ctx.fillStyle = 'rgba(70, 36, 16, 0.22)';
  if (w >= h) ctx.fillRect(x + 2, y + (h >> 1), Math.max(0, w - 4), 1);
  else ctx.fillRect(x + (w >> 1), y + 2, 1, Math.max(0, h - 4));
}

/** Lounge and the suite use diagonal herringbone. Other rooms use long planks. */
function usesHerringbone(world) {
  return world.id === 2 || world.id === 6;
}

function paintHerringbone(ctx, seed) {
  ctx.fillStyle = '#7a4c2c';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const band = 11;
  const span = 36;
  const slant = 11;
  const step = span - slant;
  for (let row = -2; row < MAP_H / band + 3; row += 1) {
    const y = row * band;
    const shift = (row % 2) * (step * 0.5);
    for (let x = -span * 2; x < MAP_W + span * 2; x += step) {
      const x0 = x + shift;
      ctx.beginPath();
      ctx.moveTo(x0 + slant, y);
      ctx.lineTo(x0 + span, y);
      ctx.lineTo(x0 + span - slant, y + band);
      ctx.lineTo(x0, y + band);
      ctx.closePath();
      ctx.fillStyle = woodTone(x0, y, seed + 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(50, 26, 12, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255, 230, 200, 0.08)';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
}

function paintLongPlanks(ctx, seed) {
  ctx.fillStyle = '#6e4428';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const plankH = 16;
  for (let y = 0; y < MAP_H; y += plankH) {
    let x = -((hash01(0, y, seed) * 70) | 0);
    while (x < MAP_W) {
      const len = 72 + (hash01(x + 3, y, seed) * 110) | 0;
      fillPlank(ctx, x, y, len, plankH, seed + 2);
      ctx.fillStyle = 'rgba(36, 18, 8, 0.65)';
      ctx.fillRect(x + len - 2, y, 2, plankH);
      x += len;
    }
  }
}

function paintWood(ctx, world, _cells, seed) {
  if (usesHerringbone(world)) paintHerringbone(ctx, seed);
  else paintLongPlanks(ctx, seed);
  const sheen = ctx.createLinearGradient(0, 0, MAP_W, MAP_H * 0.6);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.46, 'rgba(255, 236, 210, 0.05)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.13)');
  sheen.addColorStop(0.54, 'rgba(255, 236, 210, 0.04)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
}

function paintKitchenTile(ctx, world, cells, seed) {
  ctx.fillStyle = '#c5ced1';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const size = 16;
  for (let y = 0; y < MAP_H; y += size) {
    for (let x = 0; x < MAP_W; x += size) {
      const h = hash01(x, y, seed + 6);
      ctx.fillStyle = h > 0.93 ? '#d5dee2' : h > 0.78 ? '#e4ebed' : h > 0.4 ? '#eef3f4' : '#f7fafa';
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
  ctx.fillStyle = '#0e8496';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  const size = 16;
  for (let y = 0; y < MAP_H; y += size) {
    for (let x = 0; x < MAP_W; x += size) {
      const h = hash01(x, y, world.id + 15);
      const lift = (h - 0.5) * 16;
      const r = 14 + lift;
      const g = 132 + lift;
      const b = 150 + lift;
      ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
      ctx.fillRect(x, y, size, size);
    }
  }
  ctx.fillStyle = 'rgba(4, 40, 48, 0.1)';
  for (let x = 0; x <= MAP_W; x += size) ctx.fillRect(x, 0, 1, MAP_H);
  for (let y = 0; y <= MAP_H; y += size) ctx.fillRect(0, y, MAP_W, 1);
  for (const cell of cells) {
    if (hash01(cell.col, cell.row, world.id + 4) < 0.93) continue;
    const x = (cell.col + 0.5) * TILE;
    const y = (cell.row + 0.5) * TILE;
    const radius = 14 + hash01(cell.col, cell.row, world.id + 8) * 16;
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, 'rgba(220, 255, 255, 0.22)');
    g.addColorStop(1, 'rgba(220, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

const PAINTERS = {
  c: paintConcrete,
  ':': paintMarble,
  ',': paintCarpet,
  _: paintWood,
  t: paintKitchenTile,
  '=': paintGrate,
  '~': paintWater,
};

/** Floors, including the material hidden under props, doors and glass. */
export function paintFloorMaterials(ctx, world) {
  const seed = world.id * 9973 + 17;
  ctx.fillStyle = '#161310';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (const key of ['c', ':', ',', '_', 't', '=', '~']) {
    const cells = cellsWith(world, key);
    if (!cells.length) continue;
    ctx.save();
    clipCells(ctx, cells);
    PAINTERS[key](ctx, world, cells, seed);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(8, 10, 18, 0.26)';
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'shadow') continue;
      ctx.fillRect(cell.col * TILE, cell.row * TILE, TILE, TILE);
    }
  }
}
