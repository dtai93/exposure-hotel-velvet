/** Scripted unseen routes. The checker replays these on the real sim. */

export const GHOST_ROUTES = {
  1: [],
  2: [],
  3: [],
  4: [],
  5: [],
  6: [],
};

/** Steps for one floor. Only the evening shift is proven. */
export function ghostRouteSteps(levelId, shiftId = 'evening') {
  if (shiftId !== 'evening') return [];
  return GHOST_ROUTES[Number(levelId)] || [];
}
