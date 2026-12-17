import { TILE, at } from './material-floors.js';
import { traceRound, groundShadow } from './prop-painter.js';
import { paintArmoire, paintDrape } from './prop-painter-hiding.js';

function paintBloom(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.arc(x - 0.8, y - 0.8, 1.1, 0, Math.PI * 2);
  ctx.fill();
}

function paintConsole(ctx, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 9;
  groundShadow(ctx, x, y, 28, 14, 0.3);
  ctx.fillStyle = '#3a2418';
  traceRound(ctx, x, y, 28, 14, 2);
  ctx.fill();
  const top = ctx.createLinearGradient(x, y, x, y + 14);
  top.addColorStop(0, '#6a4630');
  top.addColorStop(1, '#3a2418');
  ctx.fillStyle = top;
  ctx.fillRect(x + 2, y + 2, 24, 8);
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(x + 2, y + 2, 24, 1);
  ctx.fillStyle = '#1a120e';
  for (const dx of [3, 22]) ctx.fillRect(x + dx, y + 10, 2, 5);
  ctx.fillStyle = '#f4efe6';
  ctx.beginPath();
  ctx.ellipse(x + 14, y + 3, 4.2, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8cfc2';
  ctx.fillRect(x + 12.6, y - 2, 2.6, 5);
  paintBloom(ctx, x + 10, y - 4, '#f4e4ec');
  paintBloom(ctx, x + 15, y - 6, '#c43858');
  paintBloom(ctx, x + 18, y - 3, '#f0d78a');
  ctx.fillStyle = '#1c6a40';
  ctx.beginPath();
  ctx.ellipse(x + 14, y - 1, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintServiceCart(ctx, prop) {
  const x = prop.col * TILE + 3;
  const y = prop.row * TILE + 4;
  groundShadow(ctx, x, y, 26, 24, 0.32);
  ctx.fillStyle = '#f7f4ee';
  traceRound(ctx, x, y + 2, 26, 18, 2);
  ctx.fill();
  ctx.strokeStyle = '#e0d6c8';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#d8dee4';
  ctx.beginPath();
  ctx.ellipse(x + 13, y + 10, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const dome = ctx.createRadialGradient(x + 11, y + 8, 1, x + 13, y + 10, 7);
  dome.addColorStop(0, '#ffffff');
  dome.addColorStop(0.45, '#d5dee6');
  dome.addColorStop(1, '#8a98a4');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.ellipse(x + 13, y + 9, 6.2, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4d27a';
  ctx.fillRect(x + 12.2, y + 4, 1.6, 3);
  ctx.fillStyle = '#1c2430';
  ctx.beginPath();
  ctx.arc(x + 6, y + 22, 2.2, 0, Math.PI * 2);
  ctx.arc(x + 20, y + 22, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9a3048';
  ctx.fillRect(x + 20, y + 6, 3, 5);
}

function paintIceMachine(ctx, prop) {
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  groundShadow(ctx, x, y, w, h, 0.35);
  const steel = ctx.createLinearGradient(x, y, x, y + h);
  steel.addColorStop(0, '#f5f8fa');
  steel.addColorStop(0.5, '#c5ced6');
  steel.addColorStop(1, '#8b969e');
  ctx.fillStyle = steel;
  traceRound(ctx, x + 2, y + 1, w - 4, h - 3, 3);
  ctx.fill();
  ctx.strokeStyle = '#5c676e';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#1a3a44';
  traceRound(ctx, x + 18, y + 6, w - 36, h - 14, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 240, 255, 0.85)';
  for (const [dx, dy] of [[24, 10], [36, 12], [48, 9], [30, 16], [44, 16], [56, 14]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3de2ff';
  ctx.fillRect(x + w / 2 - 6, y + 3, 12, 2);
  ctx.fillStyle = '#243038';
  ctx.fillRect(x + 6, y + h - 6, w - 12, 3);
}

function paintVipLift(ctx, prop) {
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  const cabs = 2;
  const cabW = w / cabs;
  for (let i = 0; i < cabs; i += 1) {
    const cx = x + i * cabW;
    const brass = ctx.createLinearGradient(cx, y, cx + cabW, y);
    brass.addColorStop(0, '#f3e0b0');
    brass.addColorStop(0.48, '#c4964a');
    brass.addColorStop(1, '#7a5424');
    ctx.fillStyle = brass;
    ctx.fillRect(cx + 2, y + 1, cabW - 4, h - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let s = 8; s < h - 4; s += 3) ctx.fillRect(cx + 5, y + s, cabW - 10, 1);
    ctx.fillStyle = '#2a1c0c';
    ctx.fillRect(cx + cabW / 2 - 1, y + 8, 2, h - 14);
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(cx + 5, y + 2, cabW - 10, 6);
    ctx.fillStyle = '#ffb45a';
    ctx.font = '700 7px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('12', cx + cabW / 2, y + 5);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x, y, w, 3);
}

function paintRug(ctx, col, row, cols, rows) {
  const x = col * TILE + 3;
  const y = row * TILE + 3;
  const w = cols * TILE - 6;
  const h = rows * TILE - 6;
  ctx.fillStyle = '#6a2840';
  traceRound(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = '#e6c56a';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
}

function paintGuestBed(ctx, col, row, cols, rows, south) {
  const x = col * TILE + 2;
  const y = row * TILE + 2;
  const w = cols * TILE - 4;
  const h = rows * TILE - 4;
  groundShadow(ctx, x, y, w, h, 0.3);
  ctx.fillStyle = '#4a3020';
  traceRound(ctx, x, y, w, h, 3);
  ctx.fill();
  const board = south ? y + h - 9 : y;
  ctx.fillStyle = '#2c1a12';
  ctx.fillRect(x + 1, board, w - 2, 9);
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(x + 3, board + (south ? 6 : 1.5), w - 6, 1.4);
  const dy = south ? y + 2 : y + 11;
  ctx.fillStyle = '#f7f4ee';
  traceRound(ctx, x + 3, dy, w - 6, h - 14, 2);
  ctx.fill();
  ctx.fillStyle = '#e7dfd4';
  ctx.fillRect(x + 4, dy + (south ? 2 : h - 20), w - 8, 4);
  const py = south ? y + h - 20 : y + 12;
  ctx.fillStyle = '#ffffff';
  traceRound(ctx, x + 4, py, w * 0.42, 7, 2);
  ctx.fill();
  traceRound(ctx, x + w * 0.52, py, w * 0.4, 7, 2);
  ctx.fill();
}

function paintStand(ctx, col, row) {
  const x = col * TILE + 8;
  const y = row * TILE + 6;
  ctx.fillStyle = '#3a2418';
  traceRound(ctx, x, y + 10, 16, 12, 2);
  ctx.fill();
  ctx.fillStyle = '#5c4030';
  ctx.fillRect(x + 1, y + 10, 14, 2);
  ctx.fillStyle = '#c9a15a';
  ctx.fillRect(x + 7, y + 6, 2, 6);
  ctx.fillStyle = '#f0d8a0';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 5, 6, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6d4';
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 4, 2, 1, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintWritingDesk(ctx, col, row) {
  const x = col * TILE + 2;
  const y = row * TILE + 8;
  ctx.fillStyle = '#3a2418';
  traceRound(ctx, x, y, 36, 16, 2);
  ctx.fill();
  ctx.fillStyle = '#1e4a32';
  ctx.fillRect(x + 4, y + 3, 22, 10);
  ctx.fillStyle = '#f7f4ee';
  ctx.fillRect(x + 6, y + 4, 14, 8);
  ctx.strokeStyle = 'rgba(40,40,50,0.4)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 6 + i * 2);
    ctx.lineTo(x + 18, y + 6 + i * 2);
    ctx.stroke();
  }
}

function paintChair(ctx, col, row) {
  const x = (col + 0.5) * TILE;
  const y = (row + 0.5) * TILE;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 1, y + 6, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e4a38';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f7a58';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 5.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e6c56a';
  ctx.lineWidth = 0.8;
  ctx.stroke();
}

function paintChaise(ctx, col, row, cols) {
  const x = col * TILE + 2;
  const y = row * TILE + 8;
  const w = cols * TILE - 6;
  groundShadow(ctx, x, y, w, 16, 0.26);
  ctx.fillStyle = '#d9c7b0';
  traceRound(ctx, x, y, w, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#f7f1e8';
  traceRound(ctx, x + 3, y + 3, w * 0.7, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#6a2840';
  traceRound(ctx, x + w - 14, y + 2, 12, 12, 3);
  ctx.fill();
}

function paintPoolCoping(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'water') continue;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = at(world, cell.col + dc, cell.row + dr);
        if (!next || next.kind === 'water' || next.kind === 'wall') continue;
        const x = next.col * TILE;
        const y = next.row * TILE;
        ctx.fillStyle = '#d9d0c2';
        if (dr === -1) ctx.fillRect(x, y + TILE - 5, TILE, 5);
        if (dr === 1) ctx.fillRect(x, y, TILE, 5);
        if (dc === -1) ctx.fillRect(x + TILE - 5, y, 5, TILE);
        if (dc === 1) ctx.fillRect(x, y, 5, TILE);
      }
    }
  }
}

function paintVipRooms(ctx, world) {
  paintRug(ctx, 12, 1, 4, 2);
  paintGuestBed(ctx, 13, 1, 2, 2, false);
  paintStand(ctx, 15, 1);
  paintWritingDesk(ctx, 9, 3);
  paintChair(ctx, 14, 3);

  paintRug(ctx, 17, 1, 3, 2);
  paintGuestBed(ctx, 17, 1, 2, 2, false);
  paintStand(ctx, 23, 1);
  paintWritingDesk(ctx, 21, 3);
  paintChair(ctx, 18, 3);

  paintRug(ctx, 28, 1, 4, 2);
  paintGuestBed(ctx, 29, 1, 2, 2, false);
  paintStand(ctx, 31, 1);
  paintWritingDesk(ctx, 25, 3);
  paintChair(ctx, 30, 3);

  paintRug(ctx, 1, 11, 6, 3);
  paintGuestBed(ctx, 2, 12, 3, 2, true);
  paintStand(ctx, 1, 12);
  paintStand(ctx, 5, 12);
  paintWritingDesk(ctx, 1, 9);
  paintChair(ctx, 6, 11);

  paintRug(ctx, 9, 11, 6, 3);
  paintGuestBed(ctx, 9, 12, 3, 2, true);
  paintStand(ctx, 12, 12);
  paintWritingDesk(ctx, 9, 9);
  paintChair(ctx, 11, 10);

  paintRug(ctx, 18, 9, 12, 2);
  paintChaise(ctx, 18, 10, 2);
  paintChaise(ctx, 26, 10, 2);
  paintChair(ctx, 27, 12);
  paintChair(ctx, 29, 12);
  paintPoolCoping(ctx, world);

  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.char === 'w') paintArmoire(ctx, cell.col, cell.row);
      if (cell.char === 'u') paintDrape(ctx, cell.col, cell.row, cell.col < 24 ? 'burgundy' : 'ivory');
    }
  }
}

/** Corridor consoles, carts, ice alcove and the VIP lift. */
export function paintVip(ctx, world) {
  if (world.id !== 5) return;
  for (const prop of world.props) {
    if (prop.char === 'A') paintConsole(ctx, prop);
    if (prop.char === 'B') paintServiceCart(ctx, prop);
    if (prop.char === 'H') paintIceMachine(ctx, prop);
    if (prop.char === 'E') paintVipLift(ctx, prop);
  }
  paintVipRooms(ctx, world);
}
