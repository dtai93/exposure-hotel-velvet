/** Scripted 20 s walk used by the headless smoke test. No network, no randomness. */
import { cellAt } from '../world/tile-grid.js';
import { emitCoinClink, emitFlashBurst, emitShutter } from '../ai/hearing-and-noise.js';
import { loopCamera } from '../ai/cctv-camera.js';

const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'Space'];
const DIRS = ['KeyD', 'KeyS', 'KeyA', 'KeyW', 'KeyD', 'KeyS'];

function setKeys(input, down) {
  for (const code of MOVE) input.inject(code, false);
  for (const code of down) input.inject(code, true);
}

function nearestGuard(session) {
  const ruby = session.ruby;
  let best = null;
  let bestD = Infinity;
  for (const actor of session.cast) {
    if (actor.mind !== 'guard' || actor.reports === false) continue;
    const dist = Math.hypot(actor.x - ruby.x, actor.y - ruby.y);
    if (dist < bestD) {
      bestD = dist;
      best = actor;
    }
  }
  return best;
}

function audit(session, world) {
  const actors = [session.ruby, ...session.cast.filter((actor) => actor.role === 'guard')];
  for (const actor of actors) {
    if (!Number.isFinite(actor.x) || !Number.isFinite(actor.y)) {
      console.error(`bad position ${actor.id}`);
      continue;
    }
    const cell = cellAt(world.tiles, Math.floor(actor.x), Math.floor(actor.y));
    if (!cell || cell.blocksMove) {
      console.error(`${actor.id} inside ${cell ? cell.kind : 'void'} at ${actor.x.toFixed(2)},${actor.y.toFixed(2)}`);
    }
  }
}

/** Walk, sneak, sprint, clink, shutter, flash, checkpoint, and a camera loop. */
export function runSmokeDrill(session, input, world, save, update) {
  session.smoke = true;
  const step = 1 / 60;
  const frames = 20 * 60;
  for (let i = 0; i < frames; i += 1) {
    const t = i * step;
    const dir = DIRS[Math.floor(t / 1.7) % DIRS.length];
    const down = [dir];
    if (Math.floor(t) % 4 === 1) down.push('ShiftLeft');
    if (Math.floor(t * 2) % 11 === 0) down.push('Space');
    setKeys(input, down);
    update(session, input, world, save, step);
    if (!session.busted && i === 120) {
      const guard = nearestGuard(session);
      if (guard) emitCoinClink(session, guard.x + 0.2, guard.y + 0.2);
    }
    if (!session.busted && i === 240) emitShutter(session, session.ruby.x, session.ruby.y);
    if (!session.busted && i === 420) emitFlashBurst(session, world, session.ruby.x, session.ruby.y);
    if (i === 520 && session.noteEvidence) session.noteEvidence('smoke');
    if (i === 700 && session.cameras?.[0]) {
      const cam = loopCamera(session, session.cameras[0].id);
      if (cam) cam.loopLeft = 1.2;
    }
    input.endFrame();
  }
  setKeys(input, []);
  input.endFrame();
  audit(session, world);
}
