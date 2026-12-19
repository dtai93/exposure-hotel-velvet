/** The Velvet Almanac: 16 floors, four wings, four nights, eight hours. */

import { CONFIG } from '../config.js';
import { FLOORS } from './cutscene-script.js';
import { miniatureFor } from './floor-miniatures.js';
import { proofFor } from '../levels/ghost-proof.js';
import { HOURS, NIGHTS, WINGS } from '../levels/shift-variants.js';
import { computeContentStats, contentScaleLine } from './content-stats.js';
import { FONT, MONO, fillRound, strokeRound, setFont } from './ui-draw.js';
import { FLOOR_ACCENTS } from './ui-theme.js';

export const BUILDING = { x: 16, y: 112, w: 1248, h: 560 };

const WING_LABELS = ['MAIN', 'EAST', 'SERV', 'SUITE'];
const NIGHT_SHORT = ['REG', 'GALA', 'STORM', 'LOCK'];

function gridRows() {
  const top = 112;
  const left = 16;
  const colW = 620;
  const gapX = 16;
  const rowH = 66;
  const gapY = 4;
  return FLOORS.map((floor, floorIndex) => {
    const col = floorIndex < 8 ? 0 : 1;
    const slot = floorIndex % 8;
    const x = left + col * (colW + gapX);
    const y = top + slot * (rowH + gapY);
    const card = { x, y, w: colW, h: rowH };
    const thumbs = [];
    const thumb = 34;
    const tx = x + 156;
    const ty = y + (rowH - thumb) / 2;
    for (let i = 0; i < 4; i += 1) thumbs.push({ x: tx + i * 38, y: ty, w: thumb, h: thumb });
    const nights = [];
    const dx = x + 314;
    const dy = y + 6;
    const pitch = (rowH - 12) / 4;
    for (let n = 0; n < 4; n += 1) {
      const ny = dy + n * pitch;
      const hours = [];
      for (let h = 0; h < 8; h += 1) {
        hours.push({ x: dx + 36 + h * 32, y: ny, w: 28, h: pitch });
      }
      nights.push({ x: dx, y: ny, w: 34, h: pitch, hours });
    }
    return {
      floor,
      floorIndex,
      y,
      h: rowH,
      card,
      room: card,
      shaft: card,
      plate: card,
      thumbs,
      nights,
    };
  });
}

/** All 16 floors. `focusIndex` stays in the signature so callers can highlight one. */
export function hotelRows(_focusIndex = 0) {
  return gridRows();
}

/** Wing thumbs, night labels and hour dots on one floor card. */
export function missionChipRects(row) {
  if (!row?.card) return [];
  const chips = [];
  (row.thumbs || []).forEach((rect, i) => {
    const wing = WINGS[i];
    if (!wing) return;
    chips.push({
      kind: 'wing', index: i, id: wing.id, label: WING_LABELS[i] || wing.short,
      x: rect.x, y: rect.y, w: rect.w, h: rect.h,
    });
  });
  (row.nights || []).forEach((night, n) => {
    const spec = NIGHTS[n];
    if (!spec) return;
    chips.push({
      kind: 'night', index: n, id: spec.id, label: NIGHT_SHORT[n],
      x: night.x, y: night.y, w: night.w, h: night.h,
    });
    night.hours.forEach((rect, h) => {
      const hour = HOURS[h];
      if (!hour) return;
      chips.push({
        kind: 'hour', index: h, nightIndex: n, id: hour.id, label: hour.clock,
        x: rect.x, y: rect.y, w: rect.w, h: rect.h,
      });
    });
  });
  return chips;
}

/** @deprecated Hour chips used to be the only selector. Mission chips replaced them. */
export function shiftChipRects(row) {
  return missionChipRects(row).filter((chip) => chip.kind === 'hour');
}

function shortName(floor) {
  const name = String(floor?.name || '');
  const parts = name.split('—').map((part) => part.trim()).filter(Boolean);
  const code = floor?.code;
  if (parts.length > 1 && (parts[0] === code || /^[A-Z0-9]{1,3}$/.test(parts[0]))) return parts[1];
  return parts[0] || name;
}

function sky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.logicalHeight);
  g.addColorStop(0, '#2a1848');
  g.addColorStop(0.45, '#3a2040');
  g.addColorStop(1, '#241820');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
}

function header(ctx) {
  setFont(ctx, 800, 26, FONT);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f4e6c4';
  ctx.fillText('THE VELVET ALMANAC', 24, 22);
  setFont(ctx, 700, 13, MONO);
  ctx.fillStyle = '#e4c27a';
  const missions = computeContentStats().missions.toLocaleString('en-US');
  ctx.fillText(`HOTEL VELVET — ${missions} MISSIONS`, 24, 46);
}

function statCards(ctx) {
  const stats = computeContentStats();
  const cards = [
    [`${stats.missions.toLocaleString('en-US')}`, 'MISSIONS'],
    [`${stats.floors} FLOORS`, `${stats.wings} WINGS`],
    [`${stats.medals.toLocaleString('en-US')}`, 'MEDALS'],
    [`${stats.modes} PLAY`, 'MODES'],
    [`${stats.tricks} TACTICAL`, 'TRICKS'],
  ];
  const labels = [
    `${stats.missions.toLocaleString('en-US')} MISSIONS`,
    `${stats.floors} FLOORS · ${stats.wings} WINGS`,
    `${stats.medals.toLocaleString('en-US')} MEDALS`,
    `${stats.modes} PLAY MODES`,
    `${stats.tricks} TACTICAL TRICKS`,
  ];
  const y = 62;
  const h = 42;
  const gap = 8;
  const w = (CONFIG.logicalWidth - 32 - gap * 4) / 5;
  labels.forEach((label, i) => {
    const x = 16 + i * (w + gap);
    fillRound(ctx, x, y, w, h, 8, 'rgba(62, 36, 22, 0.78)');
    strokeRound(ctx, x, y, w, h, 8, '#e5b85c', i === 0 ? 2 : 1.25);
    setFont(ctx, 800, 12, MONO);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f6f1e8';
    ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  });
  void cards;
}

function paintThumb(ctx, floorId, quarter, rect, on) {
  const plate = miniatureFor(floorId)?.color;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  if (plate) {
    const sw = plate.width / 4;
    ctx.drawImage(plate, quarter * sw, 0, sw, plate.height, rect.x, rect.y, rect.w, rect.h);
  } else {
    ctx.fillStyle = '#1a2748';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  }
  ctx.fillStyle = 'rgba(28, 12, 16, 0.06)';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
  strokeRound(ctx, rect.x, rect.y, rect.w, rect.h, 3, on ? '#f4c97a' : 'rgba(255,255,255,0.28)', on ? 2 : 1);
  setFont(ctx, 800, 8, MONO);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = '#fff8ea';
  ctx.fillText(WING_LABELS[quarter] || '', rect.x + rect.w / 2, rect.y + rect.h - 1);
}

function accentOf(id) {
  return FLOOR_ACCENTS[id] || '#e5b85c';
}

function paintFloor(ctx, row, selected, info) {
  const card = row.card;
  const open = info?.open !== false;
  const accent = accentOf(row.floor.id);
  fillRound(ctx, card.x, card.y, card.w, card.h, 6, selected ? 'rgba(58, 28, 28, 0.96)' : 'rgba(36, 20, 28, 0.92)');
  strokeRound(ctx, card.x, card.y, card.w, card.h, 6, selected ? '#f4c97a' : 'rgba(229, 184, 92, 0.55)', selected ? 2 : 1);
  ctx.fillStyle = accent;
  ctx.fillRect(card.x + 2, card.y + 8, 4, card.h - 16);
  const rgb = parseInt(accent.slice(1), 16);
  ctx.fillStyle = `rgba(${(rgb >> 16) & 255},${(rgb >> 8) & 255},${rgb & 255},0.28)`;
  ctx.beginPath();
  ctx.roundRect(card.x + 10, card.y + 28, 132, 18, 8);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(card.x + 4, card.y + 2, 148, card.h - 4);
  ctx.clip();
  setFont(ctx, 800, 11, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e4c27a';
  ctx.fillText(String(row.floor.id).padStart(2, '0'), card.x + 8, card.y + 18);
  if (info?.grade?.grade) {
    ctx.fillStyle = '#f6f1e8';
    ctx.fillText(info.grade.grade, card.x + 28, card.y + 18);
  }
  setFont(ctx, 700, 12, FONT);
  ctx.fillStyle = open ? '#f6f1e8' : '#8d8478';
  ctx.fillText(shortName(row.floor), card.x + 8, card.y + 40);
  ctx.restore();
  const chips = info?.chips || [];
  const wingOn = (id) => chips.some((chip) => chip.kind === 'wing' && chip.id === id && chip.selected);
  const nightOn = (id) => chips.some((chip) => chip.kind === 'night' && chip.id === id && chip.selected);
  const hourOn = (id) => chips.some((chip) => chip.kind === 'hour' && chip.id === id && chip.selected);
  const wingId = (chips.find((chip) => chip.kind === 'wing' && chip.selected) || {}).id || WINGS[0].id;
  row.thumbs.forEach((rect, i) => paintThumb(ctx, row.floor.id, i, rect, wingOn(WINGS[i].id)));
  row.nights.forEach((night, n) => {
    const spec = NIGHTS[n];
    setFont(ctx, 800, 8, MONO);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = nightOn(spec.id) ? '#f4c97a' : '#b9afa2';
    ctx.fillText(NIGHT_SHORT[n], night.x, night.y + night.h / 2);
    night.hours.forEach((rect, h) => {
      const hour = HOURS[h];
      const on = nightOn(spec.id) && hourOn(hour.id);
      const proven = !!proofFor(row.floor.id, `${wingId}:${hour.id}:${spec.id}`);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, on ? 4.2 : 3.1, 0, Math.PI * 2);
      ctx.fillStyle = on ? '#f4c97a' : proven ? '#39e07a' : 'rgba(232, 220, 196, 0.55)';
      ctx.fill();
      if (on) {
        ctx.strokeStyle = '#1a120c';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
  });
  if (!open) {
    ctx.fillStyle = 'rgba(6, 8, 16, 0.55)';
    ctx.fillRect(card.x, card.y, card.w, card.h);
    setFont(ctx, 800, 11, MONO);
    ctx.fillStyle = '#e4c27a';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('LOCKED', card.x + card.w - 10, card.y + card.h / 2);
  }
}

function footer(ctx) {
  setFont(ctx, 700, 11, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d9d0c4';
  ctx.fillText('WINGS', 20, 684);
  ctx.fillStyle = '#f4c97a';
  ctx.fillText('MAIN  EAST  SERV  SUITE', 68, 684);
  ctx.fillStyle = '#d9d0c4';
  ctx.fillText('NIGHTS', 280, 684);
  ctx.fillStyle = '#8eb4ff';
  ctx.fillText('REGULAR   GALA   STORM   LOCKDOWN', 336, 684);
  ctx.fillStyle = '#39e07a';
  ctx.beginPath();
  ctx.arc(760, 684, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d0c4';
  ctx.fillText('proven', 770, 684);
  ctx.fillStyle = '#f4c97a';
  ctx.beginPath();
  ctx.arc(840, 684, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d0c4';
  ctx.fillText('selected hour', 850, 684);
  const y = CONFIG.logicalHeight - 24;
  ctx.fillStyle = '#070b16';
  ctx.fillRect(0, y, CONFIG.logicalWidth, 24);
  ctx.fillStyle = '#c9a35a';
  ctx.fillRect(0, y, CONFIG.logicalWidth, 1);
  const text = contentScaleLine();
  setFont(ctx, 700, 12, MONO);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4e6c4';
  ctx.fillText(text, 640, y + 12);
}

/** Midnight ledger. `rows` come from hotelRows. `index` is the focused floor. */
export function paintHotelSection(ctx, rows, index, _time, infoFor) {
  sky(ctx);
  header(ctx);
  statCards(ctx);
  for (const row of rows) {
    const info = infoFor ? infoFor(row.floor.id) : { open: true, chips: [] };
    paintFloor(ctx, row, row.floorIndex === index, info);
  }
  footer(ctx);
}
