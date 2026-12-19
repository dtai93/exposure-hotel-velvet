/** Scripted unseen routes. The checker replays these on the real sim. */

import { ROUTE_TWEAKS } from './ghost-tweaks.js';

function photoRoute(spots, stance = 'sneak') {
  const steps = [];
  for (const [x, y, aimX, aimY, evidence] of spots) {
    steps.push({ do: 'move', to: [x, y], stance, limitS: 90 });
    steps.push({ do: 'aim', at: [aimX, aimY], zoomMm: 37 });
    steps.push({ do: 'shootWhenKey', evidence, timeoutS: 90 });
  }
  steps.push({ do: 'exit' });
  return steps;
}

export const GHOST_ROUTES = {
  1: photoRoute([[25.9, 11.0, 29.5, 10.5, 'E1'], [34.5, 7.5, 35.5, 3.5, 'E2']]),
  // Wait for the register moment, coin pulls eyes east, shoot from farther
  // out so the receptionist's cone only grazes Ruby.
  2: [
    { do: 'wait', s: 40 },
    { do: 'coin', to: [12.5, 12.5] },
    { do: 'move', to: [11.5, 9.5], stance: 'sneak', limitS: 90 },
    { do: 'aim', at: [5.5, 9.5], zoomMm: 50 },
    { do: 'shootWhenKey', evidence: 'E1', timeoutS: 90 },
    { do: 'move', to: [36.0, 3.5], stance: 'sneak', limitS: 90 },
    { do: 'aim', at: [32.5, 3.5], zoomMm: 37 },
    { do: 'shootWhenKey', evidence: 'E2', timeoutS: 90 },
    { do: 'exit' },
  ],
  // Timed waits line both key moments up with clear patrol windows.
  3: [
    { do: 'wait', s: 15 },
    { do: 'move', to: [11.6, 10.0], stance: 'sneak', limitS: 90 },
    { do: 'aim', at: [9.5, 7.5], zoomMm: 37 },
    { do: 'shootWhenKey', evidence: 'E1', timeoutS: 90 },
    { do: 'wait', s: 40 },
    { do: 'move', to: [32.0, 7.5], stance: 'sneak', limitS: 90 },
    { do: 'aim', at: [28.5, 7.5], zoomMm: 37 },
    { do: 'shootWhenKey', evidence: 'E2', timeoutS: 90 },
    { do: 'exit' },
  ],
  // West deck for the tub, then the north parapet for the folder.
  // Both spots stay outside Dee and Moose while the moments are up.
  4: [
    { do: 'move', to: [7.5, 18.5], stance: 'walk', limitS: 25 },
    { do: 'aim', at: [18.5, 16.5], zoomMm: 120 },
    { do: 'shootWhenKey', evidence: 'E1', timeoutS: 25 },
    { do: 'move', to: [2.5, 12.5], stance: 'walk', limitS: 30 },
    { do: 'move', to: [2.5, 1.5], stance: 'walk', limitS: 30 },
    { do: 'move', to: [32.5, 1.5], stance: 'walk', limitS: 40 },
    { do: 'aim', at: [35.5, 7.5], zoomMm: 37 },
    { do: 'shootWhenKey', evidence: 'E2', timeoutS: 50 },
    { do: 'exit' },
  ],
  // Walking (not sneaking) crosses Marge's window before it closes.
  5: [
    { do: 'wait', s: 45 },
    { do: 'move', to: [26.2, 7.4], stance: 'walk', limitS: 90 },
    { do: 'aim', at: [23.5, 8.5], zoomMm: 37 },
    { do: 'shootWhenKey', evidence: 'E1', timeoutS: 90 },
    { do: 'wait', s: 10 },
    { do: 'exit' },
  ],
  // Coin turns Nico north so the bar crossing stays at his back.
  // E1 is the bedroom window; E2 is the east end of the bar; the exit
  // rides the east wall behind Moose.
  6: [
    { do: 'move', to: [9.5, 4.5], stance: 'sneak', limitS: 20 },
    { do: 'coin', to: [15.5, 1.2] },
    { do: 'wait', s: 2.5 },
    { do: 'move', to: [8.5, 2.5], stance: 'sneak', limitS: 10 },
    { do: 'wait', s: 2 },
    { do: 'move', to: [25.5, 5.5], stance: 'sneak', limitS: 25 },
    { do: 'move', to: [28.5, 2.2], stance: 'sneak', limitS: 20 },
    { do: 'aim', at: [31.5, 12.5], zoomMm: 120 },
    { do: 'shootWhenKey', evidence: 'E1', timeoutS: 50 },
    { do: 'move', to: [25.5, 3.2], stance: 'sneak', limitS: 15 },
    { do: 'move', to: [21.5, 3.2], stance: 'sneak', limitS: 15 },
    { do: 'aim', at: [17.5, 3.5], zoomMm: 37 },
    { do: 'shootWhenKey', evidence: 'E2', timeoutS: 40 },
    { do: 'move', to: [28.5, 2.2], stance: 'sneak', limitS: 20 },
    { do: 'move', to: [36.5, 5.5], stance: 'sneak', limitS: 20 },
    { do: 'move', to: [36.5, 6.5], stance: 'sneak', limitS: 15 },
    { do: 'move', to: [32.5, 8.5], stance: 'sneak', limitS: 25 },
    { do: 'move', to: [38.5, 12.5], stance: 'sneak', limitS: 30 },
    { do: 'move', to: [38.5, 19.5], stance: 'sneak', limitS: 30 },
    { do: 'exit' },
  ],
};

/**
 * Per-shift route variants. Evening routes above stay untouched; a
 * variant only earns its proof badge when the checker passes it.
 * Extra waits re-phase the route against the shift's patrol timing
 * (MIDNIGHT waits run long and a Night Owl joins; LAST CALL guards
 * walk faster with a torch on the first security guard).
 */
// Original routes for the handcrafted floors 7-12.
GHOST_ROUTES[7] = [{"do":"move","to":[14.5,19.5],"stance":"sneak","limitS":60},{"do":"move","to":[14.5,17.5],"stance":"sneak","limitS":30},{"do":"aim","at":[14.5,14.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[30.5,19.5],"stance":"sneak","limitS":60},{"do":"move","to":[30.5,17.5],"stance":"sneak","limitS":30},{"do":"aim","at":[30.5,14.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[8] = [{"do":"move","to":[12.5,2.5],"stance":"sneak","limitS":60},{"do":"move","to":[12.5,4.5],"stance":"sneak","limitS":30},{"do":"aim","at":[12.5,7.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[28.5,2.5],"stance":"sneak","limitS":60},{"do":"move","to":[28.5,4.5],"stance":"sneak","limitS":30},{"do":"aim","at":[28.5,7.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[9] = [{"do":"move","to":[10.5,19.5],"stance":"sneak","limitS":60},{"do":"move","to":[10.5,17.5],"stance":"sneak","limitS":30},{"do":"aim","at":[10.5,14.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[32.5,19.5],"stance":"sneak","limitS":60},{"do":"move","to":[32.5,17.5],"stance":"sneak","limitS":30},{"do":"aim","at":[32.5,14.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[10] = [{"do":"move","to":[14.5,2.5],"stance":"sneak","limitS":60},{"do":"move","to":[14.5,4.5],"stance":"sneak","limitS":30},{"do":"aim","at":[14.5,7.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[27.5,2.5],"stance":"sneak","limitS":60},{"do":"move","to":[27.5,4.5],"stance":"sneak","limitS":30},{"do":"aim","at":[27.5,7.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[11] = [{"do":"move","to":[16.5,19.5],"stance":"sneak","limitS":60},{"do":"move","to":[16.5,17.5],"stance":"sneak","limitS":30},{"do":"aim","at":[16.5,14.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[29.5,19.5],"stance":"sneak","limitS":60},{"do":"move","to":[29.5,17.5],"stance":"sneak","limitS":30},{"do":"aim","at":[29.5,14.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[12] = [{"do":"move","to":[15.5,2.5],"stance":"sneak","limitS":60},{"do":"move","to":[15.5,4.5],"stance":"sneak","limitS":30},{"do":"aim","at":[15.5,7.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[26.5,2.5],"stance":"sneak","limitS":60},{"do":"move","to":[26.5,4.5],"stance":"sneak","limitS":30},{"do":"aim","at":[26.5,7.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[13] = [{"do":"move","to":[1.5,7.5],"stance":"sneak","limitS":60},{"do":"move","to":[3.5,7.5],"stance":"sneak","limitS":30},{"do":"aim","at":[6.5,7.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[1.5,15.5],"stance":"sneak","limitS":60},{"do":"move","to":[3.5,15.5],"stance":"sneak","limitS":30},{"do":"aim","at":[6.5,15.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[14] = [{"do":"move","to":[38.5,6.5],"stance":"sneak","limitS":60},{"do":"move","to":[36.5,6.5],"stance":"sneak","limitS":30},{"do":"aim","at":[33.5,6.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[38.5,14.5],"stance":"sneak","limitS":60},{"do":"move","to":[36.5,14.5],"stance":"sneak","limitS":30},{"do":"aim","at":[33.5,14.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[15] = [{"do":"move","to":[8.5,20.5],"stance":"sneak","limitS":60},{"do":"move","to":[8.5,18.5],"stance":"sneak","limitS":30},{"do":"aim","at":[8.5,15.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[28.5,20.5],"stance":"sneak","limitS":60},{"do":"move","to":[28.5,18.5],"stance":"sneak","limitS":30},{"do":"aim","at":[28.5,15.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];
GHOST_ROUTES[16] = [{"do":"move","to":[11.5,2.5],"stance":"sneak","limitS":60},{"do":"move","to":[11.5,3.5],"stance":"sneak","limitS":30},{"do":"aim","at":[11.5,6.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E1","timeoutS":30},{"do":"move","to":[29.5,2.5],"stance":"sneak","limitS":60},{"do":"move","to":[29.5,3.5],"stance":"sneak","limitS":30},{"do":"aim","at":[29.5,6.5],"zoomMm":37},{"do":"shootWhenKey","evidence":"E2","timeoutS":30},{"do":"exit"}];

/** Steps for one floor. Wings keep the map's orientation, so the proven route is shared. */
export function ghostRouteSteps(levelId, shiftId = 'evening', wingId = 'main', nightId = 'opening') {
  const id = Number(levelId);
  const hour = !shiftId || shiftId === 'evening' ? 'checkin' : shiftId;
  const wing = wingId || 'main';
  const night = nightId || 'opening';
  const base = (GHOST_ROUTES[id] || []).map((step) => ({
    ...step,
    to: step.to && [...step.to],
    at: step.at && [...step.at],
  }));
  const tweak = ROUTE_TWEAKS[`${id}:${wing}:${hour}:${night}`];
  if (!tweak) return base;
  if (Array.isArray(tweak)) return tweak;
  if (tweak.steps) return tweak.steps;
  if (tweak.pre) return [{ do: 'wait', s: tweak.pre }, ...base];
  return base;
}

