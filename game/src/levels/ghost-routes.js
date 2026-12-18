/** Scripted unseen routes. The checker replays these on the real sim. */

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

const SHIFT_VARIANTS = {
  '1:midnight': (base) => [{ do: 'wait', s: 4 }, ...base],
  // Night Owl re-phases the lobby: shorter first wait, coin south-west,
  // and a long pause before the toast leg.
  '2:midnight': (base) => [
    ...base.slice(0, 5).map((step) => (
      step.do === 'wait' ? { do: 'wait', s: 34.5 }
        : step.do === 'coin' ? { do: 'coin', to: [8.5, 16.5] } : step
    )),
    { do: 'wait', s: 23.5 },
    ...base.slice(5),
  ],
  // Torch guard walks faster: coin pulls eyes south-west instead, and a
  // short wait before the toast leg lets Sal's cone sweep past.
  '2:lastcall': (base) => [
    ...base.slice(0, 5).map((step) => (step.do === 'coin' ? { do: 'coin', to: [8.5, 16.5] } : step)),
    { do: 'wait', s: 4 },
    ...base.slice(5),
  ],
  // Faster patrols close the exit window sooner: leave after 4s, not 10s.
  '5:lastcall': (base) => base.map(
    (step) => (step.do === 'wait' && step.s === 10 ? { do: 'wait', s: 4 } : step),
  ),
  '3:lastcall': (base) => [{ do: 'wait', s: 44 }, ...base],
  // Night Owl re-phases the kitchen: shorter first wait, a pause at the
  // ticket spot, and a shorter laundry wait.
  '3:midnight': (base) => [
    { do: 'wait', s: 12.5 },
    base[1],
    { do: 'wait', s: 7.5 },
    base[2],
    base[3],
    { do: 'wait', s: 18.5 },
    ...base.slice(5),
  ],
  '6:midnight': (base) => [{ do: 'wait', s: 30 }, ...base],
  '6:lastcall': (base) => [{ do: 'wait', s: 4 }, ...base],
};

/** Wing route transforms mirror the wing layout transforms. */
function wingStep(step, wingId) {
  const out = { ...step };
  const tx = (v) => (wingId === 'service' ? v : 40 - v);
  const ty = (v) => (wingId === 'east' ? v : 22 - v);
  if (step.to) out.to = [tx(step.to[0]), ty(step.to[1])];
  if (step.at) out.at = [tx(step.at[0]), ty(step.at[1])];
  return out;
}

export const WING_VARIANTS = {};
for (let id = 1; id <= 12; id += 1) {
  for (const wing of ['east', 'service', 'suite']) {
    WING_VARIANTS[`${id}:${wing}`] = (GHOST_ROUTES[id] || []).map((s) => wingStep(s, wing));
  }
}

/** Steps for one floor, wing and hour. Route variants keyed floor:wing:hour win. */
export const ROUTE_VARIANTS = {};
export function ghostRouteSteps(levelId, shiftId = 'evening', wingId = 'main') {
  const id = Number(levelId);
  const exact = ROUTE_VARIANTS[`${id}:${wingId}:${shiftId}`];
  if (exact) return typeof exact === 'function' ? exact() : exact;
  const base = GHOST_ROUTES[id] || [];
  const variant = SHIFT_VARIANTS[`${id}:${shiftId}`];
  const steps = variant ? variant(base) : base;
  if (wingId === 'main') return steps;
  const wingSteps = steps.map((s) => wingStep(s, wingId));
  const wingVariant = WING_VARIANTS[`${id}:${wingId}`];
  return typeof wingVariant === 'function' ? wingVariant(wingSteps) : wingSteps;
}

// Wing route overrides found by checker search (evening-proven, all hours
// re-verified by tools/ghost-route-check.mjs). Functions receive the
// wing-transformed steps for the requested hour.
const preWait = (s) => (steps) => [{ do: 'wait', s }, ...steps];
WING_VARIANTS['1:suite'] = preWait(1.25);
WING_VARIANTS['3:service'] = preWait(2.5);
WING_VARIANTS['3:suite'] = preWait(3.75);
WING_VARIANTS['6:east'] = preWait(2.5);
WING_VARIANTS['6:service'] = preWait(55);
WING_VARIANTS['2:service'] = (steps) => steps.map((s, i) => (i === 0 ? { ...s, s: 117.5 } : s));
WING_VARIANTS['2:east'] = (steps) => [
  steps[0], steps[1],
  { do: 'move', to: [27.5, 12.5], stance: 'sneak', limitS: 90 },
  steps[3], steps[4], ...steps.slice(5),
];
WING_VARIANTS['5:service'] = () => [
  { do: 'move', to: [19.5, 9.5], stance: 'walk', limitS: 90 },
  { do: 'aim', at: [23.5, 13.5], zoomMm: 50 },
  { do: 'shootWhenKey', evidence: 'E1', timeoutS: 60 },
  { do: 'wait', s: 5 }, { do: 'exit' },
];
WING_VARIANTS['5:suite'] = () => [
  { do: 'wait', s: 45 },
  { do: 'move', to: [10.5, 9.5], stance: 'sneak', limitS: 90 },
  { do: 'aim', at: [16.5, 13.5], zoomMm: 50 },
  { do: 'shootWhenKey', evidence: 'E1', timeoutS: 60 },
  { do: 'wait', s: 5 }, { do: 'exit' },
];
