/** Showcase shots only: drop a sprite that the HUD or the left edge would slice. */

import { CONFIG } from '../config.js';
import { playfield } from './playfield.js';
import { shotQuery } from '../ui/ui-theme.js';

function showcaseFrame() {
  const q = shotQuery();
  return !!(q.review && (q.scene === 'blackout' || q.scene === 'search'));
}

function logicalPoint(ctx, x, y) {
  const t = ctx.getTransform();
  const dpr = (ctx.canvas?.width || CONFIG.logicalWidth) / CONFIG.logicalWidth;
  return {
    x: (t.a * x + t.c * y + t.e) / dpr,
    y: (t.b * x + t.d * y + t.f) / dpr,
  };
}

/** Bake canvases are 1:1 with the map. The playfield camera is zoomed past that. */
function cameraSpace(ctx) {
  if (!ctx?.getTransform) return false;
  const t = ctx.getTransform();
  const dpr = (ctx.canvas?.width || CONFIG.logicalWidth) / CONFIG.logicalWidth;
  return Math.hypot(t.a, t.b) / dpr > 1.15;
}

/**
 * True when a circle in the current user space crosses the playfield's left
 * edge or the bottom of the top HUD. Fully inside and fully outside are kept
 * (outside is already clipped; the floor underneath still fills the frame).
 */
function crossesFrame(ctx, minX, minY, maxX, maxY) {
  const view = playfield().view;
  const crossesLeft = minX < view.x - 0.5 && maxX > view.x + 0.5;
  const crossesTop = minY < view.y - 0.5 && maxY > view.y + 0.5;
  return crossesLeft || crossesTop;
}

export function spriteSliced(ctx, x, y, radius) {
  if (!showcaseFrame() || !cameraSpace(ctx)) return false;
  const center = logicalPoint(ctx, x, y);
  const edge = logicalPoint(ctx, x + radius, y);
  const rad = Math.hypot(edge.x - center.x, edge.y - center.y);
  return crossesFrame(ctx, center.x - rad, center.y - rad, center.x + rad, center.y + rad);
}

/** Axis-aligned rect in the same user space as spriteSliced. */
export function rectSliced(ctx, x, y, w, h) {
  if (!showcaseFrame() || !cameraSpace(ctx)) return false;
  const corners = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
  const pts = corners.map(([px, py]) => logicalPoint(ctx, px, py));
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  return crossesFrame(ctx, minX, minY, maxX, maxY);
}
