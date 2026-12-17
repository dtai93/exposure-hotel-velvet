import { TILE, at, hash01 } from './material-floors.js';
import { traceRound, groundShadow } from './prop-painter.js';

const TOWEL = ['#e23d6e', '#14a89a', '#e2b23a', '#6d8cff'];

function cellsOf(world, prop) {
  const cells = [];
  for (let row = prop.row; row < prop.row + prop.h; row += 1) {
    for (let col = prop.col; col < prop.col + prop.w; col += 1) {
      if (at(world, col, row)?.char === prop.char) cells.push(at(world, col, row));
    }
  }
  return cells;
}

function paintLounger(ctx, prop, index) {
  const towel = TOWEL[index % TOWEL.length];
  const cx = (prop.col + prop.w / 2) * TILE;
  const cy = (prop.row + prop.h / 2) * TILE;
  const length = Math.max(prop.w, prop.h) * TILE - 8;
  ctx.save();
  ctx.translate(cx, cy);
  if (prop.h > prop.w) ctx.rotate(Math.PI / 2);
  groundShadow(ctx, -length / 2, -8, length, 16, 0.28);
  ctx.fillStyle = '#6a4a30';
  traceRound(ctx, -length / 2, -9, length, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#c4a07a';
  ctx.fillRect(-length / 2 + 2, -7, 4, 14);
  ctx.fillRect(length / 2 - 6, -7, 4, 14);
  ctx.fillStyle = '#f7f4ee';
  traceRound(ctx, -length / 2 + 6, -7, length - 12, 14, 3);
  ctx.fill();
  ctx.save();
  traceRound(ctx, -length / 2 + 18, -7, length - 26, 14, 2);
  ctx.clip();
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 ? towel : '#fbfaf6';
    ctx.fillRect(-length / 2 + 18 + i * ((length - 26) / 8), -8, (length - 26) / 8 + 0.6, 16);
  }
  ctx.restore();
  ctx.fillStyle = towel;
  traceRound(ctx, -length / 2 + 6, -6.5, 14, 13, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-length / 2 + 9, -4, 6, 2);
  if (index % 3 === 0) {
    ctx.strokeStyle = 'rgba(20,20,24,0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(length / 2 - 16, 0, 4.2, 2.2, 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function paintUmbrella(ctx, prop, index) {
  const towel = TOWEL[index % TOWEL.length];
  const cx = (prop.col + prop.w / 2) * TILE;
  const cy = (prop.row + prop.h / 2) * TILE - 2;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + 3, cy + 6, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 ? towel : '#fff8ee';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 18, (i / 8) * Math.PI * 2 - 0.02, ((i + 1) / 8) * Math.PI * 2 + 0.02);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,40,20,0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f0d78a';
  ctx.beginPath();
  ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7048';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 2);
  ctx.lineTo(cx, cy + 16);
  ctx.stroke();
}

function paintCabana(ctx, world, prop) {
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  const east = prop.col > 20;
  const stripe = east ? '#ff4f96' : '#3146a0';
  const cream = east ? '#fff3ea' : '#f6f3ea';
  groundShadow(ctx, x + 2, y + 4, w, h, 0.32);
  for (const [px, py] of [[x + 3, y + 3], [x + w - 8, y + 3], [x + 3, y + h - 10], [x + w - 8, y + h - 10]]) {
    ctx.fillStyle = '#d9c4a4';
    ctx.fillRect(px, py, 5, 6);
    ctx.fillStyle = '#8a6844';
    ctx.fillRect(px + 3, py, 2, 6);
  }
  const roofH = h * 0.56;
  ctx.save();
  traceRound(ctx, x + 2, y + 2, w - 4, roofH, 4);
  ctx.clip();
  const bands = 8;
  for (let i = 0; i < bands; i += 1) {
    ctx.fillStyle = i % 2 ? stripe : cream;
    ctx.fillRect(x + (w * i) / bands, y, w / bands + 0.8, h);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x, y + 3, w, 3);
  ctx.restore();
  ctx.strokeStyle = '#e6c56a';
  ctx.lineWidth = 1.6;
  traceRound(ctx, x + 2, y + 2, w - 4, roofH, 4);
  ctx.stroke();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(x + 4, y + roofH - 2, w - 8, h - roofH - 2);
  ctx.fillStyle = '#f7f4ee';
  traceRound(ctx, x + 20, y + roofH + 1, w - 40, h - roofH - 8, 3);
  ctx.fill();
  ctx.fillStyle = east ? '#ffd0e4' : '#e6eaf8';
  ctx.fillRect(x + 4, y + roofH - 4, 16, h - roofH);
  ctx.fillRect(x + w - 20, y + roofH - 4, 16, h - roofH);
  ctx.fillStyle = east ? '#ff4f96' : '#3146a0';
  ctx.fillRect(x + 4, y + roofH - 4, 4, h - roofH);
  ctx.fillRect(x + w - 8, y + roofH - 4, 4, h - roofH);
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(x + 6, y + roofH - 2, w - 12, 2);
}

function paintPalm(ctx, col, row) {
  const cx = (col + 0.5) * TILE;
  const cy = (row + 0.58) * TILE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + 12, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5c4030';
  traceRound(ctx, cx - 11, cy + 4, 22, 12, 2);
  ctx.fill();
  ctx.fillStyle = '#c4a07a';
  ctx.fillRect(cx - 11, cy + 4, 22, 2);
  ctx.fillStyle = '#6a4e32';
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  const colors = ['#0d4a2c', '#1c7a48', '#3aaa62'];
  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2 + hash01(col, row, i) * 0.2;
    const len = 13 + hash01(col, i, 3) * 5;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * 3, cy - 2 + Math.sin(angle) * 2);
    ctx.rotate(angle);
    ctx.fillStyle = colors[i % 3];
    ctx.beginPath();
    ctx.ellipse(len * 0.45, 0, len * 0.5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function paintStool(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(x + 1, y + 6, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e4e8ec';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + 5);
  ctx.lineTo(x, y - 1);
  ctx.moveTo(x - 6, y + 5);
  ctx.lineTo(x - 3, y);
  ctx.moveTo(x + 6, y + 5);
  ctx.lineTo(x + 3, y);
  ctx.stroke();
  ctx.fillStyle = '#f7f4ee';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c2a888';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#e7d3b0';
  ctx.beginPath();
  ctx.ellipse(x - 2, y - 2, 3, 1.4, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function paintBottle(ctx, x, y, color, tall) {
  ctx.fillStyle = color;
  traceRound(ctx, x, y, 3.4, tall, 1);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(x + 0.5, y + 1, 0.9, tall - 3);
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(x + 0.8, y - 2, 1.8, 2.4);
}

function paintPoolBar(ctx, world, prop) {
  const cells = cellsOf(world, prop);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  for (const cell of cells) ctx.fillRect(cell.col * TILE + 1, cell.row * TILE + 4, TILE, TILE);
  ctx.fillStyle = '#2a1a10';
  for (const cell of cells) ctx.fillRect(cell.col * TILE, cell.row * TILE + 3, TILE + 0.5, TILE - 2);
  for (const cell of cells) {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    let left = x;
    let top = y;
    let right = x + TILE;
    let bottom = y + TILE;
    if (at(world, cell.col - 1, cell.row)?.char !== 'A') left += 3;
    if (at(world, cell.col + 1, cell.row)?.char !== 'A') right -= 3;
    if (at(world, cell.col, cell.row - 1)?.char !== 'A') top += 3;
    if (at(world, cell.col, cell.row + 1)?.char !== 'A') bottom -= 3;
    const marble = ctx.createLinearGradient(left, top, right, bottom);
    marble.addColorStop(0, '#fbf8f2');
    marble.addColorStop(1, '#ddd4c6');
    ctx.fillStyle = marble;
    ctx.fillRect(left, top, right - left, bottom - top);
    if (at(world, cell.col, cell.row - 1)?.char !== 'A') {
      ctx.fillStyle = '#ff4f96';
      ctx.fillRect(left, top, right - left, 2);
    }
  }
  const colors = ['#7a1e3a', '#f2f2f4', '#1d6a4a', '#e2b23a', '#16324a', '#f2f2f4', '#7a1e3a'];
  const bx = (prop.col + 1) * TILE + 4;
  const by = prop.row * TILE + 8;
  colors.forEach((color, i) => paintBottle(ctx, bx + i * 14, by + (i % 2) * 3, color, 10 + (i % 3) * 2));
  for (const [col, row] of [[27, 14], [29, 14], [31, 14], [28, 17], [30, 17]]) {
    paintStool(ctx, col * TILE + TILE / 2, row * TILE + 10);
  }
}

function paintTubRim(ctx, world, prop) {
  for (const cell of cellsOf(world, prop)) {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    const stone = ctx.createLinearGradient(x, y, x + TILE, y + TILE);
    stone.addColorStop(0, '#d7c4a8');
    stone.addColorStop(1, '#8d7356');
    ctx.fillStyle = stone;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = '#3a2c22';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(x + 3, y + 3, 10, 2);
    for (const [dc, dr, rx, ry, rw, rh] of [
      [0, -1, x, y, TILE, 5],
      [0, 1, x, y + TILE - 5, TILE, 5],
      [-1, 0, x, y, 5, TILE],
      [1, 0, x + TILE - 5, y, 5, TILE],
    ]) {
      if (at(world, cell.col + dc, cell.row + dr)?.kind !== 'water') continue;
      ctx.fillStyle = '#1f7f8c';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(rx, ry, Math.min(rw, 2), Math.min(rh, 2));
    }
  }
  const towelX = (prop.col + 1) * TILE + 2;
  const towelY = prop.row * TILE + 6;
  ctx.fillStyle = '#f7f4ee';
  traceRound(ctx, towelX, towelY, 22, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#e23d6e';
  ctx.fillRect(towelX, towelY + 4, 22, 3);
  ctx.fillStyle = '#f7f4ee';
  traceRound(ctx, towelX + 26, towelY + 2, 18, 10, 4);
  ctx.fill();
  ctx.fillStyle = '#14a89a';
  ctx.fillRect(towelX + 26, towelY + 5, 18, 3);
  const bx = (prop.col + prop.w - 1) * TILE + 16;
  const by = (prop.row + 1) * TILE + 8;
  ctx.fillStyle = '#c5ced4';
  ctx.beginPath();
  ctx.ellipse(bx, by, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f7f8';
  ctx.beginPath();
  ctx.ellipse(bx - 2, by - 1, 3, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16324a';
  ctx.fillRect(bx - 2, by - 10, 4, 8);
}

function paintSpeaker(ctx, x, y) {
  groundShadow(ctx, x, y, 26, 30, 0.4);
  const body = ctx.createLinearGradient(x, y, x + 26, y);
  body.addColorStop(0, '#2a2e34');
  body.addColorStop(0.5, '#121418');
  body.addColorStop(1, '#2a2e34');
  traceRound(ctx, x, y, 26, 30, 3);
  ctx.fillStyle = body;
  ctx.fill();
  for (const [cy, r] of [[11, 7], [22, 4]]) {
    ctx.fillStyle = '#0a0c10';
    ctx.beginPath();
    ctx.arc(x + 13, y + cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a4048';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#1a1e24';
    ctx.beginPath();
    ctx.arc(x + 13, y + cy, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintDanceFloor(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.char !== ',') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      const pink = (cell.col + cell.row) % 2 === 0;
      ctx.fillStyle = '#100814';
      ctx.fillRect(x, y, TILE, TILE);
      const glow = ctx.createRadialGradient(x + 16, y + 14, 2, x + 16, y + 16, 18);
      glow.addColorStop(0, pink ? '#ff8ac8' : '#9af6ff');
      glow.addColorStop(1, pink ? '#9a2060' : '#146888');
      ctx.fillStyle = glow;
      traceRound(ctx, x + 3, y + 3, TILE - 6, TILE - 6, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}

function paintDj(ctx, world) {
  paintSpeaker(ctx, 3 * TILE + 1, 16 * TILE - 2);
  paintSpeaker(ctx, 4 * TILE + 4, 16 * TILE - 2);
  const x = 2 * TILE + 4;
  const y = 17 * TILE + 6;
  groundShadow(ctx, x, y, 92, 20, 0.3);
  ctx.fillStyle = '#1a1c22';
  traceRound(ctx, x, y, 92, 20, 3);
  ctx.fill();
  for (const [dx, color] of [[22, '#ff4f96'], [62, '#3de2ff']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + dx, y + 10, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#0c0e14';
    ctx.beginPath();
    ctx.arc(x + dx, y + 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff4f96';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(x + 40, y + 4 + i * 3, 8 + (i % 3) * 3, 1.4);
}

function paintLadder(ctx, col, row, axis, flip) {
  ctx.save();
  ctx.translate(col * TILE + TILE / 2, row * TILE + TILE / 2);
  if (flip) ctx.scale(axis === 'h' ? -1 : 1, axis === 'v' ? -1 : 1);
  ctx.strokeStyle = '#e8eef2';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (axis === 'h') {
    ctx.moveTo(-10, -8);
    ctx.lineTo(14, -8);
    ctx.moveTo(-10, 8);
    ctx.lineTo(14, 8);
    ctx.moveTo(-2, -8);
    ctx.lineTo(-2, 8);
    ctx.moveTo(6, -8);
    ctx.lineTo(6, 8);
  } else {
    ctx.moveTo(-8, -10);
    ctx.lineTo(-8, 14);
    ctx.moveTo(8, -10);
    ctx.lineTo(8, 14);
    ctx.moveTo(-8, -2);
    ctx.lineTo(8, -2);
    ctx.moveTo(-8, 6);
    ctx.lineTo(8, 6);
  }
  ctx.stroke();
  ctx.restore();
}

function paintRail(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'glass') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      ctx.fillStyle = '#d5dee4';
      ctx.fillRect(x, y, TILE, 3);
      ctx.fillStyle = '#7e9098';
      ctx.fillRect(x, y + 3, TILE, 1.4);
      ctx.fillStyle = '#f4f8fa';
      ctx.fillRect(x + TILE / 2 - 1.6, y, 3.2, 14);
      ctx.fillStyle = '#9aa8b0';
      ctx.fillRect(x + TILE / 2 - 1.6, y, 1, 14);
    }
  }
}

function paintWires(ctx) {
  ctx.strokeStyle = '#2a241c';
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  for (const row of [2, 13]) {
    const cols = [6, 10, 14, 18, 22, 26, 30, 34];
    ctx.beginPath();
    cols.forEach((col, i) => {
      const x = col * TILE + TILE / 2;
      const y = row * TILE + 3;
      if (i === 0) ctx.moveTo(x, y);
      else {
        const prev = cols[i - 1] * TILE + TILE / 2;
        ctx.quadraticCurveTo((prev + x) / 2, y + 8, x, y);
      }
    });
    ctx.stroke();
    ctx.fillStyle = '#f0d8b0';
    for (const col of cols) {
      ctx.beginPath();
      ctx.arc(col * TILE + TILE / 2, row * TILE + 3, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintSignBoard(ctx) {
  const x = 14 * TILE + 8;
  const y = 5;
  const w = 12 * TILE - 16;
  ctx.fillStyle = '#160818';
  traceRound(ctx, x, y, w, 22, 3);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#ff4fd8';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(155, 107, 255, 0.85)';
  ctx.stroke();
}

function paintNoDive(ctx, col, row) {
  const x = col * TILE + 8;
  const y = row * TILE + 10;
  ctx.save();
  ctx.translate(x + 8, y + 8);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#c4323a';
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 12);
  ctx.lineTo(x + 13, y + 4);
  ctx.stroke();
}

function paintDeckExtras(ctx, world) {
  paintDanceFloor(ctx, world);
  paintWires(ctx);
  paintSignBoard(ctx);
  for (const prop of world.props) {
    if (prop.char === 'A') paintPoolBar(ctx, world, prop);
    if (prop.char === 'H') paintTubRim(ctx, world, prop);
  }
  paintDj(ctx, world);
  paintLadder(ctx, 5, 7, 'h', false);
  paintLadder(ctx, 34, 7, 'h', true);
  paintLadder(ctx, 19, 12, 'v', true);
  paintNoDive(ctx, 4, 5);
  paintNoDive(ctx, 35, 5);
  paintRail(ctx, world);
}

/** Level 4 resort furniture: loungers, cabanas, bar, tub, DJ deck. */
export function paintRooftop(ctx, world) {
  if (world.id !== 4) return;
  let lounger = 0;
  for (const prop of world.props) {
    if (prop.char !== 'C') continue;
    paintLounger(ctx, prop, lounger);
    if (lounger % 2 === 0) paintUmbrella(ctx, prop, lounger);
    lounger += 1;
  }
  for (const prop of world.props) {
    if (prop.char === 'B') paintCabana(ctx, world, prop);
  }
  for (const line of world.tiles) {
    for (const cell of line) if (cell.char === 'p') paintPalm(ctx, cell.col, cell.row);
  }
  paintDeckExtras(ctx, world);
}
