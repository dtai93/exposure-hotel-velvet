import { CONFIG } from '../config.js';
import { difficultyNow } from '../core/difficulty.js';
import { getLightLevelAt } from '../render/lighting-compositor.js';
import { spawnCastMember } from '../world/actor-roster.js';
import { GUARD_BARKS, pickBarkLine, rememberBark } from '../story/dialogue-script.js';
import { cellAt } from '../world/tile-grid.js';
import { announceRadio, linkRadio, pulseAlert, registerNearMiss, reinforcementsDue, syncAlertLevel } from './alert-network.js';
import { profileFor, suspicionFill } from './guard-types.js';
import { ensureDestination, nearestWaypoint, stepToward, tickPatrol } from './patrol-routes.js';
import { castCone, sightOnRuby } from './vision-cone.js';
import { noteGuardSight, openRecovery, tickGuardRecovery } from '../systems/guard-recovery.js';

const BARK = {
  suspicious: GUARD_BARKS.suspicious,
  investigate: GUARD_BARKS.investigating,
  alert: GUARD_BARKS.alert,
  search: GUARD_BARKS.searching,
  lost: GUARD_BARKS.lostSight,
  giveup: GUARD_BARKS.givingUp,
  shout: GUARD_BARKS.alert,
};

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

let barkSession = null;

function say(guard, pool) {
  const session = barkSession;
  const pick = pickBarkLine(pool, session?.levelId, (guard.barkN || 0) + 3, guard.lastBarkText, session);
  if (!pick.text) return;
  guard.lastBarkText = pick.text;
  guard.barkN = (guard.barkN || 0) + 1;
  guard.bark = pick.text;
  guard.barkLife = 2.3;
  rememberBark(session, pick.text);
}

function setIcon(guard, icon, session) {
  if (guard.icon === icon) return;
  guard.icon = icon;
  if (icon) guard.iconAnim = 0.18;
}

function iconScale(guard, dt) {
  if (!guard.iconAnim) return 1;
  guard.iconAnim = Math.max(0, guard.iconAnim - dt);
  const t = 1 - guard.iconAnim / 0.18;
  if (t < 0.62) return (t / 0.62) * 1.25;
  return 1.25 - ((t - 0.62) / 0.38) * 0.25;
}

function angleTo(guard, x, y) {
  let diff = Math.atan2(y - guard.y, x - guard.x) - guard.facing;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function faceToward(guard, x, y, dt, speed = 4.5) {
  const diff = angleTo(guard, x, y);
  const step = Math.min(Math.abs(diff), speed * dt);
  guard.facing += Math.sign(diff) * step;
}

function nudgeToward(guard, ruby) {
  const diff = angleTo(guard, ruby.x, ruby.y);
  guard.facing += Math.max(-0.175, Math.min(0.175, diff));
}

/** One-time mind on each guard actor. Safe to call again after a reinforcement spawn. */
export function attachGuardMinds(cast) {
  for (const actor of cast) {
    if (actor.role !== 'guard' || actor.mind === 'guard') continue;
    const profile = profileFor(actor);
    actor.mind = 'guard';
    actor.state = 'PATROL';
    actor.stateTime = 0;
    actor.suspicion = 0;
    actor.grace = 0;
    actor.stimulus = null;
    actor.nav = null;
    actor.cone = null;
    actor.coneFlash = 0;
    actor.bark = '';
    actor.barkLife = 0;
    actor.icon = null;
    actor.iconPop = 1;
    actor.iconAnim = 0;
    actor.raised = 0;
    actor.lostSight = 0;
    actor.searchLeft = 0;
    actor.searchPoints = [];
    actor.searchIndex = 0;
    actor.checked = new Set();
    actor.disguiseTime = 0;
    actor.disguiseBlown = false;
    actor.gaugePulse = 0;
    actor.gaugeBucket = 0;
    actor.lookClock = actor.type === 'seated' ? 2 : 0;
    actor.looking = actor.type !== 'seated';
    actor.walkSpeed = profile.walk;
    actor.radio = 0;
    actor.wasInCone = false;
    actor.exposed = false;
    actor.shouted = false;
  }
}

function pullToOpen(guard, world) {
  if (!world) return;
  const cell = cellAt(world.tiles, Math.floor(guard.x), Math.floor(guard.y));
  if (cell && !cell.blocksMove) return;
  const col = Math.floor(guard.x);
  const row = Math.floor(guard.y);
  for (let radius = 1; radius <= 5; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
        const next = cellAt(world.tiles, col + dx, row + dy);
        if (!next || next.blocksMove) continue;
        guard.x = col + dx + 0.5;
        guard.y = row + dy + 0.5;
        guard.prevX = guard.x;
        guard.prevY = guard.y;
        guard.nav = null;
        return;
      }
    }
  }
}

function coneRange(guard, profile) {
  return profile.range * (guard.raised > 0 ? 1.1 : 1);
}

function refreshCone(guard, world, profile, draw) {
  if (!draw || !guard.looking) {
    guard.cone = null;
    return;
  }
  const dazzleScale = guard.dazzled > 0 ? 0.45 : 1;
  const range = coneRange(guard, profile) * dazzleScale;
  const angle = (profile.cone * Math.PI) / 180 * (guard.dazzled > 0 ? 0.6 : 1);
  guard.cone = castCone(world.tiles, guard.x, guard.y, guard.facing || 0, angle, range);
  guard.cone.kind = 'vision';
  guard.cone.range = range;
}

function lightAtRuby(world, ruby) {
  let light = getLightLevelAt(ruby.x * CONFIG.tileSize, ruby.y * CONFIG.tileSize);
  const cell = cellAt(world.tiles, Math.floor(ruby.x), Math.floor(ruby.y));
  if (cell?.kind === 'shadow') light = Math.min(light, CONFIG.light.deepShadowCap);
  return light;
}



function remember(guard, ruby) {
  guard.stimulus = { x: ruby.x, y: ruby.y };
  guard.lastX = ruby.x;
  guard.lastY = ruby.y;
}



function responders(guards, origin) {
  return guards.filter((other) => {
    if (other === origin || other.type === 'staff' || other.type === 'seated') return false;
    if (other.state === 'ALERT') return false;
    if (origin.type === 'marge') return true;
    return Math.hypot(other.x - origin.x, other.y - origin.y) <= CONFIG.alert.radioTiles;
  });
}

function enterSearch(guard, x, y, seconds, quiet = false, pool = BARK.search) {
  guard.state = 'SEARCH';
  guard.quietSearch = !!quiet;
  guard.stateTime = 0;
  guard.searchLeft = seconds;
  guard.lostSight = 0;
  guard.stimulus = { x, y };
  guard.searchIndex = 0;
  guard.checked = new Set();
  guard.icon = '...';
  guard.iconAnim = 0.18;
  guard.nav = null;
  const points = [];
  for (let i = 0; i < CONFIG.alert.searchPoints; i += 1) {
    const angle = hash(guard.x * 4 + guard.y + i * 9.2) * Math.PI * 2;
    const dist = 1.6 + hash(i * 3.1 + guard.y * 2) * 2.4;
    points.push({ x: x + Math.cos(angle) * dist, y: y + Math.sin(angle) * dist });
  }
  guard.searchPoints = points;
  if (!quiet) say(guard, pool);
}

function enterAlert(guard, guards, session, ruby) {
  if (guard.state === 'ALERT') return;
  guard.state = 'ALERT';
  guard.stateTime = 0;
  guard.lostSight = 0;
  guard.suspicion = 1;
  setIcon(guard, '!', session);
  say(guard, BARK.alert);
  remember(guard, ruby);
  const called = responders(guards, guard);
  announceRadio(session, guard, called);
  for (const other of called) enterSearch(other, ruby.x, ruby.y, profileFor(other).searchSeconds);
}

function enterReturn(guard) {
  guard.state = 'RETURN';
  guard.stateTime = 0;
  guard.nav = null;
  setIcon(guard, null);
  say(guard, BARK.giveup);
}

function bust(session, guard) {
  if (session.busted) return;
  const lines = GUARD_BARKS.caught;
  session.busted = {
    by: guard?.name || 'Marge',
    line: lines[Math.floor(hash((guard?.x || 1) * 5) * lines.length) % lines.length],
  };
  session.shake = 0.2;
  session.vignette = 0.55;
}

function updateSudoku(guard, profile, dt) {
  if (guard.forceLook > 0) {
    guard.forceLook -= dt;
    guard.looking = true;
    guard.sudokuT = 1;
    return;
  }
  const period = profile.lookEvery + profile.lookFor;
  guard.lookClock = (guard.lookClock + dt) % period;
  guard.looking = guard.lookClock >= profile.lookEvery;
  guard.sudokuT = guard.looking ? 1 : guard.lookClock / profile.lookEvery;
}

function sense(guard, guards, session, world, profile, dt) {
  const ruby = session.ruby;
  if (guard.dazzled > 0) {
    guard.dazzled = Math.max(0, guard.dazzled - dt);
    if (guard.dazzled === 0 && guard.icon === '✦') setIcon(guard, guard.suspicion > 0.08 ? '?' : null);
  }
  const dazzled = guard.dazzled > 0;
  const range = coneRange(guard, profile) * (dazzled ? 0.45 : 1);
  const angle = (profile.cone * Math.PI) / 180 * (dazzled ? 0.6 : 1);
  const seen = guard.looking
    ? sightOnRuby(world.tiles, guard, ruby, angle, range)
    : { hit: false, distance: 99, inner: false };
  const mods = difficultyNow();
  if (seen.hit) {
    const fill = suspicionFill(guard, ruby, profile, seen.distance, seen.inner, lightAtRuby(world, ruby));
    guard.suspicion = Math.min(1, guard.suspicion + fill * (dazzled ? 0.15 : 1) * dt);
    guard.grace = CONFIG.suspicion.graceSeconds * (mods.forgiving ? 1.4 : 1);
    remember(guard, ruby);
    noteGuardSight(guard, ruby, true, session.time || 0);
    if (!guard.wasInCone) {
      guard.coneFlash = 0.12;
      nudgeToward(guard, ruby);
    }
    if (guard.type === 'bodyguard' && ruby.disguised && !guard.disguiseBlown) {
      guard.disguiseTime += dt;
      if (guard.disguiseTime >= profile.disguiseSeconds) {
        guard.disguiseBlown = true;
        setIcon(guard, '?!', session);
        guard.bark = 'That is not housekeeping.';
        guard.barkLife = 2.2;
        rememberBark(barkSession, guard.bark);
      }
    }
  } else if (guard.state !== 'ALERT') {
    if (guard.grace > 0) guard.grace -= dt;
    else {
      const floor = guard.raised > 0 ? 0.2 : 0;
      const decay = CONFIG.suspicion.decayPerSec * (mods.forgiving ? 1.35 : 1);
      guard.suspicion = Math.max(floor, guard.suspicion - decay * dt);
    }
  }
  if (!seen.hit && guard.exposed && guard.suspicion >= CONFIG.alert.nearMissSuspicion && guard.suspicion < 1 && guard.state !== 'ALERT') {
    registerNearMiss(session, guard);
  }
  guard.wasInCone = seen.hit;
  guard.exposed = seen.hit;
  const bucket = Math.floor(guard.suspicion * 10);
  if (seen.hit && bucket !== guard.gaugeBucket) {
    guard.gaugeBucket = bucket;
    guard.gaugePulse = 1;
  }
  if (guard.gaugePulse > 0) guard.gaugePulse = Math.max(0, guard.gaugePulse - dt / 0.12);
  if (guard.coneFlash > 0) guard.coneFlash -= dt;
  if (guard.suspicion < 0.4) guard.shouted = false;
  refreshCone(guard, world, profile);
  return seen.hit;
}

function checkHiding(guard, session, world) {
  const spots = session.hiding?.spots || [];
  for (const spot of spots) {
    const key = `${spot.col},${spot.row}`;
    if (guard.checked.has(key)) continue;
    const dist = Math.hypot(guard.x - spot.col - 0.5, guard.y - spot.row - 0.5);
    if (dist > 1.5) continue;
    guard.checked.add(key);
    spot.squash = 1;
    const skip = difficultyNow().checkHiding ? 0.08 : 0.35;
    if (hash(spot.col * 13.1 + spot.row * 7.7 + guard.age) > skip) continue;
    if (session.ruby.hideSpot !== spot) continue;
    spot.occupied = false;
    session.ruby.hidden = false;
    session.ruby.hideSpot = null;
    session.ruby.fade = 1;
    const exits = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (const [dx, dy] of exits) {
      const cell = cellAt(world.tiles, spot.col + dx, spot.row + dy);
      if (!cell || cell.blocksMove) continue;
      session.ruby.x = spot.col + dx + 0.5;
      session.ruby.y = spot.row + dy + 0.5;
      break;
    }
    guard.suspicion = 1;
    return true;
  }
  return false;
}

const RELIGHT_HOLD = 8;
const RELIGHT_REACH = 16;
const RELIGHT_LINE = 'Who killed the breaker?';

function releaseRelight(guard) {
  guard.relight = null;
  if (guard.state === 'RELIGHTING') {
    guard.state = 'PATROL';
    guard.nav = null;
    guard.moving = false;
  }
}

function fixturePockets(session) {
  return (session?.blackoutPockets || []).filter((pocket) => pocket.life > 0
    && (pocket.kind === 'lamp' || pocket.kind === 'fuse'));
}

function relightBusy(guard) {
  if (!guard || guard.type === 'seated' || guard.type === 'cctv') return true;
  if ((guard.walkSpeed || 0) <= 0) return true;
  if (guard.recovery) return true;
  const state = guard.state;
  return state === 'ALERT' || state === 'SEARCH' || state === 'RECOVERING'
    || state === 'INVESTIGATE' || state === 'SUSPICIOUS' || state === 'SHOUT'
    || state === 'DISTRACTED' || state === 'RELIGHTING';
}

/** Only live lamp or fuse pockets pull a guard off patrol. No pocket: no new state. */
function syncRelight(session) {
  const guards = (session.cast || []).filter((actor) => actor.mind === 'guard');
  const pockets = fixturePockets(session);
  if (!pockets.length) {
    for (const guard of guards) {
      if (guard.state === 'RELIGHTING') releaseRelight(guard);
    }
    return;
  }
  for (const guard of guards) {
    if (guard.state !== 'RELIGHTING') continue;
    const pocket = pockets.find((item) => item.id === guard.relight?.pocketId);
    if (!pocket) releaseRelight(guard);
  }
  for (const pocket of pockets) {
    const owner = guards.find((guard) => guard.id === pocket.responderId && guard.state === 'RELIGHTING');
    if (owner) continue;
    let best = null;
    let bestD = RELIGHT_REACH;
    for (const guard of guards) {
      if (relightBusy(guard)) continue;
      const dist = Math.hypot(guard.x - pocket.x, guard.y - pocket.y);
      if (dist < bestD) {
        bestD = dist;
        best = guard;
      }
    }
    if (!best) continue;
    best.state = 'RELIGHTING';
    best.relight = {
      pocketId: pocket.id, x: pocket.x, y: pocket.y, left: RELIGHT_HOLD, total: RELIGHT_HOLD,
    };
    best.bark = RELIGHT_LINE;
    best.barkLife = 2.6;
    best.nav = null;
    best.moving = true;
    best.suspicion = Math.max(best.suspicion || 0, 0.12);
    pocket.responderId = best.id;
    pocket.relightLeft = RELIGHT_HOLD;
    rememberBark(session, RELIGHT_LINE);
  }
}

function stepRelight(guard, session, world, dt) {
  if (guard.state !== 'RELIGHTING') return false;
  const pocket = fixturePockets(session).find((item) => item.id === guard.relight?.pocketId) || null;
  if (!pocket) {
    releaseRelight(guard);
    return false;
  }
  if ((guard.suspicion || 0) >= 1) {
    releaseRelight(guard);
    return false;
  }
  const left = Math.max(0, (guard.relight.left ?? RELIGHT_HOLD) - (dt || 0));
  guard.relight.left = left;
  pocket.relightLeft = left;
  pocket.responderId = guard.id;
  if (!guard.bark) guard.bark = RELIGHT_LINE;
  if (!(guard.barkLife > 1.3)) guard.barkLife = 1.3;
  const speed = (guard.walkSpeed || 1.6) * 1.12;
  ensureDestination(guard, world, pocket.x, pocket.y, `relight${pocket.id}`);
  const status = stepToward(guard, world, dt, speed);
  const dist = Math.hypot(guard.x - pocket.x, guard.y - pocket.y);
  if (status === 'arrived' || dist < 0.75 || left <= 0) {
    pocket.life = 0;
    pocket.relightLeft = 0;
    releaseRelight(guard);
    return false;
  }
  return true;
}

function stepRecovery(guard, guards, session, world, profile, dt, seen) {
  if (!guard.recovery) return false;
  const ruby = session.ruby;
  if (seen && guard.suspicion >= 1) {
    guard.recovery = null;
    guard.giveUpTimer = 0;
    enterAlert(guard, guards, session, ruby);
    return true;
  }
  tickGuardRecovery(guard, dt, seen);
  if (!guard.recovery) return false;
  const spot = guard.lastSeen || guard.stimulus || { x: guard.x, y: guard.y };
  const speed = guard.walkSpeed || profile.walk || 0;
  if (guard.state === 'SEARCH' && speed > 0) {
    ensureDestination(guard, world, spot.x, spot.y, 'recover');
    stepToward(guard, world, dt, speed * 1.05);
  } else {
    guard.moving = false;
    guard.nav = null;
    faceToward(guard, spot.x, spot.y, dt, 2.2);
  }
  setIcon(guard, '?', session);
  guard.bark = guard.barkLife > 0.2 ? guard.bark : 'Where did they go?';
  if (!(guard.barkLife > 0.2)) guard.barkLife = 1.6;
  return true;
}

function stepPatrol(guard, session, world, profile, dt, seen) {
  if (seen && guard.suspicion >= 1) return 'alert';
  if (guard.suspicion >= CONFIG.suspicion.investigateAt) {
    guard.state = 'SUSPICIOUS';
    guard.stateTime = 0;
    setIcon(guard, '?', session);
    say(guard, BARK.suspicious);
    return 'suspicious';
  }
  setIcon(guard, null);
  tickPatrol(guard, world, dt, guard.walkSpeed || profile.walk);
  return 'patrol';
}

function takeSummon(guard, session, profile) {
  if (!guard.summon || guard.state === 'ALERT') return false;
  const spot = guard.summon;
  guard.summon = null;
  guard.radio = 0.75;
  guard.bark = 'Copy, eyes open.';
  guard.barkLife = 1.8;
  rememberBark(session, guard.bark);
  enterSearch(guard, spot.x, spot.y, profile.searchSeconds, true);
  return true;
}

function stepMobile(guard, guards, session, world, profile, dt, seen) {
  const ruby = session.ruby;
  if (stepRecovery(guard, guards, session, world, profile, dt, seen)) return;
  if (stepRelight(guard, session, world, dt)) return;
  if (takeSummon(guard, session, profile)) return;
  if (guard.distractUntil > 0) {
    guard.distractUntil -= dt;
    guard.state = 'DISTRACTED';
    setIcon(guard, '?', session);
    const spot = guard.stimulus || { x: ruby.x, y: ruby.y };
    ensureDestination(guard, world, spot.x, spot.y, 'distract');
    const status = stepToward(guard, world, dt, (guard.walkSpeed || profile.walk) * 1.05);
    if (status === 'arrived' || guard.distractUntil <= 0) {
      guard.distractUntil = 0;
      guard.state = 'PATROL';
      guard.nav = null;
    }
    return;
  }
  if (guard.state === 'PATROL') {
    if (stepPatrol(guard, session, world, profile, dt, seen) === 'alert') enterAlert(guard, guards, session, ruby);
    return;
  }
  if (guard.state === 'SUSPICIOUS') {
    guard.stateTime += dt;
    guard.moving = false;
    const spot = guard.stimulus || ruby;
    faceToward(guard, spot.x, spot.y, dt, 3.2);
    if (guard.suspicion >= 1) enterAlert(guard, guards, session, ruby);
    else if (guard.stateTime >= 1.2) {
      guard.state = 'INVESTIGATE';
      guard.stateTime = 0;
      guard.lookLeft = 3;
      guard.nav = null;
      say(guard, BARK.investigate);
    }
    return;
  }
  if (guard.state === 'INVESTIGATE') {
    if (guard.suspicion >= 1) {
      enterAlert(guard, guards, session, ruby);
      return;
    }
    const spot = guard.stimulus || { x: guard.x, y: guard.y };
    ensureDestination(guard, world, spot.x, spot.y, 'investigate');
    const status = stepToward(guard, world, dt, (guard.walkSpeed || profile.walk) * 1.12);
    if (status === 'arrived') {
      guard.lookLeft = (guard.lookLeft ?? 3) - dt;
      guard.moving = false;
      guard.facing = (guard.baseFacing || guard.facing) + Math.sin(guard.age * 2.4) * 1.15;
      if (guard.lookLeft <= 0) enterReturn(guard);
    }
    return;
  }
  if (guard.state === 'ALERT') {
    if (seen) guard.lostSight = 0;
    else guard.lostSight += dt;
    if (guard.lostSight >= CONFIG.alert.lostSightSeconds) {
      enterSearch(guard, guard.lastX ?? ruby.x, guard.lastY ?? ruby.y, profile.searchSeconds, false, BARK.lost);
      return;
    }
    const tx = seen ? ruby.x : (guard.lastX ?? ruby.x);
    const ty = seen ? ruby.y : (guard.lastY ?? ruby.y);
    ensureDestination(guard, world, tx, ty, `chase${Math.round(tx * 2)}:${Math.round(ty * 2)}`);
    stepToward(guard, world, dt, CONFIG.player.walkTilesPerSec * CONFIG.alert.runSpeedFactor);
    setIcon(guard, '!', session);
    return;
  }
  if (guard.state === 'SEARCH') {
    guard.searchLeft -= dt;
    if (seen && guard.suspicion >= 1) {
      enterAlert(guard, guards, session, ruby);
      return;
    }
    if (checkHiding(guard, session, world)) {
      enterAlert(guard, guards, session, ruby);
      return;
    }
    if (guard.searchLeft <= 0) {
      enterReturn(guard);
      return;
    }
    const point = guard.searchPoints[guard.searchIndex] || guard.stimulus || { x: guard.x, y: guard.y };
    ensureDestination(guard, world, point.x, point.y, `s${guard.searchIndex}`);
    const status = stepToward(guard, world, dt, (guard.walkSpeed || profile.walk) * 1.2);
    guard.facing += Math.sin(guard.age * 3.2) * 0.02;
    if (status === 'arrived') {
      guard.searchIndex = (guard.searchIndex + 1) % Math.max(1, guard.searchPoints.length);
      guard.nav = null;
    }
    setIcon(guard, '...', session);
    return;
  }
  if (guard.state === 'RETURN') {
    if (guard.suspicion >= 1) {
      enterAlert(guard, guards, session, ruby);
      return;
    }
    const index = nearestWaypoint(guard);
    const point = guard.route[index];
    if (!point) {
      guard.state = 'PATROL';
      return;
    }
    ensureDestination(guard, world, point.col + 0.5, point.row + 0.5, 'return');
    const status = stepToward(guard, world, dt, guard.walkSpeed || profile.walk);
    if (status === 'arrived') {
      guard.state = 'PATROL';
      guard.routeIndex = index;
      guard.nav = null;
      guard.raised = CONFIG.alert.returnRaisedSeconds;
      guard.baseFacing = guard.facing;
    }
  }
}

function stepStaff(guard, guards, session, world, profile, dt, seen) {
  if (stepRecovery(guard, guards, session, world, profile, dt, seen)) return;
  if (stepRelight(guard, session, world, dt)) return;
  if (guard.distractUntil > 0) {
    guard.distractUntil -= dt;
    guard.state = 'DISTRACTED';
    const spot = guard.stimulus || { x: guard.x, y: guard.y };
    ensureDestination(guard, world, spot.x, spot.y, 'distract');
    stepToward(guard, world, dt, profile.walk || 1.2);
    return;
  }
  const ruby = session.ruby;
  if (guard.state === 'SHOUT') {
    guard.stateTime += dt;
    guard.moving = false;
    faceToward(guard, ruby.x, ruby.y, dt, 2.4);
    if (guard.stateTime > 1.5) {
      guard.state = 'PATROL';
      guard.suspicion = 0.15;
      guard.nav = null;
    }
    return;
  }
  if (guard.suspicion >= 1 && guard.reports !== false && !guard.shouted) {
    guard.shouted = true;
    guard.state = 'SHOUT';
    guard.stateTime = 0;
    setIcon(guard, '!', session);
    say(guard, BARK.shout);
    pulseAlert(session, guard);
    const nearest = responders(guards, { ...guard, type: 'security' })
      .sort((a, b) => Math.hypot(a.x - guard.x, a.y - guard.y) - Math.hypot(b.x - guard.x, b.y - guard.y))[0];
    if (nearest) {
      linkRadio(session, guard, nearest);
      enterSearch(nearest, ruby.x, ruby.y, profileFor(nearest).searchSeconds);
    }
    return;
  }
  if (guard.suspicion >= CONFIG.suspicion.investigateAt) {
    if (guard.state !== 'SUSPICIOUS') {
      guard.state = 'SUSPICIOUS';
      guard.stateTime = 0;
      setIcon(guard, '?', session);
      say(guard, BARK.suspicious);
    }
    guard.moving = false;
    faceToward(guard, ruby.x, ruby.y, dt, 2.6);
    return;
  }
  guard.state = 'PATROL';
  setIcon(guard, guard.suspicion > 0.08 ? '?' : null);
  tickPatrol(guard, world, dt, guard.walkSpeed || profile.walk);
  if (seen) remember(guard, ruby);
}

function stepSeated(guard, guards, session, world, profile, dt, seen) {
  if (stepRecovery(guard, guards, session, world, profile, dt, seen)) return;
  guard.moving = false;
  if (!guard.looking) {
    guard.facing = (guard.baseFacing || 0) + 1.05;
    guard.cone = null;
    if (guard.state !== 'ALERT') guard.state = 'PATROL';
    return;
  }
  if (guard.state !== 'SUSPICIOUS' && guard.state !== 'ALERT') guard.facing = guard.baseFacing || 0;
  if (guard.suspicion >= 1 && guard.state !== 'ALERT') {
    enterAlert(guard, guards, session, session.ruby);
    return;
  }
  if (guard.state === 'ALERT') {
    setIcon(guard, '!', session);
    faceToward(guard, session.ruby.x, session.ruby.y, dt, 2.2);
    return;
  }
  if (guard.suspicion >= CONFIG.suspicion.investigateAt) {
    if (guard.state !== 'SUSPICIOUS') {
      guard.state = 'SUSPICIOUS';
      setIcon(guard, '?', session);
      say(guard, BARK.suspicious);
    }
    faceToward(guard, session.ruby.x, session.ruby.y, dt, 2.2);
    return;
  }
  guard.state = 'PATROL';
  setIcon(guard, null);
  guard.facing = guard.baseFacing || 0;
  if (seen) remember(guard, session.ruby);
}

function reinforce(session, world) {
  const due = reinforcementsDue(session, world);
  for (const def of due) {
    const actor = spawnCastMember(def, 'guard', world);
    session.cast.push(actor);
    attachGuardMinds(session.cast);
    actor.radio = 1;
    actor.bark = session.levelId === 6
      ? 'Pruitt to all units: lock the floor. Nobody leaves this suite with a camera.'
      : 'Copy, eyes open.';
    actor.barkLife = 2.6;
    rememberBark(session, actor.bark);
    const partner = session.cast.find((other) => other.mind === 'guard' && other !== actor && other.type !== 'staff');
    linkRadio(session, actor, partner);
    enterSearch(actor, session.ruby.x, session.ruby.y, profileFor(actor).searchSeconds);
  }
}

function skipIfStuck(guard) {
  if ((guard.blocked || 0) < 1.25) return;
  if (guard.state === 'SEARCH' && guard.searchPoints?.length) {
    guard.searchIndex = (guard.searchIndex + 1) % guard.searchPoints.length;
  } else if (guard.route?.length) {
    guard.routeIndex = ((guard.routeIndex || 0) + 1) % guard.route.length;
  }
  guard.nav = null;
  guard.blocked = 0;
  guard.stuck = 0;
}

function footCell(actor, world) {
  const cell = cellAt(world.tiles, Math.floor(actor.x), Math.floor(actor.y));
  actor.inWater = cell?.kind === 'water';
}

/** Patrol, suspicion, chase, search, staff shouts and the busted check. */
export function updateGuardMinds(session, world, dt) {
  barkSession = session;
  if (!session.cast) return;
  attachGuardMinds(session.cast);
  const guards = session.cast.filter((actor) => actor.mind === 'guard');
  if (session.poseLock) {
    for (const guard of guards) {
      guard.prevX = guard.x;
      guard.prevY = guard.y;
      refreshCone(guard, world, profileFor(guard), !session.headless);
    }
    return;
  }
  syncRelight(session);
  for (const guard of guards) {
    pullToOpen(guard, world);
    guard.prevX = guard.x;
    guard.prevY = guard.y;
    guard.age = (guard.age || 0) + dt;
    if (guard.barkLife > 0) guard.barkLife -= dt;
    if (guard.radio > 0) guard.radio -= dt;
    if (guard.raised > 0) guard.raised -= dt;
    const profile = profileFor(guard);
    if (guard.type === 'seated') updateSudoku(guard, profile, dt);
    else guard.looking = true;
    const wasExposed = !!guard.exposed;
    const seen = sense(guard, guards, session, world, profile, dt);
    if (!seen && wasExposed && guard.state !== 'ALERT' && (guard.spotPeak || 0) >= 0.5) {
      openRecovery(guard, session.time || 0);
    }
    if (guard.type === 'staff') stepStaff(guard, guards, session, world, profile, dt, seen);
    else if (guard.type === 'seated' || (guard.walkSpeed || 0) <= 0) stepSeated(guard, guards, session, world, profile, dt, seen);
    else stepMobile(guard, guards, session, world, profile, dt, seen);
    guard.iconPop = iconScale(guard, dt);
    footCell(guard, world);
    refreshCone(guard, world, profile, !session.headless);
    skipIfStuck(guard);
    if (difficultyNow().ghostBust && !session.busted && (guard.exposed || guard.state === 'ALERT')) {
      bust(session, guard);
    }
    if (session.smoke && guard.blocked > 2.5 && !guard.blockedLogged) {
      guard.blockedLogged = true;
      console.error(`guard ${guard.id} stuck in ${guard.state} at ${guard.x.toFixed(1)},${guard.y.toFixed(1)}`);
    }
  }
  if (!session.busted) {
    for (const guard of guards) {
      if (guard.state !== 'ALERT' || session.ruby.hidden) continue;
      if (Math.hypot(guard.x - session.ruby.x, guard.y - session.ruby.y) <= CONFIG.alert.caughtTiles) {
        bust(session, guard);
        break;
      }
    }
  }
  reinforce(session, world);
  syncAlertLevel(session, guards);
}

/** Recompute cones after a review pose teleports someone. Does not move them. */
export function refreshGuardVision(session, world) {
  updateGuardMinds(session, world, 0);
}
