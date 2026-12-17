import { CONFIG } from '../config.js';

const WARMTH = { 1: 0.02, 2: 0.05, 3: 0.02, 4: 0.015, 5: 0.04, 6: 0.03 };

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
  const gradient = ctx.createRadialGradient(640, 392, 220, 640, 392, 780);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(0.62, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.42)');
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
      const top = CONFIG.hudTop;
      const mapH = CONFIG.rows * CONFIG.tileSize;
      const warm = WARMTH[world.id] ?? 0.06;
      const shiftX = Math.floor((time * 37) % 128);
      const shiftY = Math.floor((time * 19) % 128);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, CONFIG.logicalWidth, mapH);
      ctx.clip();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = warm;
      ctx.fillStyle = '#ffb070';
      ctx.fillRect(0, top, CONFIG.logicalWidth, mapH);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.035;
      for (let y = top - 128; y < top + mapH; y += 128) {
        for (let x = -128; x < CONFIG.logicalWidth; x += 128) {
          ctx.drawImage(grain, x + shiftX, y + shiftY);
        }
      }
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(vignette, 0, 0);
      ctx.restore();
    },
  };
}
