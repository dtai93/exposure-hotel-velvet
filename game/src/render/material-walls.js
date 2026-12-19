import { TILE, MAP_W, MAP_H, at, floorAt, hash01, clipCells } from './material-floors.js';

const GOLD = {
  2: '#e8c56a',
  3: '#f0d2a4',
  4: '#e6c478',
  5: '#f3d29a',
  6: '#e4c27a',
  13: '#e8b0c8',
  14: '#d07060',
  15: '#9eb4c8',
  16: '#d5e6f2',
};

function paintLabel(ctx, text, x, y, color, size) {
  ctx.font = `700 ${size}px Segoe UI, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(16, 12, 8, 0.82)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function paintThresholds(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      const key = floorAt(world, cell.col, cell.row);
      if (!key || key === '~' || key === '=' || key === ',') continue;
      const east = floorAt(world, cell.col + 1, cell.row);
      const south = floorAt(world, cell.col, cell.row + 1);
      if (east && east !== key && east !== '~' && east !== '=' && east !== ',') {
        brass(ctx, cell.col * TILE + TILE - 2, cell.row * TILE, 4, TILE);
      }
      if (south && south !== key && south !== '~' && south !== '=' && south !== ',') {
        brass(ctx, cell.col * TILE, cell.row * TILE + TILE - 2, TILE, 4);
      }
    }
  }
}

function brass(ctx, x, y, w, h) {
  ctx.fillStyle = '#5e4b38';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f0e0bc';
  if (w > h) ctx.fillRect(x, y, w, 1);
  else ctx.fillRect(x, y, 1, h);
  ctx.fillStyle = '#3a2c20';
  if (w > h) ctx.fillRect(x, y + h - 1, w, 1);
  else ctx.fillRect(x + w - 1, y, 1, h);
}

function paintCarpetBorders(ctx, world) {
  const gold = GOLD[world.id] ?? '#e6c98a';
  const bandWidth = 10;
  for (const line of world.tiles) {
    for (const cell of line) {
      if (floorAt(world, cell.col, cell.row) !== ',') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      const edges = [
        [0, -1, (w) => [x, y, TILE, w], (w) => [x, y + w - 1, TILE, 1]],
        [0, 1, (w) => [x, y + TILE - w, TILE, w], (w) => [x, y + TILE - w, TILE, 1]],
        [-1, 0, (w) => [x, y, w, TILE], (w) => [x + w - 1, y, 1, TILE]],
        [1, 0, (w) => [x + TILE - w, y, w, TILE], (w) => [x + TILE - w, y, 1, TILE]],
      ];
      for (const [dc, dr, band, hair] of edges) {
        const n = at(world, cell.col + dc, cell.row + dr);
        const nFloor = floorAt(world, cell.col + dc, cell.row + dr);
        const blocked = !n || n.kind === 'wall' || n.kind === 'glass' || n.kind === 'column' || n.kind === 'keydoor';
        const other = nFloor && nFloor !== ',' && nFloor !== '~';
        if (!blocked && !other) continue;
        const [bx, by, bw, bh] = band(bandWidth);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = gold;
        const [hx, hy, hw, hh] = hair(bandWidth);
        ctx.fillRect(hx, hy, hw, hh);
        ctx.restore();
      }
    }
  }
}

function paintHazardStripes(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (floorAt(world, cell.col, cell.row) !== '=') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      const bands = [
        [0, -1, x, y, TILE, 7],
        [0, 1, x, y + TILE - 7, TILE, 7],
        [-1, 0, x, y, 7, TILE],
        [1, 0, x + TILE - 7, y, 7, TILE],
      ];
      for (const [dc, dr, rx, ry, rw, rh] of bands) {
        const nFloor = floorAt(world, cell.col + dc, cell.row + dr);
        if (nFloor == null || nFloor === '=') continue;
        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, ry, rw, rh);
        ctx.clip();
        for (let i = -TILE; i < TILE * 2; i += 6) {
          ctx.fillStyle = (Math.floor(i / 6) % 2 === 0) ? '#f2c314' : '#1a1814';
          ctx.beginPath();
          ctx.moveTo(x + i, y);
          ctx.lineTo(x + i + 6, y);
          ctx.lineTo(x + i + 6 + 20, y + TILE);
          ctx.lineTo(x + i + 20, y + TILE);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }
}

function paintArrow(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#f6c513';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-7, -5.5);
  ctx.lineTo(-3.5, 0);
  ctx.lineTo(-7, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function frontOfStall(world, prop) {
  const north = openSpan(world, prop.col, prop.row - 1, prop.w);
  const south = openSpan(world, prop.col, prop.row + prop.h, prop.w);
  const col = prop.col + (prop.w >> 1);
  if (south >= north) return { col, row: prop.row + prop.h, back: 'north' };
  return { col, row: prop.row - 1, back: 'south' };
}

function openSpan(world, col, row, w) {
  let n = 0;
  for (let i = 0; i < w; i += 1) {
    const cell = at(world, col + i, row);
    if (cell && cell.kind !== 'wall' && cell.kind !== 'column') n += 1;
  }
  return n;
}

/** Level 1 white bay-side lines, numbers, arrows and the limo's reserved stall. */
function paintParking(ctx, world) {
  if (world.id !== 1) return;
  let stall = 12;
  for (const prop of world.props) {
    if (prop.char !== 'A') continue;
    const x = prop.col * TILE;
    const y = prop.row * TILE;
    const w = prop.w * TILE;
    const h = prop.h * TILE;
    const limo = prop.note?.role === 'limo';
    const horizontal = w >= h;
    ctx.strokeStyle = limo ? 'rgba(255,255,255,0.92)' : 'rgba(236, 236, 232, 0.88)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    const inset = 8;
    if (horizontal) {
      ctx.moveTo(x + inset, y + 1.5);
      ctx.lineTo(x + w - inset, y + 1.5);
      ctx.moveTo(x + inset, y + h - 1.5);
      ctx.lineTo(x + w - inset, y + h - 1.5);
    } else {
      ctx.moveTo(x + 1.5, y + inset);
      ctx.lineTo(x + 1.5, y + h - inset);
      ctx.moveTo(x + w - 1.5, y + inset);
      ctx.lineTo(x + w - 1.5, y + h - inset);
    }
    ctx.stroke();
    const front = frontOfStall(world, prop);
    const stopY = front.back === 'north' ? y + 4 : y + h - 7;
    ctx.fillStyle = 'rgba(70, 68, 64, 0.85)';
    ctx.fillRect(x + 14, stopY, w - 28, 3);
    let tx = x + w / 2;
    let ty = y + h / 2;
    if (horizontal) ty = front.back === 'north' ? y + h + 12 : y - 10;
    else tx = front.back === 'west' ? x + w + 16 : x - 16;
    if (limo) paintLabel(ctx, 'RESERVED', tx, ty, '#f7f4ee', 8);
    else {
      paintLabel(ctx, String(stall), tx, ty, '#f6f1e4', 11);
      stall += 1;
    }
  }
  const laneRows = new Set([1, 4, 9, 15, 18]);
  for (const line of world.tiles) {
    for (const cell of line) {
      if (!laneRows.has(cell.row) || cell.col % 10 !== 5) continue;
      if (cell.char !== 'c' && cell.char !== 'd') continue;
      const left = at(world, cell.col - 1, cell.row);
      const right = at(world, cell.col + 1, cell.row);
      const open = (ch) => ch === 'c' || ch === 'd';
      if (!open(left?.char) || !open(right?.char)) continue;
      const angle = cell.row % 8 < 4 ? 0 : Math.PI;
      paintArrow(ctx, cell.col * TILE + TILE / 2, cell.row * TILE + TILE / 2, angle);
    }
  }
}

function shadeEdge(ctx, x, y, w, h, toward, alpha) {
  const x1 = toward === 'right' ? x + w : toward === 'left' ? x : x;
  const y1 = toward === 'down' ? y + h : toward === 'up' ? y : y;
  const x0 = toward === 'left' ? x + w : x;
  const y0 = toward === 'up' ? y + h : y;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function castsOcclusion(cell) {
  return !cell || cell.kind === 'wall' || cell.kind === 'column' || cell.kind === 'keydoor';
}

function paintOcclusion(ctx, world) {
  const depth = 14;
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind === 'wall') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      const n = at(world, cell.col, cell.row - 1);
      const s = at(world, cell.col, cell.row + 1);
      const w = at(world, cell.col - 1, cell.row);
      const e = at(world, cell.col + 1, cell.row);
      if (castsOcclusion(n)) {
        shadeEdge(ctx, x, y, TILE, depth, 'down', 0.62);
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(x, y, TILE, 3);
      }
      if (castsOcclusion(s)) {
        shadeEdge(ctx, x, y + TILE - depth, TILE, depth, 'up', 0.5);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x, y + TILE - 3, TILE, 3);
      }
      if (castsOcclusion(w)) {
        shadeEdge(ctx, x, y, depth, TILE, 'right', 0.55);
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(x, y, 3, TILE);
      }
      if (castsOcclusion(e)) {
        shadeEdge(ctx, x + TILE - depth, y, depth, TILE, 'left', 0.4);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x + TILE - 3, y, 3, TILE);
      }
      if (n?.kind === 'glass') shadeEdge(ctx, x, y, TILE, 6, 'down', 0.22);
      if (s?.kind === 'glass') shadeEdge(ctx, x, y + TILE - 6, TILE, 6, 'up', 0.22);
      if (w?.kind === 'glass') shadeEdge(ctx, x, y, 6, TILE, 'right', 0.22);
      if (e?.kind === 'glass') shadeEdge(ctx, x + TILE - 6, y, 6, TILE, 'left', 0.22);
    }
  }
}

function passageAxis(world, cell) {
  const w = at(world, cell.col - 1, cell.row)?.kind === 'wall';
  const e = at(world, cell.col + 1, cell.row)?.kind === 'wall';
  const n = at(world, cell.col, cell.row - 1)?.kind === 'wall';
  const s = at(world, cell.col, cell.row + 1)?.kind === 'wall';
  if ((w || e) && !(n && s)) return 'ns';
  if (n || s) return 'ew';
  return w || e ? 'ns' : 'ew';
}

function paintDoorPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = '#4a301c';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255, 220, 180, 0.2)';
  if (h > w) ctx.fillRect(x, y, 1, h);
  else ctx.fillRect(x, y, w, 1);
  const pad = 2;
  ctx.fillStyle = '#3a2416';
  if (h > w) {
    const panelH = (h - pad * 3) / 2;
    ctx.fillRect(x + pad, y + pad, w - pad * 2, panelH);
    ctx.fillRect(x + pad, y + pad * 2 + panelH, w - pad * 2, panelH);
    ctx.fillStyle = '#a0784c';
    ctx.fillRect(x + pad + 1, y + pad + 1, w - pad * 2 - 2, Math.max(1, panelH - 2));
    ctx.fillRect(x + pad + 1, y + pad * 2 + panelH + 1, w - pad * 2 - 2, Math.max(1, panelH - 2));
    ctx.strokeStyle = 'rgba(42, 24, 12, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + h * 0.28);
    ctx.lineTo(x + w - 3, y + h * 0.28);
    ctx.moveTo(x + 3, y + h * 0.72);
    ctx.lineTo(x + w - 3, y + h * 0.72);
    ctx.stroke();
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(x + w - 2, y, 2, h);
  } else {
    const panelW = (w - pad * 3) / 2;
    ctx.fillRect(x + pad, y + pad, panelW, h - pad * 2);
    ctx.fillRect(x + pad * 2 + panelW, y + pad, panelW, h - pad * 2);
    ctx.fillStyle = '#a0784c';
    ctx.fillRect(x + pad + 1, y + pad + 1, Math.max(1, panelW - 2), h - pad * 2 - 2);
    ctx.fillRect(x + pad * 2 + panelW + 1, y + pad + 1, Math.max(1, panelW - 2), h - pad * 2 - 2);
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(x, y + h - 2, w, 2);
  }
}

function paintHingeKnuckles(ctx, x, y, w, h, onStart) {
  ctx.fillStyle = '#2a261f';
  if (h > w) {
    const hx = onStart ? x - 1 : x + w - 2;
    ctx.fillRect(hx, y + 2, 3, 6);
    ctx.fillRect(hx, y + h - 8, 3, 6);
    ctx.fillStyle = '#d7b56a';
    ctx.fillRect(hx + 0.8, y + 4, 1.6, 2);
    ctx.fillRect(hx + 0.8, y + h - 6, 1.6, 2);
  } else {
    const hy = onStart ? y - 1 : y + h - 2;
    ctx.fillRect(x + 2, hy, 6, 3);
    ctx.fillRect(x + w - 8, hy, 6, 3);
    ctx.fillStyle = '#d7b56a';
    ctx.fillRect(x + 4, hy + 0.8, 2, 1.6);
    ctx.fillRect(x + w - 6, hy + 0.8, 2, 1.6);
  }
}

function paintOpenDoors(ctx, world) {
  const leafLong = 30;
  const leafThick = 18;
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'door' && !(cell.kind === 'keydoor' && cell.unlocked)) continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      const axis = passageAxis(world, cell);
      if (axis === 'ns') {
        const hingeWest = at(world, cell.col - 1, cell.row)?.kind === 'wall';
        const hx = hingeWest ? x + 1 : x + TILE - 1 - leafThick;
        paintDoorPanel(ctx, hx, y + 1, leafThick, leafLong);
        paintHingeKnuckles(ctx, hx, y + 1, leafThick, leafLong, hingeWest);
      } else {
        const hingeNorth = at(world, cell.col, cell.row - 1)?.kind === 'wall';
        const hy = hingeNorth ? y + 1 : y + TILE - 1 - leafThick;
        paintDoorPanel(ctx, x + 1, hy, leafLong, leafThick);
        paintHingeKnuckles(ctx, x + 1, hy, leafLong, leafThick, hingeNorth);
      }
    }
  }
}

function paintKeycardDoors(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'keydoor') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      const axis = passageAxis(world, cell);
      const lx = axis === 'ns' ? x + TILE - 5 : x + 15;
      const ly = axis === 'ns' ? y + 15 : y + TILE - 5;
      if (cell.unlocked) {
        const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 8);
        glow.addColorStop(0, 'rgba(80, 230, 140, 0.95)');
        glow.addColorStop(1, 'rgba(40, 200, 110, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3ddc7a';
        ctx.beginPath();
        ctx.arc(lx, ly, 2.4, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      if (axis === 'ns') {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x + 1, y + 16, TILE - 2, 7);
        ctx.fillStyle = '#3a3028';
        ctx.fillRect(x, y + 11, TILE, 8);
        ctx.fillStyle = '#6a4630';
        ctx.fillRect(x + 2, y + 12, TILE - 4, 6);
        ctx.fillStyle = '#8a5c3c';
        ctx.fillRect(x + 4, y + 13, 10, 4);
        ctx.fillRect(x + 18, y + 13, 9, 4);
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x + 16, y + 1, 7, TILE - 2);
        ctx.fillStyle = '#3a3028';
        ctx.fillRect(x + 11, y, 8, TILE);
        ctx.fillStyle = '#6a4630';
        ctx.fillRect(x + 12, y + 2, 6, TILE - 4);
        ctx.fillStyle = '#8a5c3c';
        ctx.fillRect(x + 13, y + 4, 4, 10);
        ctx.fillRect(x + 13, y + 18, 4, 9);
      }
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 8);
      glow.addColorStop(0, 'rgba(255, 48, 64, 0.95)');
      glow.addColorStop(1, 'rgba(255, 40, 50, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff3144';
      ctx.beginPath();
      ctx.arc(lx, ly, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(lx - 0.6, ly - 0.6, 1.2, 1.2);
    }
  }
}

function traceChamfer(ctx, x, y, size, cut) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + size - cut, y);
  ctx.lineTo(x + size, y + cut);
  ctx.lineTo(x + size, y + size - cut);
  ctx.lineTo(x + size - cut, y + size);
  ctx.lineTo(x + cut, y + size);
  ctx.lineTo(x, y + size - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function paintGaragePillar(ctx, cx, cy) {
  const size = 24;
  const x = cx - size / 2;
  const y = cy - size / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  traceChamfer(ctx, x + 4, y + 5, size, 5);
  ctx.fill();
  ctx.fillStyle = '#3e464e';
  traceChamfer(ctx, x - 2, y - 2, size + 4, 5);
  ctx.fill();
  const face = ctx.createLinearGradient(x, y, x + size, y + size);
  face.addColorStop(0, '#c5ced6');
  face.addColorStop(0.38, '#8d969e');
  face.addColorStop(1, '#4c545c');
  ctx.fillStyle = face;
  traceChamfer(ctx, x, y, size, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 1.4);
  ctx.lineTo(x + size - 4, y + 1.4);
  ctx.moveTo(x + 1.4, y + 4);
  ctx.lineTo(x + 1.4, y + size * 0.55);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(24, 28, 32, 0.4)';
  ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
}

function paintRoundColumn(ctx, cx, cy) {
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(cx + 2.5, cy + 4.5, 15, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d5cbbd';
  ctx.beginPath();
  ctx.arc(cx, cy, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 250, 242, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx - 0.4, cy - 0.4, 12.6, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(78, 64, 48, 0.45)';
  ctx.beginPath();
  ctx.arc(cx, cy, 12.6, 0.1, Math.PI * 0.72);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(96, 82, 66, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 11.1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#efe6da';
  ctx.beginPath();
  ctx.arc(cx, cy, 9.8, 0, Math.PI * 2);
  ctx.fill();
  const shade = ctx.createLinearGradient(cx - 8, cy - 8, cx + 8, cy + 8);
  shade.addColorStop(0, 'rgba(255,255,255,0.16)');
  shade.addColorStop(0.55, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(70, 56, 42, 0.16)');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(cx, cy, 9.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(cx - 3.4, cy - 3.1, 2.1, 1.05, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

function paintPillars(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'column') continue;
      const cx = (cell.col + 0.5) * TILE;
      const cy = (cell.row + 0.5) * TILE;
      if (world.id === 1) paintGaragePillar(ctx, cx, cy);
      else paintRoundColumn(ctx, cx, cy);
    }
  }
}

function paintWaterEdges(ctx, world) {
  const coping = world.id === 4 ? '#e4e0d8' : '#efe6d6';
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'water') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      const sides = [
        [0, -1, x, y, TILE, 7, x, y],
        [0, 1, x, y + TILE - 7, TILE, 7, x, y + TILE - 1],
        [-1, 0, x, y, 7, TILE, x, y],
        [1, 0, x + TILE - 7, y, 7, TILE, x + TILE - 1, y],
      ];
      for (const [dc, dr, rx, ry, rw, rh, fx, fy] of sides) {
        const n = at(world, cell.col + dc, cell.row + dr);
        if (n?.kind === 'water') continue;
        ctx.fillStyle = 'rgba(0, 24, 32, 0.4)';
        ctx.fillRect(rx, ry, rw, rh);
        ctx.fillStyle = 'rgba(236, 255, 255, 0.6)';
        if (dr !== 0) ctx.fillRect(fx, fy, TILE, 1);
        else ctx.fillRect(fx, fy, 1, TILE);
        if (!n || n.kind === 'wall' || n.kind === 'glass') continue;
        const nx = n.col * TILE;
        const ny = n.row * TILE;
        const lip = 7;
        ctx.fillStyle = 'rgba(40, 36, 30, 0.35)';
        if (dr === -1) ctx.fillRect(nx, ny + TILE - lip - 2, TILE, lip + 2);
        if (dr === 1) ctx.fillRect(nx, ny, TILE, lip + 2);
        if (dc === -1) ctx.fillRect(nx + TILE - lip - 2, ny, lip + 2, TILE);
        if (dc === 1) ctx.fillRect(nx, ny, lip + 2, TILE);
        ctx.fillStyle = coping;
        if (dr === -1) ctx.fillRect(nx, ny + TILE - lip, TILE, lip);
        if (dr === 1) ctx.fillRect(nx, ny, TILE, lip);
        if (dc === -1) ctx.fillRect(nx + TILE - lip, ny, lip, TILE);
        if (dc === 1) ctx.fillRect(nx, ny, lip, TILE);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        if (dr === -1) ctx.fillRect(nx, ny + TILE - lip, TILE, 1);
        if (dr === 1) ctx.fillRect(nx, ny + lip - 1, TILE, 1);
        if (dc === -1) ctx.fillRect(nx + TILE - lip, ny, 1, TILE);
        if (dc === 1) ctx.fillRect(nx + lip - 1, ny, 1, TILE);
      }
    }
  }
}

function paintGlassWalls(ctx, world) {
  const glass = [];
  for (const line of world.tiles) {
    for (const cell of line) if (cell.kind === 'glass') glass.push(cell);
  }
  if (!glass.length) return;
  ctx.save();
  clipCells(ctx, glass);
  ctx.fillStyle = 'rgba(168, 224, 230, 0.34)';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = -MAP_H; i < MAP_W + MAP_H; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + MAP_H * 0.85, MAP_H);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 5;
  for (let i = -MAP_H; i < MAP_W + MAP_H; i += 70) {
    ctx.beginPath();
    ctx.moveTo(i + 8, 0);
    ctx.lineTo(i + 8 + MAP_H * 0.85, MAP_H);
    ctx.stroke();
  }
  ctx.restore();
  for (const cell of glass) {
    const x = cell.col * TILE;
    const y = cell.row * TILE;
    const n = at(world, cell.col, cell.row - 1);
    const s = at(world, cell.col, cell.row + 1);
    const w = at(world, cell.col - 1, cell.row);
    const e = at(world, cell.col + 1, cell.row);
    ctx.fillStyle = '#e7eef2';
    if (!n || n.kind !== 'glass') ctx.fillRect(x, y, TILE, 3);
    if (!s || s.kind !== 'glass') ctx.fillRect(x, y + TILE - 3, TILE, 3);
    if (!w || w.kind !== 'glass') ctx.fillRect(x, y, 3, TILE);
    if (!e || e.kind !== 'glass') ctx.fillRect(x + TILE - 3, y, 3, TILE);
    ctx.fillStyle = '#66727a';
    if (!n || n.kind !== 'glass') ctx.fillRect(x, y + 3, TILE, 1);
    if (!s || s.kind !== 'glass') ctx.fillRect(x, y + TILE - 4, TILE, 1);
    if (!w || w.kind !== 'glass') ctx.fillRect(x + 3, y, 1, TILE);
    if (!e || e.kind !== 'glass') ctx.fillRect(x + TILE - 4, y, 1, TILE);
    if (e?.kind === 'glass' && cell.col % 4 === 3) {
      ctx.fillStyle = 'rgba(244, 250, 252, 0.9)';
      ctx.fillRect(x + TILE - 1, y + 5, 2, TILE - 10);
    }
    if (s?.kind === 'glass' && cell.row % 4 === 3 && n?.kind === 'glass') {
      ctx.fillStyle = 'rgba(244, 250, 252, 0.9)';
      ctx.fillRect(x + 5, y + TILE - 1, TILE - 10, 2);
    }
  }
}

function wallStyle(id) {
  if (id === 1) return 'concrete';
  if (id === 3) return 'plaster';
  if (id === 4) return 'stone';
  if (id === 5 || id === 6 || id === 13) return 'lacquer';
  if (id === 14) return 'plaster';
  if (id === 15) return 'concrete';
  if (id === 16) return 'stone';
  return 'walnut';
}

function fillCap(ctx, x, y, style, h) {
  if (style === 'concrete') {
    const tone = 92 + (h * 18) | 0;
    ctx.fillStyle = `rgb(${tone},${tone + 1},${tone - 2})`;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = `rgba(40,42,44,${0.18 + h * 0.15})`;
    ctx.fillRect(x + 4, y + 6 + (h * 8), 14, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x + 2, y + 3, TILE - 6, 1);
    return;
  }
  if (style === 'plaster') {
    const tone = 198 + (h * 16) | 0;
    ctx.fillStyle = `rgb(${tone},${tone - 3},${tone - 8})`;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = `rgba(120,110,100,${0.08 + h * 0.08})`;
    ctx.fillRect(x + 3, y + 8, 18, 3);
    return;
  }
  if (style === 'stone') {
    ctx.fillStyle = `rgb(${132 + (h * 16) | 0},${124 + (h * 12) | 0},${110 + (h * 8) | 0})`;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = 'rgba(70,60,50,0.45)';
    ctx.fillRect(x, y + 15, TILE, 1);
    ctx.fillRect(x + 15, y, 1, 15);
    ctx.fillRect(x + 8, y + 16, 1, TILE - 16);
    return;
  }
  if (style === 'lacquer') {
    ctx.fillStyle = '#14110e';
    ctx.fillRect(x, y, TILE, TILE);
    const gloss = ctx.createLinearGradient(x, y, x + TILE, y + 8);
    gloss.addColorStop(0, 'rgba(255,236,200,0.14)');
    gloss.addColorStop(1, 'rgba(255,236,200,0)');
    ctx.fillStyle = gloss;
    ctx.fillRect(x, y, TILE, 8);
    return;
  }
  const tone = 62 + (h * 18) | 0;
  ctx.fillStyle = `rgb(${tone},${(tone * 0.62) | 0},${(tone * 0.38) | 0})`;
  ctx.fillRect(x, y, TILE, TILE);
  ctx.strokeStyle = 'rgba(40,22,10,0.35)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x + 5, y + 11 + (h * 6));
  ctx.lineTo(x + TILE - 4, y + 16);
  ctx.stroke();
}

function paintHazardCorner(ctx, x, y, corner) {
  ctx.save();
  ctx.beginPath();
  if (corner === 'nw') ctx.rect(x, y, 14, 14);
  if (corner === 'ne') ctx.rect(x + TILE - 14, y, 14, 14);
  if (corner === 'sw') ctx.rect(x, y + TILE - 14, 14, 14);
  if (corner === 'se') ctx.rect(x + TILE - 14, y + TILE - 14, 14, 14);
  ctx.clip();
  ctx.fillStyle = '#f0c428';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 3;
  for (let i = -TILE; i < TILE * 2; i += 8) {
    ctx.beginPath();
    ctx.moveTo(x + i, y);
    ctx.lineTo(x + i + TILE, y + TILE);
    ctx.stroke();
  }
  ctx.restore();
}

function exposedCorners(world, cell) {
  if (cell.col <= 0 || cell.row <= 0 || cell.col >= 39 || cell.row >= 21) return [];
  const open = (col, row) => {
    const next = at(world, col, row);
    return next && next.kind !== 'wall' && next.kind !== 'column';
  };
  const corners = [];
  if (open(cell.col, cell.row - 1) && open(cell.col - 1, cell.row)) corners.push('nw');
  if (open(cell.col, cell.row - 1) && open(cell.col + 1, cell.row)) corners.push('ne');
  if (open(cell.col, cell.row + 1) && open(cell.col - 1, cell.row)) corners.push('sw');
  if (open(cell.col, cell.row + 1) && open(cell.col + 1, cell.row)) corners.push('se');
  return corners;
}

function roomSide(world, cell, dc, dr) {
  const next = at(world, cell.col + dc, cell.row + dr);
  return !next || (next.kind !== 'wall' && next.kind !== 'column');
}

function paintWallCaps(ctx, world) {
  const style = wallStyle(world.id);
  const trim = style === 'lacquer' ? '#e2c56e' : style === 'walnut' ? '#c6a15a' : null;
  const hi = style === 'plaster' ? 'rgba(255,255,255,0.72)' : style === 'lacquer' ? 'rgba(255,228,180,0.32)' : 'rgba(255,248,236,0.38)';
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'wall') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      fillCap(ctx, x, y, style, hash01(cell.col, cell.row, 77));
      const n = roomSide(world, cell, 0, -1);
      const s = roomSide(world, cell, 0, 1);
      const w = roomSide(world, cell, -1, 0);
      const e = roomSide(world, cell, 1, 0);
      ctx.fillStyle = hi;
      if (n) ctx.fillRect(x, y, TILE, 2);
      if (w) ctx.fillRect(x, y, 2, TILE);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      if (s) ctx.fillRect(x, y + TILE - 2, TILE, 2);
      if (e) ctx.fillRect(x + TILE - 2, y, 2, TILE);
      if (trim) {
        ctx.fillStyle = trim;
        if (n) ctx.fillRect(x + 2, y + 3, TILE - 4, 1);
        if (s) ctx.fillRect(x + 2, y + TILE - 4, TILE - 4, 1);
        if (w) ctx.fillRect(x + 3, y + 2, 1, TILE - 4);
        if (e) ctx.fillRect(x + TILE - 4, y + 2, 1, TILE - 4);
      }
      if (style === 'concrete') {
        for (const corner of exposedCorners(world, cell)) paintHazardCorner(ctx, x, y, corner);
      }
    }
  }
}

function paintDoorFrames(ctx, world) {
  const style = wallStyle(world.id);
  const trim = style === 'lacquer' ? '#e2c56e' : style === 'plaster' ? '#f7f3ec' : style === 'concrete' ? '#c5ced4' : style === 'stone' ? '#e4d8c6' : '#e0c27a';
  const jamb = style === 'concrete' ? '#2c3236' : style === 'plaster' ? '#8a847c' : style === 'stone' ? '#5c5348' : '#24180f';
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'door' && cell.kind !== 'keydoor') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      ctx.strokeStyle = jamb;
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
      ctx.strokeStyle = trim;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x + 4, y + 4, TILE - 8, TILE - 8);
    }
  }
}

function paintExitSign(ctx, x, y) {
  ctx.fillStyle = '#042615';
  ctx.fillRect(x, y, 48, 15);
  ctx.fillStyle = '#1fa34a';
  ctx.fillRect(x + 1, y + 1, 46, 13);
  ctx.fillStyle = '#e9ffef';
  ctx.font = '700 10px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', x + 24, y + 8);
}

function paintExits(ctx, world) {
  for (const line of world.tiles) {
    for (const cell of line) {
      if (cell.kind !== 'exit') continue;
      const x = cell.col * TILE;
      const y = cell.row * TILE;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      let wall = [1, 0];
      for (const dir of dirs) {
        if (at(world, cell.col + dir[0], cell.row + dir[1])?.kind === 'wall') wall = dir;
      }
      const [dc, dr] = wall;
      ctx.fillStyle = '#4a1218';
      if (dc !== 0) {
        const leafX = dc > 0 ? x + TILE - 28 : x + 1;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(leafX + 2, y + 8, 26, 8);
        ctx.fillStyle = '#9a1f28';
        ctx.fillRect(leafX, y + 3, 26, 7);
        ctx.fillStyle = '#d5dee4';
        ctx.fillRect(leafX + 4, y + 5, 16, 2.5);
      } else {
        const leafY = dr > 0 ? y + TILE - 28 : y + 1;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(x + 8, leafY + 2, 8, 26);
        ctx.fillStyle = '#9a1f28';
        ctx.fillRect(x + 3, leafY, 7, 26);
        ctx.fillStyle = '#d5dee4';
        ctx.fillRect(x + 5, leafY + 4, 2.5, 16);
      }
      let sx = x + TILE / 2 - 24 - dc * 6;
      let sy = dr === 1 ? y + TILE - 18 : y + 2;
      if (dr === 0) sy = y - 16;
      sx = Math.max(6, Math.min(MAP_W - 54, sx));
      sy = Math.max(4, Math.min(MAP_H - 20, sy));
      paintExitSign(ctx, sx, sy);
    }
  }
}

/** Walls, glass, doors, pillars, exits, transitions and parking paint. */
export function paintArchitecture(ctx, world) {
  paintOcclusion(ctx, world);
  paintThresholds(ctx, world);
  paintCarpetBorders(ctx, world);
  paintHazardStripes(ctx, world);
  paintParking(ctx, world);
  paintWaterEdges(ctx, world);
  paintOpenDoors(ctx, world);
  paintKeycardDoors(ctx, world);
  paintPillars(ctx, world);
  paintGlassWalls(ctx, world);
  paintWallCaps(ctx, world);
  paintDoorFrames(ctx, world);
  paintExits(ctx, world);
}
