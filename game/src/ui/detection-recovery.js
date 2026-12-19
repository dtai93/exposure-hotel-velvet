/** Last-seen markers, recovery toast, detection/light HUD, edge chevrons. */

import { CONFIG } from '../config.js';
import { STAGE_COLORS, detectionStageOf, isLosingYou } from '../ai/detection-stages.js';
import { guardIsRecovering, recoveryBannerLines } from '../systems/guard-recovery.js';
import { COLORS, UI_FONT, UI_MONO, drawChip, drawTextOutlined } from './ui-theme.js';
import { moveCostRect } from './next-move-advisor.js';

/** Bottom-left banner. Sits above the legend and the bottom bar. */
export const RECOVERY_BANNER = { x: 16, y: 528, w: 368, h: 74 };

const TILE = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

function guardsOf(session) {
  return (session.cast || []).filter((a) => a.mind === 'guard');
}

/** Track last-seen points and toast state. Call once per frame. */
export function updateDetectionRecovery(session, world, dt) {
  const ruby = session.ruby;
  session.lastSeenMarks = session.lastSeenMarks || [];
  for (const guard of guardsOf(session)) {
    if (guard.exposed && (guard.suspicion || 0) >= 0.35) {
      guard.lastSeen = { x: ruby.x, y: ruby.y, at: session.time, t: session.time };
      guard.sawRubyHot = true;
    } else if (guard.sawRubyHot && guard.lastSeen) {
      guard.sawRubyHot = false;
      session.lastSeenMarks = session.lastSeenMarks.filter((m) => m.guardId !== guard.id);
      session.lastSeenMarks.push({
        guardId: guard.id, name: guard.name, x: guard.lastSeen.x, y: guard.lastSeen.y, born: session.time,
      });
      session.lastSeenMarks = session.lastSeenMarks.slice(-3);
    }
  }
  session.lastSeenMarks = session.lastSeenMarks.filter((mark) => {
    const guard = guardsOf(session).find((g) => g.id === mark.guardId);
    if (!guard) return false;
    const hunting = guard.state === 'SEARCH' || guard.state === 'INVESTIGATE'
      || guard.state === 'RECOVERING' || guard.recovery;
    if (hunting) { mark.gaveUpAt = 0; return true; }
    if (!mark.gaveUpAt) mark.gaveUpAt = session.time;
    return session.time - mark.gaveUpAt < 1.9;
  });

  const seenHot = guardsOf(session).some((g) => g.exposed && (g.suspicion || 0) >= 0.2 && g.state !== 'ALERT');
  const losing = guardsOf(session).some((g) => isLosingYou(g) && (g.suspicion || 0) >= 0.35);
  session.recoveryToast = session.recoveryToast || { kind: '', life: 0, cooldown: 0 };
  const toast = session.recoveryToast;
  toast.cooldown = Math.max(0, toast.cooldown - dt);
  toast.life = Math.max(0, toast.life - dt);
  if (toast.cooldown <= 0 && !session.shotScene && !ruby.hidden) {
    if (seenHot) { toast.kind = 'break'; toast.life = 2.5; toast.cooldown = 8; }
    else if (losing) { toast.kind = 'broken'; toast.life = 1.5; toast.cooldown = 8; }
  }
  const concealed = !!(ruby && (ruby.hidden || ruby.inShadow || ruby.inDarkness));
  session.recoveryBanner = !!(concealed && bannerGuard(session));
  void world;
}

/** World-space ghost + dotted search circle. Inside camera transform. */
export function drawLastSeenMarkers(ctx, session, time = 0) {
  const zoom = session.camera?.zoom || 1;
  for (const mark of session.lastSeenMarks || []) {
    const guard = guardsOf(session).find((g) => g.id === mark.guardId);
    const x = mark.x * TILE;
    const y = TOP + mark.y * TILE;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,178,62,0.9)';
    ctx.lineWidth = 2 / zoom;
    ctx.setLineDash([3 / zoom, 6 / zoom]);
    ctx.beginPath();
    ctx.arc(x, y, 3 * TILE, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.35 + 0.1 * Math.sin(time * 4);
    ctx.fillStyle = '#9ED8FF';
    ctx.beginPath();
    ctx.arc(x, y - 18 / zoom, 11 / zoom, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 9 / zoom, y - 8 / zoom, 18 / zoom, 26 / zoom);
    const pulse = 0.7 + 0.3 * Math.sin(time * 3.2);
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#e4c27a';
    ctx.lineWidth = 1.5 / zoom;
    const arm = 12 / zoom;
    const box = 16 / zoom;
    ctx.beginPath();
    ctx.moveTo(x - box, y - box + arm); ctx.lineTo(x - box, y - box); ctx.lineTo(x - box + arm, y - box);
    ctx.moveTo(x + box - arm, y - box); ctx.lineTo(x + box, y - box); ctx.lineTo(x + box, y - box + arm);
    ctx.moveTo(x - box, y + box - arm); ctx.lineTo(x - box, y + box); ctx.lineTo(x - box + arm, y + box);
    ctx.moveTo(x + box - arm, y + box); ctx.lineTo(x + box, y + box); ctx.lineTo(x + box, y + box - arm);
    ctx.stroke();
    ctx.restore();
    void guard;
  }
}

function firstName(guard) {
  return String(guard?.name || 'Guard').split(' ')[0];
}

/** Up to two wary or searching guards, nearest first. */
export function hmCalloutGuards(session) {
  const ruby = session?.ruby;
  return guardsOf(session)
    .filter((guard) => {
      const wary = (guard.suspicion || 0) >= 0.18
        && (guard.state === 'SUSPICIOUS' || guard.state === 'INVESTIGATE'
          || guard.state === 'SEARCH' || guard.state === 'RECOVERING');
      return guardIsRecovering(guard) || wary;
    })
    .map((guard) => ({
      guard,
      dist: ruby ? Math.hypot(guard.x - ruby.x, guard.y - ruby.y) : 0,
    }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 2)
    .map((item) => item.guard);
}

function bannerGuard(session) {
  const list = guardsOf(session).filter((guard) => {
    const left = guard.giveUpTimer ?? guard.recovery?.giveUpTimer ?? 0;
    return guardIsRecovering(guard) && left > 0;
  });
  list.sort((a, b) => (a.giveUpTimer ?? 9) - (b.giveUpTimer ?? 9));
  return list[0] || null;
}

function rubyConcealed(ruby) {
  return !!(ruby && (ruby.hidden || ruby.inShadow || ruby.inDarkness));
}

function pulseBracket(ctx, rect, time) {
  if (!rect) return;
  const pulse = 0.55 + 0.45 * Math.sin((time || 0) * 3.4);
  const pad = 3;
  const arm = 7;
  const x0 = rect.x - pad;
  const y0 = rect.y - pad;
  const x1 = rect.x + rect.w + pad;
  const y1 = rect.y + rect.h + pad;
  ctx.save();
  ctx.strokeStyle = `rgba(228, 194, 122, ${0.45 + pulse * 0.55})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + arm); ctx.lineTo(x0, y0); ctx.lineTo(x0 + arm, y0);
  ctx.moveTo(x1 - arm, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + arm);
  ctx.moveTo(x0, y1 - arm); ctx.lineTo(x0, y1); ctx.lineTo(x0 + arm, y1);
  ctx.moveTo(x1 - arm, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - arm);
  ctx.stroke();
  ctx.restore();
}

function drawRecoveryBanner(ctx, session) {
  const concealed = rubyConcealed(session?.ruby);
  const guard = concealed ? bannerGuard(session) : null;
  session.recoveryBanner = !!guard;
  if (!guard) return;
  const lines = recoveryBannerLines(guard, session.ruby);
  const box = RECOVERY_BANNER;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 8, 14, 0.94)';
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#e4c27a';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, lines.headline, box.x + 12, box.y + 18, UI_FONT(16, 800), COLORS.text);
  drawTextOutlined(ctx, lines.stay, box.x + 12, box.y + 40, UI_FONT(13, 700), COLORS.gold);
  drawTextOutlined(ctx, lines.countdown, box.x + 12, box.y + 60, UI_MONO(13, 700), COLORS.suspicious);
  ctx.restore();
}

function drawCalmBar(ctx, session) {
  const ruby = session?.ruby;
  if (!rubyConcealed(ruby)) return;
  const guards = guardsOf(session);
  if (!guards.length || guards.some((guard) => guard.exposed)) return;
  const suspicion = Math.max(...guards.map((guard) => guard.suspicion || 0));
  if (suspicion <= 0.02) return;
  const card = moveCostRect(session);
  if (!card) return;
  const decay = CONFIG.suspicion.decayPerSec || 0.25;
  const seconds = suspicion / decay;
  const bar = { x: card.x, y: card.y - 30, w: card.w, h: 24 };
  const fill = Math.max(0, Math.min(1, 1 - suspicion));
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 24, 0.94)';
  ctx.beginPath();
  ctx.roundRect(bar.x, bar.y, bar.w, bar.h, 7);
  ctx.fill();
  ctx.strokeStyle = '#8eb4ff';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = 'rgba(20, 28, 52, 0.95)';
  ctx.beginPath();
  ctx.roundRect(bar.x + 8, bar.y + 15, bar.w - 16, 5, 2);
  ctx.fill();
  ctx.fillStyle = '#8eb4ff';
  ctx.beginPath();
  ctx.roundRect(bar.x + 8, bar.y + 15, Math.max(4, (bar.w - 16) * fill), 5, 2);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, `RECOVERING · calm in ${seconds.toFixed(1)}s`, bar.x + 8, bar.y + 8, UI_FONT(11, 800), '#d6e4ff');
  ctx.restore();
}

/** Screen-space chips for markers + recovery toast + edge chevrons. */
export function drawDetectionRecoveryUi(ctx, session, world, toScreen, time = 0) {
  drawCalmBar(ctx, session);
  drawRecoveryBanner(ctx, session);
  for (const mark of session.lastSeenMarks || []) {
    const guard = guardsOf(session).find((g) => g.id === mark.guardId);
    const pos = toScreen(mark.x * TILE, TOP + (mark.y - 3) * TILE);
    if (pos.x < 40 || pos.x > 980 || pos.y < 60 || pos.y > CONFIG.logicalHeight - CONFIG.hudBottom - 8) continue;
    const searching = guard && (guard.state === 'SEARCH' || guard.state === 'INVESTIGATE'
      || guard.state === 'RECOVERING' || guard.recovery);
    const text = searching ? 'last seen here' : 'gave up — back to patrol';
    const chip = drawChip(ctx, pos.x, pos.y, text, {
      size: 14, color: searching ? COLORS.camera : COLORS.safe, align: 'center',
      border: searching ? '#e4c27a' : COLORS.border,
    });
    if (searching) pulseBracket(ctx, chip, time);
  }
  for (const guard of hmCalloutGuards(session)) {
    const pos = toScreen(guard.x * TILE, TOP + guard.y * TILE);
    if (pos.x < 20 || pos.x > 1000 || pos.y < 56 || pos.y > CONFIG.logicalHeight - CONFIG.hudBottom - 8) continue;
    const name = firstName(guard);
    const pct = Math.round((guard.suspicion || 0) * 100);
    const searching = !!(guard.recovery || guard.state === 'SEARCH' || guard.state === 'RECOVERING');
    const hm = drawChip(ctx, pos.x, pos.y - (searching ? 54 : 36), `${name} · Hm? · ${pct}%`, {
      size: 13, color: COLORS.suspicious, align: 'center', border: '#e4c27a',
    });
    void hm;
    if (searching) {
      drawChip(ctx, pos.x, pos.y - 28, `${name}: "Where did they go?"`, {
        size: 13, color: COLORS.text, align: 'center', border: '#FFB23E',
      });
    }
  }

  const toast = session.recoveryToast;
  if (toast?.life > 0) {
    const text = toast.kind === 'break'
      ? 'Break line of sight — get behind cover or into shadow'
      : 'SIGHT BROKEN — stay out of view';
    ctx.save();
    ctx.font = UI_FONT(18, 800);
    const w = ctx.measureText(text).width + 36;
    ctx.fillStyle = 'rgba(10,8,14,0.88)';
    ctx.beginPath();
    ctx.roundRect(506 - w / 2, 182, w, 38, 9);
    ctx.fill();
    ctx.strokeStyle = toast.kind === 'break' ? COLORS.suspicious : COLORS.safe;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTextOutlined(ctx, text, 506, 202, UI_FONT(18, 800), COLORS.text);
    ctx.restore();
    if (toast.kind === 'break') drawHideHighlight(ctx, session, world, toScreen, time);
  }
  drawEdgeChevrons(ctx, session, toScreen);
}

function drawHideHighlight(ctx, session, world, toScreen, time) {
  const ruby = session.ruby;
  let best = null;
  let bestDist = 4.5;
  for (const spot of session.hiding?.spots || []) {
    const d = Math.hypot(spot.col + 0.5 - ruby.x, spot.row + 0.5 - ruby.y);
    if (d < bestDist) { bestDist = d; best = spot; }
  }
  if (!best) return;
  const pos = toScreen((best.col + 0.5) * TILE, TOP + (best.row + 0.5) * TILE);
  const pulse = 26 + 6 * Math.sin(time * Math.PI * 3);
  ctx.save();
  ctx.strokeStyle = COLORS.suspicious;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawChip(ctx, pos.x, pos.y - pulse - 14, 'HIDE HERE', { size: 15, color: COLORS.suspicious, align: 'center' });
}

function drawEdgeChevrons(ctx, session, toScreen) {
  const ruby = session.ruby;
  const zoom = session.camera?.zoom || 1;
  if (zoom < 1.4) return;
  const watch = !session.coverPose && session.watchOn !== false && (session.camera?.blend || 0) <= 0.2;
  const right = watch ? 1004 : CONFIG.logicalWidth - 8;
  const off = guardsOf(session)
    .map((guard) => ({ guard, pos: toScreen(guard.x * TILE, TOP + guard.y * TILE), d: Math.hypot(guard.x - ruby.x, guard.y - ruby.y) }))
    .filter(({ pos, d }) => d <= 12 && (pos.x < 8 || pos.x > right || pos.y < 52 || pos.y > 720))
    .sort((a, b) => a.d - b.d)
    .slice(0, 4);
  for (const { guard, pos, d } of off) {
    const x = Math.max(34, Math.min(right - 28, pos.x));
    const y = Math.max(86, Math.min(692, pos.y));
    const angle = Math.atan2(pos.y - y, pos.x - x);
    const color = STAGE_COLORS[detectionStageOf(guard)];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-6, -8);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawChip(ctx, x, y + 22, `${guard.name} ${Math.round(d)}m`, { size: 13, color, align: 'center' });
  }
}

/** DETECTION meter + LIGHT readout, top-left under the objective line. */
export function drawDetectionHud(ctx, session) {
  const guards = guardsOf(session);
  const maxSuspicion = guards.reduce((m, g) => Math.max(m, g.suspicion || 0), 0);
  session.detectionShown = session.detectionShown ?? 0;
  session.detectionShown += (maxSuspicion - session.detectionShown) * 0.25;
  const shown = Math.abs(session.detectionShown - maxSuspicion) < 0.005 ? maxSuspicion : session.detectionShown;
  const stage = detectionStageOf(guards.reduce((a, g) => ((g.suspicion || 0) > (a?.suspicion || 0) ? g : a), null) || {});
  const boxX = 16;
  const boxY = 80;
  const boxW = 250;
  const boxH = 34;
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,14,0.80)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,90,0.85)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Shared header baseline, clear of the 1px top stroke and the meter row.
  const headerY = 93;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, 'DETECTION', boxX + 10, headerY, UI_FONT(11, 800), COLORS.secondary);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(26, 99, 120, 8);
  ctx.fillStyle = STAGE_COLORS[stage];
  ctx.fillRect(26, 99, 120 * Math.min(1, shown), 8);
  drawTextOutlined(ctx, `${Math.round(shown * 100)}%`, 152, 104, UI_MONO(13, 700), COLORS.text);
  const ruby = session.ruby;
  const light = ruby.hidden ? ['LIGHT: HIDDEN', COLORS.hidden]
    : (ruby.inDarkness || ruby.inShadow) ? ['LIGHT: IN SHADOW', COLORS.safe]
      : (ruby.lightLevel ?? 1) < 0.55 ? ['LIGHT: DIM', '#E8D27A'] : ['LIGHT: LIT', COLORS.suspicious];
  const lightFont = UI_FONT(11, 800);
  ctx.font = lightFont;
  const lightW = ctx.measureText(light[0]).width;
  const lightX = boxX + boxW - 8 - lightW;
  drawTextOutlined(ctx, light[0], lightX, headerY, lightFont, light[1]);
  ctx.restore();
}
