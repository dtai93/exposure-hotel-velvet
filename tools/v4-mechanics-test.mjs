// Phase GB-2: blackout pockets, guard recovery, move costs, six play modes.
//   node tools/v4-mechanics-test.mjs
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'game', 'src');
const load = (path) => import(pathToFileURL(join(root, path)));

const { CONFIG } = await load('config.js');
const {
  BLACKOUT_HOLD,
  TEACH_LINE,
  pocketLabel,
  publishBlackouts,
  publishedBlackouts,
  triggerBlackout,
  updateBlackouts,
} = await load('systems/lamp-blackout.js');
const { getLightLevelAt, installFlatLightmap } = await load('render/lighting-compositor.js');
const {
  GIVE_UP_SECONDS,
  noteGuardSight,
  openRecovery,
  recoveryBannerLines,
  tickGuardRecovery,
} = await load('systems/guard-recovery.js');
const { updateGuardMinds } = await load('ai/guard-brain.js');
const { computeMoveCosts } = await load('ui/next-move-advisor.js');
const {
  bindDifficulty,
  cycleDifficulty,
  difficultyNow,
  difficultyOrder,
  difficultyProfile,
  normalizeDifficulty,
} = await load('core/difficulty.js');
const { getLevel } = await load('levels/level-index.js');
const { loadLevel } = await load('world/level-loader.js');
const { createPlaySession, updatePlaySession } = await load('world/play-session.js');
const { refreshForecastCache } = await load('ai/patrol-forecast.js');
const { computeContentStats, contentAlmanacLine, contentProofLine, TACTICAL_TRICKS } = await load('ui/content-stats.js');

let failed = 0;
let passed = 0;

function check(cond, message) {
  if (cond) {
    passed += 1;
    return;
  }
  failed += 1;
  console.error(`FAIL ${message}`);
}

function approx(value, expected, slack = 0.05) {
  return Math.abs(value - expected) <= slack;
}

const idleInput = {
  pressed: () => false,
  held: () => false,
  mouse: { x: 640, y: 400, left: false, right: false, inside: false },
};

function freshSession(ruby) {
  return {
    time: 1,
    ruby: { x: 10, y: 10, hidden: false, inShadow: false, aiming: false, facing: 0, ...ruby },
    stats: {},
    interact: { used: false },
    hiding: { hint: '' },
    disguise: { hint: '' },
    doors: { hint: '' },
    gadgets: { hint: '' },
    busted: null,
  };
}

try {
  bindDifficulty({ settings: { difficulty: 'standard' } });
  installFlatLightmap(0.9);
  publishBlackouts([]);

  const veilWorld = { lights: [], tiles: [] };
  const veil = freshSession();
  const pocket = triggerBlackout(veil, veilWorld);
  check(pocket && pocket.kind === 'veil', 'veil pocket is created when no fixture is in reach');
  check(approx(pocket.life, BLACKOUT_HOLD), `pocket hold is ${BLACKOUT_HOLD}`);
  check(approx(pocket.x, 10) && approx(pocket.y, 10), 'veil is centred on Ruby');
  check(/^darkness you made · holds 12\.5 s$/.test(pocket.label), `label was "${pocket.label}"`);
  check(veil.stats.blackoutsUsed === 1 && veil.stats.gadgetsUsed === 1, 'blackout counts as a gadget use');
  check(publishedBlackouts().length === 1, 'pocket is published to the lightmap');

  const tile = CONFIG.tileSize;
  const inside = getLightLevelAt(10 * tile, 10 * tile);
  const outside = getLightLevelAt(1 * tile, 1 * tile);
  check(inside < 0.2, `light inside the pocket is deep shadow (${inside.toFixed(3)})`);
  check(inside < outside - 0.4, 'pocket is darker than the surrounding floor');
  check(approx(outside, 0.9, 0.02), `light outside stays flat (${outside.toFixed(3)})`);

  updateBlackouts(veil, idleInput, veilWorld, 1);
  const live = veil.blackoutPockets[0];
  check(live && approx(live.life, 11.5), `countdown after 1s is ${live?.life}`);
  check(/^darkness you made · holds 11\.5 s$/.test(pocketLabel(live)), `live label was "${pocketLabel(live)}"`);
  check(veil.blackout.hint === 'HIDE [E]', `hide hint was "${veil.blackout.hint}"`);
  check(TEACH_LINE === 'Wait for the shadow, or cut the light yourself.', 'teach line is the signature rule');

  updateBlackouts(veil, idleInput, veilWorld, 13);
  check(veil.blackoutPockets.length === 0 && publishedBlackouts().length === 0, 'pocket expires');
  const restored = getLightLevelAt(10 * tile, 10 * tile);
  check(approx(restored, 0.9, 0.02), `light returns after expiry (${restored.toFixed(3)})`);

  const lamp = { col: 12, row: 8, type: 'lamp' };
  const fitWorld = { lights: [lamp], tiles: [] };
  const fit = freshSession({ x: 12, y: 8 });
  const cut = triggerBlackout(fit, fitWorld);
  check(cut && cut.kind === 'lamp' && cut.lightIndex === 0, 'nearest fixture inside 2.5 tiles is cut');
  check(lamp.suppressed === true, 'fixture is marked suppressed');
  check(approx(cut.x, 12.5) && approx(cut.y, 8.5), 'fixture pocket sits on the lamp');
  updateBlackouts(fit, idleInput, fitWorld, 20);
  check(lamp.suppressed === false, 'suppression clears when the pocket expires');

  const guard = { name: 'Nico Vale', state: 'PATROL', suspicion: 0.2, x: 4, y: 4 };
  const ruby = { x: 8, y: 6, inDarkness: true, blackoutCrouch: false };
  noteGuardSight(guard, ruby, true, 3.2);
  check(guard.lastSeen.x === 8 && guard.lastSeen.y === 6 && guard.lastSeen.at === 3.2, 'lastSeen records x, y and at');
  guard.suspicion = 0.62;
  const opened = openRecovery(guard, 4);
  check(opened && guard.state === 'SEARCH' && guard.recovery.phase === 'SEARCH', 'losing Ruby opens SEARCH');
  check(guard.giveUpTimer === GIVE_UP_SECONDS && guard.quietSearch === true, 'give-up timer starts at 5s and stays quiet');
  check(guard.lastSeen.at === 3.2, 'opening recovery keeps the sighting stamp');

  const mid = tickGuardRecovery(guard, 1.7, false);
  check(mid && guard.state === 'RECOVERING' && guard.recovery.phase === 'RECOVERING', 'search window becomes RECOVERING');
  check(approx(guard.giveUpTimer, 3.3), `give-up timer counts down (${guard.giveUpTimer})`);
  const lines = recoveryBannerLines(guard, ruby);
  check(lines.headline === 'Lost them — recovering.', 'banner headline');
  check(lines.stay === 'Stay in the darkness you made', 'banner names player-made darkness');
  check(lines.countdown === 'Nico gives up in 3.3 s', `countdown was "${lines.countdown}"`);

  tickGuardRecovery(guard, 3.3, false);
  check(guard.state === 'PATROL' && guard.recovery == null, 'give-up returns the guard to PATROL');
  check((guard.suspicion || 0) <= 0.1, 'suspicion drops when they give up');

  guard.suspicion = 0.7;
  guard.spotPeak = 0.7;
  openRecovery(guard, 9);
  const shadowLines = recoveryBannerLines(guard, { inDarkness: false, blackoutCrouch: false });
  check(shadowLines.stay === 'Stay in the shadow', 'natural cover uses the shadow line');
  tickGuardRecovery(guard, GIVE_UP_SECONDS, false);

  const world = loadLevel(getLevel(2));
  const save = { settings: { difficulty: 'standard' }, cleared: {}, grades: {}, album: [], endings: {} };
  const session = createPlaySession(world, save, '', '');
  session.headless = true;
  updateGuardMinds(session, world, 0.05);
  const actor = session.cast.find((item) => item.mind === 'guard');
  check(!!actor, 'level 2 has a guard to recover');
  if (actor) {
    session.ruby.hidden = true;
    session.ruby.inDarkness = true;
    session.ruby.x = actor.x + 1.2;
    session.ruby.y = actor.y;
    actor.exposed = true;
    actor.suspicion = 0.66;
    actor.spotPeak = 0.66;
    actor.state = 'SUSPICIOUS';
    actor.lastSeen = { x: session.ruby.x, y: session.ruby.y, at: 2, t: 2 };
    updateGuardMinds(session, world, 0.1);
    check(actor.state === 'SEARCH' && actor.recovery?.phase === 'SEARCH', `mind opens SEARCH after lost sight (state ${actor.state})`);
    check(actor.lastSeen && actor.lastSeen.at === 2, 'mind keeps lastSeen.at');
    check(actor.giveUpTimer < 5 && actor.giveUpTimer > 4.5, `mind timer starts counting (${actor.giveUpTimer})`);
    for (let i = 0; i < 10; i += 1) {
      session.ruby.hidden = true;
      updateGuardMinds(session, world, 0.2);
    }
    check(actor.state === 'RECOVERING', `mind reaches RECOVERING (${actor.state})`);
    for (let i = 0; i < 40 && actor.recovery; i += 1) {
      session.ruby.hidden = true;
      updateGuardMinds(session, world, 0.2);
    }
    check(actor.state === 'PATROL' && !actor.recovery, `mind returns to PATROL (${actor.state})`);
    check((actor.suspicion || 0) <= 0.11, `mind suspicion settles (${actor.suspicion})`);
  }

  publishBlackouts([]);
  for (let i = 0; i < 30; i += 1) updatePlaySession(session, idleInput, world, save, 1 / 60);
  session.forecast = null;
  refreshForecastCache(session, world, 1);
  const rows = computeMoveCosts(session, world);
  check(rows.length === 4, `move-cost card has 4 rows (${rows.length})`);
  const keys = rows.map((row) => row.key).join(',');
  const actions = rows.map((row) => row.action).join(',');
  check(keys === 'Shift,Space,Click,B', `keys were ${keys}`);
  check(actions === 'SNEAK,DASH,COIN,BLACKOUT', `actions were ${actions}`);
  for (const row of rows) {
    check(['safe', 'caution', 'risky'].includes(row.risk), `${row.action} risk ${row.risk}`);
    check(typeof row.cost === 'string' && row.cost.length > 0, `${row.action} has a cost`);
  }
  check(/noise 6 tiles/.test(rows[2]?.cost || ''), `coin cost uses the real hearing radius (${rows[2]?.cost})`);
  check(/holds 12\.5 s/.test(rows[3]?.cost || '') && rows[3]?.risk === 'safe', `blackout row was ${rows[3]?.cost}`);

  const order = difficultyOrder();
  check(order.length === 6, `mode count is ${order.length}`);
  for (const id of ['relaxed', 'standard', 'velvet', 'ghost_only', 'blackout', 'iron_film']) {
    check(order.includes(id), `missing mode ${id}`);
  }
  check(normalizeDifficulty('professional') === 'velvet', 'professional still maps to velvet');
  check(normalizeDifficulty('nope') === 'standard', 'unknown names fall back to standard');
  let cursor = 'iron_film';
  for (let i = 0; i < order.length; i += 1) cursor = cycleDifficulty(cursor, 1);
  check(cursor === 'iron_film', `cycle wraps (${cursor})`);
  const fields = ['range', 'fill', 'checkHiding', 'forgiving', 'ghostBust', 'lampCycle', 'blackoutCharges', 'shadowDepth', 'hearing', 'noDistraction', 'strictPar'];
  const signatures = new Set(order.map((id) => JSON.stringify(fields.map((field) => difficultyProfile(id)[field]))));
  check(signatures.size === 6, 'each mode changes at least one gameplay parameter');
  const standard = difficultyProfile('standard');
  check(standard.range === 1 && standard.fill === 1 && standard.checkHiding === false, 'standard sight and fill stay 1');
  check(standard.ghostBust === false && standard.lampCycle === 1 && standard.hearing === 1, 'standard leaves lamps, hearing and ghost rules alone');
  check(standard.noDistraction === false && standard.strictPar === false && standard.forgiving === false, 'standard keeps gadgets and par');
  const relaxed = difficultyProfile('relaxed');
  check(relaxed.range === 0.8 && relaxed.fill === 0.7 && relaxed.forgiving === true, 'relaxed is the forgiving profile');
  const velvet = difficultyProfile('velvet');
  check(velvet.fill === 1.3 && velvet.checkHiding === true && velvet.range === 1, 'velvet checks hiding spots');
  const ghostOnly = difficultyProfile('ghost_only');
  check(ghostOnly.ghostBust === true && ghostOnly.range === 1 && ghostOnly.fill === 1, 'ghost only busts on a spot');
  const blackout = difficultyProfile('blackout');
  check(blackout.lampCycle > 1 && blackout.hearing > 1 && blackout.blackoutCharges >= 1 && blackout.shadowDepth > 1, 'blackout protocol speeds lamps and hearing');
  const iron = difficultyProfile('iron_film');
  check(iron.fill === 1.25 && iron.noDistraction === true && iron.strictPar === true, 'iron film locks gadgets and par');
  bindDifficulty({ settings: { difficulty: 'standard' } });
  check(difficultyNow().id === 'standard', 'bind returns to standard');

  const stats = computeContentStats();
  check(stats.modes === 6, `almanac modes ${stats.modes}`);
  check(stats.tricks >= 14 && TACTICAL_TRICKS.length >= 14, `tricks ${stats.tricks}`);
  check(contentProofLine().includes('6 MODES'), 'footer names 6 modes');
  check(contentAlmanacLine().includes('TACTICAL TRICKS'), 'almanac names the tactical tricks');
} finally {
  publishBlackouts([]);
  bindDifficulty({ settings: { difficulty: 'standard' } });
}

console.log(`v4-mechanics-test: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
