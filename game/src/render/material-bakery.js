import { CONFIG } from '../config.js';
import { paintFloorMaterials } from './material-floors.js';
import { paintArchitecture } from './material-walls.js';
import { paintLevelProps } from './prop-painter.js';

/** Offscreen static layer, baked once per level. Rebake when a door opens (later). */
export function createMaterialBakery() {
  const cache = new Map();

  return {
    canvasFor(world) {
      // Gameplay camera is 2×. Bake at 2 so that zoom samples 1:1 instead of stretching a 1× layer.
      const scale = 2;
      const key = `${world.id}@${scale}@${world.bakeRevision || 0}`;
      const hit = cache.get(key);
      if (hit) return hit;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(CONFIG.logicalWidth * scale);
      canvas.height = Math.round(CONFIG.rows * CONFIG.tileSize * scale);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      paintFloorMaterials(ctx, world);
      paintArchitecture(ctx, world);
      paintLevelProps(ctx, world);
      cache.set(key, canvas);
      return canvas;
    },
  };
}
