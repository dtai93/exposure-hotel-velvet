/** Level score, letter grade and the GHOST rule from spec 4.13. */

import { medalsForRun } from './medals.js';
import { proofFor } from '../levels/ghost-proof.js';

const RANK = { C: 1, B: 2, A: 3, S: 4 };

export function formatClock(seconds) {
  const whole = Math.max(0, Math.round(Number(seconds) || 0));
  const mins = Math.floor(whole / 60);
  return `${mins}:${String(whole % 60).padStart(2, '0')}`;
}

export function rankValue(letter) {
  return RANK[letter] || 0;
}

/** 1000 per evidence item × average stars, plus time, ghost and gag bonuses. */
export function scoreRun(report) {
  const evidence = Math.max(0, report.evidenceCount || 0);
  const avg = Math.max(0, report.avgStars || 0);
  const par = report.parSeconds || 0;
  const time = report.timeSeconds || 0;
  const under = Math.max(0, par - time);
  const over = Math.max(0, time - par);
  const timeBonus = Math.round(under * 12 - over * 8);
  const ghostBonus = report.ghost ? 300 : 0;
  const gags = 500 * Math.max(0, report.gagShots || 0);
  const penalties = 400 * (report.alerts || 0) + 150 * (report.spotted || 0) + 100 * (report.flashes || 0);
  return Math.max(0, Math.round(1000 * evidence * avg) + timeBonus + ghostBonus + gags - penalties);
}

/** S: no alerts, evidence averaging 4 stars or better, and under par. */
export function gradeRun(report) {
  const need = report.evidenceNeed || 0;
  const got = report.evidenceCount || 0;
  const complete = need <= 0 || got >= need;
  const avg = report.avgStars || 0;
  const alerts = report.alerts || 0;
  const under = (report.timeSeconds || 0) <= (report.parSeconds || Infinity);
  if (complete && alerts === 0 && avg >= 4 && under) return 'S';
  if (complete && avg >= 3 && alerts <= 1) return 'A';
  if (complete && alerts <= 3 && got > 0) return 'B';
  return 'C';
}

/** Never spotted (no guard reached 1.0) and nobody pulled an alarm. */
export function ghostEarned(report) {
  return (report.spotted || 0) === 0 && (report.alarms || 0) === 0;
}

function finish(report) {
  const next = { ...report };
  next.ghost = ghostEarned(next);
  next.grade = gradeRun(next);
  next.score = scoreRun(next);
  next.stars = Math.max(0, Math.min(5, Math.round(next.avgStars || 0)));
  next.allGags = (next.gagShots || 0) > 0 && (next.gagNeed || 1) <= (next.gagShots || 0);
  return next;
}

function takenEvidence(session, world) {
  const story = session?.story?.evidence;
  if (story?.length) return story;
  const ids = new Set(session?.evidenceIds || []);
  return (world?.evidence || []).map((item) => ({
    ...item,
    got: ids.has(item.id),
    stars: ids.has(item.id) ? 3 : 0,
  }));
}

export function reportFromSession(session, world) {
  const evidence = takenEvidence(session, world);
  const required = evidence.filter((item) => item.required);
  const got = required.filter((item) => item.got);
  const avg = got.length
    ? got.reduce((sum, item) => sum + (item.stars || 0), 0) / got.length
    : 0;
  const stats = session?.stats || {};
  const report = finish({
    levelId: world?.id || 1,
    shiftId: world?.shiftId || session?.shiftId || 'evening',
    wingId: world?.wingId || session?.wingId || 'main',
    hourId: world?.hourId || session?.hourId || 'checkin',
    nightId: world?.nightId || session?.nightId || 'opening',
    missionKey: world?.missionKey || session?.missionKey || '',
    legacy: !!(world?.legacy || session?.legacy),
    evidenceStars: got.map((item) => item.stars || 0),
    gadgetsUsed: stats.gadgetsUsed || 0,
    name: world?.name || 'Hotel Velvet',
    parSeconds: world?.parSeconds || 180,
    timeSeconds: session?.time || 0,
    spotted: stats.spotted || stats.alerts || 0,
    nearMisses: stats.nearMisses || 0,
    closestCall: stats.closestCall || null,
    alerts: stats.alerts || session?.alertStrikes || 0,
    alarms: stats.alarms || (session?.alarmPulled ? 1 : 0),
    photos: stats.photos || (session?.photo?.shots || []).length || got.length,
    flashes: stats.flashes || 0,
    gagShots: stats.gagShots || 0,
    gagNeed: (world?.gags || []).length || 0,
    evidenceCount: got.length,
    evidenceNeed: required.length,
    avgStars: avg,
  });
  report.medals = medalsForRun({
    alerts: report.alerts, spotted: report.spotted, timeSec: report.timeSeconds,
    gadgetsUsed: report.gadgetsUsed, evidenceStars: report.evidenceStars,
  }, world);
  return report;
}

/** The night the results screenshot is allowed to brag about. */
export function showcaseReport() {
  const report = finish({
    levelId: 2,
    shiftId: 'evening',
    evidenceStars: [5, 5],
    gadgetsUsed: 0,
    waitedSeconds: 11.4,
    shadowSeconds: 78.6,
    lightMarginSeconds: 4.8,
    name: 'The Lobby — Velvet Welcome',
    parSeconds: 180,
    timeSeconds: 134,
    spotted: 0,
    nearMisses: 1,
    // Computed by replaying the proven F2 evening ghost route on the
    // real sim (tools/ghost-route-check.mjs), not invented for the shot.
    closestCall: proofFor(2, 'evening')?.closestCall || null,
    alerts: 0,
    alarms: 0,
    photos: 5,
    flashes: 0,
    gagShots: 1,
    gagNeed: 1,
    evidenceCount: 2,
    evidenceNeed: 2,
    avgStars: 5,
  });
  report.medals = medalsForRun({
    alerts: report.alerts, spotted: report.spotted, timeSec: report.timeSeconds,
    gadgetsUsed: report.gadgetsUsed, evidenceStars: report.evidenceStars,
  }, { parSeconds: report.parSeconds, shiftId: report.shiftId });
  return report;
}

export function showcaseRoute() {
  return {
    beats: [1, 6, 11],
    points: [
      { x: 2.4, y: 20.4, heat: 'clear' },
      { x: 2.4, y: 16.2, heat: 'clear' },
      { x: 6.2, y: 16.2, heat: 'clear' },
      { x: 6.2, y: 9.6, heat: 'clear' },
      { x: 5.6, y: 9.4, heat: 'clear', lit: true },
      { x: 14.2, y: 9.5, heat: 'clear', lit: true },
      { x: 18.2, y: 12.6, heat: 'sus', lit: true },
      { x: 18.2, y: 9.5, heat: 'clear', lit: true },
      { x: 28.4, y: 9.2, heat: 'clear' },
      { x: 32.2, y: 6.4, heat: 'clear' },
      { x: 32.6, y: 3.6, heat: 'clear' },
      { x: 33.4, y: 8.4, heat: 'clear' },
      { x: 38.2, y: 9.45, heat: 'clear' },
    ],
    photos: [
      { x: 5.6, y: 9.4 },
      { x: 32.6, y: 3.6 },
      { x: 11.4, y: 3.3 },
    ],
  };
}

export function showcasePhotos() {
  return [
    { levelId: 2, evidenceId: 'E1', label: 'Mr. Bark signs the register', caption: 'he signed it', stars: 5, kind: 'sign' },
    { levelId: 2, evidenceId: 'E2', label: 'Champagne toast at the bar', caption: 'cheers, liars', stars: 4, kind: 'toast' },
    { levelId: 2, evidenceId: 'fern', label: 'Veil in the fern', caption: 'the fern sees all', stars: 5, kind: 'fern', gag: true },
  ];
}

const KIND = {
  1: { E1: 'plate', E2: 'kiss' },
  2: { E1: 'sign', E2: 'toast' },
  3: { E1: 'ticket', E2: 'envelope' },
  4: { E1: 'tub', E2: 'folder' },
  5: { E1: 'shake', AUDIO: 'bug' },
  6: { E1: 'sign', E2: 'licence' },
};

export function photosFromSession(session, world) {
  const shots = (session?.photo?.shots || []).filter((shot) => shot.thumb || shot.image);
  if (shots.length) {
    const evidence = [];
    let gag = null;
    for (const shot of shots) {
      if (shot.gag) {
        if (!gag || (shot.stars || 0) >= (gag.stars || 0)) gag = shot;
        continue;
      }
      const id = shot.qualified?.[0]?.subject?.evidenceId;
      if (!id) continue;
      const prev = evidence.findIndex((item) => item.evidenceId === id);
      if (prev >= 0 && (evidence[prev].stars || 0) > (shot.stars || 0)) continue;
      const record = shotRecord(shot, world);
      record.evidenceId = id;
      if (prev >= 0) evidence[prev] = record;
      else evidence.push(record);
    }
    const list = evidence.slice(0, 3);
    if (gag && list.length < 3) list.push(shotRecord(gag, world));
    if (list.length) return list;
  }
  const list = session?.photos || [];
  if (list.length) return list.map((photo) => ({ ...photo, levelId: photo.levelId || world.id }));
  const taken = takenEvidence(session, world).filter((item) => item.got);
  return taken.map((item) => ({
    levelId: world.id,
    evidenceId: item.id,
    label: item.label,
    caption: item.label,
    stars: item.stars || 3,
    kind: KIND[world.id]?.[item.id] || 'sign',
    image: item.thumb || null,
  }));
}

function guardLook(def, actor) {
  if (actor?.look) return actor.look;
  if (def.id === 'marge' || def.type === 'marge') return 'marge';
  if (def.id === 'mouse' || def.name === 'Mouse') return 'mouse';
  if (def.id === 'moose' || def.name === 'Moose') return 'moose';
  if (def.id === 'gus') return 'gus';
  if (def.type === 'staff') return 'staff';
  if (def.type === 'bodyguard') return 'moose';
  return 'security';
}

function tagFor(row) {
  if (row?.alerted) return 'ALERTED';
  if ((row?.suspicious || 0) > 0) return `SUSPICIOUS x${row.suspicious}`;
  if (row?.coin) return 'FOOLED BY COIN';
  return 'NEVER SAW YOU';
}

/** Sample each guard once a frame. Suspicion counts edges, not seconds. */
export function noteGuards(session) {
  if (!session?.cast) return;
  if (!session.guardLedger) session.guardLedger = {};
  for (const guard of session.cast) {
    if (guard.role !== 'guard') continue;
    const row = session.guardLedger[guard.id] || {
      suspicious: 0, alerted: false, coin: false, hot: false,
    };
    row.name = guard.name || row.name;
    row.look = guard.look || row.look;
    const sus = guard.state === 'SUSPICIOUS' || guard.state === 'INVESTIGATE' || guard.state === 'SHOUT';
    if (sus && !row.hot) row.suspicious += 1;
    row.hot = sus;
    if (guard.state === 'ALERT' || (guard.state === 'SEARCH' && (guard.suspicion || 0) >= 1)) row.alerted = true;
    if ((guard.distractUntil || 0) > 0.2) row.coin = true;
    session.guardLedger[guard.id] = row;
  }
}

export function guardsFromSession(session, world) {
  const ledger = session?.guardLedger || {};
  return (world?.guards || []).filter((def) => !def.activeWhen).slice(0, 6).map((def) => {
    const row = ledger[def.id];
    const actor = session?.cast?.find((item) => item.id === def.id);
    return {
      id: def.id,
      name: row?.name || def.name || def.id,
      look: guardLook(def, actor || row),
      tag: tagFor(row),
    };
  });
}

/** The S-rank lobby night: one near miss, one coin, nobody made the call. */
export function showcaseGuards() {
  return [
    { id: 'marge', name: 'Marge', look: 'marge', tag: 'NEVER SAW YOU' },
    { id: 'g2', name: 'Guard', look: 'security', tag: 'SUSPICIOUS x1' },
    { id: 'mouse', name: 'Mouse', look: 'mouse', tag: 'NEVER SAW YOU' },
    { id: 'receptionist', name: 'Receptionist', look: 'staff', tag: 'FOOLED BY COIN' },
  ];
}

function shotRecord(shot, world) {
  const evidenceId = shot.evidenceId || shot.qualified?.[0]?.subject?.evidenceId || (shot.gag ? 'gag' : '');
  return {
    levelId: shot.levelId || world.id,
    evidenceId,
    label: shot.label,
    caption: shot.caption || shot.label,
    stars: shot.stars || 1,
    kind: shot.kind,
    gag: !!shot.gag,
    image: shot.image || shot.thumb || null,
    jpeg: shot.jpeg || null,
    x: shot.x,
    y: shot.y,
  };
}

/** Drop a breadcrumb when Ruby actually moves. Heat follows the floor alert. */
export function recordTrail(session, dt) {
  noteGuards(session);
  const ruby = session?.ruby;
  if (!ruby || session.busted) return;
  session.trailGap = (session.trailGap || 0) + dt;
  if (!session.trail) session.trail = [];
  const last = session.trail[session.trail.length - 1];
  const moved = !last || Math.hypot(ruby.x - last.x, ruby.y - last.y) >= 0.28;
  if (last && !moved && session.trailGap < 0.35) return;
  if (!moved) return;
  session.trailGap = 0;
  const level = session.alertLevel || 0;
  const heat = level >= 2 ? 'seen' : level >= 1 ? 'sus' : 'clear';
  session.trail.push({ x: ruby.x, y: ruby.y, heat });
  if (session.trail.length > 700) session.trail.shift();
}

export function routeFromSession(session, world) {
  if (session?.trail?.length > 3) {
    return {
      points: session.trail,
      photos: (session.photo?.shots || session.photos || []).map((photo) => ({ x: photo.x, y: photo.y })).filter((photo) => photo.x != null),
    };
  }
  const points = [];
  if (world?.start) points.push({ x: world.start.col + 0.5, y: world.start.row + 0.5, heat: 'clear' });
  if (session?.ruby) points.push({ x: session.ruby.x, y: session.ruby.y, heat: 'clear' });
  if (world?.exit) points.push({ x: world.exit.col + 0.5, y: world.exit.row + 0.5, heat: 'clear' });
  return { points, photos: [] };
}
