/** Detection stage words shared by tags, arcs, roster and HUD. */

export function detectionStageOf(guard) {
  const suspicion = guard?.suspicion || 0;
  const state = guard?.state || 'PATROL';
  if (state === 'ALERT') return 'ALERT';
  if (state === 'SEARCH' || state === 'RECOVERING') return 'SEARCHING';
  if (state === 'SUSPICIOUS' || state === 'INVESTIGATE' || state === 'SHOUT' || suspicion >= 0.35) return 'SUSPICIOUS';
  if (suspicion > 0.01) return 'NOTICED';
  return 'UNAWARE';
}

/** True while suspicion drains after sight is broken. */
export function isLosingYou(guard) {
  return !guard?.exposed && (guard?.suspicion || 0) > 0.05
    && guard?.state !== 'ALERT' && guard?.state !== 'SEARCH';
}

export const STAGE_COLORS = {
  UNAWARE: '#C9D3E0',
  NOTICED: '#FFE27A',
  SUSPICIOUS: '#FFB23E',
  SEARCHING: '#FF8A3B',
  ALERT: '#FF3B3B',
};
