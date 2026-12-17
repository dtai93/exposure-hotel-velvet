/** Relaxed, Standard and Velvet. Guards read difficultyNow() each sense. */

const ORDER = ['relaxed', 'standard', 'velvet'];

const PROFILES = {
  relaxed: { id: 'relaxed', label: 'Relaxed', range: 0.8, fill: 0.7, checkHiding: false },
  standard: { id: 'standard', label: 'Standard', range: 1, fill: 1, checkHiding: false },
  velvet: { id: 'velvet', label: 'Velvet', range: 1, fill: 1.3, checkHiding: true },
};

let active = PROFILES.standard;

export function normalizeDifficulty(name) {
  if (name === 'professional') return 'velvet';
  return PROFILES[name] ? name : 'standard';
}

export function difficultyProfile(name) {
  return PROFILES[normalizeDifficulty(name)];
}

export function cycleDifficulty(name, dir) {
  const id = normalizeDifficulty(name);
  const index = ORDER.indexOf(id);
  const step = dir < 0 ? ORDER.length - 1 : 1;
  return ORDER[(index + step) % ORDER.length];
}

/** Called when settings load or change. Later senses pick this up. */
export function bindDifficulty(save) {
  active = difficultyProfile(save?.settings?.difficulty);
  return active;
}

export function difficultyNow() {
  return active;
}
