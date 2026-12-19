/** Fuse / lamp blackout and the portable Velvet Blackout Veil.
 * Darkness pockets are published for getLightLevelAt. Key B always works.
 * Key E cuts a fixture only when the player is on the switch and nothing else claimed E. */

import { CONFIG } from '../config.js';
import { difficultyNow } from '../core/difficulty.js';
import { worldToScreen } from '../render/follow-camera.js';
import { playfield } from '../render/playfield.js';
import { coverSloganRect, searchBannerRect } from '../ui/ui-theme.js';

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
    const m = ctx.getTransform();
    const k = Math.hypot(m.a, m.b) || 1;
    ctx.lineWidth = 2 / k;
    ctx.setLineDash([8 / k, 8 / k]);
    ctx.strokeStyle = '#5b6478';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineDashOffset = 8 / k;
    ctx.strokeStyle = '#f7ecd2';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  }
  ctx.restore();
}

function paperPill(ctx, text, cx, cy, size = 14.5) {
  ctx.font = `700 ${size}px "Segoe UI", sans-serif`;
  const tw = ctx.measureText(text).width;
  const pw = tw + 16;
  const ph = size + 10;
  const px = cx - pw / 2;
  const py = cy - ph / 2;
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 7);
  ctx.fill();
  ctx.strokeStyle = '#1a120c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1a120c';
  ctx.fillText(text, cx, cy + 0.5);
  return { x: px, y: py, w: pw, h: ph };
}

function screenActorBox(cam, actor) {
  if (!cam || !actor || actor.px == null) return null;
  const feet = worldToScreen(cam, actor.px, actor.py);
  const crown = worldToScreen(cam, actor.px, actor.py - 50);
  const side = worldToScreen(cam, actor.px + 16, actor.py);
  const half = Math.max(22, Math.abs(side.x - feet.x) + 4);
  const top = Math.min(feet.y, crown.y) - 4;
  const bottom = Math.max(feet.y, crown.y) + 8;
  const pad = 8;
  return { x: feet.x - half - pad, y: top - pad, w: half * 2 + pad * 2, h: bottom - top + pad * 2 };
}

/** Band above Ruby where the YOU chip lands. Not a painted rect. */
function rubyChipReserve(cam, ruby) {
  if (!cam || !ruby || ruby.px == null) return null;
  const feet = worldToScreen(cam, ruby.px, ruby.py);
  const side = worldToScreen(cam, ruby.px + 32, ruby.py);
  const k = Math.max(0.6, Math.abs(side.x - feet.x) / 32);
  const haloTop = feet.y + 2 * k - (28 * 1.404 * 1.25 * k + 3);
  const bottom = haloTop - 6;
  const h = 40;
  const w = 250;
  return { x: feet.x - w / 2, y: bottom - h, w, h };
}

function hitsCircle(rect, cx, cy, radius, gap) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  return Math.hypot(cx - nx, cy - ny) < radius + gap;
}

function leaderCrosses(rect, circle, blockers) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const dx = circle.x - cx;
  const dy = circle.y - cy;
  const len = Math.hypot(dx, dy) || 1;
  const sx = dx !== 0 ? (rect.w / 2) / Math.abs(dx) : Infinity;
  const sy = dy !== 0 ? (rect.h / 2) / Math.abs(dy) : Infinity;
  const edge = Math.min(sx, sy);
  const x1 = cx + dx * edge;
  const y1 = cy + dy * edge;
  const x2 = circle.x - (dx / len) * circle.r;
  const y2 = circle.y - (dy / len) * circle.r;
  for (const block of blockers) {
    for (let i = 0; i <= 8; i += 1) {
      const t = i / 8;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      if (x >= block.x && x <= block.x + block.w && y >= block.y && y <= block.y + block.h) return true;
    }
  }
  return false;
}

function placeBox(w, h, preferX, preferY, blockers, bounds, circle) {
  const spots = [[0, 0]];
  for (let ring = 1; ring <= 6; ring += 1) {
    for (let step = 0; step < 8; step += 1) {
      const angle = (step / 8) * Math.PI * 2;
      spots.push([Math.cos(angle) * ring * 42, Math.sin(angle) * ring * 32]);
    }
  }
  const fit = (cx, cy) => {
    let x = Math.round(cx - w / 2);
    let y = Math.round(cy - h / 2);
    x = Math.max(bounds.x, Math.min(x, bounds.x + bounds.w - w));
    y = Math.max(bounds.y, Math.min(y, bounds.y + bounds.h - h));
    return { x, y, w, h };
  };
  let best = null;
  let bestGap = -Infinity;
  for (const [dx, dy] of spots) {
    const rect = fit(preferX + dx, preferY + dy);
    let room = 999;
    for (const block of blockers) {
      const dxGap = Math.max(block.x - (rect.x + rect.w), rect.x - (block.x + block.w));
      const dyGap = Math.max(block.y - (rect.y + rect.h), rect.y - (block.y + block.h));
      const gap = dxGap >= 0 && dyGap >= 0 ? Math.hypot(dxGap, dyGap) : (dxGap >= 0 ? dxGap : dyGap >= 0 ? dyGap : Math.max(dxGap, dyGap));
      room = Math.min(room, gap);
    }
    const circleHit = !!(circle && hitsCircle(rect, circle.x, circle.y, circle.r, 14));
    const leaderHit = !!(circle && leaderCrosses(rect, circle, blockers));
    if (room >= 6 && !circleHit && !leaderHit) return rect;
    const score = (circleHit ? -1000 : 0) + (leaderHit ? -400 : 0) + room;
    if (score > bestGap) {
      bestGap = score;
      best = rect;
    }
  }
  return best || fit(preferX, preferY);
}

function rectEdgePoint(rect, tx, ty) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const sx = dx !== 0 ? (rect.w / 2) / Math.abs(dx) : Infinity;
  const sy = dy !== 0 ? (rect.h / 2) / Math.abs(dy) : Infinity;
  const scale = Math.min(sx, sy);
  return { x: cx + dx * scale, y: cy + dy * scale };
}

function drawLeader(ctx, rect, cx, cy, radius) {
  const start = rectEdgePoint(rect, cx, cy);
  const dx = cx - (rect.x + rect.w / 2);
  const dy = cy - (rect.y + rect.h / 2);
  const len = Math.hypot(dx, dy) || 1;
  const endX = cx - (dx / len) * Math.max(0, radius - 2);
  const endY = cy - (dy / len) * Math.max(0, radius - 2);
  if (Math.hypot(endX - start.x, endY - start.y) < 8) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = '#f7ecd2';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#1b1220';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function measurePill(ctx, lines, size) {
  ctx.font = `700 ${size}px "Segoe UI", sans-serif`;
  const tw = Math.max(...lines.map((line) => ctx.measureText(line).width));
  const lineH = size + 4;
  return {
    lines,
    size,
    lineH,
    pw: Math.ceil(tw + 18),
    ph: Math.ceil(lines.length * lineH + 8),
  };
}

function pillClear(rect, blockers, circle) {
  if (circle && hitsCircle(rect, circle.x, circle.y, circle.r, 8)) return false;
  for (const block of blockers) {
    const dxGap = Math.max(block.x - (rect.x + rect.w), rect.x - (block.x + block.w));
    const dyGap = Math.max(block.y - (rect.y + rect.h), rect.y - (block.y + block.h));
    const apart = dxGap >= 0 && dyGap >= 0;
    const gap = apart ? Math.hypot(dxGap, dyGap) : (dxGap >= 0 ? dxGap : dyGap >= 0 ? dyGap : Math.max(dxGap, dyGap));
    if (gap < 6) return false;
  }
  return true;
}

/** Shot 2: keep the breaker pill in the left gutter, beside the tension banner. */
function placeSearchBreaker(ctx, banner, circle, blockers, bounds) {
  const spec = measurePill(ctx, ['BREAKER CUT →', 'darkness you made'], 15);
  const gutterRight = banner.x - 8;
  if (spec.pw > gutterRight - bounds.x) return null;
  const x = gutterRight - spec.pw;
  const yTop = Math.max(bounds.y, banner.y + 4);
  const yBot = banner.y + banner.h - spec.ph - 4;
  let fallback = null;
  for (let y = yTop; y <= yBot; y += 3) {
    const rect = { x, y: Math.round(y), w: spec.pw, h: spec.ph };
    if (!pillClear(rect, blockers, circle)) continue;
    if (!leaderCrosses(rect, circle, blockers)) return { rect, spec };
    if (!fallback) fallback = { rect, spec, skipLeader: true };
  }
  return fallback;
}

function paperPillLines(ctx, spec, rect) {
  ctx.font = `700 ${spec.size}px "Segoe UI", sans-serif`;
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
  ctx.fill();
  ctx.strokeStyle = '#1a120c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1a120c';
  const top = rect.y + (rect.h - spec.lines.length * spec.lineH) / 2 + spec.lineH / 2;
  spec.lines.forEach((line, index) => {
    ctx.fillText(line, rect.x + rect.w / 2, top + index * spec.lineH + 0.5);
  });
}

/** Screen-space callouts. Caller draws these outside the camera transform. */
export function drawBlackoutLabels(ctx, session) {
  const pockets = session?.blackoutPockets || [];
  if (session) session.breakerCallouts = [];
  if (!pockets.length || !ctx) return;
  const cam = session.camera;
  const tile = CONFIG.tileSize;
  const top = CONFIG.hudTop;
  const ruby = session.ruby;
  const view = playfield().view;
  // 16px keeps the pill stroke and its soft corner inside the frame (>= 8px).
  const bounds = { x: view.x + 16, y: view.y + 8, w: view.w - 24, h: view.h - 16 };
  const blockers = [];
  const slogan = coverSloganRect();
  if (slogan) blockers.push(slogan);
  const searchBanner = searchBannerRect();
  if (searchBanner) blockers.push(searchBanner);
  const addActor = (actor) => {
    const box = screenActorBox(cam, actor);
    if (box) blockers.push(box);
  };
  addActor(ruby);
  for (const actor of session.cast || []) addActor(actor);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const pocket of pockets) {
    const worldX = pocket.x * tile;
    const worldY = top + pocket.y * tile;
    const radius = (pocket.radius || BLACKOUT_RADIUS) * tile;
    const center = worldToScreen(cam, worldX, worldY);
    const edge = worldToScreen(cam, worldX, worldY - radius);
    const screenR = Math.hypot(center.x - edge.x, center.y - edge.y);
    const text = 'BREAKER CUT → darkness you made';
    ctx.font = '700 15px "Segoe UI", sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = Math.ceil(tw + 18);
    const ph = 28;
    let preferX = center.x - screenR - 28 - pw / 2;
    let preferY = center.y;
    const circle = { x: center.x, y: center.y, r: screenR };
    const unclamped = { x: preferX - pw / 2, y: preferY - ph / 2, w: pw, h: ph };
    // A wide pill cannot sit left of a pocket that is already near the screen edge.
    // Park it above the rim instead, so the leader stays off the player chip.
    if (unclamped.x < bounds.x || hitsCircle(unclamped, center.x, center.y, screenR, 14)) {
      preferX = center.x;
      preferY = center.y - screenR - ph / 2 - 18;
    }
    const crown = rubyChipReserve(cam, ruby);
    if (crown) blockers.push(crown);
    const beside = searchBanner ? placeSearchBreaker(ctx, searchBanner, circle, blockers, bounds) : null;
    const pill = beside ? beside.rect : placeBox(pw, ph, preferX, preferY, blockers, bounds, circle);
    if (!beside?.skipLeader) drawLeader(ctx, pill, center.x, center.y, screenR);
    if (beside) paperPillLines(ctx, beside.spec, pill);
    else paperPill(ctx, text, pill.x + pill.w / 2, pill.y + pill.h / 2, 15);
    blockers.push(pill);
    session.breakerCallouts.push(pill);
    if (pocket.relightLeft > 0) {
      const relight = `Relit in ${Number(pocket.relightLeft).toFixed(1)}s`;
      ctx.font = '700 14px "Segoe UI", sans-serif';
      const rw = Math.ceil(ctx.measureText(relight).width + 16);
      const rh = 24;
      // Upper-left of the pocket, outside the dashes, clear of the YOU chip.
      const preferX = center.x - screenR - rw * 0.5 - 24;
      const preferY = Math.max(bounds.y + rh * 0.5 + 4, center.y - screenR + 8);
      const rel = placeBox(rw, rh, preferX, preferY, blockers, bounds, circle);
      paperPill(ctx, relight, rel.x + rel.w / 2, rel.y + rel.h / 2, 14);
      blockers.push(rel);
      session.breakerCallouts.push(rel);
    }
    if (ruby && !ruby.hidden && Math.hypot(ruby.x - pocket.x, ruby.y - pocket.y) <= pocket.radius + 0.2) {
      const hide = 'HIDE [E]';
      ctx.font = '700 14px "Segoe UI", sans-serif';
      const hw = Math.ceil(ctx.measureText(hide).width + 16);
      const hh = 24;
      const box = placeBox(hw, hh, center.x, center.y - screenR + 18, blockers, bounds);
      paperPill(ctx, hide, box.x + box.w / 2, box.y + box.h / 2, 14);
      blockers.push(box);
      session.breakerCallouts.push(box);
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
  ctx.font = '700 14px "Segoe UI", sans-serif';
  const text = TEACH_LINE;
  const width = Math.min(560, ctx.measureText(text).width + 28);
  const view = playfield().view;
  const x = view.x + 12;
  const y = view.y + view.h - 36;
  ctx.globalAlpha = Math.min(1, kit.teach);
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#1a120c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1a120c';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 12, y + 13);
  ctx.restore();
}
