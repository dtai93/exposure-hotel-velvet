/** Every required photo must reach 3 stars from a walkable tile outside guard cones. */
import { sightOnRuby, updateCameraCone } from '../game/src/ai/vision-cone.js';
import { profileFor } from '../game/src/ai/guard-types.js';
import { previewFrame } from '../game/src/player/photo-scoring.js';
import { circleHitsSolid, createRuby } from '../game/src/player/ruby-controller.js';
import { createStory, focusMoment, isPhotoObject, subjectPoint } from '../game/src/story/targets-and-moments.js';
import { getLevel } from '../game/src/levels/level-index.js';
import { createCast } from '../game/src/world/actor-roster.js';
import { loadLevel } from '../game/src/world/level-loader.js';
import { cellAt } from '../game/src/world/tile-grid.js';

function standable(world, x, y) {
  const cell = cellAt(world.tiles, Math.floor(x), Math.floor(y));
  if (!cell || cell.blocksMove || cell.kind === 'water') return false;
  return !circleHitsSolid(world, x, y);
}

function guardSees(world, cast, ruby) {
  for (const guard of cast) {
    if (guard.role !== 'guard' || guard.reports === false || guard.type === 'seated') continue;
    const profile = profileFor(guard);
    if (!profile?.cone || !profile.range) continue;
    const angle = (profile.cone * Math.PI) / 180;
    if (sightOnRuby(world.tiles, guard, ruby, angle, profile.range).hit) return guard.id;
  }
  return '';
}

function aimPoint(session, world, moment) {
  const actors = session.cast.filter((actor) => actor.keyMoment === moment.id);
  if (!isPhotoObject(moment) && actors.length) {
    return {
      x: actors.reduce((sum, actor) => sum + actor.x, 0) / actors.length,
      y: actors.reduce((sum, actor) => sum + actor.y, 0) / actors.length,
    };
  }
  return subjectPoint(world, moment);
}

function candidates(world, moment, aim) {
  const spots = [];
  const best = moment.bestFrom;
  if (best) {
    const c0 = Math.min(best.cols[0], best.cols[1]);
    const c1 = Math.max(best.cols[0], best.cols[1]);
    const r0 = Math.min(best.rows[0], best.rows[1]);
    const r1 = Math.max(best.rows[0], best.rows[1]);
    for (let row = r0; row <= r1; row += 1) {
      for (let col = c0; col <= c1; col += 1) spots.push({ x: col + 0.5, y: row + 0.5 });
    }
  }
  for (let dist = 3; dist <= 12; dist += 1) {
    for (let step = 0; step < 16; step += 1) {
      const angle = (step / 16) * Math.PI * 2;
      spots.push({ x: aim.x + Math.cos(angle) * dist, y: aim.y + Math.sin(angle) * dist });
    }
  }
  return spots;
}

function grade(session, world, moment, x, y, lensT) {
  const aim = aimPoint(session, world, moment);
  const ruby = session.ruby;
  ruby.x = x;
  ruby.y = y;
  ruby.hidden = false;
  ruby.aiming = true;
  ruby.facing = Math.atan2(aim.y - y, aim.x - x);
  session.lens.t = lensT;
  updateCameraCone(ruby, world.tiles, lensT);
  const preview = previewFrame(session, world);
  const hit = preview?.qualified?.find((item) => item.subject.evidenceId === moment.evidence);
  if (!hit) return null;
  return {
    x, y, lensT,
    stars: hit.score.stars,
    safe: !guardSees(world, session.cast, ruby),
    watcher: guardSees(world, session.cast, ruby),
  };
}

function auditMoment(world, moment) {
  const session = {
    ruby: createRuby(world),
    cast: createCast(world),
    story: createStory(world),
    lens: { t: 0.3, mm: 80 },
    photo: { flashOn: false },
  };
  const local = session.story.moments.find((item) => item.id === moment.id) || moment;
  focusMoment(session, world, local);
  moment = local;
  const aim = aimPoint(session, world, moment);
  let best = null;
  let safe = null;
  for (const lensT of [0.05, 0.35, 0.7]) {
    for (const spot of candidates(world, moment, aim)) {
      if (!standable(world, spot.x, spot.y)) continue;
      const row = grade(session, world, moment, spot.x, spot.y, lensT);
      if (!row) continue;
      if (!best || row.stars > best.stars) best = row;
      if (row.safe && (!safe || row.stars > safe.stars)) safe = row;
    }
  }
  return { moment: moment.id, evidence: moment.evidence, best, safe };
}

let failed = false;
for (let id = 1; id <= 6; id += 1) {
  const world = loadLevel(getLevel(id));
  const story = createStory(world);
  for (const moment of story.moments) {
    if (moment.evidence === 'AUDIO' || moment.optional) continue;
    const item = story.evidence.find((entry) => entry.id === moment.evidence);
    if (item && item.required === false) continue;
    const result = auditMoment(world, moment);
    const spot = result.safe || result.best;
    if (!result.safe) {
      failed = true;
      const where = spot ? `${spot.x.toFixed(1)},${spot.y.toFixed(1)} ★${spot.stars} seen by ${spot.watcher || 'nobody'}` : 'no angle';
      console.error(`L${id} ${moment.id} unsafe: ${where}`);
    } else {
      console.log(`L${id} ${moment.id} safe ${result.safe.x.toFixed(1)},${result.safe.y.toFixed(1)} ★${result.safe.stars} @ ${Math.round(28 + result.safe.lensT * 172)}mm`);
    }
  }
}
if (failed) process.exit(1);
