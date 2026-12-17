/** Shutter crops: warm grade, vignette, grain, and a capped album of JPEG prints. */

import { CONFIG } from '../config.js';

const KEY = 'exposure-velvet-prints';
const CAP = 1500000;
const decoded = new Map();
const newsCache = new WeakMap();

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function loadBook() {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeBook(book) {
  let guard = 0;
  while (guard < 48) {
    guard += 1;
    try {
      const text = JSON.stringify(book);
      if (text.length > CAP && book.length) {
        const gag = book.findIndex((item) => item.gag);
        if (gag >= 0) book.splice(gag, 1);
        else book.shift();
        continue;
      }
      localStorage.setItem(KEY, text);
      return;
    } catch {
      if (!book.length) return;
      const gag = book.findIndex((item) => item.gag);
      if (gag >= 0) book.splice(gag, 1);
      else book.shift();
    }
  }
}

/** Id used in the album and in the print store. */
export function printId(photo) {
  if (photo?.id) return photo.id;
  const level = photo?.levelId ?? 0;
  const key = photo?.evidenceId || photo?.label || 'frame';
  return `${level}:${key}`;
}

/** Light photo look on a crop that already holds the world. */
export function gradePrint(canvas, { flash = false } = {}) {
  if (!canvas) return canvas;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = 'rgba(255, 186, 120, 0.28)';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = 'rgba(255, 214, 170, 0.1)';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  if (flash) {
    const bloom = ctx.createRadialGradient(w * 0.5, h * 0.42, 8, w * 0.5, h * 0.46, w * 0.7);
    bloom.addColorStop(0, 'rgba(255, 250, 236, 0.62)');
    bloom.addColorStop(0.4, 'rgba(255, 228, 186, 0.18)');
    bloom.addColorStop(1, 'rgba(255, 228, 186, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);
  }
  const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.22, w / 2, h / 2, w * 0.72);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(36, 16, 8, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i += 1) {
    ctx.fillStyle = hash(i + 3) > 0.5 ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)';
    ctx.fillRect(Math.floor(hash(i * 2.1) * w), Math.floor(hash(i * 5.3) * h), 1, 1);
  }
  ctx.restore();
  return canvas;
}

/** Copy a logical-pixel rect of the rendered frame into a 320×240 print. */
export function cropPrint(source, sx, sy, sw, sh, flash) {
  const out = document.createElement('canvas');
  out.width = 320;
  out.height = 240;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const dpr = source.width / CONFIG.logicalWidth;
  const left = Math.max(0, Math.min(source.width - sw * dpr, (sx - sw / 2) * dpr));
  const top = Math.max(0, Math.min(source.height - sh * dpr, (sy - sh / 2) * dpr));
  ctx.drawImage(source, left, top, sw * dpr, sh * dpr, 0, 0, 320, 240);
  return gradePrint(out, { flash });
}

export function jpegOf(canvas) {
  const small = document.createElement('canvas');
  small.width = 192;
  small.height = 144;
  const ctx = small.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(canvas, 0, 0, 192, 144);
  return small.toDataURL('image/jpeg', 0.58);
}

/** Keep the latest print of each id. Oldest gag shots leave first. */
export function rememberPrint(photo) {
  if (!photo?.jpeg || typeof localStorage === 'undefined') return;
  const id = printId(photo);
  const book = loadBook().filter((item) => item.id !== id);
  book.push({ id, gag: !!photo.gag, jpeg: photo.jpeg });
  writeBook(book);
}

function decodePrint(jpeg) {
  const hit = decoded.get(jpeg);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 144;
  const img = new Image();
  img.onload = () => {
    canvas.width = img.naturalWidth || 192;
    canvas.height = img.naturalHeight || 144;
    canvas.getContext('2d').drawImage(img, 0, 0);
    canvas.ready = true;
  };
  img.src = jpeg;
  decoded.set(jpeg, canvas);
  return canvas;
}

/** Attach stored frames onto album records. The canvas fills in on the next paint. */
export function attachPrints(photos) {
  const book = loadBook();
  const byId = new Map(book.map((row) => [row.id, row]));
  return (photos || []).map((photo) => {
    const id = printId(photo);
    const row = byId.get(id);
    if (!row?.jpeg) return { ...photo, id };
    return { ...photo, id, image: decodePrint(row.jpeg) };
  });
}

/** Halftone plate so a real frame reads as newsprint. */
export function newsprintOf(image) {
  if (!image) return null;
  const cached = newsCache.get(image);
  if (cached) return cached;
  const w = 360;
  const h = 200;
  const iw = image.width || 320;
  const ih = image.height || 240;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#efe2c4';
  ctx.fillRect(0, 0, w, h);
  ctx.filter = 'grayscale(1) contrast(1.28) brightness(1.12)';
  ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.filter = 'none';
  const pixels = ctx.getImageData(0, 0, w, h).data;
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = 'rgba(48, 32, 18, 0.9)';
  const step = 5;
  for (let y = 2; y < h; y += step) {
    for (let x = (y / step) % 2 ? 2 : 4; x < w; x += step) {
      const i = (y * w + x) * 4;
      const lum = (pixels[i] * 0.3 + pixels[i + 1] * 0.59 + pixels[i + 2] * 0.11) / 255;
      const radius = (1 - lum) * 1.25;
      if (radius < 0.45) continue;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  newsCache.set(image, out);
  return out;
}
