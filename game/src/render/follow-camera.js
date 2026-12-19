import { CONFIG } from '../config.js';
import { shotQuery } from '../ui/ui-theme.js';
import { fitScreen, playfield, unfitScreen } from './playfield.js';

const MAP_W = CONFIG.cols * CONFIG.tileSize;
const MAP_H = CONFIG.rows * CONFIG.tileSize;
const PLAY_X = CONFIG.logicalWidth / 2;
const PLAY_Y = CONFIG.hudTop + MAP_H / 2;
const ZOOM_IN = 2;
const ZOOM_OUT = 1;

/** Critically damped spring (Game Programming Gems / Unity SmoothDamp). */
function smoothDamp(current, target, velocity, smoothTime, dt) {
  const omega = 2 / Math.max(0.0001, smoothTime);
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  let change = current - target;
  const temp = (velocity + omega * change) * dt;
  let nextVelocity = (velocity - omega * temp) * exp;
  let output = target + (change + temp) * exp;
  if ((target - current > 0) === (output > target)) {
    output = target;
    nextVelocity = 0;
  }
  return [output, nextVelocity];
}

/** Half-extents of the world the viewport actually shows, after cover-crop. */
function viewHalf(zoom) {
  const field = playfield();
  const rawW = field.view.w / field.scale;
  const rawH = field.view.h / field.scale;
  return { halfW: rawW / zoom / 2, halfH: rawH / zoom / 2 };
}

function clampCenter(x, y, zoom) {
  const { halfW, halfH } = viewHalf(zoom);
  const minX = halfW;
  const maxX = MAP_W - halfW;
  const minY = CONFIG.hudTop + halfH;
  const maxY = CONFIG.hudTop + MAP_H - halfH;
  return {
    x: maxX <= minX ? (minX + maxX) / 2 : Math.min(maxX, Math.max(minX, x)),
    y: maxY <= minY ? (minY + maxY) / 2 : Math.min(maxY, Math.max(minY, y)),
  };
}

function rubyPixel(ruby) {
  return {
    x: ruby.x * CONFIG.tileSize,
    y: CONFIG.hudTop + ruby.y * CONFIG.tileSize,
  };
}

/** Screen pixel (logical 1280×720) to world pixel, using the camera's current frame. */
export function screenToWorld(cam, sx, sy) {
  const raw = unfitScreen(sx, sy);
  const zoom = cam?.zoom || 1;
  const shift = showcaseShift();
  return {
    x: (raw.x - PLAY_X) / zoom + (cam?.x || PLAY_X) + shift.x,
    y: (raw.y - PLAY_Y) / zoom + (cam?.y || PLAY_Y) + shift.y,
  };
}

/**
 * Search showcase only. A small upward nudge keeps the lobby wall cap out of
 * the HUD. It stays small so the top-center banner clears the hidden ring.
 * Live gameplay never takes this shift.
 */
function showcaseShift() {
  const q = shotQuery();
  if (q.review && q.scene === 'search') return { x: 0, y: 4 };
  return { x: 0, y: 0 };
}

/** World pixel (same space as the follow camera) back to a logical screen pixel. */
export function worldToScreen(cam, wx, wy) {
  const zoom = cam?.zoom || 1;
  const shift = showcaseShift();
  const rawX = PLAY_X + (wx - ((cam?.x || PLAY_X) + shift.x)) * zoom;
  const rawY = PLAY_Y + (wy - ((cam?.y || PLAY_Y) + shift.y)) * zoom;
  return fitScreen(rawX, rawY);
}

function lookahead(cam, ruby, input) {
  const maxPx = 4 * CONFIG.tileSize;
  const origin = rubyPixel(ruby);
  let dx = 0;
  let dy = 0;
  let reach = 0;
  if (input?.mouse?.inside) {
    const world = screenToWorld(cam, input.mouse.x, input.mouse.y);
    dx = world.x - origin.x;
    dy = world.y - origin.y;
    const len = Math.hypot(dx, dy);
    if (len < 8) return { x: 0, y: 0 };
    reach = Math.min(maxPx, len * 0.42);
    return { x: (dx / len) * reach, y: (dy / len) * reach };
  }
  if (ruby.aiming || ruby.moving) {
    dx = Math.cos(ruby.facing || 0);
    dy = Math.sin(ruby.facing || 0);
    reach = ruby.aiming ? maxPx * 0.85 : maxPx * 0.55;
    return { x: dx * reach, y: dy * reach };
  }
  return { x: 0, y: 0 };
}

/** Follow Ruby at 2× (about 20×11 tiles). TAB eases out to the whole floor in 250 ms. */
export function createFollowCamera(session, view) {
  const locked = view === 'overview';
  const cam = {
    x: PLAY_X,
    y: PLAY_Y,
    zoom: locked ? ZOOM_OUT : ZOOM_IN,
    vx: 0,
    vy: 0,
    vz: 0,
    blend: locked ? 1 : 0,
    lockedOverview: locked,
  };
  snapFollowCamera(cam, session);
  return cam;
}

export function snapFollowCamera(cam, session) {
  if (!cam) return;
  cam.hold = false;
  if (cam.lockedOverview) {
    cam.x = PLAY_X;
    cam.y = PLAY_Y;
    cam.zoom = ZOOM_OUT;
    cam.blend = 1;
    cam.vx = 0;
    cam.vy = 0;
    cam.vz = 0;
    return;
  }
  const origin = rubyPixel(session.ruby);
  const clamped = clampCenter(origin.x, origin.y, ZOOM_IN);
  cam.x = clamped.x;
  cam.y = clamped.y;
  cam.zoom = ZOOM_IN;
  cam.blend = 0;
  cam.vx = 0;
  cam.vy = 0;
  cam.vz = 0;
}

export function updateFollowCamera(cam, session, input, dt) {
  if (!cam || session.busted || cam.hold) return;
  const overview = cam.lockedOverview || input.held('Tab');
  const targetZoom = overview ? ZOOM_OUT : ZOOM_IN;
  let nextZoom;
  [nextZoom, cam.vz] = smoothDamp(cam.zoom, targetZoom, cam.vz, 0.25, dt);
  cam.zoom = Math.min(ZOOM_IN, Math.max(ZOOM_OUT, nextZoom));
  const origin = rubyPixel(session.ruby);
  const lead = overview ? { x: 0, y: 0 } : lookahead(cam, session.ruby, input);
  const focus = overview
    ? { x: PLAY_X, y: PLAY_Y }
    : clampCenter(origin.x + lead.x, origin.y + lead.y, cam.zoom);
  let nextX;
  let nextY;
  [nextX, cam.vx] = smoothDamp(cam.x, focus.x, cam.vx, 0.22, dt);
  [nextY, cam.vy] = smoothDamp(cam.y, focus.y, cam.vy, 0.22, dt);
  const clamped = clampCenter(nextX, nextY, cam.zoom);
  cam.x = clamped.x;
  cam.y = clamped.y;
  cam.blend = Math.max(0, Math.min(1, (ZOOM_IN - cam.zoom) / (ZOOM_IN - ZOOM_OUT)));
}

/** Park the camera on a world pixel. blend 0 is gameplay; 1 is the Tab map. */
export function placeFollowCamera(cam, worldX, worldY, zoom, blend, options) {
  if (!cam) return;
  const z = Math.min(ZOOM_IN, Math.max(ZOOM_OUT, zoom || ZOOM_IN));
  const clamped = clampCenter(worldX, worldY, z);
  cam.lockedOverview = false;
  // Staged review frames may centre past the east clamp (the watch panel
  // covers the void) and hold still instead of easing back to Ruby.
  cam.hold = options?.staged === true;
  cam.x = cam.hold ? worldX : clamped.x;
  cam.y = clamped.y;
  cam.zoom = z;
  cam.vx = 0;
  cam.vy = 0;
  cam.vz = 0;
  cam.blend = blend == null ? (ZOOM_IN - z) / (ZOOM_IN - ZOOM_OUT) : blend;
}

/** World pixels, centred on the playfield. HUD is drawn after this restore. */
export function applyFollowCamera(ctx, cam) {
  const shift = showcaseShift();
  ctx.translate(PLAY_X, PLAY_Y);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-(cam.x + shift.x), -(cam.y + shift.y));
}
