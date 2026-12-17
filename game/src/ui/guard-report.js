/** Compact guard outcomes under the results stats. */

import { CHARACTER_LOOKS } from '../render/character-looks.js';
import { MONO, setFont } from './ui-draw.js';

const TAG = {
  'NEVER SAW YOU': '#7dffd0',
  'FOOLED BY COIN': '#f0c14a',
  ALERTED: '#ff5a6a',
};

function tagColor(tag) {
  if (String(tag).startsWith('SUSPICIOUS')) return '#ffb020';
  return TAG[tag] || '#f6f1e8';
}

function headIcon(ctx, lookId, x, y) {
  const look = CHARACTER_LOOKS[lookId] || CHARACTER_LOOKS.security;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = look.top;
  ctx.beginPath();
  ctx.ellipse(0, 3.1, 5.4, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.skin;
  ctx.beginPath();
  ctx.arc(0, -1.2, 3.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.hair;
  ctx.beginPath();
  ctx.arc(0, -2.6, 3.05, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  if (look.cap) {
    ctx.fillStyle = look.cap;
    ctx.fillRect(-3.5, -5.3, 7, 2.1);
    ctx.fillStyle = look.top;
    ctx.fillRect(-3.5, -3.4, 7, 1.1);
  }
  ctx.restore();
}

/** One row per guard, same mono as the stat table. At most six. */
export function paintGuardReport(ctx, guards, x, y) {
  const list = (guards || []).slice(0, 6);
  if (!list.length) return;
  setFont(ctx, 700, 13, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e4c27a';
  ctx.fillText('GUARD REPORT', x, y);
  list.forEach((guard, index) => {
    const row = y + 22 + index * 20;
    headIcon(ctx, guard.look, x + 8, row);
    setFont(ctx, 700, 13, MONO);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#b7aa9c';
    ctx.fillText(guard.name || guard.role || 'Guard', x + 22, row);
    ctx.textAlign = 'right';
    ctx.fillStyle = tagColor(guard.tag);
    ctx.fillText(guard.tag || 'NEVER SAW YOU', x + 388, row);
  });
}
