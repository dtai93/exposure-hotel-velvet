/** Hats, scarf, camera and the small things that make a person readable. */

import { shadeHex, tintHex } from './character-looks.js';
import { fillEllipse, ink, litFill } from './character-draw.js';

const HEAD_Y = -12.15;

export function paintScarfTail(ctx, look, gait, time) {
  const swing = gait.moving ? gait.sway * 3.6 : Math.sin((time || 0) * 2.2) * 1.6;
  const len = look.scarfShort ? 10 : 15.5;
  const x0 = 5.4;
  const y0 = -1.4;
  ctx.beginPath();
  ctx.moveTo(x0 - 1.35, y0);
  ctx.lineTo(x0 + 1.55, y0 + 0.35);
  ctx.quadraticCurveTo(x0 + 2.8 + swing * 0.35, y0 + len * 0.46, x0 + 0.4 + swing, y0 + len);
  ctx.lineTo(x0 - 2.6 + swing * 0.62, y0 + len - 0.2);
  ctx.quadraticCurveTo(x0 - 0.2 + swing * 0.12, y0 + len * 0.48, x0 - 1.35, y0);
  ctx.closePath();
  ctx.fillStyle = look.scarf;
  ctx.fill();
  ink(ctx, 0.6);
  ctx.strokeStyle = 'rgba(255, 214, 214, 0.55)';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(x0 + 0.5, y0 + 1.4);
  ctx.quadraticCurveTo(x0 + 1.6 + swing * 0.2, y0 + len * 0.42, x0 - 0.2 + swing * 0.45, y0 + len - 2.2);
  ctx.stroke();
}

export function paintScarfKnot(ctx, look, light) {
  fillEllipse(ctx, 3.8, -2.5, 2.7, 1.65, light, look.scarf, shadeHex(look.scarf, 0.28), 0.5);
  ctx.beginPath();
  ctx.ellipse(3.1, -2.9, 1.15, 0.5, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();
}

function paintCap(ctx, look, light) {
  const peaked = !!look.badge;
  fillEllipse(ctx, 0, HEAD_Y - (peaked ? 0.6 : 0.2), peaked ? 6.5 : 6.2, peaked ? 5.15 : 4.7, light, look.cap, shadeHex(look.cap, 0.2), 0.55);
  ctx.fillStyle = shadeHex(look.cap, 0.38);
  ctx.beginPath();
  ctx.ellipse(0, HEAD_Y + 1.35, 6.45, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!peaked) {
    fillEllipse(ctx, 0, HEAD_Y - 5.2, 7.4, 2.1, light, shadeHex(look.cap, 0.08), shadeHex(look.cap, 0.25), 0.45);
    return;
  }
  ctx.beginPath();
  ctx.ellipse(0, HEAD_Y - 5.55, 7.7, 2.35, 0, 0, Math.PI * 2);
  litFill(ctx, 0, HEAD_Y - 5.55, 8, 2.4, light, shadeHex(look.cap, 0.02), shadeHex(look.cap, 0.42));
  ctx.fill();
  ink(ctx, 0.55);
  ctx.strokeStyle = 'rgba(255, 248, 230, 0.8)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.ellipse(0, HEAD_Y - 6.15, 6.2, 1.05, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.fillStyle = '#e6c56a';
  ctx.beginPath();
  ctx.arc(0, HEAD_Y - 2.35, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.top || '#1a3264';
  ctx.fillRect(-0.35, HEAD_Y - 2.75, 0.7, 0.85);
}

function paintPillbox(ctx, look, light) {
  fillEllipse(ctx, 0, HEAD_Y - 1.1, 6.3, 4.4, light, look.top, look.shade, 0.6);
  fillEllipse(ctx, 0, HEAD_Y - 3.3, 6.5, 2.15, light, tintHex(look.top, 0.12), look.shade, 0.5);
  ctx.fillStyle = '#e6c56a';
  ctx.fillRect(-6.2, HEAD_Y - 1.5, 12.4, 1.15);
}

export function paintHatBrim(ctx, look, light) {
  if (look.hat !== 'huge') return;
  fillEllipse(ctx, 0, HEAD_Y + 1.4, 14.4, 6.2, light, look.top, shadeHex(look.top, 0.48), 0.9);
  ctx.strokeStyle = '#e8c56a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, HEAD_Y + 1.4, 13.1, 5.2, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paintHugeCrown(ctx, look, light) {
  fillEllipse(ctx, 0.3, HEAD_Y - 0.4, 5.1, 4.15, light, shadeHex(look.top, 0.22), look.shade, 0.55);
  ctx.fillStyle = '#e8c56a';
  ctx.fillRect(-5.4, HEAD_Y + 2.2, 10.8, 1.35);
  ctx.fillStyle = '#fff6d2';
  ctx.fillRect(-5.4, HEAD_Y + 2.2, 10.8, 0.36);
}

function paintToque(ctx, light) {
  ctx.beginPath();
  ctx.roundRect(-4.3, HEAD_Y - 14.5, 8.6, 11, 1.2);
  litFill(ctx, 0, HEAD_Y - 9, 5, 6, light, '#f7f7f4', '#d0d0c8');
  ctx.fill();
  ink(ctx, 0.6);
  fillEllipse(ctx, 0, HEAD_Y - 14.5, 4.3, 1.7, light, '#f7f7f4', '#d0d0c8', 0.55);
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(-6.4, HEAD_Y - 4.2, 12.8, 2.4);
  ink(ctx, 0.5);
}

export function paintHat(ctx, look, light) {
  if (look.hairStyle === 'toque') paintToque(ctx, light);
  if (look.hat === 'huge') {
    paintHatBrim(ctx, look, light);
    paintHugeCrown(ctx, look, light);
  }
  if (look.hat === 'small') {
    fillEllipse(ctx, 0, HEAD_Y - 3.2, 8.4, 2.8, light, look.top, look.shade, 0.55);
    fillEllipse(ctx, 0, HEAD_Y - 5.2, 3.5, 2.3, light, shadeHex(look.top, 0.25), look.shade, 0.5);
  }
  if (look.cap && !look.pillbox) paintCap(ctx, look, light);
  if (look.pillbox) paintPillbox(ctx, look, light);
  if (look.veil) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-3.5, HEAD_Y - 2);
    ctx.quadraticCurveTo(2, HEAD_Y + 6, 7, HEAD_Y + 10);
    ctx.quadraticCurveTo(3, HEAD_Y + 8, -1, HEAD_Y + 2);
    ctx.stroke();
  }
}

export function paintCamera(ctx, actor, time) {
  const aim = !!actor.aiming;
  const x = aim ? 0.2 : 5.4;
  const y = aim ? -7.4 : 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (aim) {
    ctx.moveTo(-7.2, -3.2);
    ctx.quadraticCurveTo(-3.5, -11, x - 1, y + 1.2);
  } else {
    ctx.moveTo(-7.6, -3.4);
    ctx.quadraticCurveTo(-1.5, -0.4, x - 2.2, y);
  }
  ctx.strokeStyle = '#2a211c';
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.beginPath();
  if (aim) {
    ctx.moveTo(-6.5, -3.5);
    ctx.quadraticCurveTo(-3.1, -10.2, x - 1.4, y + 0.4);
  } else {
    ctx.moveTo(-6.8, -3.8);
    ctx.quadraticCurveTo(-1.2, -1.1, x - 2.6, y - 0.6);
  }
  ctx.strokeStyle = 'rgba(255, 236, 196, 0.55)';
  ctx.lineWidth = 0.55;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - 4.3, y - 2.7, 8.6, 5.4, 1.1);
  ctx.fillStyle = '#1c1e22';
  ctx.fill();
  ink(ctx, 0.6);
  ctx.fillStyle = '#c5ced8';
  ctx.fillRect(x - 3.6, y - 2.15, 3.2, 1.15);
  const lx = x + (aim ? 1.5 : 1.6);
  ctx.beginPath();
  ctx.arc(lx, y + 0.2, aim ? 2.15 : 1.7, 0, Math.PI * 2);
  ctx.fillStyle = '#7ef4ff';
  ctx.fill();
  ink(ctx, 0.55);
  ctx.beginPath();
  ctx.arc(lx, y + 0.2, aim ? 1.15 : 0.85, 0, Math.PI * 2);
  ctx.fillStyle = '#063038';
  ctx.fill();
  ctx.strokeStyle = '#e6c56a';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(lx, y + 0.2, aim ? 2.15 : 1.7, 0, Math.PI * 2);
  ctx.stroke();
  const glint = 0.65 + 0.35 * Math.abs(Math.sin((time || 0) * 4));
  ctx.fillStyle = `rgba(210, 255, 255, ${glint})`;
  ctx.fillRect(lx - 0.45, y - 0.85, 1.15, 1.15);
  if (aim) {
    ctx.fillStyle = 'rgba(186, 220, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x, y - 3.3, 1.3, 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintApron(ctx, light) {
  ctx.beginPath();
  ctx.moveTo(-4.4, -1.4);
  ctx.lineTo(4.4, -1.4);
  ctx.quadraticCurveTo(5.4, 4.8, 3.8, 8.6);
  ctx.lineTo(-3.8, 8.6);
  ctx.quadraticCurveTo(-5.4, 4.8, -4.4, -1.4);
  ctx.closePath();
  litFill(ctx, 0, 3, 5, 6, light, '#f7f4ee', '#d9d3c6');
  ctx.fill();
  ink(ctx, 0.55);
  ctx.fillStyle = '#f7f4ee';
  ctx.fillRect(-5.6, -2.5, 11.2, 1.7);
  ctx.strokeStyle = '#c8c0b4';
  ctx.lineWidth = 0.6;
  ctx.strokeRect(-2.2, 2.2, 4.4, 3.2);
}

function paintVest(ctx, look) {
  ctx.beginPath();
  ctx.moveTo(-5.2, -4.6);
  ctx.lineTo(-0.7, -3.2);
  ctx.lineTo(-4.2, 6.4);
  ctx.lineTo(-5.4, 5.2);
  ctx.closePath();
  ctx.moveTo(5.2, -4.6);
  ctx.lineTo(0.7, -3.2);
  ctx.lineTo(4.2, 6.4);
  ctx.lineTo(5.4, 5.2);
  ctx.closePath();
  ctx.fillStyle = look.vest;
  ctx.fill();
  ink(ctx, 0.5);
}

export function paintWardrobe(ctx, look, gait, pose, light, actor, time) {
  if (look.collar) {
    ctx.fillStyle = look.collar;
    ctx.beginPath();
    ctx.moveTo(0, -6.2);
    ctx.lineTo(-2.6, -3.4);
    ctx.lineTo(0, -4.3);
    ctx.lineTo(2.6, -3.4);
    ctx.closePath();
    ctx.fill();
  }
  if (look.vest) paintVest(ctx, look);
  if (look.apron) paintApron(ctx, light);
  if (look.fur) {
    fillEllipse(ctx, -7.2, -3.6, 3.6, 2.5, light, '#fbfaf6', '#e4ddd2', 0.45);
    fillEllipse(ctx, 7.2, -3.6, 3.6, 2.5, light, '#fbfaf6', '#e4ddd2', 0.45);
    fillEllipse(ctx, 0, -5.4, 5.4, 2.15, light, '#fff', '#e7e0d6', 0.4);
  }
  if (look.sash) {
    ctx.strokeStyle = '#f7f4ee';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-5.2, -2.2);
    ctx.lineTo(4.8, 4.2);
    ctx.stroke();
    ctx.fillStyle = '#e23b78';
    ctx.beginPath();
    ctx.arc(4.6, 4.4, 1.15, 0, Math.PI * 2);
    ctx.fill();
  }
  if (look.badge) {
    ctx.fillStyle = '#e6c56a';
    ctx.beginPath();
    ctx.moveTo(1.6, -2.6);
    ctx.lineTo(3.5, -1.6);
    ctx.lineTo(3.2, 0.6);
    ctx.lineTo(1.6, 1.5);
    ctx.lineTo(0, 0.6);
    ctx.lineTo(-0.3, -1.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a3264';
    ctx.fillRect(1.15, -1.1, 0.9, 1.3);
  }
  if (look.buttons) {
    ctx.fillStyle = '#e6c56a';
    for (const y of [-2.6, -0.4, 1.8]) ctx.fillRect(-0.7, y, 1.4, 1.4);
  }
  if (look.bow || look.neckerchief) {
    ctx.fillStyle = look.neckerchief || '#f4f1ea';
    ctx.beginPath();
    ctx.moveTo(0, -4.8);
    ctx.lineTo(-2.5, -3.7);
    ctx.lineTo(0, -2.8);
    ctx.lineTo(2.5, -3.7);
    ctx.closePath();
    ctx.fill();
  }
  if (look.radio) {
    ctx.fillStyle = '#1a1c22';
    ctx.beginPath();
    ctx.roundRect(-14.2, -5.2, 3.6, 4.4, 0.6);
    ctx.fill();
    ctx.strokeStyle = '#9aa0a8';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-12.4, -5.2);
    ctx.lineTo(-13.8, -8.4);
    ctx.stroke();
    ctx.fillStyle = '#ff4058';
    ctx.fillRect(-13.6, -4.6, 0.8, 0.8);
  }
  if (look.towels) {
    const stack = [['#f7f4ee', -1.4], ['#d5e6e8', 0.9], ['#fff', 3.2]];
    for (const [color, y] of stack) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(-12.6, y, 6.2, 2.35, 0.4);
      ctx.fill();
    }
    ctx.lineWidth = 0.55;
    ctx.strokeStyle = 'rgba(16, 9, 12, 0.65)';
    ctx.strokeRect(-12.6, -1.4, 6.2, 6.9);
  }
  if (look.pocket) {
    ctx.fillStyle = look.pocket;
    ctx.fillRect(2.4, -1.2, 2.2, 1.5);
  }
  if (look.watch && pose?.right) {
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(pose.right.hand.x - 1.2, pose.right.hand.y - 2.2, 2.3, 1.35);
  }
  if (look.snack && pose?.right) {
    const h = pose.right.hand;
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(h.x - 0.4, h.y - 1.2, 4.4, 2.3);
    ctx.fillStyle = '#6aa84f';
    ctx.fillRect(h.x, h.y - 1.8, 3.2, 1.15);
  }
  if (look.clutch && pose?.left) {
    const h = pose.left.hand;
    ctx.beginPath();
    ctx.roundRect(h.x - 2.8, h.y - 1.8, 5.6, 3.8, 0.7);
    ctx.fillStyle = '#1a1014';
    ctx.fill();
    ink(ctx, 0.5);
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(h.x - 0.4, h.y - 0.4, 0.8, 1.3);
  }
  if (look.tray && pose?.left) {
    const h = pose.left.hand;
    fillEllipse(ctx, h.x - 0.4, h.y + 0.2, 5.2, 3.3, light, '#d5dbe2', '#8a929c', 0.55);
    ctx.beginPath();
    ctx.arc(h.x - 1.4, h.y - 0.2, 1.15, 0, Math.PI * 2);
    ctx.fillStyle = '#f4f7fb';
    ctx.fill();
    ctx.fillStyle = '#c9a05a';
    ctx.fillRect(h.x + 0.8, h.y - 1.5, 1.3, 2.6);
  }
  if (look.paper) {
    ctx.beginPath();
    ctx.roundRect(-6.2, -0.6, 12.4, 8.2, 0.5);
    ctx.fillStyle = '#f4efe4';
    ctx.fill();
    ink(ctx, 0.5);
    ctx.strokeStyle = '#8a8074';
    ctx.lineWidth = 0.55;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-4.6, 1.2 + i * 1.5);
      ctx.lineTo(4.6, 1.2 + i * 1.5);
      ctx.stroke();
    }
  }
  if (look.bouquet) {
    fillEllipse(ctx, 11.2, 3.6, 2.3, 2.3, light, '#e23b78', '#8a1848', 0.45);
    fillEllipse(ctx, 13.2, 5.2, 1.7, 1.7, light, '#f4f1ea', '#d9d3c6', 0.4);
    ctx.strokeStyle = '#3f8f55';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12.2, 5.4);
    ctx.lineTo(11.2, 8.6);
    ctx.stroke();
  }
  void actor;
  void time;
}

const INK_SOFT = 'rgba(16, 9, 12, 0.7)';
