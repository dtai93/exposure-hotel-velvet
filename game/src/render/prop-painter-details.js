import { TILE, at, hash01 } from './material-floors.js';
import { traceRound } from './prop-painter.js';
import { paintHideMarks } from './prop-painter-hiding.js';

const TRIM = {
  1: '#2a3036',
  2: '#4a3424',
  3: '#8d969c',
  4: '#6a6258',
  5: '#5c4030',
  6: '#3a2a1c',
};

function openFloor(cell) {
  if (!cell) return false;
  return cell.kind === 'floor' || cell.kind === 'door' || cell.kind === 'hiding'
    || cell.kind === 'start' || cell.kind === 'exit' || cell.kind === 'pickup'
    || cell.kind === 'shadow' || cell.kind === 'masker';
}

function paintSkirting(ctx, world) {
  const color = TRIM[world.id] || '#4a3424';
  for (const line of world.tiles) {
    for (const cell of line) {
      if (!openFloor(cell)) continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      ctx.fillStyle = color;
      if (at(world, cell.col, cell.row - 1)?.kind === 'wall') ctx.fillRect(x, y, TILE, 2.5);
      if (at(world, cell.col, cell.row + 1)?.kind === 'wall') ctx.fillRect(x, y + TILE - 2.5, TILE, 2.5);
      if (at(world, cell.col - 1, cell.row)?.kind === 'wall') ctx.fillRect(x, y, 2.5, TILE);
      if (at(world, cell.col + 1, cell.row)?.kind === 'wall') ctx.fillRect(x + TILE - 2.5, y, 2.5, TILE);
    }
  }
}

function paintOvalRug(ctx, col, row, rx, ry, fill) {
  const x = col * TILE;
  const y = row * TILE;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(x + 3, y + 4, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e6c56a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 5, ry - 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paintDoorMats(ctx, world) {
  for (const prop of world.props) {
    if (!/elevator|lift/i.test(prop.name)) continue;
    const col = prop.col + Math.floor(prop.w / 2);
    const row = prop.row + prop.h;
    const cell = at(world, col, row);
    if (!cell || cell.kind === 'wall' || cell.kind === 'water') continue;
    const x = prop.col * TILE + 6;
    const y = row * TILE + 4;
    const w = prop.w * TILE - 12;
    ctx.fillStyle = '#3a2428';
    traceRound(ctx, x, y, w, 14, 2);
    ctx.fill();
    ctx.fillStyle = '#6a3038';
    ctx.fillRect(x + 3, y + 3, w - 6, 3);
  }
}

function paintPublicRugs(ctx, world) {
  paintDoorMats(ctx, world);
  if (world.id === 2) {
    paintOvalRug(ctx, 21, 13, 78, 42, '#0e4a34');
    ctx.fillStyle = '#5c2434';
    traceRound(ctx, 4 * TILE, 13 * TILE + 2, 5 * TILE, 16, 2);
    ctx.fill();
    ctx.strokeStyle = '#e6c56a';
    ctx.lineWidth = 1;
    ctx.strokeRect(4 * TILE + 3, 13 * TILE + 5, 5 * TILE - 6, 10);
  }
  if (world.id === 1) {
    ctx.fillStyle = '#3a3430';
    traceRound(ctx, 6 * TILE + 2, 11 * TILE + 10, 26, 12, 2);
    ctx.fill();
  }
  if (world.id === 3) {
    ctx.fillStyle = '#2c3338';
    traceRound(ctx, 14 * TILE + 2, 3 * TILE + 2, 4 * TILE, 10, 2);
    ctx.fill();
  }
  if (world.id === 6) {
    ctx.save();
    ctx.translate(18 * TILE + 16, 4 * TILE + 16);
    ctx.strokeStyle = 'rgba(201, 161, 90, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '700 11px Segoe UI, Arial, sans-serif';
    ctx.fillStyle = 'rgba(201, 161, 90, 0.85)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V', 0, 1);
    ctx.restore();
  }
}

function paintFrame(ctx, x, y, seed) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 1, y + 2, 16, 12);
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(x, y, 16, 12);
  const art = hash01(seed, 3, 1);
  ctx.fillStyle = art > 0.66 ? '#1a4a68' : art > 0.33 ? '#7a2438' : '#1e4a38';
  ctx.fillRect(x + 2, y + 2, 12, 8);
  ctx.fillStyle = art > 0.5 ? '#f0d8a0' : '#d8ece8';
  if (art > 0.66) {
    ctx.fillRect(x + 2, y + 7, 12, 3);
    ctx.beginPath();
    ctx.arc(x + 10, y + 5, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (art > 0.33) {
    ctx.beginPath();
    ctx.arc(x + 8, y + 6, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(x + 3, y + 4, 4, 5);
    ctx.fillRect(x + 9, y + 3, 3, 6);
  }
}

function facesRoom(world, cell) {
  for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const next = at(world, cell.col + dc, cell.row + dr);
    if (!next) continue;
    if (next.kind === 'door' || next.kind === 'keydoor') return false;
    if (openFloor(next) || next.kind === 'prop' || next.kind === 'water') return true;
  }
  return false;
}

/** Skirting, rugs and floor marks. Painted under the furniture. */
export function paintFloorDressing(ctx, world) {
  paintSkirting(ctx, world);
  paintPublicRugs(ctx, world);
}

function paintPlaque(ctx, col, row, text) {
  const x = col * TILE + 3;
  const y = row * TILE + 11;
  ctx.fillStyle = '#c9a15a';
  traceRound(ctx, x, y, 26, 10, 1);
  ctx.fill();
  ctx.fillStyle = '#2a1c0e';
  ctx.font = '700 6px Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 13, y + 5);
}

function paintBooks(ctx, x, y) {
  ctx.fillStyle = '#7a2438';
  ctx.fillRect(x, y, 10, 7);
  ctx.fillStyle = '#1e4a68';
  ctx.fillRect(x + 2, y - 2, 10, 7);
  ctx.fillStyle = '#d8c4a0';
  ctx.fillRect(x + 3, y - 1, 8, 1);
  ctx.fillStyle = '#e8e0d4';
  ctx.fillRect(x + 4, y + 1, 6, 3);
}

function paintScatter(ctx, world) {
  const spots = {
    2: [[8, 1, 'books'], [15, 1, 'vase'], [36, 6, 'books']],
    3: [[6, 16, 'books'], [15, 16, 'vase']],
    5: [[4, 6, 'vase'], [34, 6, 'books']],
    6: [[4, 5, 'books'], [12, 4, 'vase'], [22, 8, 'books']],
  };
  for (const [col, row, kind] of spots[world.id] || []) {
    const cell = at(world, col, row);
    if (!cell || (cell.kind !== 'floor' && cell.kind !== 'shadow')) continue;
    const x = col * TILE + 8;
    const y = row * TILE + 12;
    if (kind === 'books') paintBooks(ctx, x, y);
    else {
      ctx.fillStyle = '#f4efe6';
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 4, 3.2, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c43858';
      ctx.beginPath();
      ctx.arc(x + 2, y, 2.2, 0, Math.PI * 2);
      ctx.arc(x + 6, y - 1, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c6a40';
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 2, 4, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const PLAQUES = {
  5: [[10, 4, '1201'], [18, 4, '1202'], [26, 4, '1203'], [6, 8, '1204'], [14, 8, '1205'], [22, 8, '1207']],
  6: [[4, 6, 'GUEST'], [25, 7, 'SUITE']],
};

function paintPlaques(ctx, world) {
  for (const [col, row, text] of PLAQUES[world.id] || []) {
    if (at(world, col, row)?.kind !== 'wall') continue;
    paintPlaque(ctx, col, row, text);
  }
}

/** Frames, room plaques and the shared hiding diamond. */
export function paintWallDressing(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'wall') continue;
      if (cell.col === 0 || cell.col === 39 || cell.row === 21) continue;
      if (cell.row === 0 && world.id !== 2) continue;
      if (world.id === 4 && cell.row === 0) continue;
      if ((cell.col * 5 + cell.row * 3) % 7 !== 0) continue;
      if (!facesRoom(world, cell)) continue;
      const garage = world.id === 1;
      if (garage) {
        ctx.fillStyle = '#d8a020';
        ctx.fillRect(cell.col * TILE + 6, cell.row * TILE + 10, 18, 10);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(cell.col * TILE + 8, cell.row * TILE + 12, 14, 2);
        ctx.fillRect(cell.col * TILE + 8, cell.row * TILE + 16, 14, 2);
      } else {
        paintFrame(ctx, cell.col * TILE + 8, cell.row * TILE + 10, cell.col + cell.row * 40);
      }
    }
  }
  paintPlaques(ctx, world);
  paintScatter(ctx, world);
  paintHideMarks(ctx, world);
}
