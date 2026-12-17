/** Comic-page cutscenes. Space or click advances, Esc skips the scene. */

import { CONFIG } from '../config.js';
import { resolveCutscene } from './cutscene-script.js';
import { paintPlace } from './cutscene-places.js';
import { paintPortrait } from './portrait-painter.js';
import { FONT, MONO, fillRound, setFont, drawKeycap, createPointerEdge } from './ui-draw.js';

const NAME = {
  RUBY: '#ff4d62', TOFU: '#3ee08a', VICTORIA: '#d5e4f6', RICHARD: '#f0c04a',
  COUNTESS: '#ff4466', NICO: '#e0b48a', MARGE: '#9eb6d8', BACHELORETTES: '#ff8ac0',
  BRENDA: '#fff4ea',
};

const RIM = {
  office: '#9ecfff', doorway: '#ffd7a8', desk: '#ffc56a', van: '#5ef0d0',
  parking: '#d5e6ff', lobby: '#ffe0b0', fern: '#ffe0b0', kitchen: '#e4eef2',
  laundry: '#ffd0a0', rooftop: '#ff7ab8', karaoke: '#7ef6ff', vip: '#ff9ab8',
  suite: '#7ee7ff',
};

let dots = null;

function halftoneTile() {
  if (dots) return dots;
  dots = document.createElement('canvas');
  dots.width = 6;
  dots.height = 6;
  const g = dots.getContext('2d');
  g.fillStyle = 'rgba(12, 6, 10, 0.95)';
  g.beginPath();
  g.arc(1, 1, 0.85, 0, Math.PI * 2);
  g.fill();
  return dots;
}

function boxes(count) {
  const x = 28;
  const y = 52;
  const w = CONFIG.logicalWidth - 56;
  const h = CONFIG.logicalHeight - 96;
  const g = 14;
  if (count === 4) {
    const pw = (w - g) / 2;
    const ph = (h - g) / 2;
    return [
      { x, y, w: pw, h: ph },
      { x: x + pw + g, y, w: pw, h: ph },
      { x, y: y + ph + g, w: pw, h: ph },
      { x: x + pw + g, y: y + ph + g, w: pw, h: ph },
    ];
  }
  if (count === 3) {
    const left = w * 0.58;
    const right = w - left - g;
    const ph = (h - g) / 2;
    return [
      { x, y, w: left, h },
      { x: x + left + g, y, w: right, h: ph },
      { x: x + left + g, y: y + ph + g, w: right, h: ph },
    ];
  }
  if (count === 2) {
    const pw = (w - g) / 2;
    return [{ x, y, w: pw, h }, { x: x + pw + g, y, w: pw, h }];
  }
  return [{ x, y, w, h }];
}

function shownText(panelIndex, lineIndex, steps, step, chars) {
  const current = steps[step];
  if (!current) return null;
  if (panelIndex < current.panelIndex || (panelIndex === current.panelIndex && lineIndex < current.lineIndex)) {
    return 'full';
  }
  if (panelIndex === current.panelIndex && lineIndex === current.lineIndex) return 'live';
  return null;
}

function wrap(ctx, text, max) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function bubble(ctx, x, y, maxW, speaker, text, live) {
  setFont(ctx, 600, 16);
  const lines = wrap(ctx, text || ' ', maxW - 22);
  const height = 16 + lines.length * 20;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  fillRound(ctx, x, y, maxW, height, 12, '#fff8ee');
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x + 18, y + height);
  ctx.lineTo(x + 8, y + height + 10);
  ctx.lineTo(x + 36, y + height);
  ctx.fillStyle = '#fff8ee';
  ctx.fill();
  setFont(ctx, 800, 11);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = NAME[speaker] || '#1a120e';
  ctx.fillText(speaker, x + 12, y + 6);
  setFont(ctx, 600, 16);
  ctx.fillStyle = '#1a120e';
  lines.forEach((row, i) => ctx.fillText(row, x + 12, y + 20 + i * 20));
  if (live) {
    const last = lines[lines.length - 1] || '';
    const cursor = x + 12 + ctx.measureText(last).width + 2;
    ctx.fillRect(cursor, y + 22 + (lines.length - 1) * 20, 8, 14);
  }
  return height + 14;
}

function caption(ctx, x, y, w, text) {
  setFont(ctx, 700, 15);
  const lines = wrap(ctx, text, w - 20);
  const height = 12 + lines.length * 18;
  fillRound(ctx, x, y, w, height, 3, '#f0d078');
  ctx.fillStyle = '#1a120c';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  lines.forEach((row, i) => ctx.fillText(row, x + 10, y + 6 + i * 18));
  return height;
}

function paintPanel(ctx, panel, box, index, steps, step, chars, time, active) {
  const { x, y, w, h } = box;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x, y);
  paintPlace(ctx, panel.place, w, h, time);
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = ctx.createPattern(halftoneTile(), 'repeat');
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  const portraitH = Math.min(h - 16, 300);
  const portraitW = portraitH * 0.72;
  paintPortrait(ctx, panel.who, 6, h - portraitH - 4, portraitW, portraitH, RIM[panel.place] || '#ffd7a8');
  let top = 28;
  const textX = portraitW + 8;
  const textW = w - textX - 12;
  panel.lines.forEach((line, lineIndex) => {
    const mode = shownText(index, lineIndex, steps, step, chars);
    if (!mode) return;
    const full = line.text;
    const text = mode === 'full' ? full : full.slice(0, Math.max(0, Math.floor(chars)));
    if (line.narration) {
      setFont(ctx, 700, 15);
      const rows = wrap(ctx, text, w - 40).length;
      const height = 12 + rows * 18;
      caption(ctx, 10, h - height - 10, w - 20, text);
      return;
    }
    top += bubble(ctx, textX, top, Math.max(80, textW), line.speaker, text, mode === 'live' && text.length < full.length) + 6;
  });
  ctx.restore();
  ctx.fillStyle = '#f3ead7';
  ctx.fillRect(x, y, 22, 18);
  setFont(ctx, 800, 12, MONO);
  ctx.fillStyle = '#1a120e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(index + 1), x + 11, y + 9);
  ctx.strokeStyle = active ? '#f0c14a' : '#f3ead7';
  ctx.lineWidth = active ? 3 : 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  if (!active && index > steps[step].panelIndex) {
    ctx.fillStyle = 'rgba(6, 4, 8, 0.45)';
    ctx.fillRect(x, y, w, h);
  }
}

function paintPage(ctx, scene, steps, step, chars, time) {
  const dpr = ctx.canvas.width / CONFIG.logicalWidth;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#100c12';
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  const vignette = ctx.createRadialGradient(640, 400, 200, 640, 400, 760);
  vignette.addColorStop(0, 'rgba(40, 24, 36, 0.35)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  setFont(ctx, 800, 13, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e4c27a';
  ctx.fillText(scene.kicker, 32, 28);
  setFont(ctx, 700, 22);
  ctx.fillStyle = '#f6f1e8';
  ctx.fillText(scene.title.toUpperCase(), 150, 28);
  const rects = boxes(scene.panels.length);
  const current = steps[step]?.panelIndex ?? 0;
  scene.panels.forEach((panel, index) => {
    paintPanel(ctx, panel, rects[index], index, steps, step, chars, time, index === current);
  });
  const hintY = CONFIG.logicalHeight - 28;
  const key = drawKeycap(ctx, 'SPACE', CONFIG.logicalWidth - 168, hintY - 2);
  setFont(ctx, 600, 14);
  ctx.fillStyle = '#f6f1e8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('▸', CONFIG.logicalWidth - 160 + key, hintY + 7);
  setFont(ctx, 600, 13);
  ctx.fillStyle = '#b7aa9c';
  ctx.fillText('ESC  SKIP', 32, hintY + 7);
}

function flatten(scene) {
  const steps = [];
  scene.panels.forEach((panel, panelIndex) => {
    panel.lines.forEach((entry, lineIndex) => steps.push({ panelIndex, lineIndex, line: entry }));
  });
  return steps;
}

export function createCutsceneScreen({ ctx, input, audio, onDone }) {
  const pointer = createPointerEdge();
  let scene = null;
  let params = null;
  let steps = [];
  let step = 0;
  let chars = 0;
  let time = 0;
  let reveal = false;

  return {
    enter(next) {
      params = next || { scene: 'prologue' };
      scene = resolveCutscene(params);
      steps = flatten(scene);
      reveal = !!next?.reveal;
      step = reveal ? Math.max(0, steps.length - 1) : 0;
      chars = reveal ? 9999 : 0;
      time = 0;
      pointer.arm();
    },
    update(dt) {
      time += dt;
      const current = steps[step];
      if (!reveal && current) chars = Math.min(current.line.text.length, chars + dt * 56);
      const skip = input.pressed('Escape');
      const advance = input.pressed('Space') || input.pressed('Enter') || pointer.click(input);
      input.endFrame();
      if (skip) onDone(params);
      else if (advance && !reveal && current) {
        if (chars < current.line.text.length) chars = current.line.text.length;
        else if (step < steps.length - 1) {
          step += 1;
          chars = 0;
          try { audio?.sfx?.ui?.(); } catch { /* no audio yet */ }
        } else onDone(params);
      }
    },
    render() {
      if (!scene) return;
      paintPage(ctx, scene, steps, step, chars, time);
    },
  };
}
