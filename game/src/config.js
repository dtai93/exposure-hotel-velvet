/** Tunables for EXPOSURE. Later systems read this instead of hard-coding spec numbers. */
export const CONFIG = {
  logicalWidth: 1280,
  logicalHeight: 720,
  tileSize: 32,
  cols: 40,
  rows: 22,
  hudTop: 48,
  hudBottom: 70,
  simHz: 60,

  player: {
    walkTilesPerSec: 3.4,
    sneakSpeed: 0.55,
    sprintSpeed: 1.6,
    aimSpeed: 0.45,
    sneakNoise: 0.4,
    sprintNoise: 2,
    sneakDetect: 0.6,
    collisionRadius: 0.32,
    accelerationSeconds: 0.08,
  },

  camera: {
    zoomMinMm: 28,
    zoomMaxMm: 200,
    coneDegWide: 50,
    coneDegTight: 12,
    rangeTilesWide: 8,
    rangeTilesTight: 16,
    filmPerLevel: 12,
    filmPickup: 6,
    shutterNoise: 1.5,
    flashNoise: 6,
    flashSightTiles: 10,
    flashSuspicion: 0.5,
    flashDazzleSeconds: 2.2,
    flashCooldownSeconds: 6,
  },

  scoring: {
    weights: { distance: 0.2, angle: 0.25, occlusion: 0.2, framing: 0.15, light: 0.2 },
    idealDistance: [4, 9],
    faceAngleDeg: 60,
    backOfHead: 0.2,
    noMomentStarCap: 3,
  },

  guards: {
    security: { cone: 70, range: 8, fill: 1.1, walk: 1.6 },
    marge: { cone: 80, range: 10, fill: 1.5, walk: 1.7, searchSeconds: 18 },
    bodyguard: { cone: 60, range: 9, fill: 1.3, walk: 1.5, disguiseSeconds: 2.5 },
    seated: { cone: 50, range: 7, fill: 0.9, walk: 0, lookEvery: 8, lookFor: 2.5 },
    cctv: { sweep: 90, cone: 40, range: 9, fill: 0.8, sweepSeconds: 5, sweepHalf: 45 },
    staff: { cone: 90, range: 5, fill: 0.6, walk: 1.4 },
  },

  suspicion: {
    investigateAt: 0.35,
    decayPerSec: 0.25,
    graceSeconds: 1.5,
    innerMultiplier: 2,
    distanceNear: 1,
    distanceFar: 0.4,
  },

  noise: {
    byChar: { ',': 1.2, '_': 2.2, ':': 3, t: 3, c: 2.4, '=': 4.5, '~': 5.5 },
    coin: 6,
    maskerRadius: 7,
    maskerFactor: 0.2,
    ringLife: 0.6,
    guardStepScale: 0.55,
    stepSeconds: { walk: 0.34, sneak: 0.48, sprint: 0.22, aim: 0.46, guard: 0.42, chase: 0.26 },
  },

  light: {
    litAt: 0.6,
    dimAt: 0.3,
    visibility: { lit: 1, dim: 0.6, dark: 0.3 },
    deepShadowCap: 0.15,
    shadowSneakVisibility: 0.15,
  },

  gadgets: {
    coins: 3,
    coinPickup: 3,
    coinMaxTiles: 7,
    bugSeconds: 20,
    bugHearTiles: 8,
    alarmSeconds: 20,
    cameraLoopSeconds: 15,
  },

  alert: {
    radioTiles: 14,
    runSpeedFactor: 1.35,
    caughtTiles: 0.7,
    nearMissSuspicion: 0.6,
    searchSeconds: 12,
    searchPoints: 4,
    returnRaisedSeconds: 20,
    lostSightSeconds: 3,
  },
};
