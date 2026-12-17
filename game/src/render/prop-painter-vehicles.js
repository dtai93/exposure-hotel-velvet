import { TILE, at, hash01 } from './material-floors.js';
import { traceRound } from './prop-painter.js';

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

function tyreEdge(ctx, axle, W) {
  const tw = 13;
  const peek = 3.2;
  ctx.fillStyle = '#14161a';
  traceRound(ctx, axle - tw / 2, 0.5, tw, peek + 2, 1.5);
  ctx.fill();
  traceRound(ctx, axle - tw / 2, W - peek - 2.5, tw, peek + 2, 1.5);
  ctx.fill();
}

/** Soft dark glass trapezoid. x0 is the roof side, x1 the hood or deck side. */
function glassTrap(ctx, x0, x1, top, bot, insetRoof, insetOuter) {
  const glass = ctx.createLinearGradient(x0, top, x1, bot);
  glass.addColorStop(0, 'rgba(8, 22, 34, 0.96)');
  glass.addColorStop(0.5, 'rgba(86, 150, 168, 0.82)');
  glass.addColorStop(1, 'rgba(8, 18, 28, 0.97)');
  ctx.beginPath();
  ctx.moveTo(x0, top + insetRoof);
  ctx.lineTo(x1, top + insetOuter);
  ctx.lineTo(x1, bot - insetOuter);
  ctx.lineTo(x0, bot - insetRoof);
  ctx.closePath();
  ctx.fillStyle = glass;
  ctx.fill();
  const sheen = ctx.createLinearGradient(x0, top, x0, bot);
  sheen.addColorStop(0, 'rgba(190, 220, 230, 0.22)');
  sheen.addColorStop(0.45, 'rgba(190, 220, 230, 0)');
  sheen.addColorStop(1, 'rgba(190, 220, 230, 0.08)');
  ctx.fillStyle = sheen;
  ctx.fill();
}

/** Car in local space, nose pointing +x. Sedan, SUV or hatchback. */
function paintCarLocal(ctx, L, W, paint, variant) {
  const [body, dark, light] = paint;
  const suv = variant === 'suv';
  const hatch = variant === 'hatch';
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(L * 0.5 + 2, W * 0.55 + 3, L * 0.46, W * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  tyreEdge(ctx, L * (suv ? 0.28 : 0.24), W);
  tyreEdge(ctx, L * (suv ? 0.74 : 0.78), W);

  const y0 = suv ? 3.2 : 4.2;
  const radius = suv ? 7 : hatch ? W * 0.34 : W * 0.42;
  const grad = ctx.createLinearGradient(0, 0, 0, W);
  grad.addColorStop(0, light);
  grad.addColorStop(0.22, body);
  grad.addColorStop(0.78, body);
  grad.addColorStop(1, dark);
  traceRound(ctx, suv ? 2 : 3, y0, L - (suv ? 4 : 6), W - y0 * 2, radius);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = 'rgba(8, 10, 14, 0.8)';
  ctx.stroke();

  const top = y0 + (suv ? 5 : 6.5);
  const bot = W - y0 - (suv ? 5 : 6.5);
  const hood = suv ? 0.16 : hatch ? 0.2 : 0.22;
  const deck = hatch ? 0.06 : suv ? 0.12 : 0.16;
  glassTrap(ctx, L * (1 - hood - 0.16), L * (1 - hood), top, bot, 1.5, suv ? 2.5 : 4);
  glassTrap(ctx, L * deck, L * (deck + (hatch ? 0.2 : 0.13)), top, bot, 1.5, hatch ? 3 : 5);

  const roofX = L * (deck + (hatch ? 0.2 : 0.14));
  const roofW = L * (1 - hood - 0.16) - roofX;
  const roof = ctx.createLinearGradient(roofX, top, roofX, bot);
  roof.addColorStop(0, light);
  roof.addColorStop(0.42, body);
  roof.addColorStop(1, dark);
  traceRound(ctx, roofX + 1, top + 0.5, roofW - 2, bot - top - 1, 2);
  ctx.fillStyle = roof;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.stroke();
  const spec = ctx.createLinearGradient(roofX, top, roofX + roofW, top + (bot - top) * 0.55);
  spec.addColorStop(0, 'rgba(255,255,255,0.2)');
  spec.addColorStop(0.55, 'rgba(255,255,255,0.05)');
  spec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spec;
  ctx.fill();

  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(L * (1 - hood), top + 2);
  ctx.lineTo(L * (1 - hood), bot - 2);
  ctx.moveTo(L * deck, top + 2);
  ctx.lineTo(L * deck, bot - 2);
  ctx.stroke();

  const mirror = (side) => {
    const yy = side < 0 ? y0 - 1.5 : W - y0 - 2.5;
    ctx.fillStyle = dark;
    traceRound(ctx, L * (1 - hood - 0.08), yy, 8, 4, 1.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(L * (1 - hood - 0.06), yy + 0.6, 4, 1);
  };
  mirror(-1);
  mirror(1);

  ctx.fillStyle = '#f3f6ef';
  traceRound(ctx, L - 8, top + 1, 5.5, 4.2, 1);
  ctx.fill();
  traceRound(ctx, L - 8, bot - 5.2, 5.5, 4.2, 1);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.fillRect(L - 7.2, top + 2, 2.2, 2);
  ctx.fillRect(L - 7.2, bot - 4, 2.2, 2);
  ctx.fillStyle = '#e0242c';
  traceRound(ctx, 2.5, top + 1.5, 5, 3.6, 1);
  ctx.fill();
  traceRound(ctx, 2.5, bot - 5.1, 5, 3.6, 1);
  ctx.fill();

  if (suv) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(L * 0.22, top + 1.5);
    ctx.lineTo(L * 0.78, top + 1.5);
    ctx.moveTo(L * 0.22, bot - 1.5);
    ctx.lineTo(L * 0.78, bot - 1.5);
    ctx.stroke();
  }
}

/** White KIBBLE panel van. Nose +x, plate on the tail, logo and vents on the roof. */
function paintVanLocal(ctx, L, W) {
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(L * 0.52 + 2, W * 0.56 + 3, L * 0.48, W * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  tyreEdge(ctx, L * 0.22, W);
  tyreEdge(ctx, L * 0.78, W);

  const y0 = 2.4;
  const grad = ctx.createLinearGradient(0, 0, 0, W);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, '#f3efe6');
  grad.addColorStop(1, '#c9c2b4');
  traceRound(ctx, 2, y0, L - 4, W - y0 * 2, 6);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(20, 18, 14, 0.75)';
  ctx.stroke();

  const top = y0 + 4;
  const bot = W - y0 - 4;
  glassTrap(ctx, L * 0.72, L * 0.9, top, bot, 1.2, 3.5);
  ctx.strokeStyle = 'rgba(40, 36, 30, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(L * 0.7, top);
  ctx.lineTo(L * 0.7, bot);
  ctx.stroke();

  const roof = ctx.createLinearGradient(L * 0.12, top, L * 0.68, bot);
  roof.addColorStop(0, '#fffcf7');
  roof.addColorStop(0.5, '#e7e1d6');
  roof.addColorStop(1, '#d4cdc0');
  ctx.fillStyle = roof;
  ctx.fillRect(L * 0.1, top + 1, L * 0.58, bot - top - 2);
  const spec = ctx.createLinearGradient(L * 0.12, top, L * 0.5, top + 10);
  spec.addColorStop(0, 'rgba(255,255,255,0)');
  spec.addColorStop(0.5, 'rgba(255,255,255,0.45)');
  spec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spec;
  ctx.fillRect(L * 0.14, top + 2, L * 0.36, 4);

  const vent = (vx) => {
    ctx.fillStyle = '#b7b0a4';
    traceRound(ctx, vx, top + 6, 16, bot - top - 14, 2);
    ctx.fill();
    ctx.fillStyle = '#8d877c';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(vx + 2, top + 8 + i * 4.2, 12, 1.3);
  };
  vent(L * 0.18);
  vent(L * 0.34);

  const lx = L * 0.46;
  const ly = (top + bot) / 2 - 7;
  ctx.fillStyle = '#1c6b3a';
  traceRound(ctx, lx, ly, 34, 16, 3);
  ctx.fill();
  ctx.fillStyle = '#e6c56a';
  ctx.beginPath();
  ctx.ellipse(lx + 8, ly + 8, 5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c6b3a';
  ctx.beginPath();
  ctx.ellipse(lx + 8, ly + 9, 2.4, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7f1df';
  ctx.font = '700 8px Consolas, Courier New, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KIBBLE', lx + 15, ly + 8);

  const mirror = (yy) => {
    ctx.fillStyle = '#2a2824';
    traceRound(ctx, L * 0.66, yy, 8, 3.6, 1.4);
    ctx.fill();
  };
  mirror(y0 - 1);
  mirror(W - y0 - 2.6);

  ctx.fillStyle = '#f4f7ea';
  traceRound(ctx, L - 8, top + 1, 5, 4, 1);
  ctx.fill();
  traceRound(ctx, L - 8, bot - 5, 5, 4, 1);
  ctx.fill();
  ctx.fillStyle = '#d3121c';
  traceRound(ctx, 3, top + 1.2, 6, 3.4, 1);
  ctx.fill();
  traceRound(ctx, 3, bot - 4.6, 6, 3.4, 1);
  ctx.fill();

  const plateW = 36;
  const plateH = 11;
  const plateY = (W - plateH) / 2;
  ctx.fillStyle = '#14120e';
  ctx.fillRect(5, plateY - 1, plateW + 2, plateH + 2);
  ctx.fillStyle = '#f7f4ea';
  ctx.fillRect(6, plateY, plateW, plateH);
  ctx.fillStyle = '#16140f';
  ctx.font = '700 8px Consolas, Courier New, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KIBBLE-1', 6 + plateW / 2, plateY + plateH / 2 + 0.5);
}

function paintOneCar(ctx, world, prop, index) {
  const limo = prop.note?.role === 'limo';
  const paint = PAINTS[index % PAINTS.length];
  const variant = ['sedan', 'suv', 'hatch'][(hash01(prop.col, prop.row, 4) * 3) | 0];
  const nose = noseOf(world, prop);
  const hang = limo ? 18 : 0;
  const x = prop.col * TILE + 4 - hang;
  const y = prop.row * TILE + 3;
  const pw = prop.w * TILE - 8 + hang;
  const ph = prop.h * TILE - 6;
  const tilt = limo ? 0 : (hash01(prop.col, prop.row, 21) - 0.5) * 0.16;
  ctx.save();
  ctx.translate(x + pw / 2, y + ph / 2);
  ctx.rotate(tilt);
  if (prop.w >= prop.h) {
    ctx.translate(-pw / 2, -ph / 2);
    if (nose === 'west') {
      ctx.translate(pw, 0);
      ctx.scale(-1, 1);
    }
    if (limo) paintVanLocal(ctx, pw, ph);
    else paintCarLocal(ctx, pw, ph, paint, variant);
  } else if (nose === 'south') {
    ctx.rotate(Math.PI / 2);
    ctx.translate(-ph / 2, -pw / 2);
    paintCarLocal(ctx, ph, pw, paint, variant);
  } else {
    ctx.rotate(-Math.PI / 2);
    ctx.translate(-ph / 2, -pw / 2);
    paintCarLocal(ctx, ph, pw, paint, variant);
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
