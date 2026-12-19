/** Cut-away Hotel Velvet. Each floor is a cached render of that level. */

import { CONFIG } from '../config.js';
import { FLOORS } from './cutscene-script.js';
import { miniatureFor } from './floor-miniatures.js';
import { proofFor } from '../levels/ghost-proof.js';
import { HOURS, NIGHTS, WINGS } from '../levels/shift-variants.js';
import { MEDALS } from '../core/medals.js';
import { contentProofLine, contentStatLine } from './content-stats.js';
import { FONT, MONO, fillRound, strokeRound, setFont, drawStars, drawLock, drawGhostBadge, drawKeycap } from './ui-draw.js';

export const BUILDING = { x: 36, y: 118, w: 1208, h: 640 };

const VISIBLE_FLOORS = 8;

function layout(floors, startIndex) {
  const frame = 16;
  const cornice = 22;
  const base = 14;
  const shaftW = 26;
  const plateW = 48;
  const arrowGap = 20;
  const innerX = BUILDING.x + frame;
  const innerY = BUILDING.y + cornice;
  const innerRight = BUILDING.x + BUILDING.w - frame;
  const innerBottom = BUILDING.y + BUILDING.h - base;
  const gap = 3;
  const count = Math.max(1, floors.length);
  const h = (innerBottom - innerY - gap * (count - 1)) / count;
  const shaft = { x: innerX, y: innerY, w: shaftW, h: innerBottom - innerY };
  return floors.map((floor, slot) => {
    const y = innerBottom - (slot + 1) * h - slot * gap;
    const roomX = innerX + shaftW + plateW + arrowGap + 8;
    const room = {
      x: roomX,
      y: y + 2,
      w: innerRight - roomX - 4,
      h: h - 4,
    };
    return {
      floor,
      floorIndex: startIndex + slot,
      y,
      h,
      shaft,
      plate: { x: innerX + shaftW + 6, y: y + h / 2 - 14, w: plateW, h: 28 },
      room,
      card: room,
    };
  });
}

/** Eight floors at a time. `focusIndex` is an index into FLOORS. Higher floors sit higher. */
export function hotelRows(focusIndex = 0) {
  const vis = Math.min(VISIBLE_FLOORS, FLOORS.length);
  const start = Math.max(0, Math.min(focusIndex - 3, FLOORS.length - vis));
  return layout(FLOORS.slice(start, start + vis), start);
}

const WING_LABELS = ['MAIN', 'EAST', 'SERV', 'SUITE'];
const NIGHT_LABELS = { opening: 'OPEN', gala: 'GALA', storm: 'STORM', lockdown: 'LOCK' };

/** Wing, night and hour chips on the selected floor. One row each. */
export function missionChipRects(row) {
  const x0 = row.room.x + 360;
  const y0 = row.room.y + 4;
  const h = 16;
  const step = 70;
  const w = 66;
  const chips = [];
  WINGS.forEach((wing, i) => chips.push({
    kind: 'wing', index: i, id: wing.id, label: WING_LABELS[i] || wing.short,
    x: x0 + i * step, y: y0, w, h,
  }));
  NIGHTS.forEach((night, i) => chips.push({
    kind: 'night', index: i, id: night.id, label: NIGHT_LABELS[night.id] || night.id.slice(0, 5).toUpperCase(),
    x: x0 + i * step, y: y0 + 18, w, h,
  }));
  HOURS.forEach((hour, i) => chips.push({
    kind: 'hour', index: i, id: hour.id, label: hour.clock,
    x: x0 + i * step, y: y0 + 36, w, h,
  }));
  return chips;
}

/** @deprecated Hour chips used to be the only selector. Mission chips replaced them. */
export function shiftChipRects(row) {
  return missionChipRects(row).filter((chip) => chip.kind === 'hour');
}

function paintMedalDots(ctx, medals, x, y) {
  MEDALS.forEach((medal, i) => {
    const earned = !!medals?.[medal.id];
    ctx.beginPath();
    ctx.arc(x + i * 16, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = earned ? medal.color : 'rgba(255,255,255,0.14)';
    ctx.fill();
    ctx.strokeStyle = earned ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

function paintMissionChips(ctx, row, chips) {
  for (const chip of missionChipRects(row)) {
    const info = chips?.find((item) => item.kind === chip.kind && item.id === chip.id) || {};
    fillRound(ctx, chip.x, chip.y, chip.w, chip.h, 4,
      info.selected ? 'rgba(255,79,154,0.35)' : 'rgba(8,6,10,0.82)');
    strokeRound(ctx, chip.x, chip.y, chip.w, chip.h, 4,
      info.selected ? '#f0c14a' : 'rgba(228,194,122,0.4)', info.selected ? 2 : 1);
    setFont(ctx, 800, 11, MONO);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = info.open === false ? '#9a9186' : info.selected ? '#fff8ea' : '#f7f3ea';
    ctx.fillText(chip.label, chip.x + chip.w / 2, chip.y + chip.h / 2 + 0.5);
    if (info.proven) {
      ctx.fillStyle = '#39E07A';
      ctx.fillRect(chip.x + chip.w - 7, chip.y + 3, 4, 4);
    }
  }
}

function sky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.logicalHeight);
  g.addColorStop(0, '#07061c');
  g.addColorStop(0.42, '#1c1444');
  g.addColorStop(0.78, '#2a1648');
  g.addColorStop(1, '#120c14');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 36; i += 1) {
    const x = (i * 97) % 1280;
    const y = (i * 53) % 96;
    ctx.globalAlpha = 0.25 + (i % 4) * 0.15;
    ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
  }
  ctx.globalAlpha = 1;
  const halo = ctx.createRadialGradient(1190, 42, 2, 1190, 42, 46);
  halo.addColorStop(0, 'rgba(255,248,230,0.95)');
  halo.addColorStop(0.25, 'rgba(255,244,220,0.28)');
  halo.addColorStop(1, 'rgba(255,244,220,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(1190, 42, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6f1e6';
  ctx.beginPath();
  ctx.arc(1190, 42, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(198, 188, 168, 0.7)';
  ctx.beginPath();
  ctx.arc(1194, 38, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function neon(ctx, time) {
  const flicker = 0.9 + Math.sin(time * 5) * 0.06;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 52px "Segoe UI", Arial, sans-serif';
  ctx.shadowColor = '#ff3fb4';
  ctx.shadowBlur = 26;
  ctx.fillStyle = `rgba(255, 198, 228, ${flicker})`;
  ctx.fillText('HOTEL VELVET', 640, 58);
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#fff';
  ctx.fillText('HOTEL VELVET', 640, 58);
  ctx.restore();
  setFont(ctx, 700, 13, MONO);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f0c14a';
  ctx.fillText('CHOOSE YOUR FLOOR', 640, 96);
}

function shell(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(BUILDING.x + 10, BUILDING.y + 12, BUILDING.w, BUILDING.h);
  const stone = ctx.createLinearGradient(BUILDING.x, 0, BUILDING.x + BUILDING.w, 0);
  stone.addColorStop(0, '#322a30');
  stone.addColorStop(0.12, '#4a4048');
  stone.addColorStop(0.5, '#241c24');
  stone.addColorStop(1, '#141114');
  ctx.fillStyle = stone;
  ctx.fillRect(BUILDING.x, BUILDING.y, BUILDING.w, BUILDING.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let y = BUILDING.y + 20; y < BUILDING.y + BUILDING.h; y += 26) {
    ctx.beginPath();
    ctx.moveTo(BUILDING.x, y);
    ctx.lineTo(BUILDING.x + BUILDING.w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#e4c27a';
  ctx.lineWidth = 3;
  ctx.strokeRect(BUILDING.x + 1.5, BUILDING.y + 1.5, BUILDING.w - 3, BUILDING.h - 3);
  ctx.strokeStyle = '#8a6840';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(BUILDING.x + 7, BUILDING.y + 7, BUILDING.w - 14, BUILDING.h - 14);
  ctx.fillStyle = '#1a1618';
  ctx.fillRect(BUILDING.x - 10, BUILDING.y - 6, BUILDING.w + 20, 14);
  ctx.fillStyle = '#e4c27a';
  ctx.fillRect(BUILDING.x - 10, BUILDING.y + 6, BUILDING.w + 20, 3);
}

function cover(ctx, img, x, y, w, h, zoom) {
  const dw = w * zoom;
  const dh = h * zoom;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function paintRoom(ctx, row, on, open, grade, info) {
  const { x, y, w, h } = row.room;
  const mini = miniatureFor(row.floor.id);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#100c10';
  ctx.fillRect(x, y, w, h);
  cover(ctx, open ? mini.color : mini.frost, x, y, w, h, on ? 1.08 : 1);
  const shade = ctx.createLinearGradient(0, y, 0, y + h);
  shade.addColorStop(0, 'rgba(0,0,0,0.5)');
  shade.addColorStop(0.22, 'rgba(0,0,0,0)');
  shade.addColorStop(0.78, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
  if (on) {
    const spill = ctx.createLinearGradient(x, 0, x + w * 0.62, 0);
    spill.addColorStop(0, 'rgba(255, 176, 80, 0.42)');
    spill.addColorStop(1, 'rgba(255, 176, 80, 0)');
    ctx.fillStyle = spill;
    ctx.fillRect(x, y, w, h);
  }
  const left = ctx.createLinearGradient(x, 0, x + 250, 0);
  left.addColorStop(0, 'rgba(8,6,10,0.82)');
  left.addColorStop(1, 'rgba(8,6,10,0)');
  ctx.fillStyle = left;
  ctx.fillRect(x, y, 260, h);
  const right = ctx.createLinearGradient(x + w - 210, 0, x + w, 0);
  right.addColorStop(0, 'rgba(8,6,10,0)');
  right.addColorStop(1, 'rgba(8,6,10,0.75)');
  ctx.fillStyle = right;
  ctx.fillRect(x + w - 210, y, 210, h);
  ctx.fillStyle = 'rgba(228, 194, 122, 0.85)';
  ctx.fillRect(x, y + h - 3, w, 3);
  ctx.restore();
  ctx.lineWidth = on ? 6 : 1;
  ctx.strokeStyle = on ? '#f0c14a' : 'rgba(228, 194, 122, 0.4)';
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  const [title, sub] = row.floor.name.split('—').map((part) => part.trim());
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  setFont(ctx, 700, 20, FONT);
  ctx.fillStyle = open ? '#f7f3ea' : '#d9d2c8';
  ctx.fillText(title, x + 14, y + h * 0.38);
  setFont(ctx, 500, 13, FONT);
  ctx.fillStyle = open ? '#e6d8c6' : '#b7aea4';
  ctx.fillText(sub || row.floor.blurb, x + 14, y + h * 0.66);
  if (!(on && open) && proofFor(row.floor.id, on ? (info?.missionSpec || info?.shiftId || 'evening') : 'evening')) {
    setFont(ctx, 800, 12, FONT);
    ctx.textAlign = 'left';
    const label = 'PROVEN GHOSTABLE ✓';
    const bw = ctx.measureText(label).width + 18;
    fillRound(ctx, x + 262, y + h / 2 - 11, bw, 22, 11, 'rgba(8,18,12,0.85)');
    ctx.fillStyle = '#39E07A';
    ctx.fillText(label, x + 271, y + h / 2 + 0.5);
  }
  if (on && open) paintMissionChips(ctx, row, info?.chips);
  if (!open) {
    drawLock(ctx, x + w - 54, y + h / 2, 28, '#f7f4ee');
    return;
  }
  if (grade?.grade) {
    const color = grade.grade === 'S' ? '#f0c14a' : grade.grade === 'A' ? '#f7f3ea' : '#c5d4e8';
    setFont(ctx, 800, 34, FONT);
    ctx.fillStyle = color;
    ctx.textAlign = 'right';
    ctx.fillText(grade.grade, x + w - 16, y + h * 0.4);
    drawStars(ctx, x + w - 118, y + h * 0.74, grade.stars || 0, 7);
    if (grade.ghost) drawGhostBadge(ctx, x + w - 214, y + 8);
    // Shift pills already draw their own medal dots. The floor row's copy
    // sits on the LAST CALL pill while the row is expanded.
    if (!(on && open)) paintMedalDots(ctx, grade.medals, x + w - 196, y + h * 0.74);
  } else {
    setFont(ctx, 700, 13, MONO);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f0c14a';
    ctx.fillText(on ? 'ENTER' : 'OPEN', x + w - 16, y + h / 2);
  }
}

function paintPlate(ctx, row, on) {
  const { x, y, w, h } = row.plate;
  fillRound(ctx, x, y, w, h, 3, on ? '#f0c14a' : '#5c4a32');
  strokeRound(ctx, x, y, w, h, 3, on ? '#fff3c8' : '#c4a36a', 1);
  setFont(ctx, 800, 13, MONO);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = on ? '#1a1208' : '#f8f0dc';
  ctx.fillText(row.floor.code, x + w / 2, y + h / 2 + 0.5);
}

function paintShaft(ctx, shaft, selected) {
  ctx.fillStyle = '#07060a';
  ctx.fillRect(shaft.x, shaft.y, shaft.w, shaft.h);
  ctx.strokeStyle = 'rgba(228, 194, 122, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(shaft.x + 0.5, shaft.y + 0.5, shaft.w - 1, shaft.h - 1);
  ctx.beginPath();
  ctx.moveTo(shaft.x + 7, shaft.y + 4);
  ctx.lineTo(shaft.x + 7, shaft.y + shaft.h - 4);
  ctx.moveTo(shaft.x + shaft.w - 7, shaft.y + 4);
  ctx.lineTo(shaft.x + shaft.w - 7, shaft.y + shaft.h - 4);
  ctx.stroke();
  const carY = selected.room.y + 8;
  const carH = Math.max(22, selected.room.h - 16);
  ctx.fillStyle = '#4a4034';
  ctx.fillRect(shaft.x + 4, carY, shaft.w - 8, carH);
  ctx.strokeStyle = '#e4c27a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(shaft.x + 4.5, carY + 0.5, shaft.w - 9, carH - 1);
  ctx.fillStyle = '#1a140c';
  ctx.fillRect(shaft.x + 7, carY + 6, shaft.w - 14, carH * 0.42);
  const y = selected.room.y + selected.room.h / 2;
  const x = selected.plate.x + selected.plate.w + 2;
  ctx.fillStyle = '#f0c14a';
  ctx.beginPath();
  ctx.moveTo(x, y - 12);
  ctx.lineTo(x + 16, y);
  ctx.lineTo(x, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6a4e1e';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function paintHotelSection(ctx, rows, index, time, infoFor) {
  sky(ctx);
  neon(ctx, time);
  shell(ctx);
  const selected = rows.find((row) => row.floorIndex === index) || rows[index] || rows[0];
  rows.forEach((row, i) => {
    const info = infoFor(row.floor.id);
    const on = row.floorIndex != null ? row.floorIndex === index : i === index;
    paintRoom(ctx, row, on, info.open, info.grade, info);
    paintPlate(ctx, row, on);
  });
  paintShaft(ctx, rows[0].shaft, selected);
  ctx.fillStyle = '#0c0a0e';
  ctx.fillRect(BUILDING.x + 40, BUILDING.y + BUILDING.h, BUILDING.w - 80, 8);
  const wet = ctx.createLinearGradient(0, BUILDING.y + BUILDING.h, 0, 800);
  wet.addColorStop(0, 'rgba(255, 63, 180, 0.2)');
  wet.addColorStop(1, 'rgba(255, 63, 180, 0)');
  ctx.fillStyle = wet;
  ctx.fillRect(BUILDING.x + 90, BUILDING.y + BUILDING.h + 6, BUILDING.w - 180, 24);
  const back = drawKeycap(ctx, 'ESC', 28, 22);
  setFont(ctx, 600, 13, FONT);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6f1e8';
  ctx.fillText('TITLE', 36 + back, 31);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont(ctx, 800, 21, FONT);
  ctx.fillStyle = '#F4EDE0';
  ctx.fillText(contentStatLine(), 640, 770);
  setFont(ctx, 800, 17, FONT);
  ctx.fillStyle = '#39E07A';
  ctx.fillText(contentProofLine(), 640, 790);
}
