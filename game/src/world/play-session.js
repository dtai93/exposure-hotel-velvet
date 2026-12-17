import { CONFIG } from '../config.js';
import { refreshGuardVision, updateGuardMinds } from '../ai/guard-brain.js';
import { updateCameraCone } from '../ai/vision-cone.js';
import { createDisguise, updateDisguise } from '../player/disguise.js';
import { createRuby, updateRuby } from '../player/ruby-controller.js';
import { createFollowCamera, snapFollowCamera, updateFollowCamera } from '../render/follow-camera.js';
import { createCast, updateRoutes } from './actor-roster.js';
import { createDoorState, updateDoors } from './doors-and-keycards.js';
import { createHidingSpots, updateHiding } from './hiding-spots.js';
import { cellAt } from './tile-grid.js';

function placeRuby(session, x, y) {
  const ruby = session.ruby;
  ruby.x = x;
  ruby.y = y;
  ruby.prevX = x;
  ruby.prevY = y;
  ruby.vx = 0;
  ruby.vy = 0;
}

function applyWalkPose(session) {
  const guard = session.cast.find((actor) => actor.look === 'security')
    || session.cast.find((actor) => actor.role === 'guard');
  if (!guard) return;
  const ruby = session.ruby;
  placeRuby(session, guard.x + 1.65, guard.y);
  ruby.facing = 0;
  ruby.walkPhase = Math.PI * 0.5;
  ruby.moving = true;
  ruby.stance = 'walk';
  ruby.aiming = false;
  guard.facing = 0;
  guard.baseFacing = 0;
  guard.icon = '?';
  guard.suspicion = 0.48;
  guard.iconPop = 1;
  guard.state = 'SUSPICIOUS';
}

function applyAimPose(session, world) {
  const guard = session.cast.find((actor) => actor.type === 'security' && (actor.route?.length || 0) > 1)
    || session.cast.find((actor) => actor.mind === 'guard' && actor.type !== 'staff');
  if (!guard) return;
  let x = guard.x - 4.2;
  let y = guard.y;
  const cell = cellAt(world.tiles, Math.floor(x), Math.floor(y));
  if (!cell || cell.blocksMove) {
    x = guard.x;
    y = guard.y + 3.1;
  }
  placeRuby(session, x, y);
  const ruby = session.ruby;
  ruby.facing = Math.atan2(guard.y - y, guard.x - x);
  ruby.aiming = true;
  ruby.stance = 'sneak';
  ruby.moving = false;
  ruby.walkPhase = 0;
  session.lens.t = 0.28;
  session.lens.mm = Math.round(28 + session.lens.t * 172);
}

function decayJuice(session, dt) {
  if (session.shake > 0) session.shake = Math.max(0, session.shake - dt);
  if (session.vignette > 0) session.vignette = Math.max(0, session.vignette - dt * 1.4);
  if (session.slow > 0) session.slow = Math.max(0, session.slow - dt);
  if (session.nearMiss > 0) session.nearMiss = Math.max(0, session.nearMiss - dt);
}

function zoomLens(session, input) {
  if (!input.mouse.wheel) return;
  const next = Math.max(0, Math.min(1, session.lens.t - input.mouse.wheel * 0.08));
  session.lens.t = next;
  session.lens.mm = Math.round(28 + next * (200 - 28));
}

/** Ruby, the cast, doors, hiding spots, guards and the follow camera. */
export function createPlaySession(world, save, pose, view) {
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
    lens: { t: 0, mm: 28 },
    alertLevel: 0,
    alertStrikes: 0,
    shake: 0,
    vignette: 0,
    slow: 0,
    nearMiss: 0,
    busted: null,
    clickLatch: false,
  };
  session.camera = createFollowCamera(session, view);
  return session;
}

export function restartPlaySession(session, world, save) {
  const pose = session.pose;
  const view = session.camera?.lockedOverview ? 'overview' : '';
  const fresh = createPlaySession(world, save, pose, view);
  for (const key of Object.keys(session)) delete session[key];
  Object.assign(session, fresh);
}

export function updatePlaySession(session, input, world, save, dt) {
  const real = dt;
  if (session.busted) {
    decayJuice(session, real);
    const click = input.mouse.left && !session.clickLatch;
    session.clickLatch = input.mouse.left;
    if (input.pressed('KeyR') || input.pressed('Space') || click) restartPlaySession(session, world, save);
    return;
  }
  session.clickLatch = input.mouse.left;
  if (session.slow > 0) dt = real * 0.6;
  session.interact.used = false;
  zoomLens(session, input);
  updateRuby(session, input, world, dt);
  updateHiding(session, input, world, dt);
  updateDoors(session, input, world, dt);
  updateDisguise(session, input, world, save);
  updateRoutes(session.cast, world, dt);
  updateGuardMinds(session, world, dt);
  updateCameraCone(session.ruby, world.tiles, session.lens.t);
  updateFollowCamera(session.camera, session, input, real);
  decayJuice(session, real);
  session.prompt = session.hiding.hint || session.disguise.hint || session.doors.hint || '';
}

/** Review shots: run the patrols, then optionally restage Ruby for a readable frame. */
export function fastForwardReview(session, input, world, save, seconds) {
  const step = 1 / 60;
  const frames = Math.round(seconds * 60);
  for (let i = 0; i < frames; i += 1) updatePlaySession(session, input, world, save, step);
  if (session.busted) restartPlaySession(session, world, save);
  if (session.pose === 'walk') applyWalkPose(session);
  if (session.pose === 'aim') applyAimPose(session, world);
  if (session.pose) {
    refreshGuardVision(session, world);
    updateCameraCone(session.ruby, world.tiles, session.lens.t);
    snapFollowCamera(session.camera, session);
  }
}
