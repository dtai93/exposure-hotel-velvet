/** Seven-icon key for cones, patrols, noise, hiding and the exit. */

import { COLORS, LAYOUT, UI_FONT, drawTextOutlined, measureLabel } from './ui-theme.js';

/** Glass strip above the bottom bar. Seven icon-and-word pairs. */
export function drawLegendStrip(ctx, state) {
  return paintLegendStrip(ctx, state);
}

const FONT = UI_FONT(13, 700);

function wedge(ctx, x, y, color) {
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 6);
  ctx.lineTo(x, y - 7);
  ctx.lineTo(x + 7, y + 6);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function patrol(ctx, x, y) {
  ctx.strokeStyle = COLORS.patrolDot;
  ctx.lineWidth = 2;
  ctx.setLineDash([2, 3]);
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 4);
  ctx.lineTo(x - 2, y - 5);
  ctx.lineTo(x + 4, y + 3);
  ctx.lineTo(x + 8, y - 4);
  ctx.stroke();
  ctx.setLineDash([]);
}

function ring(ctx, x, y) {
  ctx.strokeStyle = COLORS.noise;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 2.2, 0, Math.PI * 2);
  ctx.stroke();
}

function eyeSlash(ctx, x, y) {
  ctx.strokeStyle = COLORS.hidden;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, y, 7, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 6);
  ctx.lineTo(x + 8, y - 6);
  ctx.stroke();
}

function door(ctx, x, y) {
  ctx.strokeStyle = COLORS.exit;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(x - 5, y - 7, 10, 14);
  ctx.fillStyle = COLORS.exit;
  ctx.fillRect(x + 1.5, y, 1.6, 1.6);
}

const ITEMS = [
  { word: 'Sees you', icon: (ctx, x, y) => wedge(ctx, x, y, '#FF6A6A') },
  { word: 'Suspicious', icon: (ctx, x, y) => wedge(ctx, x, y, COLORS.suspicious) },
  { word: 'Your camera', icon: (ctx, x, y) => wedge(ctx, x, y, COLORS.camera) },
  { word: 'Patrol', icon: patrol },
  { word: 'Noise', icon: ring },
  { word: 'Hide', icon: eyeSlash },
  { word: 'Exit', icon: door },
];

/** True unless the player turned the strip off. Shot scenes stay on. */
export function legendEnabled(state) {
  if (state?.session?.hideLegend) return false;
  if (state?.force || state?.session?.shotScene) return true;
  const settings = state?.save?.settings;
  if (!settings) return true;
  return settings.legend !== false;
}

function paintLegendStrip(ctx, state) {
  if (!legendEnabled(state)) return;
  const box = LAYOUT.legend;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 6);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = COLORS.border;
  ctx.stroke();
  const slot = box.w / ITEMS.length;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ITEMS.forEach((item, index) => {
    const textW = measureLabel(FONT, item.word, ctx);
    const block = 16 + 6 + textW;
    const left = box.x + index * slot + (slot - block) / 2;
    item.icon(ctx, left + 8, box.y + box.h / 2);
    drawTextOutlined(ctx, item.word, left + 22, box.y + box.h / 2 + 0.5, FONT, COLORS.text);
  });
  ctx.restore();
}
