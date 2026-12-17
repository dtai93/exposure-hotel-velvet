import { cellAt } from './tile-grid.js';

function angleDiff(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function isBehind(ruby, actor) {
  const dx = ruby.x - actor.x;
  const dy = ruby.y - actor.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 1.15 || dist < 0.2) return false;
  const fromActor = Math.atan2(dy, dx);
  return Math.abs(angleDiff(fromActor, actor.facing + Math.PI)) < 1.05;
}

function nearestLocked(world, ruby) {
  let best = null;
  let bestDist = 1.2;
  for (const row of world.tiles) {
    for (const cell of row) {
      if (cell.kind !== 'keydoor' || cell.unlocked) continue;
      const dist = Math.hypot(ruby.x - cell.col - 0.5, ruby.y - cell.row - 0.5);
      if (dist < bestDist) { best = cell; bestDist = dist; }
    }
  }
  return best;
}

/** Doors, locked keycard doors, Y pickups, and Hollis's bathrobe pocket. */
export function createDoorState(world) {
  const keycards = [];
  for (const row of world.tiles) {
    for (const cell of row) {
      if (cell.kind === 'keydoor') {
        cell.locked = true;
        cell.unlocked = false;
      }
      if (cell.char === 'Y') keycards.push({ col: cell.col, row: cell.row, taken: false });
    }
  }
  return { keycards, pocketTime: 0, hint: '' };
}

function giveCard(ruby, doors) {
  ruby.hasKeycard = true;
  doors.hint = '';
}

export function updateDoors(session, input, world, dt) {
  const { ruby, doors, interact, cast } = session;
  const hollis = cast.find((actor) => actor.pocket === 'keycard');
  const behind = !!(hollis && !ruby.hasKeycard && isBehind(ruby, hollis));
  if (behind) doors.pocketTime = Math.min(2, doors.pocketTime + dt);
  else doors.pocketTime = Math.max(0, doors.pocketTime - dt * 0.8);

  doors.hint = '';
  if (!ruby.hidden && !ruby.hasKeycard) {
    for (const card of doors.keycards) {
      if (card.taken) continue;
      if (Math.hypot(ruby.x - card.col - 0.5, ruby.y - card.row - 0.5) < 0.8) doors.hint = 'E  keycard';
    }
    if (behind && doors.pocketTime >= 2) doors.hint = 'E  pocket';
    else if (behind) doors.hint = 'behind him…';
  }
  if (!ruby.hidden && ruby.hasKeycard && nearestLocked(world, ruby)) doors.hint = doors.hint || 'E  unlock';
  if (interact.used || ruby.hidden || !input.pressed('KeyE')) return;

  for (const card of doors.keycards) {
    if (card.taken) continue;
    if (Math.hypot(ruby.x - card.col - 0.5, ruby.y - card.row - 0.5) < 0.8) {
      card.taken = true;
      giveCard(ruby, doors);
      interact.used = true;
      return;
    }
  }
  if (behind && doors.pocketTime >= 2 && hollis) {
    hollis.pocket = null;
    doors.pocketTime = 0;
    giveCard(ruby, doors);
    interact.used = true;
    return;
  }
  if (!ruby.hasKeycard) return;
  const door = nearestLocked(world, ruby);
  if (!door) return;
  door.locked = false;
  door.unlocked = true;
  door.blocksMove = false;
  door.blocksSight = false;
  world.bakeRevision = (world.bakeRevision || 0) + 1;
  interact.used = true;
  doors.hint = '';
}

function ledAt(world, cell) {
  const x = cell.col * 32;
  const y = cell.row * 32;
  const west = cellAt(world.tiles, cell.col - 1, cell.row)?.kind === 'wall';
  const east = cellAt(world.tiles, cell.col + 1, cell.row)?.kind === 'wall';
  if (west || east) return [x + 27, y + 15];
  return [x + 15, y + 27];
}

/** Keycard sprites, pulsing door LEDs, and the pocket timer. */
export function drawDoorOverlays(ctx, session, world, top, time) {
  const { doors, cast } = session;
  for (const card of doors.keycards) {
    if (card.taken) continue;
    const x = card.col * 32 + 16;
    const y = top + card.row * 32 + 16 + Math.sin(time * 2.6) * 1.1;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + 7, 7, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(x - 6, y - 4, 12, 8);
    ctx.strokeStyle = '#140c10';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - 6, y - 4, 12, 8);
    ctx.fillStyle = '#f7f4ee';
    ctx.fillRect(x - 3, y - 2, 4, 3);
  }
  const pulse = 0.65 + 0.35 * Math.sin(time * 5);
  for (const row of world.tiles) {
    for (const cell of row) {
      if (cell.kind !== 'keydoor') continue;
      const [x, y] = ledAt(world, cell);
      const open = !!cell.unlocked;
      const color = open ? `rgba(80, 230, 140, ${pulse})` : `rgba(255, 64, 80, ${pulse})`;
      const glow = ctx.createRadialGradient(x, top + y, 0, x, top + y, 9);
      glow.addColorStop(0, color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, top + y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = open ? '#7dffa8' : '#ff3148';
      ctx.beginPath();
      ctx.arc(x, top + y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const hollis = cast.find((actor) => actor.pocket === 'keycard');
  if (hollis && doors.pocketTime > 0.05) {
    const x = hollis.px ?? hollis.x * 32;
    const y = (hollis.py ?? (top + hollis.y * 32)) - 28;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e6c56a';
    ctx.beginPath();
    ctx.arc(x, y, 7, -Math.PI / 2, -Math.PI / 2 + (doors.pocketTime / 2) * Math.PI * 2);
    ctx.stroke();
  }
}
