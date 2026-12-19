/** Body, limbs, head and hair. Drawn in the figure's local space. */

import { shadeHex, tintHex } from './character-looks.js';
import { fillEllipse, fillLimb, ink, litFill } from './character-draw.js';

const HEAD_Y = -12.15;
const HEAD_R = 7.2;

function traceCoat(ctx, sway, look) {
  const tailored = look.badge || look.camera || look.flashlight ? 1.06 : 1;
  const sh = (look.broad ? 16.2 : look.flare ? 13.2 : 14.4) * tailored;
  const hip = look.broad ? 11.4 : look.flare ? 13.8 : 9.0;
  const top = look.flare ? -2.6 : -6.5;
  const hem = look.flare ? 8.6 : 7.2;
  const s = sway;
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.bezierCurveTo(sh * 0.48, top - 2.7, sh + 0.4, top + 0.2, sh, top + 3.5);
  ctx.bezierCurveTo(sh * 0.94, 2.4, hip + 0.6, 5.4, hip + s, hem);
  ctx.quadraticCurveTo(s * 0.4, hem + 2.5, -hip + s, hem);
  ctx.bezierCurveTo(-hip - 0.6, 5.4, -sh * 0.94, 2.4, -sh, top + 3.5);
  ctx.bezierCurveTo(-sh - 0.4, top + 0.2, -sh * 0.48, top - 2.7, 0, top);
  ctx.closePath();
}

function paintFolds(ctx, look, sway) {
  ctx.save();
  ctx.globalAlpha *= 0.4;
  ctx.strokeStyle = look.shade;
  ctx.lineWidth = 0.85;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2.4, -2.6);
  ctx.quadraticCurveTo(-4.4 + sway, 2.2, -1.5 + sway, 6.6);
  ctx.moveTo(3.1, -1.8);
  ctx.quadraticCurveTo(4.6 + sway * 0.4, 3.1, 2.1 + sway, 6.8);
  ctx.stroke();
  ctx.restore();
}

export function paintShadows(ctx, actor, scale, look) {
  const wide = (look.gown === 'huge' ? 16.4 : look.hat === 'huge' ? 13.6 : look.broad ? 13.2 : 11.4) * scale;
  ctx.save();
  ctx.translate(actor.px, actor.py + 2.4 * scale);
  ctx.fillStyle = 'rgba(18, 10, 28, 0.46)';
  ctx.beginPath();
  ctx.ellipse(0, 1.6 * scale, Math.max(2.4, wide * 1.08), Math.max(1.2, wide * 0.4), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(18, 10, 28, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 0.3 * scale, Math.max(1.6, wide * 0.62), Math.max(0.9, wide * 0.22), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintFeet(ctx, look, feet, light) {
  const pairs = [
    [feet.left, look.oneSlipper ? look.shoes : look.shoes],
    [feet.right, look.oneSlipper ? look.skin : look.shoes],
  ];
  pairs.forEach(([foot, color], index) => {
    const bare = look.oneSlipper && index === 1;
    const sandal = !!look.sandals;
    const base = sandal ? look.skin : color;
    fillEllipse(ctx, foot.x, foot.y, bare ? 2.05 : 2.45, bare ? 3.05 : 3.45, light, base, shadeHex(base, 0.32), 0.6);
    if (!bare && !sandal) {
      ctx.beginPath();
      ctx.ellipse(foot.x, foot.y - 1.35, 1.35, 1.05, 0, 0, Math.PI * 2);
      ctx.fillStyle = tintHex(base, 0.28);
      ctx.fill();
    }
    if (look.heels && !bare) {
      ctx.fillStyle = shadeHex(base, 0.25);
      ctx.fillRect(foot.x - 0.7, foot.y + 1.6, 1.4, 1.5);
    }
    if (sandal) {
      ctx.strokeStyle = shadeHex(look.top, 0.2);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(foot.x - 1.6, foot.y - 0.4);
      ctx.lineTo(foot.x + 1.6, foot.y - 0.4);
      ctx.stroke();
    }
  });
}

export function paintLegs(ctx, look, feet, light) {
  if (look.gown || look.robe || look.swim) return;
  for (const foot of [feet.left, feet.right]) {
    const hip = { x: foot.x * 0.42, y: 4.4 };
    const ankle = { x: foot.x * 0.92, y: foot.y - 2.2 };
    fillLimb(ctx, hip, ankle, look.broad ? 3.1 : 2.25, 1.65, look.legs, shadeHex(look.legs, 0.38), light);
  }
}

export function paintTorso(ctx, look, gait, light) {
  const sway = gait.sway * 1.65;
  if (look.gown === 'huge') {
    fillEllipse(ctx, sway * 0.25, 5.4, 15.6, 9.2, light, look.top, look.shade, 0.7);
    ctx.beginPath();
    ctx.ellipse(-3.2, 3.2, 4.2, 1.6, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fill();
    traceCoat(ctx, sway * 0.2, { ...look, flare: false, broad: false });
    litFill(ctx, 0, 0, 12, 8, light, tintHex(look.top, 0.04), look.shade);
    ctx.fill();
    ink(ctx, 0.82);
    return;
  }
  if (look.robe) {
    fillEllipse(ctx, sway * 0.3, 3.2, look.oneSlipper ? 10.2 : 11.4, 8.4, light, look.top, look.shade, 0.7);
    ctx.strokeStyle = shadeHex(look.top, 0.15);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -3.2);
    ctx.quadraticCurveTo(sway, 3, sway * 0.4, 9);
    ctx.stroke();
    return;
  }
  traceCoat(ctx, sway, look);
  litFill(ctx, 0, 1, 14, 9, light, look.top, look.shade);
  ctx.fill();
  ink(ctx, 0.86);
  paintFolds(ctx, look, sway);
  if (look.flare && !look.fur) {
    fillEllipse(ctx, 0, -4.7, 3.1, 2.3, light, look.skin, shadeHex(look.skin, 0.18), 0);
  }
  if (look.belt) {
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.roundRect(-8.2, 1.35, 16.4, 2.35, 0.6);
    ctx.fill();
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(-1.25, 1.5, 2.5, 2.05);
  }
  if (look.shirt) {
    ctx.fillStyle = look.shirt;
    ctx.beginPath();
    ctx.moveTo(0, -5.2);
    ctx.lineTo(-1.7, 4.6);
    ctx.lineTo(1.7, 4.6);
    ctx.closePath();
    ctx.fill();
  }
  if (look.tie) {
    ctx.fillStyle = look.tie;
    ctx.beginPath();
    ctx.moveTo(0, -4.2);
    ctx.lineTo(-1.15, -2.6);
    ctx.lineTo(0, 1.4);
    ctx.lineTo(1.15, -2.6);
    ctx.closePath();
    ctx.fill();
  }
  if (look.badge) {
    ctx.fillStyle = '#f2c14a';
    ctx.fillRect(-9.2, -5.2, 4.4, 2.2);
    ctx.fillRect(4.8, -5.2, 4.4, 2.2);
    ctx.fillStyle = '#fff6d0';
    ctx.fillRect(-8.6, -5.0, 1.3, 0.8);
    ctx.fillRect(5.4, -5.0, 1.3, 0.8);
  }
  if (look.collar || look.camera || look.badge || look.tie) {
    ctx.strokeStyle = look.camera ? 'rgba(255, 246, 230, 0.9)' : (look.collar || 'rgba(255, 246, 230, 0.82)');
    ctx.lineWidth = 0.95;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.15, -6.35);
    ctx.lineTo(-3.7, -1.05);
    ctx.moveTo(0.15, -6.35);
    ctx.lineTo(3.7, -1.05);
    ctx.stroke();
  }
  if (look.camera) {
    ctx.strokeStyle = shadeHex(look.top, 0.38);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-8.6, -4.1);
    ctx.quadraticCurveTo(-4.2, -6.6, 0, -6.25);
    ctx.quadraticCurveTo(4.2, -6.6, 8.6, -4.1);
    ctx.stroke();
    ctx.strokeStyle = shadeHex(look.top, 0.45);
    ctx.beginPath();
    ctx.moveTo(-7.4, 6.6);
    ctx.quadraticCurveTo(0, 8.1, 7.4, 6.6);
    ctx.stroke();
  }
}

export function paintArms(ctx, look, pose, light) {
  const skinArm = !!(look.sleeveless || look.swim || look.bare);
  const sleeve = skinArm ? look.skin : look.top;
  const sleeveShade = skinArm ? shadeHex(look.skin, 0.3) : look.shade;
  const glove = look.gloves;
  const hand = glove || look.skin;
  const bulk = look.broad ? 1.28 : 1;
  const arms = [pose.left, pose.right];
  for (const arm of arms) {
    fillEllipse(ctx, arm.shoulder.x, arm.shoulder.y, 3.5 * bulk, 3.1 * bulk, light, sleeve, sleeveShade, 0);
    fillLimb(ctx, arm.shoulder, arm.elbow, 4.05 * bulk, 3.15 * bulk, sleeve, sleeveShade, light);
  }
  for (const arm of arms) {
    const fore = glove || shadeHex(sleeve, 0.38);
    const foreShade = shadeHex(fore, 0.4);
    fillEllipse(ctx, arm.elbow.x, arm.elbow.y, 2.7 * bulk, 2.45 * bulk, light, fore, foreShade, 0);
    fillLimb(ctx, arm.elbow, arm.hand, 3.05 * bulk, 2.2 * bulk, fore, foreShade, light);
    const ang = Math.atan2(arm.hand.y - arm.elbow.y, arm.hand.x - arm.elbow.x);
    ctx.save();
    ctx.translate(arm.hand.x, arm.hand.y);
    ctx.rotate(ang);
    fillEllipse(ctx, 0.6, 0, 3.15 * bulk, 2.25 * bulk, light, hand, shadeHex(hand, 0.28), 0.5);
    ctx.beginPath();
    ctx.ellipse(1.15, -0.85, 0.95 * bulk, 0.55, 0.35, 0, Math.PI * 2);
    ctx.fillStyle = shadeHex(hand, 0.15);
    ctx.fill();
    ctx.restore();
  }
  if (look.flashlight) paintTorch(ctx, pose.right.hand);
}

function paintTorch(ctx, hand) {
  const tip = { x: hand.x - 1.4, y: hand.y - 4.6 };
  fillLimb(ctx, hand, tip, 1.45, 1.7, '#2c3138', '#14171c', { x: 0.15, y: -0.95 });
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, 1.9, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe3b4';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(tip.x - 0.35, tip.y - 0.4, 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
}

function hairMass(ctx, y, rx, ry, shift, look, light) {
  fillEllipse(ctx, 0, y + shift, rx, ry, light, look.hair, shadeHex(look.hair, 0.45), 0.6);
}

export function paintFace(ctx, look, light) {
  const y = look.hairStyle === 'toque' ? HEAD_Y + 0.4 : HEAD_Y - 3.15;
  if (look.hairStyle === 'hidden') {
    fillEllipse(ctx, 0, y + 0.35, 5.35, 3.45, light, look.hair || '#1a1010', '#070304', 0);
  }
  fillEllipse(ctx, 0, y, 4.35, 2.55, light, look.skin, shadeHex(look.skin, 0.18), 0);
  ctx.fillStyle = 'rgba(70, 42, 36, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-1.65, HEAD_Y - 3.35, 0.62, 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(1.65, HEAD_Y - 3.35, 0.62, 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  fillEllipse(ctx, 0, HEAD_Y - 4.7, 1.15, 1.65, light, shadeHex(look.skin, 0.2), shadeHex(look.skin, 0.38), 0);
  ctx.beginPath();
  ctx.ellipse(light.x * 0.8, HEAD_Y - 5.15, 0.45, 0.7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();
  if (look.sunglasses) {
    ctx.fillStyle = '#14161c';
    ctx.beginPath();
    ctx.ellipse(-2.15, HEAD_Y - 3.45, 1.9, 1.15, 0, 0, Math.PI * 2);
    ctx.ellipse(2.15, HEAD_Y - 3.45, 1.9, 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintHair(ctx, look, light) {
  const style = look.hairStyle;
  if (style === 'hidden' || style === 'toque') return;
  if (style === 'bob') {
    hairMass(ctx, HEAD_Y, 7.7, 6.5, 1.7, look, light);
    fillEllipse(ctx, -6.3, HEAD_Y + 3.5, 2.45, 4.3, light, look.hair, shadeHex(look.hair, 0.4), 0.55);
    fillEllipse(ctx, 6.3, HEAD_Y + 3.5, 2.45, 4.3, light, look.hair, shadeHex(look.hair, 0.4), 0.55);
    paintFace(ctx, look, light);
    ctx.beginPath();
    ctx.ellipse(light.x * 2.6, HEAD_Y - 0.4 + light.y, 3.4, 1.55, Math.atan2(light.y, light.x), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.fill();
    return;
  }
  if (style === 'bald') {
    paintFace(ctx, look, light);
    ctx.fillStyle = look.hair;
    ctx.beginPath();
    ctx.ellipse(0, HEAD_Y + 1.4, 7.3, 6.2, 0, 0.35, Math.PI - 0.35);
    ctx.fill();
    return;
  }
  const short = style === 'crew' || style === 'crop' || style === 'short';
  if (short) {
    const ry = style === 'crew' ? 5.5 : 6.1;
    hairMass(ctx, HEAD_Y, style === 'crew' ? 6.7 : 7.15, ry, style === 'crew' ? 0.4 : 1.1, look, light);
    paintFace(ctx, look, light);
    return;
  }
  if (style === 'swoop') {
    ctx.save();
    ctx.translate(1.3, HEAD_Y + 0.6);
    ctx.rotate(-0.35);
    fillEllipse(ctx, 0, 0, 7.5, 5.6, light, look.hair, shadeHex(look.hair, 0.28), 0.6);
    ctx.restore();
    paintFace(ctx, look, light);
    ctx.beginPath();
    ctx.ellipse(2.4 + light.x, HEAD_Y - 2.2, 2.6, 1.15, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 248, 230, 0.55)';
    ctx.fill();
    return;
  }
  if (style === 'slick') {
    hairMass(ctx, HEAD_Y, 7.2, 6.3, 0.8, look, light);
    paintFace(ctx, look, light);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-2.2, HEAD_Y - 3.4);
    ctx.quadraticCurveTo(0.4, HEAD_Y - 5.3, 2.8, HEAD_Y - 2.6);
    ctx.stroke();
    return;
  }
  hairMass(ctx, HEAD_Y, 7.05, 6.15, 0.9, look, light);
  const bun = style === 'bun' ? 2.15 : 2.7;
  fillEllipse(ctx, 0, HEAD_Y + 3.6, bun, bun * 0.92, light, look.hair, shadeHex(look.hair, 0.35), 0.55);
  paintFace(ctx, look, light);
}

export function paintHead(ctx, look, light) {
  fillEllipse(ctx, 0, -7.4, 3.3, 2.5, light, look.skin, shadeHex(look.skin, 0.22), 0);
  fillEllipse(ctx, 0, HEAD_Y, HEAD_R, HEAD_R * 0.96, light, look.skin, shadeHex(look.skin, 0.24), 0.62);
  paintHair(ctx, look, light);
  if (look.earpiece) {
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(5.3, HEAD_Y - 0.4, 1.5, 2.1);
    ctx.strokeStyle = '#c8c2b8';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(6, HEAD_Y + 1.6);
    ctx.lineTo(7.1, HEAD_Y + 4.2);
    ctx.stroke();
  }
}

export function paintSwimmer(ctx, look, pose, light) {
  const skin = look.bare ? look.skin : look.top;
  const skinShade = look.bare ? shadeHex(look.skin, 0.24) : look.shade;
  fillEllipse(ctx, 0, 1.2, look.broad ? 13 : 11.2, 6.2, light, skin, skinShade, 0.65);
  ctx.beginPath();
  ctx.ellipse(0, 4.8, 7.4, 2.35, 0, 0, Math.PI * 2);
  ctx.fillStyle = look.legs;
  ctx.fill();
  paintArms(ctx, { ...look, sleeveless: true, flashlight: false }, pose, light);
  paintHead(ctx, look, light);
}

export function paintRim(ctx, light, look) {
  const ang = Math.atan2(light.y, light.x);
  const radius = look.broad ? 14.8 : look.camera ? 13.5 : 13.05;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255, 214, 120, 0.95)';
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.arc(0, -1.35, radius, ang - 0.7, ang + 0.7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(64, 210, 255, 0.82)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(0, -1.35, radius, ang + Math.PI - 0.48, ang + Math.PI + 0.48);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 248, 236, 0.72)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(0, HEAD_Y, HEAD_R + 0.35, ang - 0.62, ang + 0.62);
  ctx.stroke();
}
