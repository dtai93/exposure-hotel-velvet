import { TILE, at, hash01 } from './material-floors.js';
import { traceRound, groundShadow } from './prop-painter.js';

const PAINTS = [
  ['#243044', '#101820', '#8ea4bc'],
  ['#7c1c2c', '#3a1018', '#e09098'],
  ['#c8d0d8', '#8e99a4', '#f7fafc'],
  ['#1a3860', '#0c1830', '#7aa0d0'],
  ['#3a322c', '#1a1612', '#b0a090'],
  ['#1c3c34', '#0c1c18', '#7eb8a0'],
  ['#8a6230', '#3a2810', '#f0d090'],
  ['#4a4e56', '#22262c', '#d0d4da'],
];

function blocked(world, col, row) {
  const cell = at(world, col, row);
  return !cell || cell.kind === 'wall' || cell.kind === 'column' || cell.kind === 'glass';
}

function noseOf(world, prop) {
  if (prop.note?.role === 'limo') return 'east';
  if (prop.w >= prop.h) {
    const west = blocked(world, prop.col - 1, prop.row);
    const east = blocked(world, prop.col + prop.w, prop.row);
    if (west && !east) return 'east';
    if (east && !west) return 'west';
    return hash01(prop.col, prop.row, 5) > 0.5 ? 'east' : 'west';
  }
  const north = blocked(world, prop.col, prop.row - 1);
  const south = blocked(world, prop.col, prop.row + prop.h);
  if (north && !south) return 'south';
  if (south && !north) return 'north';
  return hash01(prop.col, prop.row, 6) > 0.5 ? 'south' : 'north';
}

/** Car in local space, nose pointing +x. L is length, W is width. */
function paintCarLocal(ctx, L, W, paint, limo) {
  const [body, dark, light] = paint;
  const wheelH = Math.max(6, Math.min(10, W * 0.2));
  const wheelL = Math.max(12, L * 0.16);
  groundShadow(ctx, 2, 2, L, W, 0.4);

  const wheel = (wx, wy) => {
    ctx.fillStyle = '#121416';
    traceRound(ctx, wx, wy, wheelL, wheelH, 2);
    ctx.fill();
    ctx.fillStyle = '#6a7078';
    ctx.beginPath();
    ctx.arc(wx + wheelL * 0.5, wy + wheelH * 0.5, Math.max(1.5, wheelH * 0.28), 0, Math.PI * 2);
    ctx.fill();
  };
  wheel(L * 0.16, 1);
  wheel(L * 0.68, 1);
  wheel(L * 0.16, W - wheelH - 1);
  wheel(L * 0.68, W - wheelH - 1);

  const by = wheelH - 1;
  const bh = W - wheelH * 2 + 2;
  const grad = ctx.createLinearGradient(0, by, 0, by + bh);
  grad.addColorStop(0, light);
  grad.addColorStop(0.42, body);
  grad.addColorStop(1, dark);
  traceRound(ctx, 5, by, L - 10, bh, Math.min(12, bh * 0.45));
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(L * 0.55, by + 2, L * 0.28, 2);

  const gx = limo ? L * 0.36 : L * 0.34;
  const gw = limo ? L * 0.48 : L * 0.4;
  const gy = by + bh * 0.16;
  const gh = bh * 0.68;
  ctx.fillStyle = 'rgba(8, 14, 22, 0.92)';
  traceRound(ctx, gx, gy, gw, gh, 3);
  ctx.fill();

  if (limo) {
    ctx.strokeStyle = 'rgba(220, 225, 230, 0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i <= 3; i += 1) {
      const px = gx + (gw * i) / 4;
      ctx.beginPath();
      ctx.moveTo(px, gy + 1);
      ctx.lineTo(px, gy + gh - 1);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = body;
    ctx.fillRect(gx + gw * 0.28, gy, gw * 0.4, gh);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(gx + gw * 0.32, gy + 2, gw * 0.22, 2);
  }

  ctx.strokeStyle = 'rgba(200, 235, 255, 0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(gx + gw * 0.78, gy + 2);
  ctx.lineTo(gx + gw * 0.96, gy + gh * 0.72);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(170, 210, 240, 0.45)';
  ctx.beginPath();
  ctx.moveTo(gx + 3, gy + 2);
  ctx.lineTo(gx + gw * 0.16, gy + gh * 0.55);
  ctx.stroke();

  ctx.fillStyle = dark;
  traceRound(ctx, gx + gw * 0.72, by - 2, L * 0.07, bh * 0.22, 1);
  ctx.fill();
  traceRound(ctx, gx + gw * 0.72, by + bh - bh * 0.16, L * 0.07, bh * 0.22, 1);
  ctx.fill();

  ctx.fillStyle = '#f4f7ff';
  ctx.fillRect(L - 11, by + bh * 0.18, 5, bh * 0.16);
  ctx.fillRect(L - 11, by + bh * 0.66, 5, bh * 0.16);
  ctx.fillStyle = '#e23a3a';
  ctx.fillRect(7, by + bh * 0.2, 4, bh * 0.14);
  ctx.fillRect(7, by + bh * 0.66, 4, bh * 0.14);

  if (limo) {
    ctx.strokeStyle = 'rgba(230, 234, 238, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, by + bh * 0.5);
    ctx.lineTo(L - 16, by + bh * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#e6c56a';
    ctx.beginPath();
    ctx.moveTo(L - 14, by + bh * 0.5);
    ctx.lineTo(L - 8, by + bh * 0.5 - 4);
    ctx.lineTo(L - 8, by + bh * 0.5 + 4);
    ctx.closePath();
    ctx.fill();
    const plateW = Math.min(56, Math.max(36, gx - 12));
    const plateH = Math.min(14, bh * 0.46);
    const plateX = 8;
    const plateY = by + (bh - plateH) / 2;
    ctx.fillStyle = '#14120e';
    ctx.fillRect(plateX - 1, plateY - 1, plateW + 2, plateH + 2);
    ctx.fillStyle = '#f7f4ea';
    ctx.fillRect(plateX, plateY, plateW, plateH);
    ctx.fillStyle = '#16140f';
    ctx.font = `700 ${Math.max(8, plateH - 4)}px Consolas, Courier New, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KIBBLE-1', plateX + plateW / 2, plateY + plateH / 2 + 0.5);
  }

}

function paintOneCar(ctx, world, prop, index) {
  const limo = prop.note?.role === 'limo';
  const paint = limo ? ['#f4f1ea', '#c8c2b8', '#ffffff'] : PAINTS[index % PAINTS.length];
  const nose = noseOf(world, prop);
  const hang = limo ? 26 : 0;
  const x = prop.col * TILE + 5 - hang;
  const y = prop.row * TILE + 4;
  const pw = prop.w * TILE - 10 + hang;
  const ph = prop.h * TILE - 8;
  ctx.save();
  if (prop.w >= prop.h) {
    ctx.translate(x, y);
    if (nose === 'west') {
      ctx.translate(pw, 0);
      ctx.scale(-1, 1);
    }
    paintCarLocal(ctx, pw, ph, paint, limo);
  } else if (nose === 'south') {
    ctx.translate(x + pw, y);
    ctx.rotate(Math.PI / 2);
    paintCarLocal(ctx, ph, pw, paint, limo);
  } else {
    ctx.translate(x, y + ph);
    ctx.rotate(-Math.PI / 2);
    paintCarLocal(ctx, ph, pw, paint, limo);
  }
  ctx.restore();
}

/** Level 1 parked cars and the white KIBBLE-1 stretch limo. */
export function paintVehicles(ctx, world) {
  if (world.id !== 1) return;
  let index = 0;
  for (const prop of world.props) {
    if (prop.char !== 'A') continue;
    paintOneCar(ctx, world, prop, index);
    index += 1;
  }
}
