// DEVELOP & DEDUCE proof: evidence develops into patrol/break intel,
// loop + break numbers come from real route data, horizon extends.
import { openGhost, tickGhost } from '../game/src/levels/ghost-route-runner.js';
import { acceptShot } from '../game/src/story/targets-and-moments.js';
import { loopSeconds, breakInfo, intelLine, refreshForecastCache } from '../game/src/ai/patrol-forecast.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}
const shot = (id) => ({ qualified: [{ subject: { evidenceId: id }, score: { stars: 5 } }] });

const state = openGhost(3);
const { session, world } = state;
for (const g of session.cast) if (g.role === 'guard') g.mind = 'guard';
check('no intel before evidence', !session.intel?.patrol && intelLine(session.cast[0], session) === '');
acceptShot(session, shot('E1'));
check('pending, not instant', !session.intel?.patrol && session.intelPending?.length === 1);
tickGhost(state, 30); // 0.5s: still developing
check('still developing at 0.5s', !session.intel?.patrol);
tickGhost(state, 70); // past 1.3s
check('patrol intel developed', !!session.intel?.patrol && !session.intel?.break);
const guard = session.cast.find((g) => g.role === 'guard' && (g.route || []).length >= 2);
const line = intelLine({ ...guard, state: 'PATROL' }, session);
check('loop line from route data', /loop \d+s · \d+ posts/.test(line), line);
check('loopSeconds positive', loopSeconds(guard) > 5, `${guard.name} ${loopSeconds(guard).toFixed(1)}s`);
refreshForecastCache(session, world, 1);
const timeline = session.forecast.get(guard.id);
check('forecast horizon 10s with intel', timeline?.horizonSec === 10, `${timeline?.horizonSec}s`);
acceptShot(session, shot('E2'));
tickGhost(state, 100);
check('break intel after full set', !!session.intel?.break);
const moose = session.cast.find((g) => g.name === 'Moose') || guard;
const brk = breakInfo(moose);
const breakLine = intelLine({ ...moose, state: 'PATROL' }, session);
check('break line honest', brk ? breakLine.includes(`break ${brk.seconds.toFixed(0)}s`) : breakLine.includes('no break'),
  `${moose.name}: ${breakLine}`);
check('ticker announced intel', (session.ticker || []).some((t) => t.kind === 'intel'),
  (session.ticker || []).map((t) => t.text).join(' | '));
if (failures) { console.log(`intel-schedule: ${failures} FAIL`); process.exit(1); }
console.log('intel-schedule ok');
