/** Title. A live rooftop attract sits behind the logo and the night's menu. */

import { CONFIG } from '../config.js';
import { getLevel } from '../levels/level-index.js';
import { loadLevel } from '../world/level-loader.js';
import { createPlaySession, updatePlaySession } from '../world/play-session.js';
import { FONT, fillRound, strokeRound, setFont, hit, drawKeycap, createPointerEdge } from './ui-draw.js';
import { createSettingsSheet } from './settings-sheet.js';

const IDLE = {
  mouse: { x: 640, y: 400, left: false, right: false, wheel: 0, inside: false },
  held() { return false; },
  pressed() { return false; },
  endFrame() {},
};

const ITEMS = [
  { id: 'start', label: 'Start', hint: 'A new night' },
  { id: 'continue', label: 'Continue', hint: 'Back into the hotel' },
  { id: 'levels', label: 'Level Select', hint: 'The Velvet Almanac' },
  { id: 'album', label: 'Album', hint: 'The corkboard' },
  { id: 'settings', label: 'Settings', hint: 'Volume' },
];

function quiet(session) {
  session.ruby.hidden = true;
  session.ruby.fade = 0;
  if (session.hiding) session.hiding.chip = 0;
  for (const actor of session.cast) {
    actor.bark = '';
    actor.barkLife = 0;
  }
}

function park(session) {
  const cam = session.camera;
  cam.lockedOverview = true;
  cam.zoom = 1;
  cam.blend = 0;
  cam.x = 640;
  cam.y = 400;
  cam.vx = 0;
  cam.vy = 0;
  cam.vz = 0;
}

function menuRects() {
  return ITEMS.map((_, i) => ({ x: 56, y: 318 + i * 54, w: 430, h: 46 }));
}

function aperture(ctx, x, y, r, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.15);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#120e0a';
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#d7b56a';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.arc(r * 0.62, 0, r * 0.7, 2.4, 3.9);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#05060a';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#f0c14a';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 246, 228, 0.7)';
  ctx.stroke();
}

function logo(ctx, x, y, time) {
  const flicker = 0.92 + Math.sin(time * 6.5) * 0.05;
  ctx.save();
  ctx.globalAlpha = flicker;
  ctx.translate(x, y);
  ctx.scale(0.86, 1);
  ctx.font = '900 108px "Arial Black", "Segoe UI", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const left = 'EXP';
  const right = 'SURE';
  const leftW = ctx.measureText(left).width;
  const gap = 8;
  const mark = 86;
  const gradient = ctx.createLinearGradient(0, -50, leftW + mark + 280, 50);
  gradient.addColorStop(0, '#fff8ee');
  gradient.addColorStop(0.4, '#ffd78a');
  gradient.addColorStop(0.72, '#ff4f9a');
  gradient.addColorStop(1, '#8ef6ff');
  ctx.shadowColor = 'rgba(255, 70, 150, 0.85)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = gradient;
  ctx.fillText(left, 0, 0);
  ctx.fillText(right, leftW + gap + mark + gap, 0);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(40, 10, 20, 0.45)';
  ctx.strokeText(left, 0, 0);
  ctx.strokeText(right, leftW + gap + mark + gap, 0);
  ctx.restore();
  aperture(ctx, x + (leftW + gap + mark / 2) * 0.86, y, 34, time);
}

function paintMenu(ctx, index, hovered) {
  const rects = menuRects();
  rects.forEach((rect, i) => {
    const on = i === index;
    fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? 'rgba(42, 10, 28, 0.94)' : 'rgba(8, 6, 10, 0.9)');
    strokeRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? '#f0c14a' : 'rgba(255,255,255,0.12)', on ? 2 : 1);
    if (on) {
      ctx.fillStyle = '#ff4f9a';
      ctx.fillRect(rect.x, rect.y + 8, 4, rect.h - 16);
    }
    setFont(ctx, 700, 13, 'Consolas, "Courier New", monospace');
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = on ? '#f0c14a' : '#8d8478';
    ctx.fillText(String(i + 1).padStart(2, '0'), rect.x + 18, rect.y + 23);
    setFont(ctx, 700, 22, FONT);
    ctx.fillStyle = '#f7f3ea';
    ctx.fillText(ITEMS[i].label, rect.x + 58, rect.y + 23);
    setFont(ctx, 500, 13, FONT);
    ctx.textAlign = 'right';
    ctx.fillStyle = on ? '#f0c14a' : '#b7aa9c';
    ctx.fillText(ITEMS[i].hint, rect.x + rect.w - 16, rect.y + 23);
  });
  void hovered;
}

function paintAlbum(ctx) {
  fillRound(ctx, 56, 318, 460, 280, 12, 'rgba(8, 6, 10, 0.82)');
  strokeRound(ctx, 56, 318, 460, 280, 12, 'rgba(240, 193, 74, 0.7)', 1.5);
  setFont(ctx, 800, 22, FONT);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#f6f1e8';
  ctx.fillText('NO PRINTS YET', 80, 348);
  setFont(ctx, 500, 16, FONT);
  ctx.fillStyle = '#e4d8c8';
  const lines = [
    'The corkboard is empty.',
    'Fifty thousand dollars says',
    'that changes tonight.',
  ];
  lines.forEach((row, i) => ctx.fillText(row, 80, 396 + i * 26));
  setFont(ctx, 600, 14, FONT);
  ctx.fillStyle = '#f0c14a';
  ctx.fillText('ESC  BACK', 80, 548);
}

function paintChrome(ctx, time, index, mode, sheet) {
  const wash = ctx.createLinearGradient(0, 0, 980, 0);
  wash.addColorStop(0, 'rgba(6, 4, 10, 0.94)');
  wash.addColorStop(0.38, 'rgba(6, 4, 10, 0.82)');
  wash.addColorStop(0.62, 'rgba(6, 4, 10, 0.28)');
  wash.addColorStop(1, 'rgba(6, 4, 10, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  const floor = ctx.createLinearGradient(0, CONFIG.logicalHeight - 120, 0, CONFIG.logicalHeight);
  floor.addColorStop(0, 'rgba(6, 4, 10, 0)');
  floor.addColorStop(1, 'rgba(6, 4, 10, 0.88)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, CONFIG.logicalHeight - 120, CONFIG.logicalWidth, 120);
  setFont(ctx, 700, 13, 'Consolas, "Courier New", monospace');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e4c27a';
  ctx.fillText('A STEALTH PHOTOGRAPHY CAPER', 56, 78);
  logo(ctx, 52, 158, time);
  setFont(ctx, 600, 22, FONT);
  ctx.fillStyle = '#f6f1e8';
  ctx.fillText('Hotel Velvet', 58, 214);
  const tagline = 'Stay in the dark. Catch them in the light.';
  let taglineSize = 16;
  setFont(ctx, 500, taglineSize, FONT);
  while (taglineSize > 11 && ctx.measureText(tagline).width > 430) {
    taglineSize -= 0.5;
    setFont(ctx, 500, taglineSize, FONT);
  }
  ctx.fillStyle = '#f0c14a';
  ctx.fillText(tagline, 58, 248);
  ctx.strokeStyle = 'rgba(240, 193, 74, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(58, 278);
  ctx.lineTo(360, 278);
  ctx.stroke();
  if (mode === 'menu') paintMenu(ctx, index);
  else if (mode === 'album') paintAlbum(ctx);
  else {
    fillRound(ctx, 56, 300, 492, 340, 12, 'rgba(8, 6, 10, 0.78)');
    strokeRound(ctx, 56, 300, 492, 340, 12, 'rgba(240, 193, 74, 0.65)', 1.5);
    setFont(ctx, 800, 18, FONT);
    ctx.fillStyle = '#f6f1e8';
    ctx.textAlign = 'left';
    ctx.fillText('SETTINGS', 72, 322);
    sheet.draw(ctx, 72, 348);
  }
  const y = CONFIG.logicalHeight - 32;
  let x = 56;
  const hints = [['WASD', 'move'], ['SHIFT', 'sneak'], ['RMB', 'aim'], ['LMB', 'shoot']];
  for (const [key, label] of hints) {
    const cap = drawKeycap(ctx, key, x, y);
    const labelX = x + cap + 8;
    setFont(ctx, 600, 13, FONT);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d9d0c4';
    ctx.fillText(label, labelX, y + 9);
    x = labelX + ctx.measureText(label).width + 16;
  }
}

export function createTitleScreen({ ctx, renderer, input, audio, save, onStart, onContinue, onLevels, onAlbum }) {
  const pointer = createPointerEdge();
  const sheet = createSettingsSheet(save);
  let world = null;
  let session = null;
  let time = 0;
  let index = 0;
  let mode = 'menu';
  let ready = false;

  function boot() {
    if (ready) return;
    world = loadLevel(getLevel(4));
    session = createPlaySession(world, save, '', 'overview');
    const step = 1 / 60;
    for (let i = 0; i < 200; i += 1) {
      quiet(session);
      updatePlaySession(session, IDLE, world, save, step);
    }
    quiet(session);
    park(session);
    time = 3.4;
    ready = true;
  }

  function choose(id) {
    if (id === 'start') onStart();
    else if (id === 'continue') onContinue();
    else if (id === 'levels') onLevels();
    else if (id === 'album') {
      if (onAlbum) onAlbum();
      else mode = 'album';
    }
    else mode = 'settings';
    pointer.arm();
  }

  return {
    enter() {
      boot();
      mode = 'menu';
      index = 0;
      pointer.arm();
    },
    update(dt) {
      if (!session) return;
      time += dt;
      quiet(session);
      updatePlaySession(session, IDLE, world, save, dt);
      quiet(session);
      park(session);
      try { audio?.follow?.(session, world, IDLE, time); } catch { /* title still plays silent */ }
      const click = pointer.click(input);
      if (mode === 'settings') {
        if (input.pressed('Escape')) mode = 'menu';
        else if (click) sheet.pointer(input.mouse.x, input.mouse.y, 72, 348);
        else sheet.key(input);
        input.endFrame();
        return;
      }
      if (mode === 'album') {
        if (input.pressed('Escape') || input.pressed('Enter') || input.pressed('Space') || click) mode = 'menu';
        input.endFrame();
        return;
      }
      const rects = menuRects();
      const hover = rects.findIndex((rect) => hit(rect, input.mouse.x, input.mouse.y));
      if (hover >= 0) index = hover;
      if (input.pressed('ArrowUp') || input.pressed('KeyW')) index = (index + ITEMS.length - 1) % ITEMS.length;
      if (input.pressed('ArrowDown') || input.pressed('KeyS')) index = (index + 1) % ITEMS.length;
      if (input.pressed('Enter') || input.pressed('Space')) choose(ITEMS[index].id);
      else if (click && hover >= 0) choose(ITEMS[hover].id);
      input.endFrame();
    },
    render() {
      if (!session) return;
      renderer.draw(world, {
        simTime: time,
        session,
        hideChrome: true,
        seed: 1,
        input: IDLE,
        save,
      }, 1);
      paintChrome(ctx, time, index, mode, sheet);
    },
  };
}
