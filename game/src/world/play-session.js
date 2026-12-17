import { CONFIG } from '../config.js';
import { createRuby } from '../player/ruby-controller.js';
import { updateRuby } from '../player/ruby-controller.js';
import { createDisguise, updateDisguise } from '../player/disguise.js';
import { createDoorState, updateDoors } from './doors-and-keycards.js';
import { createHidingSpots, updateHiding } from './hiding-spots.js';
import { createCast, updateRoutes } from './actor-roster.js';

function applyWalkPose(session) {
  const guard = session.cast.find((actor) => actor.look === 'security')
    || session.cast.find((actor) => actor.role === 'guard');
  if (!guard) return;
  const ruby = session.ruby;
  ruby.x = guard.x + 1.65;
  ruby.y = guard.y;
  ruby.prevX = ruby.x;
  ruby.prevY = ruby.y;
  ruby.facing = 0;
  ruby.walkPhase = Math.PI * 0.5;
  ruby.moving = true;
  ruby.stance = 'walk';
  guard.facing = 0;
  guard.baseFacing = 0;
  guard.icon = '?';
  guard.suspicion = 0.48;
  guard.iconPop = 1;
  const px = ((ruby.x + guard.x) / 2) * CONFIG.tileSize;
  const py = CONFIG.hudTop + ((ruby.y + guard.y) / 2) * CONFIG.tileSize;
  session.zoom = { x: px, y: py, cx: 640, cy: 420, scale: 4.15 };
}

/** Ruby, the cast, doors, hiding spots and the disguise, for one loaded level. */
export function createPlaySession(world, save, pose) {
  const ruby = createRuby(world);
  const session = {
    ruby,
    disguise: createDisguise(world, ruby, save),
    doors: createDoorState(world),
    hiding: createHidingSpots(world),
    cast: createCast(world),
    interact: { used: false },
    prompt: '',
    pose: pose || '',
    zoom: null,
  };
  if (pose === 'walk') applyWalkPose(session);
  return session;
}

export function updatePlaySession(session, input, world, save, dt) {
  session.interact.used = false;
  updateRuby(session, input, world, dt);
  updateHiding(session, input, world, dt);
  updateDoors(session, input, world, dt);
  updateDisguise(session, input, world, save);
  updateRoutes(session.cast, world, dt);
  session.prompt = session.hiding.hint || session.disguise.hint || session.doors.hint || '';
}
