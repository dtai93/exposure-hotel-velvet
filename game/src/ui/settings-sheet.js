/** Volume, difficulty and hints. Writes the same save the audio mix already reads. */

import { bindDifficulty, cycleDifficulty, difficultyProfile } from '../core/difficulty.js';
import { saveProgress } from '../core/save-progress.js';
import { FONT, fillRound, strokeRound, setFont, hit } from './ui-draw.js';

const ROWS = ['Master', 'Music', 'Effects', 'Difficulty', 'Hints', 'Mute'];

function settings(save) {
  if (!save.settings) save.settings = {};
  return save.settings;
}

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

export function createSettingsSheet(save) {
  let index = 0;

  function persist() {
    bindDifficulty(save);
    saveProgress(save);
  }

  function nudge(dir) {
    const row = settings(save);
    if (index === 0) row.master = clamp((row.master ?? 0.8) + dir * 0.05);
    else if (index === 1) row.music = clamp((row.music ?? 0.72) + dir * 0.05);
    else if (index === 2) row.sfx = clamp((row.sfx ?? 0.9) + dir * 0.05);
    else if (index === 3) row.difficulty = cycleDifficulty(row.difficulty, dir || 1);
    else if (index === 4) row.hints = row.hints === false;
    else row.muted = !row.muted;
    persist();
  }

  function rects(x, y) {
    return ROWS.map((_, i) => ({ x, y: y + i * 48, w: 460, h: 42 }));
  }

  return {
    key(input) {
      if (input.pressed('ArrowUp') || input.pressed('KeyW')) index = (index + ROWS.length - 1) % ROWS.length;
      if (input.pressed('ArrowDown') || input.pressed('KeyS')) index = (index + 1) % ROWS.length;
      if (input.pressed('ArrowLeft') || input.pressed('KeyA')) nudge(-1);
      if (input.pressed('ArrowRight') || input.pressed('KeyD') || input.pressed('Enter') || input.pressed('Space')) nudge(1);
    },
    pointer(px, py, x, y) {
      const list = rects(x, y);
      const found = list.findIndex((rect) => hit(rect, px, py));
      if (found < 0) return false;
      index = found;
      const rect = list[found];
      if (found <= 2) {
        const row = settings(save);
        const amount = clamp((px - (rect.x + 150)) / 280);
        if (found === 0) row.master = amount;
        if (found === 1) row.music = amount;
        if (found === 2) row.sfx = amount;
        persist();
      } else nudge(1);
      return true;
    },
    draw(ctx, x, y) {
      const row = settings(save);
      const values = [
        row.master ?? 0.8,
        row.music ?? 0.72,
        row.sfx ?? 0.9,
        difficultyProfile(row.difficulty).label,
        row.hints === false ? 'Off' : 'On',
        row.muted ? 'Muted' : 'Live',
      ];
      rects(x, y).forEach((rect, i) => {
        const on = i === index;
        fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.28)');
        if (on) strokeRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, 'rgba(240, 193, 74, 0.8)', 1.5);
        setFont(ctx, 700, 16, FONT);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f6f1e8';
        ctx.fillText(ROWS[i], rect.x + 14, rect.y + 21);
        if (i <= 2) {
          const barX = rect.x + 150;
          fillRound(ctx, barX, rect.y + 16, 280, 8, 4, 'rgba(255,255,255,0.12)');
          fillRound(ctx, barX, rect.y + 16, 280 * values[i], 8, 4, '#ff5eae');
          return;
        }
        ctx.textAlign = 'right';
        ctx.fillStyle = '#f0c14a';
        ctx.fillText(String(values[i]), rect.x + rect.w - 16, rect.y + 21);
      });
    },
  };
}
