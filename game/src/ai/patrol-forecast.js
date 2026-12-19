/** Patrol forecast: clone a guard and run the real patrol code ahead of time. */

import { profileFor } from './guard-types.js';
import { tickPatrol } from './patrol-routes.js';
import { segmentHitsBlocker } from './vision-cone.js';
import { difficultyNow } from '../core/difficulty.js';

function cloneGuard(guard) {
  const copy = { ...guard };
  copy.nav = guard.nav
    ? { ...guard.nav, points: (guard.nav.points || []).map((point) => ({ ...point })) }
    : null;
  copy.checked = new Set(guard.checked || []);
  copy.searchPoints = (guard.searchPoints || []).map((point) => ({ ...point }));
  copy.cone = null;
  copy.bark = '';
  copy.barkLife = 0;
  return copy;
}

function seatedLooking(copy, profile, dt) {
  if (copy.type !== 'seated') return true;
  if (copy.forceLook > 0) return true;
  const period = profile.lookEvery + profile.lookFor;
  copy.lookClock = ((copy.lookClock || 0) + dt) % period;
  return copy.lookClock >= profile.lookEvery;
}

function sampleOf(copy, t, looking) {
  return {
    t,
    x: copy.x,
    y: copy.y,
    facing: copy.facing || 0,
    moving: !!copy.moving,
    looking,
    routeIndex: copy.routeIndex || 0,
    waitLeft: Math.max(0, copy.waitLeft || 0),
    state: copy.state || 'PATROL',
  };
}

/**
 * Deterministic timeline for one guard, simulated with tickPatrol itself so
 * the forecast can never drift from the patrol math the game really runs.
 * Non-patrol states hold position: their next move depends on Ruby.
 */
export function forecastGuardTimeline(guard, world, horizonSec = 6, stepSec = 0.1) {
  const profile = profileFor(guard);
  const copy = cloneGuard(guard);
  const samples = [sampleOf(copy, 0, guard.looking !== false)];
  const steps = Math.max(1, Math.round(horizonSec / stepSec));
  const patrolling = !guard.state || guard.state === 'PATROL';
  for (let i = 1; i <= steps; i += 1) {
    copy.age = (copy.age || 0) + stepSec;
    const looking = seatedLooking(copy, profile, stepSec);
    if (patrolling) tickPatrol(copy, world, stepSec, copy.walkSpeed || profile.walk);
    else copy.moving = false;
    samples.push(sampleOf(copy, i * stepSec, looking));
  }
  return { guardId: guard.id, horizonSec, stepSec, samples, profile };
}

function angleDiff(a, b) {
  let diff = a - b;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/** Seconds until the guard's facing swings well away from where it points now. */
export function timeToNextTurn(timeline) {
  const first = timeline.samples[0];
  if (!first) return null;
  for (const sample of timeline.samples.slice(1)) {
    if (Math.abs(angleDiff(sample.facing, first.facing)) > 0.6) return sample.t;
    if (!first.moving && sample.moving) return sample.t;
  }
  return null;
}

/** Is a tile point inside this guard's cone at forecast time t? Walls block. */
export function isPointInConeAt(timeline, world, point, t) {
  const sample = sampleAt(timeline, t);
  if (!sample || !sample.looking) return false;
  const dx = point.x - sample.x;
  const dy = point.y - sample.y;
  const dist = Math.hypot(dx, dy);
  const profile = timeline.profile;
  if (dist > profile.range || dist < 0.001) return dist <= profile.range;
  const half = ((profile.cone * Math.PI) / 180) / 2;
  if (Math.abs(angleDiff(Math.atan2(dy, dx), sample.facing)) > half) return false;
  return !segmentHitsBlocker(world.tiles, sample.x, sample.y, point.x, point.y);
}

export function sampleAt(timeline, t) {
  const index = Math.max(0, Math.min(timeline.samples.length - 1, Math.round(t / timeline.stepSec)));
  return timeline.samples[index];
}

/** First forecast time the cone covers the point. 0 if it already does. Null if not within the horizon. */
export function timeUntilSeen(timeline, world, point) {
  if (!timeline || !point) return null;
  if (isPointInConeAt(timeline, world, point, 0)) return 0;
  for (const sample of timeline.samples) {
    if (sample.t <= 0) continue;
    if (isPointInConeAt(timeline, world, point, sample.t)) return sample.t;
  }
  return null;
}

/** If the point is watched now, when does the cone leave it? Null if already clear. */
export function timeToLookAway(timeline, world, point) {
  if (!isPointInConeAt(timeline, world, point, 0)) return null;
  for (const sample of timeline.samples.slice(1)) {
    if (!isPointInConeAt(timeline, world, point, sample.t)) return sample.t;
  }
  return null;
}

/** Seconds until the guard reaches the waypoint it is walking to. */
export function nextWaypointETA(guard, timeline) {
  const route = guard.route || [];
  if (route.length < 2) return null;
  const startIndex = (guard.routeIndex || 0) % route.length;
  for (const sample of timeline.samples.slice(1)) {
    if ((sample.routeIndex || 0) % route.length !== startIndex) return sample.t;
  }
  return null;
}

/** Future cone pose for the dashed sweep preview, or null past the horizon. */
export function coneSweepPreview(timeline, aheadSec = 2) {
  const sample = sampleAt(timeline, aheadSec);
  if (!sample) return null;
  return {
    x: sample.x,
    y: sample.y,
    facing: sample.facing,
    looking: sample.looking,
    angle: (timeline.profile.cone * Math.PI) / 180,
    range: timeline.profile.range,
  };
}

const STATE_WORD = {
  PATROL: 'patrolling',
  SUSPICIOUS: 'suspicious',
  INVESTIGATE: 'investigating',
  SEARCH: 'searching',
  RECOVERING: 'recovering',
  ALERT: 'ALERT',
  RETURN: 'returning',
  DISTRACTED: 'distracted',
  SHOUT: 'shouting',
};

function angleDelta(a, b) {
  let diff = a - b;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/** Seconds until a sweeping camera or spot lamp crosses Ruby. Null if nothing shifts inside 6s. */
export function lightShiftEta(session, world, ruby) {
  if (!ruby) return null;
  let best = null;
  const note = (eta) => {
    if (eta == null || eta <= 0.05 || eta > 6) return;
    if (best == null || eta < best) best = eta;
  };
  const cycle = difficultyNow().lampCycle || 1;
  const now = session?.time || 0;
  for (const cam of session?.cameras || []) {
    if (!cam || cam.frozen || cam.loopLeft > 0) continue;
    const dx = ruby.x - cam.x;
    const dy = ruby.y - cam.y;
    const dist = Math.hypot(dx, dy);
    if (dist > (cam.range || 9) + 0.2 || dist < 0.2) continue;
    const want = Math.atan2(dy, dx);
    const half = ((cam.coneDeg || 40) * Math.PI) / 180 / 2;
    const period = cam.period || 5;
    for (let t = 0.2; t <= 6; t += 0.2) {
      const sweep = Math.sin((((now + t) + (cam.phase || 0)) * Math.PI * 2) / period * (cycle === 1 ? 1 : cycle)) * 0.5 + 0.5;
      const facing = cam.base + cam.winLo + sweep * ((cam.winHi ?? 0) - (cam.winLo ?? 0));
      if (Math.abs(angleDelta(want, facing)) <= half) {
        note(t);
        break;
      }
    }
  }
  (world?.lights || []).forEach((light, index) => {
    if (!light || light.type !== 'spot' || light.suppressed) return;
    const lx = (light.col ?? 0) + 0.5;
    const ly = (light.row ?? 0) + 0.5;
    const dx = ruby.x - lx;
    const dy = ruby.y - ly;
    const dist = Math.hypot(dx, dy);
    const reach = light.radius || 4;
    if (dist > reach || dist < 0.2) return;
    const want = Math.atan2(dy, dx);
    for (let t = 0.3; t <= 6; t += 0.3) {
      const scaled = (now + t) * (cycle === 1 ? 1 : cycle);
      const sweep = Math.sin(scaled * 0.55 + index * 1.7) * 0.55;
      const aim = -Math.PI / 2 + (index % 2 === 0 ? -0.35 : 0.42) + sweep;
      if (Math.abs(angleDelta(want, aim)) <= 0.36) {
        note(t);
        break;
      }
    }
  });
  return best;
}

/**
 * Highest-priority predictive cues for the world labels.
 * At most four. Does not move guards.
 */
export function predictiveCues(session, world) {
  const ruby = session?.ruby;
  if (!ruby || ruby.x == null) return [];
  const cues = [];
  const point = { x: ruby.x, y: ruby.y };
  const concealed = !!(ruby.hidden || ruby.inShadow || ruby.inDarkness);
  if (concealed) {
    cues.push({
      id: 'ruby-shadow',
      priority: 92,
      text: 'Ruby · hidden in shadow',
      worldX: ruby.x,
      worldY: ruby.y + 0.85,
    });
  }
  for (const guard of session.cast || []) {
    if (guard.mind !== 'guard' || guard.x == null) continue;
    const timeline = forecastFor(session, guard);
    const name = String(guard.name || 'Guard').split(' ')[0];
    if (timeline) {
      const now = isPointInConeAt(timeline, world, point, 0);
      if (now && concealed) {
        cues.push({
          id: `miss-${guard.id}`,
          priority: 96,
          text: 'Near miss · shadow saved you',
          worldX: ruby.x,
          worldY: ruby.y - 0.35,
        });
      } else if (!now) {
        const eta = timeUntilSeen(timeline, world, point);
        if (eta != null && eta > 0.05 && eta <= 6) {
          cues.push({
            id: `seen-${guard.id}`,
            priority: 90 - eta,
            text: `${name} · wary · sees you in ${eta.toFixed(1)} s`,
            worldX: guard.x,
            worldY: guard.y,
          });
        }
      } else {
        const away = timeToLookAway(timeline, world, point);
        if (away != null && away > 0.05 && away <= 6) {
          cues.push({
            id: `shadow-${guard.id}`,
            priority: 84,
            text: `this shadow in ${away.toFixed(1)} s`,
            worldX: ruby.x,
            worldY: ruby.y - 0.55,
          });
        }
      }
    }
    if (guard.heardUnseen && !guard.exposed) {
      cues.push({
        id: `heard-${guard.id}`,
        priority: 88,
        text: 'heard, not seen',
        worldX: guard.x,
        worldY: guard.y,
      });
    }
  }
  const shift = lightShiftEta(session, world, ruby);
  if (shift != null) {
    cues.push({
      id: 'light-shift',
      priority: 80,
      text: `light shifts in ${shift.toFixed(1)} s`,
      worldX: ruby.x + 0.7,
      worldY: ruby.y,
    });
  }
  return cues.sort((a, b) => b.priority - a.priority).slice(0, 4);
}

/** DEVELOP & DEDUCE: patrol loop length from the real route + waits. */
export function loopSeconds(guard) {
  const profile = profileFor(guard);
  if (guard.type === 'seated') return profile.lookEvery + profile.lookFor;
  const route = guard.route || [];
  if (route.length < 2) return 0;
  const speed = guard.walkSpeed || guard.speed || profile.walk || 1.6;
  let total = 0;
  for (let i = 0; i < route.length; i += 1) {
    const a = route[i];
    const b = route[(i + 1) % route.length];
    total += Math.hypot(b.col - a.col, b.row - a.row) / speed + (a.wait || 0);
  }
  return total;
}

/** Longest scheduled pause on the route: the guard's break post. */
export function breakInfo(guard) {
  const profile = profileFor(guard);
  if (guard.type === 'seated') {
    return { seconds: profile.lookEvery, post: 1, seated: true };
  }
  const route = guard.route || [];
  let best = null;
  route.forEach((point, i) => {
    if (!best || (point.wait || 0) > best.seconds) {
      best = { seconds: point.wait || 0, post: i + 1 };
    }
  });
  return best && best.seconds > 0 ? best : null;
}

/** Intel line for THE WATCH once evidence has developed. */
export function intelLine(guard, session) {
  const intel = session?.intel;
  if (!intel?.patrol || guard.state !== 'PATROL') return '';
  if (intel.break) {
    const brk = breakInfo(guard);
    if (brk) return brk.seated
      ? `break: reads ${brk.seconds.toFixed(0)}s at post`
      : `break ${brk.seconds.toFixed(0)}s at post ${brk.post}`;
    return 'no break on this loop';
  }
  const loop = loopSeconds(guard);
  const posts = (guard.route || []).length;
  return loop > 0 ? `loop ${loop.toFixed(0)}s · ${posts} posts` : 'holds one post';
}

export function guardStateWord(guard) {
  return STATE_WORD[guard.state] || 'patrolling';
}

/** One honest line for THE WATCH: what this guard does next, and when. */
export function forecastLine(guard, timeline, world, ruby, hideNumbers = false) {
  const num = (value) => (hideNumbers ? '' : ` ${value.toFixed(1)}s`);
  if (guard.state === 'ALERT') return 'chasing you';
  if (guard.state === 'SEARCH') {
    const left = Math.max(0, guard.searchLeft || 0);
    return hideNumbers ? 'searching' : `searching · ${left.toFixed(0)}s left`;
  }
  if (guard.state === 'SUSPICIOUS' || guard.state === 'INVESTIGATE') return 'checking a noise';
  if (guard.state === 'DISTRACTED') return 'distracted';
  if (guard.type === 'seated') {
    const away = ruby ? timeToLookAway(timeline, world, ruby) : null;
    if (away != null) return `looks down in${num(away)}`;
    const turn = timeToNextTurn(timeline);
    return turn != null ? `looks up in${num(turn)}` : 'reading';
  }
  if (ruby && isPointInConeAt(timeline, world, ruby, 0)) {
    const away = timeToLookAway(timeline, world, ruby);
    return away != null ? `cone leaves you in${num(away)}` : 'cone on you';
  }
  const eta = nextWaypointETA(guard, timeline);
  if ((guard.waitLeft || 0) > 0.05) {
    return hideNumbers ? 'paused, scanning' : `paused · moves in ${(guard.waitLeft).toFixed(1)}s`;
  }
  if (eta != null) return `turns at post in${num(eta)}`;
  const turn = timeToNextTurn(timeline);
  if (turn != null) return `turns in${num(turn)}`;
  return guard.moving ? 'on patrol' : 'watching this spot';
}

/** Refresh every guard timeline at 4 Hz into session.forecast. */
export function refreshForecastCache(session, world, dt) {
  if (!session?.cast) return;
  session.forecastClock = (session.forecastClock || 0) + (dt || 0);
  if (session.forecast && session.forecastClock < 0.25) return;
  session.forecastClock = 0;
  const started = session.headless ? 0 : performance.now();
  const byId = new Map();
  for (const guard of session.cast) {
    if (guard.mind !== 'guard') continue;
    byId.set(guard.id, forecastGuardTimeline(guard, world, session.intel?.patrol ? 10 : 6));
  }
  session.forecast = byId;
  if (!session.headless) session.forecastMs = performance.now() - started;
}

export function forecastFor(session, guard) {
  return session?.forecast?.get(guard.id) || null;
}
