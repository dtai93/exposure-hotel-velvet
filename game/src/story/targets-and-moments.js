/** Richard, the Countess, Victoria and Nico. Loops, key moments, evidence. */
import { CONFIG } from '../config.js';
import { ensureDestination, stepToward } from '../ai/patrol-routes.js';
import { pingEarpiece } from './earpiece-tofu.js';
import { refreshLook } from '../world/actor-roster.js';
import { cellAt } from '../world/tile-grid.js';

const NAMES = new Set(['richard', 'countess', 'victoria', 'nico']);
const FACE = {
  'hand-kiss': Math.PI / 2,
  register: Math.PI / 2,
  toast: Math.PI / 2,
  hands: Math.PI / 2,
  signing: Math.PI / 2,
  envelope: 0,
  folder: Math.PI,
  handshake: -Math.PI / 2,
  licence: Math.PI,
};

const SPOT = {
  handshake: { victoria: [22.65, 7.42], countess: [23.72, 7.42] },
  licence: { countess: [14.4, 3.55] },
};

const HERO = {
  2: { moment: 'toast', ruby: [32.45, 6.35], actors: { richard: [31.68, 3.42], countess: [33.18, 3.52] } },
  4: {
    moment: 'hands', ruby: [18.95, 12.15], water: true,
    actors: { richard: [18.42, 16.48], countess: [19.58, 16.48] },
  },
};

const GAG_LINE = {
  'gus-asleep': 'Zzz… seven across can wait.',
  'brenda-veil': "I'm a fern. Ferns don't get married.",
  'anton-souffle': 'My soufflé… it saw everything.',
  'pool-splash': 'The pool was right there!',
  'hollis-ice': 'Good evening, ice machine.',
};

export function isScripted(actor) {
  return !!actor && actor.role === 'target' && NAMES.has(actor.id);
}

export function isPhotoObject(moment) {
  if (!moment || moment.evidence === 'AUDIO') return false;
  return !!(moment.static || moment.id === 'plate' || moment.id === 'ticket' || moment.id === 'licence');
}

function openCell(world, col, row) {
  const cell = cellAt(world.tiles, col, row);
  return !!(cell && !cell.blocksSight && !cell.blocksMove);
}

/** A readable point. Tall props keep the subject on the near edge, not inside the mesh. */
export function subjectPoint(world, moment) {
  if (moment.id === 'plate') {
    const limo = (world.props || []).find((prop) => prop.char === 'A'
      && moment.col >= prop.col && moment.col < prop.col + prop.w
      && moment.row >= prop.row && moment.row < prop.row + prop.h);
    if (limo) return { x: limo.col - 0.12, y: limo.row + limo.h / 2 };
  }
  const col = moment.col;
  const row = moment.row;
  if (openCell(world, col, row)) return { x: col + 0.5, y: row + 0.5 };
  const nudge = [[0, 1], [0, -1], [-1, 0], [1, 0], [1, 1], [-1, 1]];
  for (const [dx, dy] of nudge) {
    if (!openCell(world, col + dx, row + dy)) continue;
    return { x: col + 0.5 + dx * 0.42, y: row + 0.5 + dy * 0.42 };
  }
  return { x: col + 0.5, y: row + 0.5 };
}

export function createStory(world) {
  const moments = (world.moments || []).map((moment, index) => {
    const period = moment.period || 42;
    return {
      ...moment,
      offset: moment.static ? 0 : index * period * 0.5,
      phase: moment.static ? 'active' : 'idle',
      active: !!moment.static,
      marker: false,
      until: 99,
    };
  });
  const gags = (world.gags || []).map((gag) => ({ ...gag, t: 0, active: false }));
  const evidence = (world.evidence || []).map((item) => ({
    id: item.id,
    label: item.label,
    required: item.required !== false,
    got: false,
    stars: 0,
    thumb: null,
  }));
  return {
    moments, gags, evidence,
    line: '', lineLife: 0, exitNag: 0, exitHot: false, exitBlink: 0, announced: false,
  };
}

export function say(session, text, seconds = 4.2) {
  const story = session?.story;
  if (!story || !text) return;
  story.line = text;
  story.lineLife = seconds;
  pingEarpiece(session, text, 'story');
}

export function evidenceComplete(session) {
  const need = (session?.story?.evidence || []).filter((item) => item.required);
  if (!need.length) return true;
  return need.every((item) => item.got);
}

export function touchExit(session) {
  const story = session?.story;
  if (!story || evidenceComplete(session)) return;
  story.exitHot = true;
  if (story.exitNag > 0) return;
  say(session, "Not yet — the album's still missing a shot. That stair isn't ours.");
  story.exitNag = 6.5;
}

export function acceptShot(session, shot) {
  const story = session?.story;
  if (!story || !shot) return false;
  let gained = false;
  for (const hit of shot.qualified || []) {
    const item = story.evidence.find((entry) => entry.id === hit.subject.evidenceId);
    if (!item || hit.score.stars < 3) continue;
    const fresh = !item.got;
    if (!item.got || hit.score.stars >= item.stars) {
      item.got = true;
      item.stars = hit.score.stars;
      if (shot.thumb) item.thumb = shot.thumb;
    }
    if (fresh) gained = true;
    session.evidence = session.evidence || {};
    session.evidence[item.id] = true;
  }
  if (gained) {
    // DEVELOP & DEDUCE: the print develops for 1.3s, then the routine
    // it caught becomes intel. First evidence: patrol loops. Full set:
    // break posts too.
    const required = story.evidence.filter((item) => item.required);
    const got = required.filter((item) => item.got).length;
    session.intelPending = session.intelPending || [];
    if (got >= 1 && !session.intel?.patrol
      && !session.intelPending.some((p) => p.kind === 'patrol')) {
      session.intelPending.push({ kind: 'patrol', at: (session.time || 0) + 1.3 });
    }
    if (got >= required.length && !session.intel?.break
      && !session.intelPending.some((p) => p.kind === 'break')) {
      session.intelPending.push({ kind: 'break', at: (session.time || 0) + 1.3 });
    }
  }
  if (gained && session.noteEvidence) session.noteEvidence(shot.qualified[0].subject.evidenceId);
  if (gained && evidenceComplete(session) && !story.announced) {
    story.announced = true;
    say(session, "That's all the evidence. Fire stairs, go!");
  }
  return gained;
}

function actorById(session, id) {
  return session.cast.find((actor) => actor.id === id);
}

function involved(actor, moment) {
  if ((moment.actors || []).includes(actor.id)) return true;
  return (actor.route || []).some((point) => point.moment === moment.id);
}

function spotFor(actor, moment, index) {
  const pinned = SPOT[moment.id]?.[actor.id];
  if (pinned) return { x: pinned[0], y: pinned[1] };
  const onPath = (actor.route || []).find((point) => point.moment === moment.id);
  if (onPath && !(actor.beside && actor.route.length <= 1)) {
    return { x: onPath.col + 0.5, y: onPath.row + 0.5 };
  }
  const spin = index * 0.9;
  return {
    x: moment.col + 0.5 + Math.cos(spin) * 0.42,
    y: moment.row + 0.5 + Math.sin(spin) * 0.28,
  };
}

function facePair(actor, moment, partner) {
  const prefer = FACE[moment.id];
  let angle = partner
    ? Math.atan2(partner.y - actor.y, partner.x - actor.x)
    : (prefer ?? actor.facing ?? 0);
  if (partner && prefer != null) {
    angle = Math.atan2(Math.sin(angle) + Math.sin(prefer), Math.cos(angle) + Math.cos(prefer));
  } else if (prefer != null) angle = prefer;
  actor.facing = angle;
  actor.baseFacing = angle;
}

/** Park the cast on one moment and silence the others. Static objects stay live. */
export function focusMoment(session, world, moment) {
  for (const item of session.story.moments) {
    const on = item === moment || (item.static && item !== moment);
    item.phase = on ? 'active' : 'idle';
    item.active = on;
    item.marker = false;
  }
  for (const actor of session.cast) {
    if (isScripted(actor)) actor.keyMoment = null;
  }
  if (!moment || isPhotoObject(moment)) return;
  const actors = (moment.actors || []).map((id) => actorById(session, id)).filter(Boolean);
  if (!actors.length) {
    for (const actor of session.cast) {
      if (isScripted(actor) && involved(actor, moment)) actors.push(actor);
    }
  }
  actors.forEach((actor, index) => {
    const spot = spotFor(actor, moment, index);
    actor.x = spot.x;
    actor.y = spot.y;
    actor.prevX = spot.x;
    actor.prevY = spot.y;
    actor.keyMoment = moment.id;
    actor.moving = false;
    actor.nav = null;
  });
  actors.forEach((actor, index) => facePair(actor, moment, actors[index === 0 ? 1 : 0]));
  for (const actor of actors) {
    if (world.id === 4 && (actor.id === 'richard' || actor.id === 'countess')) {
      actor.inWater = cellAt(world.tiles, Math.floor(actor.x), Math.floor(actor.y))?.kind === 'water';
      refreshLook(actor, world);
    }
  }
}

/** Review pose: a readable three-star angle with the camera already up. */
export function stageCameraShot(session, world) {
  const hero = HERO[world.id];
  const moment = session.story.moments.find((item) => item.id === hero?.moment)
    || session.story.moments.find((item) => item.evidence !== 'AUDIO' && !item.optional)
    || session.story.moments[0];
  if (!moment) return;
  focusMoment(session, world, moment);
  if (hero?.actors) {
    for (const [id, pos] of Object.entries(hero.actors)) {
      const actor = actorById(session, id);
      if (!actor) continue;
      actor.x = pos[0];
      actor.y = pos[1];
      actor.prevX = pos[0];
      actor.prevY = pos[1];
      actor.keyMoment = isPhotoObject(moment) ? null : moment.id;
      actor.inWater = !!hero.water;
      actor.moving = false;
      refreshLook(actor, world);
    }
  }
  const ruby = session.ruby;
  const aim = hero?.actors
    ? {
      x: Object.values(hero.actors).reduce((sum, pos) => sum + pos[0], 0) / Object.keys(hero.actors).length,
      y: Object.values(hero.actors).reduce((sum, pos) => sum + pos[1], 0) / Object.keys(hero.actors).length,
    }
    : subjectPoint(world, moment);
  const spot = hero?.ruby || [aim.x, Math.min(CONFIG.rows - 1.4, aim.y + 3.3)];
  ruby.x = spot[0];
  ruby.y = spot[1];
  ruby.prevX = ruby.x;
  ruby.prevY = ruby.y;
  ruby.vx = 0;
  ruby.vy = 0;
  ruby.hidden = false;
  ruby.aiming = true;
  ruby.stance = 'aim';
  ruby.moving = false;
  ruby.facing = Math.atan2(aim.y - ruby.y, aim.x - ruby.x);
  session.lens.t = world.id === 4 ? 0.2 : 0.32;
  session.lens.mm = Math.round(28 + session.lens.t * 172);
  for (const actor of session.cast) {
    if (actor.keyMoment !== moment.id) continue;
    actor.facing = Math.atan2(ruby.y - actor.y, ruby.x - actor.x);
    actor.baseFacing = actor.facing;
  }
  for (const gag of session.story.gags) gag.active = false;
  for (const actor of session.cast) {
    actor.gag = null;
    if (actor.keyMoment === moment.id) continue;
    actor.bark = '';
    actor.barkLife = 0;
  }
}

function inWaterAt(world, x, y) {
  return cellAt(world.tiles, Math.floor(x), Math.floor(y))?.kind === 'water';
}

function nearestFloor(world, x, y) {
  const col = Math.floor(x);
  const row = Math.floor(y);
  for (let radius = 1; radius <= 6; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
        if (!openCell(world, col + dx, row + dy)) continue;
        return { x: col + dx + 0.5, y: row + dy + 0.5 };
      }
    }
  }
  return { x, y };
}

function nudge(actor, x, y, dt, speed) {
  const dx = x - actor.x;
  const dy = y - actor.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.05) {
    actor.moving = false;
    return true;
  }
  const step = Math.min(dist, speed * dt);
  actor.x += (dx / dist) * step;
  actor.y += (dy / dist) * step;
  actor.facing = Math.atan2(dy, dx);
  actor.moving = true;
  actor.walkPhase = (actor.walkPhase || 0) + dt * 7.2;
  actor.nav = null;
  return false;
}

function goTo(actor, world, x, y, dt, speed) {
  const goalWater = inWaterAt(world, x, y);
  const hereWater = inWaterAt(world, actor.x, actor.y);
  if (hereWater && !goalWater) {
    const out = nearestFloor(world, actor.x, actor.y);
    nudge(actor, out.x, out.y, dt, speed);
    actor.inWater = inWaterAt(world, actor.x, actor.y);
    return false;
  }
  if (goalWater && Math.hypot(actor.x - x, actor.y - y) < 2.4) {
    const done = nudge(actor, x, y, dt, speed);
    actor.inWater = true;
    return done;
  }
  const key = `${Math.round(x * 8)},${Math.round(y * 8)}`;
  ensureDestination(actor, world, x, y, key);
  const state = stepToward(actor, world, dt, speed);
  actor.inWater = inWaterAt(world, actor.x, actor.y);
  return state === 'arrived' && Math.hypot(actor.x - x, actor.y - y) < (goalWater ? 2.4 : 0.42);
}

function sampleMoment(moment, time, lead) {
  if (moment.static) return { phase: 'active', until: 0, marker: false };
  const period = moment.period || 42;
  const duration = moment.duration || 8;
  const t = ((time + (moment.offset || 0)) % period + period) % period;
  if (t < duration) return { phase: 'active', until: 0, marker: false };
  const until = period - t;
  const phase = until <= lead ? 'warn' : 'idle';
  return { phase, until, marker: until <= 3 };
}

function dutyFor(actor, moments) {
  let best = null;
  for (const moment of moments) {
    if (moment.phase === 'idle' || isPhotoObject(moment) && moment.id !== 'licence') continue;
    if (moment.id !== 'licence' && isPhotoObject(moment)) continue;
    if (!involved(actor, moment)) continue;
    if (moment.phase === 'active') return moment;
    if (!best) best = moment;
  }
  return best;
}

function cruise(actor, world, dt) {
  const route = (actor.route || []).filter((point) => point.col !== 2 || point.row !== 2 || !actor.beside);
  if (actor.beside || route.length < 2) return;
  const point = route[actor.routeIndex % route.length];
  const goal = point.enter ? nearestFloor(world, point.col + 0.5, point.row + 0.5) : { x: point.col + 0.5, y: point.row + 0.5 };
  const arrived = goTo(actor, world, goal.x, goal.y, dt, actor.speed || 1.2);
  if (!arrived) {
    actor.storyWait = 0;
    return;
  }
  actor.moving = false;
  actor.storyWait = (actor.storyWait || 0) + dt;
  const wait = point.enter ? (point.wait || 6) : (point.moment ? 0.15 : (point.wait || 0));
  if (actor.storyWait < wait) return;
  actor.storyWait = 0;
  actor.nav = null;
  if (point.enter && actor.respawn) {
    actor.x = actor.respawn.col + 0.5;
    actor.y = actor.respawn.row + 0.5;
    actor.routeIndex = 0;
    return;
  }
  actor.routeIndex = (actor.routeIndex + 1) % route.length;
}

function followHost(actor, session, world, dt) {
  const host = actorById(session, actor.beside);
  if (!host) return;
  goTo(actor, world, host.x - 0.62, host.y + 0.08, dt, (host.speed || 1.2) + 0.05);
  if (Math.hypot(actor.x - host.x, actor.y - host.y) < 1.3 && !actor.keyMoment) {
    actor.facing = host.facing;
  }
}

function syncMoments(story, time) {
  for (const moment of story.moments) {
    const lead = Math.min((moment.period || 42) * 0.4, Math.max(3.2, (moment.duration || 8) * 0.5 + 4));
    const sample = sampleMoment(moment, time, lead);
    moment.phase = sample.phase;
    moment.active = sample.phase === 'active';
    moment.marker = sample.marker;
    moment.until = sample.until;
  }
}

function syncGags(session, dt) {
  for (const actor of session.cast) {
    if (actor.gag) actor.gag = null;
  }
  for (const gag of session.story.gags) {
    gag.t += dt;
    const period = gag.period || 60;
    if (gag.t >= period) gag.t -= period;
    gag.active = gag.t < (gag.duration || 4);
    if (!gag.active) continue;
    const actor = actorById(session, gag.actor);
    if (!actor) continue;
    actor.gag = gag.id;
    actor.gagLabel = gag.label;
    actor.bark = GAG_LINE[gag.id] || gag.label;
    actor.barkLife = Math.max(actor.barkLife || 0, 0.35);
  }
}

/** Move the four leads, pulse the marker, and keep the evidence clock. */
export function updateStory(session, world, dt) {
  const story = session.story;
  if (!story) return;
  story.lineLife = Math.max(0, (story.lineLife || 0) - dt);
  story.exitNag = Math.max(0, (story.exitNag || 0) - dt);
  if (story.exitHot) story.exitBlink = 1;
  else story.exitBlink = Math.max(0, (story.exitBlink || 0) - dt);
  story.exitHot = false;
  syncMoments(story, session.time || 0);
  syncGags(session, dt);
  for (const actor of session.cast) {
    if (!isScripted(actor)) continue;
    actor.prevX = actor.x;
    actor.prevY = actor.y;
    const duty = actor.beside ? null : dutyFor(actor, story.moments);
    const hostDuty = actor.beside ? dutyFor(actorById(session, actor.beside) || actor, story.moments) : null;
    const moment = duty || (hostDuty && involved(actor, hostDuty) ? hostDuty : null);
    if (moment && moment.phase !== 'idle') {
      const group = (moment.actors || []).filter((id) => id);
      const index = Math.max(0, group.indexOf(actor.id));
      const spot = spotFor(actor, moment, index);
      let arrived = goTo(actor, world, spot.x, spot.y, dt, actor.speed || 1.25);
      if (moment.phase === 'active' && actor.nav?.failed) {
        actor.x = spot.x;
        actor.y = spot.y;
        actor.nav = null;
        arrived = true;
      }
      actor.keyMoment = moment.phase === 'active' && (arrived || Math.hypot(actor.x - spot.x, actor.y - spot.y) < 0.8)
        ? moment.id : null;
      if (actor.keyMoment) {
        const partnerId = group.find((id) => id !== actor.id);
        facePair(actor, moment, partnerId ? actorById(session, partnerId) : null);
        actor.moving = false;
      }
    } else if (actor.beside) {
      actor.keyMoment = null;
      followHost(actor, session, world, dt);
    } else {
      actor.keyMoment = null;
      cruise(actor, world, dt);
    }
    if (world.id === 4 && (actor.id === 'richard' || actor.id === 'countess')) refreshLook(actor, world);
  }
}

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

/** Pulsing ◎ three seconds before a key moment, and an amber exit when the album is short. */
export function drawStoryMarks(ctx, session, world, time) {
  const story = session?.story;
  if (!story) return;
  ctx.save();
  for (const moment of story.moments) {
    if (!moment.marker) continue;
    const point = subjectPoint(world, moment);
    const x = point.x * S;
    const y = TOP + point.y * S;
    const pulse = 0.65 + Math.sin((time || 0) * 8) * 0.35;
    ctx.globalAlpha = 0.45 + pulse * 0.55;
    ctx.strokeStyle = '#f7fbff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 28, 11 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y - 28, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.font = '700 10px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(moment.label, x, y - 46);
  }
  if (story.exitBlink > 0.04 && world.exit && !evidenceComplete(session)) {
    const blink = 0.45 + Math.sin((time || 0) * 9) * 0.35;
    const x = world.exit.col * S;
    const y = TOP + world.exit.row * S;
    ctx.globalAlpha = blink;
    ctx.strokeStyle = '#ffb020';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 3, y + 3, S - 6, S - 6);
    ctx.fillStyle = 'rgba(255, 160, 20, 0.18)';
    ctx.fillRect(x, y, S, S);
  }
  ctx.restore();
}

/** Tofu in the earpiece when the stair or the album has something to say. */
export function drawEarpiece(ctx, session) {
  const story = session?.story;
  if (!story?.line || story.lineLife <= 0) return;
  const alpha = Math.min(1, story.lineLife * 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '600 15px Segoe UI, sans-serif';
  const width = Math.min(620, ctx.measureText(story.line).width + 62);
  const x = 16;
  const y = CONFIG.logicalHeight - CONFIG.hudBottom - 36;
  ctx.fillStyle = 'rgba(10, 14, 18, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#7dffa1';
  ctx.beginPath();
  ctx.arc(x + 16, y + 14, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#102018';
  ctx.font = '700 9px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('T', x + 16, y + 14);
  ctx.fillStyle = '#f4f7f2';
  ctx.font = '600 14px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(story.line, x + 32, y + 14);
  ctx.restore();
}
