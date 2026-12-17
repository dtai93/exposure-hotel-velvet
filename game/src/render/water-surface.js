import { TILE, MAP_W, MAP_H, at, hash01 } from './material-floors.js';
import { traceRound } from './prop-painter.js';

const SIZE = 256;

function causticPoint(i, j, cols, salt) {
  const ii = ((i % cols) + cols) % cols;
  const jj = ((j % cols) + cols) % cols;
  const jx = ii === 0 ? 0 : (hash01(ii, jj, salt) - 0.5) * 20;
  const jy = jj === 0 ? 0 : (hash01(ii, jj, salt + 5) - 0.5) * 20;
  return { x: (i / cols) * SIZE + jx, y: (j / cols) * SIZE + jy };
}

function strokeCaustic(ctx, a, b, salt) {
  const mx = (a.x + b.x) / 2 + Math.sin((a.y + salt) * 0.08) * 10;
  const my = (a.y + b.y) / 2 + Math.cos((a.x + salt) * 0.07) * 10;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(mx, my, b.x, b.y);
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(210, 255, 255, 0.16)';
  ctx.stroke();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.stroke();
}

/** Seamless-enough network of soft caustic lines. No sparkle dots. */
function buildCaustic(salt) {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  const cols = 6;
  const pts = [];
  for (let j = 0; j <= cols; j += 1) {
    for (let i = 0; i <= cols; i += 1) pts.push(causticPoint(i, j, cols, salt));
  }
  const atPoint = (i, j) => pts[j * (cols + 1) + i];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let j = 0; j <= cols; j += 1) {
    for (let i = 0; i <= cols; i += 1) {
      const p = atPoint(i, j);
      if (i < cols) strokeCaustic(ctx, p, atPoint(i + 1, j), salt + i);
      if (j < cols) strokeCaustic(ctx, p, atPoint(i, j + 1), salt + j);
    }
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
  if (world.id === 2) return 'fountain';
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

function paintInnerShadow(ctx, world, body) {
  for (const cell of body) {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    const edges = [
      [0, -1, x, y, TILE, 9, 'down'],
      [0, 1, x, y + TILE - 9, TILE, 9, 'up'],
      [-1, 0, x, y, 9, TILE, 'right'],
      [1, 0, x + TILE - 9, y, 9, TILE, 'left'],
    ];
    for (const [dc, dr, rx, ry, rw, rh, toward] of edges) {
      if (at(world, cell.col + dc, cell.row + dr)?.kind === 'water') continue;
      const x1 = toward === 'right' ? rx + rw : rx;
      const y1 = toward === 'down' ? ry + rh : ry;
      const x0 = toward === 'left' ? rx + rw : rx;
      const y0 = toward === 'up' ? ry + rh : ry;
      const shade = ctx.createLinearGradient(x0, y0, x1, y1);
      shade.addColorStop(0, 'rgba(2, 16, 28, 0.55)');
      shade.addColorStop(1, 'rgba(2, 16, 28, 0)');
      ctx.fillStyle = shade;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.fillStyle = 'rgba(230, 255, 255, 0.45)';
      if (dr !== 0) ctx.fillRect(rx, dr < 0 ? ry : ry + rh - 1, rw, 1);
      else ctx.fillRect(dc < 0 ? rx : rx + rw - 1, ry, 1, rh);
    }
  }
}

function paintPoolFloor(ctx, box, lanes) {
  ctx.save();
  ctx.strokeStyle = 'rgba(210, 240, 240, 0.28)';
  ctx.lineWidth = 1;
  for (let x = box.x; x <= box.x + box.w; x += TILE) {
    ctx.beginPath();
    ctx.moveTo(x, box.y);
    ctx.lineTo(x, box.y + box.h);
    ctx.stroke();
  }
  for (let y = box.y; y <= box.y + box.h; y += TILE) {
    ctx.beginPath();
    ctx.moveTo(box.x, y);
    ctx.lineTo(box.x + box.w, y);
    ctx.stroke();
  }
  if (lanes) {
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.setLineDash([8, 12]);
    const bands = 3;
    for (let i = 1; i < bands; i += 1) {
      const y = box.y + (box.h * i) / bands;
      ctx.beginPath();
      ctx.moveTo(box.x + 10, y);
      ctx.lineTo(box.x + box.w - 10, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function paintTubShimmer(ctx, box, time) {
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const drift = (time * 0.08 + i * 0.17) % 1;
    const x = box.x + 8 + drift * (box.w - 28);
    const y = box.y + 8 + ((i * 37) % Math.max(12, box.h - 16));
    ctx.strokeStyle = 'rgba(230, 255, 255, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8, y + Math.sin(time + i) * 4, x + 16, y + 1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(180, 240, 245, 0.2)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

function paintStreaks(ctx, box, time) {
  const count = Math.max(2, Math.min(5, Math.round(box.h / 48)));
  for (let i = 0; i < count; i += 1) {
    const travel = (time * 0.12 + i * 0.31) % 1;
    const y = box.y + 14 + ((i + 0.5) / count) * (box.h - 28);
    const x = box.x - 50 + travel * (box.w + 90);
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 40);
    glow.addColorStop(0, 'rgba(255,255,255,0.28)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(x, y, 40, 2.4, 0.06, 0, Math.PI * 2);
    ctx.fill();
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
  for (let i = 0; i < 8; i += 1) {
    const px = box.x + 10 + hash01(i, 4, 1) * (box.w - 20);
    const rise = (hash01(i, 4, 2) + time * 0.12) % 1;
    const py = box.y + box.h - 8 - rise * (box.h - 14);
    const radius = 2.4 + hash01(i, 4, 3) * 2.2;
    const puff = ctx.createRadialGradient(px, py, 0, px, py, radius);
    puff.addColorStop(0, `rgba(230, 255, 255, ${0.15 + (1 - rise) * 0.35})`);
    puff.addColorStop(1, 'rgba(230, 255, 255, 0)');
    ctx.fillStyle = puff;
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

function paintPlungeSteps(ctx, box) {
  const sx = box.x + box.w - 46;
  const sy = box.y + 10;
  ctx.fillStyle = 'rgba(214, 236, 236, 0.38)';
  ctx.fillRect(sx, sy, 34, 12);
  ctx.fillRect(sx + 8, sy + 16, 26, 12);
  ctx.fillRect(sx + 16, sy + 32, 18, 12);
  ctx.strokeStyle = 'rgba(236, 246, 248, 0.85)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(box.x + box.w - 18, box.y + 8);
  ctx.lineTo(box.x + box.w - 18, box.y + box.h - 16);
  ctx.moveTo(box.x + box.w - 8, box.y + 8);
  ctx.lineTo(box.x + box.w - 8, box.y + box.h - 16);
  ctx.moveTo(box.x + box.w - 18, box.y + 24);
  ctx.lineTo(box.x + box.w - 8, box.y + 24);
  ctx.moveTo(box.x + box.w - 18, box.y + 40);
  ctx.lineTo(box.x + box.w - 8, box.y + 40);
  ctx.stroke();
}

function paintBody(ctx, world, body, time, layerA, layerB) {
  const box = bounds(body);
  const style = styleOf(world, body);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  ctx.save();
  clipBody(ctx, body);
  const shallow = style === 'hottub' ? '#147888' : style === 'fountain' ? '#3ec4d4' : '#2ec4d0';
  const deep = style === 'hottub' ? '#06343e' : style === 'fountain' ? '#127888' : '#08345c';
  ctx.fillStyle = shallow;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  if (style === 'pool') paintPoolFloor(ctx, box, world.id === 4 && box.w > 400);
  const reach = Math.max(box.w, box.h) * 0.72;
  const depth = ctx.createRadialGradient(cx, cy + box.h * 0.08, Math.min(box.w, box.h) * 0.12, cx, cy, reach);
  depth.addColorStop(0, deep);
  depth.addColorStop(0.55, 'rgba(8, 70, 100, 0.28)');
  depth.addColorStop(1, 'rgba(170, 240, 235, 0.2)');
  ctx.fillStyle = depth;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  const edge = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.h);
  edge.addColorStop(0, 'rgba(190, 250, 245, 0.28)');
  edge.addColorStop(0.18, 'rgba(190, 250, 245, 0)');
  edge.addColorStop(0.82, 'rgba(190, 250, 245, 0)');
  edge.addColorStop(1, 'rgba(190, 250, 245, 0.28)');
  ctx.fillStyle = edge;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.globalCompositeOperation = 'lighter';
  if (style === 'hottub') {
    ctx.globalAlpha = 1;
    paintTubShimmer(ctx, box, time);
  } else {
    const caustic = style === 'fountain' ? 0.4 : 0.5;
    ctx.globalAlpha = caustic;
    blit(ctx, layerA, (time * 18) % SIZE, (time * 11) % SIZE, box.x - 8, box.y - 8, box.x + box.w + 8, box.y + box.h + 8);
    ctx.globalAlpha = caustic * 0.7;
    blit(ctx, layerB, SIZE - ((time * 12) % SIZE), (time * 16) % SIZE, box.x - 8, box.y - 8, box.x + box.w + 8, box.y + box.h + 8);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  if (style !== 'hottub') paintStreaks(ctx, box, time);
  paintInnerShadow(ctx, world, body);
  if (style === 'hottub') paintBubbles(ctx, box, time);
  if (world.id === 6) paintPlungeSteps(ctx, box);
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
