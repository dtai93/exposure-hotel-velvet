import { paintVehicles } from './prop-painter-vehicles.js';
import { paintFurniture } from './prop-painter-furniture.js';
import { paintFixtures } from './prop-painter-fixtures.js';

/** Rounded rectangle path. Radius shrinks to fit tiny props. */
export function traceRound(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, color) {
  traceRound(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

/** Soft contact shadow under a prop. */
export function groundShadow(ctx, x, y, w, h, alpha = 0.34) {
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 2, y + h / 2 + 4, Math.max(4, w * 0.46), Math.max(3, h * 0.36), 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Realistic props for the baked layer. Unknown levels are left alone. */
export function paintLevelProps(ctx, world) {
  paintVehicles(ctx, world);
  paintFurniture(ctx, world);
  paintFixtures(ctx, world);
}
