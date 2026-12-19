import { CONFIG } from '../config.js';

/** Glass chip. x/y is the top-left, or the top-center when align is center. */
export function drawChip(ctx, x, y, text, opts) {
  return paintChip(ctx, x, y, text, opts);
}

/** Shared chip, type and screen rects for the stealth readouts. */

const widthCache = new Map();
let scratch = null;

export const COLORS = {
  text: '#F4EDE0',
  secondary: '#B9AFA2',
  gold: '#FFD36A',
  goldLine: '#C9A35A',
  safe: '#39E07A',
  exit: '#2BFF88',
  suspicious: '#FFB23E',
  alert: '#FF3B3B',
  deepAlert: '#D0102A',
  camera: '#EAF6FF',
  cameraEdge: '#9ED8FF',
  hidden: '#7FD7FF',
  disguised: '#D7B5FF',
  noise: '#FFFFFF',
  guardNoise: '#FF8A8A',
  ghost: '#FFFFFF',
  patrolDot: '#C9D3E0',
  conePatrol: '#FF6A6A',
  dim: '#E8D27A',
  reading: '#9AA3AD',
  panel: 'rgba(10,8,14,0.80)',
  border: 'rgba(201,163,90,0.85)',
  outline: 'rgba(0,0,0,0.85)',
  pipEmpty: '#3A3440',
};

/** Jewel accent per floor. Almanac cards and header pills only. */
export const FLOOR_ACCENTS = {
  1: '#e0b15a',
  2: '#e5b85c',
  3: '#e07a3a',
  4: '#2ec8d8',
  5: '#d42c44',
  6: '#e5c56a',
  7: '#a82844',
  8: '#1fa86a',
  9: '#3ecfc4',
  10: '#e08a6a',
  11: '#4aa3e8',
  12: '#b06ad4',
  13: '#e8a040',
  14: '#c42838',
  15: '#3a6ec8',
  16: '#3a4ad4',
};

/** Logical 1280×720. Scale by canvas/1280 when the backbuffer is not that size. */
export function layoutFor(width = 1280) {
  const s = width / 1280;
  const r = (x, y, w, h) => ({ x: x * s, y: y * s, w: w * s, h: h * s });
  return {
    scale: s,
    topBar: r(0, 0, 1280, 46),
    bottomBar: r(0, 664, 1280, 28),
    proof: r(0, 692, 1280, 28),
    legend: r(8, 628, 920, 26),
    watch: r(952, 54, 320, 602),
    banner: r(80, 70, 700, 82),
    safe: r(8, 54, 928, 600),
    bannerCenterX: 472 * s,
  };
}

export const LAYOUT = layoutFor(1280);

/** Review-shot query. Drawing code uses this so pose data stays untouched. */
export function shotQuery() {
  if (typeof location === 'undefined') return { review: false, scene: '', screen: '' };
  try {
    const params = new URLSearchParams(location.search);
    return {
      review: params.get('review') === '1',
      scene: params.get('scene') || '',
      screen: params.get('screen') || '',
    };
  } catch {
    return { review: false, scene: '', screen: '' };
  }
}

export const SHOT_CHAPTERS = {
  blackout: '1 · HIDDEN — BREAKER BLACKOUT',
  search: '2 · NEAR MISS — GUARD RECOVERING',
  almanac: '3 · 2,048-MISSION ALMANAC',
  results: '4 · GHOST · GRADE S DOSSIER',
};

/** Cover slogan. Fixed so callouts can dodge the same rect the HUD paints. */
export const COVER_SLOGAN = {
  text: 'Stay in the dark. Catch them in the light.',
  x: 172,
  y: 54,
  w: 600,
  h: 42,
};

export function coverSloganRect() {
  const q = shotQuery();
  if (!(q.review && q.scene === 'blackout')) return null;
  return COVER_SLOGAN;
}

/** Shot 2 tension banner. Same top-center family as the cover slogan. */
export const SEARCH_BANNER = {
  x: 236,
  y: 52,
  w: 472,
  h: 62,
};

export function searchBannerRect() {
  const q = shotQuery();
  if (!(q.review && q.scene === 'search')) return null;
  return SEARCH_BANNER;
}

export function playChapter() {
  const q = shotQuery();
  if (!q.review) return '';
  return SHOT_CHAPTERS[q.scene] || '';
}

/** Detection bar and the aiming cluster stacked under it with a clear gap. */
export const HUD_CHROME = {
  detection: { x: 16, y: 80, w: 250, h: 34 },
  finderGap: 10,
  finder: { w: 300, h: 72 },
  header: { x: 492, y: 76, w: 468, h: 46 },
};

export function finderRect() {
  const bar = HUD_CHROME.detection;
  return {
    x: 16,
    y: bar.y + bar.h + HUD_CHROME.finderGap,
    w: HUD_CHROME.finder.w,
    h: HUD_CHROME.finder.h,
  };
}

export function UI_FONT(size, weight = 700) {
  return `${weight} ${size}px "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
}

export function UI_MONO(size, weight = 700) {
  return `${weight} ${size}px Consolas, "Courier New", monospace`;
}

function scratchCtx() {
  if (scratch) return scratch;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 8;
  scratch = canvas.getContext('2d');
  return scratch;
}

/** Cached measureText. The map stays at or under 500 entries. */
export function measureLabel(font, text, ctx) {
  const key = `${font}\0${text}`;
  const cached = widthCache.get(key);
  if (cached != null) return cached;
  const context = ctx || scratchCtx();
  let width = String(text || '').length * 8;
  if (context) {
    context.font = font;
    width = context.measureText(text || '').width;
  }
  if (widthCache.size >= 500) widthCache.delete(widthCache.keys().next().value);
  widthCache.set(key, width);
  return width;
}

/** 2px dark stroke, then the fill. No shadow. */
export function drawTextOutlined(ctx, text, x, y, font, color) {
  ctx.font = font;
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function round(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

/**
 * Glass chip. x/y is the top-left, or the top-center when align is center.
 * Returns the painted rect. icon(ctx, cx, cy) is optional.
 */
function paintChip(ctx, x, y, text, opts = {}) {
  const size = opts.size || 16;
  const font = opts.font || UI_FONT(size, 700);
  const segments = opts.segments || [{ text, color: opts.color || COLORS.text }];
  const full = segments.map((part) => part.text).join('');
  const textW = measureLabel(font, full, ctx);
  const iconW = opts.icon ? 16 : 0;
  const gap = opts.icon ? 4 : 0;
  const padX = opts.padX ?? (opts.paper ? 8 : 5);
  const padY = opts.padY ?? (opts.paper ? 4 : 2);
  const extra = opts.extraW || 0;
  const w = Math.ceil(textW + iconW + gap + extra + padX * 2);
  const h = Math.ceil(Math.max(size, 12) + padY * 2);
  let left = x;
  if (opts.align === 'center') left = x - w / 2;
  else if (opts.align === 'right') left = x - w;
  const top = y;
  ctx.save();
  ctx.globalAlpha = opts.alpha == null ? 1 : opts.alpha;
  round(ctx, left, top, w, h, opts.radius ?? (opts.paper ? 7 : 6));
  ctx.fillStyle = opts.paper ? '#f3e6c8' : COLORS.panel;
  ctx.fill();
  ctx.lineWidth = opts.paper ? 2 : 1;
  ctx.strokeStyle = opts.paper ? '#1a120c' : (opts.border || COLORS.border);
  ctx.stroke();
  if (opts.icon) opts.icon(ctx, left + padX + 8, top + h / 2);
  const textX = left + padX + iconW + gap;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let cursor = textX;
  for (const part of segments) {
    const color = opts.paper ? '#1a120c' : (part.color || COLORS.text);
    if (opts.paper) {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.fillText(part.text, cursor, top + h / 2 + 0.5);
    } else {
      drawTextOutlined(ctx, part.text, cursor, top + h / 2 + 0.5, font, color);
    }
    cursor += measureLabel(font, part.text, ctx);
  }
  ctx.restore();
  return { x: Math.round(left), y: Math.round(top), w, h };
}
