/** Six play modes. Guards read difficultyNow() each sense.
 * `professional` stays an alias of Velvet so older saves still load. */

const ORDER = ['relaxed', 'standard', 'velvet', 'ghost_only', 'blackout', 'iron_film'];

const PROFILES = {
  relaxed: {
    id: 'relaxed',
    label: 'Relaxed',
    range: 0.8,
    fill: 0.7,
    checkHiding: false,
    forgiving: true,
    ghostBust: false,
    lampCycle: 1,
    blackoutCharges: 0,
    shadowDepth: 1,
    hearing: 1,
    noDistraction: false,
    strictPar: false,
    blurb: '0.8× sight, 0.7× suspicion, forgiving timing',
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    range: 1,
    fill: 1,
    checkHiding: false,
    forgiving: false,
    ghostBust: false,
    lampCycle: 1,
    blackoutCharges: 0,
    shadowDepth: 1,
    hearing: 1,
    noDistraction: false,
    strictPar: false,
    blurb: 'Balanced Velvet Hotel rules',
  },
  velvet: {
    id: 'velvet',
    label: 'Velvet',
    range: 1,
    fill: 1.3,
    checkHiding: true,
    forgiving: false,
    ghostBust: false,
    lampCycle: 1,
    blackoutCharges: 0,
    shadowDepth: 1,
    hearing: 1,
    noDistraction: false,
    strictPar: false,
    blurb: '1.3× suspicion, guards check hiding spots',
  },
  ghost_only: {
    id: 'ghost_only',
    label: 'Ghost Only',
    range: 1,
    fill: 1,
    checkHiding: false,
    forgiving: false,
    ghostBust: true,
    lampCycle: 1,
    blackoutCharges: 0,
    shadowDepth: 1,
    hearing: 1,
    noDistraction: false,
    strictPar: false,
    blurb: 'A guard spot or full alert ends the run',
  },
  blackout: {
    id: 'blackout',
    label: 'Blackout Protocol',
    range: 1,
    fill: 1,
    checkHiding: false,
    forgiving: false,
    ghostBust: false,
    lampCycle: 1.65,
    blackoutCharges: 1,
    shadowDepth: 1.45,
    hearing: 1.35,
    noDistraction: false,
    strictPar: false,
    blurb: 'Faster lamps, deeper shadow, sharper hearing, +1 blackout',
  },
  iron_film: {
    id: 'iron_film',
    label: 'Iron Film',
    range: 1,
    fill: 1.25,
    checkHiding: true,
    forgiving: false,
    ghostBust: false,
    lampCycle: 1,
    blackoutCharges: 0,
    shadowDepth: 1,
    hearing: 1,
    noDistraction: true,
    strictPar: true,
    blurb: 'No coin or distraction gadgets, strict par, 1.25× suspicion',
  },
};

let active = PROFILES.standard;

export function difficultyOrder() {
  return ORDER.slice();
}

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
