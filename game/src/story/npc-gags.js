/** Slapstick hotel people: veil, sudoku nap, soufflé, trolley, karaoke, geese. */

import { CONFIG } from '../config.js';
import { cellAt } from '../world/tile-grid.js';
import { GUARD_BARKS, NPC_LINES, TOFU_WORLD, pickFresh } from './dialogue-script.js';

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

function speak(actor, text, who, life = 3.4) {
  if (!actor || !text) return;
  actor.sinceSaid = actor.sinceSaid || 0;
  if (actor.bark === text && actor.barkLife > 0.35) return;
  if (actor.lastSaid === text && actor.sinceSaid < 9) return;
  actor.bark = text;
  actor.barkWho = who || String(actor.name || actor.id || '').toUpperCase();
  actor.barkLife = life;
  actor.lastSaid = text;
  actor.sinceSaid = 0;
}

function sayFresh(actor, pool, who) {
  if (!actor || actor.barkLife > 0.4) return;
  const pick = pickFresh(pool, (actor.barkN || 0) + 1 + (actor.x || 0), actor.lastBark ?? -1);
  actor.lastBark = pick.index;
  actor.barkN = (actor.barkN || 0) + 1;
  speak(actor, pick.text, who, 2.6);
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
    speak(dancer, NPC_LINES.bachelorettes, 'BACHELORETTES', 2.2);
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
  speak(hollis, NPC_LINES.hollis, 'MR. HOLLIS', 2.8);
  for (const guard of session.cast) {
    if (guard.mind !== 'guard' || guard.reports === false) continue;
    if (Math.hypot(guard.x - hollis.x, guard.y - hollis.y) > 0.72) continue;
    const key = guard.id;
    if ((session.gags.bumped[key] || 0) > 0) continue;
    session.gags.bumped[key] = 8;
    speak(hollis, NPC_LINES.hollis, 'MR. HOLLIS', 2.4);
    speak(guard, NPC_LINES.hollisBump, 'GUARD', 2.6);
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
    if (brenda.veil) speak(brenda, NPC_LINES.brenda, 'BRENDA', 3.2);
  }

  const gus = byId(session, 'gus');
  if (gus) {
    gus.asleep = (time % 60) > 55;
    if (gus.asleep) speak(gus, 'Zzz', 'GUS', 1.4);
    else if (due(gus, time, 9, 'sudoku')) sayFresh(gus, GUARD_BARKS.gus, 'GUS');
  }

  const chef = byId(session, 'anton');
  if (chef && due(chef, time, 11, 'souffle')) speak(chef, NPC_LINES.chef, 'CHEF ANTON', 3.6);

  const pierre = byId(session, 'pierre');
  if (pierre && Math.hypot(pierre.x - ruby.x, pierre.y - ruby.y) < 2.3) {
    speak(pierre, NPC_LINES.pierre, 'PIERRE', 2.4);
  }

  const pianist = byId(session, 'pianist');
  const pianoOn = (session.hearing?.maskers || []).some((masker) => masker.kind === 'piano' && masker.active);
  if (pianist && pianoOn && due(pianist, time, 12, 'nocturne')) speak(pianist, NPC_LINES.pianist, 'PIANIST', 3);

  for (const actor of session.cast) {
    if (actor.kind === 'bachelorette' || actor.type === 'bachelorette' || actor.id?.startsWith('bach')) {
      if (actor.id !== 'bach-3') {
        dance(actor, time + (actor.routeIndex || 0));
        if (due(actor, time, 8, 'lyric')) speak(actor, NPC_LINES.bachelorettes, 'BACHELORETTES', 2.2);
      }
    }
  }
  updateFall(session, world, dt, time);
  updateHollis(session);

  const mouse = byId(session, 'mouse');
  const moose = byId(session, 'moose');
  if (mouse && world.id === 4 && due(mouse, time, 14, 'duck')) speak(mouse, NPC_LINES.mouse, 'MOUSE', 3);
  if (moose && world.id === 4 && due(moose, time, 14, 'duck')) speak(moose, NPC_LINES.moose, 'MOOSE', 2.2);

  const marge = byId(session, 'marge');
  if (marge && marge.state === 'PATROL' && due(marge, time, 16, 'spot')) speak(marge, NPC_LINES.marge, 'MARGE', 2.8);
  if (world.id === 6 && (session.alertLevel || 0) >= 2 && marge) speak(marge, NPC_LINES.margeLock, 'MARGE', 3);

  const nico = byId(session, 'nico');
  if (nico && Math.hypot(nico.x - ruby.x, nico.y - ruby.y) < 3.2) speak(nico, NPC_LINES.nico, 'NICO', 2.6);
  const countess = byId(session, 'countess');
  if (countess && world.id === 6 && due(countess, time, 18, 'phone')) speak(countess, NPC_LINES.countessPhone, 'COUNTESS', 3.2);
  const richard = byId(session, 'richard');
  if (richard && world.id === 6 && due(richard, time, 16, 'pawsome')) speak(richard, NPC_LINES.richardTrust, 'RICHARD', 3);

  for (const guard of session.cast) {
    if (guard.mind !== 'guard' || guard.barkLife > 0.2) continue;
    if (guard.state !== 'PATROL' && guard.state !== 'RETURN') continue;
    if (guard.id === 'gus' || guard.id === 'anton' || guard.id === 'marge') continue;
    if (!due(guard, time, 10, 'idle')) continue;
    sayFresh(guard, GUARD_BARKS.patrol, guard.name);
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
  const playX = CONFIG.logicalWidth / 2;
  const playY = CONFIG.hudTop + (CONFIG.rows * CONFIG.tileSize) / 2;
  if (!cam) return { x: wx, y: wy };
  return {
    x: (wx - cam.x) * cam.zoom + playX,
    y: (wy - cam.y) * cam.zoom + playY,
  };
}

/** Rounded speech bubbles in screen space so zoom does not fling them off the head. */
export function drawSpeechBubbles(ctx, session) {
  if (!session?.cast) return;
  const zoom = session.camera?.zoom || 1;
  const placed = [];
  ctx.save();
  ctx.font = '700 13px Segoe UI, sans-serif';
  ctx.textBaseline = 'middle';
  for (const actor of session.cast) {
    if (!actor.bark || actor.barkLife <= 0 || actor.px == null) continue;
    const lines = wrapTwo(ctx, actor.bark, 340);
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const w = Math.min(372, Math.max(64, widest + 22));
    const h = lines.length > 1 ? 40 : 26;
    const head = toScreen(session.camera, actor.px, actor.py);
    const onScreen = head.x > -24 && head.x < CONFIG.logicalWidth + 24
      && head.y > CONFIG.hudTop - 24 && head.y < CONFIG.logicalHeight - 24;
    if (!onScreen) continue;
    let x = head.x - w / 2;
    let y = head.y - 18 * zoom - h;
    let below = false;
    if (y < CONFIG.hudTop + 6) {
      below = true;
      y = head.y + 16 * zoom;
    }
    x = Math.max(8, Math.min(CONFIG.logicalWidth - w - 8, x));
    y = Math.max(CONFIG.hudTop + 4, Math.min(CONFIG.logicalHeight - CONFIG.hudBottom - h - 6, y));
    for (let nudge = 0; nudge < 4; nudge += 1) {
      const hit = placed.some((box) => x < box.x + box.w && x + w > box.x && y < box.y + box.h && y + h > box.y);
      if (!hit) break;
      y = Math.max(CONFIG.hudTop + 4, y - h - 6);
    }
    placed.push({ x, y, w, h });
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 3, w, h, 9);
    ctx.fill();
    ctx.fillStyle = actor.mind === 'guard' ? '#f3efe4' : '#fffaf1';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 9);
    ctx.fill();
    const tip = Math.max(x + 14, Math.min(x + w - 14, head.x));
    ctx.fillStyle = '#1a120e';
    ctx.beginPath();
    if (below) {
      ctx.moveTo(tip - 6, y + 0.5);
      ctx.lineTo(tip + 6, y + 0.5);
      ctx.lineTo(tip, y - 8);
    } else {
      ctx.moveTo(tip - 6, y + h - 0.5);
      ctx.lineTo(tip + 6, y + h - 0.5);
      ctx.lineTo(tip, y + h + 8);
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 24, 18, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 9);
    ctx.stroke();
    ctx.fillStyle = '#24160f';
    ctx.textAlign = 'center';
    lines.forEach((line, index) => {
      const cy = y + (lines.length === 1 ? h / 2 : 12 + index * 15);
      ctx.fillText(line, x + w / 2, cy);
    });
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
