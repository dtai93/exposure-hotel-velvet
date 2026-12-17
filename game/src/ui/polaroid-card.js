/** One developed print: white border, a readable moment, stars, optional gag stamp. */

import { setFont, drawStars } from './ui-draw.js';

const SCRIPT = '"Segoe Print", "Segoe Script", "Comic Sans MS", cursive';

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function person(ctx, x, y, coat, hair) {
  blob(ctx, x, y + 8, 13, 16, coat);
  blob(ctx, x, y - 12, 7.5, 8.5, hair);
}

const FLOOR = {
  sign: '#c4a574', toast: '#3a241c', fern: '#163222', kiss: '#2c3548',
  plate: '#2a3038', envelope: '#d9d3c6', tub: '#0e3c44', folder: '#d2be90',
  shake: '#4a3034', licence: '#1a2432', ticket: '#efe6d4', bug: '#241c18',
};

function moment(ctx, kind, x, y, w, h) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.55;
  if (kind === 'toast') {
    ctx.fillStyle = '#1a100c';
    ctx.fillRect(x, cy + 8, w, h * 0.28);
    person(ctx, cx - 26, cy - 8, '#f0d28a', '#e6be4a');
    person(ctx, cx + 26, cy - 10, '#8e1834', '#140c0c');
    blob(ctx, cx - 8, cy - 4, 4, 7, '#f4e4a8');
    blob(ctx, cx + 8, cy - 4, 4, 7, '#f4e4a8');
  } else if (kind === 'fern') {
    blob(ctx, cx + 16, cy + 6, 28, 34, '#2f8a48');
    blob(ctx, cx + 8, cy - 8, 16, 22, '#3eae58');
    person(ctx, cx - 22, cy, '#f7f4ee', '#c9842f');
    blob(ctx, cx - 22, cy - 20, 12, 6, 'rgba(255,255,255,0.85)');
  } else if (kind === 'plate') {
    ctx.fillStyle = '#14181e';
    ctx.fillRect(x + 10, cy - 20, w - 20, 46);
    ctx.fillStyle = '#f0c14a';
    ctx.fillRect(cx - 36, cy - 8, 72, 18);
    setFont(ctx, 800, 9, 'Consolas, "Courier New", monospace');
    ctx.fillStyle = '#1a1408';
    ctx.textAlign = 'center';
    ctx.fillText('KIBBLE-1', cx, cy + 5);
  } else if (kind === 'licence') {
    ctx.fillStyle = '#f4efe4';
    ctx.fillRect(cx - 40, cy - 28, 80, 52);
    ctx.fillStyle = '#204070';
    ctx.fillRect(cx - 40, cy - 28, 80, 12);
    setFont(ctx, 800, 8, 'Consolas, "Courier New", monospace');
    ctx.fillStyle = '#1a140c';
    ctx.textAlign = 'center';
    ctx.fillText('DORIS PUMPHREY', cx, cy + 2);
    ctx.fillText('TOLEDO, OH', cx, cy + 14);
  } else if (kind === 'tub') {
    blob(ctx, cx, cy + 6, w * 0.32, h * 0.22, '#7ee7ea');
    person(ctx, cx - 16, cy - 6, '#e8b89a', '#e6be4a');
    person(ctx, cx + 16, cy - 4, '#e8b89a', '#140c0c');
  } else if (kind === 'envelope' || kind === 'folder') {
    ctx.fillStyle = kind === 'folder' ? '#e6d7a4' : '#f7f1e4';
    ctx.fillRect(cx - 28, cy - 18, 56, 36);
    ctx.strokeStyle = '#a84848';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy);
    ctx.lineTo(cx + 18, cy - 6);
    ctx.stroke();
  } else if (kind === 'kiss' || kind === 'shake') {
    person(ctx, cx - 20, cy, '#f4f1ea', '#e6be4a');
    person(ctx, cx + 20, cy, kind === 'kiss' ? '#8e1834' : '#1c1c22', '#140c0c');
    ctx.strokeStyle = '#f4e4c8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 4);
    ctx.lineTo(cx + 8, cy + 2);
    ctx.stroke();
  } else if (kind === 'ticket') {
    ctx.fillStyle = '#f7f3ea';
    ctx.fillRect(cx - 26, cy - 22, 52, 40);
    setFont(ctx, 800, 11, 'Consolas, "Courier New", monospace');
    ctx.fillStyle = '#1a140c';
    ctx.textAlign = 'center';
    ctx.fillText('1201', cx, cy + 2);
  } else if (kind === 'bug') {
    blob(ctx, cx, cy, 16, 10, '#1a1a1a');
    blob(ctx, cx + 8, cy - 2, 3, 3, '#3ee08a');
  } else {
    ctx.fillStyle = '#6b4328';
    ctx.fillRect(x + 6, cy + 6, w - 12, 14);
    ctx.fillStyle = '#f7f3ea';
    ctx.fillRect(cx - 16, cy - 6, 32, 12);
    person(ctx, cx - 24, cy - 14, '#f0d28a', '#e6be4a');
    person(ctx, cx + 28, cy - 16, '#8e1834', '#140c0c');
  }
}

function grain(ctx, x, y, w, h, seed) {
  for (let i = 0; i < 18; i += 1) {
    ctx.fillStyle = hash(seed + i) > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + hash(seed + i * 2) * w, y + hash(seed + i * 3) * h, 1.4, 1.4);
  }
}

export function paintCork(ctx, x, y, w, h) {
  const base = ctx.createLinearGradient(x, y, x, y + h);
  base.addColorStop(0, '#c4844e');
  base.addColorStop(1, '#8d542c');
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 70; i += 1) {
    ctx.fillStyle = hash(i + 4) > 0.55 ? 'rgba(70,32,12,0.28)' : 'rgba(255,220,170,0.16)';
    ctx.beginPath();
    ctx.arc(x + hash(i * 1.7) * w, y + hash(i * 2.3) * h, 1.2 + hash(i * 4) * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw a print. photo.image, when present, is the real frame crop. */
export function paintPolaroid(ctx, photo, x, y, w, h) {
  const rot = photo.rot || 0;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.33)';
  ctx.fillRect(5, 7, w, h);
  ctx.fillStyle = '#f6f1e6';
  ctx.fillRect(0, 0, w, h);
  const winX = 8;
  const winY = 8;
  const winW = w - 16;
  const winH = h - 50;
  ctx.save();
  ctx.beginPath();
  ctx.rect(winX, winY, winW, winH);
  ctx.clip();
  if (photo.image) {
    const iw = photo.image.width || winW;
    const ih = photo.image.height || winH;
    const scale = Math.max(winW / iw, winH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(photo.image, winX + (winW - dw) / 2, winY + (winH - dh) / 2, dw, dh);
  }
  else {
    ctx.fillStyle = FLOOR[photo.kind] || '#2c2826';
    ctx.fillRect(winX, winY, winW, winH);
    moment(ctx, photo.kind || 'sign', winX, winY, winW, winH);
  }
  grain(ctx, winX, winY, winW, winH, (photo.stars || 1) * 9);
  const wash = photo.develop == null ? 0 : Math.max(0, 1 - photo.develop);
  if (wash > 0) {
    ctx.fillStyle = `rgba(248,246,242,${wash})`;
    ctx.fillRect(winX, winY, winW, winH);
  }
  const vignette = ctx.createRadialGradient(winX + winW / 2, winY + winH / 2, winW * 0.2, winX + winW / 2, winY + winH / 2, winW * 0.72);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, photo.image ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(winX, winY, winW, winH);
  ctx.restore();
  drawStars(ctx, winX + 4, winY + winH - 12, photo.stars || 0, 6);
  if (photo.gag) {
    ctx.save();
    ctx.translate(w - 36, 22);
    ctx.rotate(0.2);
    ctx.fillStyle = '#c4162a';
    ctx.fillRect(-22, -9, 44, 18);
    setFont(ctx, 800, 9);
    ctx.fillStyle = '#fff6ea';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAG', 0, 1);
    ctx.restore();
  }
  setFont(ctx, 700, 13, SCRIPT);
  ctx.fillStyle = '#2a2118';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const caption = photo.caption || photo.label || '';
  ctx.fillText(caption.length > 26 ? `${caption.slice(0, 24)}…` : caption, 12, h - 24);
  ctx.restore();
}
