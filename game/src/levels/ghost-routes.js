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

/** Steps for one floor. The same route is replayed on every shift;
 *  only shifts the checker passes earn a proof badge. */
export function ghostRouteSteps(levelId, shiftId = 'evening') {
  void shiftId;
  return GHOST_ROUTES[Number(levelId)] || [];
}
