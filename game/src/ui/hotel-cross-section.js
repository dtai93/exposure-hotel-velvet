/** The Velvet Almanac: 16 floors, four wings, four nights, eight hours. */

import { CONFIG } from '../config.js';
import { FLOORS } from './cutscene-script.js';
import { getLevel } from '../levels/level-index.js';
import { proofFor } from '../levels/ghost-proof.js';
import { HOURS, NIGHTS, WINGS } from '../levels/shift-variants.js';
import { loadMission } from '../world/level-loader.js';
import { computeContentStats, contentScaleLine } from './content-stats.js';
import { FONT, MONO, fillRound, strokeRound, setFont } from './ui-draw.js';
import { FLOOR_ACCENTS, SHOT_CHAPTERS, shotQuery } from './ui-theme.js';

const MARGIN = 12;
const BODY_TOP = 106;
const ROW_H = 69;
const ROW_GAP = 2;
const COL_W = 624;
const COL_GAP = 8;
const NAME_W = 142;
const NIGHT_W = 46;
const NIGHT_GAP = 4;
const PITCH = 12;
const BAND = 17;
const PAD_L = 4;

const INK = '#2a1730';
const BROWN = '#6b4a1e';
const BRASS = '#b8893a';
const CAPTION = '#8a5a12';
const IVORY = '#fff6e2';
const PAPER = '#f4e8cf';
const TILE = '#fff8e8';
const NIGHT_INK = '#3a2a1a';
const FRAME = '#3a2a1a';
const TEAL = '#15a88f';
const GOLD = '#f6c445';

export const BUILDING = { x: MARGIN, y: BODY_TOP, w: COL_W * 2 + COL_GAP, h: 8 * ROW_H + 7 * ROW_GAP };

const WING_LABELS = ['MAIN', 'EAST', 'SERV', 'SUITE'];
const NIGHT_SHORT = ['REG', 'GALA', 'STORM', 'LOCK'];

function gridRows() {
  return FLOORS.map((floor, floorIndex) => {
    const col = floorIndex < 8 ? 0 : 1;
    const slot = floorIndex % 8;
    const x = MARGIN + col * (COL_W + COL_GAP);
    const y = BODY_TOP + slot * (ROW_H + ROW_GAP);
    const card = { x, y, w: COL_W, h: ROW_H };
    const matrixW = 8 * PITCH;
    const matrixX = x + COL_W - 4 - matrixW;
    const nightX = matrixX - NIGHT_GAP - NIGHT_W;
    const thumbLeft = x + PAD_L + NAME_W + 4;
    const thumbSpan = nightX - 4 - thumbLeft;
    // 2px under the max width. STORM is the widest night label and was 7px
    // from the SUITE frame; this puts that gap at about 15px without
    // shrinking the 12.5px night type.
    const thumbW = Math.floor((thumbSpan - 3 * 3) / 4) - 2;
    const thumbH = ROW_H - 2;
    const artH = thumbH - BAND;
    const ty = y + 1;
    const thumbs = [];
    for (let i = 0; i < 4; i += 1) {
      thumbs.push({
        x: thumbLeft + i * (thumbW + 3),
        y: ty,
        w: thumbW,
        h: thumbH,
        artH,
      });
    }
    const nights = [];
    const matrixTop = y + 4;
    const matrixH = ROW_H - 8;
    const rowPitch = matrixH / 4;
    for (let n = 0; n < 4; n += 1) {
      const ny = matrixTop + n * rowPitch;
      const hours = [];
      for (let h = 0; h < 8; h += 1) {
        hours.push({ x: matrixX + h * PITCH, y: ny, w: PITCH, h: rowPitch });
      }
      nights.push({ x: nightX, y: ny, w: NIGHT_W, h: rowPitch, hours });
    }
    return {
      floor,
      floorIndex,
      y,
      h: ROW_H,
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
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  const g = ctx.createRadialGradient(640, 320, 40, 640, 360, 820);
  g.addColorStop(0, 'rgba(255, 252, 244, 0.45)');
  g.addColorStop(1, 'rgba(140, 96, 40, 0.08)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
}

function wrapWords(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxW) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

/** One line at 17px when it fits. Two-line names stay at least 15px. */
function floorNameLayout(ctx, floor, maxW) {
  if (floor?.id === 6) {
    const lines = ['The Presidential', 'Suite'];
    setFont(ctx, 800, 17, FONT);
    const size = lines.some((line) => ctx.measureText(line).width > maxW) ? 15 : 17;
    return { size, lines };
  }
  setFont(ctx, 800, 17, FONT);
  let lines = wrapWords(ctx, shortName(floor), maxW);
  if (lines.length <= 2 && lines.every((line) => ctx.measureText(line).width <= maxW + 0.5)) {
    return { size: 17, lines: lines.slice(0, 2) };
  }
  setFont(ctx, 800, 15, FONT);
  lines = wrapWords(ctx, shortName(floor), maxW);
  if (lines.length > 2) {
    const rest = lines.slice(1).join(' ');
    lines = ctx.measureText(rest).width <= maxW ? [lines[0], rest] : lines.slice(0, 2);
  }
  return { size: 15, lines: lines.slice(0, 2) };
}

function header(ctx, index) {
  setFont(ctx, 800, 28, FONT);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  const title = 'THE VELVET ALMANAC';
  ctx.fillText(title, MARGIN, 26);
  const titleW = ctx.measureText(title).width;
  const stats = computeContentStats();
  const missions = stats.missions.toLocaleString('en-US');
  setFont(ctx, 800, 15, FONT);
  ctx.fillStyle = BROWN;
  ctx.fillText(`HOTEL VELVET  ·  ${missions} MISSIONS`, MARGIN, 48);
  const floor = FLOORS[index] || FLOORS[0];
  const call = `SELECTED  ·  ${String(floor.id).padStart(2, '0')}  ${shortName(floor).toUpperCase()}`;
  setFont(ctx, 800, 16, FONT);
  ctx.fillStyle = INK;
  ctx.fillText(call, Math.max(MARGIN + titleW + 24, 372), 26);
  const q = shotQuery();
  if (q.review && (q.screen === 'level-select' || q.screen === '')) {
    const tag = SHOT_CHAPTERS.almanac;
    setFont(ctx, 800, 14, FONT);
    const tw = ctx.measureText(tag).width;
    ctx.fillStyle = BROWN;
    ctx.fillText(tag, 1016 - tw, 26);
  }
}

function statCards(ctx) {
  const stats = computeContentStats();
  const pct = stats.missions ? Math.round((stats.provenMissions / stats.missions) * 100) : 100;
  const cards = [
    [stats.missions.toLocaleString('en-US'), 'MISSIONS'],
    [String(stats.floors), 'FLOORS'],
    [String(stats.wings), 'WING LAYOUTS'],
    [stats.medals.toLocaleString('en-US'), 'MEDALS'],
    [`${pct}%`, 'PROVEN GHOSTABLE'],
  ];
  const y = 58;
  const h = 42;
  const gap = 8;
  const w = (CONFIG.logicalWidth - 24 - gap * 4) / 5;
  cards.forEach((card, i) => {
    const x = MARGIN + i * (w + gap);
    fillRound(ctx, x, y, w, h, 8, TILE);
    strokeRound(ctx, x, y, w, h, 8, BRASS, 2);
    setFont(ctx, 800, 34, FONT);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    const numW = ctx.measureText(card[0]).width;
    ctx.fillText(card[0], x + 8, y + h / 2 + 1);
    const capX = x + 14 + numW;
    const capW = Math.max(40, x + w - 8 - capX);
    setFont(ctx, 800, 16, FONT);
    const lines = wrapWords(ctx, card[1], capW).slice(0, 2);
    ctx.fillStyle = CAPTION;
    const block = lines.length * 17;
    let cy = y + h / 2 - block / 2 + 8;
    lines.forEach((line) => {
      ctx.fillText(line, capX, cy);
      cy += 17;
    });
  });
}

/** Material base of each floor, so a thumb still reads as that floor. */
const FLOOR_BASE = {
  1: '#c4b49a',
  2: '#f8e8c8',
  3: '#f6ead8',
  4: '#e4c48e',
  5: '#c42848',
  6: '#e2b07a',
  7: '#8a3044',
  8: '#1fa86a',
  9: '#7ed8e4',
  10: '#f8dcc8',
  11: '#d7c4a4',
  12: '#c4844a',
  13: '#e09a45',
  14: '#c45a48',
  15: '#5a7094',
  16: '#2a46b0',
};

const SKIP_LIGHT = new Set(['exit', 'moon', 'city']);
const ORANGE = '#ff7a1a';
const PIP_INK = '#2a1730';
const wingCache = new Map();
const plateCache = new Map();

function furnitureTone(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const avg = (r + g + b) / 3;
  const tone = (c) => Math.max(0, Math.min(255, Math.round((c * 0.55 + avg * 0.45) * 0.78)));
  return `rgb(${tone(r)},${tone(g)},${tone(b)})`;
}

/** Cloned wing level. The handcrafted floor object is never written. */
function wingWorld(floorId, wingId) {
  const key = `${floorId}:${wingId}`;
  const hit = wingCache.get(key);
  if (hit) return hit;
  const world = loadMission(getLevel(floorId), { wingId, legacy: true });
  wingCache.set(key, world);
  return world;
}

function cellRect(ox, oy, tile, col, row) {
  const x = Math.round(ox + col * tile);
  const y = Math.round(oy + row * tile);
  const right = Math.round(ox + (col + 1) * tile);
  const bottom = Math.round(oy + (row + 1) * tile);
  return { x, y, w: Math.max(1, right - x), h: Math.max(1, bottom - y) };
}

function cellCenter(ox, oy, tile, col, row) {
  const rect = cellRect(ox, oy, tile, col, row);
  return [rect.x + rect.w / 2, rect.y + rect.h / 2];
}

function diffCells(mainRows, rows) {
  const cells = [];
  for (let y = 0; y < rows.length; y += 1) {
    const a = mainRows[y];
    const b = rows[y];
    for (let x = 0; x < b.length; x += 1) {
      if (a[x] !== b[x]) cells.push({ x, y, ch: b[x] });
    }
  }
  return cells;
}

/**
 * The breaker the player can cut. Lamp and sconce are the boxes the lighting
 * pass paints; other cuttable fixtures follow lamp-blackout's skip list.
 * One pip, nearest the start. Nothing to cut means no pip.
 */
function breakerSpot(world) {
  const sx = (world.start?.col ?? 0) + 0.5;
  const sy = (world.start?.row ?? 0) + 0.5;
  let best = null;
  let bestD = Infinity;
  const consider = (col, row, boost) => {
    if (col == null || row == null) return;
    const d = (col + 0.5 - sx) ** 2 + (row + 0.5 - sy) ** 2 - boost;
    if (d < bestD) {
      bestD = d;
      best = { col, row };
    }
  };
  for (const prop of world.props || []) {
    const label = `${prop.name || ''} ${prop.short || ''}`.toLowerCase();
    if (label.includes('breaker') || label.includes('fuse')) consider(prop.col, prop.row, 10000);
  }
  const boxed = [];
  const cuttable = [];
  for (const light of world.lights || []) {
    const type = light?.type || 'lamp';
    if (SKIP_LIGHT.has(type)) continue;
    const spot = { col: light.col, row: light.row };
    cuttable.push(spot);
    if (type === 'lamp' || type === 'sconce') boxed.push(spot);
  }
  for (const spot of (boxed.length ? boxed : cuttable)) consider(spot.col, spot.row, 0);
  return best;
}

function guardSpots(world) {
  const spots = [];
  const seen = new Set();
  for (const guard of world.guards || []) {
    const post = guard.route?.[0];
    const col = post?.col ?? guard.col;
    const row = post?.row ?? guard.row;
    if (col == null || row == null) continue;
    const key = `${col},${row}`;
    if (seen.has(key)) continue;
    seen.add(key);
    spots.push({ col, row });
  }
  return spots;
}

function targetSpots(world) {
  const spots = [];
  const seen = new Set();
  const add = (col, row) => {
    if (col == null || row == null) return;
    const key = `${col},${row}`;
    if (seen.has(key)) return;
    seen.add(key);
    spots.push({ col, row });
  };
  const rows = world.rows || [];
  for (let y = 0; y < rows.length; y += 1) {
    const line = rows[y];
    for (let x = 0; x < line.length; x += 1) {
      const ch = line[x];
      if (ch === 'R' || ch === 'Y' || ch === 'F' || ch === '$') add(x, y);
    }
  }
  for (const target of world.targets || []) {
    const home = target.home || target.path?.[0];
    if (home) add(home.col, home.row);
  }
  return spots;
}

function pip(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = PIP_INK;
  ctx.stroke();
}

function paintWingArt(ctx, floorId, wingId, width, height) {
  const world = wingWorld(floorId, wingId);
  const rows = world.rows || [];
  const cols = rows[0]?.length || CONFIG.cols;
  const rowCount = rows.length || CONFIG.rows;
  const tile = Math.min(width / cols, height / rowCount);
  const mapW = tile * cols;
  const mapH = tile * rowCount;
  const ox = (width - mapW) / 2;
  const oy = (height - mapH) / 2;
  const base = FLOOR_BASE[floorId] || '#e7d3b0';
  const furnish = furnitureTone(base);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);
  const paint = (ch, style) => {
    ctx.fillStyle = style;
    for (let y = 0; y < rowCount; y += 1) {
      const line = rows[y];
      for (let x = 0; x < cols; x += 1) {
        if (line[x] !== ch) continue;
        const rect = cellRect(ox, oy, tile, x, y);
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      }
    }
  };
  for (let y = 0; y < rowCount; y += 1) {
    const line = rows[y];
    for (let x = 0; x < cols; x += 1) {
      const ch = line[x];
      if (ch === '#' || ch === 'g' || ch === 'o' || ch === 'D' || ch === 'k' || ch === '~') continue;
      if (ch === '.' || ch === ',' || ch === '_' || ch === ':' || ch === 't' || ch === 'c' || ch === '=') continue;
      if (ch === 'd' || ch === 'S' || ch === 'X' || ch === 'R' || ch === 'Y' || ch === 'F' || ch === '$') continue;
      const rect = cellRect(ox, oy, tile, x, y);
      ctx.fillStyle = furnish;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    }
  }
  paint('~', '#2fc4e0');
  ctx.fillStyle = '#0e7490';
  for (let y = 0; y < rowCount; y += 1) {
    const line = rows[y];
    for (let x = 0; x < cols; x += 1) {
      if (line[x] !== '~') continue;
      const rect = cellRect(ox, oy, tile, x, y);
      if (rect.w < 2 || rect.h < 2) continue;
      if (rows[y - 1]?.[x] !== '~') ctx.fillRect(rect.x, rect.y, rect.w, 1);
      if (rows[y + 1]?.[x] !== '~') ctx.fillRect(rect.x, rect.y + rect.h - 1, rect.w, 1);
      if (line[x - 1] !== '~') ctx.fillRect(rect.x, rect.y, 1, rect.h);
      if (line[x + 1] !== '~') ctx.fillRect(rect.x + rect.w - 1, rect.y, 1, rect.h);
    }
  }
  paint('g', '#c9f6ff');
  paint('D', '#f2c14e');
  for (let y = 0; y < rowCount; y += 1) {
    const line = rows[y];
    for (let x = 0; x < cols; x += 1) {
      if (line[x] !== 'k') continue;
      const rect = cellRect(ox, oy, tile, x, y);
      ctx.fillStyle = PIP_INK;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.fillStyle = '#f2c14e';
      if (rect.w >= 3 && rect.h >= 3) ctx.fillRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);
      else ctx.fillRect(rect.x + (rect.w > 1 ? 1 : 0), rect.y, Math.max(1, rect.w - 1), rect.h);
    }
  }
  paint('#', PIP_INK);
  ctx.fillStyle = PIP_INK;
  for (let y = 0; y < rowCount; y += 1) {
    const line = rows[y];
    for (let x = 0; x < cols; x += 1) {
      if (line[x] !== 'o') continue;
      const rect = cellRect(ox, oy, tile, x, y);
      const radius = Math.max(0.7, Math.min(rect.w, rect.h) * 0.36);
      ctx.beginPath();
      ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (wingId !== 'main') {
    const cells = diffCells(wingWorld(floorId, 'main').rows, rows);
    const pending = new Map(cells.map((cell) => [`${cell.x},${cell.y}`, cell]));
    const seen = new Set();
    const marks = [];
    for (const seed of cells) {
      const id = `${seed.x},${seed.y}`;
      if (seen.has(id)) continue;
      const comp = [];
      const stack = [seed];
      seen.add(id);
      while (stack.length) {
        const cur = stack.pop();
        comp.push(cur);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nextId = `${cur.x + dx},${cur.y + dy}`;
          if (seen.has(nextId) || !pending.has(nextId)) continue;
          seen.add(nextId);
          stack.push(pending.get(nextId));
        }
      }
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const cell of comp) {
        const rect = cellRect(ox, oy, tile, cell.x, cell.y);
        minX = Math.min(minX, rect.x);
        minY = Math.min(minY, rect.y);
        maxX = Math.max(maxX, rect.x + rect.w);
        maxY = Math.max(maxY, rect.y + rect.h);
      }
      // Real diff clusters only. Grow a tiny cluster to an 11px footprint so
      // it still reads at 252px, without a solid sticker over the floorplan.
      const minFoot = 11;
      const wantW = Math.max(maxX - minX, minFoot);
      const wantH = Math.max(maxY - minY, minFoot);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      let x0 = cx - wantW / 2;
      let y0 = cy - wantH / 2;
      let x1 = x0 + wantW;
      let y1 = y0 + wantH;
      if (x0 < 0) { x1 -= x0; x0 = 0; }
      if (y0 < 0) { y1 -= y0; y0 = 0; }
      if (x1 > width) { x0 -= x1 - width; x1 = width; }
      if (y1 > height) { y0 -= y1 - height; y1 = height; }
      x0 = Math.max(0, x0);
      y0 = Math.max(0, y0);
      ctx.fillStyle = 'rgba(255, 122, 26, 0.38)';
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      marks.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
    for (const cell of cells) {
      const rect = cellRect(ox, oy, tile, cell.x, cell.y);
      if (cell.ch === '#' || cell.ch === 'o') {
        ctx.fillStyle = PIP_INK;
        if (cell.ch === 'o') {
          const radius = Math.max(0.7, Math.min(rect.w, rect.h) * 0.36);
          ctx.beginPath();
          ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, radius, 0, Math.PI * 2);
          ctx.fill();
        } else ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      } else if (cell.ch === 'D' || cell.ch === 'k') {
        if (cell.ch === 'k') {
          ctx.fillStyle = PIP_INK;
          ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
        }
        ctx.fillStyle = '#f2c14e';
        if (cell.ch === 'k' && rect.w >= 3 && rect.h >= 3) ctx.fillRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);
        else ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      } else if (cell.ch === 'g') {
        ctx.fillStyle = '#c9f6ff';
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      } else if (cell.ch === '~') {
        ctx.fillStyle = '#2fc4e0';
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      }
    }
    for (const mark of marks) {
      ctx.strokeStyle = PIP_INK;
      ctx.lineWidth = 1;
      ctx.strokeRect(mark.x + 0.5, mark.y + 0.5, Math.max(1, mark.w - 1), Math.max(1, mark.h - 1));
      ctx.strokeStyle = ORANGE;
      ctx.lineWidth = 2;
      ctx.strokeRect(mark.x + 2.5, mark.y + 2.5, Math.max(1, mark.w - 5), Math.max(1, mark.h - 5));
    }
  }
  const guards = guardSpots(world);
  const guardKeys = new Set(guards.map((spot) => `${spot.col},${spot.row}`));
  const breaker = breakerSpot(world);
  if (breaker) {
    const [x, y] = cellCenter(ox, oy, tile, breaker.col, breaker.row);
    pip(ctx, x, y, 2.2, '#22d3ee');
  }
  for (const cam of world.cctv || []) {
    if (cam.col == null || cam.row == null) continue;
    const [x, y] = cellCenter(ox, oy, tile, cam.col, cam.row);
    const shift = guardKeys.has(`${cam.col},${cam.row}`) ? 2.4 : 0;
    pip(ctx, x + shift, y, 1.9, '#8b5cf6');
  }
  for (const spot of guards) {
    const [x, y] = cellCenter(ox, oy, tile, spot.col, spot.row);
    pip(ctx, x, y, 2.3, '#e5484b');
  }
  for (const spot of targetSpots(world)) {
    const [x, y] = cellCenter(ox, oy, tile, spot.col, spot.row);
    pip(ctx, x, y, 2.2, '#f6c445');
  }
  if (world.exit) {
    const [x, y] = cellCenter(ox, oy, tile, world.exit.col, world.exit.row);
    pip(ctx, x, y, 2.3, '#19c37d');
  }
  if (world.start) {
    const [x, y] = cellCenter(ox, oy, tile, world.start.col, world.start.row);
    pip(ctx, x, y, 2.3, '#fffef8');
  }
}

function wingPlate(floorId, wingId, width, height) {
  const key = `${floorId}:${wingId}:${width}x${height}`;
  const hit = plateCache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  paintWingArt(ctx, floorId, wingId, canvas.width, canvas.height);
  plateCache.set(key, canvas);
  return canvas;
}

function paintThumb(ctx, floorId, quarter, rect, on) {
  const artH = Math.max(8, rect.artH || (rect.h - BAND));
  const bandTop = rect.y + artH;
  const bandH = Math.max(BAND, rect.h - artH);
  const wingId = WINGS[quarter]?.id || 'main';
  const plate = wingPlate(floorId, wingId, rect.w, artH);
  const smoothing = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(plate, rect.x, rect.y, rect.w, artH);
  ctx.imageSmoothingEnabled = smoothing;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, bandTop, rect.w, bandH);
  ctx.clip();
  ctx.fillStyle = INK;
  ctx.fillRect(rect.x, bandTop, rect.w, bandH);
  setFont(ctx, 800, 13.5, FONT);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff8e8';
  ctx.fillText(WING_LABELS[quarter] || '', rect.x + rect.w / 2, bandTop + bandH / 2);
  ctx.restore();
  ctx.strokeStyle = FRAME;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rect.x + 0.75, rect.y + 0.75, rect.w - 1.5, rect.h - 1.5);
  if (on) {
    ctx.strokeStyle = '#8a5a12';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(rect.x + 1.75, rect.y + 1.75, rect.w - 3.5, rect.h - 3.5);
  }
}

function accentOf(id) {
  return FLOOR_ACCENTS[id] || '#e5b85c';
}

function paintFloor(ctx, row, selected, info) {
  const card = row.card;
  const open = info?.open !== false;
  const accent = accentOf(row.floor.id);
  fillRound(ctx, card.x, card.y, card.w, card.h, 5, selected ? GOLD : IVORY);
  strokeRound(ctx, card.x, card.y, card.w, card.h, 5, accent, 1.5);
  ctx.fillStyle = accent;
  ctx.fillRect(card.x + 2, card.y + 5, 5, card.h - 10);
  const nameX = card.x + 12;
  const nameMax = Math.max(72, (row.thumbs[0]?.x || (card.x + PAD_L + NAME_W)) - nameX - 6);
  setFont(ctx, 800, 15, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  const num = String(row.floor.id).padStart(2, '0');
  ctx.fillText(num, nameX, card.y + 13);
  const numW = ctx.measureText(num).width;
  if (info?.grade?.grade) {
    ctx.fillStyle = INK;
    ctx.fillText(info.grade.grade, nameX + numW + 8, card.y + 13);
  }
  const name = floorNameLayout(ctx, row.floor, nameMax);
  setFont(ctx, 800, name.size, FONT);
  ctx.fillStyle = open ? INK : '#6d5c50';
  const lineH = name.size >= 17 ? 18 : 16;
  const nameTop = name.lines.length > 1 ? card.y + 30 : card.y + 33;
  name.lines.forEach((line, i) => {
    ctx.fillText(line, nameX, nameTop + i * lineH);
  });
  if (selected && name.lines.length === 1) {
    const tag = 'SELECTED';
    setFont(ctx, 800, 13.5, FONT);
    const tw = ctx.measureText(tag).width;
    const pad = 5;
    const pw = tw + pad * 2;
    const ph = 16;
    const tx = nameX;
    const ty = card.y + 48;
    if (tx + pw <= nameX + nameMax && ty + ph <= card.y + card.h - 2) {
      fillRound(ctx, tx, ty, pw, ph, 4, INK);
      ctx.fillStyle = '#fff8e8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, tx + pad, ty + ph / 2 + 0.5);
    }
  }
  const chips = info?.chips || [];
  const wingOn = (id) => chips.some((chip) => chip.kind === 'wing' && chip.id === id && chip.selected);
  const nightOn = (id) => chips.some((chip) => chip.kind === 'night' && chip.id === id && chip.selected);
  const hourOn = (id) => chips.some((chip) => chip.kind === 'hour' && chip.id === id && chip.selected);
  const wingId = (chips.find((chip) => chip.kind === 'wing' && chip.selected) || {}).id || WINGS[0].id;
  row.thumbs.forEach((rect, i) => paintThumb(ctx, row.floor.id, i, rect, wingOn(WINGS[i].id)));
  row.nights.forEach((night, n) => {
    const spec = NIGHTS[n];
    ctx.save();
    ctx.beginPath();
    ctx.rect(night.x, night.y, night.w, night.h);
    ctx.clip();
    setFont(ctx, 800, 12.5, FONT);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = NIGHT_INK;
    ctx.fillText(NIGHT_SHORT[n], night.x + night.w - 2, night.y + night.h / 2);
    ctx.restore();
    night.hours.forEach((rect, h) => {
      const hour = HOURS[h];
      const on = nightOn(spec.id) && hourOn(hour.id);
      const proven = !!proofFor(row.floor.id, `${wingId}:${hour.id}:${spec.id}`);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      const radius = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      if (on) ctx.fillStyle = selected ? INK : GOLD;
      else if (proven) ctx.fillStyle = TEAL;
      else ctx.fillStyle = '#c4b49a';
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = INK;
      ctx.stroke();
    });
  });
  if (!open) {
    ctx.fillStyle = 'rgba(244, 232, 207, 0.78)';
    ctx.fillRect(card.x, card.y, card.w, card.h);
    setFont(ctx, 800, 13, FONT);
    ctx.fillStyle = INK;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('LOCKED', card.x + card.w - 10, card.y + card.h / 2);
  }
}

function footer(ctx) {
  setFont(ctx, 800, 14, FONT);
  ctx.textBaseline = 'middle';
  const y = 688;
  const pieces = [
    [INK, 'WINGS'],
    [CAPTION, 'MAIN   EAST   SERV   SUITE'],
    [INK, 'NIGHTS'],
    [INK, 'REG   GALA   STORM   LOCK'],
    [TEAL, '●'],
    [INK, 'proven'],
    [GOLD, '●'],
    [INK, 'selected hour'],
  ];
  const widths = pieces.map(([, text]) => ctx.measureText(text).width);
  const gap = 12;
  const total = widths.reduce((sum, w) => sum + w, 0) + gap * (pieces.length - 1);
  let x = (CONFIG.logicalWidth - total) / 2;
  pieces.forEach(([color, text], i) => {
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(text, x, y);
    x += widths[i] + gap;
  });
  const proofY = 708;
  const text = contentScaleLine();
  setFont(ctx, 800, 14, FONT);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.fillText(text, CONFIG.logicalWidth / 2, proofY);
}

/** Parchment ledger. `rows` come from hotelRows. `index` is the focused floor. */
export function paintHotelSection(ctx, rows, index, _time, infoFor) {
  sky(ctx);
  header(ctx, index);
  statCards(ctx);
  for (const row of rows) {
    const info = infoFor ? infoFor(row.floor.id) : { open: true, chips: [] };
    paintFloor(ctx, row, row.floorIndex === index, info);
  }
  footer(ctx);
}
