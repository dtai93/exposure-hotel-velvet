/** Polaroid evidence slots. Empty frames stay dashed; caught shots show the thumb and stars. */

import { CONFIG } from '../config.js';
import { starText } from '../player/photo-scoring.js';

const CARD_W = 72;
const CARD_H = 84;
const GAP = 8;

const SHORT = [
  [/plate|pumphrey|licence|license|toledo/i, 'I.D.'],
  [/register|bark/i, 'REGISTER'],
  [/toast|champagne/i, 'TOAST'],
  [/ticket|service/i, 'TICKET'],
  [/envelope/i, 'ENVELOPE'],
  [/tub|holding|hands/i, 'HANDS'],
  [/folder|share|transfer/i, 'FOLDER'],
  [/handshake|shake/i, 'SHAKE'],
  [/bug|audio|conversation/i, 'AUDIO'],
  [/kiss/i, 'KISS'],
  [/sign/i, 'SIGNING'],
];

export function shortEvidenceLabel(label) {
  const text = label || '';
  for (const [re, name] of SHORT) if (re.test(text)) return name;
  const word = text.split(/[^A-Za-z0-9.]+/).find(Boolean) || 'SHOT';
  return word.slice(0, 8).toUpperCase();
}

/** Screen rects for the top-right stack. Bubbles treat these as solid HUD. */
export function evidenceSlots(session) {
  const items = session?.story?.evidence || [];
  const total = items.length * CARD_W + Math.max(0, items.length - 1) * GAP;
  const watchOn = session?.watchOn !== false && (session?.camera?.blend || 0) <= 0.2 && !session?.busted;
  const rightEdge = watchOn ? 1000 : CONFIG.logicalWidth - 22;
  let x = rightEdge - total;
  const y = CONFIG.hudTop + 34;
  return items.map((item) => {
    const slot = { item, x, y, w: CARD_W, h: CARD_H };
    x += CARD_W + GAP;
    return slot;
  });
}

function paintCard(ctx, slot, index) {
  const { item, x, y, w, h } = slot;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(index % 2 === 0 ? -0.04 : 0.035);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 3, -h / 2 + 4, w, h, 3);
  ctx.fill();
  ctx.fillStyle = '#f7f4ee';
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 3);
  ctx.fill();
  ctx.fillStyle = '#e4c27a';
  ctx.fillRect(-w / 2, -h / 2, w, 2);
  const photoW = w - 10;
  const photoH = h - 32;
  const photoX = -photoW / 2;
  const photoY = -h / 2 + 6;
  ctx.save();
  ctx.beginPath();
  ctx.rect(photoX, photoY, photoW, photoH);
  ctx.clip();
  if (item.got && item.thumb) {
    ctx.drawImage(item.thumb, photoX, photoY, photoW, photoH);
  } else {
    ctx.fillStyle = item.got ? '#1c1916' : 'rgba(28, 22, 18, 0.06)';
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.strokeStyle = 'rgba(42, 32, 24, 0.55)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.strokeRect(photoX + 3, photoY + 3, photoW - 6, photoH - 6);
    ctx.setLineDash([]);
  }
  ctx.restore();
  ctx.fillStyle = '#2a241c';
  ctx.font = '800 11px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(shortEvidenceLabel(item.label), 0, h / 2 - 18);
  ctx.font = '700 10px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = item.got ? '#8a6416' : '#8a8174';
  const mark = item.got ? starText(item.stars) : (item.required ? 'NEED' : 'OPT');
  ctx.fillText(mark, 0, h / 2 - 7);
  ctx.restore();
}

/** Required shots pinned under the top bar, right side. */
export function drawEvidenceBoard(ctx, session) {
  const slots = evidenceSlots(session);
  if (!slots.length) return;
  slots.forEach((slot, index) => paintCard(ctx, slot, index));
}
