import { CONFIG } from '../config.js';
import { CHARACTER_LOOKS } from '../render/character-painter.js';
import { cellAt } from './tile-grid.js';

const DIR = {
  east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2,
  'south-east': Math.PI / 4, 'south-west': (Math.PI * 3) / 4,
  'north-east': -Math.PI / 4, 'north-west': (-Math.PI * 3) / 4,
};
const DRESSES = ['#e23b78', '#ff6a3c', '#c456ff', '#ff4f9a', '#ffb03a'];

function routeOf(person) {
  if (person.route?.length) return person.route;
  if (person.path?.length) return person.path;
  if (person.home) return [person.home];
  if (person.col != null) return [{ col: person.col, row: person.row, wait: 0 }];
  return [{ col: 2, row: 2, wait: 0 }];
}

function resolveLook(person) {
  const known = {
    gus: 'gus', marge: 'marge', moose: 'moose', mouse: 'mouse',
    richard: 'richard', countess: 'countess', victoria: 'victoria', nico: 'nico',
    anton: 'chef', maid: 'maid', pierre: 'pierre', brenda: 'brenda',
    hollis: 'hollis', pianist: 'pianist', bartender: 'bartender', butler: 'butler',
    receptionist: 'staff',
  };
  if (known[person.id]) return known[person.id];
  if (person.kind === 'bachelorette') return 'bachelorette';
  if (person.kind === 'bride') return 'brenda';
  if (person.kind === 'bellhop') return 'pierre';
  if (person.kind === 'sleepwalker') return 'hollis';
  if (person.kind === 'pianist') return 'pianist';
  if (person.type === 'security') return 'security';
  if (person.type === 'marge') return 'marge';
  if (person.type === 'bodyguard') return person.name === 'Mouse' ? 'mouse' : 'moose';
  if ((person.name || '').includes('Chef')) return 'chef';
  return 'staff';
}

function speedFor(person, role) {
  if (person.type === 'seated' || person.kind === 'pianist') return 0;
  const guard = CONFIG.guards[person.type];
  if (guard) return guard.walk * (person.walkScale || 1);
  if (person.kind === 'sleepwalker') return 0.85;
  if (person.kind === 'bachelorette') return 0.55;
  if (role === 'target') return 1.25;
  return 1.15;
}

function makeActor(person, role) {
  const route = routeOf(person);
  const start = route[0];
  const look = resolveLook(person);
  const preset = CHARACTER_LOOKS[look] || {};
  const x = start.col + 0.5;
  const y = start.row + 0.5;
  const facing = DIR[person.facing] ?? 0;
  const dressIndex = Number(String(person.id || '').replace(/\D/g, '')) || 1;
  return {
    id: person.id,
    name: person.name || person.id,
    role,
    type: person.type || person.kind || role,
    look,
    x, y, prevX: x, prevY: y,
    facing,
    baseFacing: facing,
    walkPhase: (person.id || '').length * 0.7,
    moving: false,
    seated: person.type === 'seated' || person.kind === 'pianist' || person.id === 'pianist',
    scale: preset.scale || 1,
    route,
    routeIndex: 0,
    waitLeft: 0,
    speed: speedFor(person, role),
    turnPeriod: person.turnPeriod || 0,
    turnClock: 0,
    scan: person.scan || 0,
    suspicion: 0,
    icon: null,
    iconPop: 1,
    fade: 1,
    inWater: !!person.inWater,
    pocket: person.pocket || null,
    beside: person.beside || null,
    respawn: person.respawn || null,
    age: 0,
    aiming: false,
    stance: 'walk',
    dress: person.kind === 'bachelorette' ? DRESSES[(dressIndex - 1) % DRESSES.length] : null,
    coneDeg: person.torch?.coneDeg || person.cone || 0,
    sightRange: person.torch?.range || person.range || 0,
    torch: person.torch || null,
    lookEvery: person.lookEvery || 0,
    lookFor: person.lookFor || 0,
    reports: person.reports !== false,
  };
}

/** Used when an alert calls someone who was waiting offstage (Marge in the suite). */
export function spawnCastMember(person, role, world) {
  const actor = makeActor(person, role);
  refreshLook(actor, world);
  return actor;
}

function placeBeside(actor, host, world) {
  const options = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1]];
  for (const [dx, dy] of options) {
    const x = host.x + dx;
    const y = host.y + dy;
    const cell = cellAt(world.tiles, Math.floor(x), Math.floor(y));
    if (!cell || cell.blocksMove) continue;
    actor.x = x;
    actor.y = y;
    actor.prevX = x;
    actor.prevY = y;
    return;
  }
}

/** Guards, targets and comic NPCs standing on their first waypoint. */
export function createCast(world) {
  const actors = [];
  for (const guard of world.guards ?? []) {
    if (guard.activeWhen) continue;
    actors.push(makeActor(guard, 'guard'));
  }
  const beside = [];
  for (const target of world.targets ?? []) {
    if (!target.path && !target.home && target.beside) {
      beside.push(target);
      continue;
    }
    actors.push(makeActor(target, 'target'));
  }
  for (const target of beside) {
    const actor = makeActor({ ...target, col: 2, row: 2 }, 'target');
    const host = actors.find((item) => item.id === target.beside);
    if (host) placeBeside(actor, host, world);
    actors.push(actor);
  }
  for (const npc of world.npcs ?? []) actors.push(makeActor(npc, 'npc'));
  if (world.id === 6) {
    const richard = actors.find((actor) => actor.id === 'richard');
    if (richard) richard.seated = true;
  }
  for (const actor of actors) refreshLook(actor, world);
  return actors;
}

export function refreshLook(actor, world) {
  if (actor.id === 'countess' && world.id === 4) {
    actor.look = actor.inWater ? 'countess-swim' : 'countess-robe';
  }
  if (actor.id === 'richard' && world.id === 4) actor.look = 'richard-swim';
}

function stepActor(actor, dt) {
  actor.age += dt;
  if (actor.scan) {
    const sweep = (actor.scan * Math.PI) / 180;
    actor.facing = actor.baseFacing + Math.sin(actor.age * 0.7) * sweep;
  }
  if (actor.turnPeriod) {
    actor.turnClock += dt;
    if (actor.turnClock >= actor.turnPeriod) {
      actor.turnClock = 0;
      actor.baseFacing += Math.PI;
      actor.facing = actor.baseFacing;
    }
  }
  if (actor.seated || actor.speed <= 0 || actor.route.length < 2) {
    actor.moving = false;
    return;
  }
  if (actor.waitLeft > 0) {
    actor.waitLeft -= dt;
    actor.moving = false;
    return;
  }
  const point = actor.route[actor.routeIndex];
  const tx = point.col + 0.5;
  const ty = point.row + 0.5;
  const dx = tx - actor.x;
  const dy = ty - actor.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.06) {
    actor.x = tx;
    actor.y = ty;
    actor.waitLeft = point.wait || 0;
    actor.routeIndex = (actor.routeIndex + 1) % actor.route.length;
    actor.moving = false;
    return;
  }
  const step = Math.min(dist, actor.speed * dt);
  actor.x += (dx / dist) * step;
  actor.y += (dy / dist) * step;
  if (!actor.scan) actor.facing = Math.atan2(dy, dx);
  actor.moving = true;
  actor.walkPhase += dt * 7.4;
}

/** Simple waypoint following. Scripted routes are allowed to cross their own marks. */
export function updateRoutes(actors, world, dt) {
  for (const actor of actors) {
    if (actor.mind === 'guard' || actor.role === 'guard') continue;
    if (actor.evac) {
      actor.prevX = actor.x;
      actor.prevY = actor.y;
      actor.age += dt;
      continue;
    }
    if (actor.role === 'target' && (actor.id === 'richard' || actor.id === 'countess' || actor.id === 'victoria' || actor.id === 'nico')) continue;
    actor.prevX = actor.x;
    actor.prevY = actor.y;
    stepActor(actor, dt);
    const cell = cellAt(world.tiles, Math.floor(actor.x), Math.floor(actor.y));
    if (!(actor.id === 'richard' && world.id === 4)) actor.inWater = cell?.kind === 'water';
    refreshLook(actor, world);
  }
}
