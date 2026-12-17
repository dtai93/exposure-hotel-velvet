/** Mini-map of one floor: Ruby's path, camera icons, and the exit she slipped. */

import { CONFIG } from '../config.js';
import { fullPlate } from './floor-miniatures.js';
import { MONO, setFont } from './ui-draw.js';

const HEAT = {
  clear: '#f7f4ee',
  sus: '#ffb020',
  seen: '#ff3348',
};

const FACE = {
  east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2,
  'south-east': Math.PI / 4, 'south-west': Math.PI * 0.75,
  'north-east': -Math.PI / 4, 'north-west': -Math.PI * 0.75,
};

function floorColor(cell) {
  if (!cell || cell.kind === 'wall' || cell.kind === 'column') return '#1a1416';
  if (cell.kind === 'glass') return '#8fd0dc';
  if (cell.kind === 'water') return '#1f8a96';
  if (cell.kind === 'prop' || cell.kind === 'hiding') return '#3a2a28';
  if (cell.kind === 'door' || cell.kind === 'keydoor') return '#6a5030';
  const floor = cell.floor;
  if (floor === ',') return '#7a3040';
  if (floor === '_') return '#8a5a32';
  if (floor === 't') return '#c5c8c2';
  if (floor === 'c') return '#6e7278';
  if (floor === '=') return '#465058';
  if (floor === ':') return '#d9cbb6';
  if (floor === 'd') return '#2a2428';
  return '#4a4448';
}

function guardMark(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(facing || 0);
  ctx.fillStyle = 'rgba(255, 64, 84, 0.42)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 15, -0.42, 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#14284a';
  ctx.beginPath();
  ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(-3.1, -4.4, 6.2, 2.3);
  ctx.strokeStyle = '#f7f4ee';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function cameraIcon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#141014';
  ctx.strokeStyle = '#f7f4ee';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(-6.5, -4.2, 11, 8, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2.4, -0.2, 2.3, 0, Math.PI * 2);
  ctx.fillStyle = '#9fd7ff';
  ctx.fill();
  ctx.restore();
}

function strokeHeat(ctx, heat) {
  ctx.strokeStyle = HEAT[heat] || HEAT.clear;
  ctx.stroke();
}

/** world is a loaded level. route is { points, photos }. unseen labels the exit. */
export function paintRouteReplay(ctx, world, route, x, y, w, h, unseen) {
  const cols = CONFIG.cols;
  const rows = CONFIG.rows;
  const pad = 16;
  const cw = (w - pad * 2) / cols;
  const ch = (h - pad * 2) / rows;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#120e10';
  ctx.fillRect(x, y, w, h);
  const plate = world?.id ? fullPlate(world.id) : null;
  let mapX = x + pad;
  let mapY = y + pad;
  let mapW = w - pad * 2;
  let mapH = h - pad * 2 - 8;
  if (plate) {
    const scale = Math.min(mapW / plate.width, mapH / plate.height);
    const dw = plate.width * scale;
    const dh = plate.height * scale;
    mapX = x + (w - dw) / 2;
    mapY = y + 18 + (mapH - dh) / 2;
    mapW = dw;
    mapH = dh;
    ctx.save();
    ctx.filter = 'brightness(0.7)';
    ctx.drawImage(plate, mapX, mapY, mapW, mapH);
    ctx.filter = 'none';
    ctx.restore();
  } else if (world?.tiles) {
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        ctx.fillStyle = floorColor(world.tiles[row][col]);
        ctx.fillRect(x + pad + col * cw, y + pad + row * ch, cw + 0.4, ch + 0.4);
      }
    }
  }
  const px = (col) => mapX + (col / cols) * mapW;
  const py = (row) => mapY + (row / rows) * mapH;
  const points = route?.points || [];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const thick = Math.max(4.5, cw * 0.42);
  if (points.length > 1) {
    ctx.beginPath();
    ctx.moveTo(px(points[0].x), py(points[0].y));
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(px(points[i].x), py(points[i].y));
    ctx.strokeStyle = 'rgba(8, 4, 8, 0.72)';
    ctx.lineWidth = thick + 3.5;
    ctx.stroke();
  }
  ctx.lineWidth = thick;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 2;
  if (points.length) {
    let heat = points[0].heat || 'clear';
    ctx.beginPath();
    ctx.moveTo(px(points[0].x), py(points[0].y));
    for (let i = 1; i < points.length; i += 1) {
      const next = points[i].heat || 'clear';
      if (next !== heat) {
        strokeHeat(ctx, heat);
        heat = next;
        ctx.beginPath();
        ctx.moveTo(px(points[i - 1].x), py(points[i - 1].y));
      }
      ctx.lineTo(px(points[i].x), py(points[i].y));
    }
    strokeHeat(ctx, heat);
  }
  ctx.shadowBlur = 0;
  for (const guard of world?.guards || []) {
    if (guard.activeWhen || !guard.route?.length) continue;
    const spot = guard.route[0];
    guardMark(ctx, px(spot.col + 0.5), py(spot.row + 0.5), FACE[guard.facing] || 0);
  }
  for (const shot of route?.photos || []) {
    if (shot.x == null) continue;
    cameraIcon(ctx, px(shot.x), py(shot.y));
  }
  const exit = world?.exit;
  if (exit) {
    const ex = px(exit.col + 0.5);
    const ey = py(exit.row + 0.5);
    ctx.fillStyle = unseen ? '#7dffd0' : '#ff5a6a';
    ctx.beginPath();
    ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fill();
    const label = unseen ? 'EXIT · UNSEEN' : 'EXIT';
    setFont(ctx, 800, 12, MONO);
    const tw = ctx.measureText(label).width;
    let lx = ex - tw - 14;
    lx = Math.max(x + 10, Math.min(lx, x + w - tw - 12));
    const ly = Math.max(y + 26, Math.min(ey - 22, y + h - 46));
    ctx.fillStyle = 'rgba(6, 18, 16, 0.92)';
    ctx.beginPath();
    ctx.roundRect(lx - 7, ly - 2, tw + 14, 18, 8);
    ctx.fill();
    ctx.strokeStyle = unseen ? '#7dffd0' : '#ff5a6a';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.fillStyle = unseen ? '#e8fff6' : '#ffd4da';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(label, lx, ly);
  }
  ctx.fillStyle = 'rgba(8, 6, 10, 0.9)';
  ctx.fillRect(x, y + h - 26, w, 26);
  setFont(ctx, 700, 11, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(246,241,232,0.9)';
  ctx.fillText('ROUTE REPLAY', x + 12, y + 8);
  const legend = [['clear', 'unseen'], ['sus', 'suspicious'], ['seen', 'seen']];
  let lx = x + 12;
  const ly = y + h - 18;
  legend.forEach(([heat, label]) => {
    ctx.fillStyle = HEAT[heat];
    ctx.fillRect(lx, ly, 14, 4);
    ctx.fillStyle = '#f6f1e8';
    ctx.fillText(label, lx + 18, ly - 4);
    lx += 18 + ctx.measureText(label).width + 14;
  });
  ctx.restore();
}
