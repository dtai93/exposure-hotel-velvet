/** After the shutter: a print slides in, develops, and takes its stars. */

import { CONFIG } from '../config.js';
import { getLevel } from '../levels/level-index.js';
import { fastForwardReview, createPlaySession } from '../world/play-session.js';
import { loadLevel } from '../world/level-loader.js';
import { MONO, setFont, createPointerEdge } from './ui-draw.js';
import { paintPolaroid } from './polaroid-card.js';

const IDLE = {
  mouse: { x: 640, y: 400, left: false, right: false, wheel: 0, inside: false },
  held() { return false; },
  pressed() { return false; },
  endFrame() {},
};

function project(cam, wx, wy) {
  const px = wx * CONFIG.tileSize;
  const py = CONFIG.hudTop + wy * CONFIG.tileSize;
  const playY = CONFIG.hudTop + (CONFIG.rows * CONFIG.tileSize) / 2;
  return {
    x: (px - cam.x) * cam.zoom + CONFIG.logicalWidth / 2,
    y: (py - cam.y) * cam.zoom + playY,
  };
}

function fillRoundChip(ctx, x, y) {
  ctx.fillStyle = 'rgba(8, 6, 10, 0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, 124, 24, 6);
  ctx.fill();
}

function crop(canvas, sx, sy) {
  const dpr = canvas.width / CONFIG.logicalWidth;
  const shot = document.createElement('canvas');
  shot.width = 320;
  shot.height = 220;
  const sw = 180 * dpr;
  const sh = 124 * dpr;
  const left = Math.max(0, Math.min(canvas.width - sw, (sx - 90) * dpr));
  const top = Math.max(0, Math.min(canvas.height - sh, (sy - 62) * dpr));
  shot.getContext('2d').drawImage(canvas, left, top, sw, sh, 0, 0, 320, 220);
  return shot;
}

/** Queue a print on the live session. The level scene draws it for 1.6 s. */
export function pushPhotoReview(session, photo) {
  session.photoSlide = {
    life: 1.6,
    photo: { stars: 3, kind: 'sign', caption: 'got it', ...photo, develop: 0 },
  };
}

export function drawPhotoReview(ctx, session) {
  const slide = session?.photoSlide;
  if (!slide || slide.life <= 0) return;
  const t = 1.6 - slide.life;
  const enter = Math.max(0, Math.min(1, t / 0.35));
  const eased = 1 - (1 - enter) ** 3;
  const develop = Math.max(0, Math.min(1, (t - 0.28) / 0.7));
  const x = 1280 - eased * 300;
  const y = 150 + (1 - eased) * 40;
  paintPolaroid(ctx, { ...slide.photo, develop }, x, y, 250, 310);
  if (develop > 0.85) {
    setFont(ctx, 800, 14, MONO);
    ctx.fillStyle = '#f0c14a';
    ctx.textAlign = 'left';
    ctx.fillText('KEY MOMENT', x + 28, y + 300);
  }
}

export function tickPhotoReview(session, dt) {
  const slide = session?.photoSlide;
  if (!slide) return;
  slide.life -= dt;
  if (slide.life <= 0) session.photoSlide = null;
}

export function createPhotoReviewScreen({ canvas, ctx, renderer, input, save, onDone }) {
  const pointer = createPointerEdge();
  let world = null;
  let session = null;
  let frozen = null;
  let image = null;
  let time = 1.7;

  return {
    enter() {
      world = loadLevel(getLevel(2));
      session = createPlaySession(world, save, 'photo', '');
      fastForwardReview(session, IDLE, world, save, 0);
      const cam = session.camera;
      cam.zoom = 1;
      cam.blend = 0;
      cam.x = CONFIG.logicalWidth / 2;
      cam.y = CONFIG.hudTop + (CONFIG.rows * CONFIG.tileSize) / 2;
      cam.lockedOverview = true;
      frozen = null;
      image = null;
      time = 1.7;
      pointer.arm();
    },
    update(dt) {
      time += dt;
      if (pointer.click(input) || input.pressed('Enter') || input.pressed('Space') || input.pressed('Escape')) onDone?.();
      input.endFrame();
    },
    render() {
      if (!session) return;
      if (!frozen) {
        renderer.draw(world, { simTime: 3, session, hideChrome: true, seed: 1, input: IDLE, save }, 1);
        frozen = document.createElement('canvas');
        frozen.width = canvas.width;
        frozen.height = canvas.height;
        frozen.getContext('2d').drawImage(canvas, 0, 0);
        const countess = session.cast.find((actor) => actor.id === 'countess') || session.ruby;
        const at = project(session.camera, countess.x, countess.y);
        image = crop(canvas, at.x, at.y);
      }
      const dpr = canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(frozen, 0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      ctx.fillStyle = 'rgba(6,4,10,0.28)';
      ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      const develop = Math.max(0, Math.min(1, (time - 0.2) / 0.8));
      paintPolaroid(ctx, {
        image, kind: 'toast', caption: 'cheers, liars', stars: 5, develop, rot: -0.03,
      }, 900, 168, 280, 350);
      fillRoundChip(ctx, 918, 184);
      setFont(ctx, 800, 12, MONO);
      ctx.fillStyle = '#f0c14a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('KEY MOMENT', 930, 198);
    },
  };
}
