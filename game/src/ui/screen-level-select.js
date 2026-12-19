/** Hotel Velvet in cross-section. Floors, wings, hours and nights follow the live catalog. */

import { CONFIG } from '../config.js';
import { bindDifficulty, cycleDifficulty, difficultyOrder, difficultyProfile } from '../core/difficulty.js';
import { saveProgress } from '../core/save-progress.js';
import { FONT, MONO, hit, createPointerEdge, fillRound, strokeRound, setFont } from './ui-draw.js';
import { FLOORS } from './cutscene-script.js';
import { hotelRows, paintHotelSection, missionChipRects } from './hotel-cross-section.js';
import { warmMiniatures } from './floor-miniatures.js';
import { HOURS, NIGHTS, WINGS } from '../levels/shift-variants.js';
import { proofFor } from '../levels/ghost-proof.js';

/** Top-right of the hotel sky, clear of the moon and the neon title. */
const MODE_CHIP = { x: 948, y: 12, w: 312, h: 26 };

function cycleMode(save) {
  if (!save.settings) save.settings = {};
  save.settings.difficulty = cycleDifficulty(save.settings.difficulty, 1);
  bindDifficulty(save);
  saveProgress(save);
}

function drawModeChip(ctx, save) {
  const profile = difficultyProfile(save?.settings?.difficulty);
  const modes = difficultyOrder().length;
  const box = MODE_CHIP;
  fillRound(ctx, box.x, box.y, box.w, box.h, 8, 'rgba(12, 8, 14, 0.88)');
  strokeRound(ctx, box.x, box.y, box.w, box.h, 8, '#e4c27a', 1);
  setFont(ctx, 800, 12, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1a120c';
  fillRound(ctx, box.x + 8, box.y + 5, 18, 18, 4, '#e4c27a');
  ctx.fillStyle = '#1a120c';
  ctx.textAlign = 'center';
  ctx.fillText('N', box.x + 17, box.y + 14.5);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f6f1e8';
  setFont(ctx, 700, 13, FONT);
  ctx.fillText(`${modes} MODES  ·  ${profile.label}`, box.x + 34, box.y + 14.5);
}

const SHOWCASE_GRADES = {
  '1:evening': { grade: 'S', stars: 5, ghost: true, medals: { ghost: true, underPar: true, perfect: true } },
  '2:evening': { grade: 'A', stars: 4, ghost: false, medals: { underPar: true } },
  '3:evening': { grade: 'B', stars: 3, ghost: false, medals: {} },
  '4:evening': { grade: 'A', stars: 4, ghost: false, medals: { ghost: true, underPar: true } },
  '4:midnight': { grade: 'B', stars: 3, ghost: false, medals: {} },
};

function missionSpec(wingIndex, hourIndex, nightIndex) {
  return `${WINGS[wingIndex].id}:${HOURS[hourIndex].id}:${NIGHTS[nightIndex].id}`;
}

function missionKey(id, wingIndex, hourIndex, nightIndex) {
  return `${id}:${missionSpec(wingIndex, hourIndex, nightIndex)}`;
}

function gradeOf(save, id, wingIndex, hourIndex, nightIndex, showcase) {
  const wing = WINGS[wingIndex].id;
  const hour = HOURS[hourIndex].id;
  const night = NIGHTS[nightIndex].id;
  if (showcase) {
    if (wing === 'main' && hour === 'checkin' && night === 'opening') return SHOWCASE_GRADES[`${id}:evening`] || null;
    if (wing === 'main' && hour === 'midnight' && night === 'opening') return SHOWCASE_GRADES[`${id}:midnight`] || null;
    return null;
  }
  const saved = save.shifts?.[missionKey(id, wingIndex, hourIndex, nightIndex)];
  if (saved) return saved;
  if (wing === 'main' && hour === 'checkin' && night === 'opening') {
    return save.shifts?.[`${id}:evening`] || save.grades?.[id] || save.grades?.[String(id)] || null;
  }
  return null;
}

function cleared(save, id) {
  if (save.cleared?.[id] || save.cleared?.[String(id)]) return true;
  const grade = save.grades?.[id] || save.grades?.[String(id)];
  return !!(grade && grade.grade);
}

export function floorUnlocked(save, id, showcase) {
  if (showcase) return true;
  if (id <= 1) return true;
  return cleared(save, id - 1);
}

/** Once a floor is open, every wing, hour and night on it can be played. */
export function missionUnlocked(save, id, showcase) {
  return floorUnlocked(save, id, showcase);
}

/** Legacy name. Shift chains are gone: an open floor opens its whole roster. */
export function shiftUnlocked(save, id, _shiftId, showcase) {
  return floorUnlocked(save, id, showcase);
}

export function createLevelSelect({ ctx, input, save, showcase, onPick, onBack }) {
  const pointer = createPointerEdge();
  let index = showcase ? 3 : 0;
  let wingIndex = 0;
  let hourIndex = 0;
  let nightIndex = 0;
  let time = 0;

  function rows() {
    return hotelRows(index);
  }

  return {
    enter() {
      warmMiniatures();
      pointer.arm();
      const open = FLOORS.findIndex((floor) => floorUnlocked(save, floor.id, showcase));
      index = showcase ? 3 : Math.max(0, open);
      wingIndex = 0;
      hourIndex = 0;
      nightIndex = 0;
    },
    update(dt) {
      time += dt;
      const list = rows();
      const hovered = list.find((row) => hit(row.card, input.mouse.x, input.mouse.y));
      if (hovered) index = hovered.floorIndex;
      if (input.pressed('ArrowUp') || input.pressed('KeyW')) index = Math.min(FLOORS.length - 1, index + 1);
      if (input.pressed('ArrowDown') || input.pressed('KeyS')) index = Math.max(0, index - 1);
      if (input.pressed('ArrowRight') || input.pressed('KeyD')) hourIndex = Math.min(HOURS.length - 1, hourIndex + 1);
      if (input.pressed('ArrowLeft') || input.pressed('KeyA')) hourIndex = Math.max(0, hourIndex - 1);
      if (input.pressed('KeyE')) wingIndex = Math.min(WINGS.length - 1, wingIndex + 1);
      if (input.pressed('KeyQ')) wingIndex = Math.max(0, wingIndex - 1);
      if (input.pressed('KeyC')) nightIndex = Math.min(NIGHTS.length - 1, nightIndex + 1);
      if (input.pressed('KeyZ')) nightIndex = Math.max(0, nightIndex - 1);
      const row = list.find((item) => item.floorIndex === index) || rows().find((item) => item.floorIndex === index);
      const chips = missionChipRects(row);
      const chipHover = chips.findIndex((chip) => hit(chip, input.mouse.x, input.mouse.y));
      if (chipHover >= 0) {
        const chip = chips[chipHover];
        if (chip.kind === 'wing') wingIndex = chip.index;
        if (chip.kind === 'hour') {
          hourIndex = chip.index;
          if (Number.isInteger(chip.nightIndex)) nightIndex = chip.nightIndex;
        }
        if (chip.kind === 'night') nightIndex = chip.index;
      }
      const click = pointer.click(input);
      const modeHit = !!(click && hit(MODE_CHIP, input.mouse.x, input.mouse.y));
      if (input.pressed('KeyN') || input.pressed('BracketRight') || modeHit) cycleMode(save);
      const floorId = row.floor.id;
      const spec = missionSpec(wingIndex, hourIndex, nightIndex);
      const choose = input.pressed('Enter') || input.pressed('Space')
        || (click && !modeHit && hovered && hovered.floorIndex === index && chipHover < 0);
      if (input.pressed('Escape')) onBack();
      else if (choose && missionUnlocked(save, floorId, showcase)) onPick(floorId, spec);
      input.endFrame();
    },
    render() {
      const dpr = ctx.canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const spec = missionSpec(wingIndex, hourIndex, nightIndex);
      paintHotelSection(ctx, rows(), index, time, (id) => {
        const open = floorUnlocked(save, id, showcase);
        const grade = gradeOf(save, id, wingIndex, hourIndex, nightIndex, showcase);
        const chips = [
          ...WINGS.map((wing, i) => ({
            kind: 'wing',
            id: wing.id,
            open,
            selected: i === wingIndex,
            proven: !!proofFor(id, `${wing.id}:${HOURS[hourIndex].id}:${NIGHTS[nightIndex].id}`),
          })),
          ...NIGHTS.map((night, i) => ({
            kind: 'night',
            id: night.id,
            open,
            selected: i === nightIndex,
            proven: !!proofFor(id, `${WINGS[wingIndex].id}:${HOURS[hourIndex].id}:${night.id}`),
          })),
          ...HOURS.map((hour, i) => ({
            kind: 'hour',
            id: hour.id,
            open,
            selected: i === hourIndex,
            proven: !!proofFor(id, `${WINGS[wingIndex].id}:${hour.id}:${NIGHTS[nightIndex].id}`),
          })),
        ];
        return {
          open,
          grade,
          shiftId: spec,
          missionSpec: spec,
          chips,
        };
      });
      drawModeChip(ctx, save);
    },
  };
}
