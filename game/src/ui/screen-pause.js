/** Pause. A blurred copy of the frozen frame, then a short menu. */

import { CONFIG } from '../config.js';
import { FONT, fillRound, strokeRound, setFont, hit, drawKeycap, createPointerEdge } from './ui-draw.js';
import { createSettingsSheet } from './settings-sheet.js';

const ITEMS = [
  { id: 'resume', label: 'Resume' },
  { id: 'retry', label: 'Retry Floor' },
  { id: 'levels', label: 'Level Select' },
  { id: 'settings', label: 'Settings' },
  { id: 'title', label: 'Quit to Title' },
];

function rows() {
  return ITEMS.map((_, i) => ({ x: 440, y: 250 + i * 52, w: 400, h: 44 }));
}

export function createPauseScreen({ canvas, ctx, input, save, levelName, onResume, onRetry, onLevels, onTitle }) {
  const pointer = createPointerEdge();
  const sheet = createSettingsSheet(save);
  let frozen = null;
  let index = 0;
  let mode = 'menu';

  function choose(id) {
    if (id === 'resume') onResume();
    else if (id === 'retry') onRetry();
    else if (id === 'levels') onLevels();
    else if (id === 'title') onTitle();
    else {
      mode = 'settings';
      pointer.arm();
    }
  }

  return {
    enter() {
      frozen = document.createElement('canvas');
      frozen.width = canvas.width;
      frozen.height = canvas.height;
      frozen.getContext('2d').drawImage(canvas, 0, 0);
      index = 0;
      mode = 'menu';
      pointer.arm();
    },
    update(dt) {
      void dt;
      const click = pointer.click(input);
      if (mode === 'settings') {
        if (input.pressed('Escape')) mode = 'menu';
        else if (click) sheet.pointer(input.mouse.x, input.mouse.y, 410, 250);
        else sheet.key(input);
        input.endFrame();
        return;
      }
      const list = rows();
      const hover = list.findIndex((rect) => hit(rect, input.mouse.x, input.mouse.y));
      if (hover >= 0) index = hover;
      if (input.pressed('ArrowUp') || input.pressed('KeyW')) index = (index + ITEMS.length - 1) % ITEMS.length;
      if (input.pressed('ArrowDown') || input.pressed('KeyS')) index = (index + 1) % ITEMS.length;
      if (input.pressed('Escape') || (input.pressed('Enter') && ITEMS[index].id === 'resume')) onResume();
      else if (input.pressed('Enter') || input.pressed('Space')) choose(ITEMS[index].id);
      else if (click && hover >= 0) choose(ITEMS[hover].id);
      input.endFrame();
    },
    render() {
      const dpr = canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.save();
      ctx.filter = 'blur(16px)';
      if (frozen) ctx.drawImage(frozen, 0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      ctx.restore();
      ctx.fillStyle = 'rgba(6, 4, 10, 0.55)';
      ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      fillRound(ctx, 400, 150, 480, mode === 'settings' ? 520 : 430, 16, 'rgba(12, 9, 14, 0.88)');
      strokeRound(ctx, 400, 150, 480, mode === 'settings' ? 520 : 430, 16, 'rgba(240, 193, 74, 0.8)', 1.5);
      setFont(ctx, 800, 13, 'Consolas, "Courier New", monospace');
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e4c27a';
      ctx.fillText('PAUSED', 428, 186);
      setFont(ctx, 700, 22, FONT);
      ctx.fillStyle = '#f6f1e8';
      const name = (levelName?.() || 'Hotel Velvet').toUpperCase();
      ctx.fillText(name.length > 32 ? `${name.slice(0, 30)}…` : name, 428, 214);
      if (mode === 'settings') {
        sheet.draw(ctx, 418, 250);
        setFont(ctx, 600, 13, FONT);
        ctx.fillStyle = '#f0c14a';
        ctx.fillText('ESC  BACK', 428, 620);
        return;
      }
      rows().forEach((rect, i) => {
        const on = i === index;
        fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? 'rgba(255, 50, 140, 0.2)' : 'rgba(255,255,255,0.04)');
        if (on) strokeRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, '#f0c14a', 1.5);
        setFont(ctx, 700, 18, FONT);
        ctx.fillStyle = '#f7f3ea';
        ctx.textAlign = 'left';
        ctx.fillText(ITEMS[i].label, rect.x + 18, rect.y + 22);
      });
      const key = drawKeycap(ctx, 'ESC', 428, 530);
      setFont(ctx, 600, 13, FONT);
      ctx.fillStyle = '#d9d0c4';
      ctx.fillText('resume', 436 + key, 539);
    },
  };
}
