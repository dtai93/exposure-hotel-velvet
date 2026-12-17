import { CONFIG } from '../config.js';

const PROP_CHARS = new Set(['A', 'B', 'C', 'E', 'G', 'H', 'T']);
const FLOOR_CHARS = new Set(['.', ',', '_', ':', 't', 'c', '=', 'd']);
const WALK_CHARS = new Set(['.', ',', '_', ':', 't', 'c', '=', 'd', 'D', 'S', 'X', 'R', 'Y', 'F', '$']);

/** What one map character is. Low cover does not block sight; tall props do. */
export function describeCell(char, level) {
  const cell = {
    char,
    kind: 'floor',
    floor: level.defaultFloor,
    height: null,
    blocksMove: false,
    blocksSight: false,
  };

  if (char === '#') return { ...cell, kind: 'wall', floor: null, blocksMove: true, blocksSight: true };
  if (char === 'g') return { ...cell, kind: 'glass', floor: null, blocksMove: true, blocksSight: false };
  if (char === 'o') return { ...cell, kind: 'column', floor: null, blocksMove: true, blocksSight: true };
  if (char === 'D') return { ...cell, kind: 'door', floor: level.defaultFloor };
  if (char === 'k') return { ...cell, kind: 'keydoor', floor: level.defaultFloor, blocksMove: true, blocksSight: true };
  if (char === '~') return { ...cell, kind: 'water', floor: '~', blocksMove: true, blocksSight: false };
  if (char === 'd') return { ...cell, kind: 'shadow', floor: level.defaultFloor };
  if (char === 'M') return { ...cell, kind: 'masker', floor: level.defaultFloor, blocksMove: true, blocksSight: false };
  if ('wlup'.includes(char)) {
    return { ...cell, kind: 'hiding', floor: level.defaultFloor, blocksMove: true, blocksSight: true };
  }
  if (char === 'S') return { ...cell, kind: 'start', floor: level.defaultFloor };
  if (char === 'X') return { ...cell, kind: 'exit', floor: level.defaultFloor };
  if ('RYF$'.includes(char)) return { ...cell, kind: 'pickup', floor: level.defaultFloor };
  if (PROP_CHARS.has(char)) {
    const prop = level.props[char] ?? { name: char, short: char, height: 'tall' };
    const tall = prop.height === 'tall';
    return {
      ...cell,
      kind: 'prop',
      floor: null,
      height: prop.height,
      short: prop.short || '',
      blocksMove: true,
      blocksSight: tall,
    };
  }
  if (FLOOR_CHARS.has(char)) {
    return { ...cell, kind: 'floor', floor: char === '.' ? level.defaultFloor : char };
  }
  return { ...cell, kind: 'unknown', floor: level.defaultFloor };
}

export function isWalkableChar(char) {
  return WALK_CHARS.has(char);
}

export function inBounds(col, row) {
  return col >= 0 && row >= 0 && col < CONFIG.cols && row < CONFIG.rows;
}

export function cellAt(tiles, col, row) {
  if (!inBounds(col, row)) return null;
  return tiles[row][col];
}

/** Supercover walk. Glass and low cover do not stop the ray. */
export function sightIsClear(tiles, col0, row0, col1, row1) {
  let col = col0;
  let row = row0;
  const dCol = col1 - col0;
  const dRow = row1 - row0;
  const steps = Math.max(Math.abs(dCol), Math.abs(dRow));
  if (steps === 0) return true;
  for (let i = 1; i <= steps; i += 1) {
    const nextCol = Math.round(col0 + (dCol * i) / steps);
    const nextRow = Math.round(row0 + (dRow * i) / steps);
    if (nextCol === col && nextRow === row) continue;
    col = nextCol;
    row = nextRow;
    if (col === col1 && row === row1) return true;
    const cell = cellAt(tiles, col, row);
    if (cell?.blocksSight) return false;
  }
  return true;
}

export function footstepRadius(floorChar, defaultFloor) {
  const key = floorChar === 'd' || floorChar === '.' ? defaultFloor : floorChar;
  return CONFIG.noise.byChar[key] ?? CONFIG.noise.byChar.c;
}
