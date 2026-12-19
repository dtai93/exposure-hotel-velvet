/** Fuse / lamp blackout and the portable Velvet Blackout Veil.
 * Darkness pockets are published for getLightLevelAt. Key B always works.
 * Key E cuts a fixture only when the player is on the switch and nothing else claimed E. */

import { CONFIG } from '../config.js';
import { difficultyNow } from '../core/difficulty.js';

export const BLACKOUT_HOLD = 12.5;
export const BLACKOUT_RADIUS = 3.2;
export const FIXTURE_REACH = 2.5;
export const SWITCH_REACH = 1.05;
export const TEACH_LINE = 'Wait for the shadow, or cut the light yourself.';

const SKIP_TYPES = new Set(['exit', 'moon', 'city']);

let published = [];

export function publishBlackouts(pockets) {
  published = (pockets || []).filter((pocket) => pocket && pocket.life > 0);
}

export function publishedBlackouts() {
  return published;
}

/** 1 at the pocket centre, 0 outside. Map pixels, same space as getLightLevelAt. */
export function blackoutDarknessAt(pixelX, pixelY) {
  if (!published.length) return 0;
  const tile = CONFIG.tileSize;
  const x = pixelX / tile;
  const y = pixelY / tile;
  let dark = 0;
  for (const pocket of published) {
    const radius = pocket.radius || BLACKOUT_RADIUS;
    const dist = Math.hypot(x - pocket.x, y - pocket.y);
    if (dist >= radius) continue;
    const edge = dist / radius;
    const strength = edge < 0.82 ? 1 : Math.max(0, 1 - (edge - 0.82) / 0.18);
    if (strength > dark) dark = strength;
  }
  return dark;
}

export function pocketLabel(pocket) {
  const left = Math.max(0, pocket?.life ?? BLACKOUT_HOLD);
  return `darkness you made · holds ${left.toFixed(1)} s`;
}

export function createBlackoutKit() {
  const extra = difficultyNow().blackoutCharges || 0;
  return {
    pockets: [],
    charges: 2 + extra,
    maxCharges: 2 + extra,
    recharge: 0,
    teach: 7.5,
    hint: '',
    used: 0,
  };
}

function fixturesOf(world) {
  const list = [];
  (world?.lights || []).forEach((light, index) => {
    const type = light?.type || 'lamp';
    if (SKIP_TYPES.has(type)) return;
    list.push({
      kind: 'lamp',
      index,
      x: (light.col ?? 0) + 0.5,
      y: (light.row ?? 0) + 0.5,
      type,
    });
  });
  const tiles = world?.tiles;
  if (!tiles) return list;
  for (const row of tiles) {
    for (const cell of row) {
      if (!cell) continue;
      if (cell.char === 'F' || cell.kind === 'fuse') {
        list.push({
          kind: 'fuse',
          index: -1,
          x: cell.col + 0.5,
          y: cell.row + 0.5,
          type: 'fuse',
        });
      }
    }
  }
  return list;
}

export function nearestFixture(world, x, y, reach = FIXTURE_REACH) {
  let best = null;
  let bestD = reach;
  for (const fixture of fixturesOf(world)) {
    const dist = Math.hypot(fixture.x - x, fixture.y - y);
    if (dist <= bestD) {
      best = fixture;
      bestD = dist;
    }
  }
  return best ? { ...best, dist: bestD } : null;
}

export function rubyInDarkness(session, ruby = session?.ruby) {
  if (!ruby) return false;
  const pockets = session?.blackoutPockets || session?.blackout?.pockets || published;
  return pockets.some((pocket) => pocket.life > 0
    && Math.hypot(ruby.x - pocket.x, ruby.y - pocket.y) <= (pocket.radius || BLACKOUT_RADIUS) + 0.05);
}

function syncCutLights(world, pockets) {
  const live = new Set();
  for (const pocket of pockets) {
    if (pocket.lightIndex >= 0) live.add(pocket.lightIndex);
  }
  (world?.lights || []).forEach((light, index) => {
    light.suppressed = live.has(index);
  });
}

/** Cut the nearest lamp/fuse inside 2.5 tiles, or drop a veil on Ruby. Always succeeds. */
export function triggerBlackout(session, world, origin = null) {
  const ruby = session?.ruby;
  if (!session || !ruby) return null;
  const kit = session.blackout || (session.blackout = createBlackoutKit());
  const x = origin?.x ?? ruby.x;
  const y = origin?.y ?? ruby.y;
  const fixture = nearestFixture(world, x, y, FIXTURE_REACH);
  const pocket = {
    id: `${fixture ? fixture.kind : 'veil'}-${Math.round((session.time || 0) * 1000)}-${kit.used}`,
    kind: fixture ? fixture.kind : 'veil',
    x: fixture ? fixture.x : ruby.x,
    y: fixture ? fixture.y : ruby.y,
    radius: BLACKOUT_RADIUS,
    life: BLACKOUT_HOLD,
    hold: BLACKOUT_HOLD,
    lightIndex: fixture && fixture.index >= 0 ? fixture.index : -1,
    label: '',
  };
  pocket.label = pocketLabel(pocket);
  kit.pockets.push(pocket);
  if (kit.charges > 0) kit.charges -= 1;
  else kit.recharge = Math.max(kit.recharge, 8);
  kit.used += 1;
  session.blackoutPockets = kit.pockets;
  session.stats = session.stats || {};
  session.stats.blackoutsUsed = (session.stats.blackoutsUsed || 0) + 1;
  session.stats.gadgetsUsed = (session.stats.gadgetsUsed || 0) + 1;
  syncCutLights(world, kit.pockets);
  publishBlackouts(kit.pockets);
  return pocket;
}

function otherInteract(session) {
  return !!(session.hiding?.hint || session.disguise?.hint || session.doors?.hint || session.gadgets?.hint);
}

export function updateBlackouts(session, input, world, dt) {
  if (!session) return;
  if (!session.blackout) session.blackout = createBlackoutKit();
  const kit = session.blackout;
  const ruby = session.ruby;
  const step = dt || 0;
  kit.teach = Math.max(0, (kit.teach ?? 0) - step);
  if (kit.charges < kit.maxCharges) {
    kit.recharge -= step;
    if (kit.recharge <= 0) {
      kit.charges += 1;
      kit.recharge = kit.charges < kit.maxCharges ? 18 : 0;
    }
  }
  for (const pocket of kit.pockets) {
    pocket.life = Math.max(0, pocket.life - step);
    pocket.label = pocketLabel(pocket);
  }
  kit.pockets = kit.pockets.filter((pocket) => pocket.life > 0.001);
  session.blackoutPockets = kit.pockets;
  syncCutLights(world, kit.pockets);
  publishBlackouts(kit.pockets);

  const inside = !!(ruby && rubyInDarkness(session, ruby));
  if (ruby) {
    ruby.inDarkness = inside;
    if (inside && !ruby.hidden) ruby.inShadow = true;
    if (ruby.blackoutCrouch && !inside) {
      ruby.blackoutCrouch = false;
      if (!ruby.hideSpot) ruby.hidden = false;
    }
  }

  kit.hint = '';
  if (!ruby || session.busted || ruby.aiming) return;
  const pressedB = !!input?.pressed?.('KeyB');
  const pressedE = !!input?.pressed?.('KeyE');
  const freeE = pressedE && !session.interact?.used && !otherInteract(session);
  const onSwitch = nearestFixture(world, ruby.x, ruby.y, SWITCH_REACH);

  if (pressedB) {
    triggerBlackout(session, world);
  } else if (freeE && inside && !ruby.hidden) {
    ruby.hidden = true;
    ruby.blackoutCrouch = true;
    ruby.inDarkness = true;
    session.interact.used = true;
  } else if (freeE && onSwitch && !ruby.hidden) {
    triggerBlackout(session, world, { x: ruby.x, y: ruby.y });
    session.interact.used = true;
  }

  if (ruby.blackoutCrouch && ruby.hidden) kit.hint = 'E  leave';
  else if (inside && !ruby.hidden) kit.hint = 'HIDE [E]';
  else if (onSwitch && !ruby.hidden) kit.hint = 'B  blackout';
}

export function drawBlackoutFloor(ctx, session) {
  const pockets = session?.blackoutPockets || [];
  if (!pockets.length || !ctx) return;
  const tile = CONFIG.tileSize;
  const top = CONFIG.hudTop;
  ctx.save();
  for (const pocket of pockets) {
    const x = pocket.x * tile;
    const y = top + pocket.y * tile;
    const radius = (pocket.radius || BLACKOUT_RADIUS) * tile;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const wash = ctx.createRadialGradient(x, y, radius * 0.08, x, y, radius);
    wash.addColorStop(0, 'rgba(58, 118, 186, 0.38)');
    wash.addColorStop(0.72, 'rgba(64, 124, 190, 0.36)');
    wash.addColorStop(0.9, 'rgba(110, 156, 204, 0.12)');
    wash.addColorStop(1, 'rgba(110, 156, 204, 0)');
    ctx.fillStyle = wash;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function drawBlackoutLabels(ctx, session) {
  const pockets = session?.blackoutPockets || [];
  if (!pockets.length || !ctx) return;
  const tile = CONFIG.tileSize;
  const top = CONFIG.hudTop;
  const ruby = session.ruby;
  ctx.save();
  ctx.font = '700 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const pocket of pockets) {
    const x = pocket.x * tile;
    const y = top + pocket.y * tile;
    const radius = (pocket.radius || BLACKOUT_RADIUS) * tile;
    const text = pocket.label || pocketLabel(pocket);
    const holdW = ctx.measureText(text).width;
    const below = !!pocket.labelBelow;
    const anchorX = below ? x : Math.max(holdW / 2 + 8, x - holdW / 2 - 36);
    const holdY = below ? y + radius + 20 : y - radius - 28;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,0.88)';
    ctx.strokeText(text, anchorX, holdY);
    ctx.fillStyle = '#F4EDE0';
    ctx.fillText(text, anchorX, holdY);
    if (pocket.relightLeft > 0) {
      const pill = `Relit in ${Number(pocket.relightLeft).toFixed(1)}s`;
      const tw = ctx.measureText(pill).width;
      const pw = tw + 16;
      const ph = 18;
      const px = anchorX - pw / 2;
      const py = holdY + 8;
      ctx.fillStyle = 'rgba(12, 10, 20, 0.92)';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 9);
      ctx.fill();
      ctx.strokeStyle = '#c9a35a';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f4c97a';
      ctx.fillText(pill, anchorX, py + ph / 2);
    }
    if (ruby && !ruby.hidden && Math.hypot(ruby.x - pocket.x, ruby.y - pocket.y) <= pocket.radius + 0.2) {
      ctx.strokeText('HIDE [E]', x, y - radius + 8);
      ctx.fillStyle = '#FFD36A';
      ctx.fillText('HIDE [E]', x, y - radius + 8);
    }
  }
  ctx.restore();
}

/** Dashed amber/violet path from the guard who left patrol to the killed lamp. */
export function drawRelightPaths(ctx, session) {
  const pockets = (session?.blackoutPockets || []).filter((pocket) => pocket.life > 0 && pocket.relightLeft > 0);
  if (!pockets.length || !ctx) return;
  const tile = CONFIG.tileSize;
  const top = CONFIG.hudTop;
  const cast = session.cast || [];
  ctx.save();
  ctx.lineCap = 'round';
  for (const pocket of pockets) {
    const guard = cast.find((actor) => actor.id === pocket.responderId && actor.px != null);
    if (!guard) continue;
    const x2 = pocket.x * tile;
    const y2 = top + pocket.y * tile;
    const dash = -((session.time || 0) * 28);
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = dash;
    ctx.strokeStyle = '#f4c97a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(guard.px, guard.py);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.lineDashOffset = dash + 8;
    ctx.strokeStyle = 'rgba(168, 96, 230, 0.95)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

/** One-line lesson above the bottom bar. Hidden while the recovery banner is up. */
export function drawBlackoutTeach(ctx, session) {
  const kit = session?.blackout;
  if (!ctx || !kit || kit.teach <= 0.05 || session.recoveryBanner) return;
  ctx.save();
  ctx.font = '700 13px "Segoe UI", sans-serif';
  const text = TEACH_LINE;
  const width = Math.min(520, ctx.measureText(text).width + 28);
  const x = 16;
  const y = CONFIG.logicalHeight - CONFIG.hudBottom - 50;
  ctx.globalAlpha = Math.min(1, kit.teach);
  ctx.fillStyle = 'rgba(10, 8, 14, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 22, 6);
  ctx.fill();
  ctx.strokeStyle = '#C9A35A';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#F4EDE0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 12, y + 11);
  ctx.restore();
}
