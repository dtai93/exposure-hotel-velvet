/** Tab map: dim the floor, draw patrol loops, and time the next photo. */

import { CONFIG } from '../config.js';
import { profileFor } from '../ai/guard-types.js';
import { HUD_CHROME, LAYOUT } from './ui-theme.js';

const TILE = CONFIG.tileSize;
const TOP = CONFIG.hudTop;
const ROUTE_COLOR = ['#ffb0b8', '#ffe0a0', '#9ee7ff', '#e4c4ff', '#d4f5a8', '#ffc0e0'];

export function tacticalBlend(session) {
  return session?.camera?.blend || 0;
}

function zoomOf(session) {
  return session?.camera?.zoom || 1;
}

/** Soften the floor as the map opens, without burying marble veins. Drawn in world pixels. */
export function drawTacticalDim(ctx, session) {
  const blend = tacticalBlend(session);
  if (blend < 0.04) return;
  ctx.fillStyle = `rgba(5, 3, 10, ${0.16 * blend})`;
  ctx.fillRect(0, TOP, CONFIG.logicalWidth, CONFIG.rows * TILE);
}

function waypointEta(guard) {
  const route = guard.route || [];
  const speed = profileFor(guard).walk || 0;
  if (!route.length) return [];
  if (route.length < 2 || speed < 0.05) {
    return route.map((point, index) => ({ point, index, eta: null }));
  }
  const start = (guard.routeIndex || 0) % route.length;
  let time = Math.max(0, guard.waitLeft || 0);
  let x = guard.x;
  let y = guard.y;
  const out = [];
  for (let step = 0; step < route.length; step += 1) {
    const index = (start + step) % route.length;
    const point = route[index];
    const px = point.col + 0.5;
    const py = point.row + 0.5;
    time += Math.hypot(px - x, py - y) / speed;
    out.push({ point, index, eta: time });
    time += point.wait || 0;
    x = px;
    y = py;
  }
  return out;
}

function toScreen(session, wx, wy) {
  const cam = session?.camera;
  const zoom = cam?.zoom || 1;
  const playX = CONFIG.logicalWidth / 2;
  const playY = TOP + (CONFIG.rows * TILE) / 2;
  return {
    x: playX + (wx - (cam?.x ?? playX)) * zoom,
    y: playY + (wy - (cam?.y ?? playY)) * zoom,
  };
}

/** Tags under the glass bars, the subtitle, or the polaroids are skipped. */
function hudCovers(session, wx, wy) {
  const p = toScreen(session, wx, wy);
  if (p.x < 18 || p.x > CONFIG.logicalWidth - 18) return true;
  if (p.y < TOP + 10 || p.y > CONFIG.logicalHeight - CONFIG.hudBottom - 14) return true;
  if (p.x > CONFIG.logicalWidth - 188 && p.y < TOP + 128) return true;
  if (p.x < 590 && p.y > CONFIG.logicalHeight - CONFIG.hudBottom - 96) return true;
  return false;
}

const TAG_TOP = 18;
const TAG_H = 15;
const BANNER_MARGIN = 5;

function tagWidth(ctx, text) {
  ctx.save();
  ctx.font = '700 11px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  const width = ctx.measureText(text).width + 10;
  ctx.restore();
  return width;
}

function chipRect(sx, sy, width) {
  return { x: sx - width / 2, y: sy - TAG_TOP, w: width, h: TAG_H };
}

function rectsTouch(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** LEARN THE PATROLS banner plus a 5 px keep-out on every side. */
function bannerZone() {
  const header = HUD_CHROME.header;
  return {
    x: header.x - BANNER_MARGIN,
    y: header.y - BANNER_MARGIN,
    w: header.w + BANNER_MARGIN * 2,
    h: header.h + BANNER_MARGIN * 2,
  };
}

/**
 * Timer chips draw above their anchor (y-18..y-3). If that rect meets the
 * header banner, lift the chip so its bottom sits ≥5 px above the banner
 * and its top stays ≥4 px under the top bar. Otherwise slide it sideways.
 */
function placeTag(session, ctx, wx, wy, text) {
  const zoom = zoomOf(session) || 1;
  const width = tagWidth(ctx, text);
  const screen = toScreen(session, wx, wy);
  const zone = bannerZone();
  if (!rectsTouch(chipRect(screen.x, screen.y, width), zone)) return { x: wx, y: wy };

  const topLimit = (LAYOUT.topBar.y + LAYOUT.topBar.h) + 4;
  // Extra pixel so the 1 px stroke still clears the banner by ≥5 px.
  const anchorY = (HUD_CHROME.header.y - BANNER_MARGIN - 1) + TAG_TOP - TAG_H;
  const liftedTop = anchorY - TAG_TOP;
  if (liftedTop >= topLimit && !rectsTouch(chipRect(screen.x, anchorY, width), zone)) {
    return { x: wx, y: wy + (anchorY - screen.y) / zoom };
  }

  const candidates = [];
  const xs = [zone.x - width / 2 - 2, zone.x + zone.w + width / 2 + 2];
  const ys = liftedTop >= topLimit ? [screen.y, anchorY] : [screen.y];
  for (const ax of xs) {
    for (const ay of ys) {
      const rect = chipRect(ax, ay, width);
      if (rect.y < topLimit) continue;
      if (rect.x < 8 || rect.x + rect.w > CONFIG.logicalWidth - 8) continue;
      if (rectsTouch(rect, zone)) continue;
      candidates.push({ ax, ay, d: (ax - screen.x) ** 2 + (ay - screen.y) ** 2 });
    }
  }
  if (!candidates.length) return { x: wx, y: wy };
  candidates.sort((a, b) => a.d - b.d);
  const pick = candidates[0];
  return {
    x: wx + (pick.ax - screen.x) / zoom,
    y: wy + (pick.ay - screen.y) / zoom,
  };
}

function screenTag(ctx, x, y, text, fill, zoom) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 / zoom, 1 / zoom);
  ctx.font = '700 11px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  const width = ctx.measureText(text).width + 10;
  ctx.fillStyle = 'rgba(8, 6, 12, 0.9)';
  ctx.beginPath();
  ctx.roundRect(-width / 2, -18, width, 15, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(228, 194, 122, 0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, -10.5);
  ctx.restore();
}

function drawGuardRoute(ctx, session, guard, color, zoom) {
  const route = guard.route || [];
  if (route.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([2, 6]);
  ctx.beginPath();
  route.forEach((point, index) => {
    const x = point.col * TILE + TILE / 2;
    const y = TOP + point.row * TILE + TILE / 2;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  const first = route[0];
  ctx.lineTo(first.col * TILE + TILE / 2, TOP + first.row * TILE + TILE / 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  const timed = waypointEta(guard);
  let nextIndex = -1;
  let nextEta = Infinity;
  for (const item of timed) {
    if (item.eta == null || item.eta >= nextEta) continue;
    nextEta = item.eta;
    nextIndex = item.index;
  }
  route.forEach((point, index) => {
    const x = point.col * TILE + TILE / 2;
    const y = TOP + point.row * TILE + TILE / 2;
    if (hudCovers(session, x, y)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 / zoom, 1 / zoom);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#140e12';
    ctx.font = '800 10px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), 0, 0.5);
    ctx.restore();
    if (index === nextIndex && !hudCovers(session, x, y - 16)) {
      const text = `${nextEta.toFixed(1)}s`;
      const at = placeTag(session, ctx, x, y - 12, text);
      screenTag(ctx, at.x, at.y, text, '#f6f1e8', zoom);
    }
  });
}

function scheduleLabel(moment) {
  const label = moment.label || moment.id || 'SHOT';
  if (/toast/i.test(label)) return 'TOAST';
  if (/hand|tub/i.test(label)) return 'HANDS';
  if (/folder|share/i.test(label)) return 'FOLDER';
  if (/register|bark/i.test(label)) return 'REGISTER';
  if (/kiss/i.test(label)) return 'KISS';
  if (/ticket/i.test(label)) return 'TICKET';
  if (/envelope/i.test(label)) return 'ENVELOPE';
  if (/handshake/i.test(label)) return 'SHAKE';
  if (/licen|pumphrey|doris/i.test(label)) return 'I.D.';
  if (/sign/i.test(label)) return 'SIGNING';
  if (/audio|bug/i.test(label)) return 'AUDIO';
  return label.split(' ')[0].toUpperCase().slice(0, 10);
}

function drawSchedule(ctx, session, moment, zoom) {
  const x = moment.col * TILE + TILE / 2;
  const y = TOP + moment.row * TILE + TILE / 2;
  if (hudCovers(session, x, y)) return;
  const name = scheduleLabel(moment);
  let text = name;
  if (!moment.static) {
    text = moment.active ? `${name} NOW` : `${name} ${Math.max(1, Math.ceil(moment.until || 0))}s`;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 / zoom, 1 / zoom);
  const period = moment.period || 42;
  const done = moment.static || moment.active ? 1 : 1 - Math.min(1, (moment.until || 0) / period);
  ctx.strokeStyle = 'rgba(228, 194, 122, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = moment.active ? '#ff5d6c' : '#f0d48a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 16, -Math.PI / 2, -Math.PI / 2 + Math.max(0.05, done) * Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  if (!hudCovers(session, x, y + 24)) {
    const at = placeTag(session, ctx, x, y + 22, text);
    screenTag(ctx, at.x, at.y, text, moment.active ? '#ffd0d4' : '#f6e7c4', zoom);
  }
}

/** Routes, numbered waits and the target clock. Only once the map is mostly open. */
export function drawTacticalOverlay(ctx, session) {
  const blend = tacticalBlend(session);
  if (!session || blend < 0.45) return;
  const zoom = zoomOf(session);
  const fade = Math.min(1, (blend - 0.45) / 0.4);
  ctx.save();
  ctx.globalAlpha = fade;
  const guards = (session.cast || []).filter((actor) => actor.mind === 'guard' && actor.route?.length);
  guards.forEach((guard, index) => {
    drawGuardRoute(ctx, session, guard, ROUTE_COLOR[index % ROUTE_COLOR.length], zoom);
  });
  for (const moment of session.story?.moments || []) {
    if (moment.evidence === 'AUDIO' || moment.col == null) continue;
    drawSchedule(ctx, session, moment, zoom);
  }
  ctx.restore();
}
