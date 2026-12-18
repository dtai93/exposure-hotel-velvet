/** Last-seen markers, recovery toast, detection/light HUD, edge chevrons. */

import { CONFIG } from '../config.js';
import { STAGE_COLORS, detectionStageOf, isLosingYou } from '../ai/detection-stages.js';
import { COLORS, UI_FONT, UI_MONO, drawChip, drawTextOutlined } from './ui-theme.js';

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
      guard.lastSeen = { x: ruby.x, y: ruby.y, t: session.time };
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
    if (guard.state === 'SEARCH' || guard.state === 'INVESTIGATE') { mark.gaveUpAt = 0; return true; }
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
    ctx.restore();
    void guard;
  }
}

/** Screen-space chips for markers + recovery toast + edge chevrons. */
export function drawDetectionRecoveryUi(ctx, session, world, toScreen, time = 0) {
  for (const mark of session.lastSeenMarks || []) {
    const guard = guardsOf(session).find((g) => g.id === mark.guardId);
    const pos = toScreen(mark.x * TILE, TOP + (mark.y - 3) * TILE);
    if (pos.x < 40 || pos.x > 980 || pos.y < 60 || pos.y > 700) continue;
    const searching = guard && (guard.state === 'SEARCH' || guard.state === 'INVESTIGATE');
    const remain = guard?.searchLeft ?? guard?.stateTimer ?? 0;
    const text = searching
      ? `last seen · searching ${Math.max(0, Math.ceil(remain))}s`
      : 'gave up — back to patrol';
    drawChip(ctx, pos.x, pos.y, text, {
      size: 14, color: searching ? COLORS.camera : COLORS.safe, align: 'center',
    });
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
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,14,0.80)';
  ctx.beginPath();
  ctx.roundRect(16, 80, 250, 34, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,90,0.85)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, 'DETECTION', 26, 90, UI_FONT(11, 800), COLORS.secondary);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(26, 99, 120, 8);
  ctx.fillStyle = STAGE_COLORS[stage];
  ctx.fillRect(26, 99, 120 * Math.min(1, shown), 8);
  drawTextOutlined(ctx, `${Math.round(shown * 100)}%`, 152, 104, UI_MONO(13, 700), COLORS.text);
  const ruby = session.ruby;
  const light = ruby.hidden ? ['LIGHT: HIDDEN', COLORS.hidden]
    : ruby.inShadow ? ['LIGHT: IN SHADOW', COLORS.safe]
      : (ruby.lightLevel ?? 1) < 0.55 ? ['LIGHT: DIM', '#E8D27A'] : ['LIGHT: LIT', COLORS.suspicious];
  drawTextOutlined(ctx, light[0], 192, 90, UI_FONT(12, 800), light[1]);
  ctx.restore();
}
