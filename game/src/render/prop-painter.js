import { paintVehicles } from './prop-painter-vehicles.js';
import { paintFurniture } from './prop-painter-furniture.js';
import { paintFixtures, paintPlants } from './prop-painter-fixtures.js';
import { paintFloorDressing, paintWallDressing } from './prop-painter-details.js';
import { paintRooftop } from './prop-painter-rooftop.js';
import { paintVip } from './prop-painter-vip.js';
import { paintSuite } from './prop-painter-suite.js';
import { paintPillars } from './material-walls.js';

/** Render-only chunk. Tile collision is unchanged. */
export const PROP_POP = 1.3;
export const PROP_INK = '#120a1c';

/** Grow a drawing around its own center. factor ~1.25–1.35. */
export function scaleAbout(ctx, cx, cy, factor, draw) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(factor, factor);
  ctx.translate(-cx, -cy);
  draw();
  ctx.restore();
}

export function propInk(ctx, width = 1.55) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = PROP_INK;
  ctx.stroke();
}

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
export function groundShadow(ctx, x, y, w, h, alpha = 0.42) {
  ctx.fillStyle = `rgba(18,10,28,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 2, y + h / 2 + 4, Math.max(4, w * 0.5), Math.max(3, h * 0.4), 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Realistic props for the baked layer. Unknown levels are left alone. */
export function paintLevelProps(ctx, world) {
  paintFloorDressing(ctx, world);
  paintVehicles(ctx, world);
  paintFurniture(ctx, world);
  paintFixtures(ctx, world);
  paintRooftop(ctx, world);
  paintVip(ctx, world);
  paintSuite(ctx, world);
  paintWallDressing(ctx, world);
}

/** Same chunky props, painted after the night veil so they stay readable in indigo shadow. */
export function paintPropLift(ctx, world) {
  paintFurniture(ctx, world);
  paintPlants(ctx, world);
  paintPillars(ctx, world);
}
