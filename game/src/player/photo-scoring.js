/** Star rating for one subject in Ruby's camera cone. */
import { CONFIG } from '../config.js';
import { getLightLevelAt, hasLightmap } from '../render/lighting-compositor.js';
import { sightIsClear } from '../world/tile-grid.js';
import { isPhotoObject, subjectPoint } from '../story/targets-and-moments.js';

const W = CONFIG.scoring.weights;

export function wrapAngle(angle) {
  let value = angle;
  while (value > Math.PI) value -= Math.PI * 2;
  while (value < -Math.PI) value += Math.PI * 2;
  return value;
}

export function starText(stars) {
  const filled = Math.max(0, Math.min(5, stars || 0));
  return `${'★'.repeat(filled)}${'☆'.repeat(5 - filled)}`;
}

function distanceScore(dist, lensT) {
  const min = CONFIG.scoring.idealDistance[0] + lensT * 1.2;
  const max = CONFIG.scoring.idealDistance[1] + lensT * 3;
  if (dist >= min && dist <= max) return 1;
  const away = dist < min ? min - dist : dist - max;
  return Math.max(0, 1 - away / 3.2);
}

function angleScore(subject, ruby) {
  if (subject.kind === 'object') return subject.approach == null ? 1 : 0.92;
  const toCamera = Math.atan2(ruby.y - subject.y, ruby.x - subject.x);
  const diff = Math.abs(wrapAngle((subject.facing || 0) - toCamera));
  const face = (CONFIG.scoring.faceAngleDeg * Math.PI) / 180;
  if (diff <= face) return 1 - (diff / face) * 0.28;
  if (diff >= (120 * Math.PI) / 180) return CONFIG.scoring.backOfHead;
  const t = (diff - face) / ((120 * Math.PI) / 180 - face);
  return 1 - 0.28 - t * (1 - 0.28 - CONFIG.scoring.backOfHead);
}

function occlusionScore(tiles, ruby, subject) {
  if (subject.kind === 'object') {
    return sightIsClear(tiles, Math.floor(ruby.x), Math.floor(ruby.y), Math.floor(subject.x), Math.floor(subject.y)) ? 1 : 0;
  }
  const dx = ruby.x - subject.x;
  const dy = ruby.y - subject.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = dx / dist;
  const ny = dy / dist;
  const px = -ny;
  const py = nx;
  const offsets = [0, 0.2, -0.2];
  let clear = 0;
  for (const off of offsets) {
    const x = subject.x + px * off + nx * 0.2;
    const y = subject.y + py * off + ny * 0.2;
    if (sightIsClear(tiles, Math.floor(ruby.x), Math.floor(ruby.y), Math.floor(x), Math.floor(y))) clear += 1;
  }
  return clear / offsets.length;
}

function framingScore(bearing, coneAngle) {
  const third = coneAngle / 6;
  if (bearing <= third) return 1;
  if (bearing >= coneAngle / 2) return 0;
  return 1 - (bearing - third) / (coneAngle / 2 - third);
}

function lightScore(subject, ruby, flashOn) {
  if (flashOn && Math.hypot(ruby.x - subject.x, ruby.y - subject.y) <= 8) return 1;
  if (!hasLightmap()) return 0.74;
  return Math.max(0, Math.min(1, getLightLevelAt(subject.x * CONFIG.tileSize, subject.y * CONFIG.tileSize)));
}

function approachOk(subject, ruby) {
  if (subject.approach == null) return true;
  const angle = Math.atan2(ruby.y - subject.y, ruby.x - subject.x);
  const diff = Math.abs(wrapAngle(angle - subject.approach));
  return diff <= ((subject.approachDeg || 50) * Math.PI) / 180;
}

function coneHit(ruby, cone, x, y) {
  const dx = x - ruby.x;
  const dy = y - ruby.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.2 || dist > cone.range + 0.08) return null;
  const bearing = Math.abs(wrapAngle(Math.atan2(dy, dx) - cone.facing));
  if (bearing > cone.angle / 2 + 0.03) return null;
  return { dist, bearing };
}

/** One subject. Null when the cone misses them or the plate is shot from the wrong side. */
export function scoreSubject(ruby, cone, tiles, subject, lensT, flashOn) {
  const hit = coneHit(ruby, cone, subject.x, subject.y);
  if (!hit || !approachOk(subject, ruby)) return null;
  if (subject.maxTiles && hit.dist > subject.maxTiles) return null;
  const distance = distanceScore(hit.dist, lensT);
  const angle = angleScore(subject, ruby);
  const occlusion = occlusionScore(tiles, ruby, subject);
  if (occlusion <= 0.05) return null;
  const framing = framingScore(hit.bearing, cone.angle);
  const light = lightScore(subject, ruby, flashOn);
  const mean = distance * W.distance + angle * W.angle + occlusion * W.occlusion
    + framing * W.framing + light * W.light;
  let stars = Math.round(1 + 4 * mean);
  if (subject.key) stars = Math.min(5, stars + 1);
  else stars = Math.min(CONFIG.scoring.noMomentStarCap, stars);
  stars = Math.max(1, Math.min(5, stars));
  return { stars, mean, distance, angle, occlusion, framing, light, dist: hit.dist, key: !!subject.key };
}

function pushActor(list, actor, extra) {
  list.push({
    id: actor.id,
    name: actor.name || actor.id,
    x: actor.x,
    y: actor.y,
    facing: actor.facing || 0,
    kind: 'actor',
    actor,
    key: false,
    ...extra,
  });
}

/** Objects, key-moment actors, gag NPCs and anyone else standing in the scene. */
export function gatherSubjects(session, world) {
  const list = [];
  const story = session.story;
  if (!story) return list;
  for (const moment of story.moments) {
    if (!moment.active || moment.evidence === 'AUDIO') continue;
    if (isPhotoObject(moment)) {
      const point = subjectPoint(world, moment);
      list.push({
        id: moment.id,
        name: moment.label,
        x: point.x,
        y: point.y,
        kind: 'object',
        key: true,
        evidenceId: moment.evidence,
        momentId: moment.id,
        maxTiles: moment.camera?.maxTiles || 0,
        approach: moment.camera?.from === 'west' ? Math.PI : null,
        approachDeg: moment.camera?.withinDeg || 50,
      });
      continue;
    }
    for (const id of moment.actors || []) {
      const actor = session.cast.find((item) => item.id === id);
      if (!actor || actor.keyMoment !== moment.id) continue;
      pushActor(list, actor, {
        key: true,
        evidenceId: moment.evidence,
        momentId: moment.id,
      });
    }
  }
  for (const actor of session.cast || []) {
    if (actor.role === 'player' || actor.fade === 0) continue;
    if (list.some((item) => item.actor === actor)) continue;
    if (actor.gag) {
      pushActor(list, actor, { key: true, gag: true, gagId: actor.gag, name: actor.gagLabel || actor.name });
    } else if (actor.role === 'target' || actor.role === 'npc') {
      pushActor(list, actor, { key: false });
    }
  }
  return list;
}

/** Best subject plus every evidence moment that cleared three stars. */
export function previewFrame(session, world) {
  const ruby = session.ruby;
  const cone = ruby?.aimCone;
  if (!ruby?.aiming || !cone?.points?.length) return null;
  const lensT = session.lens?.t || 0;
  const flashOn = !!session.photo?.flashOn;
  const scored = [];
  for (const subject of gatherSubjects(session, world)) {
    const score = scoreSubject(ruby, cone, world.tiles, subject, lensT, flashOn);
    if (score) scored.push({ subject, score });
  }
  scored.sort((a, b) => b.score.stars - a.score.stars || b.score.mean - a.score.mean);
  const byMoment = new Map();
  for (const hit of scored) {
    if (!hit.subject.evidenceId || hit.score.stars < 3 || !hit.score.key) continue;
    const prev = byMoment.get(hit.subject.momentId);
    if (!prev || hit.score.stars > prev.score.stars) byMoment.set(hit.subject.momentId, hit);
  }
  return {
    best: scored[0] || null,
    qualified: [...byMoment.values()],
    scored,
    gag: scored.find((hit) => hit.subject.gag && hit.score.stars >= 3) || null,
  };
}

export function refreshPreview(session, world) {
  if (!session.photo) return null;
  const preview = previewFrame(session, world);
  session.photo.preview = preview;
  return preview;
}
