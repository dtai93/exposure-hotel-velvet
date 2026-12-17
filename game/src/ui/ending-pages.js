/** Ending choice, three comic beats, and The Daily Snoop's front page. */

import { CONFIG } from '../config.js';
import { CREDITS_LINE, ENDINGS } from '../story/endings.js';
import { FONT, MONO, fillRound, setFont, drawLock } from './ui-draw.js';
import { paintPortrait } from './portrait-painter.js';
import { paintPolaroid } from './polaroid-card.js';
import { newsprintOf } from '../player/photo-film.js';

const SERIF = '"Palatino Linotype", Georgia, "Times New Roman", serif';

function halftone(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#1a1014';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,244,230,0.14)';
  for (let row = 0; row < h; row += 5) {
    for (let col = (row / 5) % 2 ? 2 : 0; col < w; col += 5) ctx.fillRect(x + col, y + row, 1.4, 1.4);
  }
  ctx.restore();
}

export function paintEndingChoice(ctx, open, index) {
  ctx.fillStyle = '#140e12';
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  setFont(ctx, 800, 14, MONO);
  ctx.fillStyle = '#e4c27a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WHO GETS THE PHOTOS?', 640, 48);
  setFont(ctx, 600, 16, FONT);
  ctx.fillStyle = '#f6f1e8';
  ctx.fillText('Three stacks. One night. Pick a conscience.', 640, 78);
  ENDINGS.forEach((ending, i) => {
    const x = 70 + i * 410;
    const allowed = open[ending.id] !== false;
    const on = i === index;
    ctx.save();
    if (!allowed) ctx.filter = 'grayscale(0.9) brightness(0.75)';
    paintPolaroid(ctx, { kind: i === 2 ? 'licence' : 'sign', caption: ending.stack, stars: allowed ? 5 : 0, rot: -0.04 }, x + 70, 130, 200, 250);
    paintPolaroid(ctx, { kind: i === 1 ? 'toast' : 'folder', caption: ending.title, stars: allowed ? 4 : 0, rot: 0.05 }, x + 110, 168, 200, 250);
    ctx.restore();
    fillRound(ctx, x + 40, 450, 320, 210, 12, on ? 'rgba(255,79,154,0.16)' : 'rgba(0,0,0,0.35)');
    if (on) {
      ctx.strokeStyle = '#f0c14a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 40.5, 450.5, 319, 209);
    }
    setFont(ctx, 800, 22, FONT);
    ctx.fillStyle = '#f7f3ea';
    ctx.textAlign = 'center';
    ctx.fillText(ending.stack, x + 200, 486);
    setFont(ctx, 700, 16, FONT);
    ctx.fillStyle = '#f0c14a';
    ctx.fillText(ending.title, x + 200, 516);
    setFont(ctx, 500, 14, FONT);
    ctx.fillStyle = '#e4d8c8';
    wrap(ctx, allowed ? ending.blurb : ending.need, x + 64, 546, 280, 18);
    if (!allowed) drawLock(ctx, x + 200, 640, 28);
  });
}

export function choiceHits() {
  return ENDINGS.map((_, i) => ({ x: 110 + i * 410, y: 120, w: 300, h: 540, id: ENDINGS[i].id }));
}

export function paintEndingComic(ctx, ending, beat) {
  halftone(ctx, 0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  setFont(ctx, 800, 13, MONO);
  ctx.fillStyle = '#e4c27a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(ending.title.toUpperCase(), 40, 28);
  ctx.textAlign = 'right';
  ctx.fillText(`${beat + 1}  /  ${ending.beats.length}`, 1240, 28);
  const panel = ending.beats[Math.max(0, Math.min(ending.beats.length - 1, beat))];
  const box = { x: 48, y: 52, w: 1184, h: 640 };
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = '#140c10';
  ctx.lineWidth = 6;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  halftone(ctx, box.x + 16, box.y + 16, 460, 520);
  paintPortrait(ctx, panel.who, box.x + 36, box.y + 28, 420, 496, '#ffd7a8');
  setFont(ctx, 800, 14, MONO);
  ctx.fillStyle = '#ff4d6a';
  ctx.textAlign = 'left';
  ctx.fillText(panel.name, 560, 110);
  setFont(ctx, 700, 28, FONT);
  ctx.fillStyle = '#1a120c';
  wrap(ctx, `“${panel.text}”`, 560, 150, 620, 36);
  if (panel.reply) {
    setFont(ctx, 800, 14, MONO);
    ctx.fillStyle = '#f0c14a';
    ctx.fillText(panel.reply, 560, 310);
    setFont(ctx, 700, 26, FONT);
    ctx.fillStyle = '#1a120c';
    wrap(ctx, `“${panel.replyText}”`, 560, 348, 620, 34);
  }
  setFont(ctx, 500, 18, FONT);
  ctx.fillStyle = '#3a3028';
  wrap(ctx, panel.caption, 560, 470, 620, 26);
  if (ending.id === 'picture' && beat === 2) paintPuppy(ctx, 980, 560);
  setFont(ctx, 700, 16, FONT);
  ctx.fillStyle = '#f6f1e8';
  ctx.textAlign = 'center';
  ctx.fillText(beat >= ending.beats.length - 1 ? 'CLICK  FOR THE LAST WORD' : 'CLICK  NEXT PANEL', 640, 760);
}

function paintPuppy(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c4843a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-16, -16, 8, 12, -0.4, 0, Math.PI * 2);
  ctx.ellipse(4, -18, 8, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a120c';
  ctx.beginPath();
  ctx.arc(-6, -2, 2, 0, Math.PI * 2);
  ctx.arc(6, -2, 2, 0, Math.PI * 2);
  ctx.fill();
  setFont(ctx, 700, 13, '"Segoe Print", "Comic Sans MS", cursive');
  ctx.fillStyle = '#f6f1e8';
  ctx.textAlign = 'center';
  ctx.fillText('Betsy II', 0, 36);
  ctx.restore();
}

export function paintTabloid(ctx, photo) {
  ctx.fillStyle = '#2a1810';
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(28, 18, 1224, 764);
  ctx.fillStyle = '#1a120c';
  setFont(ctx, 700, 14, SERIF);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NIGHT EDITION', 180, 44);
  ctx.fillText('50¢', 1100, 44);
  ctx.font = `900 64px ${SERIF}`;
  ctx.fillText('THE DAILY SNOOP', 640, 86);
  ctx.fillRect(56, 118, 1168, 3);
  ctx.fillRect(56, 126, 1168, 1);
  setFont(ctx, 600, 14, SERIF);
  ctx.fillText('HOTEL VELVET  ·  EVERYBODY IS SUING EVERYBODY  ·  A FERN WAS CONSULTED', 640, 144);
  ctx.font = `900 54px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('KIBBLE KING IN THE DOG HOUSE', 640, 204);
  setFont(ctx, 700, 18, SERIF);
  ctx.fillText('Fake countess. Real licence. The trench coat the cameras missed.', 640, 246);
  paintSigningPhoto(ctx, 56, 270, 520, 280, photo);
  setFont(ctx, 800, 12, MONO);
  ctx.fillStyle = '#f3e6c8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE SIGNING  ·  SUITE CAMERA', 68, 530);
  const columns = [
    'Pet-food heir Richard Sterling was photographed signing away half of Barkley\'s Best to a woman whose driving licence reads DORIS PUMPHREY, TOLEDO, OH.',
    'The Countess, reached beside a fern, said she was "between accents." A handshake outside room 1207 suggests she was also between clients.',
    'Victoria Sterling\'s divorce landed before breakfast. Security chief Marge Pruitt says no photographer was on the premises. The photographs disagree.',
  ];
  columns.forEach((text, i) => {
    const x = i === 0 ? 600 : 56 + (i - 1) * 400;
    const y = i === 0 ? 280 : 570;
    setFont(ctx, 500, 16, SERIF);
    ctx.fillStyle = '#1a120c';
    ctx.textAlign = 'left';
    wrap(ctx, text, x, y, i === 0 ? 600 : 360, 22);
  });
  ctx.fillStyle = '#1a120c';
  ctx.fillRect(600, 430, 600, 110);
  setFont(ctx, 700, 22, SERIF);
  ctx.fillStyle = '#f3e6c8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('“We\'re famous!”  — Tofu', 624, 468);
  ctx.fillText('“We\'re SUED.”  — Ruby', 624, 508);
  ctx.fillStyle = '#1a120c';
  ctx.fillRect(860, 568, 340, 150);
  setFont(ctx, 800, 13, MONO);
  ctx.fillStyle = '#f0c14a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('ALSO TONIGHT', 876, 582);
  setFont(ctx, 700, 16, SERIF);
  ctx.fillStyle = '#f3e6c8';
  wrap(ctx, 'Tofu\'s podcast hits number one. The fern declines to comment. Ruby\'s rent clears. The lawsuits do not.', 876, 608, 308, 22);
  ctx.fillStyle = '#1a120c';
  ctx.fillRect(56, 732, 1168, 28);
  setFont(ctx, 500, 13, SERIF);
  ctx.fillStyle = '#f3e6c8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(CREDITS_LINE, 640, 746);
}

function paintSigningPhoto(ctx, x, y, w, h, photo) {
  const plate = photo ? newsprintOf(photo) : null;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (plate) {
    ctx.drawImage(plate, x, y, w, h);
    ctx.fillStyle = 'rgba(20, 12, 8, 0.78)';
    ctx.fillRect(x, y + h - 36, w, 36);
    ctx.restore();
    return;
  }
  const floor = ctx.createLinearGradient(x, y, x, y + h);
  floor.addColorStop(0, '#243044');
  floor.addColorStop(1, '#141820');
  ctx.fillStyle = floor;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#6a5038';
  ctx.fillRect(x + 70, y + 150, w - 140, 22);
  ctx.fillStyle = '#f4efe4';
  ctx.fillRect(x + w * 0.42, y + 132, 78, 28);
  ctx.strokeStyle = '#c4162a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.44, y + 148);
  ctx.lineTo(x + w * 0.56, y + 140);
  ctx.stroke();
  const blob = (px, py, rx, ry, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  blob(x + 150, y + 128, 22, 28, '#f0d28a');
  blob(x + 150, y + 92, 12, 14, '#e6be4a');
  blob(x + 250, y + 124, 22, 30, '#8e1834');
  blob(x + 250, y + 86, 12, 14, '#140c0c');
  blob(x + 360, y + 130, 18, 24, '#d8d2c8');
  blob(x + 360, y + 98, 11, 12, '#c8b8a0');
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x, y + h - 36, w, 36);
  ctx.restore();
}

function wrap(ctx, text, x, y, max, leading) {
  const words = String(text).split(' ');
  let line = '';
  let row = 0;
  ctx.textBaseline = 'top';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, y + row * leading);
      line = word;
      row += 1;
    } else line = next;
  }
  if (line) ctx.fillText(line, x, y + row * leading);
}
