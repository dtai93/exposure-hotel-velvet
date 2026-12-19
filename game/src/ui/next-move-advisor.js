/** NEXT MOVE advisor: WAIT / SNEAK / DASH / COIN / HIDE, scored from the forecast. */

import { CONFIG } from '../config.js';
import { forecastFor, forecastGuardTimeline, isPointInConeAt, sampleAt } from '../ai/patrol-forecast.js';
import { suspicionFill } from '../ai/guard-types.js';
import { getLightLevelAt } from '../render/lighting-compositor.js';
import { cellAt } from '../world/tile-grid.js';
import { findPath } from '../ai/patrol-routes.js';
import { evidenceComplete, subjectPoint } from '../story/targets-and-moments.js';
import { COLORS, UI_FONT, UI_MONO, drawTextOutlined } from './ui-theme.js';
import { BLACKOUT_HOLD } from '../systems/lamp-blackout.js';

const RISK_COLOR = { SAFE: COLORS.safe, RISKY: COLORS.suspicious, LOUD: '#FF7A3B' };
const SPOT_WORD = {
  u: 'the curtain', f: 'the plant', p: 'the plant', c: 'the cabana',
  l: 'the locker', t: 'the cart', s: 'the sofa', d: 'the desk',
};

function goalPoint(session, world) {
  if (!evidenceComplete(session)) {
    const missing = (session.story?.evidence || []).find((item) => item.required && !item.got);
    const moment = (session.story?.moments || []).find(
      (item) => item.evidence === missing?.id || item.id === missing?.id,
    ) || (session.story?.moments || []).find((item) => item.evidence !== 'AUDIO' && !item.optional);
    if (moment) return { point: subjectPoint(world, moment), label: 'the shot', moment };
  }
  if (world.exit) return { point: { x: world.exit.col + 0.5, y: world.exit.row + 0.5 }, label: 'the EXIT', moment: null };
  return null;
}

function spotName(spot) {
  return SPOT_WORD[spot?.char] || 'the shadows';
}

function destination(session, world, path, goal) {
  const ruby = session.ruby;
  const spots = session.hiding?.spots || [];
  let best = null;
  let bestScore = Infinity;
  for (const spot of spots) {
    const sx = spot.col + 0.5;
    const sy = spot.row + 0.5;
    const fromRuby = Math.hypot(sx - ruby.x, sy - ruby.y);
    if (fromRuby < 2.2 || fromRuby > 9) continue;
    let nearPath = Infinity;
    for (const point of path) nearPath = Math.min(nearPath, Math.hypot(point.x - sx, point.y - sy));
    if (nearPath > 2.2) continue;
    const score = fromRuby + nearPath * 2;
    if (score < bestScore) {
      bestScore = score;
      best = { x: sx, y: sy, label: spotName(spot), spot };
    }
  }
  if (best) return best;
  const along = path[Math.min(path.length - 1, 8)] || goal.point;
  return { x: along.x, y: along.y, label: goal.label, spot: null };
}

function pathLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return total;
}

function pointAlong(points, dist) {
  let left = dist;
  for (let i = 1; i < points.length; i += 1) {
    const seg = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    if (left <= seg) {
      const u = seg ? left / seg : 0;
      return {
        x: points[i - 1].x + (points[i].x - points[i - 1].x) * u,
        y: points[i - 1].y + (points[i].y - points[i - 1].y) * u,
      };
    }
    left -= seg;
  }
  return points[points.length - 1];
}

/** First time any forecast cone covers Ruby walking this path at this speed. */
function firstExposure(session, world, points, speed, startDelay = 0) {
  const total = pathLength(points);
  const travel = total / speed;
  const guards = (session.cast || []).filter((actor) => actor.mind === 'guard');
  for (let t = 0; t <= Math.min(travel, 6); t += 0.1) {
    const at = pointAlong(points, Math.min(total, speed * t));
    for (const guard of guards) {
      const timeline = forecastFor(session, guard);
      if (!timeline) continue;
      if (isPointInConeAt(timeline, world, at, startDelay + t)) {
        return { t: startDelay + t, guard };
      }
    }
  }
  return null;
}

/**
 * Predicted peak suspicion along a leg, integrating the same fill/decay
 * math guard-brain runs, over the forecast timelines. Returns the worst
 * guard, how many points their suspicion climbs, and seconds exposed.
 * Forecast caveat: non-PATROL guards hold position in the timeline and
 * dazzle cone shrink is not modelled, so this is a forecast, not a promise.
 */
export function exposureProfile(session, world, points, speed, startDelay = 0, stance = 'walk', timelines = null) {
  const total = pathLength(points);
  const travel = total / speed;
  const guards = (session.cast || []).filter((actor) => actor.mind === 'guard');
  let worst = { guard: null, peakSeenPct: 0, exposedSec: 0 };
  for (const guard of guards) {
    const timeline = timelines?.get(guard.id) || forecastFor(session, guard);
    if (!timeline) continue;
    const start = guard.suspicion || 0;
    let suspicion = start;
    let peak = start;
    let exposed = 0;
    let grace = guard.grace || 0;
    for (let t = 0; t <= Math.min(travel, 10); t += 0.1) {
      const at = pointAlong(points, Math.min(total, speed * t));
      const tAbs = startDelay + t;
      if (isPointInConeAt(timeline, world, at, tAbs)) {
        const sample = sampleAt(timeline, tAbs);
        const distance = Math.hypot(at.x - sample.x, at.y - sample.y);
        const inner = distance <= timeline.profile.range * 0.4;
        const cell = cellAt(world.tiles, Math.floor(at.x), Math.floor(at.y));
        let light = getLightLevelAt(at.x * CONFIG.tileSize, at.y * CONFIG.tileSize);
        if (cell?.kind === 'shadow') light = Math.min(light, CONFIG.light.deepShadowCap);
        const fakeRuby = {
          ...session.ruby, x: at.x, y: at.y, hidden: false, stance,
          inShadow: cell?.kind === 'shadow',
        };
        suspicion = Math.min(1, suspicion
          + suspicionFill(guard, fakeRuby, timeline.profile, distance, inner, light) * 0.1);
        exposed += 0.1;
        grace = CONFIG.suspicion.graceSeconds;
      } else if (grace > 0) {
        grace -= 0.1;
      } else {
        const floor = guard.raised ? 0.2 : 0;
        suspicion = Math.max(floor, suspicion - CONFIG.suspicion.decayPerSec * 0.1);
      }
      if (suspicion > peak) peak = suspicion;
    }
    const peakSeenPct = Math.max(0, Math.round((peak - start) * 100));
    if (peakSeenPct > worst.peakSeenPct || (peakSeenPct === worst.peakSeenPct && exposed > worst.exposedSec)) {
      worst = { guard, peakSeenPct, exposedSec: exposed, peak };
    }
  }
  return { ...worst, travelSec: travel };
}

/** Up to three scored options. Pure read of session + forecast cache. */
export function computeNextMoves(session, world) {
  const ruby = session?.ruby;
  if (!ruby || !world) return [];
  const options = [];
  const guards = (session.cast || []).filter((actor) => actor.mind === 'guard');
  const searching = guards.find((guard) => guard.state === 'SEARCH');
  const hot = guards.find((guard) => (guard.suspicion || 0) >= 0.35 || guard.state === 'ALERT');

  if (ruby.hidden && searching) {
    options.push({
      verb: 'STAY HIDDEN',
      text: `${searching.name} gives up in ${Math.max(0, searching.searchLeft || 0).toFixed(0)}s`,
      detail: 'SAFE · unseen',
      risk: 'SAFE',
      score: 100,
    });
  }

  const goal = goalPoint(session, world);
  if (!goal) return options;
  const fullPath = findPath(world.tiles, ruby.x, ruby.y, goal.point.x, goal.point.y) || [];
  if (!fullPath.length) return options;
  const dest = destination(session, world, fullPath, goal);
  const legPath = findPath(world.tiles, ruby.x, ruby.y, dest.x, dest.y) || fullPath.slice(0, 9);
  const points = [{ x: ruby.x, y: ruby.y }, ...legPath];
  const sneakSpeed = CONFIG.player.walkTilesPerSec * CONFIG.player.sneakSpeed;
  const walkSpeed = CONFIG.player.walkTilesPerSec;
  const legTiles = pathLength(points);

  const sneakHit = firstExposure(session, world, points, sneakSpeed);
  const walkHit = firstExposure(session, world, points, walkSpeed);
  if (!sneakHit) {
    const secs = legTiles / sneakSpeed;
    options.push({
      verb: 'SNEAK',
      text: `to ${dest.label} — ${secs.toFixed(1)}s sneak`,
      detail: 'SAFE · seen +0%',
      risk: 'SAFE',
      score: 80,
      dest, points, delay: 0,
      cost: { travelSec: secs, waitSec: 0, peakSeenPct: 0, exposedSec: 0 },
    });
  } else {
    // Best wait by predicted peak suspicion: a clean wait when one
    // exists inside the forecast horizon, else the least-bad timed wait
    // with its computed cost. Either way the triad stays honest.
    // Long-horizon timelines for the wait search: patrols are
    // deterministic, so a wait past the 6s preview horizon can still be
    // priced honestly instead of clamping to the last preview sample.
    const travelSec = legTiles / sneakSpeed;
    const horizon = Math.min(16, 8 + travelSec + 0.5);
    const timelines = new Map(guards.map((guard) => [
      guard.id, forecastGuardTimeline(guard, world, horizon),
    ]));
    let bestWait = null;
    for (let delay = 0.5; delay <= 8; delay += 0.5) {
      const profile = exposureProfile(session, world, points, sneakSpeed, delay, 'sneak', timelines);
      const candidate = { delay, profile };
      if (!bestWait || profile.peakSeenPct < bestWait.profile.peakSeenPct) bestWait = candidate;
      if (profile.peakSeenPct === 0) break;
    }
    if (bestWait && (bestWait.profile.peak ?? 0) < 1) {
      const seen = bestWait.profile.peakSeenPct;
      options.push({
        verb: 'WAIT',
        text: seen === 0
          ? `${bestWait.delay.toFixed(1)}s — ${sneakHit.guard.name || 'the guard'} turns away`
          : `${bestWait.delay.toFixed(1)}s — then sneak`,
        detail: seen === 0
          ? `SAFE · ${(legTiles / sneakSpeed).toFixed(1)}s sneak · seen +0%`
          : `RISKY · ${bestWait.profile.guard?.name || 'guard'} seen +${seen}%`,
        risk: seen === 0 ? 'SAFE' : 'RISKY',
        score: 85,
        dest, points, delay: bestWait.delay,
        cost: {
          travelSec: legTiles / sneakSpeed, waitSec: bestWait.delay,
          peakSeenPct: seen, exposedSec: bestWait.profile.exposedSec,
          guardName: bestWait.profile.guard?.name || null,
        },
      });
    }
    const dash = exposureProfile(session, world, points, walkSpeed, 0, 'walk');
    if (legTiles >= 1.2 && (dash.peak ?? 0) < 1) {
      const window = walkHit ? walkHit.t : dash.travelSec;
      const seen = dash.peakSeenPct;
      options.push({
        verb: 'DASH NOW',
        text: `${dash.travelSec.toFixed(1)}s to ${dest.label}`,
        detail: seen > 0
          ? `RISKY · ${dash.guard?.name || 'guard'} seen +${seen}%`
          : 'SAFE · seen +0%',
        risk: seen > 0 ? 'RISKY' : 'SAFE',
        score: 60,
        dest, points, delay: 0,
        cost: {
          travelSec: dash.travelSec, waitSec: 0, windowSec: window,
          peakSeenPct: seen, exposedSec: dash.exposedSec,
          guardName: dash.guard?.name || null,
        },
      });
    }
    if ((session.gadgets?.coins || 0) > 0) {
      const blocker = sneakHit.guard;
      options.push({
        verb: 'COIN →',
        text: `past ${blocker.name || 'the guard'}, then sneak`,
        detail: `LOUD · noise ${CONFIG.noise.coin} tiles`,
        risk: 'LOUD',
        score: 50,
        cost: { noiseTiles: CONFIG.noise.coin, guardName: blocker.name || null },
      });
    }
  }

  if ((hot || searching) && !ruby.hidden && dest.spot) {
    const secs = legTiles / walkSpeed;
    options.push({
      verb: 'HIDE',
      text: `in ${dest.label} — ${secs.toFixed(1)}s away`,
      detail: 'SAFE · breaks the search',
      risk: 'SAFE',
      score: 90,
      cost: { travelSec: secs },
    });
  }

  const moment = goal.moment;
  if (moment?.active && !evidenceComplete(session)) {
    const dist = Math.hypot(moment.col + 0.5 - ruby.x, moment.row + 0.5 - ruby.y);
    if (dist <= 11) {
      options.push({
        verb: 'SHOOT NOW',
        text: `${moment.label || 'key moment'} is live`,
        detail: 'SAFE · moment window open',
        risk: 'SAFE',
        score: 95,
      });
    }
  }

  const top = options.sort((a, b) => b.score - a.score).slice(0, 3);
  const recommended = top.find((option) => option.risk === 'SAFE');
  if (recommended) recommended.recommended = true;
  return top;
}

function aheadPoint(world, ruby, dist) {
  const facing = ruby?.facing || 0;
  let x = ruby?.x || 0;
  let y = ruby?.y || 0;
  if (!world?.tiles) return { x: x + Math.cos(facing) * dist, y: y + Math.sin(facing) * dist };
  let left = dist;
  while (left > 0.05) {
    const hop = Math.min(0.35, left);
    const nx = x + Math.cos(facing) * hop;
    const ny = y + Math.sin(facing) * hop;
    const cell = cellAt(world.tiles, Math.floor(nx), Math.floor(ny));
    if (!cell || cell.blocksMove) break;
    x = nx;
    y = ny;
    left -= hop;
  }
  return { x, y };
}

function lightSeconds(world, points, speed) {
  const total = pathLength(points);
  let lit = 0;
  const travel = Math.min(total / Math.max(0.05, speed), 2.4);
  for (let t = 0; t <= travel + 0.001; t += 0.1) {
    const at = pointAlong(points, Math.min(total, speed * t));
    const cell = world?.tiles ? cellAt(world.tiles, Math.floor(at.x), Math.floor(at.y)) : null;
    let light = getLightLevelAt(at.x * CONFIG.tileSize, at.y * CONFIG.tileSize);
    if (cell?.kind === 'shadow') light = Math.min(light, CONFIG.light.deepShadowCap);
    if (light >= CONFIG.light.litAt) lit += 0.1;
  }
  return Math.round(lit * 10) / 10;
}

function riskBand(pct, litSec = 0) {
  if (pct >= 20) return 'risky';
  if (pct > 0 || litSec >= 0.8) return 'caution';
  return 'safe';
}

function timelinesFor(session, world) {
  const guards = (session.cast || []).filter((actor) => actor.mind === 'guard');
  return new Map(guards.map((guard) => [
    guard.id,
    forecastFor(session, guard) || forecastGuardTimeline(guard, world, 6),
  ]));
}

/**
 * WHAT EACH MOVE COSTS rows. Each row is { key, action, cost, risk, suspicionPct }.
 * Priced from the live forecast, the lightmap and the hearing radius.
 */
export function computeMoveCosts(session, world) {
  const ruby = session?.ruby;
  if (!ruby || !world) return [];
  const guards = (session.cast || []).filter((actor) => actor.mind === 'guard');
  const timelines = timelinesFor(session, world);
  const sneakSpeed = CONFIG.player.walkTilesPerSec * CONFIG.player.sneakSpeed;
  const dashSpeed = CONFIG.player.walkTilesPerSec * CONFIG.player.sprintSpeed;
  const sneakLeg = [{ x: ruby.x, y: ruby.y }, aheadPoint(world, ruby, sneakSpeed * 1.4)];
  const dashLeg = [{ x: ruby.x, y: ruby.y }, aheadPoint(world, ruby, Math.min(4.5, dashSpeed * 0.9))];
  const sneak = exposureProfile(session, world, sneakLeg, sneakSpeed, 0, 'sneak', timelines);
  const dash = exposureProfile(session, world, dashLeg, dashSpeed, 0, 'sprint', timelines);
  const sneakLit = lightSeconds(world, sneakLeg, sneakSpeed);
  const sneakPct = sneak.peakSeenPct || 0;
  const dashPct = dash.peakSeenPct || 0;
  const hear = CONFIG.noise.coin;
  let coinPct = 0;
  let coinName = '';
  for (const guard of guards) {
    if (guard.reports === false || guard.state === 'ALERT') continue;
    const dist = Math.hypot(guard.x - ruby.x, guard.y - ruby.y);
    if (dist > hear) continue;
    const jump = Math.max(0, Math.round((0.42 - (guard.suspicion || 0)) * 100));
    if (jump > coinPct) {
      coinPct = jump;
      coinName = String(guard.name || 'Guard').split(' ')[0];
    }
  }
  const dashName = String(dash.guard?.name || coinName || 'Guard').split(' ')[0];
  return [
    {
      key: 'Shift',
      action: 'SNEAK',
      cost: `${sneakLit.toFixed(1)} s in light · +${sneakPct}%`,
      risk: riskBand(sneakPct, sneakLit),
      suspicionPct: sneakPct,
      lightSec: sneakLit,
    },
    {
      key: 'Space',
      action: 'DASH',
      cost: dashPct > 0 ? `${dashName} +${dashPct}%` : '+0%',
      risk: riskBand(dashPct, 0),
      suspicionPct: dashPct,
      guardName: dashPct > 0 ? dashName : '',
    },
    {
      key: 'Click',
      action: 'COIN',
      cost: coinPct > 0 ? `${coinName} +${coinPct}% · noise ${hear} tiles` : `+0% · noise ${hear} tiles`,
      risk: riskBand(coinPct, 0),
      suspicionPct: coinPct,
      noiseTiles: hear,
    },
    {
      key: 'B',
      action: 'BLACKOUT',
      cost: `holds ${BLACKOUT_HOLD.toFixed(1)} s · +0%`,
      risk: 'safe',
      suspicionPct: 0,
      hold: BLACKOUT_HOLD,
    },
  ];
}

/** Floating card when THE WATCH is closed. Null while the watch panel owns the slot. */
export function moveCostRect(session) {
  if (!session || session.busted || session.headless) return null;
  if (session.coverPose || (session.camera?.blend || 0) > 0.2) return null;
  const watchOn = session.watchOn !== false;
  if (watchOn) return null;
  return { x: 974, y: 600, w: 290, h: 120 };
}

const COST_INK = { safe: COLORS.safe, caution: COLORS.suspicious, risky: '#FF6B6B' };

/** Dark velvet card. Fits the rect it is given (about 290×120, or the watch slot). */
export function drawMoveCostCard(ctx, rect, rows) {
  if (!ctx || !rect) return;
  ctx.save();
  ctx.fillStyle = 'rgba(16, 10, 14, 0.94)';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.goldLine;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, 'WHAT EACH MOVE COSTS', rect.x + 10, rect.y + 14, UI_FONT(11, 800), COLORS.gold);
  const list = rows || [];
  if (!list.length) {
    drawTextOutlined(ctx, 'Reading the floor…', rect.x + 10, rect.y + 40, UI_FONT(12, 700), COLORS.secondary);
    ctx.restore();
    return;
  }
  const rowH = Math.min(24, (rect.h - 28) / list.length);
  list.slice(0, 4).forEach((row, index) => {
    const y = rect.y + 28 + index * rowH;
    const ink = COST_INK[row.risk] || COLORS.safe;
    ctx.fillStyle = ink;
    ctx.fillRect(rect.x + 8, y + 2, 3, Math.max(8, rowH - 6));
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(rect.x + 16, y + 1, 46, rowH - 4, 3);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    drawTextOutlined(ctx, row.key, rect.x + 39, y + rowH / 2 - 1, UI_MONO(10, 700), COLORS.text);
    ctx.textAlign = 'left';
    const text = `${row.action}  ·  ${row.cost}`;
    let size = 11;
    ctx.font = UI_FONT(size, 700);
    while (size > 9 && ctx.measureText(text).width > rect.w - 78) {
      size -= 1;
      ctx.font = UI_FONT(size, 700);
    }
    drawTextOutlined(ctx, text, rect.x + 68, y + rowH / 2 - 1, UI_FONT(size, 700), ink);
  });
  ctx.restore();
}

export function drawMoveCostFloat(ctx, session) {
  const rect = moveCostRect(session);
  if (!rect) return;
  drawMoveCostCard(ctx, rect, session.moveCosts || []);
}

/** Recompute at 4 Hz with hysteresis so the box does not flicker. */
export function refreshNextMoves(session, world, dt) {
  if (!session) return;
  session.advisorClock = (session.advisorClock || 0) + (dt || 0);
  if (session.nextMove && session.advisorClock < 0.25) return;
  session.advisorClock = 0;
  if (!session.headless) session.moveCosts = computeMoveCosts(session, world);
  const fresh = computeNextMoves(session, world);
  const prev = session.nextMove?.options || [];
  const sameLead = prev[0] && fresh[0] && prev[0].verb === fresh[0].verb;
  const heldFor = (session.time || 0) - (session.nextMove?.since || 0);
  if (sameLead && heldFor < 0.75 && prev.length) return;
  session.nextMove = { options: fresh, since: session.time || 0 };
}

/** Option cards inside the watch panel slot. */
export function drawNextMoveBox(ctx, rect, options) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, 'NEXT MOVE', rect.x + 12, rect.y + 18, UI_FONT(16, 800), COLORS.gold);
  ctx.textAlign = 'right';
  drawTextOutlined(ctx, 'H hides', rect.x + rect.w - 12, rect.y + 18, UI_FONT(11, 700), COLORS.secondary);
  ctx.textAlign = 'left';
  if (!options?.length) {
    drawTextOutlined(ctx, 'Reading the patrols…', rect.x + 12, rect.y + 48, UI_FONT(14, 700), COLORS.secondary);
    ctx.restore();
    return;
  }
  const fit = (text, size) => {
    let fontSize = size;
    ctx.font = UI_FONT(fontSize, 700);
    while (ctx.measureText(text).width > rect.w - 34 && fontSize > 9) {
      fontSize -= 1;
      ctx.font = UI_FONT(fontSize, 700);
    }
    return UI_FONT(fontSize, 700);
  };
  options.slice(0, 3).forEach((option, index) => {
    const y = rect.y + 34 + index * 52;
    if (option.recommended) {
      ctx.fillStyle = 'rgba(232, 197, 107, 0.14)';
      ctx.beginPath();
      ctx.roundRect(rect.x + 6, y - 3, rect.w - 12, 50, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 197, 107, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = RISK_COLOR[option.risk] || COLORS.safe;
    ctx.fillRect(rect.x + 10, y, 4, 44);
    drawTextOutlined(ctx, option.verb, rect.x + 22, y + 11, UI_FONT(16, 800), COLORS.text);
    if (option.recommended) {
      ctx.textAlign = 'right';
      drawTextOutlined(ctx, '★', rect.x + rect.w - 12, y + 11, UI_FONT(15, 800), COLORS.gold);
      ctx.textAlign = 'left';
    }
    drawTextOutlined(ctx, option.text, rect.x + 22, y + 28, fit(option.text, 13), COLORS.text);
    drawTextOutlined(ctx, option.detail, rect.x + 22, y + 42, fit(option.detail, 12), RISK_COLOR[option.risk]);
  });
  ctx.restore();
}
