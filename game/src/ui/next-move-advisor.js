/** NEXT MOVE advisor: WAIT / SNEAK / DASH / COIN / HIDE, scored from the forecast. */

import { CONFIG } from '../config.js';
import { forecastFor, isPointInConeAt } from '../ai/patrol-forecast.js';
import { findPath } from '../ai/patrol-routes.js';
import { evidenceComplete, subjectPoint } from '../story/targets-and-moments.js';
import { COLORS, UI_FONT, drawTextOutlined } from './ui-theme.js';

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
    if (fromRuby < 1.2 || fromRuby > 9) continue;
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
      text: `to ${dest.label} — clear for ${Math.max(1, Math.round(secs + 2))}s`,
      detail: 'SAFE · seen +0%',
      risk: 'SAFE',
      score: 80,
      dest, points, delay: 0,
    });
  } else {
    let wait = null;
    for (let delay = 0.5; delay <= 5.5; delay += 0.5) {
      if (!firstExposure(session, world, points, sneakSpeed, delay)) {
        wait = delay;
        break;
      }
    }
    if (wait != null) {
      options.push({
        verb: 'WAIT',
        text: `${wait.toFixed(1)}s — ${sneakHit.guard.name || 'the guard'} turns away`,
        detail: `SAFE · then sneak to ${dest.label}`,
        risk: 'SAFE',
        score: 85,
        dest, points, delay: wait,
      });
    }
    if (!walkHit || (walkHit.t > legTiles / walkSpeed)) {
      const window = walkHit ? walkHit.t : legTiles / walkSpeed + 2;
      options.push({
        verb: 'DASH NOW',
        text: `${window.toFixed(1)}s window to ${dest.label}`,
        detail: 'RISKY · seen +35%',
        risk: 'RISKY',
        score: 60,
        dest, points, delay: 0,
      });
    }
    if ((session.gadgets?.coins || 0) > 0) {
      const blocker = sneakHit.guard;
      options.push({
        verb: 'COIN →',
        text: `past ${blocker.name || 'the guard'}, then sneak`,
        detail: `LOUD · ${blocker.name || 'guard'} investigates`,
        risk: 'LOUD',
        score: 50,
      });
    }
  }

  if ((hot || searching) && !ruby.hidden && dest.spot) {
    const secs = Math.hypot(dest.x - ruby.x, dest.y - ruby.y) / walkSpeed;
    options.push({
      verb: 'HIDE',
      text: `in ${dest.label} — ${secs.toFixed(1)}s away`,
      detail: 'SAFE · breaks the search',
      risk: 'SAFE',
      score: 90,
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

  return options.sort((a, b) => b.score - a.score).slice(0, 3);
}

/** Recompute at 4 Hz with hysteresis so the box does not flicker. */
export function refreshNextMoves(session, world, dt) {
  if (!session) return;
  session.advisorClock = (session.advisorClock || 0) + (dt || 0);
  if (session.nextMove && session.advisorClock < 0.25) return;
  session.advisorClock = 0;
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
  options.slice(0, 3).forEach((option, index) => {
    const y = rect.y + 34 + index * 52;
    ctx.fillStyle = RISK_COLOR[option.risk] || COLORS.safe;
    ctx.fillRect(rect.x + 10, y, 4, 44);
    drawTextOutlined(ctx, option.verb, rect.x + 22, y + 11, UI_FONT(16, 800), COLORS.text);
    const verbW = ctx.measureText(option.verb).width;
    void verbW;
    drawTextOutlined(ctx, option.text, rect.x + 22, y + 28, UI_FONT(13, 700), COLORS.text);
    drawTextOutlined(ctx, option.detail, rect.x + 22, y + 42, UI_FONT(12, 700), RISK_COLOR[option.risk]);
  });
  ctx.restore();
}
