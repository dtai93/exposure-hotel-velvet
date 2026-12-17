/** Staged prints: render the real floor, then crop the same way the shutter does. */

import { CONFIG } from '../config.js';
import { getLevel } from '../levels/level-index.js';
import { loadLevel } from '../world/level-loader.js';
import { createPlaySession } from '../world/play-session.js';
import { createDebugRenderer } from '../render/renderer.js';
import { snapFollowCamera, worldToScreen } from '../render/follow-camera.js';
import { refreshLook } from '../world/actor-roster.js';
import { focusMoment, stageCameraShot, subjectPoint } from '../story/targets-and-moments.js';
import { attachPrints, cropPrint } from './photo-film.js';

const cache = new Map();
const worlds = new Map();
let stage = null;
let renderer = null;

const IDLE = {
  mouse: { x: 640, y: 400, left: false, right: false, wheel: 0, inside: false },
  held() { return false; },
  pressed() { return false; },
  endFrame() {},
};

const HERO = { 2: 'toast', 4: 'hands' };

function worldFor(id) {
  if (!worlds.has(id)) worlds.set(id, loadLevel(getLevel(id)));
  return worlds.get(id);
}

function ensureStage() {
  if (stage) return;
  stage = document.createElement('canvas');
  stage.width = CONFIG.logicalWidth;
  stage.height = CONFIG.logicalHeight;
  renderer = createDebugRenderer(stage.getContext('2d'), stage);
}

function park(actor, x, y, world) {
  actor.x = x;
  actor.y = y;
  actor.prevX = x;
  actor.prevY = y;
  actor.moving = false;
  actor.nav = null;
  actor.hidden = false;
  refreshLook(actor, world);
}

function headsUp(actor) {
  actor.facing = -Math.PI / 2;
  actor.baseFacing = actor.facing;
}

function quiet(session) {
  if (session.story) {
    session.story.line = '';
    session.story.lineLife = 0;
    for (const moment of session.story.moments) moment.marker = false;
  }
  for (const actor of session.cast) {
    actor.bark = '';
    actor.barkLife = 0;
    actor.icon = null;
    if (actor.role !== 'guard' && actor !== session.ruby) headsUp(actor);
  }
  session.ruby.aiming = false;
  session.ruby.stance = 'walk';
}

function aimRuby(session, world, x, y, tx, ty) {
  const ruby = session.ruby;
  park(ruby, x, y, world);
  ruby.vx = 0;
  ruby.vy = 0;
  ruby.facing = Math.atan2(ty - y, tx - x);
  session.camera.lockedOverview = false;
  snapFollowCamera(session.camera, session);
}

function standFor(moment, subject) {
  if (moment?.camera?.from === 'west') return { x: subject.x - 3.1, y: subject.y };
  if (moment?.bestFrom) {
    const cols = moment.bestFrom.cols;
    const rows = moment.bestFrom.rows;
    return { x: (cols[0] + cols[1]) / 2 + 0.5, y: (rows[0] + rows[1]) / 2 + 0.5 };
  }
  return { x: subject.x, y: Math.min(CONFIG.rows - 1.35, subject.y + 3.15) };
}

function focusOf(session, world, moment, fallback) {
  const placed = session.cast.filter((actor) => actor.keyMoment === moment?.id);
  if (!placed.length) return fallback;
  return {
    x: placed.reduce((sum, actor) => sum + actor.x, 0) / placed.length,
    y: placed.reduce((sum, actor) => sum + actor.y, 0) / placed.length,
  };
}

function stageGag(session, world) {
  const gag = (world.gags || []).find((item) => item.id === 'brenda-veil') || { col: 11, row: 3, actor: 'brenda' };
  const actor = session.cast.find((item) => item.id === gag.actor);
  const focus = { x: (gag.col ?? 11) + 0.5, y: (gag.row ?? 3) + 0.35 };
  if (actor) {
    park(actor, focus.x, focus.y, world);
    actor.veil = true;
    headsUp(actor);
  }
  aimRuby(session, world, focus.x + 0.15, Math.min(CONFIG.rows - 1.35, focus.y + 3.2), focus.x, focus.y);
  quiet(session);
  if (actor) actor.veil = true;
  return focus;
}

function stageEvidence(session, world, evidenceId) {
  const moment = session.story.moments.find((item) => item.evidence === evidenceId)
    || session.story.moments.find((item) => item.id === evidenceId);
  if (!moment) return { x: session.ruby.x, y: session.ruby.y };
  if (HERO[world.id] === moment.id) {
    stageCameraShot(session, world);
    if (world.id === 2) {
      const mouse = session.cast.find((actor) => actor.id === 'mouse');
      if (mouse) park(mouse, 30.4, 8.4, world);
    }
    const focus = focusOf(session, world, moment, subjectPoint(world, moment));
    session.camera.lockedOverview = false;
    snapFollowCamera(session.camera, session);
    quiet(session);
    if (world.id === 2 && moment.id === 'toast') return { x: focus.x, y: focus.y - 0.22 };
    return focus;
  }
  focusMoment(session, world, moment);
  if (moment.id === 'register') {
    const countess = session.cast.find((actor) => actor.id === 'countess');
    if (countess) park(countess, 18.5, 9.5, world);
  }
  if (moment.id === 'licence') {
    const countess = session.cast.find((actor) => actor.id === 'countess');
    const spot = subjectPoint(world, moment);
    if (countess) park(countess, spot.x - 0.15, spot.y + 1.05, world);
  }
  const subject = moment.id === 'register'
    ? { x: 5.55, y: 10.15 }
    : subjectPoint(world, moment);
  const stand = standFor(moment, subject);
  for (const actor of session.cast) {
    if (actor.keyMoment !== moment.id) continue;
    actor.facing = Math.atan2(stand.y - actor.y, stand.x - actor.x);
    actor.baseFacing = actor.facing;
  }
  aimRuby(session, world, stand.x, stand.y, subject.x, subject.y);
  quiet(session);
  if (moment.id === 'register') return { x: 5.55, y: 10.05 };
  if (moment.id === 'licence') {
    const countess = session.cast.find((actor) => actor.id === 'countess');
    if (countess) return { x: countess.x + 0.35, y: countess.y - 0.15 };
  }
  return focusOf(session, world, moment, subject);
}

/** One 320×240 print of a real moment. Cached for the page. */
export function stillFor(levelId, evidenceId) {
  const key = `${levelId}:${evidenceId}`;
  if (cache.has(key)) return cache.get(key);
  if (typeof document === 'undefined') return null;
  ensureStage();
  const world = worldFor(levelId);
  const session = createPlaySession(world, {}, '', '');
  const focus = evidenceId === 'fern' ? stageGag(session, world) : stageEvidence(session, world, evidenceId);
  renderer.draw(world, {
    simTime: 1.35,
    session,
    hideChrome: true,
    seed: 1,
    input: IDLE,
    save: {},
  }, 1);
  const at = worldToScreen(session.camera, focus.x * CONFIG.tileSize, CONFIG.hudTop + focus.y * CONFIG.tileSize);
  const image = cropPrint(stage, at.x, at.y, 168, 126, false);
  cache.set(key, image);
  return image;
}

/** Front page: the sharpest stored print, or the suite signing. */
export function newsStill(save, showcase) {
  if (!showcase) {
    const ranked = [...(save?.album || [])].sort((a, b) => (b.stars || 0) - (a.stars || 0));
    const ready = attachPrints(ranked).find((photo) => photo.image?.ready || photo.image?.width > 200);
    if (ready?.image) return ready.image;
  }
  try {
    return stillFor(6, 'E1');
  } catch (error) {
    console.error('news still', error);
    return null;
  }
}

export function stillsFor(photos) {
  return (photos || []).map((photo) => {
    try {
      const image = stillFor(photo.levelId, photo.evidenceId);
      return image ? { ...photo, image } : photo;
    } catch (error) {
      console.error('still', photo.levelId, photo.evidenceId, error);
      return photo;
    }
  });
}
