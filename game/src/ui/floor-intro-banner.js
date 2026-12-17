/** Glass floor headline. One hook, then the floor name, then it fades. */

import { COLORS, LAYOUT, UI_FONT, drawTextOutlined, measureLabel } from './ui-theme.js';

/** Open the glass floor headline. Shot scenes can pin it with holdFloorIntro. */
export function showFloorIntroBanner(levelId, at = 0, seconds = 5, world = null) {
  return openFloorIntro(levelId, at, seconds, world);
}

const HOOKS = {
  1: { title: 'Shadows hide you.', sub: 'Light gives you away — stay in the dark.' },
  2: { title: 'Learn the patrols.', sub: 'Every floor has an unseen route to the EXIT.' },
  3: { title: 'Steal a uniform.', sub: 'Staff never look twice — guards might.' },
  4: { title: 'Your camera has a cone too.', sub: 'Shoot the scandal — never be seen.' },
  5: { title: 'Bug a door.', sub: 'Hear the plan before they move.' },
  6: { title: 'One last exposure.', sub: 'Get the proof. Get out unseen.' },
};

const FADE = 0.4;
let state = { levelId: 0, at: 0, seconds: 5, hook: null, floorLine: '', hold: false };

function hookFor(levelId, world) {
  const custom = world?.introHook;
  if (custom?.title && custom?.sub) return { title: custom.title, sub: custom.sub };
  return HOOKS[levelId] || HOOKS[1];
}

function floorLine(levelId, world) {
  const name = String(world?.name || HOOKS[levelId]?.title || 'Hotel Velvet').toUpperCase();
  return `FLOOR ${levelId} · ${name}`;
}

function openFloorIntro(levelId, at = 0, seconds = 5, world = null) {
  state = {
    levelId,
    at,
    seconds,
    hook: hookFor(levelId, world),
    floorLine: floorLine(levelId, world),
    hold: state.hold,
  };
}

/** Keep the banner fully lit for a screenshot scene. */
export function holdFloorIntro(on) {
  state.hold = !!on;
}

export function floorIntroAlpha(t) {
  if (!state.hook) return 0;
  if (state.hold) return 1;
  const age = (t || 0) - state.at;
  if (age < 0) return 0;
  if (age <= state.seconds) return 1;
  const fade = age - state.seconds;
  if (fade >= FADE) return 0;
  return 1 - fade / FADE;
}

/** Reserved rect while the banner is on screen, so labels stay out from under it. */
export function floorIntroBlock(t) {
  if (floorIntroAlpha(t) < 0.05) return null;
  return { ...LAYOUT.banner };
}

/** Three-line glass card centred on the safe rect, not the screen. */
export function drawFloorIntroBanner(ctx, t, minX = 0) {
  const alpha = floorIntroAlpha(t);
  if (alpha < 0.02 || !state.hook) return;
  const titleFont = UI_FONT(30, 700);
  const subFont = UI_FONT(18, 700);
  const metaFont = UI_FONT(14, 700);
  const titleW = measureLabel(titleFont, state.hook.title, ctx);
  const subW = measureLabel(subFont, state.hook.sub, ctx);
  const metaW = measureLabel(metaFont, state.floorLine, ctx);
  const width = Math.min(760, Math.ceil(Math.max(titleW, subW, metaW) + 28));
  const height = 82;
  let x = Math.round(LAYOUT.bannerCenterX - width / 2);
  if (minX && x < minX) x = Math.round(minX);
  const y = LAYOUT.banner.y;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = COLORS.border;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, state.hook.title, x + width / 2, y + 20, titleFont, COLORS.text);
  drawTextOutlined(ctx, state.hook.sub, x + width / 2, y + 46, subFont, COLORS.camera);
  drawTextOutlined(ctx, state.floorLine, x + width / 2, y + 66, metaFont, COLORS.gold);
  ctx.restore();
}
