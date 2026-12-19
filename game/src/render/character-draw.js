/** Shared fills. A 0.72 local stroke is about 2px once the 1.40 pop and 2× camera scale it. */

import { tintHex } from './character-looks.js';

export const INK = '#120a1c';

export function ink(ctx, width = 0.74) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function litFill(ctx, x, y, rx, ry, light, base, shade) {
  const g = ctx.createLinearGradient(
    x - light.x * rx,
    y - light.y * ry,
    x + light.x * rx,
    y + light.y * ry,
  );
  g.addColorStop(0, shade);
  g.addColorStop(0.42, base);
  g.addColorStop(0.78, tintHex(base, 0.16));
  g.addColorStop(1, tintHex(base, 0.34));
  ctx.fillStyle = g;
}

export function fillEllipse(ctx, x, y, rx, ry, light, base, shade, stroke = 0.74) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.35, rx), Math.max(0.35, ry), 0, 0, Math.PI * 2);
  litFill(ctx, x, y, Math.max(rx, 1), Math.max(ry, 1), light, base, shade);
  ctx.fill();
  if (stroke) ink(ctx, stroke);
}

/** Tapered limb with round caps. Radii may differ. */
export function traceCapsule(ctx, a, b, r0, r1) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 0.001;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const steps = 5;
  ctx.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const ang = -Math.PI / 2 + (Math.PI * i) / steps;
    const lx = Math.cos(ang);
    const ly = Math.sin(ang);
    ctx.lineTo(b.x + ux * lx * r1 + px * ly * r1, b.y + uy * lx * r1 + py * ly * r1);
  }
  for (let i = 0; i <= steps; i += 1) {
    const ang = Math.PI / 2 + (Math.PI * i) / steps;
    const lx = Math.cos(ang);
    const ly = Math.sin(ang);
    ctx.lineTo(a.x + ux * lx * r0 + px * ly * r0, a.y + uy * lx * r0 + py * ly * r0);
  }
  ctx.closePath();
}

export function fillLimb(ctx, a, b, r0, r1, base, shade, light) {
  traceCapsule(ctx, a, b, r0, r1);
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  litFill(ctx, mx, my, r0 + 6, r0 + 6, light, base, shade);
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 0.74;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 248, 236, 0.35)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(a.x + light.x * r0 * 0.25, a.y + light.y * r0 * 0.25);
  ctx.lineTo(b.x + light.x * r1 * 0.25, b.y + light.y * r1 * 0.25);
  ctx.stroke();
}
