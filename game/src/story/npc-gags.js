/** Slapstick hotel people: veil, sudoku nap, soufflé, trolley, karaoke, geese. */

import { CONFIG } from '../config.js';
import { worldToScreen } from '../render/follow-camera.js';
import { playfield } from '../render/playfield.js';
import { cellAt } from '../world/tile-grid.js';
import { hudBlockRects } from '../ui/hud-camera-overlay.js';
import { coverSloganRect } from '../ui/ui-theme.js';
import { layoutEarpiece } from './earpiece-tofu.js';
import { GUARD_BARKS, NPC_LINES, TOFU_WORLD, barkBlocked, pickBarkLine, rememberBark } from './dialogue-script.js';

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

function speak(actor, text, who, life = 3.4, session) {
  if (!actor || !text) return;
  actor.sinceSaid = actor.sinceSaid || 0;
  if (actor.bark === text && actor.barkLife > 0.35) return;
  if (barkBlocked(session, text)) return;
  if (actor.lastSaid === text && actor.sinceSaid < 30) return;
  actor.bark = text;
  actor.barkWho = who || String(actor.name || actor.id || '').toUpperCase();
  actor.barkLife = life;
  actor.lastSaid = text;
  actor.sinceSaid = 0;
  rememberBark(session, text);
}

function sayFresh(actor, pool, who, session) {
  if (!actor || actor.barkLife > 0.4) return;
  const pick = pickBarkLine(pool, session?.levelId, (actor.barkN || 0) + 1 + (actor.x || 0), actor.lastBarkText, session);
  if (!pick.text) return;
  actor.lastBarkText = pick.text;
  actor.barkN = (actor.barkN || 0) + 1;
  speak(actor, pick.text, who, 2.6, session);
}

function due(actor, time, every, slot) {
  const key = slot || 'nextLine';
  if (actor[key] == null) actor[key] = time + ((actor.x || 1) % every);
  if (time < actor[key]) return false;
  actor[key] = time + every;
  return true;
}

function byId(session, id) {
  return session.cast.find((actor) => actor.id === id);
}

function holdLook(guard, x, y, seconds) {
  if (!guard || guard.state === 'ALERT') return;
  guard.lookHold = Math.max(guard.lookHold || 0, seconds);
  guard.lookX = x;
  guard.lookY = y;
}

function homeOf(actor) {
  if (!actor.home) actor.home = { x: actor.x, y: actor.y };
  return actor.home;
}

function dance(actor, time) {
  const home = homeOf(actor);
  const spin = time * 1.7 + (actor.walkPhase || 0);
  actor.x = home.x + Math.sin(spin) * 0.28;
  actor.y = home.y + Math.cos(spin * 0.8) * 0.18;
  actor.facing = spin;
  actor.moving = true;
  actor.walkPhase += 0.18;
}

function stepToward(actor, world, tx, ty, dt, speed) {
  const dx = tx - actor.x;
  const dy = ty - actor.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.08) {
    actor.moving = false;
    return true;
  }
  const step = Math.min(dist, speed * dt);
  const nx = actor.x + (dx / dist) * step;
  const ny = actor.y + (dy / dist) * step;
  const cell = cellAt(world.tiles, Math.floor(nx), Math.floor(ny));
  actor.x = nx;
  actor.y = ny;
  actor.facing = Math.atan2(dy, dx);
  actor.moving = true;
  actor.walkPhase += dt * 8;
  actor.inWater = cell?.kind === 'water';
  return false;
}

function splashGuards(session, x, y) {
  for (const guard of session.cast) {
    if (guard.mind !== 'guard') continue;
    holdLook(guard, x, y, 2.2);
  }
  session.earPing = { text: TOFU_WORLD.splash, kind: 'story' };
}

function updateFall(session, world, dt, time) {
  const dancer = byId(session, 'bach-3');
  if (!dancer) return;
  const gags = session.gags;
  const period = 60;
  const phase = time % period;
  if (phase < period - 5) {
    if (gags.falling) {
      const home = homeOf(dancer);
      const back = stepToward(dancer, world, home.x, home.y, dt, 1.6);
      if (back) gags.falling = false;
    } else dance(dancer, time);
    return;
  }
  if (!gags.falling) {
    gags.falling = true;
    gags.splashed = false;
    speak(dancer, NPC_LINES.bachelorettes, 'BACHELORETTES', 2.2, session);
  }
  const wet = stepToward(dancer, world, 8.4, 11.4, dt, 2.4);
  if (wet && !gags.splashed) {
    gags.splashed = true;
    dancer.inWater = true;
    session.splash = { x: dancer.x, y: dancer.y, life: 1.1 };
    splashGuards(session, dancer.x, dancer.y);
  }
}

function updateHollis(session) {
  const hollis = byId(session, 'hollis');
  if (!hollis) return;
  speak(hollis, NPC_LINES.hollis, 'MR. HOLLIS', 2.8, session);
  for (const guard of session.cast) {
    if (guard.mind !== 'guard' || guard.reports === false) continue;
    if (Math.hypot(guard.x - hollis.x, guard.y - hollis.y) > 0.72) continue;
    const key = guard.id;
    if ((session.gags.bumped[key] || 0) > 0) continue;
    session.gags.bumped[key] = 8;
    speak(hollis, NPC_LINES.hollis, 'MR. HOLLIS', 2.4, session);
    speak(guard, NPC_LINES.hollisBump, 'GUARD', 2.6, session);
    const away = Math.atan2(hollis.y - guard.y, hollis.x - guard.x) + Math.PI;
    guard.facing = away;
    guard.baseFacing = away;
    holdLook(guard, guard.x + Math.cos(away), guard.y + Math.sin(away), 3);
  }
}

function pinReview(session) {
  const hold = session.reviewHold;
  if (!hold) return false;
  const actor = byId(session, hold.id);
  if (!actor) return true;
  actor.x = hold.x;
  actor.y = hold.y;
  actor.prevX = hold.x;
  actor.prevY = hold.y;
  actor.moving = false;
  actor.bark = hold.text;
  actor.barkWho = hold.who;
  actor.barkLife = 4;
  actor.facing = Math.atan2(session.ruby.y - actor.y, session.ruby.x - actor.x);
  return true;
}

/** Veil, nap, chef, bellhop, dancers, sleepwalker and idle guard barks. */
export function updateNpcGags(session, world, dt) {
  if (!session.gags) session.gags = { bumped: {}, falling: false, splashed: false };
  for (const actor of session.cast) {
    actor.sinceSaid = (actor.sinceSaid || 0) + dt;
    if (actor.mind !== 'guard' && actor.barkLife > 0) actor.barkLife -= dt;
  }
  for (const key of Object.keys(session.gags.bumped)) {
    session.gags.bumped[key] -= dt;
    if (session.gags.bumped[key] <= 0) delete session.gags.bumped[key];
  }
  if (session.splash) {
    session.splash.life -= dt;
    if (session.splash.life <= 0) session.splash = null;
  }
  if (pinReview(session)) {
    applyLooks(session, dt);
    return;
  }
  const time = session.time || 0;
  const ruby = session.ruby;

  const brenda = byId(session, 'brenda');
  if (brenda) {
    brenda.veil = (time % 30) < 4;
    if (brenda.veil) speak(brenda, NPC_LINES.brenda, 'BRENDA', 3.2, session);
  }

  const gus = byId(session, 'gus');
  if (gus) {
    gus.asleep = (time % 60) > 55;
    if (gus.asleep) speak(gus, 'Zzz', 'GUS', 1.4, session);
    else if (due(gus, time, 9, 'sudoku')) sayFresh(gus, GUARD_BARKS.gus, 'GUS', session);
  }

  const chef = byId(session, 'anton');
  if (chef && due(chef, time, 11, 'souffle')) speak(chef, NPC_LINES.chef, 'CHEF ANTON', 3.6, session);

  const pierre = byId(session, 'pierre');
  if (pierre && Math.hypot(pierre.x - ruby.x, pierre.y - ruby.y) < 2.3) {
    speak(pierre, NPC_LINES.pierre, 'PIERRE', 2.4, session);
  }

  const pianist = byId(session, 'pianist');
  const pianoOn = (session.hearing?.maskers || []).some((masker) => masker.kind === 'piano' && masker.active);
  if (pianist && pianoOn && due(pianist, time, 12, 'nocturne')) speak(pianist, NPC_LINES.pianist, 'PIANIST', 3, session);

  for (const actor of session.cast) {
    if (actor.kind === 'bachelorette' || actor.type === 'bachelorette' || actor.id?.startsWith('bach')) {
      if (actor.id !== 'bach-3') {
        dance(actor, time + (actor.routeIndex || 0));
        if (due(actor, time, 8, 'lyric')) speak(actor, NPC_LINES.bachelorettes, 'BACHELORETTES', 2.2, session);
      }
    }
  }
  updateFall(session, world, dt, time);
  updateHollis(session);

  const mouse = byId(session, 'mouse');
  const moose = byId(session, 'moose');
  if (mouse && world.id === 4 && due(mouse, time, 14, 'duck')) speak(mouse, NPC_LINES.mouse, 'MOUSE', 3, session);
  if (moose && world.id === 4 && due(moose, time, 14, 'duck')) speak(moose, NPC_LINES.moose, 'MOOSE', 2.2, session);

  const marge = byId(session, 'marge');
  if (marge && marge.state === 'PATROL' && due(marge, time, 16, 'spot')) speak(marge, NPC_LINES.marge, 'MARGE', 2.8, session);
  if (world.id === 6 && (session.alertLevel || 0) >= 2 && marge) speak(marge, NPC_LINES.margeLock, 'MARGE', 3, session);

  const nico = byId(session, 'nico');
  if (nico && Math.hypot(nico.x - ruby.x, nico.y - ruby.y) < 3.2) speak(nico, NPC_LINES.nico, 'NICO', 2.6, session);
  const countess = byId(session, 'countess');
  if (countess && world.id === 6 && due(countess, time, 18, 'phone')) speak(countess, NPC_LINES.countessPhone, 'COUNTESS', 3.2, session);
  const richard = byId(session, 'richard');
  if (richard && world.id === 6 && due(richard, time, 16, 'pawsome')) speak(richard, NPC_LINES.richardTrust, 'RICHARD', 3, session);

  for (const guard of session.cast) {
    if (guard.mind !== 'guard' || guard.barkLife > 0.2) continue;
    if (guard.state !== 'PATROL' && guard.state !== 'RETURN') continue;
    if (guard.id === 'gus' || guard.id === 'anton' || guard.id === 'marge') continue;
    if (!due(guard, time, 10, 'idle')) continue;
    sayFresh(guard, GUARD_BARKS.patrol, guard.name, session);
  }
  applyLooks(session, dt);
}

function applyLooks(session, dt) {
  for (const guard of session.cast) {
    if (!guard.lookHold) continue;
    guard.lookHold = Math.max(0, guard.lookHold - dt);
    if (guard.state === 'ALERT') continue;
    const angle = Math.atan2(guard.lookY - guard.y, guard.lookX - guard.x);
    guard.facing = angle;
    guard.baseFacing = angle;
  }
}

function wrapTwo(ctx, text, max) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  let spilled = false;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = word;
      if (lines.length === 2) {
        spilled = true;
        break;
      }
    } else line = next;
  }
  if (lines.length < 2 && line) lines.push(line);
  else if (spilled && lines[1]) lines[1] = `${lines[1].replace(/…$/, '')}…`;
  return lines.slice(0, 2);
}

function toScreen(cam, wx, wy) {
  return worldToScreen(cam, wx, wy);
}

function boxesOverlap(a, b, pad = 8) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
}

function bubbleRank(actor, session) {
  if (session.reviewHold?.id === actor.id) return 0;
  if (actor.role === 'npc' || actor.role === 'target') return 1;
  if (actor.state === 'ALERT' || actor.state === 'SUSPICIOUS') return 2;
  return 3;
}

function chipRects(session) {
  const rects = [];
  const add = (wx, wy, ww, wh) => {
    const head = toScreen(session.camera, wx, wy);
    rects.push({
      x: head.x - ww / 2,
      y: head.y - wh / 2,
      w: ww,
      h: wh,
    });
  };
  const ruby = session.ruby;
  if (ruby?.px != null && (session.hearing?.masked || 0) > 0.04) add(ruby.px, ruby.py - 46, 128, 36);
  if (ruby?.px != null && (ruby.shadowChip || 0) > 0.2) add(ruby.px, ruby.py - 30, 96, 22);
  for (const spot of session.hiding?.spots || []) {
    if (!spot.occupied || (session.hiding.chip || 0) < 0.2) continue;
    add(spot.col * S + 16, TOP + spot.row * S - 8, 90, 22);
  }
  for (const cam of session.cameras || []) {
    const x = cam.col * S + S / 2;
    const y = TOP + cam.row * S + S / 2 - 14;
    add(x, y, 52, 16);
  }
  return rects;
}

/** Character bodies are solid: a bubble never sits on Ruby, a target, or its speaker. */
function bodyRects(session) {
  const cam = session.camera;
  const rects = [];
  const people = [session.ruby, ...(session.cast || [])];
  for (const actor of people) {
    if (!actor || actor.px == null) continue;
    const feet = toScreen(cam, actor.px, actor.py);
    const crown = toScreen(cam, actor.px, actor.py - 50);
    const side = toScreen(cam, actor.px + 16, actor.py);
    const half = Math.max(22, Math.abs(side.x - feet.x) + 4);
    const top = Math.min(feet.y, crown.y) - 4;
    const bottom = Math.max(feet.y, crown.y) + 8;
    rects.push({
      owner: actor.id,
      x: feet.x - half,
      y: top,
      w: half * 2,
      h: bottom - top,
    });
  }
  return rects;
}

function clampBubble(box) {
  const view = playfield().view;
  const minX = view.x + 8;
  const maxX = view.x + view.w - 8 - box.w;
  const minY = view.y + 8;
  const maxY = view.y + view.h - 8 - box.h;
  if (maxX < minX || maxY < minY) return false;
  box.x = Math.max(minX, Math.min(maxX, box.x));
  box.y = Math.max(minY, Math.min(maxY, box.y));
  return true;
}

function placeBubble(head, w, h, blockers) {
  const anchors = [
    [-w / 2, -h - 10],
    [-w - 16, -h - 4],
    [16, -h - 4],
    [-w - 16, -h / 2],
    [16, -h / 2],
    [-w / 2 - 70, -h - 10],
    [-w / 2 + 70, -h - 10],
    [-w - 16, 12],
    [16, 12],
    [-w / 2, 16],
  ];
  if (head.x > CONFIG.logicalWidth * 0.62) anchors.sort((a, b) => a[0] - b[0]);
  else if (head.x < CONFIG.logicalWidth * 0.38) anchors.sort((a, b) => b[0] - a[0]);
  const tryBox = (x, y) => {
    const box = { x, y, w, h };
    if (!clampBubble(box)) return null;
    if (blockers.some((rect) => boxesOverlap(box, rect, 12))) return null;
    return box;
  };
  for (const [dx, dy] of anchors) {
    const box = tryBox(head.x + dx, head.y + dy);
    if (box) return box;
  }
  for (let ring = 1; ring <= 5; ring += 1) {
    for (let step = 0; step < 8; step += 1) {
      const angle = (step / 8) * Math.PI * 2;
      const box = tryBox(
        head.x - w / 2 + Math.cos(angle) * ring * 36,
        head.y - h - 10 + Math.sin(angle) * ring * 28,
      );
      if (box) return box;
    }
  }
  return null;
}

function drawTail(ctx, box, head, fill) {
  const dx = head.x - (box.x + box.w / 2);
  const dy = head.y - (box.y + box.h / 2);
  ctx.fillStyle = fill;
  ctx.beginPath();
  if (Math.abs(dy) >= Math.abs(dx)) {
    const y = dy > 0 ? box.y + box.h : box.y;
    const dir = dy > 0 ? 1 : -1;
    const x = Math.max(box.x + 12, Math.min(box.x + box.w - 12, head.x));
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + 6, y);
    ctx.lineTo(x, y + dir * 6);
  } else {
    const x = dx > 0 ? box.x + box.w : box.x;
    const dir = dx > 0 ? 1 : -1;
    const y = Math.max(box.y + 8, Math.min(box.y + box.h - 8, head.y));
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x, y + 5);
    ctx.lineTo(x + dir * 6, y);
  }
  ctx.closePath();
  ctx.fill();
}

/** At most three bubbles. They dodge the HUD, chips, and each other. */
export function drawSpeechBubbles(ctx, session) {
  if (!session?.cast) return;
  session.speechBoxes = [];
  const blockers = hudBlockRects(session);
  const ear = layoutEarpiece(ctx, session);
  if (ear) blockers.push(ear);
  blockers.push(...chipRects(session));
  const slogan = coverSloganRect();
  if (slogan) blockers.push(slogan);
  for (const rect of session.breakerCallouts || []) blockers.push(rect);
  for (const rect of session.placedLabelRects || []) blockers.push(rect);
  const bodies = bodyRects(session);
  const talkers = session.cast
    .filter((actor) => actor.bark && actor.barkLife > 0 && actor.px != null)
    .sort((a, b) => bubbleRank(a, session) - bubbleRank(b, session) || (b.barkLife - a.barkLife));
  ctx.save();
  ctx.font = '800 14px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  let shown = 0;
  for (const actor of talkers) {
    if (shown >= 3) break;
    if (actor.barkLife < 0.8 && session.reviewHold?.id !== actor.id) continue;
    const lines = wrapTwo(ctx, actor.bark, 220);
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const w = Math.min(280, Math.max(84, widest + 22));
    const h = lines.length > 1 ? 48 : 32;
    const head = toScreen(session.camera, actor.px, actor.py - 48);
    const near = head.x > -120 && head.x < CONFIG.logicalWidth + 120
      && head.y > CONFIG.hudTop - 80 && head.y < CONFIG.logicalHeight + 40;
    if (!near) continue;
    const held = session.reviewHold?.id === actor.id;
    let box = placeBubble(head, w, h, blockers.concat(bodies));
    if (!box && held) {
      const body = bodies.find((rect) => rect.owner === actor.id);
      const fallback = {
        x: body ? body.x + body.w + 8 : head.x + 20,
        y: body ? body.y : head.y - h - 8,
        w,
        h,
      };
      if (clampBubble(fallback) && !bodies.some((rect) => boxesOverlap(fallback, rect, 6))) box = fallback;
    }
    if (!box) continue;
    blockers.push(box);
    session.speechBoxes.push(box);
    shown += 1;
    const fade = Math.min(1, actor.barkLife / 0.35);
    ctx.globalAlpha = fade;
    const fill = actor.mind === 'guard' ? '#f3efe4' : '#fffaf1';
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.roundRect(box.x + 2, box.y + 3, w, h, 8);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, w, h, 8);
    ctx.fill();
    drawTail(ctx, box, head, fill);
    ctx.strokeStyle = '#1b1220';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, w, h, 8);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(box.x + 6, box.y + 3, w - 12, h - 6, 6);
    ctx.clip();
    ctx.fillStyle = '#24160f';
    ctx.textAlign = 'center';
    lines.forEach((line, index) => {
      const cy = box.y + (lines.length === 1 ? h / 2 : 15 + index * 18);
      ctx.fillText(line, box.x + w / 2, cy);
    });
    ctx.restore();
  }
  ctx.restore();
}

/** Veil puff, Zzz, Pierre's trolley and the pool splash. Drawn over the people. */
export function drawNpcGags(ctx, session, time) {
  if (!session) return;
  const brenda = byId(session, 'brenda');
  if (brenda?.veil && brenda.px != null) {
    ctx.save();
    ctx.translate(brenda.px, brenda.py - 16);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.beginPath();
    ctx.ellipse(0, -8, 14, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(0, 10, 8, 2);
    ctx.stroke();
    ctx.restore();
  }
  const gus = byId(session, 'gus');
  if (gus?.asleep && gus.px != null) {
    ctx.save();
    ctx.fillStyle = '#f7f1e6';
    ctx.font = '700 13px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    const bob = Math.sin(time * 3) * 3;
    ctx.fillText('Z', gus.px + 10, gus.py - 28 - bob);
    ctx.globalAlpha = 0.75;
    ctx.fillText('z', gus.px + 20, gus.py - 36 - bob);
    ctx.restore();
  }
  const pierre = byId(session, 'pierre');
  if (pierre?.px != null && !session.reviewHold) {
    const face = pierre.facing || 0;
    const x = pierre.px + Math.cos(face) * 16;
    const y = pierre.py + Math.sin(face) * 16;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(face);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a36a';
    ctx.fillRect(-11, -6, 22, 12);
    ctx.fillStyle = '#6e2438';
    ctx.fillRect(-8, -4, 8, 8);
    ctx.fillStyle = '#24324a';
    ctx.fillRect(1, -4, 8, 8);
    ctx.fillStyle = '#1a120e';
    ctx.beginPath();
    ctx.arc(-7, 7, 2.2, 0, Math.PI * 2);
    ctx.arc(7, 7, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const splash = session.splash;
  if (splash && splash.life > 0) {
    const x = splash.x * S;
    const y = TOP + splash.y * S;
    const grow = (1.1 - splash.life) * 18;
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 250, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 8 + grow, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
