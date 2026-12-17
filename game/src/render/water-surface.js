import { TILE, MAP_W, MAP_H, at, hash01 } from './material-floors.js';
import { traceRound } from './prop-painter.js';

const SIZE = 256;

function buildCaustic(salt) {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  const step = 28;
  for (let gy = 0; gy < SIZE + step; gy += step) {
    for (let gx = 0; gx < SIZE + step; gx += step) {
      const x = gx + (hash01(gx, gy, salt) - 0.5) * 16;
      const y = gy + (hash01(gx, gy, salt + 4) - 0.5) * 16;
      const radius = 8 + hash01(gx, gy, salt + 9) * 7;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, 'rgba(255,255,255,0.75)');
      glow.addColorStop(0.4, 'rgba(220,255,255,0.22)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.15;
  for (let i = 0; i < 12; i += 1) {
    const x = hash01(i, salt, 11) * SIZE;
    const y = hash01(i, salt, 12) * SIZE;
    const len = 20 + hash01(i, salt, 13) * 26;
    const ang = hash01(i, salt, 14) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(ang + 0.8) * len * 0.55,
      y + Math.sin(ang + 0.8) * len * 0.55,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len,
    );
    ctx.stroke();
  }
  return canvas;
}

function waterCells(world) {
  const cells = [];
  for (const row of world.tiles) {
    for (const cell of row) if (cell.kind === 'water') cells.push(cell);
  }
  return cells;
}

function cluster(cells) {
  const byKey = new Map(cells.map((cell) => [`${cell.col},${cell.row}`, cell]));
  const seen = new Set();
  const bodies = [];
  for (const cell of cells) {
    const start = `${cell.col},${cell.row}`;
    if (seen.has(start)) continue;
    const body = [];
    const stack = [cell];
    seen.add(start);
    while (stack.length) {
      const cur = stack.pop();
      body.push(cur);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const key = `${cur.col + dc},${cur.row + dr}`;
        if (seen.has(key) || !byKey.has(key)) continue;
        seen.add(key);
        stack.push(byKey.get(key));
      }
    }
    bodies.push(body);
  }
  return bodies;
}

function bounds(body) {
  let minC = Infinity;
  let minR = Infinity;
  let maxC = -1;
  let maxR = -1;
  for (const cell of body) {
    minC = Math.min(minC, cell.col);
    minR = Math.min(minR, cell.row);
    maxC = Math.max(maxC, cell.col);
    maxR = Math.max(maxR, cell.row);
  }
  return {
    minC, minR, maxC, maxR,
    x: minC * TILE,
    y: minR * TILE,
    w: (maxC - minC + 1) * TILE,
    h: (maxR - minR + 1) * TILE,
    solid: (maxC - minC + 1) * (maxR - minR + 1) === body.length,
  };
}

function isHotTub(world, body) {
  const named = world.props.some((prop) => prop.char === 'H' && /tub/i.test(prop.name));
  if (!named) return false;
  return body.some((cell) => {
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (at(world, cell.col + dc, cell.row + dr)?.char === 'H') return true;
    }
    return false;
  });
}

function styleOf(world, body) {
  if (isHotTub(world, body)) return 'hottub';
  if (world.id === 2 || world.id === 5) return 'fountain';
  return 'pool';
}

function clipBody(ctx, body) {
  ctx.beginPath();
  for (const cell of body) ctx.rect(cell.col * TILE, cell.row * TILE, TILE, TILE);
  ctx.clip();
}

function blit(ctx, tile, ox, oy, x0, y0, x1, y1) {
  const startX = x0 - ((x0 - ox) % SIZE + SIZE) % SIZE;
  const startY = y0 - ((y0 - oy) % SIZE + SIZE) % SIZE;
  for (let y = startY; y < y1; y += SIZE) {
    for (let x = startX; x < x1; x += SIZE) ctx.drawImage(tile, x, y);
  }
}

function paintFoam(ctx, world, body) {
  for (const cell of body) {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    const edges = [
      [0, -1, x, y, TILE, 4],
      [0, 1, x, y + TILE - 4, TILE, 4],
      [-1, 0, x, y, 4, TILE],
      [1, 0, x + TILE - 4, y, 4, TILE],
    ];
    for (const [dc, dr, rx, ry, rw, rh] of edges) {
      if (at(world, cell.col + dc, cell.row + dr)?.kind === 'water') continue;
      ctx.fillStyle = 'rgba(236, 250, 252, 0.28)';
      ctx.fillRect(rx, ry, rw, rh);
    }
  }
}

function paintFountainRim(ctx, box, time) {
  if (!box.solid) return;
  const x = box.x + 6;
  const y = box.y + 6;
  const w = box.w - 12;
  const h = box.h - 12;
  ctx.strokeStyle = '#efe6d4';
  ctx.lineWidth = 5;
  traceRound(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.2;
  traceRound(ctx, x + 2, y + 2, w - 4, h - 4, 8);
  ctx.stroke();
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  ctx.fillStyle = '#d9d0c2';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7f3ea';
  ctx.beginPath();
  ctx.arc(cx - 2, cy - 2, 3, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    const radius = ((time * 16 + i * 14) % 28) + 6;
    ctx.strokeStyle = `rgba(255,255,255,${0.35 - i * 0.08})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function paintBubbles(ctx, box, time) {
  for (let i = 0; i < 18; i += 1) {
    const px = box.x + 8 + hash01(i, 4, 1) * (box.w - 16);
    const base = hash01(i, 4, 2);
    const rise = ((base + time * 0.15) % 1);
    const py = box.y + box.h - 6 - rise * (box.h - 10);
    const radius = 1.2 + hash01(i, 4, 3) * 2.4;
    ctx.fillStyle = `rgba(230, 255, 255, ${0.25 + (1 - rise) * 0.45})`;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintSteam(ctx, box, time) {
  for (let i = 0; i < 7; i += 1) {
    const drift = Math.sin(time * 0.7 + i) * 6;
    const px = box.x + box.w * (0.2 + (i % 4) * 0.18) + drift;
    const py = box.y + 8 + Math.sin(time * 0.5 + i * 1.3) * 5 - (i % 3) * 6;
    const radius = 10 + (i % 3) * 4;
    const puff = ctx.createRadialGradient(px, py, 1, px, py, radius);
    puff.addColorStop(0, 'rgba(255,255,255,0.22)');
    puff.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBody(ctx, world, body, time, layerA, layerB) {
  const box = bounds(body);
  const style = styleOf(world, body);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  ctx.save();
  clipBody(ctx, body);
  const tint = style === 'hottub' ? 'rgba(0, 50, 60, 0.28)' : style === 'fountain' ? 'rgba(4, 40, 54, 0.22)' : 'rgba(2, 28, 48, 0.16)';
  ctx.fillStyle = tint;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  const depth = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(box.w, box.h) * 0.65);
  depth.addColorStop(0, 'rgba(120, 230, 240, 0.14)');
  depth.addColorStop(1, 'rgba(0, 12, 24, 0.22)');
  ctx.fillStyle = depth;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.42;
  blit(ctx, layerA, (time * 22) % SIZE, (time * 13) % SIZE, box.x - 4, box.y - 4, box.x + box.w + 4, box.y + box.h + 4);
  ctx.globalAlpha = 0.3;
  blit(ctx, layerB, SIZE - ((time * 14) % SIZE), (time * 18) % SIZE, box.x - 4, box.y - 4, box.x + box.w + 4, box.y + box.h + 4);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(210, 255, 255, 0.16)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    for (let x = box.x; x <= box.x + box.w; x += 6) {
      const y = cy + Math.sin(x * 0.05 + time * 1.1 + i) * (4 + i * 2);
      if (x === box.x) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const shift = (time * 28) % (box.w + 60);
  const sheen = ctx.createLinearGradient(box.x + shift - 30, box.y, box.x + shift + 10, box.y + box.h);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.2)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.globalCompositeOperation = 'source-over';
  paintFoam(ctx, world, body);
  if (style === 'hottub') paintBubbles(ctx, box, time);
  ctx.restore();
  if (style === 'fountain') paintFountainRim(ctx, box, time);
  if (style === 'hottub') paintSteam(ctx, box, time);
}

/** Animated pool, fountain and hot-tub water for the dynamic layer. */
export function createWaterSurface() {
  const layerA = buildCaustic(2);
  const layerB = buildCaustic(9);
  return {
    draw(ctx, world, time) {
      const cells = waterCells(world);
      if (!cells.length) return;
      const clock = time + 1.6;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, MAP_W, MAP_H);
      ctx.clip();
      for (const body of cluster(cells)) paintBody(ctx, world, body, clock, layerA, layerB);
      ctx.restore();
    },
  };
}
