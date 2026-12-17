/** Tofu in Ruby's ear. Tutorial lessons, then one reactive line every six seconds. */

import { CONFIG } from '../config.js';
import { paintPortrait } from '../ui/portrait-painter.js';
import { cellAt } from '../world/tile-grid.js';
import { BUG_INTRO, LEVELS, TOFU_REACT, TOFU_WORLD, TUTORIAL } from './dialogue-script.js';

const THROTTLE = 6;
const SHOW = 4.4;

export function createEarpiece(world) {
  const intro = (LEVELS[world.id]?.intro || []).filter((beat) => beat.who === 'tofu').map((beat) => beat.text);
  return {
    current: null,
    queue: [],
    cooldown: 0,
    fired: {},
    intro,
    wasAlert: false,
    wasNear: false,
    lastStars: 0,
    maskWas: {},
    filmWarned: false,
    evidenceSaid: false,
  };
}

/** Queue a line. Reactive lines wait out the six-second throttle and never pile up. */
export function pingEarpiece(session, text, kind = 'story') {
  const ear = session?.earpiece;
  if (!ear || !text) return;
  if (kind === 'reactive' && ear.cooldown > 0) return;
  if (ear.current?.text === text) return;
  if (ear.queue.some((item) => item.text === text)) return;
  const item = { text, kind, life: SHOW };
  if (!ear.current) {
    ear.current = item;
    if (kind === 'reactive') ear.cooldown = THROTTLE;
    return;
  }
  if (kind === 'reactive') return;
  ear.queue.push(item);
  if (ear.queue.length > 5) ear.queue.shift();
}

function once(session, key, text, kind = 'tutorial') {
  const ear = session.earpiece;
  if (!ear || ear.fired[key]) return;
  ear.fired[key] = true;
  pingEarpiece(session, text, kind);
}

function advance(ear, dt) {
  ear.cooldown = Math.max(0, ear.cooldown - dt);
  if (!ear.current) {
    ear.current = ear.queue.shift() || null;
    if (ear.current?.kind === 'reactive') ear.cooldown = THROTTLE;
    return;
  }
  ear.current.age = (ear.current.age || 0) + dt;
  ear.current.life -= dt;
  if (ear.current.life > 0) return;
  ear.current = ear.queue.shift() || null;
  if (ear.current?.kind === 'reactive') ear.cooldown = THROTTLE;
}

function lesson(session, world, input) {
  if (world.id !== 1) return;
  const ruby = session.ruby;
  if (session.cast.some((actor) => actor.mind === 'guard' && actor.exposed)) once(session, 'cone', TUTORIAL.cone);
  const cell = cellAt(world.tiles, Math.floor(ruby.x), Math.floor(ruby.y));
  if (ruby.inShadow || cell?.kind === 'shadow') once(session, 'shadow', TUTORIAL.shadow);
  const nearCar = (world.props || []).some((prop) => prop.char === 'A'
    && Math.hypot(prop.col + prop.w / 2 - ruby.x, prop.row + prop.h / 2 - ruby.y) < 2.4);
  if (nearCar) once(session, 'car', TUTORIAL.car);
  if (ruby.aiming || input?.mouse?.right) once(session, 'camera', TUTORIAL.camera);
  if ((session.hearing?.rings || []).some((ring) => ring.kind === 'step')) once(session, 'noise', TUTORIAL.noise);
  const gus = session.cast.find((actor) => actor.id === 'gus');
  if (gus && Math.hypot(gus.x - ruby.x, gus.y - ruby.y) < 7.5) once(session, 'gus', TUTORIAL.gus);
  const stars = session.lastStars || session.photo?.stars || 0;
  if (stars > 0) once(session, 'photo', TUTORIAL.photo);
}

function reactive(session, world, input) {
  const ear = session.earpiece;
  const ruby = session.ruby;
  const stars = session.lastStars || session.photo?.stars || 0;
  if (stars && stars !== ear.lastStars) {
    ear.lastStars = stars;
    const line = TOFU_REACT.star[Math.max(0, Math.min(4, Math.round(stars) - 1))];
    pingEarpiece(session, line, 'reactive');
  }
  if (input?.pressed?.('KeyF')) pingEarpiece(session, TOFU_REACT.flash, 'reactive');
  const missing = (session.nearMiss || 0) > 0.15;
  if (missing && !ear.wasNear) pingEarpiece(session, TOFU_REACT.nearMiss, 'reactive');
  ear.wasNear = missing;
  const alert = (session.alertLevel || 0) >= 2 || session.cast.some((actor) => actor.state === 'ALERT');
  if (alert && !ear.wasAlert) pingEarpiece(session, TOFU_REACT.seen, 'reactive');
  if (!alert && ear.wasAlert) pingEarpiece(session, TOFU_REACT.lost, 'reactive');
  ear.wasAlert = alert;
  if (session.cast.some((actor) => actor.disguiseBlown)) once(session, 'blown', TOFU_REACT.disguiseBlown, 'reactive');
  const film = session.film ?? ruby.film;
  if (typeof film === 'number' && film <= 2 && !ear.filmWarned) {
    ear.filmWarned = true;
    pingEarpiece(session, TOFU_REACT.film, 'reactive');
  }
  const required = (world.evidence || []).filter((item) => item.required);
  const got = session.evidence || session.album || {};
  if (required.length && required.every((item) => got[item.id]) && !ear.evidenceSaid) {
    ear.evidenceSaid = true;
    pingEarpiece(session, TOFU_REACT.evidence, 'story');
  }
  for (const masker of session.hearing?.maskers || []) {
    const was = !!ear.maskWas[masker.id];
    if (masker.active && !was) {
      if (masker.kind === 'piano') pingEarpiece(session, TOFU_WORLD.piano, 'story');
      if (masker.kind === 'dishwasher') pingEarpiece(session, TOFU_WORLD.dishwasher, 'story');
      if (masker.kind === 'karaoke') pingEarpiece(session, TOFU_WORLD.chorus, 'story');
    }
    ear.maskWas[masker.id] = !!masker.active;
  }
  const marge = session.cast.find((actor) => actor.id === 'marge' || actor.look === 'marge');
  if (marge && Math.hypot(marge.x - ruby.x, marge.y - ruby.y) < 8) once(session, 'marge', TOFU_WORLD.marge, 'story');
  if (world.exit && Math.hypot(ruby.x - (world.exit.col + 0.5), ruby.y - (world.exit.row + 0.5)) < 1.15) {
    const done = !required.length || required.every((item) => got[item.id]);
    if (!done) once(session, 'rent', TOFU_WORLD.noEvidence, 'story');
  }
  if (ruby.disguised) once(session, 'grape', TOFU_WORLD.grape, 'story');
  if (session.earPing) {
    pingEarpiece(session, session.earPing.text, session.earPing.kind || 'story');
    session.earPing = null;
  }
}

export function updateEarpiece(session, world, input, dt) {
  const ear = session.earpiece;
  if (!ear || session.reviewHold) return;
  if (!ear.fired.boot) {
    ear.fired.boot = true;
    for (const text of ear.intro) pingEarpiece(session, text, 'story');
    if (world.id === 5) pingEarpiece(session, BUG_INTRO, 'story');
    if (world.id === 1) once(session, 'start', TUTORIAL.start, 'tutorial');
  }
  lesson(session, world, input);
  reactive(session, world, input);
  advance(ear, dt);
}

function openNear(world, x, y) {
  const cell = cellAt(world.tiles, Math.floor(x), Math.floor(y));
  return !!(cell && !cell.blocksMove && cell.kind !== 'water');
}

/** Freeze one bubble and one subtitle so the phase review shows both. */
export function presentReviewVoices(session, world) {
  const card = {
    1: { id: 'gus', who: 'GUS', text: "Seven across: 'sneaky'… S-N-E-…", tofu: TUTORIAL.gus },
    2: { id: 'brenda', who: 'BRENDA', text: "I'm not here. I'm a fern. Ferns don't get married.", tofu: LEVELS[2].intro[0].text },
    3: { id: 'anton', who: 'CHEF', text: 'WHO TOUCHED MY SOUFFLÉ? I will find you and I will… make you a very nice dinner, but ANGRILY.', tofu: TOFU_WORLD.dishwasher },
    4: { id: 'bach-1', who: 'BACHELORETTES', text: '♪ Total eclipse of the bar-t ♪', tofu: TOFU_WORLD.chorus },
    5: { id: 'hollis', who: 'MR. HOLLIS', text: 'Mother, the geese are in the stock market again…', tofu: BUG_INTRO },
    6: { id: 'richard', who: 'RICHARD', text: 'Should I read it first? Nah. Trust is pawsome.', tofu: LEVELS[6].intro[0].text },
  }[world.id] || { id: 'gus', who: 'GUS', text: 'Nothing ever happens in P2.', tofu: TUTORIAL.start };
  if (session.pose === 'photo' || session.pose === 'shot') {
    if (!session.earpiece) session.earpiece = createEarpiece(world);
    session.earpiece.current = { text: card.tofu, kind: 'story', life: 90 };
    session.earpiece.queue = [];
    return;
  }
  let actor = session.cast.find((item) => item.id === card.id)
    || session.cast.find((item) => item.role === 'npc')
    || session.cast.find((item) => item.role === 'guard');
  if (!actor) return;
  let spot = { x: actor.x, y: actor.y };
  if (!session.camera?.lockedOverview) {
    const ruby = session.ruby;
    const spots = [[1.7, 0.15], [-1.7, 0.15], [0.3, 1.55], [0.3, -1.55], [2.2, 1.1]];
    for (const [dx, dy] of spots) {
      if (openNear(world, ruby.x + dx, ruby.y + dy)) {
        spot = { x: ruby.x + dx, y: ruby.y + dy };
        break;
      }
    }
  }
  actor.x = spot.x;
  actor.y = spot.y;
  actor.prevX = spot.x;
  actor.prevY = spot.y;
  actor.bark = card.text;
  actor.barkWho = card.who;
  actor.barkLife = 40;
  actor.moving = false;
  session.reviewHold = { id: actor.id, who: card.who, text: card.text, x: spot.x, y: spot.y };
  if (!session.earpiece) session.earpiece = createEarpiece(world);
  session.earpiece.current = { text: card.tofu, kind: 'story', life: 90 };
  session.earpiece.queue = [];
}

function wrapTwo(ctx, text, max) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  let cut = false;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = word;
      if (lines.length === 2) {
        cut = true;
        break;
      }
    } else line = next;
  }
  if (!cut && line && lines.length < 2) lines.push(line);
  if (cut && lines[1]) {
    let last = lines[1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > max) last = last.slice(0, -1);
    lines[1] = `${last}…`;
  }
  return lines.slice(0, 2);
}

/** Bottom-left chip above the hint bar. Null when Tofu is quiet. */
export function layoutEarpiece(ctx, session) {
  const line = session?.earpiece?.current;
  if (!line?.text) return null;
  ctx.save();
  ctx.font = '600 15px Segoe UI, sans-serif';
  const inner = 492;
  const lines = wrapTwo(ctx, line.text, inner);
  const textW = Math.max(120, ...lines.map((item) => ctx.measureText(item).width));
  const w = Math.min(560, 64 + textW);
  const h = 14 + 14 + lines.length * 18;
  const x = 12;
  const y = CONFIG.logicalHeight - CONFIG.hudBottom - 8 - h;
  ctx.restore();
  const age = line.age == null ? 1 : line.age;
  const fadeIn = Math.min(1, age / 0.24);
  const fadeOut = Math.min(1, Math.max(0, line.life) / 0.35);
  return { x, y, w, h, lines, alpha: Math.max(0, Math.min(fadeIn, fadeOut)) };
}

/** Earpiece subtitle. Two lines, its own slot, never covering the hint bar. */
export function drawEarpiece(ctx, session) {
  const box = layoutEarpiece(ctx, session);
  if (!box) return;
  if (session.earpiece) session.earpiece.box = box;
  const { x, y, w, h, lines } = box;
  ctx.save();
  ctx.globalAlpha = box.alpha;
  ctx.fillStyle = 'rgba(6, 18, 14, 0.92)';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(125, 255, 168, 0.85)';
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 5, y + 5, 40, h - 10, 7);
  ctx.clip();
  paintPortrait(ctx, 'tofu', x + 2, y - 2, 48, h + 8);
  ctx.restore();
  ctx.fillStyle = '#7dffa8';
  ctx.font = '700 10px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('TOFU', x + 52, y + 6);
  ctx.fillStyle = '#f6fff8';
  ctx.font = '600 15px Segoe UI, sans-serif';
  lines.forEach((text, index) => ctx.fillText(text, x + 52, y + 20 + index * 18));
  ctx.restore();
}
