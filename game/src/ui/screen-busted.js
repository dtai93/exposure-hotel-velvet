/** Loss screen. Frozen lobby, red cones, Marge's burst, a CCTV still. */

import { CONFIG } from '../config.js';
import { refreshGuardVision } from '../ai/guard-brain.js';
import { getLevel } from '../levels/level-index.js';
import { createPlaySession } from '../world/play-session.js';
import { loadLevel } from '../world/level-loader.js';
import { FONT, MONO, fillRound, strokeRound, setFont, hit, createPointerEdge } from './ui-draw.js';
import { paintPortrait } from './portrait-painter.js';

const BUTTONS = [
  { id: 'retry', label: 'Retry' },
  { id: 'checkpoint', label: 'Checkpoint' },
  { id: 'quit', label: 'Quit' },
];

function isOpen(world, col, row) {
  const cell = world.tiles[row]?.[col];
  return !!(cell && !cell.blocksMove && cell.kind !== 'water');
}

function findOpen(world, col, row) {
  if (isOpen(world, col, row)) return [col + 0.45, row + 0.45];
  for (let radius = 1; radius <= 3; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (isOpen(world, col + dx, row + dy)) return [col + dx + 0.45, row + dy + 0.45];
      }
    }
  }
  return null;
}

function place(actor, x, y, faceX, faceY) {
  actor.x = x;
  actor.y = y;
  actor.prevX = x;
  actor.prevY = y;
  actor.vx = 0;
  actor.vy = 0;
  actor.facing = Math.atan2(faceY - y, faceX - x);
  actor.baseFacing = actor.facing;
  actor.moving = false;
  actor.bark = '';
  actor.barkLife = 0;
}

function stageAmbush(session, world) {
  const ruby = session.ruby;
  const spot = findOpen(world, 20, 13) || [ruby.x, ruby.y];
  place(ruby, spot[0], spot[1], spot[0] + 1, spot[1]);
  ruby.hidden = false;
  ruby.hideSpot = null;
  ruby.fade = 1;
  ruby.aiming = false;
  ruby.stance = 'idle';
  ruby.disguised = false;
  ruby.look = 'ruby';
  const guards = session.cast.filter((actor) => actor.mind === 'guard' && actor.type !== 'staff' && actor.type !== 'cctv');
  [[12, 8], [28, 10], [24, 16]].forEach((cell, i) => {
    const guard = guards[i];
    const open = guard && findOpen(world, cell[0], cell[1]);
    if (!open) return;
    place(guard, open[0], open[1], ruby.x, ruby.y);
    guard._caught = true;
  });
  for (const guard of guards) {
    const dist = Math.hypot(guard.x - ruby.x, guard.y - ruby.y);
    if (!guard._caught && (dist < 1.4 || dist > 8)) continue;
    guard.facing = Math.atan2(ruby.y - guard.y, ruby.x - guard.x);
    guard.baseFacing = guard.facing;
    guard._hot = true;
  }
  refreshGuardVision(session, world);
  for (const guard of guards) {
    if (!guard._hot) continue;
    guard.state = 'ALERT';
    guard.suspicion = 1;
    guard.icon = '!';
    guard.iconPop = 1;
    guard.bark = '';
    guard.barkLife = 0;
    guard.facing = Math.atan2(ruby.y - guard.y, ruby.x - guard.x);
    guard.baseFacing = guard.facing;
  }
  session.busted = null;
  session.vignette = 0;
  session.shake = 0;
  session.nearMiss = 0;
  session.flash = 0;
  const cam = session.camera;
  cam.zoom = 1;
  cam.blend = 0;
  cam.x = CONFIG.logicalWidth / 2;
  cam.y = CONFIG.hudTop + (CONFIG.rows * CONFIG.tileSize) / 2;
  cam.vx = 0;
  cam.vy = 0;
  cam.vz = 0;
  cam.lockedOverview = true;
}

function project(cam, wx, wy) {
  const px = wx * CONFIG.tileSize;
  const py = CONFIG.hudTop + wy * CONFIG.tileSize;
  const playY = CONFIG.hudTop + (CONFIG.rows * CONFIG.tileSize) / 2;
  return {
    x: (px - cam.x) * cam.zoom + CONFIG.logicalWidth / 2,
    y: (py - cam.y) * cam.zoom + playY,
  };
}

function copyCanvas(canvas) {
  const shot = document.createElement('canvas');
  shot.width = canvas.width;
  shot.height = canvas.height;
  shot.getContext('2d').drawImage(canvas, 0, 0);
  return shot;
}

function cropStill(canvas, sx, sy) {
  const dpr = canvas.width / CONFIG.logicalWidth;
  const still = document.createElement('canvas');
  still.width = 300;
  still.height = 176;
  const sw = 220 * dpr;
  const sh = 128 * dpr;
  const left = Math.max(0, Math.min(canvas.width - sw, (sx - 110) * dpr));
  const top = Math.max(0, Math.min(canvas.height - sh, (sy - 64) * dpr));
  still.getContext('2d').drawImage(canvas, left, top, sw, sh, 0, 0, 300, 176);
  return still;
}

function burst(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  const spikes = 16;
  for (let i = 0; i < spikes; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / spikes;
    const radX = i % 2 === 0 ? rx : rx * 0.62;
    const radY = i % 2 === 0 ? ry : ry * 0.62;
    const px = cx + Math.cos(angle) * radX;
    const py = cy + Math.sin(angle) * radY;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function buttonRects() {
  return BUTTONS.map((_, i) => ({ x: 330 + i * 220, y: 736, w: 200, h: 44 }));
}

export function createBustedScreen({ canvas, ctx, renderer, input, save, onRetry, onCheckpoint, onQuit }) {
  const pointer = createPointerEdge();
  let world = null;
  let session = null;
  let frozen = null;
  let still = null;
  let line = 'Smile for MY camera.';
  let time = 0;
  let index = 0;
  let checkpoint = false;

  function choose(id) {
    if (id === 'retry') onRetry?.();
    else if (id === 'checkpoint') {
      if (checkpoint) onCheckpoint?.();
      else onRetry?.();
    } else onQuit?.();
  }

  return {
    enter(params) {
      const live = params?.session;
      line = live?.busted?.line || 'Smile for MY camera.';
      checkpoint = !!live?.checkpoint;
      world = params?.world || loadLevel(getLevel(2));
      if (params?.showcase || !live) {
        session = createPlaySession(world, save, '', '');
        stageAmbush(session, world);
        checkpoint = false;
      } else {
        session = live;
        session.busted = null;
        session.vignette = 0;
        session.shake = 0;
        session.nearMiss = 0;
      }
      frozen = null;
      still = null;
      time = 0;
      index = 0;
      pointer.arm();
    },
    update(dt) {
      time += dt;
      const rects = buttonRects();
      const hover = rects.findIndex((rect) => hit(rect, input.mouse.x, input.mouse.y));
      if (hover >= 0) index = hover;
      if (input.pressed('ArrowLeft')) index = (index + 2) % 3;
      if (input.pressed('ArrowRight')) index = (index + 1) % 3;
      const click = pointer.click(input);
      if (input.pressed('Enter') || input.pressed('Space') || input.pressed('KeyR')) choose(BUTTONS[index].id);
      else if (click && hover >= 0) choose(BUTTONS[hover].id);
      else if (input.pressed('Escape')) onQuit?.();
      input.endFrame();
    },
    render() {
      if (!session || !world) return;
      if (!frozen) {
        renderer.draw(world, {
          simTime: 6,
          session,
          hideChrome: true,
          seed: 1,
          input,
          save,
        }, 1);
        frozen = copyCanvas(canvas);
        const at = project(session.camera, session.ruby.x, session.ruby.y);
        still = cropStill(canvas, at.x, at.y);
      }
      const dpr = canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(frozen, 0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      const vignette = ctx.createRadialGradient(640, 430, 160, 640, 420, 760);
      vignette.addColorStop(0, 'rgba(40,0,8,0.05)');
      vignette.addColorStop(1, 'rgba(40,0,8,0.55)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      paintComic(ctx, line, time);
      paintMonitor(ctx, still, time);
      ctx.fillStyle = 'rgba(8,4,8,0.72)';
      ctx.fillRect(0, 720, CONFIG.logicalWidth, 80);
      buttonRects().forEach((rect, i) => {
        const on = i === index;
        const dim = BUTTONS[i].id === 'checkpoint' && !checkpoint;
        fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? 'rgba(255,45,58,0.35)' : 'rgba(255,255,255,0.05)');
        strokeRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? '#f0c14a' : 'rgba(255,255,255,0.2)', on ? 2 : 1);
        setFont(ctx, 700, 18, FONT);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = dim ? '#8d8478' : '#f7f3ea';
        ctx.fillText(BUTTONS[i].label, rect.x + rect.w / 2, rect.y + 22);
      });
    },
  };
}

function paintComic(ctx, line, time) {
  const wobble = Math.sin(time * 2.4) * 0.004;
  ctx.save();
  ctx.translate(250, 168);
  ctx.rotate(-0.06 + wobble);
  burst(ctx, 0, 0, 210, 118);
  ctx.fillStyle = '#ff2d3a';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1a060a';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fff6ea';
  ctx.stroke();
  ctx.font = '900 64px "Arial Black", "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#2a060c';
  ctx.strokeText('BUSTED!', 10, -6);
  ctx.fillStyle = '#fff6ea';
  ctx.fillText('BUSTED!', 10, -6);
  ctx.restore();
  fillRound(ctx, 36, 250, 430, 150, 8, '#f4efe6');
  ctx.save();
  ctx.strokeStyle = '#140c10';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 250, 430, 150);
  paintPortrait(ctx, 'marge', 44, 258, 110, 134, '#9eb6d8');
  setFont(ctx, 800, 13, MONO);
  ctx.fillStyle = '#9eb6d8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MARGE', 166, 276);
  setFont(ctx, 700, 18, FONT);
  ctx.fillStyle = '#1a120c';
  wrapLine(ctx, `“${line}”`, 166, 308, 280);
  ctx.restore();
}

function wrapLine(ctx, text, x, y, max) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, y + row * 24);
      line = word;
      row += 1;
    } else line = next;
  }
  ctx.fillText(line, x, y + row * 24);
}

function paintMonitor(ctx, still, time) {
  fillRound(ctx, 900, 470, 348, 230, 10, '#14181c');
  strokeRound(ctx, 900, 470, 348, 230, 10, '#3a4450', 3);
  if (still) ctx.drawImage(still, 914, 492, 320, 176);
  ctx.save();
  ctx.beginPath();
  ctx.rect(914, 492, 320, 176);
  ctx.clip();
  ctx.fillStyle = 'rgba(80,255,160,0.05)';
  for (let y = 492; y < 668; y += 3) ctx.fillRect(914, y, 320, 1);
  const scan = 492 + ((time * 40) % 176);
  ctx.fillStyle = 'rgba(180,255,200,0.18)';
  ctx.fillRect(914, scan, 320, 8);
  ctx.restore();
  setFont(ctx, 700, 12, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7dffb0';
  ctx.fillText('CAM 03', 922, 506);
  ctx.fillStyle = '#ff4458';
  ctx.beginPath();
  ctx.arc(1004, 506, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#d8ffe8';
  ctx.fillText('23:47:06', 1224, 506);
  setFont(ctx, 700, 11, MONO);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9aa6b0';
  ctx.fillText('HOTEL VELVET  ·  SECURITY', 922, 682);
}
