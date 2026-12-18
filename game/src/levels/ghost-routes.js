/** Scripted unseen routes. The checker replays these on the real sim. */

function photoRoute(spots) {
  const steps = [];
  for (const [x, y, aimX, aimY, evidence] of spots) {
    steps.push({ do: 'move', to: [x, y], stance: 'sneak', limitS: 40 });
    steps.push({ do: 'aim', at: [aimX, aimY], zoomMm: 37 });
    steps.push({ do: 'shootWhenKey', evidence, timeoutS: 90 });
  }
  steps.push({ do: 'exit' });
  return steps;
}

export const GHOST_ROUTES = {
  1: photoRoute([[25.9, 11.0, 29.5, 10.5, 'E1'], [34.5, 7.5, 35.5, 3.5, 'E2']]),
  2: photoRoute([[8.5, 9.5, 5.5, 9.5, 'E1'], [36.0, 3.5, 32.5, 3.5, 'E2']]),
  3: photoRoute([[11.6, 10.0, 9.5, 7.5, 'E1'], [32.0, 7.5, 28.5, 7.5, 'E2']]),
  4: photoRoute([[21.3, 18.6, 18.5, 16.5, 'E1'], [38.6, 7.6, 35.5, 7.5, 'E2']]),
  5: photoRoute([[26.2, 7.4, 23.5, 8.5, 'E1']]),
  6: photoRoute([[31.5, 16.5, 31.5, 12.5, 'E1'], [20.5, 3.5, 17.5, 3.5, 'E2']]),
};

/** Steps for one floor. Only the evening shift is proven. */
export function ghostRouteSteps(levelId, shiftId = 'evening') {
  if (shiftId !== 'evening') return [];
  return GHOST_ROUTES[Number(levelId)] || [];
}
