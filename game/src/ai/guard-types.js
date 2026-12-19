import { CONFIG } from '../config.js';
import { difficultyNow } from '../core/difficulty.js';

/** Spec numbers for one guard, with per-actor cone overrides (Nico's shorter stare). */
export function profileFor(actor) {
  const base = CONFIG.guards[actor.type] || CONFIG.guards.staff;
  const mods = difficultyNow();
  return {
    cone: actor.coneDeg || base.cone,
    range: (actor.sightRange || base.range) * mods.range,
    fill: base.fill * mods.fill,
    walk: base.walk ?? 0,
    searchSeconds: base.searchSeconds || CONFIG.alert.searchSeconds,
    disguiseSeconds: base.disguiseSeconds || 2.5,
    lookEvery: actor.lookEvery || base.lookEvery || 8,
    lookFor: actor.lookFor || base.lookFor || 2.5,
  };
}

export function isGuardRole(actor) {
  return actor?.role === 'guard';
}

/** 1 / 0.6 / 0.3 from the lightmap, or 0.15 in deep shadow or a blackout pocket. */
export function rubyVisibility(ruby, light) {
  if (ruby.hidden) return 0;
  if (ruby.inShadow || ruby.inDarkness) return CONFIG.light.shadowSneakVisibility;
  if (light >= CONFIG.light.litAt) return CONFIG.light.visibility.lit;
  if (light >= CONFIG.light.dimAt) return CONFIG.light.visibility.dim;
  return CONFIG.light.visibility.dark;
}

export function stanceFactor(ruby) {
  if (ruby.stance === 'sneak') return CONFIG.player.sneakDetect;
  return 1;
}

/**
 * Housekeeping fools security and staff while she walks.
 * Aiming or sprinting drops the act. Bodyguards are not fooled by the multiplier;
 * they time her out instead (see guard-brain).
 */
export function disguiseFactor(guard, ruby) {
  if (!ruby.disguised || guard.type === 'bodyguard' || guard.type === 'cctv') return 1;
  if (guard.disguiseBlown) return 1;
  if (ruby.aiming || ruby.stance === 'sprint' || ruby.stance === 'sneak') return 1;
  return 0.15;
}

/** Suspicion added this second. Inner certain-zone doubles it. */
export function suspicionFill(guard, ruby, profile, distance, inner, light) {
  const range = Math.max(0.001, profile.range * (guard.raised > 0 ? 1.1 : 1));
  const near = CONFIG.suspicion.distanceNear;
  const far = CONFIG.suspicion.distanceFar;
  const t = Math.max(0, Math.min(1, distance / range));
  const distanceFactor = near + (far - near) * t;
  const rate = profile.fill
    * rubyVisibility(ruby, light)
    * stanceFactor(ruby)
    * distanceFactor
    * disguiseFactor(guard, ruby);
  return rate * (inner ? CONFIG.suspicion.innerMultiplier : 1);
}
