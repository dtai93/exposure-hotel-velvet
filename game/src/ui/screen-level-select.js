/** Hotel Velvet in cross-section. Six floors, grades, ghosts and locks. */

import { CONFIG } from '../config.js';
import { hit, createPointerEdge } from './ui-draw.js';
import { hotelRows, paintHotelSection } from './hotel-cross-section.js';
import { warmMiniatures } from './floor-miniatures.js';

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

export function createLevelSelect({ ctx, input, save, showcase, onPick, onBack }) {
  const pointer = createPointerEdge();
  let index = showcase ? 3 : 0;
  let time = 0;

  function rows() {
    return hotelRows();
  }

  return {
    enter() {
      warmMiniatures();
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
      paintHotelSection(ctx, rows(), index, time, (id) => ({
        open: floorUnlocked(save, id, showcase),
        grade: gradeOf(save, id, showcase),
      }));
    },
  };
}
