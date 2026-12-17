import { TILE, at, hash01 } from './material-floors.js';
import { traceRound, groundShadow } from './prop-painter.js';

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

function backDirection(world, prop) {
  const cx = prop.col + prop.w / 2;
  const cy = prop.row + prop.h / 2;
  let best = 'north';
  let bestD = 99;
  for (const [name, dc, dr] of [['north', 0, -1], ['south', 0, 1], ['west', -1, 0], ['east', 1, 0]]) {
    for (let dist = 1; dist < 10; dist += 1) {
      const cell = at(world, Math.round(cx + dc * dist), Math.round(cy + dr * dist));
      if (!cell || cell.kind === 'wall') {
        if (dist < bestD) {
          bestD = dist;
          best = name;
        }
        break;
      }
    }
  }
  return best;
}

function paintSofaLocal(ctx, length, depth) {
  groundShadow(ctx, 0, 0, length, depth, 0.4);
  const shallow = depth < 40;
  const velvet = ctx.createLinearGradient(0, 0, 0, depth);
  velvet.addColorStop(0, '#06281c');
  velvet.addColorStop(0.45, '#0e4a34');
  velvet.addColorStop(1, '#083226');
  traceRound(ctx, 1, 1, length - 2, depth - 2, 6);
  ctx.fillStyle = velvet;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1a120c';
  ctx.stroke();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#e6c56a';
  ctx.stroke();
  const backH = shallow ? Math.max(7, depth * 0.34) : Math.max(8, depth * 0.32);
  ctx.fillStyle = '#041810';
  traceRound(ctx, 3, 2, length - 6, backH, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(8, 4, length * 0.28, 2);
  const seatY = 3 + backH;
  const seatH = depth - seatY - 4;
  if (seatH > 3) {
    const gap = 3;
    const seatW = (length - 10 - gap) / 2;
    ctx.fillStyle = shallow ? '#f4efe4' : '#1f8f62';
    traceRound(ctx, 4, seatY, seatW, seatH, 3);
    ctx.fill();
    traceRound(ctx, 6 + seatW + gap, seatY, seatW, seatH, 3);
    ctx.fill();
    ctx.fillStyle = '#f7f1e4';
    traceRound(ctx, 5, seatY + 1, Math.min(12, seatW * 0.62), Math.max(4, seatH * 0.7), 2);
    ctx.fill();
    ctx.fillStyle = '#d8c4a4';
    traceRound(ctx, 7 + seatW + gap, seatY + 1, Math.min(10, seatW * 0.5), Math.max(4, seatH * 0.55), 2);
    ctx.fill();
  }
}

function paintSofa(ctx, world, prop) {
  const back = backDirection(world, prop);
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 2;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 4;
  ctx.save();
  if (back === 'north') {
    ctx.translate(x, y);
    paintSofaLocal(ctx, w, h);
  } else if (back === 'south') {
    ctx.translate(x, y + h);
    ctx.scale(1, -1);
    paintSofaLocal(ctx, w, h);
  } else if (back === 'west') {
    ctx.transform(0, 1, 1, 0, x, y);
    paintSofaLocal(ctx, h, w);
  } else {
    ctx.transform(0, 1, -1, 0, x + w, y);
    paintSofaLocal(ctx, h, w);
  }
  ctx.restore();
}

function paintPiano(ctx, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 2;
  const L = prop.w * TILE - 4;
  const W = prop.h * TILE - 4;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x + L * 0.5, y + W * 0.62, L * 0.46, W * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + L * 0.36, y + 5);
  ctx.lineTo(x + L - 6, y + 7);
  ctx.lineTo(x + L - 6, y + W - 16);
  ctx.quadraticCurveTo(x + L * 0.42, y + W - 1, x + 16, y + W * 0.58);
  ctx.quadraticCurveTo(x + 1, y + W * 0.22, x + L * 0.36, y + 5);
  ctx.closePath();
  const body = ctx.createLinearGradient(x, y, x + L, y + W);
  body.addColorStop(0, '#4a4a52');
  body.addColorStop(0.28, '#1a1a20');
  body.addColorStop(1, '#070708');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + L * 0.4, y + 11);
  ctx.lineTo(x + L * 0.72, y + 13);
  ctx.lineTo(x + L * 0.68, y + W * 0.58);
  ctx.quadraticCurveTo(x + L * 0.36, y + W * 0.66, x + 20, y + W * 0.48);
  ctx.quadraticCurveTo(x + 12, y + 18, x + L * 0.4, y + 11);
  ctx.closePath();
  ctx.fillStyle = '#2a2118';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 190, 120, 0.8)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 24 + i * 3.5, y + W * 0.42);
    ctx.lineTo(x + L * 0.58, y + 16 + i * 3);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + L * 0.42, y + 8);
  ctx.lineTo(x + L * 0.7, y + 10);
  ctx.stroke();
  const kx = x + L - 15;
  const ky = y + 9;
  const kh = W - 24;
  ctx.fillStyle = '#f7f4ee';
  ctx.fillRect(kx, ky, 11, kh);
  const whites = 7;
  const wh = kh / whites;
  ctx.strokeStyle = '#c9c2b6';
  ctx.lineWidth = 1;
  for (let i = 0; i < whites; i += 1) ctx.strokeRect(kx, ky + i * wh, 11, wh);
  ctx.fillStyle = '#141414';
  for (let i = 0; i < whites - 1; i += 1) {
    if (i % 7 === 2 || i % 7 === 6) continue;
    ctx.fillRect(kx + 4, ky + (i + 0.55) * wh, 7, wh * 0.5);
  }
  for (const [lx, ly] of [[x + 18, y + W * 0.55], [x + L * 0.5, y + 16], [x + L * 0.55, y + W - 14]]) {
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(lx, ly, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0c27a';
    ctx.beginPath();
    ctx.arc(lx, ly, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sameChar(world, prop, col, row) {
  const cell = at(world, col, row);
  return cell?.char === prop.char;
}

function paintReception(ctx, world, prop) {
  for (const cell of cellsOf(world, prop)) {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x + 2, y + 4, TILE - 2, TILE - 2);
    const top = ctx.createLinearGradient(x, y, x + TILE, y + TILE);
    top.addColorStop(0, '#f8f4ec');
    top.addColorStop(1, '#e4d9c8');
    ctx.fillStyle = top;
    ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
    ctx.strokeStyle = 'rgba(140, 130, 110, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 10);
    ctx.quadraticCurveTo(x + 16, y + 20, x + 28, y + 12);
    ctx.stroke();
    ctx.fillStyle = '#b7aa96';
    if (!sameChar(world, prop, cell.col, cell.row - 1)) ctx.fillRect(x + 1, y + 1, TILE - 2, 4);
    if (!sameChar(world, prop, cell.col, cell.row + 1)) ctx.fillRect(x + 1, y + TILE - 5, TILE - 2, 4);
    if (!sameChar(world, prop, cell.col - 1, cell.row)) ctx.fillRect(x + 1, y + 1, 4, TILE - 2);
    if (!sameChar(world, prop, cell.col + 1, cell.row)) ctx.fillRect(x + TILE - 5, y + 1, 4, TILE - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x + 7, y + 7, 16, 2);
  }
  const bookX = (prop.col + 2) * TILE + 6;
  const bookY = prop.row * TILE + 8;
  ctx.fillStyle = '#6e2438';
  ctx.fillRect(bookX, bookY, 18, 14);
  ctx.fillStyle = '#f7f3ea';
  ctx.fillRect(bookX + 1, bookY + 1, 8, 12);
  ctx.fillRect(bookX + 10, bookY + 1, 7, 12);
  ctx.strokeStyle = 'rgba(40, 40, 50, 0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(bookX + 2, bookY + 3 + i * 2.4);
    ctx.lineTo(bookX + 8, bookY + 3 + i * 2.4);
    ctx.stroke();
  }
  const bellX = bookX + 28;
  const bellY = bookY + 8;
  ctx.fillStyle = '#8a6a28';
  ctx.beginPath();
  ctx.ellipse(bellX, bellY + 3, 6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0d78a';
  ctx.beginPath();
  ctx.arc(bellX, bellY, 5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#fff6d4';
  ctx.beginPath();
  ctx.arc(bellX - 1.5, bellY - 1, 1.4, 0, Math.PI * 2);
  ctx.fill();
  const monX = bellX + 16;
  ctx.fillStyle = '#1c242c';
  traceRound(ctx, monX, bookY, 16, 12, 2);
  ctx.fill();
  ctx.fillStyle = '#9fd7c8';
  ctx.fillRect(monX + 2, bookY + 2, 12, 7);
  ctx.fillStyle = '#d8dee4';
  ctx.fillRect(monX + 5, bookY + 10, 6, 2);
}

function paintBar(ctx, world, prop) {
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  groundShadow(ctx, x, y, w, h, 0.3);
  const wood = ctx.createLinearGradient(x, y, x, y + h);
  wood.addColorStop(0, '#4a301c');
  wood.addColorStop(1, '#2a1a10');
  ctx.fillStyle = wood;
  ctx.fillRect(x + 2, y + 4, w - 4, h - 6);
  const top = ctx.createLinearGradient(x, y, x + w, y + h);
  top.addColorStop(0, '#f4efe6');
  top.addColorStop(1, '#d9d0c4');
  ctx.fillStyle = top;
  ctx.fillRect(x + 4, y + 2, w - 8, h * 0.46);
  ctx.strokeStyle = 'rgba(120, 110, 90, 0.4)';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 8);
  ctx.quadraticCurveTo(x + w * 0.4, y + 14, x + w * 0.7, y + 7);
  ctx.stroke();
  ctx.strokeStyle = '#c6a15a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h - 6);
  ctx.lineTo(x + w - 8, y + h - 6);
  ctx.stroke();
  const bottles = [
    '#c45a20', '#1f6b3a', '#d8d2c6', '#7a1e2e', '#d8a84a', '#204060', '#e8e4dc', '#3a6a30',
  ];
  for (let i = 0; i < 8; i += 1) {
    const bx = x + 10 + i * ((w - 24) / 8);
    const bh = 8 + hash01(prop.col, i, 3) * 6;
    ctx.fillStyle = bottles[i];
    traceRound(ctx, bx, y - bh + 8, 5, bh, 1.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(bx + 1, y - bh + 10, 1.2, bh * 0.45);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(bx + 1, y - bh + 6, 3, 2);
  }
  for (const col of [32, 33]) {
    const gx = col * TILE + 10;
    const gy = y + h - 8;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(gx, gy, 4, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 220, 140, 0.85)';
    ctx.beginPath();
    ctx.ellipse(gx, gy + 1, 3.2, 1.6, 0, 0, Math.PI);
    ctx.fill();
  }
  for (let col = prop.col + 1; col < prop.col + prop.w; col += 2) {
    const seat = at(world, col, prop.row + prop.h);
    if (!seat || seat.blocksMove) continue;
    const sx = col * TILE + TILE / 2;
    const sy = (prop.row + prop.h) * TILE + 10;
    ctx.fillStyle = '#3a2418';
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4228';
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintTrolley(ctx, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 4;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 8;
  groundShadow(ctx, x, y, w, h, 0.3);
  ctx.strokeStyle = '#c6a15a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 4, w - 4, h - 6);
  ctx.fillStyle = '#8d96a0';
  ctx.beginPath();
  ctx.arc(x + 8, y + h - 2, 4, 0, Math.PI * 2);
  ctx.arc(x + w - 8, y + h - 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c2228';
  ctx.beginPath();
  ctx.arc(x + 8, y + h - 2, 1.6, 0, Math.PI * 2);
  ctx.arc(x + w - 8, y + h - 2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a243c';
  traceRound(ctx, x + 6, y + 2, 18, 12, 2);
  ctx.fill();
  ctx.fillStyle = '#d8c4a0';
  traceRound(ctx, x + 22, y + 6, 16, 10, 2);
  ctx.fill();
  ctx.fillStyle = '#1c2430';
  traceRound(ctx, x + 14, y + 8, 14, 9, 2);
  ctx.fill();
  ctx.strokeStyle = '#e6c56a';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 8, y + 4, 14, 8);
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(x + w - 8, y - 2, 2, 10);
}

/** Sofas, piano, desk, bar, trolley, and the dining-room tables. */
export function paintFurniture(ctx, world) {
  if (world.id === 2) {
    for (const prop of world.props) {
      if (prop.char === 'C') paintSofa(ctx, world, prop);
      if (prop.char === 'G') paintPiano(ctx, prop);
      if (prop.char === 'A') paintReception(ctx, world, prop);
      if (prop.char === 'B') paintBar(ctx, world, prop);
      if (prop.char === 'H') paintTrolley(ctx, prop);
    }
  }
  if (world.id === 3) paintDiningTables(ctx, world);
}

function paintDiningTables(ctx, world) {
  const spots = [[5, 16], [12, 18], [9, 14], [16, 15]];
  for (const [col, row] of spots) {
    const cell = at(world, col, row);
    if (!cell || cell.kind === 'wall' || cell.blocksMove) continue;
    const cx = (col + 0.5) * TILE;
    const cy = (row + 0.5) * TILE;
    for (const [dx, dy] of [[0, -15], [15, 0], [0, 15], [-15, 0]]) {
      ctx.fillStyle = '#3f2c22';
      traceRound(ctx, cx + dx - 5, cy + dy - 4, 10, 9, 2);
      ctx.fill();
      ctx.fillStyle = '#8d6848';
      ctx.fillRect(cx + dx - 3, cy + dy - 2, 6, 4);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 3, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    const top = ctx.createRadialGradient(cx - 3, cy - 4, 2, cx, cy, 12);
    top.addColorStop(0, '#f0e0c8');
    top.addColorStop(1, '#a67c52');
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#5c3e28';
    ctx.stroke();
    ctx.fillStyle = '#f7f4ee';
    ctx.beginPath();
    ctx.arc(cx, cy + 1, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2d48a';
    ctx.fillRect(cx - 1, cy - 8, 2, 5);
    ctx.fillStyle = '#ffb04a';
    ctx.beginPath();
    ctx.arc(cx, cy - 9, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
