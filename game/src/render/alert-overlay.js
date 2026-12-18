import { CONFIG } from '../config.js';
import { worldToScreen } from './follow-camera.js';

const LINES = ['Smile for MY camera.', 'Gotcha, shutterbug.'];

/** Red pulse, near-miss title, and the simple BUSTED stamp. The full comic screen comes later. */
export function drawAlertOverlay(ctx, session, time) {
  if (!session) return;
  if (session.vignette > 0) {
    const throb = session.vignettePulse > 0 ? 0.55 + Math.sin((time || 0) * 22) * 0.45 : 1;
    const alpha = Math.max(0, Math.min(0.55, session.vignette * throb));
    const gradient = ctx.createRadialGradient(640, 400, 180, 640, 400, 760);
    gradient.addColorStop(0, 'rgba(120, 0, 16, 0)');
    gradient.addColorStop(1, `rgba(120, 0, 16, ${alpha})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  }
  if (session.flash > 0) drawLensFlash(ctx, session);
  if (session.nearMiss > 0) drawNearMiss(ctx, session);
  if (session.checkpointPulse > 0) drawCheckpoint(ctx, session.checkpointPulse);
  if (session.radioBannerLife > 0) drawRadioBanner(ctx, session);
  if (session.busted) drawBusted(ctx, session, time);
}

/** Warm burst at the lens and a short arc along the aim. Never a full-screen veil. */
function drawLensFlash(ctx, session) {
  const ruby = session.ruby;
  if (!ruby || ruby.x == null || !session.camera) return;
  const strength = Math.max(0, Math.min(1, session.flash / 0.25));
  if (strength < 0.02) return;
  const tile = CONFIG.tileSize;
  const zoom = session.camera.zoom || 1;
  const facing = ruby.aimCone?.facing ?? ruby.facing ?? 0;
  const half = Math.min(0.62, ((ruby.aimCone?.angle || (50 * Math.PI) / 180) * 0.5));
  const origin = worldToScreen(session.camera, ruby.x * tile, CONFIG.hudTop + ruby.y * tile);
  const lens = {
    x: origin.x + Math.cos(facing) * 14 * zoom,
    y: origin.y + Math.sin(facing) * 14 * zoom,
  };
  const reach = Math.min(250, ((ruby.aimCone?.range || 6) * tile * zoom) * 0.82);
  const core = 34 + 10 * Math.min(zoom, 1.6);
  ctx.save();
  const burst = ctx.createRadialGradient(lens.x, lens.y, 1, lens.x, lens.y, core);
  burst.addColorStop(0, `rgba(255, 252, 242, ${(0.96 * strength).toFixed(3)})`);
  burst.addColorStop(0.28, `rgba(255, 236, 180, ${(0.72 * strength).toFixed(3)})`);
  burst.addColorStop(0.62, `rgba(255, 206, 110, ${(0.18 * strength).toFixed(3)})`);
  burst.addColorStop(1, 'rgba(255, 206, 110, 0)');
  ctx.fillStyle = burst;
  ctx.beginPath();
  ctx.arc(lens.x, lens.y, core, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(lens.x, lens.y);
  ctx.rotate(facing);
  const arc = ctx.createRadialGradient(0, 0, 4, 0, 0, Math.max(12, reach));
  arc.addColorStop(0, `rgba(255, 250, 230, ${(0.7 * strength).toFixed(3)})`);
  arc.addColorStop(0.28, `rgba(255, 226, 150, ${(0.32 * strength).toFixed(3)})`);
  arc.addColorStop(0.62, `rgba(255, 200, 90, ${(0.1 * strength).toFixed(3)})`);
  arc.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = arc;
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.arc(0, 0, reach, -half, half);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(255, 248, 220, ${(0.9 * strength).toFixed(3)})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, reach * 0.94, -half * 0.9, half * 0.9);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 252, 236, ${(0.85 * strength).toFixed(3)})`;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(Math.min(reach * 0.78, 150 * zoom), 0);
  ctx.stroke();
  ctx.restore();
  // Edge bloom only on the decay, and only in the extreme corners.
  if (strength < 0.86 && strength > 0.22) {
    const edge = Math.sin(((strength - 0.22) / 0.64) * Math.PI) * 0.06;
    const vignette = ctx.createRadialGradient(640, 400, 540, 640, 400, 900);
    vignette.addColorStop(0, 'rgba(255, 248, 230, 0)');
    vignette.addColorStop(0.84, 'rgba(255, 248, 230, 0)');
    vignette.addColorStop(1, `rgba(255, 244, 214, ${edge.toFixed(3)})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  }
}

function drawNearMiss(ctx, session) {
  const life = session.nearMiss;
  const t = Math.max(0, Math.min(1, life / 1.15));
  const intro = Math.min(1, (1.15 - life) / 0.18);
  ctx.save();
  ctx.globalAlpha = Math.min(1, t * 1.4);
  ctx.translate(506, 320);
  if (session.heartbeat > 0) {
    const beat = 1 - session.heartbeat / 0.36;
    ctx.strokeStyle = `rgba(255, 80, 96, ${0.55 * (1 - beat)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 36 + beat * 28, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.scale(0.92 + intro * 0.08, 0.92 + intro * 0.08);
  ctx.font = '800 42px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = `${(1 - intro) * 18}px`;
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(8, 4, 8, 0.8)';
  ctx.strokeText('NEAR MISS', 0, 0);
  ctx.fillStyle = '#f4f7fb';
  ctx.fillText('NEAR MISS', 0, 0);
  ctx.letterSpacing = '0px';
  ctx.font = '800 18px Segoe UI, sans-serif';
  ctx.lineWidth = 5;
  const sub = `${session.nearMissName || 'A guard'} hit ${session.nearMissPeak || 0}% · the watch is WARY`;
  ctx.strokeText(sub, 0, 38);
  ctx.fillStyle = '#FFD36A';
  ctx.fillText(sub, 0, 38);
  ctx.restore();
}

function drawCheckpoint(ctx, life) {
  const intro = Math.min(1, (1.35 - life) / 0.2);
  ctx.save();
  ctx.globalAlpha = Math.min(1, life * 2);
  ctx.translate(CONFIG.logicalWidth / 2, 214);
  ctx.font = '800 16px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd56a';
  ctx.fillText('CHECKPOINT', 0, 0);
  ctx.globalAlpha *= intro;
  ctx.restore();
}

function drawRadioBanner(ctx, session) {
  const text = session.radioBanner || '';
  const alpha = Math.min(1, session.radioBannerLife);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '700 14px Segoe UI, sans-serif';
  const width = Math.min(760, ctx.measureText(text).width + 28);
  const x = (CONFIG.logicalWidth - width) / 2;
  const y = 58;
  ctx.fillStyle = 'rgba(8, 16, 28, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 24, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.85)';
  ctx.stroke();
  ctx.fillStyle = '#d8f6ff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, CONFIG.logicalWidth / 2, y + 12);
  ctx.restore();
}

function drawBusted(ctx, session, time) {
  const busted = session.busted;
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
  const hint = session.checkpoint ? 'click   checkpoint     Shift+R   full restart' : 'R   or click   to retry';
  ctx.fillText(hint, CONFIG.logicalWidth / 2, 520);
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
