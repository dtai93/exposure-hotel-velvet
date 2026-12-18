// FLASH GAMBIT proof: dazzle only with flash, in cone, looking at lens,
// not through walls; timer expires; detection fill collapses while dazzled.
import { openGhost, tickGhost } from '../game/src/levels/ghost-route-runner.js';
import { emitFlashBurst } from '../game/src/ai/hearing-and-noise.js';
import { sightIsClear } from '../game/src/world/tile-grid.js';
import { CONFIG } from '../game/src/config.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}
function stage() {
  const state = openGhost(2);
  const { session } = state;
  session.ruby.x = 20.5; session.ruby.y = 9.5; session.ruby.facing = 0;
  const guards = session.cast.filter((a) => a.role === 'guard' && a.reports !== false);
  for (const g of guards) { g.mind = 'guard'; g.x = 2.5; g.y = 2.5; g.suspicion = 0; g.dazzled = 0; g.state = 'PATROL'; }
  return { state, session, guards };
}
const aim = { angle: 0, halfRad: (25 * Math.PI) / 180, range: 8 };
{
  const { state, session, guards } = stage();
  const [a, b, c] = guards;
  Object.assign(a, { x: 24.5, y: 9.5, facing: Math.PI });
  Object.assign(b, { x: 25.5, y: 10.5, facing: 0 });
  Object.assign(c, { x: 16.5, y: 9.5, facing: 0 });
  check('no flash, no dazzle', !a.dazzled && !b.dazzled && !c.dazzled);
  const names = emitFlashBurst(session, state.world, 20.5, 9.5, aim);
  check('in cone + looking at lens dazzled', a.dazzled > 1.5 && names.includes(a.name), `${a.name} ${a.dazzled?.toFixed(1)}s`);
  check('in cone + back turned not dazzled, suspicious', !b.dazzled && b.suspicion >= 0.5, `${b.name} suspicion ${b.suspicion.toFixed(2)}`);
  check('behind cone not dazzled, suspicious', !c.dazzled && c.suspicion >= 0.5, `${c.name} suspicion ${c.suspicion.toFixed(2)}`);
  tickGhost(state, Math.ceil((CONFIG.camera.flashDazzleSeconds + 0.4) * 60));
  check('dazzle timer expires', !a.dazzled, `${a.name} dazzled=${a.dazzled || 0}`);
}
{
  const { state, session, guards } = stage();
  const [a] = guards;
  Object.assign(a, { x: 32.5, y: 3.5, facing: Math.PI });
  const clear = sightIsClear(state.world.tiles, 32, 3, 29, 9);
  const names = emitFlashBurst(session, state.world, 29.5, 9.5,
    { angle: Math.atan2(3.5 - 9.5, 32.5 - 29.5), halfRad: 0.45, range: 10 });
  check('wall blocks dazzle', !clear && !a.dazzled && names.length === 0, `sightClear=${clear}`);
}
function suspicionAfter(dazzle) {
  const { state, session, guards } = stage();
  const [a] = guards;
  Object.assign(a, { x: 25.5, y: 9.5, facing: Math.PI, suspicion: 0, walkSpeed: 0, baseFacing: Math.PI });
  a.route = [{ col: 25, row: 9, wait: 99 }];
  session.ruby.stance = 'walk'; session.ruby.hidden = false; session.ruby.inShadow = false;
  if (dazzle) emitFlashBurst(session, state.world, 20.5, 9.5, aim);
  tickGhost(state, 60);
  return a.suspicion;
}
const normal = suspicionAfter(false);
const dazzled = suspicionAfter(true);
check('detection reduced while dazzled', dazzled < normal * 0.5, `normal ${normal.toFixed(2)} vs dazzled ${dazzled.toFixed(2)} in 1s`);
check('flash cooldown configured', CONFIG.camera.flashCooldownSeconds >= 3, `${CONFIG.camera.flashCooldownSeconds}s`);
if (failures) { console.log(`flash-gambit: ${failures} FAIL`); process.exit(1); }
console.log('flash-gambit ok');
