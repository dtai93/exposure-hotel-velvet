/** Full-bleed hotel view on the left of the 1280×720 frame. */

import { CONFIG } from '../config.js';

/** Viewport the hotel must cover. Bars and the sidebar sit outside it. */
export const PLAY_VIEW = { x: 0, y: 46, w: 944, h: 618 };

/**
 * Cover-fit the camera's pre-fit frame (native map pixels) onto PLAY_VIEW.
 * scale >= max(view.w / mapW, view.h / mapH), so the rect has no empty bars.
 * ox/oy may sit outside the viewport; callers clip to `view`.
 */
export function playfield() {
  const mapW = CONFIG.cols * CONFIG.tileSize;
  const mapH = CONFIG.rows * CONFIG.tileSize;
  const view = PLAY_VIEW;
  const scale = Math.max(view.w / mapW, view.h / mapH);
  const dw = mapW * scale;
  const dh = mapH * scale;
  const ox = view.x + (view.w - dw) / 2;
  const oy = view.y + (view.h - dh) / 2;
  return {
    mapW,
    mapH,
    scale,
    dw,
    dh,
    ox,
    oy,
    top: view.y,
    bottom: view.y + view.h,
    view,
  };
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
