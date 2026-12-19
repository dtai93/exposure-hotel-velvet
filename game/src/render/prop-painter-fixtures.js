import { TILE, at, hash01 } from './material-floors.js';
import { traceRound, groundShadow, scaleAbout, propInk } from './prop-painter.js';

function cellsOf(world, prop) {
  const cells = [];
  for (let row = prop.row; row < prop.row + prop.h; row += 1) {
    for (let col = prop.col; col < prop.col + prop.w; col += 1) {
      const cell = at(world, col, row);
      if (cell?.char === prop.char) cells.push(cell);
    }
  }
  return cells;
}

function floodChar(world, char) {
  const height = world.tiles.length;
  const width = world.tiles[0].length;
  const seen = Array.from({ length: height }, () => Array(width).fill(false));
  const groups = [];
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      if (seen[row][col] || world.tiles[row][col].char !== char) continue;
      const stack = [[col, row]];
      seen[row][col] = true;
      const cells = [];
      while (stack.length) {
        const [cx, cy] = stack.pop();
        cells.push(world.tiles[cy][cx]);
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dc;
          const ny = cy + dr;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height || seen[ny][nx]) continue;
          if (world.tiles[ny][nx].char !== char) continue;
          seen[ny][nx] = true;
          stack.push([nx, ny]);
        }
      }
      groups.push(cells);
    }
  }
  return groups;
}

function paintBooth(ctx, world, prop) {
  for (const cell of cellsOf(world, prop)) {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(x + 2, y + 3, TILE, TILE);
    const wall = ctx.createLinearGradient(x, y, x + 8, y + TILE);
    wall.addColorStop(0, '#d9d2c6');
    wall.addColorStop(0.35, '#8a847c');
    wall.addColorStop(1, '#3a3632');
    ctx.fillStyle = wall;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = '#f6f1e8';
    ctx.fillRect(x, y, TILE, 3);
    ctx.fillStyle = 'rgba(150, 210, 220, 0.55)';
    const inner = (dc, dr) => {
      const n = at(world, cell.col + dc, cell.row + dr);
      if (!n || n.char === prop.char) return false;
      return n.col >= prop.col && n.col < prop.col + prop.w && n.row >= prop.row && n.row < prop.row + prop.h;
    };
    if (inner(0, 1)) ctx.fillRect(x + 4, y + TILE - 8, TILE - 8, 5);
    if (inner(0, -1)) ctx.fillRect(x + 4, y + 4, TILE - 8, 5);
    if (inner(1, 0)) ctx.fillRect(x + TILE - 8, y + 4, 5, TILE - 8);
    if (inner(-1, 0)) ctx.fillRect(x + 3, y + 4, 5, TILE - 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6);
    ctx.lineTo(x + 16, y + 14);
    ctx.stroke();
  }
  const labelX = (prop.col + prop.w / 2) * TILE;
  const labelY = prop.row * TILE + 14;
  ctx.font = '700 11px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(20, 16, 12, 0.8)';
  ctx.fillText('SECURITY', labelX, labelY);
  const gx = (prop.col + 2) * TILE + TILE / 2;
  const gy = (prop.row + 2) * TILE + TILE / 2;
  const glow = ctx.createRadialGradient(gx, gy, 2, gx, gy, 34);
  glow.addColorStop(0, 'rgba(255, 196, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(gx, gy, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect((prop.col + 1) * TILE + 4, (prop.row + 2) * TILE + 8, TILE * 3 - 10, 16);
  ctx.fillStyle = '#c49a62';
  ctx.fillRect((prop.col + 1) * TILE + 4, (prop.row + 2) * TILE + 8, TILE * 3 - 10, 3);
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect((prop.col + 1) * TILE + 8, (prop.row + 2) * TILE + 12, 16, 10);
  ctx.strokeStyle = 'rgba(40,40,50,0.4)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo((prop.col + 1) * TILE + 10, (prop.row + 2) * TILE + 15 + i * 2);
    ctx.lineTo((prop.col + 1) * TILE + 22, (prop.row + 2) * TILE + 15 + i * 2);
    ctx.stroke();
  }
  const sx = (prop.col + 3) * TILE + 6;
  const sy = (prop.row + 2) * TILE + 11;
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      ctx.strokeStyle = '#2a2a30';
      ctx.strokeRect(sx + c * 4, sy + r * 4, 4, 4);
    }
  }
  ctx.fillStyle = '#c6a15a';
  ctx.beginPath();
  ctx.ellipse(gx, gy - 1, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6d2';
  ctx.beginPath();
  ctx.arc(gx, gy - 1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a28';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(gx + 6, gy - 1);
  ctx.lineTo(gx + 11, gy + 3);
  ctx.stroke();
  ctx.fillStyle = '#5c4634';
  ctx.beginPath();
  ctx.arc((prop.col + 2) * TILE + TILE / 2, (prop.row + 1) * TILE + 18, 6, 0, Math.PI * 2);
  ctx.fill();
}

function paintBarrier(ctx, prop) {
  const horizontal = prop.w >= prop.h;
  const length = (horizontal ? prop.w : prop.h) * TILE;
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  ctx.save();
  if (!horizontal) {
    ctx.translate(x, y + length);
    ctx.rotate(-Math.PI / 2);
  } else {
    ctx.translate(x, y + 7);
  }
  groundShadow(ctx, 0, 0, length, 18, 0.28);
  ctx.fillStyle = '#3a3e42';
  traceRound(ctx, 2, 4, length - 4, 14, 4);
  ctx.fill();
  ctx.save();
  traceRound(ctx, 4, 5, length - 8, 12, 3);
  ctx.clip();
  for (let i = -20; i < length; i += 14) {
    ctx.fillStyle = (Math.floor(i / 14) % 2 === 0) ? '#f2c314' : '#1a1814';
    ctx.beginPath();
    ctx.moveTo(i, 4);
    ctx.lineTo(i + 14, 4);
    ctx.lineTo(i + 22, 18);
    ctx.lineTo(i + 8, 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(8, 6, length - 16, 2);
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(6, 8, 4, 5);
  ctx.fillRect(length - 10, 8, 4, 5);
  ctx.restore();
}

function paintElevator(ctx, world, prop) {
  const brass = world.id === 2;
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  const cabs = Math.max(1, Math.round(prop.w / 2));
  const cabW = w / cabs;
  for (let i = 0; i < cabs; i += 1) {
    const cx = x + i * cabW;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(cx + 2, y + 4, cabW - 2, h);
    const steel = ctx.createLinearGradient(cx, y, cx + cabW, y);
    if (brass) {
      steel.addColorStop(0, '#f0d9a0');
      steel.addColorStop(0.45, '#b8893e');
      steel.addColorStop(1, '#7a5a28');
    } else {
      steel.addColorStop(0, '#f2f5f7');
      steel.addColorStop(0.5, '#b7c2ca');
      steel.addColorStop(1, '#7d8a94');
    }
    ctx.fillStyle = steel;
    ctx.fillRect(cx + 1, y + 1, cabW - 2, h - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let s = 4; s < h - 4; s += 3) ctx.fillRect(cx + 3, y + s, cabW - 6, 1);
    ctx.fillStyle = '#12171c';
    ctx.fillRect(cx + cabW / 2 - 1, y + 6, 2, h - 12);
    ctx.fillStyle = brass ? '#5a4018' : '#2c343c';
    ctx.fillRect(cx + 3, y + 2, cabW - 6, 5);
    ctx.fillStyle = '#3ddc7a';
    ctx.fillRect(cx + cabW / 2 - 4, y + 3.5, 3, 2);
    ctx.fillStyle = '#e8eef2';
    ctx.fillRect(cx + cabW / 2 + 2, y + 3.5, 3, 2);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x, y, w, 5);
}

function paintLeaf(ctx, x, y, len, width, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, width, 0, 0, Math.PI * 2);
  ctx.fill();
  propInk(ctx, 0.95);
  ctx.strokeStyle = 'rgba(232, 255, 220, 0.55)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-len * 0.32, 0);
  ctx.lineTo(len * 0.32, 0);
  ctx.stroke();
  ctx.restore();
}

function paintPlant(ctx, cell) {
  const cx = (cell.col + 0.5) * TILE;
  const cy = (cell.row + 0.42) * TILE;
  scaleAbout(ctx, cx, cy + 4, 1.32, () => paintPlantBody(ctx, cell, cx, cy));
}

function paintPlantBody(ctx, cell, cx, cy) {
  ctx.fillStyle = 'rgba(18,10,28,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + 16, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const layers = [
    [8, 28, 6.4, '#1e8c50', -2],
    [9, 21, 5.1, '#34c474', -5],
    [7, 14, 3.8, '#8dffb4', -7],
  ];
  for (const [count, len, width, color, lift] of layers) {
    for (let i = 0; i < count; i += 1) {
      const spin = hash01(cell.col, cell.row, i + len) * 0.35;
      const ang = (i / count) * Math.PI * 2 + spin;
      const reach = len * (0.55 + hash01(cell.col, i, 8) * 0.2);
      paintLeaf(
        ctx,
        cx + Math.cos(ang) * reach * 0.62,
        cy + lift + Math.sin(ang) * reach * 0.5,
        len,
        width,
        ang,
        color,
      );
    }
  }
  ctx.fillStyle = '#e07848';
  ctx.beginPath();
  ctx.moveTo(cx - 13, cy + 3);
  ctx.lineTo(cx + 13, cy + 3);
  ctx.lineTo(cx + 9, cy + 20);
  ctx.lineTo(cx - 9, cy + 20);
  ctx.closePath();
  ctx.fill();
  propInk(ctx, 1.35);
  ctx.fillStyle = '#a84828';
  ctx.beginPath();
  ctx.moveTo(cx + 1, cy + 3);
  ctx.lineTo(cx + 13, cy + 3);
  ctx.lineTo(cx + 9, cy + 20);
  ctx.lineTo(cx + 1, cy + 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0d48a';
  ctx.fillRect(cx - 14, cy + 1, 28, 4.2);
  ctx.fillStyle = '#fff6d4';
  ctx.fillRect(cx - 14, cy + 1, 28, 1.6);
  ctx.strokeStyle = '#120a1c';
  ctx.lineWidth = 1.15;
  ctx.strokeRect(cx - 14, cy + 1, 28, 4.2);
  ctx.fillStyle = '#2a1a10';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, 6.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintCoins(ctx, cell) {
  const cx = (cell.col + 0.5) * TILE;
  const cy = (cell.row + 0.5) * TILE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx + 1, cy + 6, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const spots = [[-6, 2], [5, 3], [-1, -4], [7, -2], [0, 5], [-7, -1]];
  for (const [dx, dy] of spots) {
    ctx.fillStyle = '#8a6424';
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, 5.2, 3.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0d078';
    ctx.beginPath();
    ctx.ellipse(cx + dx - 0.5, cy + dy - 0.5, 3.8, 2.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintDumpster(ctx, cells) {
  const cols = cells.map((cell) => cell.col);
  const rows = cells.map((cell) => cell.row);
  const x = Math.min(...cols) * TILE;
  const y = Math.min(...rows) * TILE;
  const w = (Math.max(...cols) - Math.min(...cols) + 1) * TILE;
  const h = (Math.max(...rows) - Math.min(...rows) + 1) * TILE;
  groundShadow(ctx, x, y, w, h, 0.35);
  ctx.fillStyle = '#1e3324';
  traceRound(ctx, x + 2, y + 4, w - 4, h - 6, 3);
  ctx.fill();
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#4e7a52');
  body.addColorStop(1, '#2a4a30');
  ctx.fillStyle = body;
  traceRound(ctx, x + 3, y + 2, w - 6, h - 8, 3);
  ctx.fill();
  ctx.fillStyle = '#16301c';
  ctx.fillRect(x + 8, y + 6, w - 16, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.strokeRect(x + 6, y + 5, w - 12, h - 14);
  ctx.fillStyle = '#1a1c1e';
  ctx.beginPath();
  ctx.arc(x + 8, y + h - 4, 3, 0, Math.PI * 2);
  ctx.arc(x + w - 8, y + h - 4, 3, 0, Math.PI * 2);
  ctx.fill();
}

function paintCurtain(ctx, cells) {
  const cols = cells.map((cell) => cell.col);
  const rows = cells.map((cell) => cell.row);
  const x = Math.min(...cols) * TILE;
  const y = Math.min(...rows) * TILE;
  const w = (Math.max(...cols) - Math.min(...cols) + 1) * TILE;
  const h = (Math.max(...rows) - Math.min(...rows) + 1) * TILE;
  const inward = x < 64 ? 1 : -1;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + inward * 4, y + 4, w, h);
  ctx.fillStyle = '#8a6a32';
  ctx.fillRect(x + 2, y, w - 4, 4);
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(x + 2, y + 4, w - 4, 1.5);
  const folds = 4;
  for (let i = 0; i < folds; i += 1) {
    const fx = x + 2 + (i * (w - 4)) / folds;
    const fw = (w - 6) / folds;
    const cloth = ctx.createLinearGradient(fx, y, fx + fw, y);
    cloth.addColorStop(0, i % 2 ? '#8e1f38' : '#d24a5c');
    cloth.addColorStop(1, '#6e1830');
    ctx.fillStyle = cloth;
    ctx.beginPath();
    ctx.moveTo(fx, y + 6);
    ctx.quadraticCurveTo(fx + fw * 0.5, y + h * 0.5, fx + fw * 0.3, y + h - 2);
    ctx.lineTo(fx + fw, y + h - 2);
    ctx.quadraticCurveTo(fx + fw * 0.7, y + h * 0.4, fx + fw, y + 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e6c56a';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.45, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

/** Potted palms and ferns. Also drawn again above the night veil. */
export function paintPlants(ctx, world) {
  if (world.id === 4) return;
  for (const row of world.tiles) {
    for (const cell of row) if (cell.char === 'p') paintPlant(ctx, cell);
  }
}

/** Booths, barriers, lifts, plants and the other single-tile fixtures. */
export function paintFixtures(ctx, world) {
  if (world.id === 1 || world.id === 2) {
    for (const prop of world.props) {
      if (prop.name === 'Security booth') paintBooth(ctx, world, prop);
      if (prop.name === 'Crash barrier') paintBarrier(ctx, prop);
      if (prop.name === 'Elevator doors' || prop.name === 'Elevator bank') paintElevator(ctx, world, prop);
    }
  }
  paintPlants(ctx, world);
  if (world.id === 1) {
    for (const row of world.tiles) {
      for (const cell of row) if (cell.char === '$') paintCoins(ctx, cell);
    }
    for (const group of floodChar(world, 'w')) paintDumpster(ctx, group);
  }
  if (world.id === 2) {
    for (const group of floodChar(world, 'u')) paintCurtain(ctx, group);
  }
  if (world.id === 3) paintKitchen(ctx, world);
}

function paintSteel(ctx, x, y, w, h) {
  const steel = ctx.createLinearGradient(x, y, x, y + h);
  steel.addColorStop(0, '#f5f8f8');
  steel.addColorStop(0.45, '#c5ced4');
  steel.addColorStop(1, '#8b969e');
  ctx.fillStyle = steel;
  traceRound(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#5c676e';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(x + 3, y + 2, Math.max(2, w - 6), 2);
}

function paintCounter(ctx, world, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 3;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 6;
  groundShadow(ctx, x, y, w, h, 0.28);
  paintSteel(ctx, x, y, w, h);
  const pass = cellsOf(world, prop).some((cell) => cell.col === 9 && cell.row === 7);
  if (prop.w >= 4 && prop.h === 1 && !pass) {
    ctx.fillStyle = '#c49a62';
    traceRound(ctx, x + 8, y + 6, 22, 12, 2);
    ctx.fill();
    ctx.fillStyle = '#8d6844';
    ctx.fillRect(x + 10, y + 8, 18, 8);
    ctx.fillStyle = '#d8dee4';
    ctx.beginPath();
    ctx.arc(x + w * 0.62, y + h * 0.55, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a3138';
    ctx.beginPath();
    ctx.arc(x + w * 0.62, y + h * 0.55, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8d949a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.62 + 5, y + h * 0.55);
    ctx.lineTo(x + w * 0.62 + 14, y + h * 0.2);
    ctx.stroke();
  } else if (!pass) {
    ctx.strokeStyle = '#3a4248';
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i += 1) {
      const bx = x + 12 + i * 22;
      const by = y + h / 2;
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx, by, 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (!pass) return;
  ctx.fillStyle = '#c49a62';
  traceRound(ctx, x + 8, y + 6, 22, 12, 2);
  ctx.fill();
  ctx.fillStyle = '#8d6844';
  ctx.fillRect(x + 10, y + 8, 18, 8);
  const tx = 9 * TILE + 2;
  const ty = 7 * TILE - 6;
  ctx.fillStyle = '#3a4148';
  ctx.beginPath();
  ctx.arc(tx + 16, ty + 2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(tx + 15, ty + 2, 2.4, 22);
  const slips = [[-0.45, 0, '#fff'], [-0.12, 5, '#f3efe4'], [0.22, 10, '#fff']];
  for (const [angle, ox, color] of slips) {
    ctx.save();
    ctx.translate(tx + ox, ty + 4);
    ctx.rotate(angle);
    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(-1, -1, 20, 13);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 18, 11);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(tx + 10, ty + 4);
  ctx.rotate(0.22);
  ctx.fillStyle = '#9a2038';
  ctx.font = '700 8px Consolas, Courier New, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('1201', 1, 6);
  ctx.restore();
}

function paintFridge(ctx, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 2;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 4;
  groundShadow(ctx, x, y, w, h, 0.32);
  paintSteel(ctx, x, y, w, h);
  ctx.fillStyle = '#9aa6ae';
  ctx.fillRect(x + 3, y + 4, w * 0.22, h - 8);
  ctx.strokeStyle = '#5c676e';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 5, y + 6, w * 0.2, h - 12);
  ctx.fillStyle = '#12384a';
  ctx.beginPath();
  ctx.arc(x + w * 0.12, y + h * 0.5, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8eef2';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(180, 230, 255, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x + w * 0.11, y + h * 0.46, 3.5, Math.PI, Math.PI * 1.7);
  ctx.stroke();
  ctx.fillStyle = '#2c343a';
  ctx.fillRect(x + w * 0.2, y + h * 0.22, 3, h * 0.56);
  const leak = ctx.createLinearGradient(x, y, x + 18, y);
  leak.addColorStop(0, 'rgba(80, 170, 255, 0.55)');
  leak.addColorStop(1, 'rgba(80, 170, 255, 0)');
  ctx.fillStyle = leak;
  ctx.fillRect(x - 2, y + 6, 16, h - 12);
  ctx.fillStyle = '#d0d6dc';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(x + w * 0.4 + i * 16, y + 6, 2, 2);
  ctx.fillStyle = '#e23a3a';
  ctx.fillRect(x + w - 16, y + 8, 6, 4);
}

function paintWashers(ctx, prop) {
  for (let i = 0; i < prop.w; i += 1) {
    const x = (prop.col + i) * TILE;
    const y = prop.row * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 3, y + 6, 28, 24);
    paintSteel(ctx, x + 2, y + 3, 28, 26);
    ctx.fillStyle = '#141a20';
    ctx.beginPath();
    ctx.arc(x + 16, y + 18, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e4eaf0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(170, 230, 255, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x + 14, y + 16, 4.5, Math.PI, Math.PI * 1.7);
    ctx.stroke();
    ctx.fillStyle = '#22282e';
    ctx.fillRect(x + 7, y + 5, 18, 3);
    ctx.fillStyle = '#3ddc7a';
    ctx.fillRect(x + 21, y + 5.5, 2, 2);
  }
}

function paintShelf(ctx, prop) {
  const x = prop.col * TILE;
  const y = prop.row * TILE + 3;
  const w = prop.w * TILE;
  const h = TILE - 6;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 2, y + 3, w, h);
  ctx.fillStyle = '#8e99a1';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#d5dde3';
  ctx.fillRect(x + 3, y + 2, w - 6, h - 4);
  ctx.fillStyle = '#3c464e';
  for (let i = 0; i <= prop.w; i += 1) ctx.fillRect(x + i * TILE - 1, y, 3, h);
  for (let i = 0; i < prop.w; i += 1) {
    for (let row = 0; row < 2; row += 1) {
      const tx = x + 5 + i * TILE;
      const ty = y + 4 + row * 11;
      const burgundy = (i + row) % 2 === 0;
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(tx + 1, ty + 2, 20, 8);
      ctx.fillStyle = burgundy ? '#7a243c' : '#f7f4ee';
      traceRound(ctx, tx, ty, 20, 8, 2);
      ctx.fill();
      ctx.fillStyle = burgundy ? '#b85a72' : '#ffffff';
      ctx.fillRect(tx + 2, ty + 1, 16, 2);
    }
  }
}

function paintLockers(ctx, cells) {
  const ordered = [...cells].sort((a, b) => a.col - b.col || a.row - b.row);
  ordered.forEach((cell, index) => {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    const steel = ctx.createLinearGradient(x, y, x + TILE, y);
    steel.addColorStop(0, '#8ea0ae');
    steel.addColorStop(0.5, '#d5dee6');
    steel.addColorStop(1, '#6e7c8a');
    ctx.fillStyle = steel;
    ctx.fillRect(x + 1, y + 2, TILE - 2, TILE - 4);
    ctx.strokeStyle = '#243038';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 1.5, y + 2.5, TILE - 3, TILE - 5);
    if (index === ordered.length - 2) {
      ctx.fillStyle = '#6e1430';
      ctx.fillRect(x + TILE - 10, y + 6, 8, TILE - 12);
      return;
    }
    ctx.fillStyle = '#243038';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x + 6, y + 6 + i * 3, 12, 1.3);
    ctx.fillStyle = '#1a2026';
    ctx.fillRect(x + TILE - 8, y + 13, 3, 8);
  });
}

function paintCart(ctx, cell) {
  const x = cell.col * TILE;
  const y = cell.row * TILE;
  groundShadow(ctx, x, y, TILE, TILE, 0.3);
  ctx.strokeStyle = '#c5ced4';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 5, y + 8, 22, 16);
  ctx.fillStyle = '#e7e2d8';
  ctx.fillRect(x + 7, y + 6, 18, 10);
  ctx.fillStyle = '#7a243c';
  ctx.fillRect(x + 8, y + 4, 12, 6);
  ctx.fillStyle = '#f7f4ea';
  ctx.fillRect(x + 10, y + 2, 10, 5);
  ctx.fillStyle = '#1c2228';
  ctx.beginPath();
  ctx.arc(x + 9, y + 26, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 22, y + 26, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function paintDishwasher(ctx, col, row) {
  const x = col * TILE - 4;
  const y = row * TILE + 2;
  groundShadow(ctx, x, y, 40, 28, 0.3);
  paintSteel(ctx, x, y, 40, 28);
  ctx.fillStyle = '#1a242c';
  ctx.fillRect(x + 4, y + 8, 32, 10);
  ctx.fillStyle = 'rgba(140, 220, 255, 0.55)';
  ctx.fillRect(x + 6, y + 10, 28, 6);
  ctx.fillStyle = '#22282e';
  ctx.fillRect(x + 6, y + 20, 28, 4);
  ctx.fillStyle = '#3ddc7a';
  ctx.beginPath();
  ctx.arc(x + 32, y + 22, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function paintUniform(ctx, col, row) {
  const x = col * TILE;
  const y = row * TILE;
  ctx.fillStyle = '#6b4a30';
  ctx.fillRect(x + 2, y + 20, 28, 7);
  ctx.fillStyle = '#c49a62';
  ctx.fillRect(x + 2, y + 20, 28, 2);
  ctx.fillStyle = '#6e1430';
  traceRound(ctx, x + 5, y + 4, 22, 16, 2);
  ctx.fill();
  ctx.fillStyle = '#9a3050';
  ctx.fillRect(x + 5, y + 4, 22, 3);
  ctx.fillStyle = '#f4f1ea';
  ctx.beginPath();
  ctx.moveTo(x + 11, y + 4);
  ctx.lineTo(x + 16, y + 10);
  ctx.lineTo(x + 21, y + 4);
  ctx.fill();
  ctx.fillStyle = '#e6c56a';
  ctx.beginPath();
  ctx.arc(x + 16, y + 14, 1.7, 0, Math.PI * 2);
  ctx.fill();
}

function paintKitchen(ctx, world) {
  for (const prop of world.props) {
    if (prop.name === 'Prep counter') paintCounter(ctx, world, prop);
    if (prop.name === 'Walk-in fridge') paintFridge(ctx, prop);
    if (prop.name === 'Washers') paintWashers(ctx, prop);
    if (prop.name === 'Shelving') paintShelf(ctx, prop);
  }
  for (const group of floodChar(world, 'w')) paintLockers(ctx, group);
  for (const row of world.tiles) {
    for (const cell of row) if (cell.char === 'l') paintCart(ctx, cell);
  }
  for (const masker of world.maskers ?? []) {
    if (masker.kind === 'dishwasher') paintDishwasher(ctx, masker.col, masker.row);
  }

}
