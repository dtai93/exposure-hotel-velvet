/** In-level camera HUD: glass bars, viewfinder, reticle, keycaps, popups. */

import { CONFIG } from '../config.js';
import { getLightLevelAt } from '../render/lighting-compositor.js';
import { contentScaleLine } from './content-stats.js';
import { starText } from '../player/photo-scoring.js';
import { drawEvidenceBoard, evidenceSlots, shortEvidenceLabel } from './evidence-board.js';
import { finderRect } from './ui-theme.js';

const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
const MONO = 'Consolas, "Courier New", monospace';
const TOP = CONFIG.hudTop;
const GOLD = '#e4c27a';
const INK = '#f6f1e8';

const pressAt = new Map();

function uiFont(ctx, weight, size, family = FONT) {
  ctx.font = `${weight} ${size}px ${family}`;
}

function clockText(seconds) {
  const safe = Math.max(0, seconds || 0);
  const minutes = Math.floor(safe / 60);
  const rest = Math.floor(safe % 60);
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

function shortLevel(name) {
  return String(name || 'HOTEL').split('—')[0].trim().toUpperCase();
}

function heldAmount(id, down, time) {
  if (down) {
    if (!pressAt.has(id)) pressAt.set(id, time || 0);
    return Math.min(1, ((time || 0) - pressAt.get(id)) / 0.09);
  }
  pressAt.delete(id);
  return 0;
}

function isDown(input, codes) {
  if (!input || !codes) return false;
  return codes.some((code) => {
    if (code === 'LMB') return !!input.mouse?.left;
    if (code === 'RMB') return !!input.mouse?.right;
    return !!input.held?.(code);
  });
}

function glassBar(ctx, y, height) {
  ctx.fillStyle = 'rgba(10, 8, 12, 0.86)';
  ctx.fillRect(0, y, CONFIG.logicalWidth, height);
  const wash = ctx.createLinearGradient(0, y, 0, y + height);
  wash.addColorStop(0, 'rgba(255,255,255,0.06)');
  wash.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, y, CONFIG.logicalWidth, height);
}

function drawCap(ctx, label, x, y, amount) {
  uiFont(ctx, 700, 12, MONO);
  const width = Math.max(22, ctx.measureText(label).width + 12);
  const height = 20;
  const drop = amount * 2;
  ctx.fillStyle = amount > 0.2 ? 'rgba(228, 194, 122, 0.95)' : 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.roundRect(x, y + drop, width, height - drop, 4);
  ctx.fill();
  ctx.strokeStyle = amount > 0.2 ? GOLD : 'rgba(255, 244, 220, 0.42)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = amount > 0.2 ? '#1a120c' : INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + width / 2, y + drop + (height - drop) / 2 + 0.5);
  return width;
}

function hintList(session, input) {
  const ruby = session?.ruby;
  const prompt = session?.prompt || '';
  if (ruby?.aiming) {
    return [
      { cap: 'LMB', text: 'SHOOT', codes: ['LMB'] },
      { cap: 'WHEEL', text: 'ZOOM', codes: [] },
      { cap: 'F', text: 'FLASH', codes: ['KeyF'] },
      { cap: 'RMB', text: 'LOWER', codes: ['RMB'] },
    ];
  }
  const hints = [
    { cap: 'WASD', text: 'MOVE', codes: ['KeyW', 'KeyA', 'KeyS', 'KeyD'] },
    { cap: 'SHIFT', text: 'SNEAK', codes: ['ShiftLeft', 'ShiftRight'] },
    { cap: 'SPACE', text: 'SPRINT', codes: ['Space'] },
    { cap: 'RMB', text: 'AIM', codes: ['RMB'] },
    { cap: 'TAB', text: 'MAP', codes: ['Tab'] },
  ];
  if (prompt) {
    if (/^B\s+/i.test(prompt)) {
      hints.unshift({ cap: 'B', text: prompt.replace(/^B\s+/i, '').toUpperCase(), codes: ['KeyB'] });
    } else if (/^HIDE\s*\[E\]/i.test(prompt)) {
      hints.unshift({ cap: 'E', text: 'HIDE', codes: ['KeyE'] });
    } else {
      const action = prompt.replace(/^E\s+/i, '').toUpperCase();
      hints.unshift({ cap: 'E', text: action, codes: ['KeyE'] });
    }
  }
  const nearCam = ruby && (session?.cameras || []).some((cam) => {
    return Math.hypot((cam.col + 0.5) - ruby.x, (cam.row + 0.5) - ruby.y) < 4.2;
  });
  if (nearCam && (session?.gadgets?.loops || 0) > 0) {
    hints.push({ cap: 'CLICK', text: 'CCTV', codes: ['LMB'] });
  }
  return hints;
}

function drawAlertPill(ctx, session, time) {
  const level = Math.min(3, session?.alertLevel || 0);
  const names = ['UNSEEN', 'SUSPICIOUS', 'ALERT', 'LOCKDOWN'];
  const marks = ['●', '?', '!', '●'];
  const colors = ['#3dd68c', '#ffb020', '#ff3048', '#ff2040'];
  const text = `${marks[level]}  ${names[level]}`;
  uiFont(ctx, 700, 13);
  const width = ctx.measureText(text).width + 22;
  const x = CONFIG.logicalWidth / 2 - width / 2 - 78;
  const y = 13;
  ctx.save();
  if (level >= 2) ctx.globalAlpha = 0.75 + Math.sin((time || 0) * 8) * 0.25;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 22, 11);
  ctx.fill();
  ctx.strokeStyle = colors[level];
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = colors[level];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + 11.5);
  ctx.restore();
  return { x, y, w: width, h: 22 };
}

function roleDotColor(guard) {
  const type = guard?.type || '';
  if (type === 'security') return '#ff5d6c';
  if (type === 'marge') return '#ffb020';
  if (type === 'bodyguard') return '#d08cff';
  if (type === 'seated') return '#49d6ff';
  if (type === 'staff') return '#b6ff6a';
  return '#9ed8ff';
}

function chipName(guard) {
  const name = String(guard?.name || guard?.id || 'Guard').split(' ')[0];
  return name.length > 8 ? name.slice(0, 7) : name;
}

function chipGlyph(guard, ruby) {
  const state = guard?.state || '';
  if (state === 'ALERT') return '!';
  if (state === 'SUSPICIOUS' || state === 'SEARCH' || state === 'RECOVERING' || state === 'INVESTIGATE' || state === 'SHOUT') return '?';
  if (state === 'DISTRACTED' || guard?.looking === false) return '–';
  if (ruby && guard?.facing != null) {
    const aim = Math.atan2(ruby.y - guard.y, ruby.x - guard.x);
    let delta = Math.abs((guard.facing || 0) - aim);
    if (delta > Math.PI) delta = Math.PI * 2 - delta;
    if (delta > (100 * Math.PI) / 180) return '–';
  }
  return 'eye';
}

function drawMiniEye(ctx, x, y, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, y, 4.5, 2.8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function chipStateWord(guard) {
  const state = guard?.state || 'PATROL';
  if (state === 'RELIGHTING') return 'RELIGHTING';
  if (state === 'ALERT' || state === 'SHOUT') return 'ALERT';
  if (state === 'SEARCH' || state === 'RECOVERING' || state === 'INVESTIGATE' || state === 'SUSPICIOUS') return 'SEARCHING';
  return 'PATROL';
}

function chipStateInk(word) {
  if (word === 'ALERT') return '#ff3048';
  if (word === 'RELIGHTING') return '#f4c97a';
  if (word === 'SEARCHING') return '#d7b0ff';
  return '#f6f1e8';
}

/** Compact per-guard chips in the gap between the timer and the film counter. */
function drawGuardChips(ctx, session, left, right) {
  const gap = right - left;
  if (!session || gap < 70) return;
  const guards = (session.cast || [])
    .filter((actor) => actor.mind === 'guard' || actor.role === 'guard')
    .slice()
    .sort((a, b) => (b.suspicion || 0) - (a.suspicion || 0) || (a.x || 0) - (b.x || 0));
  uiFont(ctx, 700, 10);
  const chips = [];
  let used = 0;
  for (const guard of guards) {
    if (chips.length >= 4) break;
    const name = chipName(guard);
    const state = chipStateWord(guard);
    const width = Math.ceil(20 + ctx.measureText(name).width + 6 + ctx.measureText(state).width + 8);
    if (used + width > gap - 4) break;
    chips.push({ guard, name, state, width });
    used += width + 4;
  }
  let x = left + 6;
  const y = 14;
  for (const chip of chips) {
    const ink = chipStateInk(chip.state);
    ctx.fillStyle = 'rgba(8, 10, 20, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y, chip.width, 20, 6);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(x + 9, y + 10, 3, 0, Math.PI * 2);
    ctx.fill();
    uiFont(ctx, 700, 10);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    const nameX = x + 16;
    ctx.fillText(chip.name, nameX, y + 10);
    const stateX = nameX + ctx.measureText(chip.name).width + 6;
    ctx.fillStyle = ink;
    ctx.fillText(chip.state, stateX, y + 10);
    x += chip.width + 4;
  }
}

function drawTopBar(ctx, world, frame) {
  const session = frame.session;
  const time = frame.simTime || 0;
  glassBar(ctx, 0, TOP);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, TOP - 1, CONFIG.logicalWidth, 1);
  uiFont(ctx, 800, 18);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.letterSpacing = '1.5px';
  const mark = ctx.measureText('EXPOSURE').width;
  ctx.fillText('EXPOSURE', 16, 24);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = 'rgba(228, 194, 122, 0.45)';
  ctx.fillRect(24 + mark, 14, 1, 20);
  const id = String(world.id || 1).padStart(2, '0');
  uiFont(ctx, 700, 13, MONO);
  ctx.fillStyle = GOLD;
  ctx.fillText(id, 32 + mark, 24);
  uiFont(ctx, 600, 14);
  ctx.fillStyle = INK;
  const title = shortLevel(world.name);
  ctx.fillText(title, 58 + mark, 24);
  drawAlertPill(ctx, session, time);
  const elapsed = session?.time || 0;
  const par = world.parSeconds || 0;
  const over = par > 0 && elapsed > par;
  const timer = `${clockText(elapsed)}  /  PAR ${clockText(par)}`;
  uiFont(ctx, 700, 14, MONO);
  ctx.textAlign = 'left';
  ctx.fillStyle = over ? '#ff8d96' : INK;
  const timerX = CONFIG.logicalWidth / 2 + 36;
  ctx.fillText(timer, timerX, 24);
  const timerEnd = timerX + ctx.measureText(timer).width;
  const raise = session?.photo?.raise || 0;
  const aiming = !!(session?.ruby?.aiming && raise > 0.45);
  let filmStart = CONFIG.logicalWidth - 12;
  if (!aiming) {
    const film = session?.photo?.film ?? session?.film ?? 0;
    const max = session?.photo?.filmMax || CONFIG.camera.filmPerLevel;
    const filmText = `EXP ${String(film).padStart(2, '0')}/${String(max).padStart(2, '0')}`;
    uiFont(ctx, 700, 13, MONO);
    filmStart = CONFIG.logicalWidth - 18 - ctx.measureText(filmText).width;
    ctx.textAlign = 'right';
    ctx.fillStyle = film <= 2 ? '#ffb0b8' : '#d5deea';
    ctx.fillText(filmText, CONFIG.logicalWidth - 18, 24);
  }
  ctx.letterSpacing = '0px';
  drawGuardChips(ctx, session, timerEnd, filmStart);
}

function drawHintRow(ctx, session, input, time) {
  const hints = hintList(session, input);
  const mapOpen = (session?.camera?.blend || 0) > 0.75;
  let x = 16;
  const y = CONFIG.logicalHeight - CONFIG.hudBottom + 12;
  for (const hint of hints) {
    const forced = hint.cap === 'TAB' && mapOpen;
    const amount = forced ? 1 : heldAmount(hint.cap, isDown(input, hint.codes), time);
    x += drawCap(ctx, hint.cap, x, y, amount) + 6;
    uiFont(ctx, 600, 12);
    ctx.fillStyle = '#d9d0c4';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint.text, x, y + 11);
    x += ctx.measureText(hint.text).width + 14;
    if (x > 760) break;
  }
}

function drawGadgetSlots(ctx, session, input, time) {
  const kit = session?.gadgets;
  if (!kit) return;
  const slots = [
    { id: 'coin', key: '1', code: 'Digit1', name: 'COIN', count: `×${kit.coins}` },
    { id: 'bug', key: '2', code: 'Digit2', name: 'BUG', count: kit.bugs > 0 ? '×1' : (kit.planted?.length ? 'LIVE' : '—') },
    { id: 'card', key: '3', code: 'Digit3', name: 'CARD', count: session.ruby?.hasKeycard ? 'YES' : '—' },
  ];
  const width = 112;
  let x = CONFIG.logicalWidth - 16 - slots.length * width - (slots.length - 1) * 8;
  const y = CONFIG.logicalHeight - CONFIG.hudBottom + 8;
  ctx.fillStyle = 'rgba(228, 194, 122, 0.35)';
  ctx.fillRect(x - 12, y + 4, 1, 22);
  slots.forEach((slot) => {
    const on = kit.selected === slot.id;
    const amount = heldAmount(slot.code, !!input?.held?.(slot.code), time);
    const drop = amount * 2;
    ctx.fillStyle = on ? 'rgba(228, 194, 122, 0.95)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(x, y + drop, width, 30 - drop, 6);
    ctx.fill();
    ctx.strokeStyle = on ? GOLD : 'rgba(255,244,220,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    uiFont(ctx, 700, 12);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = on ? '#1a120c' : INK;
    ctx.fillText(`${slot.key}   ${slot.name}`, x + 8, y + drop + 15);
    ctx.textAlign = 'right';
    ctx.fillStyle = on ? '#1a120c' : GOLD;
    ctx.fillText(slot.count, x + width - 8, y + drop + 15);
    x += width + 8;
  });
}

function drawProofStrip(ctx) {
  const y = CONFIG.logicalHeight - 24;
  ctx.fillStyle = '#070b16';
  ctx.fillRect(0, y, CONFIG.logicalWidth, 24);
  ctx.fillStyle = '#c9a35a';
  ctx.fillRect(0, y, CONFIG.logicalWidth, 1);
  const text = contentScaleLine();
  let size = 12;
  uiFont(ctx, 700, size);
  while (size > 9 && ctx.measureText(text).width > 1248) {
    size -= 1;
    uiFont(ctx, 700, size);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f4e6c4';
  ctx.fillText(text, CONFIG.logicalWidth / 2, y + 12.5);
}

function drawBottomBar(ctx, session, input, time) {
  const band = CONFIG.hudBottom - 24;
  const y = CONFIG.logicalHeight - CONFIG.hudBottom;
  glassBar(ctx, y, band);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, y, CONFIG.logicalWidth, 1);
  drawHintRow(ctx, session, input, time);
  drawGadgetSlots(ctx, session, input, time);
  drawProofStrip(ctx);
}

/** Persistent stealth objective line under the top bar, left side. */
function drawObjectiveLine(ctx, session) {
  const items = session?.story?.evidence || [];
  const needed = items.filter((item) => item.required && !item.got).map((item) => shortEvidenceLabel(item.label));
  const done = needed.length === 0;
  const text = done
    ? 'OBJECTIVE  reach EXIT unseen'
    : `OBJECTIVE  get ${needed.join(' + ')}  -  reach EXIT unseen`;
  const label = done ? '' : 'OBJECTIVE';
  const rest = done ? text : text.slice(label.length);
  uiFont(ctx, 700, 13);
  ctx.letterSpacing = '0.6px';
  const labelW = done ? 0 : ctx.measureText(label).width;
  const restW = ctx.measureText(rest).width;
  const width = labelW + restW + 22;
  const x = 16;
  const y = TOP + 6;
  const h = 22;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 12, 0.62)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, h, 7);
  ctx.fill();
  ctx.strokeStyle = done ? 'rgba(61, 214, 140, 0.55)' : 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (!done) {
    ctx.fillStyle = GOLD;
    ctx.fillText(label, x + 11, y + h / 2 + 0.5);
  }
  ctx.fillStyle = done ? '#3dd68c' : INK;
  ctx.fillText(rest, x + 11 + labelW, y + h / 2 + 0.5);
  ctx.letterSpacing = '0px';
  ctx.restore();
  return { x, y, w: width, h };
}

/** Top wordmark, alert, timer, evidence, and the hint / gadget bar. */
export function drawCameraHud(ctx, world, frame) {
  drawTopBar(ctx, world, frame);
  drawObjectiveLine(ctx, frame.session);
  drawEvidenceBoard(ctx, frame.session);
  drawBottomBar(ctx, frame.session, frame.input, frame.simTime || 0);
}

function exposureOf(session) {
  const ruby = session?.ruby;
  if (!ruby) return { ev: -2, label: 'DARK', light: 0 };
  let light = getLightLevelAt(ruby.x * CONFIG.tileSize, ruby.y * CONFIG.tileSize);
  if (ruby.inShadow) light = Math.min(light, CONFIG.light.deepShadowCap);
  const ev = Math.max(-2, Math.min(2, (light - 0.5) * 4));
  const label = light >= CONFIG.light.litAt ? 'LIT' : light >= CONFIG.light.dimAt ? 'DIM' : 'DARK';
  return { ev, label, light };
}

function readoutLine(session, light) {
  const mm = session.lens?.mm || 28;
  const stop = (1.8 + ((mm - 28) / 172) * 2.4).toFixed(1);
  const speed = light < 0.3 ? '1/30' : mm > 135 ? '1/125' : '1/60';
  const iso = session.photo?.flashOn ? 400 : light < 0.3 ? 6400 : light < 0.6 ? 3200 : 800;
  return { mm, text: `ISO ${iso}   f/${stop}   ${speed}` };
}

function drawBattery(ctx, x, y, fraction) {
  const bars = Math.max(0, Math.min(4, Math.round((fraction || 0) * 4)));
  ctx.strokeStyle = '#d5deea';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, 18, 9);
  ctx.fillStyle = '#d5deea';
  ctx.fillRect(x + 18, y + 2.5, 2, 4);
  ctx.fillStyle = bars <= 1 ? '#ff5d6c' : '#e7eef6';
  for (let i = 0; i < bars; i += 1) ctx.fillRect(x + 2 + i * 4, y + 2, 3, 5);
}

function drawEvMeter(ctx, x, y, ev, label) {
  const width = 78;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x, y, width, 4);
  ctx.fillStyle = 'rgba(228,194,122,0.45)';
  ctx.fillRect(x + width / 2 - 0.5, y - 2, 1, 8);
  const needle = x + ((ev + 2) / 4) * width;
  ctx.fillStyle = GOLD;
  ctx.fillRect(needle - 1.2, y - 3, 2.4, 10);
  uiFont(ctx, 800, 11, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = label === 'DARK' ? '#8ec6ff' : label === 'DIM' ? '#ffd27a' : '#f4fff8';
  ctx.fillText(label, x + width + 8, y + 2);
}

function cornerBracket(ctx, x, y, dx, dy) {
  ctx.beginPath();
  ctx.moveTo(x + dx * 26, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + dy * 26);
  ctx.stroke();
}

function drawBrackets(ctx, raise) {
  const slide = (1 - raise) * 24;
  const x0 = 14 - slide;
  const y0 = TOP + 8 - slide;
  const x1 = CONFIG.logicalWidth - 14 + slide;
  const y1 = TOP + CONFIG.rows * CONFIG.tileSize - 8 + slide;
  ctx.strokeStyle = `rgba(214, 232, 255, ${0.4 + raise * 0.55})`;
  ctx.lineWidth = 2;
  cornerBracket(ctx, x0, y0, 1, 1);
  cornerBracket(ctx, x1, y0, -1, 1);
  cornerBracket(ctx, x0, y1, 1, -1);
  cornerBracket(ctx, x1, y1, -1, -1);
}

function tacticalOverview(session) {
  return (session?.camera?.blend || 0) > 0.5;
}

function drawViewfinder(ctx, session, time) {
  const photo = session?.photo;
  const raise = photo?.raise || 0;
  if (!photo || !session.ruby?.aiming || raise < 0.03) return;
  drawBrackets(ctx, raise);
  const { ev, label, light } = exposureOf(session);
  const read = readoutLine(session, light);
  const film = photo.film ?? 0;
  const max = photo.filmMax || CONFIG.camera.filmPerLevel;
  const finder = finderRect();
  ctx.save();
  ctx.globalAlpha = raise;
  ctx.fillStyle = 'rgba(8, 10, 16, 0.78)';
  ctx.beginPath();
  ctx.roundRect(finder.x, finder.y, finder.w, finder.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(228, 194, 122, 0.7)';
  ctx.lineWidth = 1;
  ctx.stroke();
  const blink = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin((time || 0) * 6.5));
  ctx.globalAlpha = raise * blink;
  ctx.fillStyle = '#ff3048';
  ctx.beginPath();
  ctx.arc(finder.x + 16, finder.y + 16, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = raise;
  uiFont(ctx, 800, 12, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText('LIVE', finder.x + 26, finder.y + 16);
  drawBattery(ctx, finder.x + 78, finder.y + 11, max ? film / max : 0);
  ctx.fillStyle = film <= 2 ? '#ffb0b8' : '#f4f7fb';
  uiFont(ctx, 700, 13, MONO);
  ctx.fillText(`EXP ${String(film).padStart(2, '0')}/${String(max).padStart(2, '0')}`, finder.x + 108, finder.y + 16);
  ctx.fillStyle = photo.flashOn ? '#ffe08a' : '#8d98a8';
  ctx.textAlign = 'right';
  ctx.fillText(photo.flashOn ? '⚡ ON' : '⚡ OFF', finder.x + finder.w - 12, finder.y + 16);
  uiFont(ctx, 700, 12, MONO);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d5deea';
  ctx.fillText(`${read.mm}mm   ${read.text}`, finder.x + 12, finder.y + 36);
  ctx.fillStyle = '#9aa6b8';
  ctx.fillText('EV', finder.x + 12, finder.y + 56);
  drawEvMeter(ctx, finder.x + 32, finder.y + 54, ev, label);
  ctx.restore();
}

function metres(tiles) {
  return `${(tiles * 1.15).toFixed(1)}m`;
}

function trimName(name) {
  const text = String(name || 'NO SUBJECT');
  return text.length > 22 ? `${text.slice(0, 21)}…` : text;
}

function drawReticle(ctx, session) {
  const photo = session?.photo;
  const raise = photo?.raise || 0;
  if (!photo || !session.ruby?.aiming || raise < 0.2) return;
  const aim = photo.aim || { x: 640, y: 420 };
  const best = photo.preview?.best;
  ctx.save();
  ctx.globalAlpha = raise;
  ctx.translate(aim.x, aim.y);
  ctx.strokeStyle = 'rgba(236, 246, 255, 0.95)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.stroke();
  if (best?.score?.key) {
    ctx.strokeStyle = GOLD;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(236, 246, 255, 0.95)';
  ctx.beginPath();
  ctx.moveTo(-26, 0); ctx.lineTo(-8, 0);
  ctx.moveTo(8, 0); ctx.lineTo(26, 0);
  ctx.moveTo(0, -26); ctx.lineTo(0, -8);
  ctx.moveTo(0, 8); ctx.lineTo(0, 26);
  ctx.stroke();
  const name = trimName(best?.subject?.name || 'NO SUBJECT');
  const dist = best ? metres(best.score.dist) : '';
  const label = dist ? `${name}  ${dist}` : name;
  const stars = best ? starText(best.score.stars || 0) : '';
  uiFont(ctx, 700, 13, MONO);
  const textW = ctx.measureText(label).width;
  uiFont(ctx, 700, 14);
  const starW = stars ? ctx.measureText(stars).width : 0;
  const boxW = Math.max(textW, starW) + 16;
  const boxH = best ? (best.score?.key ? 52 : 36) : 20;
  let boxX = 24;
  let boxY = best ? -boxH - 8 : -16;
  if (aim.x + boxX + boxW > CONFIG.logicalWidth - 12) boxX = -24 - boxW;
  if (aim.y + boxY < TOP + 8) boxY = 22;
  ctx.fillStyle = 'rgba(8, 10, 14, 0.86)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(228, 194, 122, 0.45)';
  ctx.stroke();
  uiFont(ctx, 700, 13, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText(label, boxX + 8, boxY + 12);
  if (best) {
    ctx.fillStyle = GOLD;
    uiFont(ctx, 700, 14);
    ctx.fillText(stars, boxX + 8, boxY + 28);
  }
  if (best?.score?.key) {
    const tag = best.subject.gag ? 'GAG SHOT' : 'KEY MOMENT';
    uiFont(ctx, 800, 10);
    const tagW = ctx.measureText(tag).width + 10;
    ctx.fillStyle = best.subject.gag ? '#ffb020' : '#ff5d6c';
    ctx.beginPath();
    ctx.roundRect(boxX + 8, boxY + boxH - 16, tagW, 13, 3);
    ctx.fill();
    ctx.fillStyle = '#1a0c10';
    ctx.fillText(tag, boxX + 13, boxY + boxH - 9);
  }
  ctx.restore();
}

function drawEventPopups(ctx, session) {
  const popups = session?.photo?.popups || [];
  popups.forEach((popup, index) => {
    const intro = Math.min(1, (popup.age || 0) / 0.16);
    ctx.save();
    ctx.globalAlpha = Math.min(1, popup.life * 2) * intro;
    ctx.translate(CONFIG.logicalWidth / 2, 168 + index * 36);
    ctx.scale(0.94 + intro * 0.06, 0.94 + intro * 0.06);
    uiFont(ctx, 800, 20);
    const width = ctx.measureText(popup.text).width + 28;
    ctx.fillStyle = 'rgba(8, 6, 12, 0.82)';
    ctx.beginPath();
    ctx.roundRect(-width / 2, -16, width, 32, 8);
    ctx.fill();
    ctx.strokeStyle = popup.color || GOLD;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.fillStyle = popup.color || INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(popup.text, 0, 1);
    ctx.restore();
  });
}

/** Brackets, LIVE cluster, focus reticle and the evidence / gag toasts. */
export function drawViewfinderChrome(ctx, session, time) {
  if (!session?.photo) return;
  if (!tacticalOverview(session)) {
    drawViewfinder(ctx, session, time);
    drawReticle(ctx, session);
  }
  drawEventPopups(ctx, session);
}

/** Screen rects speech bubbles must not cover. */
export function hudBlockRects(session) {
  const rects = [
    { x: 0, y: 0, w: CONFIG.logicalWidth, h: TOP + 2 },
    { x: 0, y: CONFIG.logicalHeight - CONFIG.hudBottom, w: CONFIG.logicalWidth, h: CONFIG.hudBottom },
  ];
  for (const slot of evidenceSlots(session)) {
    rects.push({ x: slot.x - 6, y: slot.y - 4, w: slot.w + 12, h: slot.h + 10 });
  }
  if (session?.watchOn !== false && (session?.camera?.blend || 0) <= 0.2 && !session?.busted) {
    rects.push({ x: 1012, y: 52, w: 268, h: 668 });
  }
  const raise = session?.photo?.raise || 0;
  if (!tacticalOverview(session) && session?.ruby?.aiming && raise > 0.2) {
    const finder = finderRect();
    rects.push({ x: finder.x - 4, y: finder.y - 4, w: finder.w + 8, h: finder.h + 8 });
    const aim = session.photo?.aim || { x: 640, y: 420 };
    rects.push({ x: aim.x - 36, y: aim.y - 64, w: 230, h: 120 });
  }
  const popups = session?.photo?.popups || [];
  if (popups.length) {
    rects.push({
      x: CONFIG.logicalWidth / 2 - 180,
      y: 148,
      w: 360,
      h: 28 + popups.length * 36,
    });
  }
  return rects;
}
