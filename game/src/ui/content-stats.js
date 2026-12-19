/** Honest content counts, computed once from level data. The hotel footer reads this every frame. */

import { LEVELS } from '../levels/level-index.js';
import { HOURS, NIGHTS, WINGS } from '../levels/shift-variants.js';
import { MEDALS } from '../core/medals.js';
import { provenMissionCount } from '../levels/ghost-proof.js';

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
  };
  return cached;
}

export function contentStatLine(stats = computeContentStats()) {
  return `${stats.floors} FLOORS · ${stats.wings} WINGS · ${stats.hours} HOURS · ${stats.nights} NIGHTS · `
    + `${stats.missions} MISSIONS · ${stats.medals} MEDALS`;
}

export function contentProofLine(stats = computeContentStats()) {
  return `${stats.provenMissions}/${stats.missions} MISSIONS PROVEN GHOSTABLE`;
}
