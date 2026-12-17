import { CONFIG } from '../config.js';

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

function worldX(x) { return x * S; }
function worldY(y) { return TOP + y * S; }

const RGB = {
  calm: [255, 90, 110],
  suspicious: [255, 179, 64],
  alert: [255, 42, 58],
  camera: [248, 252, 255],
  cctv: [120, 220, 255],
  staff: [196, 140, 150],
  frozen: [180, 188, 196],
};

function rgba(rgb, alpha) {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
}

function lookOf(actor, cone) {
  if (cone?.kind === 'camera') return { rgb: RGB.camera, staff: false, camera: true, cctv: false };
  if (cone?.kind === 'cctv' || actor.type === 'cctv') {
    const frozen = actor.state === 'FROZEN';
    const hot = actor.state === 'SUSPICIOUS' || actor.state === 'ALERT';
    return { rgb: frozen ? RGB.frozen : hot ? RGB.suspicious : RGB.cctv, staff: false, camera: false, cctv: true };
  }
  const staff = actor.type === 'staff';
  let rgb = RGB.calm;
  if (actor.state === 'ALERT') rgb = RGB.alert;
  else if (actor.state === 'SUSPICIOUS' || actor.state === 'INVESTIGATE' || actor.state === 'SHOUT') rgb = RGB.suspicious;
  else if (staff) rgb = RGB.staff;
  return { rgb, staff, camera: false, cctv: false };
}

function trace(ctx, ox, oy, spots) {
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  for (const spot of spots) ctx.lineTo(worldX(spot.x), worldY(spot.y));
  ctx.closePath();
}

function brightSpots(actor, points) {
  return points.map((point) => {
    if (point.softDist == null) return point;
    return {
      x: actor.x + Math.cos(point.angle) * point.softDist,
      y: actor.y + Math.sin(point.angle) * point.softDist,
    };
  });
}

function sideSpot(actor, point) {
  const dist = point.softDist != null ? Math.min(point.dist, point.softDist) : point.dist;
  return {
    x: actor.x + Math.cos(point.angle) * dist,
    y: actor.y + Math.sin(point.angle) * dist,
  };
}

/** Open floor gets the full curve. Past a low prop the second pass is skipped, so that band stays about half as bright. */
const FILL_CURVE = [[0, 0.24], [0.28, 0.17], [0.62, 0.125], [1, 0.085]];

function fillScale(look) {
  if (look.staff) return 0.5;
  if (look.camera) return 1.2;
  if (look.cctv) return 0.7;
  return 1;
}

/** Staff cones are drawn shorter than their detection range so guards stay the read. */
function shownPoints(actor, cone, look) {
  const points = cone.points;
  if (!look.staff) return { points, range: cone.range };
  const range = cone.range * 0.72;
  const next = points.map((point) => {
    if (point.dist <= range + 0.001) return point;
    return {
      ...point,
      dist: range,
      x: actor.x + Math.cos(point.angle) * range,
      y: actor.y + Math.sin(point.angle) * range,
      blocked: false,
      softDist: point.softDist != null && point.softDist < range ? point.softDist : null,
    };
  });
  return { points: next, range };
}

/** Floor light. Painted after the night veil so the wash stays visible on dark tile. */
export function paintConeFills(ctx, session, time) {
  const cast = session?.cast || [];
  for (const actor of cast) {
    if (actor.cone) paintFill(ctx, actor, actor.cone, time);
  }
  for (const cam of session?.cameras || []) {
    if (!cam.cone) continue;
    paintFill(ctx, cameraActor(cam), cam.cone, time);
  }
  if (session?.ruby?.aimCone) paintFill(ctx, session.ruby, session.ruby.aimCone, time);
}

function cameraActor(cam) {
  const hot = cam.suspicion >= 0.35 || cam.calling > 0;
  return {
    x: cam.x,
    y: cam.y,
    px: cam.x * S,
    py: TOP + cam.y * S,
    type: 'cctv',
    state: cam.frozen ? 'FROZEN' : hot ? 'SUSPICIOUS' : 'PATROL',
    coneFlash: 0,
  };
}

function paintFill(ctx, actor, cone, time) {
  if (!cone?.points?.length || actor.px == null) return;
  const look = lookOf(actor, cone);
  const shown = shownPoints(actor, cone, look);
  const pulse = actor.state === 'ALERT' ? 0.86 + Math.sin((time || 0) * 7) * 0.14 : 1;
  const scale = fillScale(look) * pulse;
  const reach = shown.range * S;
  const gradient = ctx.createRadialGradient(actor.px, actor.py, reach * 0.05, actor.px, actor.py, Math.max(8, reach));
  for (const [t, alpha] of FILL_CURVE) gradient.addColorStop(t, rgba(look.rgb, alpha * scale));
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  trace(ctx, actor.px, actor.py, shown.points);
  ctx.fillStyle = gradient;
  ctx.fill();
  trace(ctx, actor.px, actor.py, brightSpots(actor, shown.points));
  ctx.fill();
  ctx.restore();
}

function strokeRay(ctx, actor, spot, rgb, nearAlpha, farAlpha, width) {
  const x1 = worldX(spot.x);
  const y1 = worldY(spot.y);
  const fade = ctx.createLinearGradient(actor.px, actor.py, x1, y1);
  fade.addColorStop(0, rgba(rgb, nearAlpha));
  fade.addColorStop(1, rgba(rgb, farAlpha));
  ctx.strokeStyle = fade;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(actor.px, actor.py);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

/** Crisp sides and the far arc. Occluder notches get a 1 px rim, never a thick outline. */
export function paintConeEdges(ctx, actor, cone, zoom) {
  if (!cone?.points?.length || actor.px == null) return;
  const look = lookOf(actor, cone);
  const shown = shownPoints(actor, cone, look);
  const points = shown.points;
  const z = Math.max(1, zoom || 1);
  const width = (look.staff ? 1.25 : 2) / z;
  const nearAlpha = look.camera ? 0.9 : look.staff ? 0.5 : 0.85;
  const farAlpha = look.camera ? 0.3 : look.staff ? 0.16 : 0.24;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  strokeRay(ctx, actor, sideSpot(actor, points[0]), look.rgb, nearAlpha, farAlpha, width);
  strokeRay(ctx, actor, sideSpot(actor, points[points.length - 1]), look.rgb, nearAlpha, farAlpha, width);
  ctx.beginPath();
  let drawing = false;
  for (const point of points) {
    const far = !point.blocked && point.dist > shown.range - 0.14;
    if (!far) {
      drawing = false;
      continue;
    }
    const x = worldX(point.x);
    const y = worldY(point.y);
    if (!drawing) {
      ctx.moveTo(x, y);
      drawing = true;
    } else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = rgba(look.rgb, farAlpha);
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.beginPath();
  drawing = false;
  for (const point of points) {
    if (!point.blocked) {
      drawing = false;
      continue;
    }
    const x = worldX(point.x);
    const y = worldY(point.y);
    if (!drawing) {
      ctx.moveTo(x, y);
      drawing = true;
    } else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = rgba(look.rgb, 1);
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 1 / z;
  ctx.stroke();
  ctx.restore();
  paintInnerBand(ctx, actor, cone, look, z, shown);
}

function paintInnerBand(ctx, actor, cone, look, zoom, shown) {
  const points = shown.points;
  if (!points?.length) return;
  ctx.save();
  trace(ctx, actor.px, actor.py, points);
  ctx.clip();
  const a0 = cone.facing - cone.angle / 2;
  const a1 = cone.facing + cone.angle / 2;
  ctx.beginPath();
  if (look.camera) {
    const focus = 0.45 + (cone.lensT || 0) * 0.25;
    ctx.arc(actor.px, actor.py, shown.range * focus * S, a0, a1);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.25 / zoom;
  } else {
    ctx.arc(actor.px, actor.py, shown.range * 0.4 * S, a0, a1);
    ctx.strokeStyle = rgba(look.rgb, look.staff ? 0.2 : 0.34);
    ctx.lineWidth = (look.staff ? 3 : 5.5) / zoom;
  }
  ctx.stroke();
  ctx.restore();
}

/** Edges, barks and the sudoku ring. Fills are painted with the lights, before these strokes. */
export function paintCones(ctx, session, time) {
  const ruby = session?.ruby;
  const cast = session?.cast || [];
  const zoom = session?.camera?.zoom || 1;
  for (const actor of cast) {
    if (actor.cone) paintConeEdges(ctx, actor, actor.cone, zoom);
  }
  if (ruby?.aimCone) paintConeEdges(ctx, ruby, ruby.aimCone, zoom);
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
