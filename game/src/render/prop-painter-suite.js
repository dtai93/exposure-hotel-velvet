import { TILE, at } from './material-floors.js';
import { traceRound, groundShadow } from './prop-painter.js';
import { paintArmoire, paintDrapeSpan } from './prop-painter-hiding.js';

function paintRug(ctx, col, row, cols, rows, fill) {
  const x = col * TILE + 4;
  const y = row * TILE + 4;
  const w = cols * TILE - 8;
  const h = rows * TILE - 8;
  ctx.fillStyle = fill;
  traceRound(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#e6c56a';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
}

function paintKingBed(ctx, prop) {
  const x = prop.col * TILE + 3;
  const y = prop.row * TILE + 2;
  const w = prop.w * TILE - 6;
  const h = prop.h * TILE - 4;
  groundShadow(ctx, x, y, w, h, 0.34);
  ctx.fillStyle = '#3a2418';
  traceRound(ctx, x, y, w, h, 4);
  ctx.fill();
  const head = ctx.createLinearGradient(x, y, x, y + 16);
  head.addColorStop(0, '#6a4030');
  head.addColorStop(1, '#2a1810');
  ctx.fillStyle = head;
  traceRound(ctx, x + 2, y + 2, w - 4, 16, 3);
  ctx.fill();
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(x + 8, y + 4, w - 16, 1.6);
  ctx.fillStyle = '#fbfaf6';
  traceRound(ctx, x + 6, y + 20, w - 12, h - 28, 3);
  ctx.fill();
  ctx.fillStyle = '#f3ead8';
  ctx.fillRect(x + w / 2 - 10, y + 22, 20, h - 34);
  ctx.fillStyle = '#ffffff';
  traceRound(ctx, x + 10, y + 18, 28, 12, 3);
  ctx.fill();
  traceRound(ctx, x + w - 40, y + 18, 28, 12, 3);
  ctx.fill();
  ctx.fillStyle = '#f7f4ee';
  traceRound(ctx, x + 18, y + 20, 16, 8, 2);
  ctx.fill();
  traceRound(ctx, x + w - 36, y + 20, 16, 8, 2);
  ctx.fill();
  ctx.fillStyle = '#e7d3b4';
  ctx.fillRect(x + 10, y + h - 16, w - 20, 8);
  ctx.strokeStyle = 'rgba(90,70,50,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 36);
  ctx.quadraticCurveTo(x + w / 2, y + h * 0.7, x + w - 16, y + 40);
  ctx.stroke();
}

function paintBarIsland(ctx, world, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 2;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 6;
  groundShadow(ctx, x, y, w, h + 6, 0.32);
  ctx.fillStyle = '#2a2118';
  traceRound(ctx, x, y + 4, w, h, 4);
  ctx.fill();
  const top = ctx.createLinearGradient(x, y, x + w, y + h);
  top.addColorStop(0, '#fbf8f2');
  top.addColorStop(0.5, '#e7dfd2');
  top.addColorStop(1, '#cfc4b2');
  ctx.fillStyle = top;
  traceRound(ctx, x + 3, y, w - 6, h - 2, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,110,90,0.4)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 6);
  ctx.quadraticCurveTo(x + w * 0.4, y + 14, x + w * 0.7, y + 8);
  ctx.stroke();
  const colors = ['#7a1e3a', '#f2f2f4', '#1d6a4a', '#d4a017', '#16324a'];
  for (let i = 0; i < 8; i += 1) {
    const bx = x + 16 + i * 18;
    if (bx > x + w - 36) break;
    ctx.fillStyle = colors[i % colors.length];
    traceRound(ctx, bx, y + 4, 4, 12, 1);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(bx + 1, y + 2, 2, 3);
  }
  ctx.strokeStyle = 'rgba(180, 220, 230, 0.9)';
  ctx.lineWidth = 1;
  for (const gx of [x + w - 28, x + w - 20]) {
    ctx.beginPath();
    ctx.arc(gx, y + 12, 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  const purse = at(world, 17, 3);
  if (!purse) return;
  const px = 17 * TILE + 4;
  const py = 3 * TILE + 4;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(px + 12, py + 16, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a15a';
  traceRound(ctx, px, py + 6, 26, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#f0d78a';
  ctx.fillRect(px + 2, py + 6, 22, 3);
  ctx.fillStyle = '#fbfaf6';
  traceRound(ctx, px + 4, py, 16, 10, 1);
  ctx.fill();
  ctx.fillStyle = '#1d4e9a';
  ctx.fillRect(px + 5, py + 1, 14, 3);
  ctx.fillStyle = '#e2b48a';
  ctx.fillRect(px + 6, py + 5, 6, 4);
  ctx.fillStyle = '#9a1e2a';
  ctx.font = '700 5px Segoe UI, Arial, sans-serif';
  ctx.fillText('OH', px + 13, py + 8);
}

function paintSofaRun(ctx, x, y, length, depth) {
  groundShadow(ctx, x, y, length, depth, 0.3);
  const cloth = ctx.createLinearGradient(x, y, x, y + depth);
  cloth.addColorStop(0, '#f3e6d4');
  cloth.addColorStop(0.5, '#e4d2ba');
  cloth.addColorStop(1, '#c4ad92');
  ctx.fillStyle = cloth;
  traceRound(ctx, x, y, length, depth, 4);
  ctx.fill();
  ctx.fillStyle = '#b08968';
  traceRound(ctx, x + 1, y + 1, length - 2, depth * 0.38, 3);
  ctx.fill();
  ctx.strokeStyle = '#e6c56a';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 2, y + depth * 0.42, length - 4, depth * 0.5);
  const cushions = Math.max(2, Math.round(length / 28));
  const cw = (length - 8) / cushions;
  for (let i = 0; i < cushions; i += 1) {
    ctx.fillStyle = i % 2 ? '#f7f1e6' : '#eadcc8';
    traceRound(ctx, x + 3 + i * cw, y + depth * 0.46, cw - 2, depth * 0.46, 2);
    ctx.fill();
  }
}

function paintSuitePiano(ctx, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 2;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 4;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.45, y + h * 0.6, w * 0.42, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 6);
  ctx.quadraticCurveTo(x + w * 0.2, y + h * 0.1, x + w * 0.15, y + h * 0.75);
  ctx.quadraticCurveTo(x + w * 0.45, y + h, x + w - 16, y + h * 0.7);
  ctx.lineTo(x + w - 16, y + 10);
  ctx.quadraticCurveTo(x + w * 0.4, y + 2, x + 8, y + 6);
  ctx.closePath();
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#4a4a52');
  body.addColorStop(0.35, '#16161c');
  body.addColorStop(1, '#050506');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 10);
  ctx.quadraticCurveTo(x + w * 0.4, y + 8, x + w * 0.55, y + 14);
  ctx.stroke();
  const kx = x + w - 14;
  ctx.fillStyle = '#f7f4ee';
  ctx.fillRect(kx, y + 8, 12, h - 18);
  ctx.strokeStyle = '#c9c2b6';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 6; i += 1) ctx.strokeRect(kx, y + 8 + i * ((h - 18) / 6), 12, (h - 18) / 6);
  ctx.fillStyle = '#141414';
  for (let i = 0; i < 5; i += 1) {
    if (i === 2) continue;
    ctx.fillRect(kx + 5, y + 12 + i * ((h - 18) / 6), 7, 4);
  }
  ctx.fillStyle = '#e6c56a';
  ctx.beginPath();
  ctx.arc(x + 16, y + h - 12, 2, 0, Math.PI * 2);
  ctx.fill();
}

function paintContractDesk(ctx, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 4;
  const w = prop.w * TILE - 4;
  const h = 24;
  groundShadow(ctx, x, y, w, h, 0.3);
  ctx.fillStyle = '#3a2818';
  traceRound(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.fillStyle = '#fbfaf6';
  traceRound(ctx, x + 8, y + 3, w - 28, h - 6, 1);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 50, 70, 0.45)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 6 + i * 3);
    ctx.lineTo(x + w - 36, y + 6 + i * 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#9a1e2a';
  ctx.beginPath();
  ctx.arc(x + w - 40, y + 14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0d78a';
  ctx.beginPath();
  ctx.arc(x + w - 40, y + 14, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a3a8a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 16);
  ctx.quadraticCurveTo(x + 36, y + 10, x + 52, y + 16);
  ctx.stroke();
  const lx = x + 6;
  const ly = y + 8;
  ctx.fillStyle = '#c9a15a';
  ctx.fillRect(lx, ly + 6, 8, 2);
  ctx.fillRect(lx + 3, ly, 2, 8);
  ctx.fillStyle = '#1f8a4c';
  ctx.beginPath();
  ctx.ellipse(lx + 4, ly - 1, 7, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,255,190,0.55)';
  ctx.beginPath();
  ctx.ellipse(lx + 2, ly - 2, 2.4, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  const cx = (prop.col + prop.w / 2) * TILE;
  const chairY = (prop.row - 1) * TILE + 18;
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.ellipse(cx, chairY, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6a4030';
  ctx.beginPath();
  ctx.ellipse(cx, chairY + 2, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintAquarium(ctx, prop) {
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  groundShadow(ctx, x, y, w, h, 0.4);
  ctx.fillStyle = '#12181e';
  traceRound(ctx, x, y + 1, w, h - 2, 3);
  ctx.fill();
  const water = ctx.createLinearGradient(x, y, x, y + h);
  water.addColorStop(0, '#7af0ff');
  water.addColorStop(0.45, '#1a8eb8');
  water.addColorStop(1, '#06344c');
  ctx.fillStyle = water;
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
  ctx.fillStyle = '#c2a878';
  ctx.fillRect(x + 4, y + h - 9, w - 8, 5);
  ctx.fillStyle = '#5a8a58';
  ctx.beginPath();
  ctx.ellipse(x + 18, y + 12, 8, 5, -0.4, 0, Math.PI * 2);
  ctx.ellipse(x + w - 22, y + 14, 9, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0c2430';
  const fish = [[28, 14, 1], [70, 18, -1], [120, 12, 1], [180, 16, -1], [230, 13, 1]];
  for (const [fx, fy, dir] of fish) {
    ctx.beginPath();
    ctx.ellipse(x + fx, y + fy, 6, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + fx - dir * 5, y + fy);
    ctx.lineTo(x + fx - dir * 9, y + fy - 3);
    ctx.lineTo(x + fx - dir * 9, y + fy + 3);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 7);
  ctx.lineTo(x + w - 16, y + 8);
  ctx.stroke();
  ctx.strokeStyle = '#9aa6ae';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
}

function paintSideTable(ctx, col, row) {
  const x = col * TILE + 8;
  const y = row * TILE + 8;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 12, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3424';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 8, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0d8a0';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 2, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a2438';
  ctx.fillRect(x + 2, y + 6, 5, 3);
}

function paintGuestDouble(ctx) {
  const x = 4 * TILE + 2;
  const y = 1 * TILE + 2;
  const w = 3 * TILE - 4;
  const h = 2 * TILE - 6;
  groundShadow(ctx, x, y, w, h, 0.3);
  ctx.fillStyle = '#3a2418';
  traceRound(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.fillStyle = '#2a1810';
  ctx.fillRect(x + 2, y + 2, w - 4, 8);
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(x + 6, y + 3, w - 12, 1.4);
  ctx.fillStyle = '#fbfaf6';
  traceRound(ctx, x + 4, y + 12, w - 8, h - 16, 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  traceRound(ctx, x + 8, y + 12, 28, 8, 2);
  ctx.fill();
  traceRound(ctx, x + w - 40, y + 12, 28, 8, 2);
  ctx.fill();
}

function paintCurtainRuns(ctx, world) {
  const seen = new Set();
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.char !== 'u') continue;
      const key = `${cell.col},${cell.row}`;
      if (seen.has(key)) continue;
      let end = cell.col;
      while (at(world, end + 1, cell.row)?.char === 'u') {
        end += 1;
        seen.add(`${end},${cell.row}`);
      }
      seen.add(key);
      const tone = cell.row > 10 ? 'ivory' : 'burgundy';
      paintDrapeSpan(ctx, cell.col, cell.row, end - cell.col + 1, tone);
    }
  }
}

function paintSuiteSoft(ctx, world) {
  paintRug(ctx, 2, 1, 7, 4, '#6a2840');
  paintGuestDouble(ctx);
  paintRug(ctx, 27, 1, 11, 5, '#6a2840');
  paintRug(ctx, 2, 11, 7, 4, '#6e3048');
  paintRug(ctx, 16, 14, 14, 5, '#5c2438');
  paintSofaRun(ctx, 3 * TILE + 2, 8 * TILE + 4, 4 * TILE - 8, 20);
  ctx.save();
  ctx.translate(3 * TILE + 4, 11 * TILE - 2);
  ctx.rotate(-Math.PI / 2);
  paintSofaRun(ctx, 0, 0, 2 * TILE + 6, 18);
  ctx.restore();
  paintSofaRun(ctx, 18 * TILE + 2, 15 * TILE + 4, 6 * TILE - 10, 20);
  ctx.save();
  ctx.translate(18 * TILE + 4, 17 * TILE - 2);
  ctx.rotate(-Math.PI / 2);
  paintSofaRun(ctx, 0, 0, TILE + 16, 18);
  ctx.restore();
  paintSideTable(ctx, 28, 3);
  paintSideTable(ctx, 36, 3);
  paintSideTable(ctx, 8, 8);
  paintSideTable(ctx, 24, 16);
  paintSideTable(ctx, 7, 14);
  for (const line of world.tiles) {
    for (const cell of line) if (cell.char === 'w') paintArmoire(ctx, cell.col, cell.row);
  }
  paintCurtainRuns(ctx, world);
}

/** King bed, marble bar, sofas, piano, desk and the aquarium wall. */
export function paintSuite(ctx, world) {
  if (world.id !== 6) return;
  paintSuiteSoft(ctx, world);
  for (const prop of world.props) {
    if (prop.char === 'A') paintKingBed(ctx, prop);
    if (prop.char === 'B') paintBarIsland(ctx, world, prop);
    if (prop.char === 'G') paintSuitePiano(ctx, prop);
    if (prop.char === 'H') paintContractDesk(ctx, prop);
    if (prop.char === 'T') paintAquarium(ctx, prop);
  }
}
