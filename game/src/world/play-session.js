import { noteEvidencePhoto, registerNearMiss, restoreCheckpoint, syncAlertLevel, tickAlertJuice } from '../ai/alert-network.js';
import { createCameras, updateCameras } from '../ai/cctv-camera.js';
import { refreshGuardVision, updateGuardMinds } from '../ai/guard-brain.js';
import { profileFor } from '../ai/guard-types.js';
import { createHearing, emitCoinClink, emitFlashBurst, updateHearing } from '../ai/hearing-and-noise.js';
import { tickPatrol, findPath } from '../ai/patrol-routes.js';
import { refreshForecastCache } from '../ai/patrol-forecast.js';
import { castCone, segmentHitsBlocker, sightOnRuby, updateCameraCone } from '../ai/vision-cone.js';
import { createPhotography, pinAim, updatePhotography } from '../player/camera-photography.js';
import { refreshPreview } from '../player/photo-scoring.js';
import { createDisguise, updateDisguise } from '../player/disguise.js';
import { createGadgets, updateGadgets } from '../player/gadgets.js';
import { createRuby, updateRuby } from '../player/ruby-controller.js';
import { createEarpiece, updateEarpiece } from '../story/earpiece-tofu.js';
import { updateNpcGags } from '../story/npc-gags.js';
import { CONFIG } from '../config.js';
import { difficultyNow } from '../core/difficulty.js';
import { BLACKOUT_RADIUS, createBlackoutKit, pocketLabel, publishBlackouts, updateBlackouts } from '../systems/lamp-blackout.js';
import { createFollowCamera, placeFollowCamera, snapFollowCamera, updateFollowCamera, worldToScreen } from '../render/follow-camera.js';
import { holdFloorIntro, showFloorIntroBanner } from '../ui/floor-intro-banner.js';
import { bootReadableUi, tickReadableUi } from '../ui/world-labels.js';
import { refreshNextMoves } from '../ui/next-move-advisor.js';
import { watchTickerEvents } from '../ui/event-ticker.js';
import { updateDetectionRecovery } from '../ui/detection-recovery.js';
import { createCast, updateRoutes } from './actor-roster.js';
import { createStory, stageCameraShot, updateStory } from '../story/targets-and-moments.js';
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
  placeRuby(session, guard.x + 1.7, guard.y + 0.05);
  ruby.facing = 0;
  ruby.walkPhase = Math.PI * 0.5;
  ruby.moving = true;
  ruby.stance = 'walk';
  ruby.aiming = false;
  guard.facing = 0;
  guard.baseFacing = 0;
  guard.moving = true;
  guard.walkPhase = 0.35;
  guard.icon = '?';
  guard.suspicion = 0.48;
  guard.iconPop = 1;
  guard.state = 'SUSPICIOUS';
}

function park(actor, x, y, facing, moving) {
  if (!actor) return;
  actor.x = x;
  actor.y = y;
  actor.prevX = x;
  actor.prevY = y;
  actor.facing = facing;
  actor.baseFacing = facing;
  actor.moving = !!moving;
  actor.scan = 0;
  actor.walkPhase = moving ? 1.1 + (x % 1) : actor.walkPhase || 0;
  actor.icon = null;
  actor.suspicion = 0;
  actor.bark = '';
  actor.barkLife = 0;
}

function openSpot(world, x, y) {
  const cell = cellAt(world.tiles, Math.floor(x), Math.floor(y));
  return !!(cell && !cell.blocksMove);
}

function applyPhotoPose(session, world) {
  const target = session.cast.find((actor) => actor.id === 'countess')
    || session.cast.find((actor) => actor.role === 'target');
  if (!target) return;
  const ruby = session.ruby;
  if (world.id === 2) {
    park(target, 33.15, 3.55, Math.PI / 2, false);
    park(session.cast.find((actor) => actor.id === 'richard'), 31.65, 3.4, Math.PI / 2, false);
    placeRuby(session, 32.45, 6.2);
  } else {
    const options = [[0, 3.1], [0, -3.1], [3.1, 0], [-3.1, 0]];
    let spot = { x: target.x, y: target.y + 3.1 };
    for (const [dx, dy] of options) {
      if (openSpot(world, target.x + dx, target.y + dy)) {
        spot = { x: target.x + dx, y: target.y + dy };
        break;
      }
    }
    placeRuby(session, spot.x, spot.y);
    target.facing = Math.atan2(ruby.y - target.y, ruby.x - target.x);
    target.baseFacing = target.facing;
  }
  ruby.facing = Math.atan2(target.y - ruby.y, target.x - ruby.x);
  ruby.aiming = true;
  ruby.stance = 'aim';
  ruby.moving = false;
  ruby.walkPhase = 0;
  session.lens.t = 0.42;
  session.lens.mm = Math.round(28 + session.lens.t * 172);
}

function applyBarPose(session) {
  const byId = (id) => session.cast.find((actor) => actor.id === id);
  park(byId('richard'), 31.55, 3.4, -Math.PI / 2, false);
  park(byId('countess'), 33.25, 3.65, Math.PI, false);
  park(byId('pierre'), 30.05, 4.55, -Math.PI / 2, true);
  park(byId('mouse'), 35.15, 4.45, Math.PI, false);
  const ruby = session.ruby;
  placeRuby(session, 32.35, 5.55);
  ruby.facing = -Math.PI / 2;
  ruby.moving = true;
  ruby.walkPhase = 1.35;
  ruby.stance = 'walk';
  ruby.aiming = false;
}

function applyDisguisePose(session) {
  const ruby = session.ruby;
  ruby.disguised = true;
  ruby.look = 'ruby-uniform';
  const maid = session.cast.find((actor) => actor.id === 'maid' || actor.look === 'maid');
  const guard = session.cast.find((actor) => actor.look === 'security');
  if (maid) {
    placeRuby(session, maid.x + 1.35, maid.y + 0.1);
    ruby.facing = maid.facing || 0;
    maid.moving = true;
    maid.walkPhase = 0.4;
  }
  ruby.moving = true;
  ruby.walkPhase = Math.PI * 0.5;
  ruby.stance = 'walk';
  ruby.aiming = false;
  if (guard && maid) {
    guard.facing = Math.atan2(maid.y - guard.y, maid.x - guard.x);
    guard.baseFacing = guard.facing;
    guard.scan = 0;
  }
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
    levelId: world.id,
    shiftId: world.shiftId || 'evening',
    wingId: world.wingId || 'main',
    hourId: world.hourId || 'checkin',
    nightId: world.nightId || 'opening',
    missionKey: world.missionKey || '',
    missionSpec: world.legacy
      ? 'evening'
      : `${world.wingId || 'main'}:${world.hourId || 'checkin'}:${world.nightId || 'opening'}`,
    legacy: !!world.legacy,
    time: 0,
    hearing: createHearing(world),
    cameras: createCameras(world),
    gadgets: createGadgets(world),
    blackout: createBlackoutKit(),
    blackoutPockets: [],
    earpiece: createEarpiece(world),
    story: createStory(world),
    photo: createPhotography(),
    radioLines: [],
    stats: { nearMisses: 0, alerts: 0, closestCall: null },
    masked: 0,
  };
  session.noteEvidence = (id) => noteEvidencePhoto(session, id);
  publishBlackouts([]);
  session.camera = createFollowCamera(session, view);
  bootReadableUi(session, world);
  return session;
}

export function restartPlaySession(session, world, save) {
  const pose = session.pose;
  const view = session.camera?.lockedOverview ? 'overview' : '';
  const smoke = session.smoke;
  const fresh = createPlaySession(world, save, pose, view);
  for (const key of Object.keys(session)) delete session[key];
  Object.assign(session, fresh);
  session.smoke = smoke;
}

/**
 * Closest call: the nearest Ruby skirted a guard's vision-cone edge
 * while moving unseen. Only sustained outside-cone proximity counts
 * (outside that cone continuously for at least a second), so the
 * entry/exit crossing itself never reads as 0.0; walls excluded.
 */
function trackClosestCall(session, world) {
  const ruby = session.ruby;
  if (!ruby || ruby.hidden || session.busted) return;
  if (!session.stats) session.stats = { nearMisses: 0, alerts: 0, closestCall: null };
  const outsideTicks = session.stats._outsideTicks || (session.stats._outsideTicks = {});
  for (const guard of session.cast || []) {
    if (guard.mind !== 'guard' || guard.x == null) continue;
    const profile = profileFor(guard);
    const dazzled = guard.dazzled > 0;
    const range = profile.range * (guard.raised > 0 ? 1.1 : 1) * (dazzled ? 0.45 : 1);
    const dx = ruby.x - guard.x;
    const dy = ruby.y - guard.y;
    const dist = Math.hypot(dx, dy);
    let diff = Math.atan2(dy, dx) - (guard.facing || 0);
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const half = ((profile.cone * Math.PI) / 180) * (dazzled ? 0.6 : 1) / 2;
    const adiff = Math.abs(diff);
    const outside = adiff > half || dist > range;
    if (!outside || dist < 0.08 || dist > range + 1.5) {
      outsideTicks[guard.id] = 0;
      continue;
    }
    outsideTicks[guard.id] = (outsideTicks[guard.id] || 0) + 1;
    if (outsideTicks[guard.id] < 60 || !ruby.moving) continue;
    const along = dist * Math.cos(adiff - half);
    const edge = adiff > half
      ? (along <= range ? dist * Math.sin(adiff - half)
        : Math.hypot(dist - range, dist * Math.sin(adiff - half)))
      : dist - range;
    const prev = session.stats.closestCall;
    if (prev && edge >= prev.tiles) continue;
    if (segmentHitsBlocker(world.tiles, guard.x, guard.y, ruby.x, ruby.y)) continue;
    session.stats.closestCall = {
      tiles: Math.round(edge * 100) / 100,
      guard: guard.name || guard.id,
    };
  }
}

export function updatePlaySession(session, input, world, save, dt) {
  const real = dt;
  if (session.busted) {
    decayJuice(session, real);
    tickAlertJuice(session, real);
    const click = input.mouse.left && !session.clickLatch;
    session.clickLatch = input.mouse.left;
    const retry = input.pressed('KeyR') || input.pressed('Space') || click;
    if (retry) {
      const full = input.held('ShiftLeft') || input.held('ShiftRight');
      if (!full && session.checkpoint) restoreCheckpoint(session);
      else restartPlaySession(session, world, save);
    }
    return;
  }
  session.clickLatch = input.mouse.left;
  if (session.slow > 0) dt = real * 0.6;
  session.time = (session.time || 0) + dt;
  if (difficultyNow().strictPar && !session.shotScene && !session.smoke && world?.parSeconds > 0 && session.time > world.parSeconds) {
    session.busted = {
      by: 'The clock',
      line: 'Iron Film. Past par. The night is over.',
    };
    return;
  }
  session.interact.used = false;
  updateRuby(session, input, world, dt);
  updateGadgets(session, input, world, dt);
  updateHiding(session, input, world, dt);
  updateDoors(session, input, world, dt);
  updateDisguise(session, input, world, save);
  updateBlackouts(session, input, world, dt);
  updateStory(session, world, dt);
  updateRoutes(session.cast, world, dt);
  updateCameras(session, world, dt);
  updatePhotography(session, input, world, dt);
  if (session.intelPending?.length && !session.busted) {
    const ready = session.intelPending.filter((p) => (session.time || 0) >= p.at);
    if (ready.length) {
      session.intel = session.intel || {};
      for (const p of ready) session.intel[p.kind] = true;
      session.intelPending = session.intelPending.filter((p) => (session.time || 0) < p.at);
      session.forecast = null;
    }
  }
  updateGuardMinds(session, world, dt);
  trackClosestCall(session, world);
  refreshForecastCache(session, world, dt);
  refreshNextMoves(session, world, dt);
  watchTickerEvents(session, world);
  updateDetectionRecovery(session, world, dt);
  updateHearing(session, world, dt);
  updateNpcGags(session, world, dt);
  updateEarpiece(session, world, input, dt);
  syncAlertLevel(session, session.cast.filter((actor) => actor.mind === 'guard'));
  updateFollowCamera(session.camera, session, input, real);
  decayJuice(session, real);
  tickAlertJuice(session, real);
  session.prompt = session.hiding.hint || session.disguise.hint || session.doors.hint || session.gadgets?.hint || session.blackout?.hint || '';
  tickReadableUi(session, input, world, save, real);
}

/** Review shots: run the patrols, then optionally restage Ruby for a readable frame. */
export function fastForwardReview(session, input, world, save, seconds) {
  const step = 1 / 60;
  const frames = Math.round(seconds * 60);
  for (let i = 0; i < frames; i += 1) updatePlaySession(session, input, world, save, step);
  if (session.busted) restartPlaySession(session, world, save);
  if (session.pose === 'walk') applyWalkPose(session);
  if (session.pose === 'aim') applyAimPose(session, world);
  if (session.pose === 'bar') applyBarPose(session);
  if (session.pose === 'disguise') applyDisguisePose(session);
  if (session.pose) {
    refreshGuardVision(session, world);
    if (session.busted) session.busted = null;
    if (session.pose === 'photo' || session.pose === 'shot') stageCameraShot(session, world);
    updateCameraCone(session.ruby, world.tiles, session.lens.t);
    if (session.pose === 'walk') applyWalkPose(session);
    snapFollowCamera(session.camera, session);
    if (session.ruby?.aiming) {
      refreshPreview(session, world);
      pinAim(session);
    }
  }
}

function guardTagFits(session, guard, x, y) {
  if (guard.mind !== 'guard' || guard.x == null) return false;
  if (Math.hypot(guard.x - x, guard.y - y) > 9) return false;
  const point = worldToScreen(session.camera, guard.x * CONFIG.tileSize, CONFIG.hudTop + guard.y * CONFIG.tileSize);
  return point.x > 160 && point.x < 980 && point.y > 170 && point.y < 700;
}

/** Walk patrols until three guard tags would sit in the safe rect. */
function advancePatrols(session, world, x, y) {
  const guards = (session.cast || []).filter((actor) => actor.mind === 'guard' && (actor.route || []).length >= 2);
  const step = 0.25;
  for (let t = 0; t < 700; t += step) {
    for (const guard of guards) {
      guard.age = (guard.age || 0) + step;
      tickPatrol(guard, world, step, guard.walkSpeed || 1.6);
    }
    let ready = 0;
    for (const guard of session.cast || []) if (guardTagFits(session, guard, x, y)) ready += 1;
    if (ready >= 3) return;
  }
}

function coneSpec(guard) {
  const profile = profileFor(guard);
  const dazzled = (guard.dazzled || 0) > 0;
  const range = profile.range * (guard.raised > 0 ? 1.1 : 1) * (dazzled ? 0.45 : 1);
  const angle = ((profile.cone || 70) * Math.PI) / 180 * (dazzled ? 0.6 : 1);
  return { range, angle };
}

function writeGuardCone(guard, world) {
  const { range, angle } = coneSpec(guard);
  const cone = castCone(world.tiles, guard.x, guard.y, guard.facing || 0, angle, range);
  cone.kind = 'vision';
  cone.range = range;
  guard.cone = cone;
  return { range, angle };
}

/** Point the staged flash at Marge and keep Ruby outside every live cone. */
function stageFlashGambit(session, world) {
  const ruby = session.ruby;
  const marge = session.cast.find((actor) => actor.id === 'marge');
  if (!marge) return;
  const margeX = 15.35;
  const margeY = 9.65;
  placeRuby(session, 10.15, 10.35);
  park(marge, margeX, margeY, Math.PI, false);
  marge.mind = 'guard';
  marge.state = 'PATROL';
  const aim = Math.atan2(margeY - ruby.y, margeX - ruby.x);
  ruby.facing = aim;
  ruby.aiming = true;
  ruby.stance = 'aim';
  marge.facing = Math.atan2(ruby.y - margeY, ruby.x - margeX);
  marge.baseFacing = marge.facing;
  if (session.photo) {
    session.photo.raise = 1;
    session.photo.flashOn = false;
    session.photo.flashCooldown = CONFIG.camera.flashCooldownSeconds;
    session.photo.lamp = 0.15;
  }
  emitFlashBurst(session, world, ruby.x, ruby.y, {
    angle: aim,
    halfRad: (CONFIG.camera.coneDegWide * Math.PI) / 360,
    range: CONFIG.camera.rangeTilesWide,
  });
  session.flash = 0.25;
  if (session.hearing) {
    session.hearing.rings = (session.hearing.rings || []).filter((ring) => ring.kind !== 'flash');
  }
  for (const actor of session.cast) {
    actor.bark = '';
    actor.barkLife = 0;
  }
  updateCameraCone(ruby, world.tiles, 0);
  refreshGuardVision(session, world);
  for (let step = 0; step < 6; step += 1) {
    const spec = coneSpec(marge);
    if (!sightOnRuby(world.tiles, marge, ruby, spec.angle, spec.range).hit) break;
    const dx = ruby.x - marge.x;
    const dy = ruby.y - marge.y;
    const len = Math.hypot(dx, dy) || 1;
    placeRuby(session, ruby.x + (dx / len) * 0.42, ruby.y + (dy / len) * 0.42);
  }
  ruby.facing = Math.atan2(marge.y - ruby.y, marge.x - ruby.x);
  ruby.aimCone = null;
  updateCameraCone(ruby, world.tiles, 0);
  for (const guard of session.cast) {
    if (guard.mind !== 'guard' || guard === marge || guard.looking === false) continue;
    let spec = writeGuardCone(guard, world);
    if (sightOnRuby(world.tiles, guard, ruby, spec.angle, spec.range).hit) {
      guard.facing = Math.atan2(guard.y - ruby.y, guard.x - ruby.x);
      guard.baseFacing = guard.facing;
      for (let turn = 0; turn < 4; turn += 1) {
        spec = writeGuardCone(guard, world);
        if (!sightOnRuby(world.tiles, guard, ruby, spec.angle, spec.range).hit) break;
        guard.facing += 0.7;
      }
    }
    spec = coneSpec(guard);
    guard.exposed = sightOnRuby(world.tiles, guard, ruby, spec.angle, spec.range).hit;
  }
  let margeSpec = writeGuardCone(marge, world);
  for (let turn = 0; turn < 4; turn += 1) {
    if (!sightOnRuby(world.tiles, marge, ruby, margeSpec.angle, margeSpec.range).hit) break;
    marge.facing += 0.55;
    marge.baseFacing = marge.facing;
    margeSpec = writeGuardCone(marge, world);
  }
  marge.exposed = sightOnRuby(world.tiles, marge, ruby, margeSpec.angle, margeSpec.range).hit;
  session.busted = null;
  session.vignette = 0;
  session.nearMiss = 0;
  session.shake = 0;
  // Visible sound cue: a real coin clink west of Ruby. updateHearing
  // resolves the ring through the normal path, so the nearest guard
  // (Receptionist) genuinely turns to investigate the noise.
  emitCoinClink(session, 4.95, 13.8);
  updateHearing(session, world, 0.3);
  refreshForecastCache(session, world, 1);
  refreshNextMoves(session, world, 1);
}

function poseLobby(session, tactical, world) {
  session.poseLock = false;
  const ruby = session.ruby;
  showFloorIntroBanner(session.levelId || 2, 999, 0, null);
  holdFloorIntro(false);
  placeRuby(session, 8.4, 13.55);
  ruby.hidden = false;
  ruby.fade = 1;
  ruby.aiming = false;
  ruby.moving = false;
  ruby.vx = 0;
  ruby.vy = 0;
  ruby.stance = 'sneak';
  ruby.facing = -Math.PI / 2;
  session.shotScene = false;
  if (tactical) {
    placeFollowCamera(session.camera, 20 * CONFIG.tileSize, CONFIG.hudTop + 11 * CONFIG.tileSize, 1, 1);
    if (world) stageFlashGambit(session, world);
  } else snapFollowCamera(session.camera, session);
}

function poseCover(session, world) {
  session.poseLock = false;
  const ruby = session.ruby;
  const x = 29.4;
  const y = 14.6;
  placeFollowCamera(
    session.camera,
    28.5 * CONFIG.tileSize,
    CONFIG.hudTop + 9.5 * CONFIG.tileSize,
    1.3,
    0,
  );
  advancePatrols(session, world, x, y);
  placeRuby(session, x, y);
  ruby.hidden = false;
  ruby.hideSpot = null;
  ruby.fade = 1;
  ruby.stance = 'sneak';
  ruby.moving = false;
  ruby.aiming = true;
  ruby.vx = 0;
  ruby.vy = 0;
  ruby.facing = Math.atan2(8 - y, 37 - x);
  session.lens.t = 0;
  session.lens.mm = 28;
  if (session.photo) session.photo.raise = 1;
  session.shotScene = true;
  holdFloorIntro(false);
  showFloorIntroBanner(world.id, 999, 0, world);
  updateCameraCone(ruby, world.tiles, 0);
  refreshPreview(session, world);
}

/** Review frame: Ruby sneaking in shadow behind cover, between guards, with the exit route shown. */
function poseSneak(session, world) {
  session.poseLock = false;
  const ruby = session.ruby;
  const byId = (id) => session.cast.find((actor) => actor.id === id);
  const rx = 32.15;
  const ry = 6.35;

  placeRuby(session, rx, ry);
  ruby.hidden = false;
  ruby.hideSpot = null;
  ruby.fade = 1;
  ruby.stance = 'sneak';
  ruby.moving = true;
  ruby.walkPhase = 1.3;
  ruby.aiming = false;
  ruby.aimCone = null;
  ruby.vx = 0;
  ruby.vy = 0;
  ruby.facing = 0;
  ruby.inShadow = true;
  ruby.shadowChip = 0;
  session.lens.t = 0;
  session.lens.mm = 28;
  if (session.photo) {
    session.photo.raise = 0;
    session.photo.flashOn = false;
  }
  session.shotScene = false;
  session.watchOn = true;
  session.alertLevel = 0;
  session.alertStrikes = 0;
  session.busted = null;
  session.vignette = 0;
  session.shake = 0;

  const sal = byId('g2');
  const mouse = byId('mouse');
  const marge = byId('marge');
  park(sal, 29.35, 6.25, 0, false);
  // Mouse lost her and is looking the wrong way (south-east), which is
  // what makes the advisor's WAIT window genuinely safe on the cover.
  park(mouse, 33.95, 3.35, Math.PI / 3, false);
  park(marge, 37.25, 4.35, Math.PI * 0.88, false);
  const pianist = byId('pianist');
  if (pianist) park(pianist, 4.5, 12.5, 0, false);
  for (const actor of session.cast) {
    actor.bark = '';
    actor.barkLife = 0;
  }
  session.reviewHold = null;

  // Centre east of the normal clamp so the EXIT sign lands left of THE WATCH
  // panel (x 1016) instead of under it; the panel covers the void past the map.
  const centerX = 33.5 * CONFIG.tileSize;
  const centerY = CONFIG.hudTop + ry * CONFIG.tileSize;
  placeFollowCamera(session.camera, centerX, centerY, 2, 0, { staged: true });
  session.forecast = null;
  refreshForecastCache(session, world, 1);
  session.nextMove = null;
  refreshNextMoves(session, world, 1);
  refreshGuardVision(session, world);

  const calm = (guard) => {
    if (!guard) return;
    guard.state = 'PATROL';
    guard.suspicion = 0;
    guard.icon = null;
    guard.iconPop = 1;
    guard.exposed = false;
    guard.wasInCone = false;
    guard.bark = '';
    guard.barkLife = 0;
    guard.stimulus = null;
    guard.moving = false;
  };
  calm(sal);
  calm(mouse);
  calm(marge);
  if (mouse) {
    // Authentic recoverable near miss: Mouse's suspicion peaked past the
    // near-miss threshold while Ruby was in the cone, she slipped into
    // shadow, and the meter is now cooling. registerNearMiss is the same
    // call guard-brain makes on losing sight at high suspicion; the
    // 0.32s of decay since (0.25/s) matches the banner's remaining life.
    mouse.suspicion = 0.62;
    mouse.exposed = true;
    session.nearMiss = 0;
    registerNearMiss(session, mouse);
    mouse.exposed = false;
    mouse.wasInCone = true;
    mouse.suspicion = 0.62 - CONFIG.suspicion.decayPerSec * 0.32;
    session.nearMiss = 1.15 - 0.32;
    session.slow = 0;
    session.heartbeat = 0;
    mouse.icon = '?';
    mouse.iconPop = 1;
    mouse.gaugePulse = 0;
  }
  session.busted = null;
  session.alertLevel = 0;
  session.alertStrikes = 0;

  const exit = world.exit;
  if (exit) {
    const points = findPath(world.tiles, rx, ry, exit.col + 0.5, exit.row + 0.5) || [];
    session.sneakRoute = [{ x: rx, y: ry }, ...points];
  }

  const hearing = session.hearing;
  if (hearing) {
    hearing.rings = [{
      id: 99999,
      x: rx - 0.18,
      y: ry + 0.28,
      radius: 2.1,
      color: '#ffffff',
      loud: 1,
      kind: 'step',
      age: 0.16,
      life: CONFIG.noise.ringLife,
      heard: new Set(),
    }];
  }

  if (!session.earpiece) session.earpiece = createEarpiece(world);
  session.earpiece.current = { text: 'Stay low. Let the cones pass.', kind: 'story', life: 90, age: 1 };
  session.earpiece.queue = [];
  holdFloorIntro(false);
  showFloorIntroBanner(world.id, 999, 0, world);
  updateCameraCone(ruby, world.tiles, 0);
  ruby.aimCone = null;
}

function stagePocket(session, world, pocket) {
  if (!session.blackout) session.blackout = createBlackoutKit();
  pocket.label = pocketLabel(pocket);
  session.blackout.pockets = [pocket];
  session.blackoutPockets = session.blackout.pockets;
  session.blackout.teach = 0;
  if (pocket.lightIndex >= 0 && world.lights?.[pocket.lightIndex]) {
    world.lights[pocket.lightIndex].suppressed = true;
  }
  publishBlackouts(session.blackout.pockets);
}

function quietShot(session, world) {
  session.shotScene = false;
  session.watchOn = false;
  session.hideLegend = true;
  session.sneakRoute = null;
  session.coverPose = false;
  session.alertLevel = 0;
  session.alertStrikes = 0;
  session.busted = null;
  session.vignette = 0;
  session.shake = 0;
  session.nearMiss = 0;
  session.slow = 0;
  session.heartbeat = 0;
  session.time = 18;
  session.extraCues = [];
  if (session.photo) {
    session.photo.raise = 0;
    session.photo.flashOn = false;
  }
  if (session.hearing) session.hearing.rings = [];
  for (const actor of session.cast || []) {
    actor.bark = '';
    actor.barkLife = 0;
    if (actor.role === 'guard' || actor.mind === 'guard') actor.suspicion = 0;
  }
  const brenda = (session.cast || []).find((actor) => actor.id === 'brenda');
  if (brenda) {
    brenda.x = 11.5;
    brenda.y = 3.5;
    brenda.prevX = brenda.x;
    brenda.prevY = brenda.y;
  }
  if (!session.earpiece) session.earpiece = createEarpiece(world);
  session.earpiece.current = null;
  session.earpiece.queue = [];
  holdFloorIntro(false);
  showFloorIntroBanner(session.levelId || world?.id || 2, 999, 0, world);
}

function armGuard(guard, state, suspicion, facing, bark) {
  if (!guard) return;
  guard.state = state;
  guard.suspicion = suspicion;
  guard.exposed = false;
  guard.wasInCone = false;
  guard.looking = true;
  guard.recovery = null;
  guard.quietSearch = false;
  guard.giveUpTimer = 0;
  guard.icon = null;
  guard.bark = bark || '';
  guard.barkLife = bark ? 4 : 0;
  guard.moving = state === 'RELIGHTING';
  guard.nav = null;
  if (facing != null) {
    guard.facing = facing;
    guard.baseFacing = facing;
  }
}

/** Review frame: Ruby inside a lamp she cut, one guard leaving patrol to relight it. */
function poseBlackout(session, world) {
  const byId = (id) => session.cast.find((actor) => actor.id === id);
  const ruby = session.ruby;
  const rx = 22.8;
  const ry = 11.2;
  placeRuby(session, rx, ry);
  ruby.hidden = true;
  ruby.hideSpot = null;
  ruby.fade = 1;
  ruby.stance = 'crouch';
  ruby.moving = false;
  ruby.aiming = false;
  ruby.aimCone = null;
  ruby.inShadow = true;
  ruby.inDarkness = true;
  ruby.facing = Math.PI;
  quietShot(session, world);
  const sal = byId('g2');
  const mouse = byId('mouse');
  const marge = byId('marge');
  park(sal, 18.5, 16.8, 0, true);
  park(mouse, 24.5, 15.5, Math.PI / 2, false);
  park(marge, 11.5, 15.5, Math.PI, false);
  const lightIndex = (world.lights || []).findIndex((light) => light.col === 21 && light.row === 12);
  stagePocket(session, world, {
    id: 'shot-lamp',
    kind: 'lamp',
    x: 21.5,
    y: 12.5,
    radius: BLACKOUT_RADIUS,
    life: 12.5,
    hold: 12.5,
    lightIndex: lightIndex >= 0 ? lightIndex : 1,
    relightLeft: 6.2,
    responderId: sal?.id || 'g2',
  });
  armGuard(sal, 'RELIGHTING', 0.015, 0, 'Who killed the breaker?');
  if (sal) sal.relight = { pocketId: 'shot-lamp', x: 21.5, y: 12.5, left: 6.2, total: 8 };
  armGuard(mouse, 'PATROL', 0.012, Math.PI / 2, '');
  armGuard(marge, 'SEARCH', 0.011, Math.PI, '');
  session.reviewHold = sal ? { id: sal.id } : null;
  session.extraCues = [{
    id: 'shot-sees',
    priority: 94,
    text: 'Mouse · wary · sees you in 2.4 s',
    worldX: (mouse?.x ?? 24.5) - 0.4,
    worldY: (mouse?.y ?? 15.5) - 1.7,
  }];
  session.poseLock = true;
  placeFollowCamera(
    session.camera,
    19.6 * CONFIG.tileSize,
    CONFIG.hudTop + 14.2 * CONFIG.tileSize,
    1.62,
    0,
    { staged: true },
  );
  refreshForecastCache(session, world, 1);
  refreshGuardVision(session, world);
  session.nextMove = null;
  session.advisorClock = 1;
  refreshNextMoves(session, world, 1);
}

/**
 * Capture pose only. Anyone standing inside Ruby's blackout ring is walked
 * out along open floor so the sprites do not touch. Guard posts stay put.
 */
function separateShowcaseActors(session, world, rx, ry) {
  const minDist = BLACKOUT_RADIUS + 1.55;
  let shift = 0;
  for (const actor of session.cast || []) {
    if (!actor || actor.mind === 'guard' || actor.role === 'guard') continue;
    if (Math.hypot(actor.x - rx, actor.y - ry) >= BLACKOUT_RADIUS + 0.45) continue;
    const dirs = [[1, 0], [1, 0.35], [0.7, 1], [0, 1], [1, -0.2], [-1, 0], [0, -1]];
    const reach = minDist + shift;
    let placed = false;
    for (const [sx, sy] of dirs) {
      const len = Math.hypot(sx, sy) || 1;
      const nx = rx + (sx / len) * reach;
      const ny = ry + (sy / len) * reach;
      if (nx < 1.2 || ny < 1.2 || nx > CONFIG.cols - 1.2 || ny > CONFIG.rows - 1.2) continue;
      if (!openSpot(world, nx, ny)) continue;
      park(actor, nx, ny, Math.atan2(sy, sx), false);
      actor.nav = null;
      placed = true;
      shift += 1.15;
      break;
    }
    if (!placed) shift += 0.4;
  }
}

/** Review frame: a guard searching the last-seen tile while Ruby stays in her own dark. */
function poseSearch(session, world) {
  const byId = (id) => session.cast.find((actor) => actor.id === id);
  const ruby = session.ruby;
  const rx = 10.4;
  const ry = 10.4;
  placeRuby(session, rx, ry);
  ruby.hidden = true;
  ruby.hideSpot = null;
  ruby.fade = 1;
  ruby.stance = 'crouch';
  ruby.moving = false;
  ruby.aiming = false;
  ruby.aimCone = null;
  ruby.inShadow = true;
  ruby.inDarkness = true;
  ruby.facing = 0;
  quietShot(session, world);
  const mouse = byId('mouse');
  const sal = byId('g2');
  const marge = byId('marge');
  const face = Math.atan2(16.2 - 13.4, 17.5 - 14.6);
  park(mouse, 14.6, 13.4, face, true);
  park(sal, 7.5, 12.5, -Math.PI / 2, false);
  park(marge, 18.5, 8.5, 0, false);
  stagePocket(session, world, {
    id: 'shot-veil',
    kind: 'veil',
    x: rx,
    y: ry,
    radius: BLACKOUT_RADIUS,
    life: 12.5,
    hold: 12.5,
    lightIndex: -1,
    labelBelow: true,
  });
  armGuard(mouse, 'RECOVERING', 0.22, face, '');
  if (mouse) {
    mouse.quietSearch = true;
    mouse.giveUpTimer = 4.9;
    mouse.recovery = { phase: 'RECOVERING', giveUpTimer: 4.9, elapsed: 1.6 };
    mouse.lastSeen = { x: 17.5, y: 16.2, at: session.time, t: session.time };
    mouse.icon = '?';
  }
  armGuard(sal, 'PATROL', 0.011, -Math.PI / 2, '');
  armGuard(marge, 'PATROL', 0.01, 0, '');
  separateShowcaseActors(session, world, rx, ry);
  session.lastSeenMarks = mouse ? [{
    guardId: mouse.id,
    name: mouse.name,
    x: 17.5,
    y: 16.2,
    born: session.time,
  }] : [];
  session.reviewHold = mouse ? { id: mouse.id } : null;
  session.poseLock = true;
  placeFollowCamera(
    session.camera,
    13.2 * CONFIG.tileSize,
    CONFIG.hudTop + 12.4 * CONFIG.tileSize,
    1.55,
    0,
    { staged: true },
  );
  refreshForecastCache(session, world, 1);
  refreshGuardVision(session, world);
  session.nextMove = null;
  session.advisorClock = 1;
  refreshNextMoves(session, world, 1);
}

/** Review frames: lobby sneak, rooftop cover, the Tab map, blackout, or a search. */
export function applyReadableScene(session, world, scene) {
  if (scene === 'lobby') poseLobby(session, false, world);
  else if (scene === 'tactical') poseLobby(session, true, world);
  else if (scene === 'cover') poseCover(session, world);
  else if (scene === 'sneak') poseSneak(session, world);
  else if (scene === 'blackout') poseBlackout(session, world);
  else if (scene === 'search') poseSearch(session, world);
}
