/** Replay a ghost route on the real sim. No DOM and no rendering. */

import { bindDifficulty } from '../core/difficulty.js';
import { getLevel } from './level-index.js';
import { applyMission } from './wing-layouts.js';
import { ghostRouteSteps } from './ghost-routes.js';
import { worldToScreen } from '../render/follow-camera.js';
import { segmentHitsBlocker, updateCameraCone } from '../ai/vision-cone.js';
import { createPlaySession, updatePlaySession } from '../world/play-session.js';
import { loadLevel } from '../world/level-loader.js';
import { findPath } from '../ai/patrol-routes.js';
import { forecastGuardTimeline, isPointInConeAt } from '../ai/patrol-forecast.js';
import { CONFIG } from '../config.js';

const STEP = 1 / 60;
const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight', 'Space'];

/** One mission: evidence, an unseen exit, suspicion under 0.50, no alerts. */
export function runGhostRoute(levelId, shiftId = 'evening', opts = {}) {
  const wingId = opts.wingId || 'main';
  const nightId = opts.nightId || 'opening';
  const state = openGhost(levelId, shiftId, wingId, nightId);
  const steps = opts.steps || ghostRouteSteps(levelId, shiftId, wingId, nightId);
  let failReason = '';
  for (const step of steps) {
    const why = runStep(state, step);
    if (why) {
      failReason = why;
      break;
    }
    if (state.session.busted) {
      failReason = 'caught';
      break;
    }
  }
  return finishGhost(state, shiftId, failReason, opts);
}

/** Fresh Standard-difficulty session plus a scripted keyboard. */
export function openGhost(levelId, shiftId = 'evening', wingId = 'main', nightId = 'opening') {
  bindDifficulty({ settings: { difficulty: 'standard' } });
  const spec = shiftId === 'evening'
    ? { wingId, legacy: true, shiftId: 'evening' }
    : { wingId, hourId: shiftId, nightId };
  const world = loadLevel(applyMission(getLevel(levelId), spec));
  const save = {
    settings: { difficulty: 'standard', hints: false },
    grades: {},
    cleared: {},
    restarts: {},
  };
  const session = createPlaySession(world, save, '', '');
  session.headless = true;
  session.ghost = { maxSuspicion: 0, path: [], photos: [], peakGuard: '' };
  const input = scriptInput();
  return { levelId, world, save, session, input };
}

export function scriptInput() {
  const held = new Set();
  const edge = new Set();
  const mouse = { x: 640, y: 420, left: false, right: false, wheel: 0, inside: true };
  return {
    mouse,
    held(code) { return held.has(code); },
    pressed(code) { return edge.has(code); },
    inject(code, down) {
      if (down) {
        if (!held.has(code)) edge.add(code);
        held.add(code);
      } else held.delete(code);
    },
    endFrame() {
      edge.clear();
      mouse.wheel = 0;
    },
  };
}

function releaseMove(input) {
  for (const code of MOVE_KEYS) input.inject(code, false);
  input.mouse.left = false;
  input.mouse.right = false;
}

export function tickGhost(state, frames = 1) {
  const { session, input, world, save } = state;
  for (let i = 0; i < frames; i += 1) {
    updatePlaySession(session, input, world, save, STEP);
    input.endFrame();
    noteFrame(state);
    if (session.busted) return 'caught';
  }
  return '';
}

function noteFrame(state) {
  const { session } = state;
  const book = session.ghost;
  const ruby = session.ruby;
  const tileKey = `${Math.floor(ruby.x)},${Math.floor(ruby.y)}`;
  const sample = book.path.length === 0 || session.time - book.path[book.path.length - 1][2] >= 0.25;
  if (sample || tileKey !== book.tileKey) {
    book.path.push([round2(ruby.x), round2(ruby.y), round2(session.time)]);
    book.tileKey = tileKey;
  }
  for (const guard of session.cast) {
    if (guard.mind !== 'guard') continue;
    const value = guard.suspicion || 0;
    if (value > book.maxSuspicion) {
      book.maxSuspicion = value;
      book.peakGuard = guard.name || guard.id;
    }
  }
  for (const cam of session.cameras || []) {
    const value = cam.suspicion || 0;
    if (value > book.maxSuspicion) {
      book.maxSuspicion = value;
      book.peakGuard = cam.id;
    }
  }
  for (const item of session.story?.evidence || []) {
    if (!item.got || book.photos.some((shot) => shot.id === item.id)) continue;
    book.photos.push({ id: item.id, stars: item.stars, x: round2(ruby.x), y: round2(ruby.y) });
  }
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function steer(input, ruby, x, y, stance) {
  const dx = x - ruby.x;
  const dy = y - ruby.y;
  input.inject('KeyA', dx < -0.05);
  input.inject('KeyD', dx > 0.05);
  input.inject('KeyW', dy < -0.05);
  input.inject('KeyS', dy > 0.05);
  input.inject('ShiftLeft', stance === 'sneak');
  input.inject('Space', stance === 'sprint' || stance === 'run');
  input.mouse.right = false;
  input.mouse.left = false;
}


/** Walk a path of tile centres. Returns '' or a fail reason. */
export function driveMove(state, x, y, stance = 'sneak', limitS = 8) {
  const { session, input, world } = state;
  releaseMove(input);
  if (session.ruby.hidden) {
    input.inject('KeyE', true);
    tickGhost(state, 1);
    input.inject('KeyE', false);
  }
  let path = findPath(world.tiles, session.ruby.x, session.ruby.y, x, y) || [{ x, y }];
  const start = session.time;
  let stuck = 0;
  let last = Math.hypot(session.ruby.x - x, session.ruby.y - y);
  let cursor = 0;
  let pausedFor = 0;
  let repathAt = session.time + 2;
  while (session.time - start < limitS) {
    if (session.time >= repathAt) {
      repathAt = session.time + 2;
      path = findPath(world.tiles, session.ruby.x, session.ruby.y, x, y) || path;
      cursor = 0;
    }
    while (cursor < path.length - 1 && Math.hypot(session.ruby.x - path[cursor].x, session.ruby.y - path[cursor].y) < 0.28) {
      cursor += 1;
    }
    const point = path[Math.min(cursor, path.length - 1)];
    const goal = Math.hypot(session.ruby.x - x, session.ruby.y - y) < 0.45 ? { x, y } : point;
    const worst = Math.max(0, ...session.cast.filter((a) => a.mind === 'guard').map((a) => a.suspicion || 0),
      ...(session.cameras || []).map((cam) => cam.suspicion || 0));
    const ruby = session.ruby;
    const aheadCovered = segmentCovered(state, ruby.x, ruby.y, goal.x, goal.y, stance)
      && !pointCovered(state, ruby.x, ruby.y);
    const exposed = session.cast.some((a) => a.mind === 'guard' && a.exposed);
    if (!exposed && (worst > 0.22 || aheadCovered) && pausedFor < 30) {
      releaseMove(input);
      input.inject('ShiftLeft', true);
      const why = tickGhost(state, 6);
      if (why) return why;
      pausedFor += 0.1;
      continue;
    }
    if (worst <= 0.05 && !aheadCovered) pausedFor = 0;
    steer(input, session.ruby, goal.x, goal.y, exposed && worst > 0.3 ? 'sprint' : stance);
    const why = tickGhost(state, 1);
    if (why) return why;
    const dist = Math.hypot(session.ruby.x - x, session.ruby.y - y);
    if (dist < 0.65) {
      releaseMove(input);
      tickGhost(state, 2);
      return '';
    }
    const moved = Math.hypot(session.ruby.x - (state._lastX ?? session.ruby.x), session.ruby.y - (state._lastY ?? session.ruby.y));
    if (moved < 0.002) stuck += 1;
    else stuck = 0;
    state._lastX = session.ruby.x;
    state._lastY = session.ruby.y;
    last = dist;
    if (stuck > 90) break;
  }
  releaseMove(input);
  const left = Math.hypot(session.ruby.x - x, session.ruby.y - y);
  return left < 0.7 ? '' : `stuck ${session.ruby.x.toFixed(1)},${session.ruby.y.toFixed(1)} -> ${x},${y}`;
}

export function driveWait(state, seconds) {
  releaseMove(state.input);
  const frames = Math.max(1, Math.round(seconds / STEP));
  return tickGhost(state, frames);
}

function aimMouse(state, x, y) {
  const { session, input } = state;
  const screen = worldToScreen(
    session.camera,
    x * CONFIG.tileSize,
    CONFIG.hudTop + y * CONFIG.tileSize,
  );
  input.mouse.x = screen.x;
  input.mouse.y = screen.y;
  input.mouse.inside = true;
  input.mouse.right = true;
  input.mouse.left = false;
}

export function driveAim(state, x, y, zoomMm = 50) {
  const mm = Math.max(28, Math.min(200, zoomMm || 50));
  state.session.lens.t = (mm - 28) / 172;
  state.session.lens.mm = Math.round(mm);
  state.aim = [x, y];
  releaseMove(state.input);
  for (let i = 0; i < 18; i += 1) {
    aimMouse(state, x, y);
    const why = tickGhost(state, 1);
    if (why) return why;
  }
  updateCameraCone(state.session.ruby, state.world.tiles, state.session.lens.t);
  return '';
}

function shotReady(state, evidenceId) {
  const preview = state.session.photo?.preview;
  const hit = preview?.qualified?.find((item) => item.subject.evidenceId === evidenceId);
  return !!(hit && hit.score.stars >= 3);
}

export function driveShoot(state, evidenceId, timeoutS = 60) {
  const aim = state.aim || [state.session.ruby.x + 1, state.session.ruby.y];
  const start = state.session.time;
  while (state.session.time - start < timeoutS) {
    aimMouse(state, aim[0], aim[1]);
    const why = tickGhost(state, 1);
    if (why) return why;
    if (!shotReady(state, evidenceId)) continue;
    state.input.mouse.left = true;
    tickGhost(state, 1);
    state.input.mouse.left = false;
    tickGhost(state, 3);
    const item = state.session.story.evidence.find((entry) => entry.id === evidenceId);
    if (item?.got && item.stars >= 3) return '';
  }
  return `photo ${evidenceId}`;
}

function guardNamed(state, name) {
  return state.session.cast.find((actor) => actor.name === name || actor.id === name);
}

function runStep(state, step) {
  if (!step || !step.do) return 'bad step';
  if (step.do === 'move') return driveMove(state, step.to[0], step.to[1], step.stance || 'sneak', step.limitS || 12);
  if (step.do === 'wait') return driveWait(state, step.s || 0.25);
  if (step.do === 'waitUntil') return driveWaitUntil(state, step);
  if (step.do === 'aim') return driveAim(state, step.at[0], step.at[1], step.zoomMm || 50);
  if (step.do === 'shootWhenKey') return driveShoot(state, step.evidence, step.timeoutS || 60);
  if (step.do === 'use' || step.do === 'hide' || step.do === 'leaveHide') {
    state.input.inject('KeyE', true);
    const why = tickGhost(state, 1);
    state.input.inject('KeyE', false);
    tickGhost(state, 2);
    return why;
  }
  if (step.do === 'coin') return driveCoin(state, step.to[0], step.to[1]);
  if (step.do === 'loop') return driveLoop(state, step.at[0], step.at[1]);
  if (step.do === 'exit') return driveExit(state);
  return `unknown ${step.do}`;
}

function driveWaitUntil(state, step) {
  const guard = guardNamed(state, step.guard || '');
  const next = step.to || state.aim || [state.session.ruby.x, state.session.ruby.y];
  const start = state.session.time;
  const limit = step.s || 6;
  while (state.session.time - start < limit) {
    if (!guard || !coversSegment(state, guard, state.session.ruby.x, state.session.ruby.y, next[0], next[1])) {
      return '';
    }
    const why = driveWait(state, 0.1);
    if (why) return why;
  }
  return '';
}

function stanceSpeed(stance) {
  const mul = stance === 'sprint' || stance === 'run' ? CONFIG.player.sprintSpeed
    : stance === 'sneak' ? CONFIG.player.sneakSpeed : 1;
  return CONFIG.player.walkTilesPerSec * mul;
}

function timelines(state, horizon) {
  const now = state.session.time;
  if (!state._forecastCache || now - state._forecastCache.at >= 0.5
    || state._forecastCache.horizon < horizon) {
    const byId = new Map();
    for (const guard of state.session.cast) {
      if (guard.mind !== 'guard') continue;
      byId.set(guard.id, forecastGuardTimeline(guard, state.world, Math.max(2, horizon), 0.1));
    }
    state._forecastCache = { at: now, horizon: Math.max(2, horizon), byId };
  }
  return state._forecastCache.byId;
}

/** Real segment test: any guard cone (forecast, wall-occluded) covering the
 * straight segment at the moment the runner would be at that point. */
function coversSegment(state, guard, x0, y0, x1, y1, stance = 'sneak') {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const travel = dist / stanceSpeed(stance);
  const timeline = timelines(state, travel + 0.3).get(guard.id);
  if (!timeline) return false;
  const steps = Math.max(2, Math.ceil(dist / 0.25));
  for (let i = 0; i <= steps; i += 1) {
    const f = i / steps;
    const point = { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f };
    if (isPointInConeAt(timeline, state.world, point, travel * f)) return true;
  }
  return false;
}

function cameraFacingAt(state, cam, t) {
  if (cam.loopLeft > t) return null;
  const time = (state.session.time || 0) + t;
  const sweep = Math.sin(((time + cam.phase) * Math.PI * 2) / cam.period) * 0.5 + 0.5;
  return cam.base + cam.winLo + sweep * (cam.winHi - cam.winLo);
}

function cameraCoversPoint(state, cam, x, y, t) {
  const facing = cameraFacingAt(state, cam, t);
  if (facing == null) return false;
  const dx = x - cam.x;
  const dy = y - cam.y;
  if (Math.hypot(dx, dy) > cam.range) return false;
  let diff = Math.atan2(dy, dx) - facing;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > ((cam.coneDeg * Math.PI) / 180) / 2) return false;
  return !segmentHitsBlocker(state.world.tiles, cam.x, cam.y, x, y);
}

function pointCovered(state, x, y) {
  const byId = timelines(state, 0.3);
  for (const guard of state.session.cast) {
    if (guard.mind !== 'guard') continue;
    const timeline = byId.get(guard.id);
    if (timeline && isPointInConeAt(timeline, state.world, { x, y }, 0)) return true;
  }
  return (state.session.cameras || []).some((cam) => cameraCoversPoint(state, cam, x, y, 0));
}

function segmentCovered(state, x0, y0, x1, y1, stance = 'sneak') {
  for (const guard of state.session.cast) {
    if (guard.mind !== 'guard') continue;
    if (coversSegment(state, guard, x0, y0, x1, y1, stance)) return true;
  }
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const travel = dist / stanceSpeed(stance);
  const steps = Math.max(2, Math.ceil(dist / 0.25));
  for (const cam of state.session.cameras || []) {
    for (let i = 0; i <= steps; i += 1) {
      const f = i / steps;
      if (cameraCoversPoint(state, cam, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, travel * f)) return true;
    }
  }
  return false;
}

function driveCoin(state, x, y) {
  aimMouse(state, x, y);
  state.input.mouse.right = false;
  state.input.inject('KeyQ', true);
  const why = tickGhost(state, 1);
  state.input.inject('KeyQ', false);
  tickGhost(state, 30);
  return why;
}

function driveLoop(state, x, y) {
  releaseMove(state.input);
  state.input.mouse.right = false;
  aimMouse(state, x, y);
  state.input.mouse.right = false;
  state.input.mouse.left = true;
  const why = tickGhost(state, 1);
  state.input.mouse.left = false;
  tickGhost(state, 2);
  return why;
}

function driveExit(state) {
  const exit = state.world.exit;
  if (!exit) return 'no exit';
  const why = driveMove(state, exit.col + 0.5, exit.row + 0.5, 'sneak', 90);
  if (why) return why;
  const ruby = state.session.ruby;
  for (let i = 0; i < 90 && (Math.floor(ruby.x) !== exit.col || Math.floor(ruby.y) !== exit.row); i += 1) {
    steer(state.input, ruby, exit.col + 0.5, exit.row + 0.5, 'sneak');
    const err = tickGhost(state, 1);
    if (err) return err;
  }
  releaseMove(state.input);
  if (Math.floor(ruby.x) !== exit.col || Math.floor(ruby.y) !== exit.row) return 'exit';
  return '';
}

function finishGhost(state, shiftId, failReason, opts = {}) {
  const { session, world } = state;
  const book = session.ghost;
  const required = (session.story?.evidence || []).filter((item) => item.required);
  const evidenceStars = required.map((item) => (item.got ? item.stars : 0));
  const onExit = world.exit
    && Math.floor(session.ruby.x) === world.exit.col
    && Math.floor(session.ruby.y) === world.exit.row;
  const alerts = session.stats?.alerts || session.alertStrikes || 0;
  const timeSec = round2(session.time || 0);
  let reason = failReason;
  if (!reason && evidenceStars.some((stars) => stars < 3)) reason = 'evidence';
  if (!reason && !onExit) reason = 'exit';
  if (!reason && book.maxSuspicion >= 0.5) reason = `suspicion ${book.peakGuard} ${book.maxSuspicion.toFixed(2)}`;
  if (!reason && alerts > 0) reason = 'alert';
  if (!reason && session.busted) reason = 'caught';
  if (!reason && timeSec > (world.parSeconds || 180) * 2) reason = 'time';
  return {
    levelId: world.id,
    shiftId,
    wingId: world.wingId || 'main',
    hourId: world.hourId || shiftId,
    nightId: world.nightId || 'opening',
    missionKey: world.missionKey || '',
    name: world.name,
    pass: !reason,
    timeSec,
    parSeconds: world.parSeconds || 180,
    maxSuspicion: round2(book.maxSuspicion),
    peakGuard: book.peakGuard,
    closestCall: session.stats?.closestCall || null,
    spotted: session.busted ? 1 : 0,
    alerts,
    evidenceStars,
    photos: book.photos,
    path: opts.fullPath ? book.path : downsample(book.path, 24),
    failReason: reason || '',
  };
}

function downsample(path, max) {
  if (path.length <= max) return path;
  const out = [];
  const step = (path.length - 1) / (max - 1);
  for (let i = 0; i < max; i += 1) out.push(path[Math.round(i * step)]);
  return out;
}
