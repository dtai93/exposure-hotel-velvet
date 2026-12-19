import { normalizeDifficulty } from './difficulty.js';
import { missionCatalog } from './medals.js';
import { rankValue } from './score-and-grade.js';
import { jpegOf, printId, rememberPrint } from '../player/photo-film.js';

/** How many wing/hour/night slots the hotel can record. Counts follow the live catalog. */
export function missionSlotCount() {
  return missionCatalog().missions;
}

const STORAGE_KEY = 'exposure-hotel-velvet';

function emptyProgress() {
  return {
    grades: {},
    shifts: {},
    album: [],
    endings: {},
    ending: null,
    disguise: false,
    cleared: {},
    settings: {
      volume: 0.8,
      master: 0.8,
      music: 0.72,
      sfx: 0.9,
      muted: false,
      difficulty: 'standard',
      hints: true,
      legend: true,
      watch: true,
    },
  };
}

function cleanSettings(raw) {
  const settings = { ...emptyProgress().settings, ...(raw ?? {}) };
  if (raw && raw.master == null && raw.volume != null) settings.master = raw.volume;
  settings.difficulty = normalizeDifficulty(settings.difficulty);
  settings.hints = settings.hints !== false;
  settings.legend = settings.legend !== false;
  settings.watch = settings.watch !== false;
  return settings;
}

/** Best grade, stars, album, endings and settings. localStorage may be blocked. */
export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const data = JSON.parse(raw);
    return {
      ...emptyProgress(),
      ...data,
      grades: data.grades && typeof data.grades === 'object' ? data.grades : {},
      shifts: data.shifts && typeof data.shifts === 'object' ? data.shifts : {},
      album: Array.isArray(data.album) ? data.album : [],
      endings: data.endings && typeof data.endings === 'object' ? data.endings : {},
      cleared: data.cleared && typeof data.cleared === 'object' ? data.cleared : {},
      settings: cleanSettings(data.settings),
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

function photoId(photo) {
  return printId(photo);
}

/** Keep the sharper print of each evidence shot. The pixels live in the print store. */
export function recordPhoto(save, photo) {
  if (!Array.isArray(save.album)) save.album = [];
  const id = photoId(photo);
  const source = photo.image || photo.thumb;
  if (source && typeof document !== 'undefined') {
    try {
      rememberPrint({ id, gag: !!photo.gag, jpeg: photo.jpeg || jpegOf(source) });
    } catch {
      /* quota or a canvas that cannot encode */
    }
  }
  const next = { ...photo, id, stars: photo.stars || 0 };
  delete next.image;
  delete next.thumb;
  delete next.jpeg;
  delete next.qualified;
  delete next.preview;
  const prev = save.album.findIndex((item) => item.id === next.id);
  if (prev >= 0) {
    if ((save.album[prev].stars || 0) > next.stars) return save.album[prev];
    save.album[prev] = { ...save.album[prev], ...next };
    return save.album[prev];
  }
  save.album.push(next);
  return next;
}

/** Best letter wins. A tied letter keeps the higher score. Ghost sticks once earned. */
export function recordLevelResult(save, result) {
  if (!save.grades || typeof save.grades !== 'object') save.grades = {};
  if (!save.cleared || typeof save.cleared !== 'object') save.cleared = {};
  const id = result.levelId;
  const card = {
    grade: result.grade,
    stars: result.stars || 0,
    ghost: !!result.ghost,
    score: result.score || 0,
    gags: !!result.allGags,
  };
  const prev = save.grades[id] || save.grades[String(id)];
  const better = !prev
    || rankValue(card.grade) > rankValue(prev.grade)
    || (card.grade === prev.grade && card.score >= (prev.score || 0));
  if (better) save.grades[id] = card;
  else if (card.ghost && prev) prev.ghost = true;
  // Per floor+shift best grade and medals. Medals stick once earned.
  if (!save.shifts || typeof save.shifts !== 'object') save.shifts = {};
  const shiftKey = result.missionKey
    || (result.wingId && result.hourId && result.nightId && !result.legacy
      ? `${id}:${result.wingId}:${result.hourId}:${result.nightId}`
      : `${id}:${result.shiftId || 'evening'}`);
  const prevShift = save.shifts[shiftKey];
  const medals = { ...(prevShift?.medals || {}) };
  for (const [key, earned] of Object.entries(result.medals || {})) {
    if (earned) medals[key] = true;
  }
  const shiftBetter = !prevShift
    || rankValue(card.grade) > rankValue(prevShift.grade)
    || (card.grade === prevShift.grade && card.score >= (prevShift.score || 0));
  save.shifts[shiftKey] = shiftBetter
    ? { ...card, medals }
    : { ...prevShift, ghost: prevShift.ghost || card.ghost, medals };
  save.cleared[id] = true;
  for (const photo of result.photos || []) recordPhoto(save, photo);
  saveProgress(save);
  return save.grades[id];
}

export function unlockEnding(save, id) {
  if (!save.endings || typeof save.endings !== 'object') save.endings = {};
  save.endings[id] = true;
  save.ending = id;
  saveProgress(save);
}
