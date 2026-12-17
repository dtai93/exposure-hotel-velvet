import { cellAt } from './tile-grid.js';

function nearSpot(ruby, spot) {
  return Math.abs(ruby.x - spot.col - 0.5) <= 1.2 && Math.abs(ruby.y - spot.row - 0.5) <= 1.2;
}

function nearestSpot(hiding, ruby) {
  let best = null;
  let bestDist = 1.7;
  for (const spot of hiding.spots) {
    if (spot.occupied) continue;
    const dist = Math.hypot(ruby.x - spot.col - 0.5, ruby.y - spot.row - 0.5);
    if (dist < bestDist && nearSpot(ruby, spot)) { best = spot; bestDist = dist; }
  }
  return best;
}

function nearestExit(world, spot, ruby) {
  const options = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];
  let best = null;
  let bestDist = 99;
  for (const [dx, dy] of options) {
    const col = spot.col + dx;
    const row = spot.row + dy;
    const cell = cellAt(world.tiles, col, row);
    if (!cell || cell.blocksMove) continue;
    const x = col + 0.5;
    const y = row + 0.5;
    const dist = Math.hypot(x - ruby.entryX, y - ruby.entryY);
    if (dist < bestDist) { best = { x, y }; bestDist = dist; }
  }
  return best;
}

function rustle(hiding, spot) {
  const colors = spot.char === 'p' ? ['#1f8a4c', '#7dffa1', '#145c32'] : ['#d7c4a4', '#f4f1ea', '#8a8070'];
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    hiding.particles.push({
      x: (spot.col + 0.5) * 32,
      y: (spot.row + 0.5) * 32,
      vx: Math.cos(ang) * (18 + (i % 3) * 8),
      vy: Math.sin(ang) * (14 + (i % 3) * 6) - 10,
      life: 0.45,
      color: colors[i % colors.length],
    });
  }
}

/** Wardrobes, carts, curtains and plants. E enters and leaves. */
export function createHidingSpots(world) {
  const spots = [];
  for (const row of world.tiles) {
    for (const cell of row) {
      if (cell.kind !== 'hiding') continue;
      spots.push({ col: cell.col, row: cell.row, char: cell.char, squash: 0, sway: 0, occupied: false });
    }
  }
  return { spots, particles: [], chip: 0, hint: '' };
}

function enterSpot(ruby, spot, hiding) {
  ruby.hidden = true;
  ruby.hideSpot = spot;
  ruby.entryX = ruby.x;
  ruby.entryY = ruby.y;
  ruby.x = spot.col + 0.5;
  ruby.y = spot.row + 0.5;
  ruby.vx = 0;
  ruby.vy = 0;
  spot.occupied = true;
  spot.squash = 1;
  spot.sway = spot.char === 'u' ? 1 : 0;
  rustle(hiding, spot);
}

function leaveSpot(ruby, world, hiding) {
  const spot = ruby.hideSpot;
  const exit = spot ? nearestExit(world, spot, ruby) : null;
  if (spot) {
    spot.occupied = false;
    spot.squash = 1;
    spot.sway = spot.char === 'u' ? 1 : 0;
    rustle(hiding, spot);
  }
  if (exit) { ruby.x = exit.x; ruby.y = exit.y; }
  ruby.hidden = false;
  ruby.hideSpot = null;
  ruby.vx = 0;
  ruby.vy = 0;
}

export function updateHiding(session, input, world, dt) {
  const { ruby, hiding, interact } = session;
  for (const spot of hiding.spots) {
    spot.squash = Math.max(0, spot.squash - dt / 0.12);
    spot.sway *= Math.exp(-dt / 0.18);
  }
  hiding.particles = hiding.particles.filter((bit) => {
    bit.life -= dt;
    bit.x += bit.vx * dt;
    bit.y += bit.vy * dt;
    bit.vy += 40 * dt;
    return bit.life > 0;
  });
  const here = cellAt(world.tiles, Math.floor(ruby.x), Math.floor(ruby.y));
  ruby.inShadow = !ruby.hidden && ruby.stance === 'sneak' && here?.kind === 'shadow';
  const shadowTarget = ruby.inShadow ? 1 : 0;
  ruby.shadowChip += (shadowTarget - ruby.shadowChip) * Math.min(1, dt / 0.1);
  const fadeTarget = ruby.hidden ? 0 : 1;
  ruby.fade += (fadeTarget - ruby.fade) * Math.min(1, dt / 0.15);
  hiding.chip += ((ruby.hidden ? 1 : 0) - hiding.chip) * Math.min(1, dt / 0.16);

  hiding.hint = '';
  if (ruby.hidden) hiding.hint = 'E  leave';
  else if (nearestSpot(hiding, ruby)) hiding.hint = 'E  hide';

  if (!input.pressed('KeyE') || interact.used) return;
  if (ruby.hidden) {
    leaveSpot(ruby, world, hiding);
    interact.used = true;
    return;
  }
  const spot = nearestSpot(hiding, ruby);
  if (!spot) return;
  enterSpot(ruby, spot, hiding);
  interact.used = true;
}

function chip(ctx, x, y, text, slide, accent) {
  if (slide <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, slide);
  ctx.font = '700 11px Segoe UI, sans-serif';
  const width = ctx.measureText(text).width + 16;
  const left = x - width / 2;
  const top = y + (1 - slide) * -14;
  ctx.fillStyle = 'rgba(12, 8, 12, 0.88)';
  ctx.beginPath();
  ctx.roundRect(left, top, width, 18, 8);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillRect(left, top, 3, 18);
  ctx.fillStyle = '#f7f4ee';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 1, top + 9);
  ctx.restore();
}

function drawEye(ctx, x, y) {
  ctx.strokeStyle = '#f7f4ee';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, y, 6.5, 3.4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f7f4ee';
  ctx.beginPath();
  ctx.arc(x, y, 1.7, 0, Math.PI * 2);
  ctx.fill();
}

/** Squash, sway, leaf rustle, the eye, and the HIDDEN / IN SHADOW chips. */
export function drawHidingJuice(ctx, session, top) {
  const { hiding, ruby } = session;
  for (const spot of hiding.spots) {
    const x = spot.col * 32;
    const y = top + spot.row * 32;
    if (spot.squash > 0.02 || spot.sway > 0.02) {
      ctx.save();
      ctx.translate(x + 16, y + 16);
      ctx.scale(1 - spot.squash * 0.06, 1 - spot.squash * 0.06);
      if (spot.char === 'w') {
        const open = spot.occupied ? 0.7 : spot.squash;
        ctx.fillStyle = '#3a2418';
        ctx.fillRect(-12, -13, 10, 26);
        ctx.fillRect(2 + open * 6, -13, 10, 26);
        ctx.fillStyle = '#120c0a';
        ctx.fillRect(-2, -12, 4, 24);
      } else if (spot.char === 'u') {
        ctx.fillStyle = 'rgba(160, 40, 70, 0.0)';
        ctx.strokeStyle = 'rgba(255, 228, 236, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, -12);
        ctx.quadraticCurveTo(-2 + spot.sway * 10, 0, -5, 12);
        ctx.moveTo(6, -12);
        ctx.quadraticCurveTo(2 - spot.sway * 10, 0, 5, 12);
        ctx.stroke();
      } else if (spot.char === 'l') {
        ctx.fillStyle = '#d9d3c8';
        ctx.fillRect(-8, -4 + spot.squash * 3, 16, 8);
      }
      ctx.restore();
    }
    if (spot.occupied) {
      drawEye(ctx, x + 16, y + 14);
      chip(ctx, x + 16, y - 8, 'HIDDEN', hiding.chip, '#7dffa1');
    }
  }
  for (const bit of hiding.particles) {
    ctx.globalAlpha = Math.max(0, bit.life / 0.45);
    ctx.fillStyle = bit.color;
    ctx.beginPath();
    ctx.ellipse(bit.x, top + bit.y, 2.2, 1.3, bit.vx * 0.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (ruby.shadowChip > 0.02 && ruby.px != null) {
    chip(ctx, ruby.px, ruby.py - 30, 'IN SHADOW', ruby.shadowChip, '#8ec6ff');
  }
}
