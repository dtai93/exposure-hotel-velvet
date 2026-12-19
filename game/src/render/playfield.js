/** Fit the 40×22 floor between the HUD bands on a 1280×720 frame. */

import { CONFIG } from '../config.js';

/** Native map pixels stay 32px tiles. This only changes how they land on screen. */
export function playfield() {
  const mapW = CONFIG.cols * CONFIG.tileSize;
  const mapH = CONFIG.rows * CONFIG.tileSize;
  const top = CONFIG.hudTop;
  const bottom = CONFIG.logicalHeight - CONFIG.hudBottom;
  const availH = Math.max(1, bottom - top);
  const availW = CONFIG.logicalWidth;
  const scale = Math.min(availW / mapW, availH / mapH);
  const dw = mapW * scale;
  const dh = mapH * scale;
  const ox = (availW - dw) / 2;
  const oy = top + (availH - dh) / 2;
  return { mapW, mapH, scale, dw, dh, ox, oy, top, bottom };
}

/** Pre-fit screen point (camera space, y includes the HUD offset) to the fitted frame. */
export function fitScreen(x, y) {
  const field = playfield();
  return {
    x: field.ox + x * field.scale,
    y: field.oy + (y - CONFIG.hudTop) * field.scale,
  };
}

/** Fitted screen point back to pre-fit camera space. */
export function unfitScreen(x, y) {
  const field = playfield();
  return {
    x: (x - field.ox) / field.scale,
    y: (y - field.oy) / field.scale + CONFIG.hudTop,
  };
}
