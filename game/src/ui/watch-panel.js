/** THE WATCH: right-side guard forecast panel. Key V toggles it. */

import { ALERT_NAMES } from '../ai/alert-network.js';
import { forecastFor, forecastLine, guardStateWord, intelLine } from '../ai/patrol-forecast.js';
import { difficultyNow } from '../core/difficulty.js';
import { COLORS, LAYOUT, UI_FONT, UI_MONO, drawTextOutlined } from './ui-theme.js';
import { drawMoveCostCard } from './next-move-advisor.js';

export const WATCH_RECT = LAYOUT.watch;
export const NEXT_MOVE_SLOT = { x: WATCH_RECT.x + 10, y: 470, w: WATCH_RECT.w - 20, h: 190 };

/** Panel shows in play and staged scenes, never over the Tab map.
 * The sneak cover pose centres east of the camera clamp so the EXIT sign
 * sits left of this panel; both stay readable in the cover shot. */
export function watchPanelOn(session, save) {
  if (!session || session.busted) return false;
  if (session.coverPose) return false;
  if ((session.camera?.blend || 0) > 0.2) return false;
  // A staged frame that closed the panel (move-cost card owns the corner)
  // must win over the saved default, which is still "watch on".
  if (session.watchOn === false) return false;
  if (session.shotScene || session.sneakRoute) return true;
  if (save) return save.settings?.watch !== false;
  return session.watchOn !== false;
}

function threatScore(guard, ruby) {
  const dist = ruby ? Math.hypot(guard.x - ruby.x, guard.y - ruby.y) : 99;
  const stateBoost = guard.state === 'ALERT' ? 100
    : guard.state === 'SEARCH' || guard.state === 'RECOVERING' ? 40
      : guard.state === 'SUSPICIOUS' || guard.state === 'INVESTIGATE' ? 25 : 0;
  return stateBoost + (guard.suspicion || 0) * 30 - dist;
}

export function rankedGuards(session) {
  const ruby = session?.ruby;
  return (session?.cast || [])
    .filter((actor) => actor.mind === 'guard')
    .sort((a, b) => threatScore(b, ruby) - threatScore(a, ruby));
}

function stateColor(guard) {
  if (guard.state === 'ALERT') return COLORS.alert;
  if (guard.suspicion >= 0.35 || guard.state === 'SEARCH' || guard.state === 'RECOVERING') return COLORS.suspicious;
  if ((guard.suspicion || 0) > 0.05 && !guard.exposed) return COLORS.suspicious;
  if (guard.state === 'DISTRACTED') return COLORS.hidden;
  return COLORS.safe;
}

function drawGuardRow(ctx, session, world, guard, x, y, w, hideNumbers) {
  const ruby = session.ruby;
  const dist = ruby ? Math.hypot(guard.x - ruby.x, guard.y - ruby.y) : 0;
  const fooled = ruby?.disguised && guard.type !== 'bodyguard' && !guard.disguiseBlown
    && !ruby.aiming && ruby.stance === 'walk';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, guard.name || guard.id, x, y + 9, UI_FONT(16, 800), COLORS.text);
  const wary = (guard.suspicion || 0) > 0.05 && !guard.exposed
    && (guard.state === 'PATROL' || guard.state === 'RETURN');
  const word = guard.dazzled > 0
    ? `DAZZLED ${guard.dazzled.toFixed(1)}s`
    : fooled ? 'FOOLED' : wary ? 'wary' : guardStateWord(guard);
  ctx.textAlign = 'right';
  drawTextOutlined(
    ctx,
    hideNumbers ? word : `${word} · ${dist.toFixed(0)}m`,
    x + w,
    y + 9,
    UI_FONT(13, 700),
    guard.dazzled > 0 ? '#fff3b0' : fooled ? COLORS.disguised : stateColor(guard),
  );
  ctx.textAlign = 'left';
  const barY = y + 20;
  ctx.fillStyle = COLORS.pipEmpty;
  ctx.beginPath();
  ctx.roundRect(x, barY, w, 6, 3);
  ctx.fill();
  const fill = Math.max(0, Math.min(1, guard.suspicion || 0));
  if (fill > 0.01) {
    ctx.fillStyle = fill >= 0.99 ? COLORS.alert : fill >= 0.35 ? COLORS.suspicious : COLORS.gold;
    ctx.beginPath();
    ctx.roundRect(x, barY, Math.max(6, w * fill), 6, 3);
    ctx.fill();
  }
  const timeline = forecastFor(session, guard);
  const intel = intelLine(guard, session);
  const line = intel || (timeline ? forecastLine(guard, timeline, world, ruby, hideNumbers) : '');
  drawTextOutlined(ctx, line, x, y + 38, UI_MONO(13, 700), COLORS.secondary);
}

/** Header, alert pill, five guard rows, NEXT MOVE slot, cone legend. */
export function drawWatchPanel(ctx, session, world, save) {
  if (!watchPanelOn(session, save)) return null;
  const { x, y, w, h } = WATCH_RECT;
  const hideNumbers = difficultyNow().id === 'velvet';
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,14,0.93)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, 'THE WATCH', x + 14, y + 22, UI_FONT(20, 800), COLORS.gold);
  ctx.textAlign = 'right';
  drawTextOutlined(ctx, 'V', x + w - 14, y + 22, UI_MONO(13, 700), COLORS.secondary);
  ctx.textAlign = 'left';
  const floor = world?.name ? String(world.name).split('—')[0].trim() : `Floor ${session.levelId || 1}`;
  drawTextOutlined(ctx, floor, x + 14, y + 44, UI_FONT(13, 700), COLORS.secondary);

  const alert = ALERT_NAMES[session.alertLevel || 0] || 'UNSEEN';
  const alertColor = session.alertLevel >= 2 ? COLORS.alert
    : session.alertLevel === 1 ? COLORS.suspicious : COLORS.safe;
  ctx.strokeStyle = alertColor;
  ctx.beginPath();
  ctx.roundRect(x + 14, y + 56, w - 28, 26, 13);
  ctx.stroke();
  ctx.fillStyle = alertColor;
  ctx.beginPath();
  ctx.arc(x + 32, y + 69, 5, 0, Math.PI * 2);
  ctx.fill();
  drawTextOutlined(ctx, alert, x + 46, y + 69, UI_FONT(15, 800), alertColor);

  const guards = rankedGuards(session).slice(0, 5);
  let rowY = y + 94;
  for (const guard of guards) {
    drawGuardRow(ctx, session, world, guard, x + 14, rowY, w - 28, hideNumbers);
    rowY += 54;
  }
  if (!guards.length) {
    drawTextOutlined(ctx, 'No guards on this floor', x + 14, rowY + 12, UI_FONT(14, 700), COLORS.secondary);
  }

  const slot = NEXT_MOVE_SLOT;
  const advisorOff = save?.settings?.advisor === false
    || (difficultyNow().id === 'velvet' && save?.settings?.advisor !== true && !session.sneakRoute);
  if (advisorOff) {
    ctx.strokeStyle = 'rgba(201,163,90,0.45)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    drawTextOutlined(ctx, 'NEXT MOVE', slot.x + 12, slot.y + 20, UI_FONT(15, 800), COLORS.gold);
    drawTextOutlined(ctx, 'Advisor off — H shows', slot.x + 12, slot.y + 48, UI_FONT(14, 700), COLORS.secondary);
  } else {
    const card = { x: slot.x, y: slot.y, w: slot.w, h: Math.min(128, slot.h) };
    drawMoveCostCard(ctx, card, session.moveCosts || []);
  }

  const footY = y + h - 34;
  ctx.strokeStyle = COLORS.conePatrol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 14, footY);
  ctx.lineTo(x + 38, footY);
  ctx.stroke();
  drawTextOutlined(ctx, 'cone now', x + 44, footY, UI_FONT(12, 700), COLORS.secondary);
  ctx.strokeStyle = COLORS.suspicious;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x + 128, footY);
  ctx.lineTo(x + 152, footY);
  ctx.stroke();
  ctx.setLineDash([]);
  drawTextOutlined(ctx, 'in 2s', x + 158, footY, UI_FONT(12, 700), COLORS.secondary);
  ctx.restore();
  return WATCH_RECT;
}
