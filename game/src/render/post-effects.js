import { CONFIG } from '../config.js';
import { playfield } from './playfield.js';

const WARMTH = { 1: 0.03, 2: 0.05, 3: 0.04, 4: 0.045, 5: 0.04, 6: 0.04 };

function buildGrain() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(128, 128);
  let state = 0x123456;
  for (let i = 0; i < image.data.length; i += 4) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const tone = state & 255;
    image.data[i] = tone;
    image.data[i + 1] = tone;
    image.data[i + 2] = tone;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function buildVignette() {
  const canvas = document.createElement('canvas');
  canvas.width = CONFIG.logicalWidth;
  canvas.height = CONFIG.logicalHeight;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(640, 349, 180, 640, 349, 620);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(0.72, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(48, 72, 96, 0.035)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Vignette, film grain and a little warmth. Grain offset moves with time. */
export function createPostEffects() {
  const grain = buildGrain();
  const vignette = buildVignette();

  return {
    apply(ctx, world, time) {
      const field = playfield();
      const view = field.view;
      const warm = WARMTH[world.id] ?? 0.028;
      const shiftX = Math.floor((time * 37) % 128);
      const shiftY = Math.floor((time * 19) % 128);
      ctx.save();
      ctx.beginPath();
      ctx.rect(view.x, view.y, view.w, view.h);
      ctx.clip();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = warm;
      ctx.fillStyle = '#ffb070';
      ctx.fillRect(view.x, view.y, view.w, view.h);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.028;
      for (let y = view.y - 128; y < view.y + view.h; y += 128) {
        for (let x = view.x - 128; x < view.x + view.w; x += 128) {
          ctx.drawImage(grain, x + shiftX, y + shiftY);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(vignette, 0, 0);
      ctx.restore();
    },
  };
}
