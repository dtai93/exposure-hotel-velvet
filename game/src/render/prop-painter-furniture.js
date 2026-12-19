import { TILE, at, hash01, paintFloorMaterials } from './material-floors.js';
import { traceRound, groundShadow, scaleAbout, propInk } from './prop-painter.js';
import { rectSliced } from './frame-cull.js';

const PROP_POP = { A: 1.28, B: 1.26, C: 1.32, G: 1.26, H: 1.28 };

/** Sprite rect after the same scaleAbout the painter uses. */
export function furnitureBounds(prop) {
  const pop = PROP_POP[prop.char] || 1.3;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  return {
    x: prop.col * TILE + w * (1 - pop) / 2,
    y: prop.row * TILE + h * (1 - pop) / 2,
    w: w * pop,
    h: h * pop,
  };
}

function propIsSliced(ctx, prop) {
  const box = furnitureBounds(prop);
  return rectSliced(ctx, box.x, box.y, box.w, box.h);
}

/** Replace a baked prop the HUD or the left edge would cut with the floor under it. */
export function coverSlicedFurniture(ctx, world) {
  if (!world?.props) return;
  for (const prop of world.props) {
    if (!propIsSliced(ctx, prop)) continue;
    const box = furnitureBounds(prop);
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    paintFloorMaterials(ctx, world);
    ctx.restore();
  }
}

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

function tuft(ctx, x, y) {
  ctx.strokeStyle = 'rgba(0, 20, 12, 0.45)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x - 3, y);
  ctx.lineTo(x + 3, y);
  ctx.moveTo(x, y - 2.2);
  ctx.lineTo(x, y + 2.2);
  ctx.stroke();
  ctx.fillStyle = '#062016';
  ctx.beginPath();
  ctx.arc(x, y, 1.15, 0, Math.PI * 2);
  ctx.fill();
}

/** Chesterfield in local space: back along the top, arms at the sides. */
function paintChesterfield(ctx, length, depth) {
  scaleAbout(ctx, length / 2, depth / 2, 1.3, () => paintChesterfieldBody(ctx, length, depth));
}

function paintChesterfieldBody(ctx, length, depth) {
  groundShadow(ctx, 0, 1, length, depth, 0.4);
  const arm = Math.max(6, Math.min(11, depth * 0.32));
  const back = Math.max(7, depth * 0.36);
  const cloth = ctx.createLinearGradient(0, 0, 0, depth);
  cloth.addColorStop(0, '#ff6a78');
  cloth.addColorStop(0.45, '#e23a52');
  cloth.addColorStop(1, '#9a1834');
  traceRound(ctx, 0, 0, length, depth, 4);
  ctx.fillStyle = cloth;
  ctx.fill();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = '#f0d48a';
  ctx.stroke();
  propInk(ctx, 1.7);

  const roll = ctx.createLinearGradient(0, 0, 0, back);
  roll.addColorStop(0, '#ffd0a8');
  roll.addColorStop(0.55, '#ff7a62');
  roll.addColorStop(1, '#d43848');
  traceRound(ctx, 1, 1, length - 2, back, 3);
  ctx.fillStyle = roll;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  traceRound(ctx, length * 0.18, 2, length * 0.46, 2.6, 1);
  ctx.fill();

  const drawArm = (ax) => {
    const armG = ctx.createLinearGradient(ax, 0, ax + arm, 0);
    armG.addColorStop(0, '#08281c');
    armG.addColorStop(0.5, '#1a7050');
    armG.addColorStop(1, '#08281c');
    traceRound(ctx, ax, back - 3, arm, depth - back + 2, 3);
    ctx.fillStyle = armG;
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(ax + 1.5, back, arm - 3, 2);
  };
  drawArm(1);
  drawArm(length - arm - 1);

  const cushions = length >= 70 ? 3 : 2;
  const gap = 2;
  const innerX = arm + 2;
  const innerW = length - arm * 2 - 4;
  const cw = (innerW - gap * (cushions - 1)) / cushions;
  const cy = back + 1;
  const ch = depth - cy - 2.5;
  for (let i = 0; i < cushions; i += 1) {
    const cx = innerX + i * (cw + gap);
    ctx.fillStyle = i % 2 ? '#ff8a6a' : '#ff4d62';
    traceRound(ctx, cx, cy, cw, ch, 2.5);
    ctx.fill();
    ctx.strokeStyle = '#f6e0a0';
    ctx.lineWidth = 1.15;
    ctx.stroke();
    propInk(ctx, 1.15);
    tuft(ctx, cx + cw / 2, cy + ch / 2);
  }
  const sheen = ctx.createLinearGradient(0, cy, length, cy + ch);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.42, 'rgba(255,255,255,0.28)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(innerX, cy, innerW, ch);
}

/** One armchair, back along the top of the box. */
function paintArmchairLocal(ctx, length, depth) {
  scaleAbout(ctx, length / 2, depth / 2, 1.3, () => paintArmchairBody(ctx, length, depth));
}

function paintArmchairBody(ctx, length, depth) {
  groundShadow(ctx, 0, 1, length, depth, 0.4);
  const back = Math.max(8, depth * 0.42);
  const arm = Math.max(5, length * 0.22);
  const cloth = ctx.createLinearGradient(0, 0, 0, depth);
  cloth.addColorStop(0, '#ff7a88');
  cloth.addColorStop(0.5, '#ff4d62');
  cloth.addColorStop(1, '#c42848');
  traceRound(ctx, 0, 0, length, depth, 5);
  ctx.fillStyle = cloth;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#f6e0a0';
  ctx.stroke();
  propInk(ctx, 1.65);
  const roll = ctx.createLinearGradient(0, 0, 0, back);
  roll.addColorStop(0, '#3ec8b8');
  roll.addColorStop(1, '#0e6e62');
  traceRound(ctx, 1, 1, length - 2, back, 4);
  ctx.fillStyle = roll;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(length * 0.22, 2.5, length * 0.4, 2.2);
  ctx.fillStyle = '#0c3426';
  traceRound(ctx, 1, back - 2, arm, depth - back, 3);
  ctx.fill();
  traceRound(ctx, length - arm - 1, back - 2, arm, depth - back, 3);
  ctx.fill();
  const sx = arm + 1;
  const sw = length - arm * 2 - 2;
  const sy = back;
  const sh = depth - back - 2;
  ctx.fillStyle = '#ffb090';
  traceRound(ctx, sx, sy, sw, sh, 3);
  ctx.fill();
  ctx.strokeStyle = '#f6e0a0';
  ctx.lineWidth = 1.15;
  ctx.stroke();
  propInk(ctx, 1.05);
  tuft(ctx, sx + sw / 2, sy + sh / 2);
}

function orient(ctx, x, y, w, h, facing, draw) {
  ctx.save();
  if (facing === 'north') {
    ctx.translate(x, y);
    draw(w, h);
  } else if (facing === 'south') {
    ctx.translate(x, y + h);
    ctx.scale(1, -1);
    draw(w, h);
  } else if (facing === 'west') {
    ctx.transform(0, 1, 1, 0, x, y);
    draw(h, w);
  } else {
    ctx.transform(0, 1, -1, 0, x + w, y);
    draw(h, w);
  }
  ctx.restore();
}

function sofaPartner(world, prop) {
  if (prop.w !== 2 || prop.h !== 2) return null;
  for (const other of world.props) {
    if (other === prop || other.char !== 'C' || other.w !== 2 || other.h !== 2) continue;
    if (Math.abs(other.row - prop.row) > 1) continue;
    const gapEast = other.col - (prop.col + prop.w);
    const gapWest = prop.col - (other.col + other.w);
    if ((gapEast > 0 && gapEast <= 6) || (gapWest > 0 && gapWest <= 6)) return other;
  }
  return null;
}

function paintArmchairPair(ctx, prop, partner) {
  const faceEast = prop.col <= partner.col;
  const back = faceEast ? 'west' : 'east';
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 2;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 4;
  const chairD = Math.min(30, w * 0.52);
  const chairL = (h - 4) / 2;
  const backX = faceEast ? x : x + w - chairD;
  orient(ctx, backX, y, chairD, chairL, back, (L, D) => paintArmchairLocal(ctx, L, D));
  orient(ctx, backX, y + chairL + 4, chairD, chairL, back, (L, D) => paintArmchairLocal(ctx, L, D));
}

function paintCoffeeTable(ctx, world, west, east) {
  const left = (west.col + west.w) * TILE + 8;
  const right = east.col * TILE - 8;
  const tw = Math.max(28, Math.min(46, right - left));
  let cx = (left + right) / 2;
  let cy = (west.row + west.h / 2) * TILE;
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.char !== 'p') continue;
      const px = (cell.col + 0.5) * TILE;
      const py = (cell.row + 0.5) * TILE;
      if (Math.abs(px - cx) < 36 && Math.abs(py - cy) < 40) cy -= 16;
    }
  }
  const th = 22;
  const x = cx - tw / 2;
  const y = cy - th / 2;
  scaleAbout(ctx, cx, cy, 1.28, () => paintCoffeeTop(ctx, x, y, tw, th));
}

function paintCoffeeTop(ctx, x, y, tw, th) {
  groundShadow(ctx, x, y, tw, th, 0.36);
  const top = ctx.createLinearGradient(x, y, x, y + th);
  top.addColorStop(0, '#d8b88a');
  top.addColorStop(1, '#7a5230');
  traceRound(ctx, x, y, tw, th, 4);
  ctx.fillStyle = top;
  ctx.fill();
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  propInk(ctx, 1.45);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(x + 4, y + 3, tw * 0.4, 2);
  ctx.fillStyle = '#6e2438';
  traceRound(ctx, x + tw * 0.55, y + 5, 12, 9, 1);
  ctx.fill();
  ctx.fillStyle = '#f4efe4';
  ctx.fillRect(x + tw * 0.55 + 1, y + 6, 10, 3);
}

function paintSofa(ctx, world, prop) {
  const partner = sofaPartner(world, prop);
  if (partner) {
    paintArmchairPair(ctx, prop, partner);
    if (prop.col < partner.col) paintCoffeeTable(ctx, world, prop, partner);
    return;
  }
  const back = backDirection(world, prop);
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 2;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 4;
  orient(ctx, x, y, w, h, back, (L, D) => paintChesterfield(ctx, L, D));
}

function paintPiano(ctx, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 2;
  const L = prop.w * TILE - 4;
  const W = prop.h * TILE - 4;
  scaleAbout(ctx, x + L / 2, y + W / 2, 1.26, () => paintPianoBody(ctx, x, y, L, W));
}

function paintPianoBody(ctx, x, y, L, W) {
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
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  propInk(ctx, 1.5);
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
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  scaleAbout(ctx, x + w / 2, y + h / 2, 1.28, () => paintReceptionBody(ctx, world, prop));
}

function paintReceptionBody(ctx, world, prop) {
  for (const cell of cellsOf(world, prop)) {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x + 2, y + 4, TILE - 2, TILE - 2);
    const top = ctx.createLinearGradient(x, y, x + TILE, y + TILE);
    top.addColorStop(0, '#a85a32');
    top.addColorStop(0.55, '#6b3018');
    top.addColorStop(1, '#3a160c');
    ctx.fillStyle = top;
    ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
    ctx.strokeStyle = '#120a1c';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
    ctx.strokeStyle = '#f0d48a';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 10);
    ctx.quadraticCurveTo(x + 16, y + 20, x + 28, y + 12);
    ctx.stroke();
    ctx.fillStyle = '#e5b85c';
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
  ctx.fillStyle = '#120a1c';
  traceRound(ctx, monX - 1, bookY - 1, 18, 15, 2);
  ctx.fill();
  ctx.fillStyle = '#1c242c';
  traceRound(ctx, monX, bookY, 16, 12, 2);
  ctx.fill();
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.fillStyle = '#e8fff6';
  ctx.fillRect(monX + 2, bookY + 2, 12, 7);
  ctx.fillStyle = '#d8dee4';
  ctx.fillRect(monX + 5, bookY + 10, 6, 2);
}

function paintBar(ctx, world, prop) {
  const x = prop.col * TILE;
  const y = prop.row * TILE;
  const w = prop.w * TILE;
  const h = prop.h * TILE;
  scaleAbout(ctx, x + w / 2, y + h / 2, 1.26, () => paintBarBody(ctx, world, prop, x, y, w, h));
}

function paintBarBody(ctx, world, prop, x, y, w, h) {
  groundShadow(ctx, x, y, w, h, 0.4);
  const wood = ctx.createLinearGradient(x, y, x, y + h);
  wood.addColorStop(0, '#8a4a28');
  wood.addColorStop(0.45, '#5c2c14');
  wood.addColorStop(1, '#2a1208');
  ctx.fillStyle = wood;
  ctx.fillRect(x + 2, y + 4, w - 4, h - 6);
  ctx.strokeStyle = '#120a1c';
  ctx.lineWidth = 1.7;
  ctx.strokeRect(x + 2, y + 4, w - 4, h - 6);
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 1.35;
  ctx.strokeRect(x + 4, y + 6, w - 8, h - 10);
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
    paintBarStool(ctx, col * TILE + TILE / 2, (prop.row + prop.h) * TILE + 12);
  }
}

function paintBarStool(ctx, sx, sy) {
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(sx + 2, sy + 6, 10, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c6a15a';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(sx, sy + 3, 6.5, 2.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#3a2416';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx, sy + 3);
  ctx.lineTo(sx, sy - 1);
  ctx.stroke();
  const seat = ctx.createRadialGradient(sx - 2.5, sy - 4, 1, sx, sy - 1, 9);
  seat.addColorStop(0, '#c48458');
  seat.addColorStop(0.55, '#6e3c22');
  seat.addColorStop(1, '#32180e');
  ctx.fillStyle = seat;
  ctx.beginPath();
  ctx.arc(sx, sy - 1, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#241208';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(sx - 2, sy - 3.5, 3.2, 1.6, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

function paintTrolley(ctx, prop) {
  const x = prop.col * TILE + 2;
  const y = prop.row * TILE + 4;
  const w = prop.w * TILE - 4;
  const h = prop.h * TILE - 8;
  scaleAbout(ctx, x + w / 2, y + h / 2, 1.28, () => paintTrolleyBody(ctx, x, y, w, h));
}

function paintTrolleyBody(ctx, x, y, w, h) {
  groundShadow(ctx, x, y, w, h, 0.38);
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
      if (propIsSliced(ctx, prop)) continue;
      if (prop.char === 'C') paintSofa(ctx, world, prop);
      if (prop.char === 'G') paintPiano(ctx, prop);
      if (prop.char === 'A') paintReception(ctx, world, prop);
      if (prop.char === 'B') paintBar(ctx, world, prop);
      if (prop.char === 'H') paintTrolley(ctx, prop);
    }
  }
  if (world.id === 3) paintDiningTables(ctx, world);
}

function paintBanquetChair(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(2, 9, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2416';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 3, 10, Math.PI * 1.08, Math.PI * 1.92, false);
  ctx.stroke();
  ctx.strokeStyle = '#8d3040';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 3.2, 8.2, Math.PI * 1.12, Math.PI * 1.88, false);
  ctx.stroke();
  const seat = ctx.createLinearGradient(-7, 3, 6, 10);
  seat.addColorStop(0, '#f0c2c6');
  seat.addColorStop(0.45, '#c45a68');
  seat.addColorStop(1, '#7a2434');
  ctx.fillStyle = seat;
  ctx.beginPath();
  ctx.ellipse(0, 6.2, 6.4, 4.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f0d7a0';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = '#2a1a12';
  ctx.fillRect(-6.5, 8.5, 1.6, 3.2);
  ctx.fillRect(4.8, 8.5, 1.6, 3.2);
}

function paintBanquetTable(ctx, col, row) {
  const cx = col * TILE;
  const cy = row * TILE;
  scaleAbout(ctx, cx, cy, 1.26, () => paintBanquetBody(ctx, cx, cy));
}

function paintBanquetBody(ctx, cx, cy) {
  const tableR = 28;
  const chairOrbit = 46;
  const count = 6;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + 5, tableR + 8, tableR * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (i / count) * Math.PI * 2;
    const x = cx + Math.cos(angle) * chairOrbit;
    const y = cy + Math.sin(angle) * chairOrbit * 0.92;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.scale(1.22, 1.22);
    paintBanquetChair(ctx);
    ctx.restore();
  }
  ctx.fillStyle = '#b7a48c';
  ctx.beginPath();
  ctx.ellipse(cx + 1, cy + 3, tableR + 3, tableR * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();
  const cloth = ctx.createRadialGradient(cx - 8, cy - 10, 3, cx, cy + 2, tableR);
  cloth.addColorStop(0, '#fffdf8');
  cloth.addColorStop(0.42, '#f4eee4');
  cloth.addColorStop(0.75, '#e3d5c2');
  cloth.addColorStop(1, '#cbbba4');
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.arc(cx, cy, tableR - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 70, 50, 0.28)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i += 1) {
    const a = i * 1.05 + 0.3;
    ctx.beginPath();
    ctx.arc(cx, cy, tableR - 3, a, a + 0.5);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx + 1, cy + 2, tableR - 1, 0.1, Math.PI * 0.9);
  ctx.stroke();
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (i / count) * Math.PI * 2;
    const x = cx + Math.cos(angle) * (tableR - 9);
    const y = cy + Math.sin(angle) * (tableR - 9);
    ctx.fillStyle = '#fbfbfb';
    ctx.beginPath();
    ctx.arc(x, y, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d2cdc4';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160, 200, 210, 0.95)';
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * 4.5, y + Math.sin(angle) * 4.5, 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#1a6434';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 7, 4.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d23a58';
  ctx.beginPath();
  ctx.arc(cx - 2, cy, 2.1, 0, Math.PI * 2);
  ctx.arc(cx + 2.4, cy + 1.5, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4efe2';
  for (const dx of [-9, 9]) {
    ctx.fillRect(cx + dx - 1, cy - 4, 2, 7);
    ctx.fillStyle = '#ffb45a';
    ctx.beginPath();
    ctx.arc(cx + dx, cy - 5.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4efe2';
  }
}

function paintDiningTables(ctx, world) {
  const spots = [
    [4, 14.9], [10, 14.9], [16, 14.9],
    [4, 18.85], [10, 18.85], [16, 18.85],
  ];
  for (const [col, row] of spots) {
    const cell = at(world, Math.round(col), Math.round(row));
    if (!cell || cell.kind === 'wall') continue;
    paintBanquetTable(ctx, col, row);
  }
}
