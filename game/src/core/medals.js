/** Four medals per mission, earned from real run stats. */

export const MEDALS = [
  { id: 'ghost', name: 'GHOST', color: '#EAF6FF' },
  { id: 'underPar', name: 'UNDER PAR', color: '#39E07A' },
  { id: 'noGadgets', name: 'NO GADGETS', color: '#FFB23E' },
  { id: 'perfect', name: 'PERFECT ★5', color: '#FFD36A' },
];

/** Medals earned by one finished run. */
export function medalsForRun(runStats, level) {
  const stats = runStats || {};
  const par = (level?.parSeconds || 0) * (level?.shiftId === 'lastcall' ? 0.95 : 1);
  const stars = stats.evidenceStars || [];
  return {
    ghost: !(stats.alerts > 0) && !(stats.spotted > 0),
    underPar: par > 0 && (stats.timeSec ?? Infinity) <= par,
    noGadgets: !(stats.gadgetsUsed > 0),
    perfect: stars.length > 0 && stars.every((n) => n >= 5),
  };
}
