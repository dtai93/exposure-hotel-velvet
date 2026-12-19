/** Mini-map of one floor: Ruby's path, camera icons, and the exit she slipped. */

import { CONFIG } from '../config.js';
import { fullPlate } from './floor-miniatures.js';
import { FONT, MONO, setFont } from './ui-draw.js';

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
  if (cell.kind === 'water') return '#2ed8e8';
  if (cell.kind === 'prop' || cell.kind === 'hiding') return '#2ea866';
  if (cell.kind === 'door' || cell.kind === 'keydoor') return '#c99c4a';
  const floor = cell.floor;
  if (floor === ',') return '#a82844';
  if (floor === '_') return '#9c4e2e';
  if (floor === 't') return '#f3e2cc';
  if (floor === 'c') return '#c4a07a';
  if (floor === '=') return '#243f9a';
  if (floor === ':') return '#e8d5b0';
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

function pathInk(point, noir) {
  if (!noir) return null;
  if (point?.heat === 'seen') return '#ff4058';
  if (point?.lit || point?.heat === 'sus') return '#f4c97a';
  return '#8eb4ff';
}

/** Gap between a circle and an axis-aligned rect. Negative when they overlap. */
function circleClearance(rect, cx, cy, radius) {
  const left = rect.x;
  const right = rect.x + rect.w;
  const top = rect.y;
  const bottom = rect.y + rect.h;
  const nx = Math.max(left, Math.min(cx, right));
  const ny = Math.max(top, Math.min(cy, bottom));
  const dx = cx - nx;
  const dy = cy - ny;
  if (dx === 0 && dy === 0) {
    const inset = Math.min(cx - left, right - cx, cy - top, bottom - cy);
    return -(inset + radius);
  }
  return Math.hypot(dx, dy) - radius;
}

/**
 * EXIT pill below the exit, or to the right when below is crowded.
 * Stays 12px clear of beat circles and the exit dot.
 */
function placeExitLabel(ex, ey, tw, bounds, circles, boxH = 22) {
  const padX = 8;
  const need = 12;
  const clamp = (lx, ly) => ({
    // The pill is drawn from lx-8 with width tw+16, so its right edge is lx+tw+8.
    // Keep that edge at least 16px inside the frame (about 14px left of the old clamp).
    lx: Math.max(bounds.x + 8, Math.min(lx, bounds.x + bounds.w - tw - 26)),
    ly: Math.max(bounds.y + 18, Math.min(ly, bounds.y + bounds.h - boxH - 8)),
  });
  const grade = (lx, ly) => {
    const rect = { x: lx - padX, y: ly - 2, w: tw + padX * 2, h: boxH };
    let worst = 999;
    for (const circle of circles) {
      worst = Math.min(worst, circleClearance(rect, circle.x, circle.y, circle.r));
    }
    return { lx, ly, worst };
  };
  const anchors = [
    { lx: ex - tw / 2, ly: ey + 22 },
    { lx: ex + 18, ly: ey - 8 },
    { lx: ex - tw / 2, ly: ey - 36 },
    { lx: ex - tw - 18, ly: ey - 8 },
  ];
  let best = null;
  const consider = (lx, ly) => {
    const spot = clamp(lx, ly);
    const graded = grade(spot.lx, spot.ly);
    if (!best || graded.worst > best.worst) best = graded;
    return graded.worst >= need ? graded : null;
  };
  for (const anchor of anchors) {
    const hit = consider(anchor.lx, anchor.ly);
    if (hit) return hit;
  }
  for (const dir of [1, -1]) {
    for (let step = 1; step <= 10; step += 1) {
      const hit = consider(ex - tw / 2, ey + 22 + dir * step * 8);
      if (hit) return hit;
    }
  }
  return best;
}

/** world is a loaded level. route is { points, photos }. unseen labels the exit. */
export function paintRouteReplay(ctx, world, route, x, y, w, h, unseen, options = {}) {
  const noir = !!options.noir;
  const cols = CONFIG.cols;
  const rows = CONFIG.rows;
  const pad = options.pad ?? 16;
  const topInset = options.topInset ?? 18;
  const bottomInset = options.bottomInset ?? 8;
  const cw = (w - pad * 2) / cols;
  const ch = (h - pad * 2) / rows;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = options.paper ? '#efe4cc' : (noir ? '#1a1230' : '#1a1218');
  ctx.fillRect(x, y, w, h);
  const plate = world?.id ? fullPlate(world.id) : null;
  let mapX = x + pad;
  let mapY = y + topInset;
  let mapW = w - pad * 2;
  let mapH = h - topInset - bottomInset;
  if (plate) {
    const scale = Math.min(mapW / plate.width, mapH / plate.height);
    const dw = plate.width * scale;
    const dh = plate.height * scale;
    mapX = x + (w - dw) / 2;
    mapY = y + topInset + (mapH - dh) / 2;
    mapW = dw;
    mapH = dh;
    ctx.save();
    ctx.filter = 'brightness(1.08) saturate(1.22)';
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
    if (noir) {
      ctx.strokeStyle = '#1b1220';
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = '#f5b62b';
      ctx.lineWidth = 6;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(8, 4, 8, 0.72)';
      ctx.lineWidth = thick + 3.5;
      ctx.stroke();
    }
  }
  ctx.lineWidth = thick;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = noir ? 0 : 2;
  if (!noir && points.length) {
    let heat = points[0].heat || 'clear';
    let ink = noir ? pathInk(points[0], true) : (HEAT[heat] || HEAT.clear);
    ctx.beginPath();
    ctx.moveTo(px(points[0].x), py(points[0].y));
    for (let i = 1; i < points.length; i += 1) {
      const next = points[i].heat || 'clear';
      const nextInk = noir ? pathInk(points[i], true) : (HEAT[next] || HEAT.clear);
      if (nextInk !== ink) {
        ctx.strokeStyle = ink;
        ctx.stroke();
        ink = nextInk;
        heat = next;
        ctx.beginPath();
        ctx.moveTo(px(points[i - 1].x), py(points[i - 1].y));
      }
      ctx.lineTo(px(points[i].x), py(points[i].y));
    }
    ctx.strokeStyle = ink;
    ctx.stroke();
    void heat;
  }
  ctx.shadowBlur = 0;
  for (const guard of world?.guards || []) {
    if (guard.activeWhen || !guard.route?.length) continue;
    const spot = guard.route[0];
    const gx = px(spot.col + 0.5);
    const gy = py(spot.row + 0.5);
    const facing = FACE[guard.facing] || 0;
    if (noir) {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(facing);
      ctx.fillStyle = 'rgba(255, 48, 72, 0.42)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 28, -0.55, 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    guardMark(ctx, gx, gy, facing);
  }
  for (const shot of route?.photos || []) {
    if (shot.x == null) continue;
    cameraIcon(ctx, px(shot.x), py(shot.y));
  }
  const beats = options.beats || route?.beats || [];
  const beatMarks = [];
  if (noir && beats.length && points.length) {
    beats.forEach((index, n) => {
      const point = points[index];
      if (!point) return;
      beatMarks.push({ x: px(point.x), y: py(point.y), r: options.beatR ?? 14, n });
    });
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
    const exitSize = options.exitFont ?? (noir ? 15 : 14);
    setFont(ctx, 800, exitSize, noir ? FONT : MONO);
    const tw = ctx.measureText(label).width;
    const boxH = Math.ceil(exitSize + 10);
    const circles = beatMarks.map((mark) => ({ x: mark.x, y: mark.y, r: mark.r }));
    circles.push({ x: ex, y: ey, r: 4.5 });
    const placed = placeExitLabel(ex, ey, tw, { x, y, w, h }, circles, boxH);
    const lx = placed.lx;
    const ly = placed.ly;
    ctx.fillStyle = noir ? '#1f9d55' : 'rgba(6, 18, 16, 0.92)';
    ctx.beginPath();
    ctx.roundRect(lx - 8, ly - 2, tw + 16, boxH, 6);
    ctx.fill();
    ctx.strokeStyle = noir ? '#0d2b1a' : (unseen ? '#7dffd0' : '#ff5a6a');
    ctx.lineWidth = noir ? 2 : 1.25;
    ctx.stroke();
    ctx.fillStyle = noir ? '#ffffff' : (unseen ? '#e8fff6' : '#ffd4da');
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(label, lx, ly + 1);
  }
  if (beatMarks.length) {
    beatMarks.forEach((mark) => {
      const bx = mark.x;
      const by = mark.y;
      const n = mark.n;
      const radius = mark.r || 12;
      ctx.beginPath();
      ctx.fillStyle = '#f4c97a';
      ctx.arc(bx, by, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1a120c';
      ctx.stroke();
      setFont(ctx, 800, options.beatFont ?? 15, MONO);
      ctx.fillStyle = '#1a120c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n + 1), bx, by + 0.5);
    });
  }
  if (noir) {
    ctx.restore();
    return;
  }
  ctx.fillStyle = 'rgba(8, 6, 10, 0.9)';
  ctx.fillRect(x, y + h - 26, w, 26);
  setFont(ctx, 800, 14, MONO);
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

function paintBreakerMark(ctx, x, y, w, h, fraction, beats, segments) {
  const labelW = 58;
  const innerX = x + labelW;
  const innerW = Math.max(8, w - labelW * 2);
  const bx = innerX + fraction * innerW;
  const cy = y + h / 2;
  ctx.beginPath();
  ctx.moveTo(bx, cy - 9);
  ctx.lineTo(bx + 7, cy);
  ctx.lineTo(bx, cy + 9);
  ctx.lineTo(bx - 7, cy);
  ctx.closePath();
  ctx.fillStyle = '#f5b62b';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1b1220';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 1.4, cy - 5);
  ctx.lineTo(bx - 2.2, cy + 0.3);
  ctx.lineTo(bx + 0.3, cy + 0.3);
  ctx.lineTo(bx - 1.4, cy + 5);
  ctx.lineTo(bx + 2.3, cy - 0.5);
  ctx.lineTo(bx - 0.2, cy - 0.5);
  ctx.closePath();
  ctx.fillStyle = '#1b1220';
  ctx.fill();
  const label = 'BREAKER CUT';
  setFont(ctx, 800, 14, FONT);
  const tw = ctx.measureText(label).width;
  let lx = bx + 14;
  let ly = cy;
  const pill = { x: lx - 5, y: ly - 10, w: tw + 10, h: 20 };
  const hitsBeat = (beats || []).some((index) => {
    const tx = innerX + (index / Math.max(1, segments)) * innerW;
    const dx = Math.max(pill.x - (tx + 12), tx - 12 - (pill.x + pill.w));
    const dy = Math.max(pill.y - (cy + 12), cy - 12 - (pill.y + pill.h));
    return dx < 0 && dy < 0;
  });
  if (hitsBeat) ly = Math.max(y + 12, cy - 18);
  if (lx + tw + 8 > x + w - 6) lx = bx - 14 - tw;
  ctx.fillStyle = '#fff8e8';
  ctx.strokeStyle = '#2a1730';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(lx - 5, ly - 10, tw + 10, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2a1730';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx, ly + 0.5);
}

/** Shadow and light across the clear, from 0:00 to the clock on the dossier. */
export function paintLightTimeline(ctx, route, report, x, y, w, h, options = {}) {
  const points = route?.points || [];
  const beats = route?.beats || [];
  ctx.save();
  ctx.fillStyle = '#fff8e8';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#2a1730';
  ctx.lineWidth = 2;
  ctx.stroke();
  const labelW = 58;
  const innerX = x + labelW;
  const innerW = Math.max(8, w - labelW * 2);
  const n = Math.max(1, points.length - 1);
  for (let i = 0; i < n; i += 1) {
    const lit = !!(points[i + 1]?.lit || points[i + 1]?.heat === 'sus' || points[i + 1]?.heat === 'seen');
    const x0 = innerX + (i / n) * innerW;
    const x1 = innerX + ((i + 1) / n) * innerW;
    ctx.fillStyle = lit ? '#f5b62b' : '#2f3a66';
    ctx.fillRect(x0, y + 8, Math.max(1, x1 - x0 - 1), h - 16);
  }
  beats.forEach((index, beat) => {
    const t = index / n;
    const bx = innerX + t * innerW;
    ctx.beginPath();
    ctx.fillStyle = '#f6f1e8';
    ctx.arc(bx, y + h / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1b1220';
    ctx.stroke();
    setFont(ctx, 800, 14, MONO);
    ctx.fillStyle = '#1a120c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(beat + 1), bx, y + h / 2 + 0.5);
  });
  setFont(ctx, 800, 14, FONT);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2a1730';
  ctx.textAlign = 'left';
  ctx.fillText('0:00', x + 8, y + h / 2);
  ctx.textAlign = 'right';
  const whole = Math.max(0, Math.round(Number(report?.timeSeconds) || 0));
  const clock = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
  ctx.fillText(clock, x + w - 8, y + h / 2);
  if (options.breakerAt != null) paintBreakerMark(ctx, x, y, w, h, options.breakerAt, beats, n);
  ctx.restore();
}
