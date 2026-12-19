/** Sight lost → SEARCH → RECOVERING → PATROL.
 * Opens only after a real spot (peak suspicion ≥ 0.5) so unseen routes stay on the old patrol. */

export const GIVE_UP_SECONDS = 5;
export const SEARCH_WINDOW = 1.6;
export const SPOT_PEAK = 0.5;

/** Remember the tile Ruby occupied while the guard could see her. */
export function noteGuardSight(guard, ruby, seen, time) {
  if (!guard || !ruby) return guard?.lastSeen || null;
  if (seen) {
    guard.lastSeen = {
      x: ruby.x,
      y: ruby.y,
      at: time || 0,
      t: time || 0,
    };
    guard.spotPeak = Math.max(guard.spotPeak || 0, guard.suspicion || 0);
    guard.heardUnseen = false;
  }
  return guard.lastSeen || null;
}

export function openRecovery(guard, time = 0) {
  if (!guard || guard.recovery) return guard?.recovery || null;
  if (guard.state === 'ALERT') return null;
  if ((guard.spotPeak || 0) < SPOT_PEAK && (guard.suspicion || 0) < SPOT_PEAK) return null;
  const seen = guard.lastSeen || (guard.lastX != null
    ? { x: guard.lastX, y: guard.lastY, at: time, t: time }
    : null);
  if (seen) guard.lastSeen = seen;
  guard.recovery = {
    phase: 'SEARCH',
    giveUpTimer: GIVE_UP_SECONDS,
    elapsed: 0,
    startedAt: time,
  };
  guard.state = 'SEARCH';
  guard.quietSearch = true;
  guard.giveUpTimer = GIVE_UP_SECONDS;
  guard.searchLeft = GIVE_UP_SECONDS;
  guard.stateTime = 0;
  guard.nav = null;
  return guard.recovery;
}

function finishRecovery(guard) {
  guard.state = 'PATROL';
  guard.suspicion = Math.min(guard.suspicion || 0, 0.1);
  guard.grace = 0;
  guard.spotPeak = 0;
  guard.giveUpTimer = 0;
  guard.searchLeft = 0;
  guard.quietSearch = false;
  guard.nav = null;
  guard.recovery = null;
  guard.icon = null;
}

/** Count the give-up clock. Returns the live recovery record, or null once they patrol again. */
export function tickGuardRecovery(guard, dt, seen) {
  const rec = guard?.recovery;
  if (!rec) return null;
  if (seen) {
    guard.recovery = null;
    guard.giveUpTimer = 0;
    guard.quietSearch = false;
    guard.state = (guard.suspicion || 0) >= 0.35 ? 'SUSPICIOUS' : 'PATROL';
    return null;
  }
  rec.elapsed = (rec.elapsed || 0) + Math.max(0, dt || 0);
  rec.giveUpTimer = Math.max(0, GIVE_UP_SECONDS - rec.elapsed);
  guard.giveUpTimer = rec.giveUpTimer;
  guard.searchLeft = rec.giveUpTimer;
  if (rec.giveUpTimer <= 0) {
    rec.phase = 'PATROL';
    finishRecovery(guard);
    return null;
  }
  if (rec.elapsed >= SEARCH_WINDOW) {
    rec.phase = 'RECOVERING';
    guard.state = 'RECOVERING';
  } else {
    rec.phase = 'SEARCH';
    guard.state = 'SEARCH';
  }
  return rec;
}

export function recoveryBannerLines(guard, ruby) {
  const name = String(guard?.name || 'Guard').split(' ')[0];
  const left = Math.max(0, guard?.giveUpTimer ?? guard?.recovery?.giveUpTimer ?? 0);
  const made = !!(ruby?.inDarkness || ruby?.blackoutCrouch);
  return {
    headline: 'Lost them — recovering.',
    stay: made ? 'Stay in the darkness you made' : 'Stay in the shadow',
    countdown: `${name} gives up in ${left.toFixed(1)} s`,
  };
}

export function guardIsRecovering(guard) {
  if (!guard) return false;
  return !!(guard.recovery || guard.state === 'RECOVERING'
    || (guard.state === 'SEARCH' && guard.quietSearch && guard.giveUpTimer > 0));
}
