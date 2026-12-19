/** Docked tactical column. Move costs, the watch, evidence and gadgets stay off the floor. */

import { forecastFor, forecastLine, intelLine } from '../ai/patrol-forecast.js';
import { difficultyNow } from '../core/difficulty.js';
import { activeRecovery } from './detection-recovery.js';
import { drawEvidenceBoard, shortEvidenceLabel } from './evidence-board.js';
import { rankedGuards } from './watch-panel.js';
import { UI_FONT, playChapter } from './ui-theme.js';

export const SIDEBAR = { x: 952, y: 54, w: 320, h: 602 };

const IVORY = '#FAF2DF';
const CREAM = '#fff6e2';
const CARD = '#F5E9CE';
const INK = '#241A15';
const BROWN = '#6b4a1e';
const BRASS = '#8a5a12';
const MUTED = '#5a4636';
const FRAME = '#4A3728';
const RULE = '#d9c7a3';
const NAVY = '#1d3557';
const BURGUNDY = '#8c1d2c';
const CHIP = '#241A15';
const CHIP_INK = '#fff6e2';

const MOVE_TINT = {
  SNEAK: '#E3F1DC',
  DASH: '#FBEBC8',
  COIN: '#F8E1DC',
  BLACKOUT: '#F3E8D2',
};

function titleCase(word) {
  const text = String(word || '').toLowerCase();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

function watchState(guard) {
  const state = guard?.state || 'PATROL';
  if (state === 'RELIGHTING') return 'RELIGHTING';
  if (state === 'RECOVERING') return 'RECOVERING';
  if (state === 'SEARCH' || state === 'INVESTIGATE' || state === 'SUSPICIOUS') return 'SEARCHING';
  if (state === 'ALERT' || state === 'SHOUT') return 'ALERT';
  return 'PATROL';
}

function stateInk(word) {
  if (word === 'ALERT') return BURGUNDY;
  if (word === 'RELIGHTING') return '#8a5a12';
  if (word === 'SEARCHING') return '#b5651d';
  if (word === 'RECOVERING') return BURGUNDY;
  return '#1f7a4d';
}

function lightReadout(session) {
  const ruby = session?.ruby;
  if (!ruby) return { text: 'LIGHT: —', color: MUTED };
  if (ruby.hidden) return { text: 'LIGHT: HIDDEN', color: NAVY };
  if (ruby.inDarkness || ruby.inShadow) return { text: 'LIGHT: IN SHADOW', color: '#1f7a4d' };
  if ((ruby.lightLevel ?? 1) < 0.55) return { text: 'LIGHT: DIM', color: BRASS };
  return { text: 'LIGHT: LIT', color: BURGUNDY };
}

function objectiveParts(session) {
  const items = (session?.story?.evidence || []).filter((item) => item.required && !item.got);
  const photos = items.map((item, index) => `${index + 1} Photograph ${titleCase(shortEvidenceLabel(item.label))}`);
  photos.push(`${photos.length + 1} Exit Unseen`);
  return photos;
}

function objectiveLines(ctx, session, maxW) {
  const parts = objectiveParts(session);
  ctx.font = UI_FONT(13.5, 800);
  const lines = [];
  for (const part of parts) {
    if (ctx.measureText(part).width <= maxW) {
      lines.push(part);
      continue;
    }
    const words = part.split(' ');
    let current = '';
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (current && ctx.measureText(next).width > maxW) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    if (current) lines.push(current);
  }
  return lines;
}

function inkText(ctx, text, x, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function round(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function statusParts(text) {
  const word = text.includes('RECOVERING') ? 'RECOVERING' : (text.includes('HIDDEN') ? 'HIDDEN' : '');
  if (!word) return [{ text, color: INK }];
  const at = text.indexOf(word);
  const parts = [];
  if (at > 0) parts.push({ text: text.slice(0, at), color: INK });
  parts.push({ text: word, color: word === 'RECOVERING' ? BURGUNDY : NAVY });
  if (at + word.length < text.length) parts.push({ text: text.slice(at + word.length), color: INK });
  return parts;
}

function drawChapter(ctx, text, x, y, w) {
  const h = 30;
  round(ctx, x, y, w, h, 7);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = FRAME;
  ctx.stroke();
  const font = UI_FONT(15, 800);
  ctx.font = font;
  const parts = statusParts(text);
  const full = parts.map((part) => part.text).join('');
  const width = ctx.measureText(full).width;
  let cursor = x + (w - width) / 2;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const part of parts) {
    inkText(ctx, part.text, cursor, y + h / 2 + 0.5, font, part.color);
    cursor += ctx.measureText(part.text).width;
  }
}

function drawMoveRows(ctx, rows, x, y, w) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  inkText(ctx, 'WHAT EACH MOVE COSTS', x, y + 9, UI_FONT(15, 800), BRASS);
  const list = (rows || []).slice(0, 4);
  const cardH = 42;
  const gap = 2;
  const head = 20;
  list.forEach((row, index) => {
    const ry = y + head + index * (cardH + gap);
    round(ctx, x, ry, w, cardH, 6);
    ctx.fillStyle = MOVE_TINT[row.action] || CARD;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = FRAME;
    ctx.stroke();
    const keyFont = UI_FONT(12.5, 800);
    ctx.font = keyFont;
    const keyW = Math.max(46, Math.ceil(ctx.measureText(row.key).width + 14));
    const keyH = 22;
    const keyX = x + 7;
    const keyY = ry + (cardH - keyH) / 2;
    round(ctx, keyX, keyY, keyW, keyH, 4);
    ctx.fillStyle = CHIP;
    ctx.fill();
    ctx.textAlign = 'center';
    inkText(ctx, row.key, keyX + keyW / 2, keyY + keyH / 2 + 0.5, keyFont, CHIP_INK);
    const textX = keyX + keyW + 8;
    ctx.textAlign = 'left';
    inkText(ctx, row.action, textX, ry + 14, UI_FONT(14, 800), INK);
    inkText(ctx, row.cost || '', textX, ry + 30, UI_FONT(12.5, 800), INK);
  });
  return head + list.length * cardH + Math.max(0, list.length - 1) * gap;
}

function drawRecoveryNote(ctx, recovery, x, y, w) {
  const h = 40;
  round(ctx, x, y, w, h, 6);
  ctx.fillStyle = '#fff8ee';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = FRAME;
  ctx.stroke();
  ctx.fillStyle = BURGUNDY;
  ctx.fillRect(x + 3, y + 5, 4, h - 10);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  inkText(ctx, recovery.headline, x + 14, y + 13, UI_FONT(13, 800), INK);
  inkText(ctx, recovery.countdown, x + 14, y + 28, UI_FONT(12.5, 800), MUTED);
  return h;
}

function drawGuardBlock(ctx, session, world, x, y, w, bottom) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 4, y, w + 8, Math.max(0, bottom - y));
  ctx.clip();
  inkText(ctx, 'HOTEL WATCH', x, y + 8, UI_FONT(15, 800), BROWN);
  let cursor = y + 18;
  const recovery = activeRecovery(session);
  if (recovery) {
    drawRecoveryNote(ctx, recovery, x, cursor, w);
    cursor += 42;
  }
  const goals = objectiveLines(ctx, session, w - 4);
  goals.forEach((goal) => {
    inkText(ctx, goal, x, cursor + 8, UI_FONT(13.5, 800), INK);
    cursor += 16;
  });
  cursor += 2;
  const guards = rankedGuards(session);
  const maxSus = guards.reduce((m, g) => Math.max(m, g.suspicion || 0), 0);
  const light = lightReadout(session);
  inkText(ctx, `DETECTION ${Math.round(maxSus * 100)}%`, x, cursor + 8, UI_FONT(13.5, 800), INK);
  ctx.textAlign = 'right';
  inkText(ctx, light.text, x + w, cursor + 8, UI_FONT(13.5, 800), light.color);
  ctx.textAlign = 'left';
  cursor += 16;
  const hideNumbers = difficultyNow().id === 'velvet';
  const ruby = session.ruby;
  const count = Math.max(1, guards.length);
  const room = Math.max(0, bottom - cursor);
  const rowH = room / count;
  guards.forEach((guard, index) => {
    const word = watchState(guard);
    const ink = stateInk(word);
    const rowTop = cursor;
    const nameY = rowTop + 11;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(x + 6, nameY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    inkText(ctx, guard.name || guard.id, x + 16, nameY, UI_FONT(14, 800), INK);
    ctx.textAlign = 'right';
    inkText(ctx, word, x + w, nameY, UI_FONT(13, 800), ink);
    ctx.textAlign = 'left';
    const timeline = forecastFor(session, guard);
    const intel = intelLine(guard, session);
    const line = intel || (timeline ? forecastLine(guard, timeline, world, ruby, hideNumbers) : '');
    const subY = Math.min(rowTop + rowH - 7, nameY + 17);
    if (line && subY > nameY + 10) inkText(ctx, line, x + 16, subY, UI_FONT(12.5, 800), MUTED);
    cursor += rowH;
    if (index < guards.length - 1) {
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, cursor - 1);
      ctx.lineTo(x + w, cursor - 1);
      ctx.stroke();
    }
  });
  ctx.restore();
}

function drawGadgets(ctx, session, x, y, w) {
  const kit = session?.gadgets;
  if (!kit) return;
  const slots = [
    { key: '1', name: 'COIN', count: `×${kit.coins ?? 0}`, on: kit.selected === 'coin' },
    { key: '2', name: 'BUG', count: kit.bugs > 0 ? '×1' : (kit.planted?.length ? 'LIVE' : '—'), on: kit.selected === 'bug' },
    { key: '3', name: 'CARD', count: session.ruby?.hasKeycard ? 'YES' : '—', on: kit.selected === 'card' },
  ];
  const gap = 6;
  const slotW = (w - gap * 2) / 3;
  const h = 30;
  slots.forEach((slot, index) => {
    const sx = x + index * (slotW + gap);
    round(ctx, sx, y, slotW, h, 6);
    ctx.fillStyle = slot.on ? '#FBEBC8' : CREAM;
    ctx.fill();
    ctx.strokeStyle = FRAME;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    inkText(ctx, `${slot.key} ${slot.name}  ${slot.count}`, sx + slotW / 2, y + h / 2 + 0.5, UI_FONT(13, 800), INK);
  });
}

/** Right column for play. Hidden on the bust, the almanac, and the dossier. */
export function drawTacticalSidebar(ctx, session, world, _save) {
  if (!session || session.busted || session.headless) return;
  const { x, y, w, h } = SIDEBAR;
  ctx.save();
  ctx.fillStyle = IVORY;
  ctx.fillRect(944, 46, 336, 618);
  round(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = FRAME;
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#c4a15a';
  round(ctx, x + 4, y + 4, w - 8, h - 8, 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(x + 2, y + 2, w - 4, h - 4);
  ctx.clip();

  const pad = 10;
  const innerX = x + pad;
  const innerW = w - pad * 2;
  const top = y + 6;
  const bottom = y + h - 4;
  const chapter = playChapter();
  let cursor = top;
  if (chapter) {
    drawChapter(ctx, chapter, innerX, cursor, innerW);
    cursor += 32;
  }
  const moveH = drawMoveRows(ctx, session.moveCosts || [], innerX, cursor, innerW);
  cursor += moveH + 2;
  const gadgetH = 30;
  const gadgetY = bottom - gadgetH;
  const guardsN = Math.max(1, rankedGuards(session).length);
  const recoveryOn = !!activeRecovery(session);
  const goalN = objectiveLines(ctx, session, innerW - 4).length;
  const fixedWatch = 18 + (recoveryOn ? 42 : 0) + goalN * 16 + 2 + 16;
  const titleH = 16;
  const minPolaroid = 48;
  const rowsRoom = gadgetY - 4 - minPolaroid - 2 - titleH - 6 - fixedWatch - cursor;
  const rowH = Math.min(38, Math.max(32, rowsRoom / guardsN));
  const rosterEnd = cursor + fixedWatch + guardsN * rowH;
  const evidenceHeadY = rosterEnd + 6;
  const polaroidH = Math.min(62, gadgetY - 4 - (evidenceHeadY + titleH + 2));
  drawGuardBlock(ctx, session, world, innerX, cursor, innerW, rosterEnd);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  inkText(ctx, 'EVIDENCE & GADGETS', innerX, evidenceHeadY + 8, UI_FONT(14, 800), BROWN);
  drawEvidenceBoard(ctx, session, {
    x: innerX,
    y: evidenceHeadY + titleH + 2,
    w: innerW,
    h: polaroidH,
  });
  drawGadgets(ctx, session, innerX, gadgetY, innerW);
  ctx.restore();
}
