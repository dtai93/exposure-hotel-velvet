/**
 * Signature-mechanic hook line, shown for the first seconds of a floor:
 * the one sentence that says what makes EXPOSURE different. Hidden in the
 * tactical overview (LEARN THE PATROLS owns that frame) and once the run
 * is underway, so it never becomes permanent HUD clutter.
 */
import { LAYOUT, UI_FONT, measureLabel } from './ui-theme.js';

const HOOK_TEXT = "Snap evidence — every developed photo reveals a guard's schedule.";
const HOOK_SECONDS = 8;
const ICON = 24;
const HEIGHT = 34;
const RIGHT = LAYOUT.watch.x - 16;
const BOTTOM = LAYOUT.legend.y - 14;

function hookAlpha(session) {
  if (!session || session.busted) return 0;
  const time = session.time || 0;
  if (time > HOOK_SECONDS) return 0;
  if ((session.camera?.blend || 0) > 0.45) return 0;
  const fadeIn = Math.min(1, time / 0.6);
  const fadeOut = Math.min(1, (HOOK_SECONDS - time) / 1.2);
  return Math.max(0, Math.min(fadeIn, fadeOut));
}

function tofuRight(session) {
  const box = session?.earpiece?.box;
  if (!box?.w) return 16;
  return box.x + box.w + 14;
}

function textWidth(ctx, size) {
  const font = UI_FONT(size, 700);
  if (ctx) {
    const prev = ctx.font;
    ctx.font = font;
    const width = ctx.measureText(HOOK_TEXT).width;
    ctx.font = prev;
    return width;
  }
  return measureLabel(font, HOOK_TEXT);
}

/** Pill geometry. Null when the line is hidden. Clears TOFU, the legend and THE WATCH. */
export function signatureHookRect(session, ctx) {
  if (hookAlpha(session) < 0.02) return null;
  const left = Math.max(16, tofuRight(session));
  const available = Math.max(120, RIGHT - left);
  let size = 17;
  let textW = textWidth(ctx, size);
  let width = Math.ceil(12 + ICON + 8 + textW + 20);
  while (size > 14 && width > available) {
    size -= 1;
    textW = textWidth(ctx, size);
    width = Math.ceil(12 + ICON + 8 + textW + 20);
  }
  if (width > available) width = available;
  let x = Math.round((left + RIGHT - width) / 2);
  if (x < left) x = left;
  if (x + width > RIGHT) x = RIGHT - width;
  return { x, y: BOTTOM - HEIGHT, w: width, h: HEIGHT, size };
}

function drawHookMark(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fff8ee';
  ctx.strokeStyle = '#a8843a';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(3, -11, 11, 14, 1.4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e2c56a';
  ctx.fillRect(4.5, -9.2, 8, 6.2);
  ctx.fillStyle = '#ffe7a8';
  ctx.strokeStyle = '#6a4a10';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-13, -6, 21, 13, 2.8);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-5.5, -9.4, 8.5, 4.2, 1.2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1a1208';
  ctx.beginPath();
  ctx.arc(-2, 0.8, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff6dc';
  ctx.lineWidth = 1.15;
  ctx.stroke();
  ctx.restore();
}

export function drawSignatureHook(ctx, session) {
  const alpha = hookAlpha(session);
  const box = signatureHookRect(session, ctx);
  if (!box || alpha < 0.02) return;
  const { x, y, w, h, size } = box;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = 'rgba(255, 206, 110, 0.45)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = 'rgba(16, 10, 6, 0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 214, 130, 0.98)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  drawHookMark(ctx, x + 16, y + h / 2 + 0.5);
  ctx.font = UI_FONT(size, 700);
  ctx.fillStyle = '#fff4d2';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(HOOK_TEXT, x + 12 + ICON + 8, y + h / 2 + 0.5);
  ctx.restore();
}
