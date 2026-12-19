/** One cached overhead of each floor: real baked materials, props and lights. */

import { CONFIG } from '../config.js';
import { getLevel, LEVELS } from '../levels/level-index.js';
import { loadLevel } from '../world/level-loader.js';
import { paintFloorMaterials } from '../render/material-floors.js';
import { paintArchitecture } from '../render/material-walls.js';
import { paintLevelProps } from '../render/prop-painter.js';
import { createLightingCompositor } from '../render/lighting-compositor.js';

const SLICE = 9;
const cache = new Map();
let built = false;

function scoreBand(world, row) {
  let score = 0;
  const kinds = new Set();
  for (let r = row; r < row + SLICE; r += 1) {
    for (const cell of world.tiles[r]) {
      if (cell.kind === 'wall') score += 0.15;
      else if (cell.kind === 'water') score += 3;
      else score += 1;
      kinds.add(`${cell.kind}:${cell.floor || ''}`);
    }
  }
  for (const prop of world.props || []) {
    if (prop.row < row + SLICE && prop.row + prop.h > row) score += 10;
  }
  for (const light of world.lights || []) {
    if (light.row >= row && light.row < row + SLICE) score += 4;
  }
  return score + kinds.size * 8;
}

function bestRow(world) {
  const last = world.tiles.length - SLICE;
  let row = 0;
  let best = -1;
  for (let r = 0; r <= last; r += 1) {
    const score = scoreBand(world, r);
    if (score > best) {
      best = score;
      row = r;
    }
  }
  return row;
}

function frostCopy(source) {
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext('2d');
  ctx.filter = 'blur(1.4px) brightness(1.05) saturate(1.24)';
  ctx.drawImage(source, 0, 0);
  ctx.filter = 'none';
  ctx.fillStyle = 'rgba(255, 214, 160, 0.1)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  for (let x = -canvas.height; x < canvas.width; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, canvas.height);
    ctx.lineTo(x + canvas.height, 0);
    ctx.stroke();
  }
  return canvas;
}

function fullCopy(stage) {
  const sw = CONFIG.logicalWidth;
  const sh = CONFIG.rows * CONFIG.tileSize;
  const sy = CONFIG.hudTop;
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = Math.max(48, Math.round(960 * (sh / sw)));
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(stage, 0, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function bakeOne(world, stage, ctx, lighting) {
  const top = CONFIG.hudTop;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, stage.width, stage.height);
  ctx.setTransform(1, 0, 0, 1, 0, top);
  paintFloorMaterials(ctx, world);
  paintArchitecture(ctx, world);
  paintLevelProps(ctx, world);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  lighting.invalidate();
  lighting.composite(ctx, world, 1.2);
  const row = bestRow(world);
  const sy = top + row * CONFIG.tileSize;
  const sh = SLICE * CONFIG.tileSize;
  const sw = CONFIG.logicalWidth;
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = Math.max(48, Math.round(960 * (sh / sw)));
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(stage, 0, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return { color: canvas, frost: frostCopy(canvas), full: fullCopy(stage) };
}

/** Bake every floor once. Later frames only blit. */
export function warmMiniatures() {
  if (built) return;
  const lighting = createLightingCompositor();
  const stage = document.createElement('canvas');
  stage.width = CONFIG.logicalWidth;
  stage.height = CONFIG.hudTop + CONFIG.rows * CONFIG.tileSize;
  const ctx = stage.getContext('2d');
  for (const level of LEVELS) {
    cache.set(level.id, bakeOne(loadLevel(getLevel(level.id)), stage, ctx, lighting));
  }
  built = true;
}

export function miniatureFor(id) {
  warmMiniatures();
  return cache.get(id);
}

/** Whole floor, not the level-select slice. Bakes that one level if needed. */
export function fullPlate(id) {
  if (!cache.has(id)) {
    const lighting = createLightingCompositor();
    const stage = document.createElement('canvas');
    stage.width = CONFIG.logicalWidth;
    stage.height = CONFIG.hudTop + CONFIG.rows * CONFIG.tileSize;
    const ctx = stage.getContext('2d');
    cache.set(id, bakeOne(loadLevel(getLevel(id)), stage, ctx, lighting));
  }
  return cache.get(id)?.full || null;
}
