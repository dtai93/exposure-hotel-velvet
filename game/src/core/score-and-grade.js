/** Level score, letter grade and the GHOST rule from spec 4.13. */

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
  return finish({
    levelId: world?.id || 1,
    name: world?.name || 'Hotel Velvet',
    parSeconds: world?.parSeconds || 180,
    timeSeconds: session?.time || 0,
    spotted: stats.spotted || stats.alerts || 0,
    nearMisses: stats.nearMisses || 0,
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
}

/** The night the results screenshot is allowed to brag about. */
export function showcaseReport() {
  return finish({
    levelId: 2,
    name: 'The Lobby — Velvet Welcome',
    parSeconds: 180,
    timeSeconds: 134,
    spotted: 0,
    nearMisses: 1,
    alerts: 0,
    alarms: 0,
    photos: 5,
    flashes: 0,
    gagShots: 1,
    gagNeed: 1,
    evidenceCount: 2,
    evidenceNeed: 2,
    avgStars: 4.5,
  });
}

export function showcaseRoute() {
  return {
    points: [
      { x: 2.4, y: 20.4, heat: 'clear' },
      { x: 2.4, y: 16.2, heat: 'clear' },
      { x: 6.2, y: 16.2, heat: 'clear' },
      { x: 6.2, y: 9.6, heat: 'clear' },
      { x: 5.6, y: 9.4, heat: 'clear' },
      { x: 14.2, y: 9.5, heat: 'clear' },
      { x: 18.2, y: 12.6, heat: 'sus' },
      { x: 18.2, y: 9.5, heat: 'clear' },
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

/** Drop a breadcrumb when Ruby actually moves. Heat follows the floor alert. */
export function recordTrail(session, dt) {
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
      photos: (session.photos || []).map((photo) => ({ x: photo.x, y: photo.y })).filter((photo) => photo.x != null),
    };
  }
  const points = [];
  if (world?.start) points.push({ x: world.start.col + 0.5, y: world.start.row + 0.5, heat: 'clear' });
  if (session?.ruby) points.push({ x: session.ruby.x, y: session.ruby.y, heat: 'clear' });
  if (world?.exit) points.push({ x: world.exit.col + 0.5, y: world.exit.row + 0.5, heat: 'clear' });
  return { points, photos: [] };
}
