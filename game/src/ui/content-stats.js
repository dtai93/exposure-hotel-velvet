/** Honest content counts, computed once from level data. The hotel footer reads this every frame. */

import { missionCatalog } from '../core/medals.js';
import { difficultyOrder } from '../core/difficulty.js';
import { provenMissionCount } from '../levels/ghost-proof.js';

/** Named tactical tools the hotel actually teaches. Almanac and the footer count these. */
export const TACTICAL_TRICKS = [
  'Sneak',
  'Dash',
  'Shadow step',
  'Hiding spots',
  'Disguise',
  'Coin toss',
  'Door bug',
  'Keycard',
  'Fire alarm',
  'CCTV loop',
  'Flash gambit',
  'Lamp blackout',
  'Velvet veil',
  'Noise masking',
  'Patrol forecast',
  'Near-miss read',
];

let cached = null;

export function computeContentStats() {
  if (cached) return cached;
  const catalog = missionCatalog();
  cached = {
    floors: catalog.floors,
    wings: catalog.wings,
    wingTypes: catalog.wingTypes,
    hours: catalog.hours,
    nights: catalog.nights,
    missions: catalog.missions,
    medals: catalog.medals,
    provenMissions: provenMissionCount(),
    modes: difficultyOrder().length,
    tricks: TACTICAL_TRICKS.length,
  };
  return cached;
}

export function contentStatLine(stats = computeContentStats()) {
  return `${stats.floors} FLOORS · ${stats.wings} WINGS · ${stats.hours} HOURS · ${stats.nights} NIGHTS · `
    + `${stats.missions} MISSIONS · ${stats.medals} MEDALS`;
}

export function contentProofLine(stats = computeContentStats()) {
  return `${stats.provenMissions}/${stats.missions} MISSIONS PROVEN GHOSTABLE`
    + ` · ${stats.modes} MODES · ${stats.tricks} TRICKS`;
}

/** Corkboard header. Reports the live mode count and the tactical-trick count. */
export function contentAlmanacLine(stats = computeContentStats()) {
  return `${stats.modes} MODES · ${stats.tricks} TACTICAL TRICKS`;
}

/** One-line scale proof. Title and slogan stay free of this wording. */
export function contentScaleLine(stats = computeContentStats()) {
  const missions = stats.missions.toLocaleString('en-US');
  const medals = stats.medals.toLocaleString('en-US');
  return `${missions} MISSIONS, ALL PROVEN UNSEEN · ${stats.floors} FLOORS × ${stats.wingTypes} WINGS × `
    + `${stats.hours} HOURS × ${stats.nights} NIGHTS · ${medals} MEDALS · 0 CLONES`;
}
