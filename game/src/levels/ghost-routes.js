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
/** Floors 7-12 are 180-degree layouts; their routes rotate with them. */
const FLOOR_MODE = { 10: 'mirrorH', 11: 'mirrorH', 12: 'mirrorH' };
function rotStep(step, mode = 'rot') {
  const out = { ...step };
  const y = (v) => (mode === 'rot' ? 22 - v : v);
  if (step.to) out.to = [40 - step.to[0], y(step.to[1])];
  if (step.at) out.at = [40 - step.at[0], y(step.at[1])];
  return out;
}
for (let id = 7; id <= 12; id += 1) {
  GHOST_ROUTES[id] = GHOST_ROUTES[id - 6].map((s) => rotStep(s, FLOOR_MODE[id]));
}
GHOST_ROUTES[7] = [{ do: 'wait', s: 2.5 }, ...GHOST_ROUTES[7]];
GHOST_ROUTES[9] = [{ do: 'wait', s: 20 }, ...GHOST_ROUTES[9]];
GHOST_ROUTES[11] = GHOST_ROUTES[11].map((s, i) => (i === 1 ? { ...s, to: [13.8, 6.5] } : s));
GHOST_ROUTES[12] = [{ do: 'wait', s: 5 }, ...GHOST_ROUTES[12]];
// Helipad needs both required shots from the same vantage.
GHOST_ROUTES[11] = GHOST_ROUTES[11].flatMap((step) => (
  step.do === 'shootWhenKey' && step.evidence === 'E1'
    ? [step, { do: 'shootWhenKey', evidence: 'E2', timeoutS: 90 }] : [step]
));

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

for (let id = 7; id <= 12; id += 1) {
  for (const shift of ['midnight', 'lastcall']) {
    const src = SHIFT_VARIANTS[`${id - 6}:${shift}`];
    if (src) {
      const steps = src(GHOST_ROUTES[id - 6]).map((s) => rotStep(s, FLOOR_MODE[id]));
      SHIFT_VARIANTS[`${id}:${shift}`] = () => (id === 11
        ? steps.flatMap((step) => (step.do === 'shootWhenKey' && step.evidence === 'E1'
          ? [step, { do: 'shootWhenKey', evidence: 'E2', timeoutS: 90 }] : [step]))
        : steps);
    }
  }
}

// Searched variants for the new floors' harder shifts.
const wrapVariant = (key, fn) => {
  const prev = SHIFT_VARIANTS[key] ? SHIFT_VARIANTS[key]() : GHOST_ROUTES[Number(key.split(':')[0])];
  SHIFT_VARIANTS[key] = () => fn(prev);
};
wrapVariant('9:midnight', (steps) => [{ do: 'coin', to: [5.5, 5.5] }, { do: 'wait', s: 2 }, ...steps]);
wrapVariant('9:lastcall', (steps) => [{ do: 'wait', s: 7.5 }, ...steps]);
wrapVariant('10:midnight', (steps) => [{ do: 'wait', s: 0.5 }, ...steps]);
wrapVariant('11:lastcall', (steps) => steps.map((s, i) => (i === 0 ? { do: 'wait', s: 42.5 } : i === 1 ? { ...s, to: [13.8, 6.5] } : s)));
wrapVariant('12:midnight', (steps) => [{ do: 'wait', s: 5 }, ...steps]);

/** Steps for one floor on one shift. */
export function ghostRouteSteps(levelId, shiftId = 'evening') {
  const base = GHOST_ROUTES[Number(levelId)] || [];
  const variant = SHIFT_VARIANTS[`${Number(levelId)}:${shiftId}`];
  return variant ? variant(base) : base;
}
