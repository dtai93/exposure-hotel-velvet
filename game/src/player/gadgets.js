/** Coins, door bug, keycard slot, fire alarm and Tofu's CCTV loop. */

import { CONFIG } from '../config.js';
import { emitCoinClink } from '../ai/hearing-and-noise.js';
import { loopCamera } from '../ai/cctv-camera.js';
import { screenToWorld } from '../render/follow-camera.js';
import { cellAt } from '../world/tile-grid.js';
import { BUG_CONVERSATION } from '../story/dialogue-script.js';

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;
const MAX_THROW = CONFIG.gadgets.coinMaxTiles;

function stationsOf(world) {
  const found = [];
  for (const row of world.tiles) {
    for (const cell of row) if (cell.char === 'F') found.push({ col: cell.col, row: cell.row });
  }
  if (found.length || !world.exit) return found;
  const seeds = [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [0, -2]];
  for (const [dx, dy] of seeds) {
    const col = world.exit.col + dx;
    const row = world.exit.row + dy;
    const cell = cellAt(world.tiles, col, row);
    if (cell && !cell.blocksMove) return [{ col, row, virtual: true }];
  }
  return [];
}

function pilesOf(world) {
  const piles = [];
  for (const row of world.tiles) {
    for (const cell of row) if (cell.char === '$') piles.push({ col: cell.col, row: cell.row, taken: false });
  }
  return piles;
}

function audioDoors(world) {
  const moment = (world.moments || []).find((item) => item.evidence === 'AUDIO' || item.id === 'audio');
  if (moment?.doors?.length) return moment.doors;
  if (world.id === 5) return [{ col: 23, row: 8 }, { col: 32, row: 12 }];
  return [];
}

export function createGadgets(world) {
  const kit = world.gadgets || {};
  return {
    selected: 'coin',
    coins: kit.coins ?? CONFIG.gadgets.coins,
    bugs: kit.bug ? 1 : 0,
    loops: kit.cameraLoop === false ? 0 : 1,
    flights: [],
    dropped: [],
    planted: [],
    piles: pilesOf(world),
    stations: stationsOf(world),
    audioDoors: audioDoors(world),
    alarmLeft: 0,
    alarmUsed: false,
    alarmAt: null,
    gradePenalty: 0,
    convo: null,
    convoIndex: 0,
    convoHeard: false,
    mouseWas: false,
    hint: '',
  };
}

function aimTile(session, input) {
  const cam = session.camera;
  if (cam) {
    const world = screenToWorld(cam, input.mouse.x, input.mouse.y);
    return { x: world.x / S, y: (world.y - TOP) / S };
  }
  return { x: input.mouse.x / S, y: (input.mouse.y - TOP) / S };
}

function clampThrow(ruby, x, y) {
  let dx = x - ruby.x;
  let dy = y - ruby.y;
  const dist = Math.hypot(dx, dy) || 0.001;
  if (dist > MAX_THROW) {
    dx *= MAX_THROW / dist;
    dy *= MAX_THROW / dist;
  }
  return { x: ruby.x + dx, y: ruby.y + dy, dist: Math.min(dist, MAX_THROW) };
}

function walkable(world, x, y) {
  const cell = cellAt(world.tiles, Math.floor(x), Math.floor(y));
  return !!(cell && !cell.blocksMove && cell.kind !== 'water');
}

function nearestDoor(world, ruby) {
  let best = null;
  let bestD = 1.15;
  for (const row of world.tiles) {
    for (const cell of row) {
      if (cell.kind !== 'door' && cell.kind !== 'keydoor') continue;
      const dist = Math.hypot(ruby.x - cell.col - 0.5, ruby.y - cell.row - 0.5);
      if (dist < bestD) {
        best = cell;
        bestD = dist;
      }
    }
  }
  return best;
}

function isAudioDoor(kit, door) {
  return kit.audioDoors.some((item) => item.col === door.col && item.row === door.row);
}

function rubyUnseen(session) {
  if (session.busted || (session.alertLevel || 0) >= 2) return false;
  return !session.cast.some((actor) => actor.mind === 'guard' && actor.exposed && actor.reports !== false);
}

function throwCoin(session, world, input) {
  const kit = session.gadgets;
  if (kit.coins <= 0) return;
  const aimPoint = aimTile(session, input);
  const aim = clampThrow(session.ruby, aimPoint.x, aimPoint.y);
  let spot = { x: aim.x, y: aim.y };
  if (!walkable(world, spot.x, spot.y)) {
    const ruby = session.ruby;
    for (let t = 0.9; t >= 0.15; t -= 0.1) {
      const x = ruby.x + (spot.x - ruby.x) * t;
      const y = ruby.y + (spot.y - ruby.y) * t;
      if (walkable(world, x, y)) {
        spot = { x, y };
        break;
      }
    }
  }
  kit.coins -= 1;
  kit.flights.push({
    fromX: session.ruby.x, fromY: session.ruby.y,
    x: session.ruby.x, y: session.ruby.y,
    toX: spot.x, toY: spot.y,
    t: 0, dur: 0.42 + Math.min(0.28, aim.dist * 0.04),
    hop: 0, height: 0,
  });
}

function plantBug(session, door) {
  const kit = session.gadgets;
  if (kit.bugs <= 0) return;
  if (kit.planted.some((bug) => bug.col === door.col && bug.row === door.row && bug.life > 0)) return;
  kit.bugs -= 1;
  const bug = {
    col: door.col, row: door.row, life: CONFIG.gadgets.bugSeconds,
    audio: isAudioDoor(kit, door), ghost: [],
  };
  kit.planted.push(bug);
  if (bug.audio) {
    kit.convoIndex = 0;
    kit.convo = { ...BUG_CONVERSATION[0], life: 3.3 };
  }
  session.interact.used = true;
}

function pullAlarm(session, station) {
  const kit = session.gadgets;
  if (kit.alarmUsed) return;
  kit.alarmUsed = true;
  kit.alarmLeft = CONFIG.gadgets.alarmSeconds;
  kit.alarmAt = station;
  kit.gradePenalty = 1;
  session.stats.alarms = (session.stats.alarms || 0) + 1;
  session.stats.loud = true;
  session.interact.used = true;
}

function select(kit, input) {
  if (input.pressed('Digit1')) kit.selected = 'coin';
  if (input.pressed('Digit2') && (kit.bugs > 0 || kit.planted.length)) kit.selected = 'bug';
  if (input.pressed('Digit3')) kit.selected = 'card';
}

function clickCamera(session, input) {
  const kit = session.gadgets;
  const click = input.mouse.left && !kit.mouseWas;
  kit.mouseWas = !!input.mouse.left;
  if (!click || session.ruby.aiming || kit.loops <= 0) return;
  const aim = aimTile(session, input);
  let best = null;
  let bestD = 1.35;
  for (const cam of session.cameras || []) {
    const dist = Math.hypot(cam.x - aim.x, cam.y - aim.y);
    if (dist < bestD) {
      best = cam;
      bestD = dist;
    }
  }
  if (!best) return;
  const frozen = loopCamera(session, best.id);
  if (frozen) kit.loops -= 1;
}

function landCoin(session, coin) {
  emitCoinClink(session, coin.toX, coin.toY);
  let best = null;
  let bestD = CONFIG.noise.coin;
  for (const guard of session.cast) {
    if (guard.mind !== 'guard' || guard.reports === false || guard.state === 'ALERT') continue;
    const dist = Math.hypot(guard.x - coin.toX, guard.y - coin.toY);
    if (dist < bestD) {
      best = guard;
      bestD = dist;
    }
  }
  if (best) {
    best.stimulus = { x: coin.toX, y: coin.toY };
    best.distractUntil = Math.max(best.distractUntil || 0, 4.5);
  }
  session.gadgets.dropped.push({ x: coin.toX, y: coin.toY, life: 5, spin: 0 });
}

function tickFlights(session, dt) {
  const kit = session.gadgets;
  const keep = [];
  for (const coin of kit.flights) {
    coin.t += dt;
    const u = Math.min(1, coin.t / coin.dur);
    coin.x = coin.fromX + (coin.toX - coin.fromX) * u;
    coin.y = coin.fromY + (coin.toY - coin.fromY) * u;
    coin.height = Math.sin(u * Math.PI) * (0.7 + Math.hypot(coin.toX - coin.fromX, coin.toY - coin.fromY) * 0.12);
    if (u < 1) {
      keep.push(coin);
      continue;
    }
    if (coin.hop >= 2) continue;
    coin.hop += 1;
    if (coin.hop === 1) landCoin(session, coin);
    coin.t = 0;
    coin.dur = 0.24 / coin.hop;
    coin.fromX = coin.toX;
    coin.fromY = coin.toY;
    keep.push(coin);
  }
  kit.flights = keep;
  kit.dropped = kit.dropped.filter((coin) => {
    coin.life -= dt;
    coin.spin += dt * 8;
    return coin.life > 0;
  });
}

function ghostFor(cast, bug) {
  let user = null;
  let best = 3;
  for (const actor of cast) {
    if (actor.role === 'player' || !actor.route?.length) continue;
    for (const point of actor.route) {
      const dist = Math.hypot(point.col + 0.5 - bug.col - 0.5, point.row + 0.5 - bug.row - 0.5);
      if (dist < best) {
        best = dist;
        user = actor;
      }
    }
  }
  if (!user) return [];
  const speed = Math.max(0.4, user.speed || 1);
  const points = [];
  let travel = 0;
  let prev = { x: user.x, y: user.y };
  const start = user.routeIndex || 0;
  for (let i = 0; i < Math.min(6, user.route.length); i += 1) {
    const point = user.route[(start + i) % user.route.length];
    const x = point.col + 0.5;
    const y = point.row + 0.5;
    travel += Math.hypot(x - prev.x, y - prev.y);
    points.push({ x, y, eta: travel / speed });
    prev = { x, y };
  }
  return points;
}

function tickBugs(session, dt) {
  const kit = session.gadgets;
  const ruby = session.ruby;
  for (const bug of kit.planted) {
    bug.life -= dt;
    bug.ghost = ghostFor(session.cast, bug);
    if (!bug.audio || kit.convoHeard || bug.life <= 0) continue;
    const near = Math.hypot(ruby.x - bug.col - 0.5, ruby.y - bug.row - 0.5) <= CONFIG.gadgets.bugHearTiles;
    if (!near || !rubyUnseen(session)) continue;
    if (!kit.convo) kit.convo = { ...BUG_CONVERSATION[0], life: 3.3 };
    kit.convo.life -= dt;
    if (kit.convo.life > 0) continue;
    kit.convoIndex += 1;
    if (kit.convoIndex >= BUG_CONVERSATION.length) {
      kit.convoHeard = true;
      kit.convo = null;
      if (session.noteEvidence) session.noteEvidence('AUDIO');
      session.audioEvidence = true;
    } else kit.convo = { ...BUG_CONVERSATION[kit.convoIndex], life: 3.3 };
  }
  kit.planted = kit.planted.filter((bug) => bug.life > 0);
  if (!kit.planted.some((bug) => bug.audio) && !kit.convoHeard) kit.convo = null;
}

function moveEvac(actor, world, dt) {
  const exit = world.exit;
  if (!exit) return;
  const tx = exit.col + 0.5;
  const ty = exit.row + 0.5;
  const dx = tx - actor.x;
  const dy = ty - actor.y;
  const dist = Math.hypot(dx, dy) || 0.001;
  if (dist < 0.25) {
    actor.moving = false;
    return;
  }
  const step = Math.min(dist, 1.25 * dt);
  const nx = actor.x + (dx / dist) * step;
  const ny = actor.y + (dy / dist) * step;
  if (walkable(world, nx, ny) || cellAt(world.tiles, Math.floor(nx), Math.floor(ny))?.kind === 'exit') {
    actor.x = nx;
    actor.y = ny;
    actor.facing = Math.atan2(dy, dx);
    actor.moving = true;
    actor.walkPhase = (actor.walkPhase || 0) + dt * 7;
  }
}

function tickAlarm(session, world, dt) {
  const kit = session.gadgets;
  if (kit.alarmLeft <= 0) {
    for (const actor of session.cast) actor.evac = false;
    return;
  }
  kit.alarmLeft = Math.max(0, kit.alarmLeft - dt);
  const spot = kit.alarmAt;
  for (const actor of session.cast) {
    if (actor.mind === 'guard') {
      actor.evac = false;
      if (!spot || actor.state === 'ALERT' || actor.type === 'seated' || actor.type === 'cctv') continue;
      actor.stimulus = { x: spot.col + 0.5, y: spot.row + 0.5 };
      actor.distractUntil = Math.max(actor.distractUntil || 0, 0.45);
      continue;
    }
    actor.evac = true;
    moveEvac(actor, world, dt);
  }
}

/** Keys, throws, plants, the alarm and the camera click. Call before doors and routes. */
export function updateGadgets(session, input, world, dt) {
  const kit = session.gadgets;
  if (!kit || session.busted) return;
  kit.hint = '';
  select(kit, input);
  const ruby = session.ruby;
  if (input.pressed('KeyQ') && kit.selected !== 'bug') throwCoin(session, world, input);
  if (!session.interact.used && input.pressed('KeyE') && !ruby.hidden) {
    for (const pile of kit.piles) {
      if (pile.taken) continue;
      if (Math.hypot(ruby.x - pile.col - 0.5, ruby.y - pile.row - 0.5) < 0.9) {
        pile.taken = true;
        kit.coins += CONFIG.gadgets.coinPickup;
        session.interact.used = true;
      }
    }
    const station = kit.stations.find((item) => Math.hypot(ruby.x - item.col - 0.5, ruby.y - item.row - 0.5) < 1);
    if (!session.interact.used && station && !kit.alarmUsed) pullAlarm(session, station);
    const door = nearestDoor(world, ruby);
    if (!session.interact.used && door && kit.selected === 'bug' && kit.bugs > 0) plantBug(session, door);
  }
  clickCamera(session, input);
  tickFlights(session, dt);
  tickBugs(session, dt);
  tickAlarm(session, world, dt);
  const door = nearestDoor(world, ruby);
  if (kit.selected === 'bug' && door && kit.bugs > 0) kit.hint = 'E  plant bug';
  else if (kit.stations.some((item) => !kit.alarmUsed && Math.hypot(ruby.x - item.col - 0.5, ruby.y - item.row - 0.5) < 1)) kit.hint = 'E  fire alarm';
  else if (kit.piles.some((item) => !item.taken && Math.hypot(ruby.x - item.col - 0.5, ruby.y - item.row - 0.5) < 0.9)) kit.hint = 'E  coins';
}

function worldPx(x, y) {
  return [x * S, TOP + y * S];
}

function paintCoin(ctx, x, y, lift, spin) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c14a';
  ctx.beginPath();
  ctx.ellipse(x, y - lift, 5.2, 5.2 * (0.45 + Math.abs(Math.cos(spin)) * 0.55), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** Arc preview, flying coins, planted bugs and the ghost route. World space, inside the camera. */
export function drawGadgetWorld(ctx, session, input, time) {
  const kit = session?.gadgets;
  if (!kit) return;
  const ruby = session.ruby;
  if (kit.selected === 'coin' && input?.mouse?.inside && !ruby.aiming && !ruby.hidden) {
    const aim = clampThrow(ruby, aimTile(session, input).x, aimTile(session, input).y);
    ctx.save();
    ctx.strokeStyle = 'rgba(240, 193, 74, 0.9)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const [x0, y0] = worldPx(ruby.x, ruby.y);
    const [x1, y1] = worldPx(aim.x, aim.y);
    const lift = Math.min(70, aim.dist * 16);
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - lift, x1, y1);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255, 220, 120, 0.95)';
    ctx.beginPath();
    ctx.arc(x1, y1, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const coin of kit.flights) {
    const [x, y] = worldPx(coin.x, coin.y);
    paintCoin(ctx, x, y, coin.height * S, coin.t * 18);
  }
  for (const coin of kit.dropped) paintCoin(ctx, ...worldPx(coin.x, coin.y), 0, coin.spin);
  for (const pile of kit.piles) {
    if (pile.taken) continue;
    const [x, y] = worldPx(pile.col + 0.5, pile.row + 0.5);
    paintCoin(ctx, x - 4, y, 0, time);
    paintCoin(ctx, x + 4, y + 2, 0, time + 1);
  }
  for (const station of kit.stations) {
    const [x, y] = worldPx(station.col + 0.5, station.row + 0.5);
    const hot = kit.alarmLeft > 0;
    ctx.fillStyle = hot ? '#ff3048' : '#8d1c28';
    ctx.fillRect(x - 6, y - 8, 12, 16);
    ctx.fillStyle = hot ? '#fff' : '#ffd0d4';
    ctx.fillRect(x - 2, y - 2, 4, 7);
  }
  ctx.save();
  ctx.font = '700 10px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  for (const bug of kit.planted) {
    const [x, y] = worldPx(bug.col + 0.5, bug.row + 0.35);
    ctx.fillStyle = '#142018';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#39f0a0';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80, 255, 180, 0.85)';
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    let prev = null;
    for (const point of bug.ghost) {
      const [px, py] = worldPx(point.x, point.y);
      if (!prev) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      prev = [px, py];
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d8ffe8';
    for (const point of bug.ghost) {
      const [px, py] = worldPx(point.x, point.y);
      ctx.fillText(`${point.eta.toFixed(1)}s`, px, py - 8);
    }
  }
  ctx.restore();
}

/** Gadget slots and the bugged conversation, drawn over the HUD. */
export function drawGadgetHud(ctx, session) {
  const kit = session?.gadgets;
  if (!kit) return;
  const slots = [
    { id: 'coin', key: '1', name: 'COIN', count: `×${kit.coins}` },
    { id: 'bug', key: '2', name: 'BUG', count: kit.bugs > 0 ? '×1' : (kit.planted.length ? 'LIVE' : '—') },
    { id: 'card', key: '3', name: 'CARD', count: session.ruby?.hasKeycard ? 'YES' : '—' },
  ];
  ctx.save();
  ctx.font = '700 11px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  slots.forEach((slot, index) => {
    const x = 760 + index * 112;
    const y = CONFIG.logicalHeight - 40;
    const on = kit.selected === slot.id;
    ctx.fillStyle = on ? 'rgba(228, 194, 122, 0.95)' : 'rgba(20, 14, 16, 0.8)';
    ctx.beginPath();
    ctx.roundRect(x, y, 104, 28, 6);
    ctx.fill();
    ctx.fillStyle = on ? '#1a120c' : '#f6f1e8';
    ctx.fillText(`${slot.key}  ${slot.name}  ${slot.count}`, x + 8, y + 14);
  });
  if (kit.loops > 0 && session.cameras?.length) {
    ctx.fillStyle = '#9be7ff';
    ctx.textAlign = 'right';
    ctx.fillText('CLICK CCTV', 740, CONFIG.logicalHeight - 26);
  }
  if (kit.alarmLeft > 0) {
    ctx.fillStyle = 'rgba(90, 8, 16, 0.92)';
    ctx.beginPath();
    ctx.roundRect(520, 56, 240, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd0d4';
    ctx.textAlign = 'center';
    ctx.fillText(`FIRE ALARM  ${Math.ceil(kit.alarmLeft)}s   GRADE −1`, 640, 69);
  }
  if (kit.convo?.text) {
    ctx.font = '700 14px Segoe UI, sans-serif';
    const label = `${kit.convo.speaker}: ${kit.convo.text}`;
    const w = Math.min(760, ctx.measureText(label).width + 28);
    const x = (CONFIG.logicalWidth - w) / 2;
    const y = CONFIG.logicalHeight - CONFIG.hudBottom - 36;
    ctx.fillStyle = 'rgba(12, 8, 14, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#f3d27a';
    ctx.textAlign = 'center';
    ctx.fillText(label, CONFIG.logicalWidth / 2, y + 15);
  }
  ctx.restore();
}
