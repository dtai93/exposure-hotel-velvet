/** Footstep rings, coin / shutter / flash hooks, and cycling noise maskers. */
import { CONFIG } from '../config.js';
import { cellAt, footstepRadius, sightIsClear } from '../world/tile-grid.js';

const LIFE = CONFIG.noise.ringLife;
const STEP = CONFIG.noise.stepSeconds;
const COIN_BARK = ['Ooh, a quarter.', 'Free money? In THIS economy?'];

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function guardsOf(session) {
  return (session.cast || []).filter((actor) => actor.mind === 'guard');
}

/** One masker schedule per level source. Clock starts at zero so reviews are stable. */
export function createHearing(world) {
  const maskers = (world.maskers || []).map((def) => ({
    id: def.id,
    name: def.name || def.kind || 'Noise',
    kind: def.kind || 'piano',
    col: def.col,
    row: def.row,
    x: def.col + 0.5,
    y: def.row + 0.5,
    on: def.on ?? 8,
    off: def.off ?? 8,
    radius: def.radius ?? CONFIG.noise.maskerRadius,
    constant: !!def.constant || (def.off ?? 0) <= 0,
    active: true,
    countdown: def.on ?? 8,
    phase: 1,
  }));
  return { rings: [], decals: [], maskers, clocks: {}, sides: {}, masked: 0, clock: 0, seq: 1 };
}

function tickMaskers(hearing, dt) {
  hearing.clock += dt;
  for (const masker of hearing.maskers) {
    if (masker.constant) {
      masker.active = true;
      masker.countdown = 0;
      masker.phase = 1;
      continue;
    }
    const cycle = Math.max(0.001, masker.on + masker.off);
    const t = hearing.clock % cycle;
    masker.active = t < masker.on;
    masker.countdown = masker.active ? masker.on - t : cycle - t;
    masker.phase = masker.active ? 1 - t / masker.on : 1 - (t - masker.on) / Math.max(0.001, masker.off);
  }
}

function maskScale(hearing, x, y) {
  let scale = 1;
  for (const masker of hearing.maskers) {
    if (!masker.active) continue;
    if (Math.hypot(masker.x - x, masker.y - y) <= masker.radius) scale = CONFIG.noise.maskerFactor;
  }
  return scale;
}

function pushRing(hearing, ring) {
  ring.id = hearing.seq;
  hearing.seq += 1;
  ring.age = 0;
  ring.life = LIFE;
  ring.heard = new Set();
  hearing.rings.push(ring);
  if (hearing.rings.length > 56) hearing.rings.shift();
}

/** Shared emit. kind is step, guard, coin, shutter or flash. Guard steps are visual only. */
export function emitNoise(session, x, y, radius, kind, extra = {}) {
  const hearing = session.hearing;
  if (!hearing || radius <= 0.05) return null;
  const ring = {
    x, y, radius, kind,
    loud: extra.loud ?? 1.3,
    color: extra.color || '#f4f7fb',
    nearestOnly: !!extra.nearestOnly,
  };
  pushRing(hearing, ring);
  return ring;
}

function disturb(guard, x, y, kind) {
  if (!guard || guard.reports === false || guard.state === 'ALERT') return;
  const prev = guard.stimulus;
  const shifted = !prev || Math.hypot(prev.x - x, prev.y - y) > 2.2;
  if (shifted) {
    guard.stimulus = { x, y };
    guard.lastX = x;
    guard.lastY = y;
    guard.nav = null;
  }
  if ((guard.suspicion || 0) < 0.42) guard.suspicion = 0.42;
  guard.grace = CONFIG.suspicion.graceSeconds;
  const idle = guard.state === 'PATROL' || guard.state === 'RETURN' || guard.state === 'DISTRACTED';
  if (idle) {
    guard.state = 'SUSPICIOUS';
    guard.stateTime = 0;
    guard.icon = '?';
    guard.iconAnim = 0.18;
  }
  if (kind === 'coin') {
    const index = Math.floor(hash(guard.x * 4 + guard.y + (guard.barkN || 0)) * COIN_BARK.length);
    guard.bark = COIN_BARK[index];
    guard.barkLife = 2.1;
    guard.barkN = (guard.barkN || 0) + 1;
  }
  if (guard.type === 'seated') guard.forceLook = Math.max(guard.forceLook || 0, 2.5);
}

function applyRing(session, ring) {
  if (ring.kind === 'guard' || ring.resolved) return;
  const shown = ring.radius * Math.min(1, ring.age / LIFE);
  const guards = guardsOf(session);
  if (ring.nearestOnly) {
    let best = null;
    let bestD = ring.radius;
    for (const guard of guards) {
      if (guard.reports === false || guard.state === 'ALERT') continue;
      const dist = Math.hypot(guard.x - ring.x, guard.y - ring.y);
      if (dist <= bestD) {
        bestD = dist;
        best = guard;
      }
    }
    if (best) disturb(best, ring.x, ring.y, ring.kind);
    ring.resolved = true;
    return;
  }
  for (const guard of guards) {
    if (ring.heard.has(guard.id)) continue;
    if (Math.hypot(guard.x - ring.x, guard.y - ring.y) > shown) continue;
    ring.heard.add(guard.id);
    disturb(guard, ring.x, ring.y, ring.kind);
  }
}

function wetNeighbor(world, col, row) {
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (cellAt(world.tiles, col + dx, row + dy)?.kind === 'water') return true;
  }
  return false;
}

function stampDecal(hearing, world, x, y) {
  const col = Math.floor(x);
  const row = Math.floor(y);
  const cell = cellAt(world.tiles, col, row);
  const floor = cell?.floor;
  const wet = wetNeighbor(world, col, row);
  if (floor !== 'c' && floor !== '=' && floor !== 't' && !wet) return;
  hearing.decals.push({ x, y, life: 2, wet: wet || floor === 't', max: 2 });
  if (hearing.decals.length > 40) hearing.decals.shift();
}

function stepInterval(actor) {
  if (actor.role !== 'player') return actor.state === 'ALERT' ? STEP.chase : STEP.guard;
  if (actor.stance === 'sneak') return STEP.sneak;
  if (actor.stance === 'sprint') return STEP.sprint;
  if (actor.stance === 'aim') return STEP.aim;
  return STEP.walk;
}

function stepRadius(actor, world, hearing) {
  const cell = cellAt(world.tiles, Math.floor(actor.x), Math.floor(actor.y));
  let radius = footstepRadius(cell?.floor || world.defaultFloor, world.defaultFloor);
  if (actor.role !== 'player') return radius * CONFIG.noise.guardStepScale;
  if (actor.stance === 'sneak') radius *= CONFIG.player.sneakNoise;
  else if (actor.stance === 'sprint') radius *= CONFIG.player.sprintNoise;
  return radius * maskScale(hearing, actor.x, actor.y);
}

function emitStep(session, world, actor, key) {
  const hearing = session.hearing;
  const side = hearing.sides[key] ? 1 : -1;
  hearing.sides[key] = !hearing.sides[key];
  const nx = Math.cos((actor.facing || 0) + Math.PI / 2);
  const ny = Math.sin((actor.facing || 0) + Math.PI / 2);
  const off = side * (4 / CONFIG.tileSize);
  const x = actor.x + nx * off;
  const y = actor.y + ny * off;
  const player = actor.role === 'player';
  const radius = stepRadius(actor, world, hearing);
  emitNoise(session, x, y, radius, player ? 'step' : 'guard', {
    loud: player ? (actor.stance === 'sprint' ? 2.3 : actor.stance === 'sneak' ? 1 : 1.45) : 1.15,
    color: player ? '#ffffff' : '#ff8d8d',
  });
  if (player) stampDecal(hearing, world, x, y);
}

function tickSteps(session, world, actor, key, dt) {
  const hearing = session.hearing;
  if (!actor?.moving || actor.hidden) {
    hearing.clocks[key] = 0;
    return;
  }
  hearing.clocks[key] = (hearing.clocks[key] || 0) + dt;
  const interval = stepInterval(actor);
  if (hearing.clocks[key] < interval) return;
  hearing.clocks[key] -= interval;
  emitStep(session, world, actor, key);
}

/** Coin clink. Only the nearest guard inside the ring walks over to look. */
export function emitCoinClink(session, x, y) {
  return emitNoise(session, x, y, CONFIG.noise.coin, 'coin', {
    loud: 1.9, color: '#ffd56a', nearestOnly: true,
  });
}

/** Quiet mechanical click. Radius is short on purpose. */
export function emitShutter(session, x, y) {
  return emitNoise(session, x, y, CONFIG.camera.shutterNoise, 'shutter', {
    loud: 1.15, color: '#f4f7fb',
  });
}

/**
 * Flash is a loud ring plus a light burst.
 * Guards who can see the burst gain suspicion and turn toward it.
 * The lighting-pass lamp is filled in with the camera; this is the hook.
 */
export function emitFlashBurst(session, world, x, y) {
  emitNoise(session, x, y, CONFIG.camera.flashNoise, 'flash', { loud: 2.6, color: '#fffaf2' });
  session.flash = 0.25;
  const col = Math.floor(x);
  const row = Math.floor(y);
  for (const guard of guardsOf(session)) {
    if (guard.reports === false) continue;
    const dist = Math.hypot(guard.x - x, guard.y - y);
    if (dist > CONFIG.camera.flashSightTiles) continue;
    if (!sightIsClear(world.tiles, Math.floor(guard.x), Math.floor(guard.y), col, row)) continue;
    guard.suspicion = Math.min(1, (guard.suspicion || 0) + CONFIG.camera.flashSuspicion);
    guard.stimulus = { x, y };
    guard.grace = CONFIG.suspicion.graceSeconds;
    if (guard.state === 'PATROL' || guard.state === 'RETURN' || guard.state === 'DISTRACTED') {
      guard.state = 'SUSPICIOUS';
      guard.stateTime = 0;
      guard.icon = '?';
      guard.iconAnim = 0.18;
    }
  }
}

function rubyMasked(hearing, ruby) {
  if (!ruby || ruby.hidden) return false;
  return hearing.maskers.some((masker) => masker.active
    && Math.hypot(masker.x - ruby.x, masker.y - ruby.y) <= masker.radius);
}

/** Steps, masker clocks, expanding rings. Call after movement for this frame. */
export function updateHearing(session, world, dt) {
  const hearing = session.hearing;
  if (!hearing) return;
  tickMaskers(hearing, dt);
  tickSteps(session, world, session.ruby, 'ruby', dt);
  for (const guard of guardsOf(session)) tickSteps(session, world, guard, guard.id, dt);
  for (const ring of hearing.rings) {
    ring.age += dt;
    applyRing(session, ring);
  }
  hearing.rings = hearing.rings.filter((ring) => ring.age < ring.life);
  for (const decal of hearing.decals) decal.life -= dt;
  hearing.decals = hearing.decals.filter((decal) => decal.life > 0);
  const want = rubyMasked(hearing, session.ruby) ? 1 : 0;
  hearing.masked += (want - hearing.masked) * Math.min(1, dt * 8);
  session.masked = hearing.masked;
}

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

function px(x) { return x * S; }
function py(y) { return TOP + y * S; }

/** Expanding rings and fading foot decals, drawn on the floor under people. */
export function drawHearingFloor(ctx, session) {
  const hearing = session?.hearing;
  if (!hearing) return;
  ctx.save();
  for (const decal of hearing.decals) {
    const alpha = Math.max(0, decal.life / decal.max) * 0.45;
    ctx.fillStyle = decal.wet ? `rgba(190, 230, 240, ${alpha})` : `rgba(40, 32, 28, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(px(decal.x), py(decal.y), decal.wet ? 5 : 3.2, decal.wet ? 2.2 : 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const ring of hearing.rings) {
    const grow = Math.min(1, ring.age / LIFE);
    const fade = 1 - ring.age / ring.life;
    const radius = Math.max(1, ring.radius * grow * S);
    ctx.beginPath();
    ctx.arc(px(ring.x), py(ring.y), radius, 0, Math.PI * 2);
    ctx.globalAlpha = Math.max(0, fade);
    ctx.strokeStyle = 'rgba(8, 6, 10, 0.8)';
    ctx.lineWidth = ring.loud > 2 ? 4.2 : 3.2;
    ctx.stroke();
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.loud > 2 ? 2.1 : 1.45;
    ctx.stroke();
    if (ring.loud > 1.6) {
      ctx.beginPath();
      ctx.arc(px(ring.x), py(ring.y), radius * 0.72, 0, Math.PI * 2);
      ctx.globalAlpha = fade * 0.45;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function roundDisc(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

/** Note icon, countdown ring, soft mask radius, and the MASKED chip over Ruby. */
export function drawHearingChrome(ctx, session) {
  const hearing = session?.hearing;
  if (!hearing) return;
  ctx.save();
  for (const masker of hearing.maskers) {
    const x = px(masker.x);
    const y = py(masker.y);
    if (masker.active) {
      ctx.beginPath();
      ctx.arc(x, y, masker.radius * S, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 214, 120, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const iconY = y - 22;
    roundDisc(ctx, x, iconY, 13);
    ctx.fillStyle = 'rgba(12, 8, 14, 0.92)';
    ctx.fill();
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = masker.active ? '#ffd56a' : 'rgba(190, 190, 200, 0.55)';
    ctx.beginPath();
    const sweep = masker.constant ? 1 : Math.max(0.05, masker.phase);
    ctx.arc(x, iconY, 13, -Math.PI / 2, -Math.PI / 2 + sweep * Math.PI * 2);
    ctx.stroke();
    ctx.font = '700 15px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = masker.active ? '#ffe7a8' : '#c8c4be';
    ctx.fillText('♪', x, iconY + 0.5);
    const label = masker.constant ? 'ON' : `${Math.ceil(masker.countdown)}s`;
    ctx.font = '700 11px Segoe UI, sans-serif';
    const plate = ctx.measureText(label).width + 10;
    ctx.fillStyle = 'rgba(10, 8, 12, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x - plate / 2, iconY + 16, plate, 14, 6);
    ctx.fill();
    ctx.fillStyle = masker.active ? '#ffe7a8' : '#d5d0c8';
    ctx.fillText(label, x, iconY + 23);
  }
  const ruby = session.ruby;
  if (ruby && hearing.masked > 0.04 && ruby.px != null) {
    const alpha = Math.min(1, hearing.masked);
    ctx.globalAlpha = alpha;
    ctx.font = '800 12px Segoe UI, sans-serif';
    const text = 'MASKED ♪';
    const width = ctx.measureText(text).width + 16;
    const x = ruby.px - width / 2;
    let y = ruby.py - 46;
    if (y < TOP + 8) y = ruby.py + 18;
    ctx.fillStyle = 'rgba(16, 10, 8, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y, width, 20, 9);
    ctx.fill();
    ctx.strokeStyle = '#ffd56a';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#ffe7a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, ruby.px, y + 10);
  }
  ctx.restore();
}
