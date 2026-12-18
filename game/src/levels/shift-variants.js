/** Three shifts per floor as data transforms. Evening is as designed. */

export const SHIFTS = [
  { id: 'evening', name: 'EVENING', tagline: 'As designed.' },
  { id: 'midnight', name: 'MIDNIGHT', tagline: 'Lights out, one more guard.' },
  { id: 'lastcall', name: 'LAST CALL', tagline: 'Lockdown pace, torch on patrol.' },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

/** Apply a shift to a base level without mutating it. */
export function applyShift(baseLevel, shiftId = 'evening') {
  const level = clone(baseLevel);
  level.shiftId = shiftId;
  if (shiftId === 'evening') return level;
  const guards = level.guards || level.cast || [];
  if (shiftId === 'midnight') {
    if (Array.isArray(level.lights)) {
      level.lights = level.lights.map((light, i) => (i % 3 === 2 ? { ...light, dim: true } : light));
    }
    for (const guard of guards) {
      if (Array.isArray(guard.route)) {
        guard.route = guard.route.map((point) => ({ ...point, wait: (point.wait || 0) + 0.8 }));
      }
    }
    const donor = guards.find((g) => g.type === 'security') || guards[0];
    if (donor) {
      const extra = clone(donor);
      extra.id = `${donor.id}-midnight`;
      extra.name = 'Night Owl';
      if (Array.isArray(extra.route)) extra.route = [...extra.route].reverse();
      guards.push(extra);
    }
  }
  if (shiftId === 'lastcall') {
    for (const guard of guards) {
      guard.walkScale = 1.12;
      if (Array.isArray(guard.route)) {
        guard.route = guard.route.map((point) => ({ ...point, wait: (point.wait || 0) * 0.8 }));
      }
    }
    const torch = guards.find((g) => g.type === 'security');
    if (torch) {
      torch.torch = { coneDeg: 60, range: 9, sweepDeg: 35 };
      torch.cone = 60;
      torch.range = 9;
      torch.scan = 35;
    }
  }
  return level;
}
