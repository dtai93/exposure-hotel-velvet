import { CONFIG } from '../config.js';

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

function worldX(x) { return x * S; }
function worldY(y) { return TOP + y * S; }

const STYLES = {
  patrol: {
    near: 'rgba(255, 72, 64, 0.42)',
    mid: 'rgba(255, 48, 48, 0.18)',
    far: 'rgba(255, 36, 36, 0.02)',
    certain: 'rgba(255, 210, 200, 0.16)',
    edge: 'rgba(255, 150, 140, 0.72)',
    scan: 'rgba(255, 230, 220, 0.28)',
  },
  suspicious: {
    near: 'rgba(255, 186, 64, 0.40)',
    mid: 'rgba(255, 150, 30, 0.18)',
    far: 'rgba(255, 140, 20, 0.02)',
    certain: 'rgba(255, 230, 170, 0.18)',
    edge: 'rgba(255, 214, 120, 0.8)',
    scan: 'rgba(255, 244, 210, 0.3)',
  },
  alert: {
    near: 'rgba(255, 24, 36, 0.55)',
    mid: 'rgba(180, 0, 24, 0.26)',
    far: 'rgba(120, 0, 16, 0.04)',
    certain: 'rgba(255, 180, 180, 0.22)',
    edge: 'rgba(255, 80, 90, 0.9)',
    scan: 'rgba(255, 220, 220, 0.4)',
  },
  camera: {
    near: 'rgba(236, 248, 255, 0.28)',
    mid: 'rgba(190, 220, 255, 0.12)',
    far: 'rgba(180, 210, 255, 0.02)',
    certain: 'rgba(255, 255, 255, 0.08)',
    edge: 'rgba(255, 255, 255, 0.88)',
    scan: 'rgba(255, 255, 255, 0.35)',
  },
};

function styleFor(actor, cone) {
  if (cone?.kind === 'camera') return STYLES.camera;
  if (actor.state === 'ALERT') return STYLES.alert;
  if (actor.state === 'SUSPICIOUS' || actor.state === 'INVESTIGATE' || actor.state === 'SHOUT') {
    return STYLES.suspicious;
  }
  return STYLES.patrol;
}

function fan(ctx, ox, oy, points, scale) {
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  for (const point of points) {
    const x = worldX(point.x);
    const y = worldY(point.y);
    ctx.lineTo(ox + (x - ox) * scale, oy + (y - oy) * scale);
  }
  ctx.closePath();
}

function paintFan(ctx, actor, cone, time) {
  const points = cone?.points;
  if (!points?.length) return;
  const ox = actor.px;
  const oy = actor.py;
  const style = styleFor(actor, cone);
  const pulse = actor.state === 'ALERT' ? 0.82 + Math.sin(time * 7) * 0.18 : 1;
  const flash = actor.coneFlash > 0 ? 1 : 0;
  ctx.save();
  ctx.globalAlpha = pulse;
  const reach = cone.range * S;
  const gradient = ctx.createRadialGradient(ox, oy, reach * 0.04, ox, oy, reach);
  gradient.addColorStop(0, style.near);
  gradient.addColorStop(0.38, style.mid);
  gradient.addColorStop(1, style.far);
  fan(ctx, ox, oy, points, 1);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.save();
  fan(ctx, ox, oy, points, 1);
  ctx.clip();
  fan(ctx, ox, oy, points, 0.4);
  ctx.fillStyle = style.certain;
  ctx.fill();
  ctx.restore();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const scan = Math.floor(((time * 0.7 + actor.x) % 1) * (points.length - 1));
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(worldX(points[scan].x), worldY(points[scan].y));
  ctx.strokeStyle = style.scan;
  ctx.lineWidth = 1;
  ctx.stroke();
  const camera = cone.kind === 'camera';
  if (!camera) {
    ctx.beginPath();
    ctx.moveTo(worldX(points[0].x), worldY(points[0].y));
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(worldX(points[i].x), worldY(points[i].y));
    ctx.strokeStyle = style.edge;
    ctx.globalAlpha = pulse * (flash ? 1 : 0.7);
    ctx.lineWidth = flash ? 2.2 : 1.15;
    ctx.stroke();
  }
  ctx.globalAlpha = camera ? 0.9 : pulse * 0.55;
  ctx.strokeStyle = style.edge;
  ctx.lineWidth = camera ? 1.35 : 1;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(worldX(points[0].x), worldY(points[0].y));
  ctx.moveTo(ox, oy);
  ctx.lineTo(worldX(points[points.length - 1].x), worldY(points[points.length - 1].y));
  ctx.stroke();
  if (camera) {
    const focus = 0.45 + cone.lensT * 0.25;
    ctx.beginPath();
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.2;
    const a0 = cone.facing - cone.angle / 2;
    const a1 = cone.facing + cone.angle / 2;
    ctx.arc(ox, oy, reach * focus, a0, a1);
    ctx.stroke();
  }
  ctx.restore();
}

/** Red guard fans, amber suspicion, deep-red alert, and Ruby's white lens. */
export function paintCones(ctx, session, time) {
  const ruby = session?.ruby;
  const cast = session?.cast || [];
  for (const actor of cast) {
    if (actor.cone) paintFan(ctx, actor, actor.cone, time);
  }
  if (ruby?.aimCone) paintFan(ctx, ruby, ruby.aimCone, time);
  for (const actor of cast) paintSudokuRing(ctx, actor, time);
  for (const actor of cast) paintBark(ctx, actor);
  for (const actor of cast) paintRadio(ctx, actor);
}

function paintSudokuRing(ctx, actor) {
  if (actor.type !== 'seated') return;
  const x = actor.px;
  const y = actor.py - 26 * (actor.scale || 1);
  const sweep = actor.looking ? 1 : (actor.sudokuT || 0);
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.strokeStyle = actor.looking ? '#ff3048' : '#ffb020';
  ctx.lineWidth = 2.6;
  ctx.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + sweep * Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function paintBark(ctx, actor) {
  if (!actor.bark || actor.barkLife <= 0) return;
  const text = actor.bark;
  ctx.save();
  ctx.font = '700 11px Segoe UI, sans-serif';
  const width = Math.min(210, ctx.measureText(text).width + 16);
  const x = actor.px - width / 2;
  const y = actor.py - 46 * (actor.scale || 1);
  ctx.fillStyle = 'rgba(12, 8, 12, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#f6f1e8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, actor.px, y + 10);
  ctx.restore();
}

function paintRadio(ctx, actor) {
  if (!actor.radio || actor.radio <= 0) return;
  ctx.save();
  ctx.translate(actor.px, actor.py - 8);
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.85)';
  ctx.lineWidth = 1.4;
  const grow = 1 - actor.radio / 0.8;
  for (let i = 0; i < 3; i += 1) {
    ctx.globalAlpha = Math.max(0, 0.8 - i * 0.22) * (1 - grow);
    ctx.beginPath();
    ctx.arc(0, 0, 10 + i * 5 + grow * 6, -0.8, 0.8);
    ctx.stroke();
  }
  ctx.restore();
}
