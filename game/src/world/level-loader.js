import { CONFIG } from '../config.js';
import { describeCell } from './tile-grid.js';
import { applyMission } from '../levels/wing-layouts.js';

function floodProps(rows) {
  const height = rows.length;
  const width = rows[0].length;
  const seen = Array.from({ length: height }, () => Array(width).fill(false));
  const rects = [];
  const isProp = (ch) => ch >= 'A' && ch <= 'T' && ch !== 'D' && ch !== 'F' && ch !== 'M' && ch !== 'S' && ch !== 'X' && 'ABCEGHT'.includes(ch);

  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const char = rows[row][col];
      if (seen[row][col] || !isProp(char)) continue;
      const stack = [[col, row]];
      seen[row][col] = true;
      let minCol = col;
      let maxCol = col;
      let minRow = row;
      let maxRow = row;
      let count = 0;
      while (stack.length) {
        const [cx, cy] = stack.pop();
        count += 1;
        minCol = Math.min(minCol, cx);
        maxCol = Math.max(maxCol, cx);
        minRow = Math.min(minRow, cy);
        maxRow = Math.max(maxRow, cy);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height || seen[ny][nx] || rows[ny][nx] !== char) continue;
          seen[ny][nx] = true;
          stack.push([nx, ny]);
        }
      }
      rects.push({
        char,
        col: minCol,
        row: minRow,
        w: maxCol - minCol + 1,
        h: maxRow - minRow + 1,
        tiles: count,
      });
    }
  }
  return rects;
}

function findKind(tiles, kind) {
  const found = [];
  for (const row of tiles) {
    for (const cell of row) if (cell.kind === kind) found.push(cell);
  }
  return found;
}

/** Turn a level module into tiles, merged prop rectangles and the actors it already lists. */
export function loadLevel(def) {
  if (def.rows.length !== CONFIG.rows) throw new Error(`${def.name} should have ${CONFIG.rows} rows`);
  const tiles = def.rows.map((line, row) => {
    if (line.length !== CONFIG.cols) throw new Error(`${def.name} row ${row} is ${line.length} wide`);
    return [...line].map((char, col) => ({ ...describeCell(char, def), col, row }));
  });
  tiles.levelId = def.id;
  const props = floodProps(def.rows).map((rect) => {
    const legend = def.props[rect.char] ?? { name: rect.char, short: rect.char, height: 'tall' };
    const note = (def.propNotes ?? []).find((item) => item.char === rect.char && item.col === rect.col && item.row === rect.row);
    return { ...rect, ...legend, note: note ?? null, label: note?.label ?? legend.short, fill: note?.fill ?? null };
  });
  const starts = findKind(tiles, 'start');
  const exits = findKind(tiles, 'exit');
  return {
    ...def,
    tiles,
    props,
    start: starts[0] ?? null,
    exit: exits[0] ?? null,
  };
}

/** Load one wing / hour / night without mutating the handcrafted floor. */
export function loadMission(base, spec) {
  return loadLevel(applyMission(base, spec));
}
