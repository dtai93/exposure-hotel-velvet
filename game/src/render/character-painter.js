/** People. Assembles a posed figure, a flashlight pool, and the state icon. */

import { paintArms, paintFace, paintFeet, paintHead, paintLegs, paintRim, paintShadows, paintSwimmer, paintTorso } from './character-anatomy.js';
import { CHARACTER_LOOKS, crownLift, resolveAppearance } from './character-looks.js';
import { footPose, gaitOf, limbPose, localLight } from './character-pose.js';
import { paintCamera, paintHat, paintScarfKnot, paintScarfTail, paintWardrobe } from './character-wardrobe.js';

export { CHARACTER_LOOKS };

/** Render-only pop. +20% over GB-3c (1.17), about 1.40× the pre-GB-3c baseline.
 *  Physics and collision stay on the actor radius. */
const RENDER_POP = 1.404;

/** Screen-space warm pool in front of a guard. Call before the body. */
export function paintFlashlightPool(ctx, actor, time) {
  const look = CHARACTER_LOOKS[actor.look];
  if (!look?.flashlight || (actor.fade ?? 1) < 0.4) return;
  const reach = look.beam || 78;
  const angle = actor.facing + Math.sin(time * 9 + actor.x * 3) * 0.045;
  ctx.save();
  ctx.translate(actor.px, actor.py);
  ctx.rotate(angle);
  ctx.translate(12, 0);
  const g = ctx.createRadialGradient(reach * 0.42, 0, 2, reach * 0.35, 0, reach);
  g.addColorStop(0, 'rgba(255, 214, 150, 0.5)');
  g.addColorStop(0.5, 'rgba(255, 176, 90, 0.14)');
  g.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.arc(0, 0, reach, -0.38, 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Suspicion gauge and ? / ! ring, just above the hair or hat. */
export function paintOverheadIcon(ctx, actor) {
  const suspicion = actor.suspicion || 0;
  if (!actor.icon && suspicion < 0.02) return;
  const look = CHARACTER_LOOKS[actor.look] || CHARACTER_LOOKS.staff;
  const scale = (actor.scale || look.scale || 1) * RENDER_POP;
  const crouch = actor.stance === 'sneak' ? 0.9 : 1;
  const y = actor.py - crownLift(look) * scale * crouch;
  const pop = actor.iconPop ?? 1;
  ctx.save();
  ctx.translate(actor.px, y);
  ctx.scale(pop, pop);
  const radius = 8.4 + (actor.gaugePulse || 0) * 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(12, 8, 12, 0.92)';
  ctx.fill();
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = 'rgba(255,255,255,0.38)';
  ctx.stroke();
  if (suspicion > 0) {
    ctx.beginPath();
    ctx.strokeStyle = suspicion >= 1 ? '#ff3048' : '#ffc14a';
    ctx.lineWidth = 2.15;
    ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + suspicion * Math.PI * 2);
    ctx.stroke();
  }
  if (actor.icon) {
    const alert = actor.icon === '!' || actor.icon === '?!';
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.fillStyle = alert ? '#ff4058' : actor.icon === '?' ? '#ffc14a' : '#f7f4ee';
    ctx.font = '700 12px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const glyph = actor.icon === '...' ? '…' : actor.icon;
    ctx.strokeText(glyph, 0, 0.6);
    ctx.fillText(glyph, 0, 0.6);
  }
  ctx.restore();
}

function screenScale(ctx) {
  const m = ctx.getTransform();
  return Math.hypot(m.a, m.b) || 1;
}

function isRuby(actor) {
  return actor?.look === 'ruby' || actor?.look === 'ruby-uniform' || actor?.id === 'ruby' || actor?.role === 'player';
}

function isGuard(actor) {
  return actor?.mind === 'guard' || actor?.role === 'guard';
}

/** Floor ring under Ruby. Stroke widths are screen pixels at 1280. */
function paintPlayerHalo(ctx, actor, scale) {
  const k = screenScale(ctx);
  const radius = 28 * scale * 1.25;
  ctx.save();
  ctx.translate(actor.px, actor.py + 2);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(8, 10, 14, 0.92)';
  ctx.lineWidth = 6 / k;
  ctx.stroke();
  ctx.strokeStyle = '#2fe0d0';
  ctx.lineWidth = 3 / k;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4.2 / k, 0, Math.PI * 2);
  ctx.strokeStyle = '#f2c94c';
  ctx.lineWidth = 1.4 / k;
  ctx.stroke();
  ctx.restore();
}

/** One figure. px/py are canvas pixels. facing 0 is east. */
export function paintCharacter(ctx, actor, time) {
  const fade = actor.fade ?? 1;
  if (fade <= 0.02) return;
  const base = CHARACTER_LOOKS[actor.look] || CHARACTER_LOOKS.staff;
  const look = resolveAppearance(base, actor);
  const light = localLight(actor);
  const gait = gaitOf(actor, time);
  const pose = limbPose(look, gait);
  const feet = footPose(look, gait, actor.seated);
  let scale = (actor.scale || look.scale || 1) * RENDER_POP;
  scale *= 1 + Math.sin(time * 1.88 + (actor.x || 0)) * (gait.moving ? 0.004 : 0.015);
  const duck = fade < 0.98 ? 1 - fade : 0;
  ctx.save();
  ctx.globalAlpha = fade;
  if (actor.inWater) {
    ctx.strokeStyle = 'rgba(190, 250, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(actor.px, actor.py + 6, 14 * scale, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    paintShadows(ctx, actor, scale, look);
    if (isGuard(actor)) {
      ctx.save();
      ctx.translate(actor.px, actor.py + 2.2 * scale);
      ctx.fillStyle = 'rgba(12, 8, 16, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 1.2 * scale, 16 * scale, 5.2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  if (isRuby(actor)) paintPlayerHalo(ctx, actor, scale);
  ctx.translate(actor.px, actor.py);
  ctx.rotate((actor.facing || 0) + Math.PI / 2);
  ctx.scale(scale, scale * (gait.sneak ? 0.86 : 1) * (1 - duck * 0.32));
  if (gait.sneak) ctx.translate(0, 3.5);
  if (duck) ctx.translate(0, duck * 6);
  if (actor.seated) ctx.translate(0, 2.5);
  if (gait.sprint) ctx.translate(0, -1.3);
  ctx.translate(gait.sway * 0.28, gait.bob);
  if (look.swim && actor.inWater) {
    paintSwimmer(ctx, look, pose, light);
    paintHat(ctx, look, light);
    paintFace(ctx, look, light);
  } else {
    const skirt = look.gown === 'huge' || look.robe;
    if (!skirt) paintLegs(ctx, look, feet, light);
    paintTorso(ctx, look, gait, light);
    paintFeet(ctx, look, feet, light);
    paintArms(ctx, look, pose, light);
    paintWardrobe(ctx, look, gait, pose, light, actor, time);
    paintHead(ctx, look, light);
    paintHat(ctx, look, light);
    paintFace(ctx, look, light);
    if (look.camera) paintCamera(ctx, actor, time);
    if (look.scarf) {
      paintScarfTail(ctx, look, gait, time);
      paintScarfKnot(ctx, look, light);
    }
  }
  paintRim(ctx, light, look);
  if (isGuard(actor)) {
    const k = screenScale(ctx);
    ctx.strokeStyle = 'rgba(10, 6, 14, 0.9)';
    ctx.lineWidth = 2 / k;
    ctx.beginPath();
    ctx.ellipse(0, -3.5, 15.2, 19.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (actor.hidden || actor.inDarkness) {
    ctx.strokeStyle = 'rgba(64, 220, 255, 0.95)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, -1.2, 14.6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
