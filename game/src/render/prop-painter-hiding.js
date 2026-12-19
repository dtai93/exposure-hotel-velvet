import { TILE, at } from './material-floors.js';
import { traceRound, groundShadow, scaleAbout, propInk } from './prop-painter.js';

/** Tall walnut armoire. The dark centre gap is the way in. */
export function paintArmoire(ctx, col, row) {
  const cx = (col + 0.5) * TILE;
  const cy = (row + 0.5) * TILE;
  scaleAbout(ctx, cx, cy, 1.28, () => paintArmoireBody(ctx, col, row));
}

function paintArmoireBody(ctx, col, row) {
  const x = col * TILE + 2;
  const y = row * TILE + 1;
  const w = TILE - 4;
  const h = TILE - 2;
  groundShadow(ctx, x, y, w, h, 0.48);
  const wood = ctx.createLinearGradient(x, y, x + w, y);
  wood.addColorStop(0, '#7a5340');
  wood.addColorStop(0.18, '#4a2e1e');
  wood.addColorStop(0.5, '#2c1a10');
  wood.addColorStop(0.82, '#4a2e1e');
  wood.addColorStop(1, '#1a100c');
  traceRound(ctx, x, y, w, h, 2);
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  propInk(ctx, 1.65);
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(x + 2, y + 2, w - 4, 2.2);
  ctx.fillStyle = '#3d2818';
  ctx.fillRect(x + 3, y + 6, w / 2 - 5, h - 12);
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(x + w / 2 + 1, y + 6, w / 2 - 5, h - 12);
  ctx.fillStyle = '#070605';
  ctx.fillRect(x + w / 2 - 1.4, y + 6, 2.8, h - 12);
  ctx.fillStyle = '#f0d78a';
  ctx.fillRect(x + w / 2 - 4.6, y + h * 0.52, 2, 6);
  ctx.fillRect(x + w / 2 + 2.4, y + h * 0.52, 2, 6);
  ctx.fillStyle = '#140e0a';
  ctx.fillRect(x + 2, y + h - 4, w - 4, 3);
}

const DRAPE = {
  emerald: ['#1c7c4a', '#2ea866', '#0e4a30'],
  ivory: ['#f6f1e6', '#e7dcc8', '#b7a88c'],
  burgundy: ['#a82844', '#e24a62', '#6e1830'],
  blush: ['#ffd0e0', '#f08aaa', '#a85870'],
  navy: ['#dfe4f4', '#f7f4ee', '#8ea0c8'],
};

/** One rod and two panels across several tiles. */
export function paintDrapeSpan(ctx, col, row, cols, tone = 'emerald') {
  if (cols <= 1) {
    paintDrape(ctx, col, row, tone);
    return;
  }
  const cx = (col + cols / 2) * TILE;
  const cy = (row + 0.5) * TILE;
  scaleAbout(ctx, cx, cy, 1.22, () => paintDrapeSpanBody(ctx, col, row, cols, tone));
}

function paintDrapeSpanBody(ctx, col, row, cols, tone) {
  const [mid, light, deep] = DRAPE[tone] || DRAPE.emerald;
  const x = col * TILE + 1;
  const y = row * TILE + 1;
  const w = cols * TILE - 2;
  const h = TILE - 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + 4, w, h);
  ctx.fillStyle = '#6a5030';
  ctx.fillRect(x, y, w, 4);
  ctx.fillStyle = '#f0d78a';
  ctx.fillRect(x, y, w, 1.3);
  const gap = 12;
  const pw = (w - gap) / 2;
  const panel = (px, flip) => {
    const cloth = ctx.createLinearGradient(px, y, px + pw, y);
    cloth.addColorStop(0, flip ? deep : light);
    cloth.addColorStop(0.5, mid);
    cloth.addColorStop(1, flip ? light : deep);
    ctx.fillStyle = cloth;
    ctx.fillRect(px, y + 4, pw, h - 4);
  };
  panel(x, false);
  panel(x + pw + gap, true);
  ctx.fillStyle = 'rgba(6, 4, 8, 0.9)';
  ctx.fillRect(x + pw, y + 6, gap, h - 8);
  ctx.strokeStyle = '#120a1c';
  ctx.lineWidth = 1.45;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 1.2, y + 1.2, w - 2.4, h - 2.4);
}

/** Parted curtain. The dark slit marks a hiding spot. */
export function paintDrape(ctx, col, row, tone = 'emerald') {
  const cx = (col + 0.5) * TILE;
  const cy = (row + 0.5) * TILE;
  scaleAbout(ctx, cx, cy, 1.24, () => paintDrapeBody(ctx, col, row, tone));
}

function paintDrapeBody(ctx, col, row, tone) {
  const [mid, light, deep] = DRAPE[tone] || DRAPE.emerald;
  const x = col * TILE + 1;
  const y = row * TILE + 1;
  const w = TILE - 2;
  const h = TILE - 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + 4, w, h);
  ctx.fillStyle = '#6a5030';
  ctx.fillRect(x, y, w, 4);
  ctx.fillStyle = '#f0d78a';
  ctx.fillRect(x, y, w, 1.3);
  const gap = 7;
  const pw = (w - gap) / 2;
  const panel = (px, flip) => {
    const cloth = ctx.createLinearGradient(px, y, px + pw, y);
    cloth.addColorStop(0, flip ? deep : light);
    cloth.addColorStop(0.55, mid);
    cloth.addColorStop(1, flip ? light : deep);
    ctx.fillStyle = cloth;
    ctx.beginPath();
    ctx.moveTo(px, y + 4);
    ctx.quadraticCurveTo(px + pw * 0.35, y + h * 0.7, px + 2, y + h);
    ctx.lineTo(px + pw - 1, y + h);
    ctx.quadraticCurveTo(px + pw * 0.75, y + h * 0.45, px + pw, y + 4);
    ctx.closePath();
    ctx.fill();
  };
  panel(x, false);
  panel(x + pw + gap, true);
  ctx.fillStyle = 'rgba(6, 4, 8, 0.88)';
  ctx.fillRect(x + pw, y + 7, gap, h - 11);
  ctx.strokeStyle = '#120a1c';
  ctx.lineWidth = 1.35;
  ctx.strokeRect(x + 0.5, y + 3.5, w - 1, h - 4);
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(x + pw * 0.45, y + h * 0.62, 3, 0.5, Math.PI - 0.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + pw + gap + pw * 0.55, y + h * 0.62, 3, 0.3, Math.PI - 0.5);
  ctx.stroke();
}

function openNeighbor(world, cell) {
  const order = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [dc, dr] of order) {
    const next = at(world, cell.col + dc, cell.row + dr);
    if (!next) continue;
    if (next.kind === 'wall' || next.kind === 'glass' || next.kind === 'column' || next.kind === 'water') continue;
    if ('ABCEGHTwlupMk'.includes(next.char)) continue;
    return next;
  }
  return null;
}

/** Same small brass diamond in front of every hiding tile. */
export function paintHideMarks(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (!'wlup'.includes(cell.char)) continue;
      const spot = openNeighbor(world, cell);
      if (!spot) continue;
      const cx = (spot.col + 0.5) * TILE + (cell.col - spot.col) * 11;
      const cy = (spot.row + 0.5) * TILE + (cell.row - spot.row) * 11;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.scale(1.28, 1.28);
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(-3.5, -2.6, 8.2, 8.2);
      ctx.fillStyle = '#b8893e';
      ctx.fillRect(-4, -4, 8, 8);
      ctx.fillStyle = '#f6e6bf';
      ctx.fillRect(-2.1, -2.1, 4.2, 4.2);
      ctx.fillStyle = '#2a1c0e';
      ctx.fillRect(-0.9, -0.9, 1.8, 1.8);
      ctx.restore();
    }
  }
}
