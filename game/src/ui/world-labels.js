/** World-space stealth labels: who sees Ruby, where to hide, and the way out. */

import { CONFIG } from '../config.js';
import { saveProgress } from '../core/save-progress.js';
import { worldToScreen } from '../render/follow-camera.js';
import { playfield } from '../render/playfield.js';
import { getLightLevelAt } from '../render/lighting-compositor.js';
import { starText, wrapAngle } from '../player/photo-scoring.js';
import { evidenceComplete } from '../story/targets-and-moments.js';
import { cellAt } from '../world/tile-grid.js';
import { COLORS, HUD_CHROME, LAYOUT, UI_FONT, coverSloganRect, drawChip, drawTextOutlined, finderRect, measureLabel, searchBannerRect } from './ui-theme.js';
import { floorIntroBlock, holdFloorIntro, showFloorIntroBanner } from './floor-intro-banner.js';
import { ghostChipWorld } from './ghost-route-overlay.js';
import { forecastFor, forecastLine, predictiveCues } from '../ai/patrol-forecast.js';
import { guardIsRecovering } from '../systems/guard-recovery.js';
import { hmCalloutGuards } from './detection-recovery.js';
import { moveCostRect } from './next-move-advisor.js';
import { signatureHookRect } from './signature-hook.js';

/** Every label the floor wants this frame, before the cap and the collision pass. */
export function collectWorldLabels(state) {
  return gatherWorldLabels(state);
}

const TILE = CONFIG.tileSize;
const TOP = CONFIG.hudTop;
const seenAt = new Map();
const COVER_NAME = /sofa|lounger|bed|console|reception/i;
const MOMENT_LINE = {
  hands: 'the hot-tub hand hold',
  folder: 'the folder handoff',
  register: 'the register signing',
  toast: 'the champagne toast',
  'hand-kiss': 'the elevator hand kiss',
  plate: 'the licence plate',
  ticket: 'the service ticket',
  envelope: 'the envelope handoff',
  handshake: 'the handshake',
  signing: 'the signing',
  licence: 'the licence plate',
  audio: 'the overheard plan',
};

export function clearLabelMemory() {
  seenAt.clear();
}

function screenOf(camera, x, y) {
  return worldToScreen(camera, x * TILE, TOP + y * TILE);
}

function onScreen(camera, x, y, pad = 40) {
  if (!camera) return true;
  const p = screenOf(camera, x, y);
  const view = playfield().view;
  return p.x >= view.x - pad && p.x <= view.x + view.w + pad
    && p.y >= view.y - pad && p.y <= view.y + view.h + pad;
}

function line(text, color, size) {
  return { text, color, size, font: UI_FONT(size, 700) };
}

/** Ruby's chip word. First match wins. Does not change the sim. */
export function rubyStateWord(session, world) {
  const ruby = session?.ruby;
  if (!ruby) return { word: 'LIT', color: COLORS.suspicious, pips: 3, light: 1 };
  const seen = !!session.busted || (session.cast || []).some((actor) => actor.mind === 'guard' && actor.exposed);
  const cell = world ? cellAt(world.tiles, Math.floor(ruby.x), Math.floor(ruby.y)) : null;
  let light = getLightLevelAt(ruby.x * TILE, ruby.y * TILE);
  if (cell?.kind === 'shadow' || ruby.inShadow) light = Math.min(light, CONFIG.light.deepShadowCap);
  const sneaking = ruby.stance === 'sneak' || ruby.inShadow;
  if (seen) return { word: 'SEEN!', color: COLORS.alert, pips: light < 0.3 ? 1 : light < 0.6 ? 2 : 3, light };
  if (ruby.hidden) return { word: 'HIDDEN', color: COLORS.hidden, pips: 1, light };
  if (ruby.disguised) return { word: 'DISGUISED', color: COLORS.disguised, pips: light < 0.3 ? 1 : light < 0.6 ? 2 : 3, light };
  const gambit = (session.cast || []).some((actor) => actor.mind === 'guard' && actor.dazzled > 0);
  if (gambit) return { word: 'FLASH GAMBIT', color: '#FFE7A3', pips: 0, light };
  if (light < 0.3 || (cell?.kind === 'shadow' && sneaking)) return { word: 'IN SHADOW', color: COLORS.safe, pips: 1, light };
  if (light < 0.6) return { word: 'DIM', color: COLORS.dim, pips: 2, light };
  return { word: 'LIT', color: COLORS.suspicious, pips: 3, light };
}

/** Exit headline and the evidence pill. */
export function exitReadout(session, world) {
  const need = (session?.story?.evidence || []).filter((item) => item.required && !item.got);
  const exit = world?.exit;
  const ruby = session?.ruby;
  const onExit = !!(exit && ruby && Math.floor(ruby.x) === exit.col && Math.floor(ruby.y) === exit.row);
  const clear = onExit && evidenceComplete(session) && (session.alertLevel || 0) === 0 && !session.busted;
  const pill = !clear && need.length ? `${need.length} shot${need.length === 1 ? '' : 's'} left` : '';
  return {
    line: clear ? 'EXIT · UNSEEN ✓' : 'EXIT',
    color: clear ? COLORS.gold : COLORS.exit,
    pill,
    clear,
  };
}

function guardSpoken(guard, session) {
  const ruby = session.ruby;
  const seconds = CONFIG.guards.bodyguard.disguiseSeconds || 2.5;
  if (guard.type === 'bodyguard' && ruby?.disguised && !guard.disguiseBlown && (guard.disguiseTime || 0) > 0) {
    const rec = Math.max(1, Math.round(Math.min(1, guard.disguiseTime / seconds) * 100));
    return { text: `?! ${rec}%`, color: COLORS.suspicious, calm: false };
  }
  if (guard.type === 'seated' && guard.looking === false) return { text: 'reading', color: COLORS.reading, calm: false };
  const pct = Math.round((guard.suspicion || 0) * 100);
  if (guard.dazzled > 0) {
    return { text: `✦ DAZZLED ${guard.dazzled.toFixed(1)}s`, color: '#fff3b0', calm: false };
  }
  const state = guard.state || 'PATROL';
  if (state === 'ALERT') return { text: '! ALERT', color: COLORS.alert, calm: false };
  if (state === 'SUSPICIOUS' || state === 'SHOUT') {
    return { text: pct > 0 ? `? ${pct}%` : '?', color: COLORS.suspicious, calm: false };
  }
  if (state === 'INVESTIGATE') return { text: `checking ${pct}%`, color: COLORS.suspicious, calm: false };
  if (state === 'SEARCH') return { text: 'searching', color: COLORS.conePatrol, calm: false };
  if (state === 'RETURN') return { text: 'wary', color: COLORS.suspicious, calm: false };
  if (state === 'DISTRACTED') return { text: 'distracted', color: COLORS.suspicious, calm: false };
  if (!guard.exposed && pct > 5 && state !== 'SEARCH') {
    return { text: `lost you ${pct}% ↓`, color: COLORS.safe, calm: false };
  }
  if (pct >= 1 && pct <= 34) return { text: `noticed? ${pct}%`, color: COLORS.conePatrol, calm: false };
  return { text: 'patrolling', color: COLORS.conePatrol, calm: true };
}

function iconKind(actor) {
  if (actor.type === 'marge') return 'chief';
  if (actor.type === 'bodyguard') return 'shades';
  if (actor.type === 'seated') return 'paper';
  if (actor.type === 'staff') return 'apron';
  return 'shield';
}

function interior(exit) {
  const dx = 19.5 - exit.col;
  const dy = 10.5 - exit.row;
  const len = Math.hypot(dx, dy) || 1;
  let x = (dx / len) * 1.2;
  const y = (dy / len) * 1.2;
  // East doors used to sit under THE WATCH. Keep the chip in the room, off the green sign.
  if (exit.col >= 34) x -= 2.2;
  return { x, y };
}

function inCone(ruby, x, y) {
  const cone = ruby?.aimCone;
  if (!ruby?.aiming || !cone?.range) return false;
  const dx = x - ruby.x;
  const dy = y - ruby.y;
  if (Math.hypot(dx, dy) > cone.range + 0.2) return false;
  const bearing = Math.abs(wrapAngle(Math.atan2(dy, dx) - (cone.facing ?? ruby.facing ?? 0)));
  return bearing <= (cone.angle || 0) / 2 + 0.05;
}

function momentPhrase(moment) {
  if (MOMENT_LINE[moment.id]) return MOMENT_LINE[moment.id];
  const label = String(moment.label || 'the moment').toLowerCase();
  return label.length > 22 ? `${label.slice(0, 21)}…` : label;
}

function firstName(actor) {
  const name = String(actor?.name || 'Target').replace(/^The /, '');
  return name.split(' ')[0];
}

function pickMoment(story, actor) {
  const list = (story?.moments || []).filter((moment) => (moment.actors || []).includes(actor.id) && moment.evidence !== 'AUDIO');
  const required = new Set((story?.evidence || []).filter((item) => item.required).map((item) => item.id));
  const mine = list.filter((moment) => required.has(moment.evidence));
  return mine.find((moment) => moment.phase === 'active')
    || mine.find((moment) => moment.phase === 'warn')
    || mine[0]
    || null;
}

function cameraText(session) {
  const preview = session.photo?.preview;
  const hits = preview?.scored || [];
  const aimed = hits.some((hit) => hit.subject?.actor?.role === 'target' || hit.subject?.evidenceId);
  if (!aimed) return 'YOUR CAMERA';
  const stars = preview?.best?.score?.stars || 0;
  return `YOUR CAMERA · ${starText(stars)}`;
}

/** Furthest point along the white cone whose chip still sits in the safe rect. */
function coneLabelPoint(camera, ruby, facing, range) {
  const safe = LAYOUT.safe;
  const boxW = 176;
  const boxH = 28;
  let fallback = { x: ruby.x + Math.cos(facing) * 2.4, y: ruby.y + Math.sin(facing) * 2.4 };
  for (let step = 70; step >= 22; step -= 4) {
    const along = range * (step / 100);
    if (along < 2.3) continue;
    const x = ruby.x + Math.cos(facing) * along;
    const y = ruby.y + Math.sin(facing) * along;
    fallback = { x, y };
    if (!camera) return fallback;
    const p = screenOf(camera, x, y);
    const rect = { x: p.x - boxW / 2, y: p.y - boxH / 2, w: boxW, h: boxH };
    if (inside(rect, safe)) return fallback;
  }
  return fallback;
}

function showCameraChip(session, shotScene) {
  const ruby = session.ruby;
  const raised = !!(ruby?.aiming || (session.photo?.raise || 0) > 0.4);
  if (!raised) return false;
  if (shotScene) return true;
  const hits = session.photo?.preview?.scored || [];
  if (hits.some((hit) => hit.subject?.actor?.role === 'target' || hit.subject?.evidenceId)) return true;
  const ui = session.ui;
  if (!ui?.aimSeen) return true;
  return (ui.time - (ui.aimAt || 0)) < 3;
}

function gatherWorldLabels(state) {
  const session = state?.session;
  const world = state?.world;
  const ruby = session?.ruby;
  const labels = [];
  if (!session || !ruby || ruby.x == null) return labels;
  const camera = session.camera;
  const tactical = (camera?.blend || 0) > 0.82;
  const shotScene = !!(state.shotScene || session.shotScene);
  const wide = tactical || shotScene;
  const status = rubyStateWord(session, world);
  labels.push({
    id: 'ruby',
    kind: 'ruby',
    priority: 100,
    worldX: ruby.x,
    worldY: ruby.y,
    offsetY: tactical ? 0.85 : -1,
    prefer: tactical ? ['below', 'right', 'above-right', 'above'] : null,
    lines: [line(`YOU · ${status.word}`, status.color, 15)],
    segments: [
      { text: 'YOU · ', color: COLORS.text },
      { text: status.word, color: status.color },
    ],
    size: 15,
    pips: status.pips,
    pipColor: status.color,
    extraW: status.pips ? 36 : 0,
    alpha: 1,
    pin: true,
    dist: 0,
  });

  for (const guard of session.cast || []) {
    if (guard.mind !== 'guard' || guard.x == null) continue;
    if (session.poseLock) continue;
    if (!onScreen(camera, guard.x, guard.y, 64)) continue;
    const spoken = guardSpoken(guard, session);
    const d = Math.hypot(guard.x - ruby.x, guard.y - ruby.y);
    const far = spoken.calm && d > 7;
    const hot = guard.state === 'ALERT' || guard.state === 'SUSPICIOUS' || guard.state === 'INVESTIGATE';
    const name = guard.name || 'Guard';
    // Predictive label for calm nearby guards: what the forecast says
    // this guard does next, with the real seconds. Informative states
    // (DAZZLED, ALERT, checking, lost you) keep their own wording.
    let spokenText = spoken.text;
    let spokenColor = spoken.color;
    if (spoken.calm && d <= 7) {
      const timeline = forecastFor(session, guard);
      const line = timeline ? forecastLine(guard, timeline, world, ruby) : '';
      if (/in [\d.]+s/.test(line)) {
        spokenText = line;
        spokenColor = COLORS.conePatrol;
      }
    }
    const nameOnly = far || (spoken.calm && spokenText === 'patrolling');
    labels.push({
      id: `guard-${guard.id}`,
      kind: 'guard',
      priority: 80 - d * 2 + (hot ? 30 : 0),
      worldX: guard.x,
      worldY: guard.y,
      offsetY: -1.1,
      segments: nameOnly
        ? [{ text: name, color: COLORS.text }]
        : [{ text: `${name} · `, color: COLORS.text }, { text: spokenText, color: spokenColor }],
      size: 15,
      icon: iconKind(guard),
      alpha: far ? 0.35 : 1,
      pin: !far && d <= 7,
      dist: d,
    });
  }

  if (!session.poseLock) (session.cameras || []).forEach((cam, index) => {
    if (!onScreen(camera, cam.x, cam.y, 48)) return;
    const pct = Math.round((cam.suspicion || 0) * 100);
    let text = 'CAM sweeping';
    let color = COLORS.hidden;
    if ((cam.loopLeft || 0) > 0 || cam.frozen) { text = 'CAM looped'; color = COLORS.reading; }
    else if (pct > 0) { text = `CAM ? ${pct}%`; color = COLORS.suspicious; }
    const d = Math.hypot(cam.x - ruby.x, cam.y - ruby.y);
    labels.push({
      id: `cam-${cam.id || index}`,
      kind: 'guard',
      priority: (tactical ? 97 : 78) - d * 0.4 + (pct > 0 ? 30 : 0),
      worldX: cam.x,
      worldY: cam.y,
      offsetY: tactical ? -2.05 : -1.15,
      prefer: tactical ? ['above', 'above-left', 'below'] : null,
      pin: tactical || undefined,
      segments: [{ text: `CAM ${index + 1} · `, color: COLORS.text }, { text, color }],
      size: 15,
      icon: 'cam',
      alpha: 1,
      dist: d,
    });
  });
  if (!session.poseLock) for (const spot of session.hiding?.spots || []) {
    if (ruby.hidden && ruby.hideSpot === spot) continue;
    const sx = spot.col + 0.5;
    const sy = spot.row + 0.5;
    const d = Math.hypot(ruby.x - sx, ruby.y - sy);
    const viewed = wide && onScreen(camera, sx, sy, 12);
    if (d > 6 && !viewed) continue;
    labels.push({
      id: `hide-${spot.col}-${spot.row}`,
      kind: 'hide',
      priority: 60 - d + (spot.char === 'u' ? 28 : 0),
      worldX: sx,
      worldY: sy,
      offsetY: -0.6,
      lines: [line('HIDE', COLORS.hidden, 15)],
      size: 15,
      icon: 'eye',
      alpha: 1,
      dist: d,
    });
  }

  if (tactical) {
    const covers = [];
    for (const prop of world?.props || []) {
      if (prop.height !== 'low' || !COVER_NAME.test(prop.name || '')) continue;
      const cx = prop.col + (prop.w || 1) / 2;
      const cy = prop.row + (prop.h || 1) / 2;
      covers.push({ cx, cy, d: Math.hypot(ruby.x - cx, ruby.y - cy), id: `${prop.char}-${prop.col}-${prop.row}` });
    }
    covers.sort((a, b) => a.d - b.d);
    for (const prop of covers.slice(0, 6)) {
      labels.push({
        id: `cover-${prop.id}`,
        kind: 'cover',
        priority: 40 - prop.d * 0.2,
        worldX: prop.cx,
        worldY: prop.cy,
        offsetY: -0.35,
        lines: [line('COVER', COLORS.secondary, 14)],
        size: 14,
        plain: true,
        alpha: 1,
        dist: prop.d,
      });
    }
  }

  const exit = world?.exit;
  if (exit) {
    const door = screenOf(camera, exit.col + 0.5, exit.row + 0.5);
    const view = playfield().view;
    const rightLimit = view.x + view.w - 8;
    const off = !camera || door.x < view.x + 8 || door.x > rightLimit || door.y < view.y + 4 || door.y > view.y + view.h - 8;
    const metres = Math.round(Math.hypot(exit.col + 0.5 - ruby.x, exit.row + 0.5 - ruby.y));
    labels.push({
      id: 'exit',
      kind: 'exit',
      priority: 95,
      pin: true,
      edge: off,
      sign: true,
      metres,
      worldX: exit.col + 0.5,
      worldY: exit.row + 0.5,
      offsetY: 0,
      lines: [line('EXIT', '#ffffff', 20)],
      size: 20,
      alpha: 1,
      dist: metres,
    });
  }

  const story = session.story;
  if (!session.poseLock) for (const actor of session.cast || []) {
    if (actor.role !== 'target') continue;
    const moment = pickMoment(story, actor);
    if (!moment || !onScreen(camera, actor.x, actor.y, 24)) continue;
    const name = firstName(actor);
    let text = `${name} — ${momentPhrase(moment)}`;
    if (text.length > 34) text = `${text.slice(0, 33)}…`;
    const item = (story?.evidence || []).find((entry) => entry.id === moment.evidence);
    const lines = [line(text, COLORS.text, 15)];
    let sub = '';
    let subColor = COLORS.camera;
    if (moment.phase === 'active') { sub = 'KEY MOMENT'; subColor = COLORS.gold; }
    else if (moment.phase === 'warn' && (moment.until || 0) <= 3) {
      sub = `in ${Math.max(1, Math.ceil(moment.until || 1))} s`;
    }
    if (sub) lines.push(line(sub, subColor, 14));
    const d = Math.hypot(actor.x - ruby.x, actor.y - ruby.y);
    labels.push({
      id: `target-${actor.id}`,
      kind: 'target',
      priority: 70 - d * 0.4,
      worldX: actor.x,
      worldY: actor.y,
      offsetY: -1.05,
      lines,
      size: 15,
      stars: item?.got ? (item.stars || 1) : 0,
      missing: !item?.got,
      inCone: inCone(ruby, actor.x, actor.y),
      alpha: 1,
      dist: d,
    });
  }

  if (showCameraChip(session, shotScene) && ruby.aimCone?.range) {
    const facing = ruby.aimCone.facing ?? ruby.facing ?? 0;
    const along = tactical ? Math.min(ruby.aimCone.range * 0.36, 3.1) : ruby.aimCone.range;
    const side = tactical ? 0.85 : 0;
    const spot = tactical
      ? {
        x: ruby.x + Math.cos(facing) * along + Math.cos(facing + Math.PI / 2) * side,
        y: ruby.y + Math.sin(facing) * along + Math.sin(facing + Math.PI / 2) * side,
      }
      : coneLabelPoint(camera, ruby, facing, along);
    labels.push({
      id: 'camera',
      kind: 'camera',
      priority: 90,
      worldX: spot.x,
      worldY: spot.y,
      offsetY: 0,
      lines: [line(cameraText(session), COLORS.camera, 15)],
      size: 15,
      icon: 'cam',
      border: COLORS.cameraEdge,
      alpha: Math.max(0.35, session.photo?.raise || (ruby.aiming ? 1 : 0)),
      pin: true,
      dist: 0,
      prefer: tactical ? ['below', 'right', 'above'] : null,
    });
  }

  for (const cue of predictiveCues(session, world).concat(session?.extraCues || [])) {
    labels.push({
      id: cue.id,
      kind: 'predict',
      priority: cue.priority,
      worldX: cue.worldX,
      worldY: cue.worldY,
      offsetY: -0.85,
      lines: [line(cue.text, cue.text.startsWith('Near') ? COLORS.safe : COLORS.camera, 14)],
      size: 14,
      border: COLORS.goldLine,
      alpha: 1,
      dist: Math.hypot((cue.worldX || 0) - ruby.x, (cue.worldY || 0) - ruby.y),
    });
  }

  return dedupeClusters(dedupeClusters(labels, 'hide', 2.4), 'cover', 3.2);
}

/** One pill per tight cluster. Keeps the highest priority. */
function dedupeClusters(labels, kind, radius) {
  const drop = new Set();
  const kept = [];
  const items = labels.filter((item) => item.kind === kind).sort((a, b) => b.priority - a.priority);
  for (const item of items) {
    const near = kept.some((other) => Math.hypot(other.worldX - item.worldX, other.worldY - item.worldY) < radius);
    if (near) drop.add(item.id);
    else kept.push(item);
  }
  if (!drop.size) return labels;
  return labels.filter((item) => !drop.has(item.id));
}

function rowWidth(label) {
  const size = label.size || 16;
  const font = UI_FONT(size, 700);
  if (label.segments) return label.segments.reduce((sum, part) => sum + measureLabel(font, part.text), 0);
  let width = 0;
  for (const item of label.lines || []) width = Math.max(width, measureLabel(item.font || font, item.text));
  return width;
}

function labelBox(label) {
  if (label.sign) return { w: 90, h: 38 };
  const size = label.size || 16;
  let height = label.segments ? size + 4 : 8;
  if (!label.segments) {
    for (const item of label.lines || []) height += (item.size || size) + 3;
  }
  let width = rowWidth(label) + (label.segments ? 10 : 12);
  if (label.icon) width += label.segments ? 20 : 18;
  if (label.extraW) width += label.extraW;
  if (label.pill) width += measureLabel(UI_FONT(14, 800), label.pill) + 16;
  if (label.edge) width += 30;
  if (label.missing || label.stars) width += 22;
  return { w: Math.ceil(width), h: Math.ceil(Math.max(24, height)) };
}

function prefer(labels, tactical) {
  const cap = tactical ? 14 : 12;
  const picked = [];
  const have = new Set();
  const take = (item) => {
    if (!item || have.has(item.id)) return;
    have.add(item.id);
    picked.push(item);
  };
  take(labels.find((item) => item.kind === 'ruby'));
  take(labels.find((item) => item.kind === 'exit'));
  const predicts = labels.filter((item) => item.kind === 'predict').sort((a, b) => b.priority - a.priority);
  predicts.slice(0, 4).forEach(take);
  labels.filter((item) => item.kind === 'target' && item.inCone).forEach(take);
  const guards = labels.filter((item) => item.kind === 'guard').sort((a, b) => a.dist - b.dist);
  (tactical ? guards : guards.slice(0, 4)).forEach(take);
  const covers = labels.filter((item) => item.kind === 'cover').sort((a, b) => a.dist - b.dist);
  covers.slice(0, 6).forEach(take);
  const hides = labels.filter((item) => item.kind === 'hide').sort((a, b) => b.priority - a.priority);
  (tactical ? hides : hides.slice(0, 2)).forEach(take);
  take(labels.find((item) => item.kind === 'camera'));
  const rest = labels.filter((item) => !have.has(item.id)).sort((a, b) => b.priority - a.priority);
  for (const item of rest) {
    if (picked.length >= cap) break;
    take(item);
  }
  const head = picked.filter((item) => item.kind === 'ruby' || item.kind === 'exit' || String(item.id).startsWith('cam-'));
  const tail = picked.filter((item) => item.kind !== 'ruby' && item.kind !== 'exit' && !String(item.id).startsWith('cam-'));
  tail.sort((a, b) => b.priority - a.priority);
  const kept = head.concat(tail.filter((item) => item.kind === 'cover' || item.kind === 'predict'));
  const extra = tail.filter((item) => item.kind !== 'cover' && item.kind !== 'predict');
  const room = Math.max(0, cap - kept.length);
  return kept.concat(extra.slice(0, room)).sort((a, b) => b.priority - a.priority);
}

function overlaps(a, b, gap = 8) {
  return a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
}

function inside(rect, safe) {
  return rect.x >= safe.x - 0.5 && rect.y >= safe.y - 0.5
    && rect.x + rect.w <= safe.x + safe.w + 0.5
    && rect.y + rect.h <= safe.y + safe.h + 0.5;
}

function clampRect(rect, safe) {
  const next = { x: rect.x, y: rect.y, w: Math.min(rect.w, safe.w), h: Math.min(rect.h, safe.h) };
  next.x = Math.round(Math.min(Math.max(safe.x, next.x), safe.x + safe.w - next.w));
  next.y = Math.round(Math.min(Math.max(safe.y, next.y), safe.y + safe.h - next.h));
  return next;
}

function anchorRect(ax, ay, w, h, mode) {
  if (mode === 'above') return { x: Math.round(ax - w / 2), y: Math.round(ay - h), w, h };
  if (mode === 'above-right') return { x: Math.round(ax + 8), y: Math.round(ay - h), w, h };
  if (mode === 'above-left') return { x: Math.round(ax - w - 8), y: Math.round(ay - h), w, h };
  if (mode === 'right') return { x: Math.round(ax + 10), y: Math.round(ay - h / 2), w, h };
  return { x: Math.round(ax - w / 2), y: Math.round(ay + 8), w, h };
}

function blockedBy(rect, blocked, id) {
  return blocked.some((item) => item.except !== id && overlaps(rect, item));
}

function nudgeClear(rect, blocked, id, safe) {
  const steps = [
    [0, 0], [0, 44], [0, -44], [0, 88], [0, -88], [56, 0], [-56, 0],
    [72, 40], [-72, 40], [72, -40], [-72, -40], [0, 132], [0, -120],
    [120, 24], [-120, 24], [40, 96], [-40, 96],
  ];
  for (const [dx, dy] of steps) {
    const next = clampRect({ x: rect.x + dx, y: rect.y + dy, w: rect.w, h: rect.h }, safe);
    if (!blockedBy(next, blocked, id)) return next;
  }
  return null;
}

function edgeSpot(camera, label, box, safe) {
  const point = screenOf(camera, label.worldX, label.worldY);
  const rect = clampRect({
    x: point.x - box.w / 2,
    y: point.y - box.h / 2,
    w: box.w,
    h: box.h,
  }, safe);
  if (point.x >= safe.x + safe.w) rect.x = Math.round(safe.x + safe.w - box.w - 2);
  else if (point.x <= safe.x) rect.x = Math.round(safe.x + 2);
  if (point.y >= safe.y + safe.h) rect.y = Math.round(safe.y + safe.h - box.h - 2);
  else if (point.y <= safe.y) rect.y = Math.round(safe.y + 2);
  const fitted = clampRect(rect, safe);
  const angle = Math.atan2(point.y - (fitted.y + fitted.h / 2), point.x - (fitted.x + fitted.w / 2));
  return { rect: fitted, angle };
}

/** Keep the readable set inside the safe rect. Pins may shove a lower label out. */
export function layoutWorldLabels(labels, camera, safeRect) {
  const safe = safeRect || LAYOUT.safe;
  const tactical = (camera?.blend || 0) > 0.82;
  const chosen = prefer(labels || [], tactical);
  const blocked = (safe.obstacles || []).map((item) => ({ ...item }));
  const placed = [];
  const modes = ['above', 'above-right', 'above-left', 'right', 'below'];
  for (const label of chosen) {
    const box = labelBox(label);
    if (label.edge) {
      const edge = edgeSpot(camera, label, box, safe);
      if (!blockedBy(edge.rect, blocked, label.id) || label.pin) {
        placed.push({ ...label, rect: edge.rect, angle: edge.angle });
        blocked.push({ ...edge.rect, id: label.id, except: label.id });
      }
      continue;
    }
    if (label.sign) {
      const anchor = screenOf(camera, label.worldX, label.worldY);
      const rect = clampRect({
        x: anchor.x - box.w / 2,
        y: anchor.y - box.h / 2,
        w: box.w,
        h: box.h,
      }, safe);
      const spot = nudgeClear(rect, blocked, label.id, safe) || rect;
      placed.push({ ...label, rect: spot, angle: 0 });
      blocked.push({ ...spot, id: label.id, except: label.id });
      continue;
    }
    const anchor = screenOf(camera, label.worldX, label.worldY + (label.offsetY || 0));
    let spot = null;
    const order = label.prefer || modes;
    for (const mode of order) {
      const rect = anchorRect(anchor.x, anchor.y, box.w, box.h, mode);
      if (!inside(rect, safe) || blockedBy(rect, blocked, label.id)) continue;
      spot = rect;
      break;
    }
    if (!spot && label.pin) {
      const clamped = clampRect(anchorRect(anchor.x, anchor.y, box.w, box.h, 'above'), safe);
      const must = label.kind === 'ruby' || label.kind === 'exit';
      spot = nudgeClear(clamped, blocked, label.id, safe) || (must ? clamped : null);
    }
    if (!spot && label.kind === 'hide') {
      const edge = edgeSpot(camera, label, box, safe);
      const leader = screenOf(camera, label.worldX, label.worldY);
      if (!blockedBy(edge.rect, blocked, label.id)) {
        placed.push({ ...label, rect: edge.rect, leader });
        blocked.push({ ...edge.rect, id: label.id, except: label.id });
      }
      continue;
    }
    if (!spot) continue;
    const rect = { x: spot.x, y: spot.y, w: box.w, h: box.h };
    placed.push({ ...label, rect });
    blocked.push({ ...rect, id: label.id, except: label.id });
  }
  separatePlaced(placed, safe.obstacles || [], safe);
  return placed;
}

/** Slide lower-priority chips until boxes (and HUD obstacles) no longer touch. */
function separatePlaced(placed, obstacles, safe) {
  const gap = 8;
  const walls = (obstacles || []).map((item) => ({ x: item.x, y: item.y, w: item.w, h: item.h }));
  for (let pass = 0; pass < 12; pass += 1) {
    let moved = false;
    for (let i = 0; i < placed.length; i += 1) {
      for (const wall of walls) {
        if (shove(placed[i].rect, wall, gap, safe)) moved = true;
      }
      for (let j = i + 1; j < placed.length; j += 1) {
        const a = placed[i];
        const b = placed[j];
        if (!overlaps(a.rect, b.rect, gap)) continue;
        const loser = (a.priority || 0) >= (b.priority || 0) ? b : a;
        const winner = loser === a ? b : a;
        if (shove(loser.rect, winner.rect, gap, safe)) moved = true;
      }
    }
    if (!moved) break;
  }
}

function shove(rect, block, gap, safe) {
  const overlapX = Math.min(rect.x + rect.w + gap, block.x + block.w) - Math.max(rect.x - gap, block.x);
  const overlapY = Math.min(rect.y + rect.h + gap, block.y + block.h) - Math.max(rect.y - gap, block.y);
  if (overlapX <= 0 || overlapY <= 0) return false;
  if (overlapX < overlapY) {
    rect.x += (rect.x + rect.w / 2) < (block.x + block.w / 2) ? -overlapX : overlapX;
  } else {
    rect.y += (rect.y + rect.h / 2) < (block.y + block.h / 2) ? -overlapY : overlapY;
  }
  const next = clampRect(rect, safe);
  rect.x = next.x;
  rect.y = next.y;
  return true;
}

/** Obstacles labels must not cover: Ruby, the banner, the viewfinder. The dock is outside the viewport. */
export function labelSafe(session) {
  const view = playfield().view;
  const safe = { x: view.x + 8, y: view.y + 6, w: view.w - 16, h: view.h - 12, obstacles: [] };
  const slogan = coverSloganRect();
  if (slogan) safe.obstacles.push(slogan);
  const searchBanner = searchBannerRect();
  if (searchBanner) safe.obstacles.push(searchBanner);
  for (const rect of session?.breakerCallouts || []) safe.obstacles.push(rect);
  const ruby = session?.ruby;
  const camera = session?.camera;
  if (ruby && camera && ruby.x != null) {
    const point = screenOf(camera, ruby.x, ruby.y);
    const side = screenOf(camera, ruby.x + 1, ruby.y);
    // screenOf(+1) is one tile, not one pixel.
    const k = (Math.hypot(side.x - point.x, side.y - point.y) || TILE) / TILE;
    const haloR = 28 * 1.404 * 1.25 * k + 10;
    safe.obstacles.push({
      x: point.x - haloR,
      y: point.y - haloR,
      w: haloR * 2,
      h: haloR * 2,
      except: 'ruby',
    });
  }
  const banner = floorIntroBlock(session?.ui?.time || 0);
  if (banner) safe.obstacles.push(banner);
  if ((session?.nearMiss || 0) > 0) {
    safe.obstacles.push({ x: 336, y: 196, w: 340, h: 82 });
  }
  if (camera) {
    for (const guard of session?.cast || []) {
      if (guard.mind !== 'guard' || guard.x == null) continue;
      const point = screenOf(camera, guard.x, guard.y);
      safe.obstacles.push({
        x: point.x - 20, y: point.y - 34, w: 40, h: 44, except: `guard-${guard.id}`,
      });
    }
  }
  const tactical = (camera?.blend || 0) > 0.5;
  if (tactical) {
    safe.obstacles.push({ ...HUD_CHROME.header });
    const chip = ghostChipWorld(session);
    if (chip && camera) {
      const point = screenOf(camera, chip.x, chip.y);
      safe.obstacles.push({ x: point.x - 102, y: point.y - 4, w: 204, h: 28 });
    }
  }
  if (ruby?.aiming && !tactical) {
    const finder = finderRect();
    safe.obstacles.push({ x: finder.x, y: finder.y, w: finder.w, h: finder.h });
  }
  const ear = session?.earpiece?.box;
  if (ear?.w) safe.obstacles.push({ x: ear.x, y: ear.y, w: ear.w, h: ear.h });
  const hook = signatureHookRect(session);
  if (hook) safe.obstacles.push({ x: hook.x, y: hook.y, w: hook.w, h: hook.h });
  const cost = moveCostRect(session);
  if (cost) safe.obstacles.push(cost);
  if ((session?.blackout?.teach || 0) > 0.05) {
    safe.obstacles.push({ x: view.x + 8, y: view.y + view.h - 44, w: Math.min(520, view.w - 16), h: 28 });
  }
  if (camera) {
    for (const guard of hmCalloutGuards(session)) {
      if (!guardIsRecovering(guard) && (guard.suspicion || 0) < 0.18) continue;
      const point = screenOf(camera, guard.x, guard.y);
      safe.obstacles.push({ x: point.x - 110, y: point.y - 78, w: 220, h: 72, except: `hm-${guard.id}` });
    }
  }
  return safe;
}

function iconAt(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = kind === 'eye' ? COLORS.hidden : COLORS.gold;
  ctx.fillStyle = COLORS.gold;
  if (kind === 'shield' || kind === 'chief') {
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(5, -3.5);
    ctx.lineTo(4, 2);
    ctx.quadraticCurveTo(0, 7, -4, 2);
    ctx.lineTo(-5, -3.5);
    ctx.closePath();
    ctx.stroke();
    if (kind === 'chief') {
      ctx.beginPath();
      ctx.arc(0, -1, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'shades') {
    ctx.strokeRect(-6, -2, 5, 3.5);
    ctx.strokeRect(1, -2, 5, 3.5);
    ctx.beginPath();
    ctx.moveTo(-1, -0.2);
    ctx.lineTo(1, -0.2);
    ctx.stroke();
  } else if (kind === 'paper') {
    ctx.strokeRect(-5, -4, 10, 8);
    ctx.beginPath();
    ctx.moveTo(-3, -1);
    ctx.lineTo(3, -1);
    ctx.moveTo(-3, 1.6);
    ctx.lineTo(1.5, 1.6);
    ctx.stroke();
  } else if (kind === 'apron') {
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.lineTo(4, -5);
    ctx.lineTo(3, 6);
    ctx.lineTo(-3, 6);
    ctx.closePath();
    ctx.stroke();
  } else if (kind === 'cam') {
    ctx.strokeStyle = COLORS.cameraEdge;
    ctx.strokeRect(-5, -3, 7, 6);
    ctx.beginPath();
    ctx.moveTo(2, -1);
    ctx.lineTo(6, -3);
    ctx.lineTo(6, 3);
    ctx.lineTo(2, 1);
    ctx.stroke();
  } else if (kind === 'eye') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2);
    ctx.moveTo(-5, 4);
    ctx.lineTo(5, -4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPips(ctx, x, y, filled, color) {
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < filled ? color : COLORS.pipEmpty;
    ctx.fillRect(x + i * 7, y, 4, 10);
  }
}

function popOf(id, now) {
  if (!seenAt.has(id)) seenAt.set(id, now > 0.28 ? now - 1 : now);
  const age = Math.max(0, now - seenAt.get(id));
  const fade = age >= 0.2 ? 1 : 1 - (1 - age / 0.2) ** 3;
  let scale = 1;
  if (age < 0.18) {
    const t = age / 0.18;
    scale = t < 0.62 ? (t / 0.62) * 1.15 : 1.15 - 0.15 * ((t - 0.62) / 0.38);
  }
  return { fade, scale };
}

function drawPanel(ctx, label) {
  const rect = label.rect;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, label.lines.length > 1 ? 8 : 7);
  ctx.fillStyle = '#f3e6c8';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1a120c';
  ctx.stroke();
  const pillFont = UI_FONT(14, 800);
  const pillW = label.pill ? measureLabel(pillFont, label.pill) + 12 : 0;
  const markW = label.missing || label.stars ? 22 : 0;
  let y = rect.y + 6;
  label.lines.forEach((item, index) => {
    const side = index === 0 ? pillW + markW : 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = item.font;
    ctx.fillStyle = '#1a120c';
    ctx.fillText(item.text, rect.x + (rect.w - side) / 2, y + item.size / 2);
    y += item.size + 2;
  });
  if (label.pill) {
    const x = rect.x + rect.w - pillW - markW - 4;
    ctx.beginPath();
    ctx.roundRect(x, rect.y + 5, pillW, 18, 8);
    ctx.fillStyle = '#1a120c';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = pillFont;
    ctx.fillStyle = '#f3e6c8';
    ctx.fillText(label.pill, x + pillW / 2, rect.y + 14);
  }
  if (label.stars) {
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = UI_FONT(14, 800);
    ctx.fillStyle = '#1a120c';
    ctx.fillText(`★${label.stars}`, rect.x + rect.w - 6, rect.y + 15);
  } else if (label.missing) {
    iconAt(ctx, 'cam', rect.x + rect.w - 12, rect.y + 15);
  }
}

function drawExitSign(ctx, rect, metres, angle) {
  const x = rect.x;
  const y = rect.y;
  const w = 90;
  const h = 38;
  ctx.fillStyle = '#1f9d55';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#0d2b1a';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  const dir = Math.cos(angle || 0) >= 0 ? 1 : -1;
  ctx.font = '800 20px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  const word = 'EXIT';
  const wordW = ctx.measureText(word).width;
  const group = wordW + 8 + 12;
  const left = x + (w - group) / 2;
  const lineY = metres != null ? y + 13 : y + h / 2;
  ctx.textAlign = 'left';
  const wordX = dir > 0 ? left : left + 20;
  ctx.fillText(word, wordX, lineY);
  const ax = dir > 0 ? left + wordW + 8 : left;
  ctx.beginPath();
  if (dir > 0) {
    ctx.moveTo(ax, lineY - 6);
    ctx.lineTo(ax + 12, lineY);
    ctx.lineTo(ax, lineY + 6);
  } else {
    ctx.moveTo(ax + 12, lineY - 6);
    ctx.lineTo(ax, lineY);
    ctx.lineTo(ax + 12, lineY + 6);
  }
  ctx.closePath();
  ctx.fill();
  if (metres != null) {
    ctx.font = '800 13px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${metres} m`, x + w / 2, y + 29);
  }
}

function drawChevron(ctx, rect, angle, text) {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
  ctx.fillStyle = '#f3e6c8';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1a120c';
  ctx.stroke();
  ctx.save();
  ctx.translate(rect.x + 16, rect.y + rect.h / 2);
  ctx.rotate(angle || 0);
  ctx.beginPath();
  ctx.moveTo(-7, -8);
  ctx.lineTo(7, 0);
  ctx.lineTo(-7, 8);
  ctx.closePath();
  ctx.fillStyle = '#1a120c';
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = UI_FONT(15, 800);
  ctx.fillStyle = '#1a120c';
  ctx.fillText(text, rect.x + 30, rect.y + rect.h / 2);
}

/** Screen-space chips. Font size stays constant when the camera zooms. */
export function drawWorldLabels(ctx, placed, time) {
  for (const label of placed || []) {
    const pop = popOf(label.id, time || 0);
    const rect = label.rect;
    if (!rect) continue;
    ctx.save();
    ctx.globalAlpha = (label.alpha == null ? 1 : label.alpha) * pop.fade;
    if (pop.scale !== 1) {
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      ctx.translate(cx, cy);
      ctx.scale(pop.scale, pop.scale);
      ctx.translate(-cx, -cy);
    }
    if (label.leader && Math.hypot(label.leader.x - (rect.x + rect.w), label.leader.y - (rect.y + rect.h / 2)) > 28) {
      ctx.strokeStyle = label.lines?.[0]?.color || COLORS.hidden;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.w, rect.y + rect.h / 2);
      ctx.lineTo(label.leader.x, label.leader.y);
      ctx.stroke();
    }
    if (label.sign) drawExitSign(ctx, rect, label.metres, label.angle);
    else if (label.edge) drawChevron(ctx, rect, label.angle, label.lines[0].text);
    else if (label.plain) {
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
      ctx.fillStyle = '#f3e6c8';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1a120c';
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const item = label.lines[0];
      ctx.font = item.font;
      ctx.fillStyle = '#1a120c';
      ctx.fillText(item.text, rect.x + rect.w / 2, rect.y + rect.h / 2);
    } else if (label.icon && label.lines?.length === 1 && !label.pill) {
      drawChip(ctx, rect.x, rect.y, label.lines[0].text, {
        color: '#1a120c',
        size: Math.max(14, label.size || 15),
        icon: (context, x, y) => iconAt(context, label.icon, x, y),
        paper: true,
      });
    } else if (label.segments) {
      drawChip(ctx, rect.x, rect.y, '', {
        segments: label.segments,
        size: Math.max(14, label.size || 15),
        icon: label.icon ? (context, x, y) => iconAt(context, label.icon, x, y) : null,
        extraW: label.extraW || 0,
        alpha: 1,
        paper: true,
      });
      if (label.pips) drawPips(ctx, rect.x + rect.w - 28, rect.y + (rect.h - 10) / 2, label.pips, label.pipColor);
    } else drawPanel(ctx, label);
    ctx.restore();
  }
}

/** Neon door on the exit tile. Pulse is a pure function of the sim clock. */
export function drawExitGlow(ctx, world, time) {
  const exit = world?.exit;
  if (!exit) return;
  const x = exit.col * TILE;
  const y = TOP + exit.row * TILE;
  const alpha = 0.8 + 0.2 * Math.sin((time || 0) * 1.2 * Math.PI * 2);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(43,255,136,${(0.32 * alpha).toFixed(3)})`;
  ctx.lineWidth = 5;
  ctx.strokeRect(x - 1, y - 1, TILE + 2, TILE + 2);
  ctx.strokeStyle = `rgba(43,255,136,${alpha.toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.restore();
}

/** Fresh UI clock and the five-second floor headline. */
export function bootReadableUi(session, world) {
  session.ui = {
    time: 0,
    levelId: world?.id,
    tabSeen: false,
    aimSeen: false,
    aimAt: 0,
  };
  clearLabelMemory();
  holdFloorIntro(!!session.shotScene);
  showFloorIntroBanner(world?.id || 1, 0, 5, world);
}

/** UI clock ignores slow-motion. L toggles the legend. First Tab replays the hook. */
export function tickReadableUi(session, input, world, save, realDt) {
  if (!session.ui || session.ui.levelId !== world?.id) bootReadableUi(session, world);
  const ui = session.ui;
  ui.time += realDt || 0;
  if (input?.pressed?.('Tab') && !ui.tabSeen) {
    ui.tabSeen = true;
    showFloorIntroBanner(world.id, ui.time, 3, world);
  }
  if (input?.pressed?.('KeyL') && save) {
    if (!save.settings) save.settings = {};
    save.settings.legend = !(save.settings.legend !== false);
    saveProgress(save);
  }
  if (save) session.watchOn = save.settings?.watch !== false;
  if (input?.pressed?.('KeyG')) session.ghostRouteOn = session.ghostRouteOn === false;
  if (input?.pressed?.('KeyH') && save) {
    if (!save.settings) save.settings = {};
    save.settings.advisor = !(save.settings.advisor !== false);
    saveProgress(save);
  }
  if (input?.pressed?.('KeyV') && save) {
    if (!save.settings) save.settings = {};
    save.settings.watch = !(save.settings.watch !== false);
    session.watchOn = save.settings.watch;
    saveProgress(save);
  }
  if (session.ruby?.aiming && !ui.aimSeen) {
    ui.aimSeen = true;
    ui.aimAt = ui.time;
  }
}
