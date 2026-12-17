/** Sweeping ceiling cameras. A full read calls the nearest guard into SEARCH. */
import { CONFIG } from '../config.js';
import { profileFor, suspicionFill } from './guard-types.js';
import { castCone, sightOnRuby } from './vision-cone.js';
import { getLightLevelAt } from '../render/lighting-compositor.js';
import { cellAt } from '../world/tile-grid.js';

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;
const DIR = {
  east: 0,
  south: Math.PI / 2,
  west: Math.PI,
  north: -Math.PI / 2,
  'south-east': Math.PI / 4,
  'south-west': (Math.PI * 3) / 4,
  'north-east': -Math.PI / 4,
  'north-west': (-Math.PI * 3) / 4,
};

/** Largest sweep that still looks into the room, so the fan does not spend its time inside a wall. */
function windowOf(tiles, x, y, base, half, range) {
  const samples = 8;
  let lo = null;
  let hi = null;
  for (let i = 0; i <= samples; i += 1) {
    const angle = -half + (2 * half * i) / samples;
    const cone = castCone(tiles, x, y, base + angle, 0.05, range);
    const mid = cone.points[Math.floor(cone.points.length / 2)] || cone.points[0];
    if (!mid) continue;
    const dist = Math.hypot(mid.x - x, mid.y - y);
    if (dist < 2.2) continue;
    if (lo == null || angle < lo) lo = angle;
    if (hi == null || angle > hi) hi = angle;
  }
  if (lo == null) return { lo: 0, hi: 0 };
  if (hi - lo < 0.2) {
    const mid = (lo + hi) / 2;
    return { lo: mid - 0.12, hi: mid + 0.12 };
  }
  return { lo, hi };
}

function originOf(tiles, def, facing) {
  let x = def.col + 0.5;
  let y = def.row + 0.5;
  for (let step = 0; step < 3; step += 1) {
    const cell = cellAt(tiles, Math.floor(x), Math.floor(y));
    if (cell && !cell.blocksSight && !cell.blocksMove) break;
    x += Math.cos(facing) * 0.62;
    y += Math.sin(facing) * 0.62;
  }
  return { x, y };
}

/** One live camera per level definition. Phase offsets keep them from sweeping in lockstep. */
export function createCameras(world) {
  return (world.cctv || []).map((def, index) => {
    const base = DIR[def.sweep] ?? 0;
    const origin = originOf(world.tiles, def, base);
    const half = ((def.sweepHalf ?? CONFIG.guards.cctv.sweepHalf) * Math.PI) / 180;
    const range = def.range || CONFIG.guards.cctv.range;
    const win = windowOf(world.tiles, origin.x, origin.y, base, half, range);
    return {
      id: def.id || `cam-${index}`,
      col: def.col,
      row: def.row,
      x: origin.x,
      y: origin.y,
      base,
      facing: base + (win.lo + win.hi) / 2,
      half,
      winLo: win.lo,
      winHi: win.hi,
      period: def.period || CONFIG.guards.cctv.sweepSeconds,
      coneDeg: def.cone || CONFIG.guards.cctv.cone,
      range,
      phase: index * 1.37,
      suspicion: 0,
      grace: 0,
      cone: null,
      loopLeft: 0,
      cooldown: 0,
      calling: 0,
      targetId: null,
      frozen: false,
    };
  });
}

function eyeOf(cam) {
  return { type: 'cctv', x: cam.x, y: cam.y, facing: cam.facing, raised: 0, disguiseBlown: false, state: 'PATROL' };
}

function lightOnRuby(world, ruby) {
  let light = getLightLevelAt(ruby.x * S, ruby.y * S);
  const cell = cellAt(world.tiles, Math.floor(ruby.x), Math.floor(ruby.y));
  if (cell?.kind === 'shadow') light = Math.min(light, CONFIG.light.deepShadowCap);
  return light;
}

function callNearest(session, cam, ruby) {
  const pool = (session.cast || []).filter((guard) => guard.mind === 'guard'
    && guard.state !== 'ALERT'
    && guard.type !== 'staff'
    && guard.type !== 'seated'
    && guard.type !== 'cctv'
    && guard.reports !== false);
  pool.sort((a, b) => Math.hypot(a.x - cam.x, a.y - cam.y) - Math.hypot(b.x - cam.x, b.y - cam.y));
  const guard = pool[0];
  if (!guard) return;
  guard.summon = { x: ruby.x, y: ruby.y, from: cam.id };
  cam.targetId = guard.id;
  cam.calling = 1.15;
  session.radioLines = session.radioLines || [];
  session.radioLines.push({
    from: cam.id, to: guard.id, life: 1.05, max: 1.05,
    x1: cam.x, y1: cam.y, x2: guard.x, y2: guard.y,
    cam: true,
  });
}

function paintCone(ctx, cam) {
  const points = cam.cone?.points;
  if (!points?.length) return;
  const ox = cam.x * S;
  const oy = TOP + cam.y * S;
  const hot = cam.suspicion >= 0.35 || cam.calling > 0;
  const near = cam.frozen ? 'rgba(180, 190, 200, 0.2)' : hot ? 'rgba(255, 170, 70, 0.42)' : 'rgba(110, 230, 255, 0.4)';
  const far = cam.frozen ? 'rgba(140, 150, 160, 0.03)' : hot ? 'rgba(255, 120, 40, 0.04)' : 'rgba(80, 200, 255, 0.05)';
  const edge = cam.frozen ? 'rgba(230, 234, 240, 0.7)' : hot ? 'rgba(255, 210, 140, 0.95)' : 'rgba(210, 250, 255, 0.95)';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  for (const point of points) ctx.lineTo(point.x * S, TOP + point.y * S);
  ctx.closePath();
  const reach = cam.range * S;
  const gradient = ctx.createRadialGradient(ox, oy, 4, ox, oy, reach);
  gradient.addColorStop(0, near);
  gradient.addColorStop(1, far);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(points[0].x * S, TOP + points[0].y * S);
  ctx.moveTo(ox, oy);
  ctx.lineTo(points[points.length - 1].x * S, TOP + points[points.length - 1].y * S);
  ctx.stroke();
  if (cam.frozen) {
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(ox - 80, oy + i * 8);
      ctx.lineTo(ox + 80, oy + i * 8 + 18);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Sweep, fill suspicion, and call a guard. A looped camera shows static and stays blind. */
export function updateCameras(session, world, dt) {
  const cameras = session.cameras;
  if (!cameras?.length) return;
  const ruby = session.ruby;
  const profile = profileFor({ type: 'cctv' });
  const time = session.time || 0;
  for (const cam of cameras) {
    if (cam.cooldown > 0) cam.cooldown = Math.max(0, cam.cooldown - dt);
    if (cam.calling > 0) cam.calling = Math.max(0, cam.calling - dt);
    const angle = (cam.coneDeg * Math.PI) / 180;
    if (cam.loopLeft > 0) {
      cam.loopLeft = Math.max(0, cam.loopLeft - dt);
      cam.frozen = true;
      cam.suspicion = Math.max(0, cam.suspicion - dt * 0.4);
      cam.cone = castCone(world.tiles, cam.x, cam.y, cam.facing, angle, cam.range);
      cam.cone.kind = 'cctv';
      continue;
    }
    cam.frozen = false;
    const sweep = Math.sin(((time + cam.phase) * Math.PI * 2) / cam.period) * 0.5 + 0.5;
    cam.facing = cam.base + cam.winLo + sweep * (cam.winHi - cam.winLo);
    cam.cone = castCone(world.tiles, cam.x, cam.y, cam.facing, angle, cam.range);
    cam.cone.kind = 'cctv';
    const seen = sightOnRuby(world.tiles, eyeOf(cam), ruby, angle, cam.range);
    const tuned = { ...profile, range: cam.range, cone: cam.coneDeg };
    if (seen.hit) {
      const fill = suspicionFill(eyeOf(cam), ruby, tuned, seen.distance, seen.inner, lightOnRuby(world, ruby));
      cam.suspicion = Math.min(1, cam.suspicion + fill * dt);
      cam.grace = CONFIG.suspicion.graceSeconds;
    } else if (cam.grace > 0) {
      cam.grace -= dt;
    } else {
      cam.suspicion = Math.max(0, cam.suspicion - CONFIG.suspicion.decayPerSec * dt);
    }
    if (cam.suspicion >= 1 && cam.cooldown <= 0) {
      callNearest(session, cam, ruby);
      cam.cooldown = 6;
      cam.suspicion = 0.45;
    }
  }
}

/** Tofu's camera loop. One camera per call, frozen for the gadget duration. */
export function loopCamera(session, cameraId) {
  const list = session.cameras || [];
  const cam = cameraId ? list.find((item) => item.id === cameraId) : list.find((item) => item.loopLeft <= 0);
  if (!cam || cam.loopLeft > 0) return null;
  cam.loopLeft = CONFIG.gadgets.cameraLoopSeconds;
  cam.suspicion = 0;
  cam.frozen = true;
  return cam;
}

/** Cyan fans under the cast. Amber once the camera is unsure. */
export function drawCameraCones(ctx, session) {
  if (!session?.cameras) return;
  for (const cam of session.cameras) paintCone(ctx, cam);
}

/** Dome, CCTV label and the LOOP countdown, drawn over the floor so they read small. */
export function drawCameraBodies(ctx, session) {
  if (!session?.cameras) return;
  ctx.save();
  ctx.font = '700 11px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const cam of session.cameras) {
    const x = cam.col * S + S / 2;
    const y = TOP + cam.row * S + S / 2;
    ctx.fillStyle = '#14181e';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cam.frozen ? '#9aa3ad' : cam.calling > 0 ? '#ffb020' : '#8ee7ff';
    ctx.beginPath();
    ctx.arc(x + Math.cos(cam.facing) * 2.2, y + Math.sin(cam.facing) * 2.2, 3.1, 0, Math.PI * 2);
    ctx.fill();
    const label = cam.frozen ? `LOOP ${Math.ceil(cam.loopLeft)}` : 'CCTV';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeText(label, x, y - 14);
    ctx.fillStyle = cam.frozen ? '#d5dbe2' : '#d8f6ff';
    ctx.fillText(label, x, y - 14);
    if (cam.suspicion > 0.02) {
      ctx.strokeStyle = cam.suspicion >= 1 ? '#ff3048' : '#ffc14a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + cam.suspicion * Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
