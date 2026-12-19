/** Polaroid evidence slots. Empty frames stay dashed; caught shots show the thumb and stars. */

import { starText } from '../player/photo-scoring.js';

const CARD_W = 144;
const CARD_H = 80;
const CARD_Y = 536;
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

/** Polaroids live in the docked sidebar, never on the floor. */
export function evidenceSlots(session, origin) {
  const items = session?.story?.evidence || [];
  if (!items.length) return [];
  const gap = GAP;
  const inner = origin?.w || 296;
  const w = Math.min(CARD_W, (inner - gap * Math.max(0, items.length - 1)) / items.length);
  let x = origin?.x ?? 964;
  const y = origin?.y ?? CARD_Y;
  const h = origin?.h ?? CARD_H;
  return items.map((item) => {
    const slot = { item, x, y, w, h };
    x += w + gap;
    return slot;
  });
}

function iconKind(label) {
  const name = shortEvidenceLabel(label);
  if (name === 'REGISTER') return 'register';
  if (name === 'TOAST') return 'toast';
  return '';
}

/** Desk and open ledger. Drawn in the polaroid window. */
function drawRegisterIcon(ctx, x, y, w, h) {
  const s = Math.min(w * 0.7, h * 0.92);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 + 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2a1730';
  ctx.fillStyle = '#fff8e8';
  const dw = s * 0.96;
  ctx.beginPath();
  ctx.roundRect(-dw / 2, s * 0.02, dw, s * 0.32, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3e2c0';
  ctx.beginPath();
  ctx.rect(-s * 0.22, -s * 0.38, s * 0.44, s * 0.4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.38);
  ctx.lineTo(0, s * 0.02);
  ctx.moveTo(-s * 0.16, -s * 0.26);
  ctx.lineTo(-s * 0.04, -s * 0.26);
  ctx.moveTo(s * 0.04, -s * 0.26);
  ctx.lineTo(s * 0.16, -s * 0.26);
  ctx.moveTo(-s * 0.16, -s * 0.14);
  ctx.lineTo(-s * 0.04, -s * 0.14);
  ctx.stroke();
  ctx.restore();
}

/** Champagne flute with a few bubbles. */
function drawToastIcon(ctx, x, y, w, h) {
  const s = Math.min(w * 0.46, h * 0.96);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 + 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2a1730';
  ctx.fillStyle = '#fff8e8';
  ctx.beginPath();
  ctx.moveTo(-s * 0.32, -s * 0.12);
  ctx.lineTo(-s * 0.16, s * 0.16);
  ctx.quadraticCurveTo(0, s * 0.3, s * 0.16, s * 0.16);
  ctx.lineTo(s * 0.32, -s * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, s * 0.18);
  ctx.lineTo(0, s * 0.36);
  ctx.moveTo(-s * 0.18, s * 0.4);
  ctx.lineTo(s * 0.18, s * 0.4);
  ctx.stroke();
  ctx.fillStyle = '#2a1730';
  ctx.beginPath();
  ctx.arc(-s * 0.08, -s * 0.28, 1.7, 0, Math.PI * 2);
  ctx.arc(s * 0.08, -s * 0.4, 1.4, 0, Math.PI * 2);
  ctx.arc(0.4, -s * 0.2, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintCard(ctx, slot, index) {
  const { item, x, y, w, h } = slot;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(index % 2 === 0 ? -0.04 : 0.035);
  ctx.fillStyle = 'rgba(74, 55, 40, 0.22)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 2, -h / 2 + 3, w, h, 4);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 4);
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#4A3728';
  ctx.stroke();
  ctx.fillStyle = '#b8893a';
  ctx.fillRect(-w / 2, -h / 2, w, 2);
  const photoW = w - 10;
  const photoH = Math.max(16, h - 32);
  const photoX = -photoW / 2;
  const photoY = -h / 2 + 5;
  ctx.save();
  ctx.beginPath();
  ctx.rect(photoX, photoY, photoW, photoH);
  ctx.clip();
  if (item.got && item.thumb) {
    ctx.drawImage(item.thumb, photoX, photoY, photoW, photoH);
  } else {
    ctx.fillStyle = '#efe4cc';
    ctx.fillRect(photoX, photoY, photoW, photoH);
    const kind = iconKind(item.label);
    if (kind === 'register') drawRegisterIcon(ctx, photoX, photoY, photoW, photoH);
    else if (kind === 'toast') drawToastIcon(ctx, photoX, photoY, photoW, photoH);
    else {
      ctx.strokeStyle = '#2a1730';
      ctx.lineWidth = 2;
      ctx.strokeRect(photoX + 4, photoY + 4, photoW - 8, photoH - 8);
    }
  }
  ctx.restore();
  const name = shortEvidenceLabel(item.label);
  ctx.fillStyle = '#2a1730';
  ctx.font = '800 14px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 0, photoY + photoH + 9);
  ctx.font = '800 13px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = item.got ? '#6a4a10' : '#2a1730';
  const mark = item.got ? starText(item.stars) : (item.required ? 'NEED' : 'OPT');
  ctx.fillText(mark, 0, h / 2 - 8);
  ctx.restore();
}

/** Required shots pinned under the top bar, right side. */
export function drawEvidenceBoard(ctx, session, origin) {
  const slots = evidenceSlots(session, origin);
  if (!slots.length) return;
  slots.forEach((slot, index) => paintCard(ctx, slot, index));
}
