import { CONFIG } from '../config.js';
import { screenToWorld } from '../render/follow-camera.js';
import { cellAt } from '../world/tile-grid.js';

const R = CONFIG.player.collisionRadius;

/** Ruby at the level start, in tile coordinates. Facing 0 is east. */
export function createRuby(world) {
  const col = world.start?.col ?? 1;
  const row = world.start?.row ?? 1;
  const x = col + 0.5;
  const y = row + 0.5;
  return {
    id: 'ruby',
    name: 'Ruby Vance',
    role: 'player',
    look: 'ruby',
    x, y, prevX: x, prevY: y,
    vx: 0, vy: 0,
    facing: 0,
    walkPhase: 0,
    moving: false,
    stance: 'idle',
    aiming: false,
    hidden: false,
    hideSpot: null,
    entryX: x,
    entryY: y,
    fade: 1,
    inShadow: false,
    shadowChip: 0,
    disguised: false,
    hasKeycard: false,
    scale: 1,
    suspicion: 0,
    icon: null,
    age: 0,
    seated: false,
    inWater: false,
  };
}

function axis(input, neg, pos, negArrow, posArrow) {
  let value = 0;
  if (input.held(neg) || input.held(negArrow)) value -= 1;
  if (input.held(pos) || input.held(posArrow)) value += 1;
  return value;
}

/** Circle vs tile AABBs. Locked doors, walls, props and hiding spots stop her. */
export function circleHitsSolid(world, x, y) {
  const minCol = Math.floor(x - R);
  const maxCol = Math.floor(x + R);
  const minRow = Math.floor(y - R);
  const maxRow = Math.floor(y + R);
  for (let row = minRow; row <= maxRow; row += 1) {
    for (let col = minCol; col <= maxCol; col += 1) {
      const cell = cellAt(world.tiles, col, row);
      if (!cell?.blocksMove) continue;
      const nearX = Math.max(col, Math.min(x, col + 1));
      const nearY = Math.max(row, Math.min(y, row + 1));
      const dx = x - nearX;
      const dy = y - nearY;
      if (dx * dx + dy * dy < R * R) return true;
    }
  }
  return false;
}

function slide(ruby, world, dx, dy) {
  ruby.x += dx;
  ruby.y += dy;
  if (!circleHitsSolid(world, ruby.x, ruby.y)) return;
  ruby.x -= dx;
  ruby.y -= dy;
}

/** WASD / arrows, Shift sneak, Space sprint, smooth accel, wall slide. */
export function updateRuby(session, input, world, dt) {
  const ruby = session.ruby;
  ruby.prevX = ruby.x;
  ruby.prevY = ruby.y;
  ruby.age += dt;
  if (ruby.hidden) {
    ruby.vx = 0;
    ruby.vy = 0;
    ruby.moving = false;
    const peek = (ruby.hideSpot?.char === 'u' || ruby.hideSpot?.char === 'p') && !!input.mouse.right;
    ruby.aiming = peek;
    ruby.stance = peek ? 'aim' : 'hidden';
    if (peek && session.camera) {
      const worldPoint = screenToWorld(session.camera, input.mouse.x, input.mouse.y);
      const dx = worldPoint.x / CONFIG.tileSize - ruby.x;
      const dy = (worldPoint.y - CONFIG.hudTop) / CONFIG.tileSize - ruby.y;
      if (dx * dx + dy * dy > 0.002) ruby.facing = Math.atan2(dy, dx);
    }
    return;
  }

  let ix = axis(input, 'KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight');
  let iy = axis(input, 'KeyW', 'KeyS', 'ArrowUp', 'ArrowDown');
  const len = Math.hypot(ix, iy);
  if (len > 0) { ix /= len; iy /= len; }

  const sneak = input.held('ShiftLeft') || input.held('ShiftRight');
  const sprint = input.held('Space');
  const aiming = !!input.mouse.right;
  ruby.aiming = aiming;
  let mul = 1;
  ruby.stance = 'walk';
  if (sneak && !sprint) { mul = CONFIG.player.sneakSpeed; ruby.stance = 'sneak'; }
  if (sprint) { mul = CONFIG.player.sprintSpeed; ruby.stance = 'sprint'; }
  if (aiming) mul *= CONFIG.player.aimSpeed;

  const moving = len > 0;
  if (!moving) ruby.stance = aiming ? 'aim' : 'idle';
  const speed = CONFIG.player.walkTilesPerSec * mul;
  const blend = 1 - Math.exp(-dt / CONFIG.player.accelerationSeconds);
  ruby.vx += (ix * speed - ruby.vx) * blend;
  ruby.vy += (iy * speed - ruby.vy) * blend;
  slide(ruby, world, ruby.vx * dt, 0);
  slide(ruby, world, 0, ruby.vy * dt);

  ruby.moving = Math.hypot(ruby.vx, ruby.vy) > 0.2;
  if (aiming && session.camera) {
    const worldPoint = screenToWorld(session.camera, input.mouse.x, input.mouse.y);
    const dx = worldPoint.x / CONFIG.tileSize - ruby.x;
    const dy = (worldPoint.y - CONFIG.hudTop) / CONFIG.tileSize - ruby.y;
    if (dx * dx + dy * dy > 0.002) ruby.facing = Math.atan2(dy, dx);
  } else if (ruby.moving) {
    ruby.facing = Math.atan2(ruby.vy, ruby.vx);
  }
  if (ruby.moving) {
    const step = sprint ? 0.22 : sneak ? 0.48 : 0.34;
    ruby.walkPhase += (dt * Math.PI) / step;
  }
}
