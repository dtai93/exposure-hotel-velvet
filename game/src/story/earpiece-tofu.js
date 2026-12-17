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

function wrap(ctx, text, max) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = word;
      if (lines.length === 2) break;
    } else line = next;
  }
  if (lines.length < 2 && line) lines.push(line);
  return lines.slice(0, 2);
}

/** Earpiece subtitle. Two lines sit fully inside the chip, rising above the bar if needed. */
export function drawEarpiece(ctx, session) {
  const line = session?.earpiece?.current;
  if (!line?.text) return;
  const x = 8;
  ctx.save();
  ctx.font = '600 14px Segoe UI, sans-serif';
  const lines = wrap(ctx, line.text, 540);
  const textW = Math.max(140, ...lines.map((item) => ctx.measureText(item).width));
  const w = Math.min(660, 68 + textW);
  const h = 20 + lines.length * 18;
  const y = CONFIG.logicalHeight - CONFIG.hudBottom - Math.max(0, h - 38);
  ctx.fillStyle = 'rgba(6, 18, 14, 0.94)';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#7dffa8';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, 36, h - 8, 7);
  ctx.clip();
  paintPortrait(ctx, 'tofu', x + 1, y - 4, 44, h + 10);
  ctx.restore();
  ctx.fillStyle = '#7dffa8';
  ctx.font = '700 9px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('TOFU', x + 46, y + 4);
  ctx.fillStyle = '#f6fff8';
  ctx.font = '600 14px Segoe UI, sans-serif';
  lines.forEach((text, index) => ctx.fillText(text, x + 46, y + 18 + index * 17));
  ctx.restore();
}
