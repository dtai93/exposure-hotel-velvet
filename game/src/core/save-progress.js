const STORAGE_KEY = 'exposure-hotel-velvet';

function emptyProgress() {
  return {
    grades: {},
    album: [],
    ending: null,
    disguise: false,
    settings: { volume: 0.8, difficulty: 'standard', hints: true },
  };
}

/** Best grade, album and settings. localStorage may be blocked; play still continues. */
export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const data = JSON.parse(raw);
    return {
      ...emptyProgress(),
      ...data,
      settings: { ...emptyProgress().settings, ...(data.settings ?? {}) },
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
