/** Hotel Velvet in cross-section. Six floors, three shifts each, grades, medals, ghosts and locks. */

import { CONFIG } from '../config.js';
import { hit, createPointerEdge } from './ui-draw.js';
import { hotelRows, paintHotelSection, shiftChipRects } from './hotel-cross-section.js';
import { warmMiniatures } from './floor-miniatures.js';
import { SHIFTS } from '../levels/shift-variants.js';
import { proofFor } from '../levels/ghost-proof.js';

const SHOWCASE_GRADES = {
  '1:evening': { grade: 'S', stars: 5, ghost: true, medals: { ghost: true, underPar: true, perfect: true } },
  '2:evening': { grade: 'A', stars: 4, ghost: false, medals: { underPar: true } },
  '3:evening': { grade: 'B', stars: 3, ghost: false, medals: {} },
  '4:evening': { grade: 'A', stars: 4, ghost: false, medals: { ghost: true, underPar: true } },
  '4:midnight': { grade: 'B', stars: 3, ghost: false, medals: {} },
};

function gradeOf(save, id, shiftId, showcase) {
  if (showcase) return SHOWCASE_GRADES[`${id}:${shiftId}`] || null;
  const perShift = save.shifts?.[`${id}:${shiftId}`];
  if (perShift) return perShift;
  if (shiftId === 'evening') return save.grades?.[id] || save.grades?.[String(id)] || null;
  return null;
}

function clearedShift(save, id, shiftId, showcase) {
  if (showcase) return shiftId !== 'lastcall' && id <= 4;
  if (gradeOf(save, id, shiftId, false)?.grade) return true;
  return shiftId === 'evening'
    && !!(save.cleared?.[id] || save.cleared?.[String(id)]);
}

export function shiftUnlocked(save, id, shiftId, showcase) {
  if (shiftId === 'evening') return floorUnlocked(save, id, showcase);
  if (!floorUnlocked(save, id, showcase)) return false;
  const prev = shiftId === 'midnight' ? 'evening' : 'midnight';
  return clearedShift(save, id, prev, showcase);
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
  let shiftIndex = 0;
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
      shiftIndex = 0;
    },
    update(dt) {
      time += dt;
      const list = rows();
      const hover = list.findIndex((row) => hit(row.card, input.mouse.x, input.mouse.y));
      if (hover >= 0) index = hover;
      if (input.pressed('ArrowUp') || input.pressed('KeyW')) index = Math.min(list.length - 1, index + 1);
      if (input.pressed('ArrowDown') || input.pressed('KeyS')) index = Math.max(0, index - 1);
      if (input.pressed('ArrowRight') || input.pressed('KeyD')) {
        shiftIndex = Math.min(SHIFTS.length - 1, shiftIndex + 1);
      }
      if (input.pressed('ArrowLeft') || input.pressed('KeyA')) {
        shiftIndex = Math.max(0, shiftIndex - 1);
      }
      const chips = shiftChipRects(list[index]);
      const chipHover = chips.findIndex((chip) => hit(chip, input.mouse.x, input.mouse.y));
      if (chipHover >= 0) shiftIndex = chipHover;
      const click = pointer.click(input);
      const floorId = list[index].floor.id;
      const shiftId = SHIFTS[shiftIndex].id;
      const choose = input.pressed('Enter') || input.pressed('Space')
        || (click && hover === index && chipHover < 0);
      if (input.pressed('Escape')) onBack();
      else if (choose && shiftUnlocked(save, floorId, shiftId, showcase)) onPick(floorId, shiftId);
      input.endFrame();
    },
    render() {
      const dpr = ctx.canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const shiftId = SHIFTS[shiftIndex].id;
      paintHotelSection(ctx, rows(), index, time, (id) => ({
        open: floorUnlocked(save, id, showcase),
        grade: gradeOf(save, id, shiftId, showcase),
        shiftId,
        shifts: SHIFTS.map((shift, i) => ({
          shift,
          open: shiftUnlocked(save, id, shift.id, showcase),
          grade: gradeOf(save, id, shift.id, showcase),
          selected: i === shiftIndex,
          proven: !!proofFor(id, shift.id),
        })),
      }));
    },
  };
}
