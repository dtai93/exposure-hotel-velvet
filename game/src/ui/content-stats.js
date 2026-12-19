/** Honest content counts, computed once from level data. The hotel footer reads this every frame. */

import { LEVELS } from '../levels/level-index.js';
import { HOURS, NIGHTS, WINGS } from '../levels/shift-variants.js';
import { MEDALS } from '../core/medals.js';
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
  const missions = LEVELS.length * WINGS.length * HOURS.length * NIGHTS.length;
  cached = {
    floors: LEVELS.length,
    wings: WINGS.length,
    hours: HOURS.length,
    nights: NIGHTS.length,
    missions,
    medals: MEDALS.length * missions,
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
