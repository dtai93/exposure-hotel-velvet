/** Eight nightly hours. Each hour changes lamps and the cadence the night roster reads. */

export const HOURS = [
  { id: 'checkin', clock: '20:00', name: 'CHECK-IN', tagline: 'Doors open. Gala lamps up.' },
  { id: 'cocktail', clock: '21:30', name: 'COCKTAIL', tagline: 'Service slows. A few lamps drop.' },
  { id: 'gala', clock: '23:00', name: 'GALA TOAST', tagline: 'Toast rounds. Patrols hold longer.' },
  { id: 'midnight', clock: '00:00', name: 'MIDNIGHT', tagline: 'Half the lamps go dark.' },
  { id: 'sweep', clock: '01:30', name: 'SWEEP', tagline: 'Housekeeping pace. Cameras quicken.' },
  { id: 'deadnight', clock: '03:00', name: 'DEAD OF NIGHT', tagline: 'The floor is mostly shadow.' },
  { id: 'lastcall', clock: '04:30', name: 'LAST CALL', tagline: 'Final round. Tight waits.' },
  { id: 'firstlight', clock: '05:30', name: 'FIRST LIGHT', tagline: 'Dawn cracks the blinds. Final exit window.' },
];

/** Hours are the selectable shifts. `evening` stays as a legacy alias of check-in. */
export const SHIFTS = HOURS;

const WING_IDS = new Set(['main', 'east', 'service', 'suite']);
const NIGHT_IDS = new Set(['opening', 'gala', 'storm', 'lockdown']);
const CADENCE = [0.35, 0.8, 1.25, 0.55, 1.7, 2.15, 0.95, 1.45];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function canonicalHour(id) {
  if (!id || id === 'evening') return 'checkin';
  const raw = String(id);
  return HOURS.some((hour) => hour.id === raw) ? raw : 'checkin';
}

/** wing:hour:night, an hour id, `evening`, or a spec object. */
export function parseMission(spec) {
  if (spec && typeof spec === 'object') {
    const legacy = spec.legacy === true || spec.hourId === 'evening' || spec.shiftId === 'evening';
    return {
      wingId: WING_IDS.has(spec.wingId) ? spec.wingId : 'main',
      hourId: canonicalHour(spec.hourId || spec.shiftId),
      nightId: NIGHT_IDS.has(spec.nightId) ? spec.nightId : 'opening',
      legacy,
    };
  }
  const raw = String(spec || 'evening');
  if (raw === 'evening') return { wingId: 'main', hourId: 'checkin', nightId: 'opening', legacy: true };
  const parts = raw.split(':');
  if (parts.length >= 3 && WING_IDS.has(parts[0])) {
    return {
      wingId: parts[0],
      hourId: canonicalHour(parts[1]),
      nightId: NIGHT_IDS.has(parts[2]) ? parts[2] : 'opening',
      legacy: false,
    };
  }
  return { wingId: 'main', hourId: canonicalHour(raw), nightId: 'opening', legacy: false };
}

/**
 * Lamp pattern and the cadence the night roster reads.
 * Existing masker schedules stay put: lengthening them moves a distraction
 * the proven routes already depend on. Hour pressure lands on the night post,
 * its camera and the night masker, all keyed off hourIndex.
 */
export function applyHour(baseLevel, hourId = 'checkin') {
  const level = clone(baseLevel);
  const hour = canonicalHour(hourId);
  const index = Math.max(0, HOURS.findIndex((item) => item.id === hour));
  level.hourId = hour;
  level.hourIndex = index;
  level.shiftId = hour;
  level.hourCadence = CADENCE[index];
  if (Array.isArray(level.lights)) {
    level.lights = level.lights.map((light, n) => ({
      ...light,
      dim: ((n + index * 3) % 5) === 0 || (index >= 4 && n % 2 === 0),
    }));
  }
  return level;
}

export { applyShift, applyMission, wingMissionLevel, WINGS } from './wing-layouts.js';
export { NIGHTS, applyNight } from './night-variants.js';
