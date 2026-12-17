import { CONFIG } from '../config.js';

const LINES = ['Smile for MY camera.', 'Gotcha, shutterbug.'];

/** Red pulse, near-miss title, and the simple BUSTED stamp. The full comic screen comes later. */
export function drawAlertOverlay(ctx, session, time) {
  if (!session) return;
  if (session.vignette > 0) {
    const alpha = Math.max(0, Math.min(0.55, session.vignette));
    const gradient = ctx.createRadialGradient(640, 400, 180, 640, 400, 760);
    gradient.addColorStop(0, 'rgba(120, 0, 16, 0)');
    gradient.addColorStop(1, `rgba(120, 0, 16, ${alpha})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  }
  if (session.nearMiss > 0) drawNearMiss(ctx, session.nearMiss);
  if (session.busted) drawBusted(ctx, session.busted, time);
}

function drawNearMiss(ctx, life) {
  const t = Math.max(0, Math.min(1, life / 1.15));
  const intro = Math.min(1, (1.15 - life) / 0.18);
  ctx.save();
  ctx.globalAlpha = Math.min(1, t * 1.4);
  ctx.translate(CONFIG.logicalWidth / 2, 168);
  ctx.scale(0.92 + intro * 0.08, 0.92 + intro * 0.08);
  ctx.font = '800 42px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = `${(1 - intro) * 16}px`;
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(8, 4, 8, 0.8)';
  ctx.strokeText('NEAR MISS', 0, 0);
  ctx.fillStyle = '#f4f7fb';
  ctx.fillText('NEAR MISS', 0, 0);
  ctx.restore();
}

function drawBusted(ctx, busted, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 4, 8, 0.45)';
  ctx.fillRect(0, CONFIG.hudTop, CONFIG.logicalWidth, CONFIG.rows * CONFIG.tileSize);
  const wobble = Math.sin((time || 0) * 2.2) * 0.01;
  ctx.translate(CONFIG.logicalWidth / 2, 390);
  ctx.rotate(-0.06 + wobble);
  ctx.fillStyle = '#ff2d3a';
  ctx.strokeStyle = '#2a060c';
  ctx.lineWidth = 10;
  roundBox(ctx, -250, -78, 500, 168, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6ea';
  ctx.font = '800 64px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BUSTED!', 0, -28);
  ctx.font = '700 18px Segoe UI, sans-serif';
  ctx.fillStyle = '#2a060c';
  const line = busted.line || LINES[0];
  ctx.fillText(`MARGE  “${line}”`, 0, 24);
  ctx.restore();
  ctx.save();
  ctx.font = '700 16px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6f1e8';
  ctx.fillText('R   or click   to retry', CONFIG.logicalWidth / 2, 520);
  ctx.restore();
}

function roundBox(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
