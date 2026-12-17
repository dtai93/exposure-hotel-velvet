/** Top-down people. Outfits, walk cycle, outline, rim light, overhead icon slots. */

const INK = '#160e12';

export const CHARACTER_LOOKS = {
  ruby: { skin: '#f2c4a4', hair: '#261812', hairStyle: 'bob', top: '#e2b56a', shade: '#8a5e30', legs: '#3a312c', shoes: '#221c18', scarf: '#e4253c', camera: true },
  'ruby-uniform': { skin: '#f2c4a4', hair: '#261812', hairStyle: 'bob', top: '#7c1c36', shade: '#4a1020', legs: '#4a1020', shoes: '#1a1012', apron: true, towels: true },
  security: { skin: '#e8b48e', hair: '#1a140e', hairStyle: 'short', top: '#1a3264', shade: '#0e1c3c', legs: '#10182e', shoes: '#0c0e14', cap: '#f7f4ee', flashlight: true, beam: 86, badge: true },
  marge: { skin: '#d8b098', hair: '#a8aeb6', hairStyle: 'crew', top: '#24344e', shade: '#141e30', legs: '#1a2230', shoes: '#101216', flashlight: true, beam: 92, radio: true, scale: 1.08 },
  moose: { skin: '#c89878', hair: '#1a120e', hairStyle: 'crop', top: '#1a1a1e', shade: '#0c0c10', legs: '#121214', shoes: '#0a0a0c', shirt: '#f4f1ea', sunglasses: true, earpiece: true, scale: 1.46, broad: true },
  mouse: { skin: '#f0c8a8', hair: '#24180e', hairStyle: 'crop', top: '#1a1a1e', shade: '#0c0c10', legs: '#121214', shoes: '#0a0a0c', shirt: '#f4f1ea', sunglasses: true, earpiece: true, scale: 0.7 },
  gus: { skin: '#e0b090', hair: '#3a342c', hairStyle: 'short', top: '#1a3264', shade: '#0e1c3c', legs: '#10182e', shoes: '#0c0e14', cap: '#f7f4ee', paper: true, badge: true },
  richard: { skin: '#f0c09a', hair: '#f0c04a', hairStyle: 'swoop', top: '#f7f4ee', shade: '#d9d2c4', legs: '#f3f0e8', shoes: '#c4a15a', shirt: '#ffffff', watch: true },
  'richard-swim': { skin: '#f0b888', hair: '#f0c04a', hairStyle: 'swoop', top: '#f0b888', shade: '#d09870', legs: '#16386a', shoes: '#f0b888', bare: true },
  countess: { skin: '#f6d0b4', hair: '#1a1010', hairStyle: 'hidden', top: '#d01230', shade: '#7a0a1c', legs: '#d01230', shoes: '#2a1216', gloves: '#1a1012', hat: 'huge' },
  'countess-swim': { skin: '#f6d0b4', hair: '#1a1010', hairStyle: 'hidden', top: '#e01840', shade: '#a01030', legs: '#e01840', shoes: '#f6d0b4', hat: 'huge', bare: true },
  'countess-robe': { skin: '#f6d0b4', hair: '#6a3a28', hairStyle: 'updo', top: '#f3d5dc', shade: '#d8a8b4', legs: '#f3d5dc', shoes: '#c45a68', hat: 'small', robe: true },
  victoria: { skin: '#f4d2bc', hair: '#d8c8b4', hairStyle: 'updo', top: '#dfe3ea', shade: '#b4bac6', legs: '#d5dae2', shoes: '#c8ccd4', fur: true },
  nico: { skin: '#e0b090', hair: '#1a140e', hairStyle: 'slick', top: '#3a2a22', shade: '#241810', legs: '#1c1816', shoes: '#14110e', sunglasses: true, snack: true },
  staff: { skin: '#e8b898', hair: '#2a1c14', hairStyle: 'short', top: '#f7f4ee', shade: '#e4dcd0', legs: '#1c1c22', shoes: '#141418', vest: '#7a2034' },
  chef: { skin: '#f0c0a0', hair: '#f7f7f4', hairStyle: 'toque', top: '#f7f7f4', shade: '#d9d9d2', legs: '#f4f4f0', shoes: '#2a2a2e', neckerchief: '#c42838' },
  maid: { skin: '#f0c4a8', hair: '#3a2418', hairStyle: 'bun', top: '#1c1c22', shade: '#101014', legs: '#1c1c22', shoes: '#101012', apron: true, cap: '#f7f4ee' },
  pierre: { skin: '#e8b48e', hair: '#2a1c12', hairStyle: 'short', top: '#6e1830', shade: '#420e1e', legs: '#2a1218', shoes: '#140c0e', pillbox: true, buttons: true },
  brenda: { skin: '#f6d0b8', hair: '#c9842f', hairStyle: 'updo', top: '#fbfbf8', shade: '#e6e2da', legs: '#fbfbf8', shoes: '#f4f1ea', gown: 'huge', veil: true },
  hollis: { skin: '#e8c0a4', hair: '#c8c4bc', hairStyle: 'bald', top: '#d5e2ee', shade: '#b7c6d6', legs: '#d5e2ee', shoes: '#6a5040', robe: true, oneSlipper: true },
  bachelorette: { skin: '#f4c8b0', hair: '#f0c878', hairStyle: 'updo', top: '#e23b78', shade: '#8a1848', legs: '#e23b78', shoes: '#f4c8b0', sash: true, bare: true },
  pianist: { skin: '#e0b090', hair: '#1a140e', hairStyle: 'short', top: '#16161a', shade: '#0c0c10', legs: '#141416', shoes: '#0c0c0e', shirt: '#f7f4ee', bow: true },
  bartender: { skin: '#e8b898', hair: '#24180e', hairStyle: 'short', top: '#f6f3ec', shade: '#ddd4c6', legs: '#1a1a1e', shoes: '#121214', vest: '#1c1c22', bow: true },
  butler: { skin: '#e8d0b8', hair: '#d8d4cc', hairStyle: 'crop', top: '#1a1a1e', shade: '#0e0e12', legs: '#16161a', shoes: '#0e0e10', shirt: '#f7f4ee', gloves: '#f7f4ee', bow: true },
};

function fillStroke(ctx, color) {
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.4, rx), Math.max(0.4, ry), 0, 0, Math.PI * 2);
  fillStroke(ctx, color);
}

function limb(ctx, x0, y0, x1, y1, color, width) {
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 1.7;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function torso(ctx, w, h, top, shade) {
  const x = -w / 2;
  const y = -h * 0.62;
  const r = Math.min(7, w * 0.42);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r * 0.65);
  ctx.arcTo(x, y + h, x, y, r * 0.65);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, shade);
  g.addColorStop(0.38, top);
  g.addColorStop(0.62, top);
  g.addColorStop(1, shade);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(-w * 0.18, y + 1.5, w * 0.16, h * 0.45);
}

function paintHair(ctx, look) {
  const style = look.hairStyle;
  const color = look.hair;
  if (style === 'hidden') return;
  ctx.fillStyle = color;
  if (style === 'bob') {
    ctx.beginPath();
    ctx.ellipse(0, -10.7, 6.3, 5.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = look.skin;
    ctx.beginPath();
    ctx.ellipse(0, -14.6, 3.5, 2.15, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'crew' || style === 'crop' || style === 'short') {
    ctx.beginPath();
    ctx.ellipse(0, -11.4, style === 'crew' ? 5.7 : 5.9, style === 'short' ? 4.6 : 5.1, 0, 0, Math.PI * 2);
    ctx.fill();
    if (style !== 'crew') {
      ctx.fillStyle = look.skin;
      ctx.beginPath();
      ctx.ellipse(0, -14.4, 3.1, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'swoop') {
    ctx.beginPath();
    ctx.ellipse(0.6, -11.6, 6.1, 5.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,236,170,0.55)';
    ctx.beginPath();
    ctx.ellipse(2.2, -13.4, 2.4, 1.1, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'slick') {
    ctx.beginPath();
    ctx.ellipse(0, -11.8, 5.7, 5.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, -15);
    ctx.quadraticCurveTo(0, -16.4, 2.4, -14.2);
    ctx.stroke();
  } else if (style === 'updo' || style === 'bun') {
    ctx.beginPath();
    ctx.ellipse(0, -11.2, 5.6, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -8.2, style === 'bun' ? 2.3 : 2.8, 0, Math.PI * 2);
    fillStroke(ctx, color);
  } else if (style === 'bald') {
    ctx.fillStyle = look.skin;
    ctx.beginPath();
    ctx.arc(0, -12, 5.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, -10.2, 5.5, 0.15, Math.PI - 0.15);
    ctx.fill();
  } else if (style === 'toque') {
    ctx.fillStyle = '#f7f7f4';
    ctx.fillRect(-4.2, -22, 8.4, 10);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-4.2, -22, 8.4, 10);
    ctx.beginPath();
    ctx.ellipse(0, -22, 4.2, 1.8, 0, 0, Math.PI * 2);
    fillStroke(ctx, '#f7f7f4');
    ctx.fillStyle = '#f7f7f4';
    ctx.fillRect(-5.2, -13.2, 10.4, 3);
    return;
  }
  ctx.beginPath();
  ctx.ellipse(0, -11.6, 6.15, 5.9, 0, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function paintHead(ctx, look) {
  ctx.fillStyle = look.skin;
  ctx.fillRect(-2.2, -8.2, 4.4, 4);
  ctx.beginPath();
  ctx.arc(0, -12.2, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = look.skin;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  paintHair(ctx, look);
  if (look.sunglasses) {
    ctx.fillStyle = '#14161c';
    ctx.beginPath();
    ctx.ellipse(-2.1, -14.5, 1.7, 1.15, 0, 0, Math.PI * 2);
    ctx.ellipse(2.1, -14.5, 1.7, 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (look.earpiece) {
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(4.6, -12.4, 1.6, 2.2);
    ctx.strokeStyle = '#c8c2b8';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(5.2, -10.2);
    ctx.lineTo(6.4, -7.4);
    ctx.stroke();
  }
}

function paintHat(ctx, look) {
  if (look.hat === 'huge') {
    ctx.beginPath();
    ctx.ellipse(0, -13.2, 12.4, 11.2, 0, 0, Math.PI * 2);
    fillStroke(ctx, '#c81028');
    ctx.beginPath();
    ctx.ellipse(0, -13.2, 6.2, 5.4, 0, 0, Math.PI * 2);
    fillStroke(ctx, '#8c0c1e');
    ctx.fillStyle = '#f0d48a';
    ctx.fillRect(-6.2, -13.4, 12.4, 1.5);
    ctx.strokeStyle = 'rgba(255, 220, 210, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(-2, -16, 9, -2.5, -0.45);
    ctx.stroke();
    return;
  }
  if (look.hat === 'small') {
    ellipse(ctx, 0, -15.5, 8.2, 3.2, '#c81028');
    ellipse(ctx, 0, -17.2, 3.4, 2.4, '#8c0c1e');
  }
  if (look.cap) {
    ellipse(ctx, 0, -14.6, 5.4, 3.6, look.cap);
    ellipse(ctx, 0, -17.2, 4.8, 1.7, '#fbfaf6');
    ctx.fillStyle = look.top;
    ctx.fillRect(-4.6, -14.2, 9.2, 1.5);
  }
  if (look.pillbox) {
    ellipse(ctx, 0, -15.4, 5.2, 2.6, '#6e1830');
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(-5, -15.2, 10, 1.3);
  }
  if (look.veil) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-4, -16);
    ctx.quadraticCurveTo(0, -8, 5, -4);
    ctx.stroke();
  }
}

function paintArms(ctx, look, actor, stride) {
  const skin = look.gloves || look.skin;
  const cloth = look.vest || look.top;
  if (actor.aiming && look.camera) {
    limb(ctx, -5.5, -3, -2.2, -10, cloth, 3.1);
    limb(ctx, 5.5, -3, 2.2, -10, cloth, 3.1);
    ctx.fillStyle = skin;
    ellipse(ctx, -2.2, -10, 1.5, 1.5, skin);
    ellipse(ctx, 2.2, -10, 1.5, 1.5, skin);
    return;
  }
  const swing = actor.moving ? stride : Math.sin((actor.age || 0) * 1.6) * 0.12;
  const leftY = 4.5 + swing * 7.6;
  const rightY = 4.5 - swing * 7.6;
  limb(ctx, -6.2, -3.2, -9.4, leftY, cloth, look.broad ? 4.2 : 3.2);
  limb(ctx, 6.2, -3.2, 9.4, rightY, cloth, look.broad ? 4.2 : 3.2);
  ellipse(ctx, -9.4, leftY, 1.9, 1.9, skin);
  ellipse(ctx, 9.4, rightY, 1.9, 1.9, skin);
  if (look.flashlight) {
    limb(ctx, 4.2, -2, 1.2, -9.5, '#2c3036', 2.2);
    ctx.fillStyle = '#ffe2b0';
    ctx.beginPath();
    ctx.arc(1.0, -10.2, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (look.watch) {
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(7.6, rightY - 2.4, 2.2, 1.4);
  }
  if (look.snack) {
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(7.2, rightY - 1, 4.2, 2.2);
    ctx.fillStyle = '#6aa84f';
    ctx.fillRect(7.6, rightY - 1.6, 3.2, 1.1);
  }
}

function paintFeet(ctx, look, stride, seated) {
  if (seated) return;
  const step = stride * 4.8;
  const shoes = look.shoes;
  const spread = look.gown === 'huge' ? 10 : 7.6;
  ellipse(ctx, -spread, 7.2 + step, 2.8, 3.6, shoes);
  if (look.oneSlipper) ellipse(ctx, spread, 7.2 - step, 2.4, 3.1, look.skin);
  else ellipse(ctx, spread, 7.2 - step, 2.8, 3.6, shoes);
}

function paintOutfitExtras(ctx, look, actor, stride) {
  if (look.scarf) {
    const tail = (actor.moving ? stride : Math.sin((actor.age || 0) * 3)) * 3.2;
    ellipse(ctx, 0, -6.4, 4.4, 2.1, look.scarf);
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1.2, -5.5);
    ctx.quadraticCurveTo(5, -2, 4 + tail, 3.5);
    ctx.stroke();
    ctx.strokeStyle = look.scarf;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  if (look.apron) {
    ctx.fillStyle = '#f7f4ee';
    ctx.beginPath();
    ctx.moveTo(-3.2, -4);
    ctx.lineTo(3.2, -4);
    ctx.lineTo(4.2, 6.5);
    ctx.lineTo(-4.2, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  if (look.towels) {
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(-11, -2, 5.5, 2.2);
    ctx.fillStyle = '#e7f2f4';
    ctx.fillRect(-10.6, -4.1, 5.5, 2.2);
    ctx.fillStyle = '#f7f4ee';
    ctx.fillRect(-11.2, 0.1, 5.5, 2.2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.strokeRect(-11.2, -4.1, 5.6, 6.4);
  }
  if (look.vest) {
    ctx.fillStyle = look.vest;
    ctx.beginPath();
    ctx.moveTo(-4.2, -5);
    ctx.lineTo(0, -3.2);
    ctx.lineTo(4.2, -5);
    ctx.lineTo(3.4, 5.5);
    ctx.lineTo(-3.4, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  if (look.shirt && !look.bare) {
    ctx.fillStyle = look.shirt;
    ctx.fillRect(-1.3, -5.2, 2.6, 5);
  }
  if (look.fur) {
    ellipse(ctx, -6.2, -4.2, 3.4, 2.4, '#fbfaf6');
    ellipse(ctx, 6.2, -4.2, 3.4, 2.4, '#fbfaf6');
    ellipse(ctx, 0, -5.6, 5.2, 2.2, '#fff');
  }
  if (look.sash) {
    ctx.strokeStyle = '#f7f4ee';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-5, -2);
    ctx.lineTo(5, 3.5);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (look.gown === 'huge') {
    ctx.beginPath();
    ctx.ellipse(0, 5.4, 12.4, 8.2, 0, 0, Math.PI * 2);
    fillStroke(ctx, '#fbfbf8');
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(-2.4, 3.4, 3.4, 1.7, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ellipse(ctx, 10.5, 4, 2.2, 2.2, '#e23b78');
    ellipse(ctx, 12.4, 5.6, 1.5, 1.5, '#3f8f55');
  }
  if (look.robe && look.hat !== 'huge') {
    ctx.beginPath();
    ctx.ellipse(0, 1.5, look.oneSlipper ? 8.5 : 10, 8, 0, 0, Math.PI * 2);
    fillStroke(ctx, look.top);
    ctx.strokeStyle = look.shade;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 8);
    ctx.stroke();
  }
  if (look.badge) {
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(-1.2, -2.2, 2.6, 3.2);
  }
  if (look.buttons) {
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(-0.7, -3, 1.4, 1.4);
    ctx.fillRect(-0.7, -0.6, 1.4, 1.4);
    ctx.fillRect(-0.7, 1.8, 1.4, 1.4);
  }
  if (look.bow || look.neckerchief) {
    ctx.fillStyle = look.neckerchief || '#f4f1ea';
    ctx.beginPath();
    ctx.moveTo(0, -5.4);
    ctx.lineTo(-2.4, -4.2);
    ctx.lineTo(0, -3.2);
    ctx.lineTo(2.4, -4.2);
    ctx.closePath();
    ctx.fill();
  }
  if (look.radio) {
    ctx.fillStyle = '#1a1c22';
    ctx.fillRect(4.2, -5.5, 3.4, 4.6);
    ctx.strokeStyle = '#9aa0a8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(6, -5.5);
    ctx.lineTo(7.4, -8.6);
    ctx.stroke();
  }
  if (look.paper) {
    ctx.fillStyle = '#f4efe4';
    ctx.fillRect(-5.5, 1.5, 11, 7);
    ctx.strokeStyle = '#8a8074';
    ctx.lineWidth = 0.7;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-4.2, 3 + i * 1.4);
      ctx.lineTo(4.2, 3 + i * 1.4);
      ctx.stroke();
    }
  }
}

function paintCamera(ctx, look, actor) {
  if (!look.camera) return;
  const aim = actor.aiming;
  const cx = aim ? 0 : 3.4;
  const cy = aim ? -17.4 : -1.4;
  ctx.fillStyle = '#1c1e22';
  ctx.fillRect(cx - 3.6, cy - 2.3, 7.2, 4.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.strokeRect(cx - 3.6, cy - 2.3, 7.2, 4.6);
  ctx.fillStyle = '#d5dde6';
  ctx.beginPath();
  ctx.arc(cx + (aim ? 0 : 1.3), cy, aim ? 2.3 : 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#121418';
  ctx.beginPath();
  ctx.arc(cx + (aim ? 0 : 1.3), cy, aim ? 1.2 : 0.85, 0, Math.PI * 2);
  ctx.fill();
  const glint = 0.55 + 0.45 * Math.abs(Math.sin((actor.age || 0) * 4));
  ctx.fillStyle = `rgba(255,255,255,${glint})`;
  ctx.fillRect(cx + (aim ? -0.5 : 0.5), cy - 1.5, 1.3, 1.3);
}

function paintRim(ctx, actor) {
  const facing = actor.facing || 0;
  const light = actor.lightAngle ?? -Math.PI / 2;
  const rot = facing + Math.PI / 2;
  const wx = Math.cos(light);
  const wy = Math.sin(light);
  const lx = wx * Math.cos(rot) + wy * Math.sin(rot);
  const ly = -wx * Math.sin(rot) + wy * Math.cos(rot);
  const ang = Math.atan2(ly, lx);
  ctx.strokeStyle = 'rgba(255, 244, 220, 0.8)';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.arc(0, -1.2, 7.4, ang - 0.85, ang + 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -12.2, 6.3, ang - 0.7, ang + 0.7);
  ctx.stroke();
}

/** Screen-space warm pool in front of a guard. Call before the body. */
export function paintFlashlightPool(ctx, actor, time) {
  const look = CHARACTER_LOOKS[actor.look];
  if (!look?.flashlight || (actor.fade ?? 1) < 0.4) return;
  const reach = look.beam || 64;
  const angle = actor.facing + Math.sin(time * 9 + actor.x * 3) * 0.045;
  ctx.save();
  ctx.translate(actor.px, actor.py);
  ctx.rotate(angle);
  const g = ctx.createRadialGradient(reach * 0.42, 0, 2, reach * 0.35, 0, reach);
  g.addColorStop(0, 'rgba(255, 214, 150, 0.5)');
  g.addColorStop(0.5, 'rgba(255, 176, 90, 0.14)');
  g.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.arc(0, 0, reach, -0.4, 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Suspicion gauge and ? / ! / … slot above a head. */
export function paintOverheadIcon(ctx, actor) {
  const suspicion = actor.suspicion || 0;
  if (!actor.icon && suspicion < 0.02) return;
  const pop = actor.iconPop ?? 1;
  const y = actor.py - 24 * (actor.scale || 1);
  const x = actor.px;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  const radius = 11 + (actor.gaugePulse || 0) * 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(12, 8, 12, 0.82)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.stroke();
  if (suspicion > 0) {
    ctx.beginPath();
    ctx.strokeStyle = suspicion >= 1 ? '#ff3048' : '#ffb020';
    ctx.lineWidth = 2.8;
    ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + suspicion * Math.PI * 2);
    ctx.stroke();
  }
  if (actor.icon) {
    ctx.fillStyle = actor.icon === '!' || actor.icon === '?!' ? '#ff4058' : actor.icon === '?' ? '#ffc14a' : '#f4f1ea';
    ctx.font = '700 13px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(actor.icon === '...' ? '…' : actor.icon, 0, 0.5);
  }
  ctx.restore();
}

/** One figure. px/py are canvas pixels. facing 0 is east. */
export function paintCharacter(ctx, actor, time) {
  const fade = actor.fade ?? 1;
  if (fade <= 0.02) return;
  const look = CHARACTER_LOOKS[actor.look] || CHARACTER_LOOKS.staff;
  const dress = actor.dress ? { ...look, top: actor.dress, legs: actor.dress } : look;
  const stride = actor.moving ? Math.sin(actor.walkPhase || 0) : 0;
  let scale = (actor.scale || dress.scale || 1);
  if (actor.stance === 'sneak') scale *= 0.86;
  const breathe = 1 + Math.sin(time * 1.88 + actor.x) * (actor.moving ? 0.004 : 0.015);
  scale *= breathe;
  ctx.save();
  ctx.globalAlpha = fade;
  if (actor.inWater) {
    ctx.strokeStyle = 'rgba(190, 250, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(actor.px, actor.py + 7, 16 * scale, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(actor.px + 1.5, actor.py + 9 * scale, 12 * scale, 4.8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(actor.px, actor.py);
  ctx.rotate((actor.facing || 0) + Math.PI / 2);
  ctx.scale(scale, scale);
  if (actor.seated) ctx.translate(0, 2);
  const wide = dress.broad ? 16 : dress.gown === 'huge' ? 12 : dress.robe ? 14 : 12.5;
  torso(ctx, wide, actor.seated ? 11 : 14, dress.top, dress.shade);
  paintArms(ctx, dress, actor, stride);
  paintOutfitExtras(ctx, dress, actor, stride);
  paintFeet(ctx, dress, stride, actor.seated);
  paintHead(ctx, dress);
  paintHat(ctx, dress);
  if (dress.hat === 'huge') {
    ctx.beginPath();
    ctx.ellipse(0, 8.2, 7.4, 4.6, 0, 0, Math.PI * 2);
    fillStroke(ctx, dress.top);
  }
  paintCamera(ctx, dress, actor);
  paintRim(ctx, actor);
  ctx.restore();
}
