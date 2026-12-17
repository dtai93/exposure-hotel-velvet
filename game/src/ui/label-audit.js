/** Print light words, exit lines, guard names, the legend toggle and label cost. */

import { getLevel } from '../levels/level-index.js';
import { getLightLevelAt } from '../render/lighting-compositor.js';
import { cellAt } from '../world/tile-grid.js';
import { legendEnabled } from './legend-strip.js';
import {
  collectWorldLabels,
  exitReadout,
  labelSafe,
  layoutWorldLabels,
  rubyStateWord,
  tickReadableUi,
} from './world-labels.js';

function standOnLit(session, world) {
  const ruby = session.ruby;
  let best = { light: -1, col: 20, row: 14 };
  let lit = null;
  for (let row = 2; row < 18; row += 1) {
    for (let col = 6; col < 30; col += 1) {
      const cell = cellAt(world.tiles, col, row);
      if (!cell || cell.blocksMove || cell.kind === 'shadow' || cell.kind === 'water' || cell.kind === 'hiding') continue;
      const light = getLightLevelAt((col + 0.5) * 32, (row + 0.5) * 32);
      if (light > best.light) best = { light, col, row };
      if (light >= 0.6 && !lit) lit = { light, col, row };
    }
  }
  const stand = lit || best;
  ruby.x = stand.col + 0.5;
  ruby.y = stand.row + 0.5;
  ruby.stance = 'idle';
  ruby.hidden = false;
  ruby.disguised = false;
  return stand;
}

/** One console block. Called only from ?audit=1, after the lightmap exists. */
export function auditReadableLabels(session, world, save) {
  const ruby = session.ruby;
  session.busted = null;
  for (const actor of session.cast || []) actor.exposed = false;
  const stand = standOnLit(session, world);
  const litWord = rubyStateWord(session, world).word;
  ruby.x = 15.5;
  ruby.y = 19.5;
  ruby.stance = 'sneak';
  ruby.hidden = false;
  const shadowWord = rubyStateWord(session, world).word;
  ruby.hidden = true;
  const hiddenWord = rubyStateWord(session, world).word;
  ruby.hidden = false;
  ruby.stance = 'idle';
  const before = exitReadout(session, world);
  for (const item of session.story?.evidence || []) {
    if (item.required) item.got = true;
  }
  session.alertLevel = 0;
  session.busted = null;
  ruby.hidden = false;
  ruby.x = world.exit.col + 0.5;
  ruby.y = world.exit.row + 0.5;
  const after = exitReadout(session, world);
  const roster = [];
  const missing = [];
  for (let id = 1; id <= 6; id += 1) {
    const names = [];
    for (const guard of getLevel(id).guards || []) {
      names.push(`${guard.id}:${guard.name || 'MISSING'}`);
      if (!guard.name) missing.push(`L${id}:${guard.id}`);
    }
    roster.push(`L${id} ${names.join(', ')}`);
  }
  const savedBlend = session.camera?.blend || 0;
  if (session.camera) session.camera.blend = 1;
  const coverCount = collectWorldLabels({ session, world }).filter((item) => item.kind === 'cover').length;
  if (session.camera) session.camera.blend = savedBlend;
  const wasOn = legendEnabled({ session, save });
  tickReadableUi(session, { pressed: (code) => code === 'KeyL' }, world, save, 0);
  const turnedOff = !legendEnabled({ session, save });
  tickReadableUi(session, { pressed: (code) => code === 'KeyL' }, world, save, 0);
  const restored = legendEnabled({ session, save });
  const guards = (session.cast || []).filter((actor) => actor.role === 'guard' || actor.mind === 'guard');
  for (const guard of guards) guard.mind = 'guard';
  const extras = [];
  while (guards.length + extras.length < 12 && guards.length) {
    const src = guards[extras.length % guards.length];
    extras.push({ ...src, id: `bench-${extras.length}` });
  }
  const bench = { ...session, cast: (session.cast || []).concat(extras) };
  const state = { session: bench, world, shotScene: false };
  const loops = 40;
  const t0 = performance.now();
  for (let i = 0; i < loops; i += 1) {
    layoutWorldLabels(collectWorldLabels(state), bench.camera, labelSafe(bench));
  }
  const ms = (performance.now() - t0) / loops;
  const text = [
    `audit states ${litWord} / ${shadowWord} / ${hiddenWord}`,
    `audit light ${stand.light.toFixed(2)} at ${stand.col},${stand.row}`,
    `audit exit before ${before.line} | ${before.pill}`,
    `audit exit after ${after.line}`,
    `audit guards ${roster.join(' || ')}`,
    `audit missing ${missing.join(', ') || 'none'}`,
    `audit cover ${coverCount}`,
    `audit legend ${wasOn} -> ${turnedOff ? 'off' : 'still-on'} -> ${restored ? 'on' : 'off'}`,
    `audit label ms ${ms.toFixed(3)} guards ${guards.length + extras.length}`,
  ].join('\n');
  console.log(text);
  if (typeof window !== 'undefined') window.__EXPOSURE__.auditText = text;
  return text;
}
