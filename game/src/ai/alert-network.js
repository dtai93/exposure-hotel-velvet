/** Radio calls, the 0–3 floor alert, near misses, and the evidence checkpoint. */
import { CONFIG } from '../config.js';

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

export const ALERT_NAMES = ['UNSEEN', 'SUSPICIOUS', 'ALERT', 'LOCKDOWN'];

function sideOf(from, ruby) {
  if (!ruby) return 'this floor';
  const dx = ruby.x - from.x;
  const dy = ruby.y - from.y;
  const horiz = Math.abs(dx) >= Math.abs(dy)
    ? (dx >= 0 ? 'east' : 'west')
    : (dy >= 0 ? 'south' : 'north');
  return `${horiz} side`;
}

/** HUD level: unseen, someone is unsure, the floor is up, or three strikes. */
export function syncAlertLevel(session, guards) {
  let level = 0;
  const list = guards || [];
  if (list.some((guard) => guard.suspicion >= 0.35
    || guard.state === 'SUSPICIOUS' || guard.state === 'INVESTIGATE' || guard.state === 'DISTRACTED')) {
    level = 1;
  }
  if ((session.cameras || []).some((cam) => cam.suspicion >= 0.35)) level = Math.max(level, 1);
  const loud = (guard) => guard.state === 'ALERT' || guard.state === 'SHOUT'
    || (guard.state === 'SEARCH' && !guard.quietSearch);
  if ((session.alertStrikes || 0) >= 1 || list.some(loud)) {
    level = Math.max(level, 2);
  }
  if ((session.alertStrikes || 0) >= 3) level = 3;
  session.alertLevel = level;
  return level;
}

/** Screen shake (4 px, 200 ms) and a red vignette pulse. One global strike. */
export function pulseAlert(session, guard) {
  session.alertStrikes = Math.min(3, (session.alertStrikes || 0) + 1);
  session.stats = session.stats || {};
  session.stats.alerts = (session.stats.alerts || 0) + 1;
  session.shake = 0.2;
  session.vignette = 0.52;
  session.vignettePulse = 0.62;
  if (guard) guard.radio = 0.9;
}

export function linkRadio(session, from, to) {
  if (!from || !to || from === to) return;
  session.radioLines = session.radioLines || [];
  session.radioLines.push({
    from: from.id, to: to.id, life: 0.95, max: 0.95,
    x1: from.x, y1: from.y, x2: to.x, y2: to.y,
  });
  if (session.radioLines.length > 8) session.radioLines.shift();
}

/** Banner plus a line to every guard the caller pulls into the search. */
export function announceRadio(session, guard, called) {
  pulseAlert(session, guard);
  const text = session.levelId === 6
    ? 'Pruitt to all units: lock the floor. Nobody leaves this suite with a camera.'
    : `All units, intruder with a camera, ${sideOf(guard, session.ruby)}.`;
  session.radioBanner = text;
  session.radioBannerLife = 2.5;
  for (const other of called || []) {
    linkRadio(session, guard, other);
    other.radio = Math.max(other.radio || 0, 0.7);
    if (!other.bark || other.barkLife < 0.4) {
      other.bark = 'Copy, eyes open.';
      other.barkLife = 1.8;
    }
  }
}

/** Left a cone at high suspicion without tipping into alert. Slow-mo is 350 ms. */
export function registerNearMiss(session, guard) {
  if ((session.nearMiss || 0) > 0 || session.busted) return false;
  session.nearMiss = 1.15;
  session.nearMissName = guard?.name || 'A guard';
  session.nearMissPeak = Math.round((guard?.suspicion || 0) * 100);
  session.slow = 0.35;
  session.heartbeat = 0.36;
  session.stats = session.stats || {};
  session.stats.nearMisses = (session.stats.nearMisses || 0) + 1;
  return true;
}

/**
 * Stub hook for the first evidence photo.
 * Later the camera calls this; retry returns Ruby here instead of the lobby door.
 */
export function noteEvidencePhoto(session, evidenceId) {
  const id = evidenceId || 'evidence';
  session.evidenceIds = session.evidenceIds || [];
  if (!session.evidenceIds.includes(id)) session.evidenceIds.push(id);
  if (!session.checkpoint && session.ruby) {
    session.checkpoint = {
      x: session.ruby.x,
      y: session.ruby.y,
      facing: session.ruby.facing || 0,
      id,
    };
    session.checkpointPulse = 1.35;
  }
  return session.checkpoint;
}

/** Drop the bust and stand her on the saved tile. Guards go back to the route. */
export function restoreCheckpoint(session) {
  const point = session.checkpoint;
  if (!point || !session.ruby) return false;
  const ruby = session.ruby;
  ruby.x = point.x;
  ruby.y = point.y;
  ruby.prevX = point.x;
  ruby.prevY = point.y;
  ruby.vx = 0;
  ruby.vy = 0;
  ruby.facing = point.facing || ruby.facing;
  ruby.hidden = false;
  ruby.hideSpot = null;
  session.busted = null;
  session.shake = 0;
  session.vignette = 0;
  session.slow = 0;
  session.nearMiss = 0;
  for (const guard of session.cast || []) {
    if (guard.mind !== 'guard') continue;
    guard.state = 'PATROL';
    guard.suspicion = 0;
    guard.icon = null;
    guard.nav = null;
    guard.stimulus = null;
    guard.summon = null;
    guard.lostSight = 0;
  }
  session.alertStrikes = Math.max(0, (session.alertStrikes || 1) - 1);
  return true;
}

/** Guards who wait offstage until the first strike (Marge, suite elevator). */
export function reinforcementsDue(session, world) {
  if ((session.alertStrikes || 0) < 1) return [];
  return (world.guards || []).filter((def) => def.activeWhen === 'alert>=1'
    && !(session.cast || []).some((actor) => actor.id === def.id));
}

export function tickAlertJuice(session, dt) {
  if (session.radioBannerLife > 0) session.radioBannerLife = Math.max(0, session.radioBannerLife - dt);
  if (session.checkpointPulse > 0) session.checkpointPulse = Math.max(0, session.checkpointPulse - dt);
  if (session.vignettePulse > 0) session.vignettePulse = Math.max(0, session.vignettePulse - dt);
  if (session.heartbeat > 0) session.heartbeat = Math.max(0, session.heartbeat - dt);
  if (session.flash > 0) session.flash = Math.max(0, session.flash - dt);
  const lines = session.radioLines || [];
  for (const line of lines) line.life -= dt;
  session.radioLines = lines.filter((line) => line.life > 0);
}

function actorById(session, id) {
  if (id === 'ruby') return session.ruby;
  return (session.cast || []).find((actor) => actor.id === id) || null;
}

/** Dashed radio lines and the gold checkpoint pin, in world space. */
export function drawAlertNet(ctx, session) {
  if (!session) return;
  ctx.save();
  for (const line of session.radioLines || []) {
    const from = actorById(session, line.from);
    const to = actorById(session, line.to);
    const x1 = (from?.x ?? line.x1) * S;
    const y1 = TOP + (from?.y ?? line.y1) * S;
    const x2 = (to?.x ?? line.x2) * S;
    const y2 = TOP + (to?.y ?? line.y2) * S;
    const alpha = Math.max(0, line.life / (line.max || 0.95));
    ctx.strokeStyle = `rgba(120, 220, 255, ${0.85 * alpha})`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 10);
    ctx.lineTo(x2, y2 - 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const pin = session.checkpoint;
  if (pin) {
    const x = pin.x * S;
    const y = TOP + pin.y * S;
    const pulse = session.checkpointPulse > 0 ? 1 + Math.sin(session.checkpointPulse * 16) * 0.08 : 1;
    ctx.strokeStyle = 'rgba(255, 210, 110, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, 11 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd56a';
    ctx.fillRect(x - 2, y - 2, 4, 4);
  }
  ctx.restore();
}
