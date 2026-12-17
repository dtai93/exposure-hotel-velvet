/** Hotel Velvet in cross-section. Six floors, grades, ghosts and locks. */

import { CONFIG } from '../config.js';
import { FLOORS } from './cutscene-script.js';
import { FONT, MONO, fillRound, strokeRound, setFont, hit, drawStars, drawLock, drawGhostBadge, drawKeycap, createPointerEdge } from './ui-draw.js';

const BUILDING = { x: 58, y: 118, w: 1164, h: 632 };
const FACADE = 168;

function gradeOf(save, id, showcase) {
  if (showcase) {
    return { 1: { grade: 'S', stars: 5, ghost: true }, 2: { grade: 'A', stars: 4, ghost: false }, 3: { grade: 'B', stars: 3, ghost: false } }[id] || null;
  }
  return save.grades?.[id] || save.grades?.[String(id)] || null;
}

function cleared(save, id) {
  if (save.cleared?.[id] || save.cleared?.[String(id)]) return true;
  const grade = save.grades?.[id] || save.grades?.[String(id)];
  return !!(grade && grade.grade);
}

export function floorUnlocked(save, id, showcase) {
  if (showcase) return id <= 4;
  if (id <= 1) return true;
  return cleared(save, id - 1);
}

function floorRects() {
  const top = BUILDING.y + 18;
  const bottom = BUILDING.y + BUILDING.h - 18;
  const gap = 8;
  const height = (bottom - top - gap * 5) / 6;
  return FLOORS.map((floor, index) => {
    const fromBottom = index;
    const y = bottom - (fromBottom + 1) * height - fromBottom * gap;
    return {
      floor,
      y,
      h: height,
      card: { x: BUILDING.x + FACADE + 16, y: y + 4, w: BUILDING.w - FACADE - 36, h: height - 8 },
    };
  });
}

function skyline(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.logicalHeight);
  sky.addColorStop(0, '#07041a');
  sky.addColorStop(0.45, '#1a1030');
  sky.addColorStop(1, '#120c14');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 97) % 1280;
    const y = (i * 53) % 110;
    ctx.globalAlpha = 0.35 + (i % 3) * 0.2;
    ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.arc(1180, 54, 16, 0, Math.PI * 2);
  ctx.fill();
}

function neon(ctx, time) {
  const flicker = 0.82 + Math.sin(time * 4) * 0.12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 46px "Segoe UI", Arial, sans-serif';
  ctx.shadowColor = '#ff3fb4';
  ctx.shadowBlur = 22;
  ctx.fillStyle = `rgba(255, 214, 236, ${flicker})`;
  ctx.fillText('HOTEL VELVET', 640, 58);
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#fff';
  ctx.fillText('HOTEL VELVET', 640, 58);
  ctx.restore();
  setFont(ctx, 700, 13, MONO);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0c14a';
  ctx.fillText('CHOOSE YOUR FLOOR', 640, 96);
}

const FLOOR_TINT = { 1: '#9eb4c8', 2: '#f0d7a8', 3: '#d5e4ea', 4: '#ff4f9a', 5: '#c44868', 6: '#3ad0ea' };

function facade(ctx, row) {
  const x = BUILDING.x + 14;
  const y = row.y;
  const stone = ctx.createLinearGradient(x, y, x + FACADE, y);
  stone.addColorStop(0, '#2a242c');
  stone.addColorStop(1, '#141218');
  ctx.fillStyle = stone;
  ctx.fillRect(x, y, FACADE - 20, row.h);
  ctx.fillStyle = '#e4c27a';
  ctx.fillRect(x + FACADE - 24, y, 2, row.h);
  const cols = 3;
  const rows = 2;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const wx = x + 14 + c * 42;
      const wy = y + 12 + r * (row.h * 0.38);
      ctx.fillStyle = '#0c0a10';
      ctx.fillRect(wx, wy, 28, 18);
      ctx.fillStyle = row.floor.id === 4 ? '#ff4f9a' : row.floor.id === 1 ? '#d7ecff' : '#ffd09a';
      ctx.globalAlpha = 0.35 + ((c + r + row.floor.id) % 3) * 0.2;
      ctx.fillRect(wx + 2, wy + 2, 24, 14);
      ctx.globalAlpha = 1;
    }
  }
  setFont(ctx, 800, 18, MONO);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f0c14a';
  ctx.fillText(row.floor.code, x + (FACADE - 20) / 2, y + row.h - 16);
}

function diorama(ctx, id, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (id === 1) {
    ctx.fillStyle = '#2a3038';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#e2c14a';
    ctx.strokeRect(x + 8, y + h * 0.6, w - 16, 4);
    ctx.fillStyle = '#f7f7f4';
    ctx.fillRect(x + 18, y + 16, w - 36, h * 0.42);
  } else if (id === 2) {
    ctx.fillStyle = '#e7dcc8';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e8c56a';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 16, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e6a45';
    ctx.fillRect(x + 10, y + h - 28, w - 20, 16);
  } else if (id === 3) {
    ctx.fillStyle = '#d5dee4';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e8e4de';
    ctx.fillRect(x + 12, y + 14, 28, 28);
    ctx.fillStyle = '#163a44';
    ctx.beginPath();
    ctx.arc(x + 26, y + 28, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 4) {
    ctx.fillStyle = '#1a0840';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1ad4e8';
    ctx.fillRect(x + 10, y + 18, w - 20, h - 30);
    ctx.fillStyle = '#ff4f9a';
    ctx.fillRect(x + 8, y + 6, w - 16, 6);
  } else if (id === 5) {
    ctx.fillStyle = '#4a1830';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3a241c';
    ctx.fillRect(x + 12, y + 10, 18, h - 20);
    ctx.fillRect(x + w - 30, y + 10, 18, h - 20);
    ctx.fillStyle = '#e8c48a';
    ctx.fillRect(x + 18, y + h / 2, 6, 6);
  } else {
    ctx.fillStyle = '#102028';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1ac8e0';
    ctx.fillRect(x + w * 0.35, y + 8, w * 0.55, h - 16);
    ctx.fillStyle = '#7dffa1';
    ctx.fillRect(x + 10, y + h - 18, 12, 6);
  }
  ctx.restore();
}

function paintCard(ctx, row, on, open, grade) {
  const { x, y, w, h } = row.card;
  fillRound(ctx, x, y, w, h, 8, on ? 'rgba(255, 246, 230, 0.14)' : 'rgba(10, 8, 12, 0.78)');
  ctx.fillStyle = FLOOR_TINT[row.floor.id];
  ctx.fillRect(x + 2, y + 10, 6, h - 20);
  strokeRound(ctx, x, y, w, h, 8, on ? '#f0c14a' : 'rgba(255,255,255,0.14)', on ? 2.5 : 1);
  const [title, sub] = row.floor.name.split('—').map((part) => part.trim());
  const artX = x + w - 132;
  diorama(ctx, row.floor.id, artX, y + 8, 112, h - 16);
  if (!open) {
    ctx.fillStyle = 'rgba(8, 6, 10, 0.55)';
    ctx.fillRect(x, y, w, h);
  }
  setFont(ctx, 700, 20, FONT);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = open ? '#f7f3ea' : '#c8beb2';
  ctx.fillText(title, x + 16, y + h * 0.38);
  setFont(ctx, 500, 13, FONT);
  ctx.fillStyle = open ? '#d9cbb8' : '#9a9088';
  ctx.fillText(sub || row.floor.blurb, x + 16, y + h * 0.62);
  if (!open) {
    drawLock(ctx, artX - 36, y + h / 2, 28, '#f4efe6');
    return;
  }
  if (grade?.grade) {
    const color = grade.grade === 'S' ? '#f0c14a' : grade.grade === 'A' ? '#f7f3ea' : '#c5d4e8';
    setFont(ctx, 800, 32, FONT);
    ctx.fillStyle = color;
    ctx.textAlign = 'right';
    ctx.fillText(grade.grade, artX - 16, y + h * 0.4);
    drawStars(ctx, artX - 108, y + h * 0.72, grade.stars || 0, 7);
    if (grade.ghost) drawGhostBadge(ctx, x + w - 250, y + 10);
  } else {
    setFont(ctx, 700, 13, MONO);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f0c14a';
    ctx.fillText(on ? 'ENTER' : 'OPEN', artX - 16, y + h / 2);
  }
}

function paintBuilding(ctx, rows, index, save, showcase, time) {
  skyline(ctx);
  neon(ctx, time);
  ctx.fillStyle = '#241c22';
  ctx.fillRect(BUILDING.x, BUILDING.y, BUILDING.w, BUILDING.h);
  ctx.strokeStyle = '#e4c27a';
  ctx.lineWidth = 2;
  ctx.strokeRect(BUILDING.x, BUILDING.y, BUILDING.w, BUILDING.h);
  ctx.fillStyle = '#3a3038';
  ctx.beginPath();
  ctx.moveTo(BUILDING.x - 18, BUILDING.y);
  ctx.lineTo(BUILDING.x + BUILDING.w + 18, BUILDING.y);
  ctx.lineTo(BUILDING.x + BUILDING.w, BUILDING.y + 16);
  ctx.lineTo(BUILDING.x, BUILDING.y + 16);
  ctx.fill();
  rows.forEach((row, i) => {
    facade(ctx, row);
    const open = floorUnlocked(save, row.floor.id, showcase);
    paintCard(ctx, row, i === index, open, gradeOf(save, row.floor.id, showcase));
  });
  ctx.fillStyle = '#0c0a0e';
  ctx.fillRect(BUILDING.x + 30, BUILDING.y + BUILDING.h, BUILDING.w - 60, 10);
  const wet = ctx.createLinearGradient(0, BUILDING.y + BUILDING.h, 0, 800);
  wet.addColorStop(0, 'rgba(255, 63, 180, 0.18)');
  wet.addColorStop(1, 'rgba(255, 63, 180, 0)');
  ctx.fillStyle = wet;
  ctx.fillRect(BUILDING.x + 80, BUILDING.y + BUILDING.h + 8, BUILDING.w - 160, 28);
  const back = drawKeycap(ctx, 'ESC', 28, 24);
  setFont(ctx, 600, 13, FONT);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6f1e8';
  ctx.fillText('TITLE', 36 + back, 33);
  setFont(ctx, 600, 14, FONT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d9d0c4';
  ctx.fillText('↑↓  choose     Enter  play', 640, 784);
}

export function createLevelSelect({ ctx, input, save, showcase, onPick, onBack }) {
  const pointer = createPointerEdge();
  let index = showcase ? 3 : 0;
  let time = 0;

  function rows() {
    return floorRects();
  }

  return {
    enter() {
      pointer.arm();
      const list = rows();
      const open = list.findIndex((row) => floorUnlocked(save, row.floor.id, showcase));
      index = showcase ? 3 : Math.max(0, open);
    },
    update(dt) {
      time += dt;
      const list = rows();
      const hover = list.findIndex((row) => hit(row.card, input.mouse.x, input.mouse.y));
      if (hover >= 0) index = hover;
      if (input.pressed('ArrowUp') || input.pressed('KeyW')) index = Math.min(list.length - 1, index + 1);
      if (input.pressed('ArrowDown') || input.pressed('KeyS')) index = Math.max(0, index - 1);
      const click = pointer.click(input);
      const choose = input.pressed('Enter') || input.pressed('Space') || (click && hover === index);
      if (input.pressed('Escape')) onBack();
      else if (choose && floorUnlocked(save, list[index].floor.id, showcase)) onPick(list[index].floor.id);
      input.endFrame();
    },
    render() {
      const dpr = ctx.canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintBuilding(ctx, rows(), index, save, showcase, time);
    },
  };
}
