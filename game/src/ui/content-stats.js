/** Honest content counts, computed from level data. No hard-coded totals. */

import { LEVELS } from '../levels/level-index.js';
import { SHIFTS, applyShift } from '../levels/shift-variants.js';
import { MEDALS } from '../core/medals.js';
import { GHOST_PROOF } from '../levels/ghost-proof.js';

export function computeContentStats() {
  let guards = 0;
  let evidenceShots = 0;
  const guardTypes = new Set();
  const gadgets = new Set();
  for (const base of LEVELS) {
    for (const shift of SHIFTS) {
      const level = applyShift(base, shift.id);
      guards += (level.guards || []).length;
      for (const guard of level.guards || []) guardTypes.add(guard.type);
      evidenceShots += (level.evidence || []).length;
      for (const key of Object.keys(level.gadgets || {})) gadgets.add(key);
    }
  }
  const missions = LEVELS.length * SHIFTS.length;
  const provenMissions = Object.values(GHOST_PROOF).filter((p) => p?.pass).length;
  return {
    floors: LEVELS.length,
    shifts: SHIFTS.length,
    missions,
    guards,
    guardTypes: guardTypes.size,
    gadgets: gadgets.size,
    evidenceShots,
    medals: MEDALS.length * missions,
    provenMissions,
  };
}

export function contentStatLine(stats = computeContentStats()) {
  return `${stats.floors} FLOORS · ${stats.missions} SHIFTS · ${stats.guards} GUARDS · `
    + `${stats.guardTypes} GUARD TYPES · ${stats.evidenceShots} EVIDENCE SHOTS · ${stats.medals} MEDALS`;
}

export function contentProofLine(stats = computeContentStats()) {
  if (!stats.provenMissions) return '';
  return stats.provenMissions === stats.missions
    ? 'EVERY SHIFT PROVEN GHOSTABLE'
    : `${stats.provenMissions}/${stats.missions} SHIFTS PROVEN GHOSTABLE`;
}
