/** Walk cycle and limb targets. Local space: -Y is the facing direction. */

export function localLight(actor) {
  const facing = actor.facing || 0;
  const light = actor.lightAngle ?? -Math.PI / 2;
  const wx = Math.cos(light);
  const wy = Math.sin(light);
  const rot = facing + Math.PI / 2;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const x = wx * cos + wy * sin;
  const y = -wx * sin + wy * cos;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len };
}

function reach(from, to, length) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  return { x: from.x + (dx / dist) * length, y: from.y + (dy / dist) * length };
}

/** Bob, coat sway, and an arm-swing amount. Continuous, with a second harmonic. */
export function gaitOf(actor, time) {
  const stance = actor.stance || 'idle';
  const moving = !!actor.moving && stance !== 'hidden';
  const sneak = stance === 'sneak';
  const sprint = stance === 'sprint';
  const aim = !!actor.aiming;
  const phase = actor.walkPhase || 0;
  let swing = Math.sin(time * 1.5 + (actor.x || 0)) * 0.1;
  let stride = 0;
  let bob = 0;
  let sway = 0;
  if (moving) {
    const s = Math.sin(phase);
    const lift = Math.abs(s);
    const s2 = Math.sin(phase * 2);
    if (sprint) {
      swing = s * 1.28;
      stride = s * 1.45 + s2 * 0.06;
      bob = -lift * 2.5;
      sway = s * 2.5;
    } else if (sneak) {
      swing = s * 0.4;
      stride = s * 0.46;
      bob = -lift * 0.5;
      sway = s * 0.4;
    } else if (aim) {
      swing = s * 0.18;
      stride = s * 0.36;
      bob = -lift * 0.35;
      sway = s * 0.25;
    } else {
      swing = s;
      stride = s * 0.92 + s2 * 0.05;
      bob = -lift * 1.55;
      sway = s * 1.35;
    }
  }
  return { stance, moving, sneak, sprint, aim, swing, stride, bob, sway, phase };
}

function hangArm(side, swing, shoulderX) {
  const out = shoulderX * 0.78;
  const shoulder = { x: side * (shoulderX * 0.62), y: -2.6 };
  const along = swing * 5.4;
  const elbow = reach(shoulder, { x: side * out, y: 3.4 - side * along * 0.25 }, 6.8);
  const hand = reach(elbow, { x: side * (out - 2.1), y: 11.4 + side * along }, 7.8);
  return { shoulder, elbow, hand };
}

function aimArm(side) {
  const shoulder = { x: side * 13.0, y: -0.3 };
  const elbow = reach(shoulder, { x: side * 9.4, y: -3.4 }, 5.4);
  const hand = reach(elbow, { x: side * 6.2, y: -7.4 }, 5.8);
  return { shoulder, elbow, hand };
}

/** Upper arm, forearm, and hand. Lengths stay constant so limbs don't stretch. */
export function limbPose(look, gait) {
  const shoulderX = look.broad ? 14.6 : look.flare ? 12.4 : 13.15;
  const arms = {
    left: hangArm(-1, gait.swing, shoulderX),
    right: hangArm(1, gait.swing, shoulderX),
    aim: false,
  };
  if (gait.aim && look.camera) {
    arms.left = aimArm(-1);
    arms.right = aimArm(1);
    arms.aim = true;
    return arms;
  }
  if (look.flashlight) {
    const bob = gait.swing * 1.4;
    const shoulder = { x: shoulderX, y: -0.2 };
    const elbow = reach(shoulder, { x: shoulderX + 6.2, y: 2.4 + bob * 0.2 }, 7.4);
    const hand = reach(elbow, { x: shoulderX + 1.6, y: 6.2 - bob }, 6.6);
    arms.right = { shoulder, elbow, hand };
  }
  if (look.paper) {
    const left = { x: -shoulderX, y: -1.2 };
    const right = { x: shoulderX, y: -1.2 };
    arms.left = {
      shoulder: left,
      elbow: reach(left, { x: -8.2, y: 2.2 }, 6.2),
      hand: { x: -3.6, y: 1.4 },
    };
    arms.left.hand = reach(arms.left.elbow, arms.left.hand, 5.4);
    arms.right = {
      shoulder: right,
      elbow: reach(right, { x: 8.2, y: 2.2 }, 6.2),
      hand: reach(arms.left.elbow, { x: 3.6, y: 1.4 }, 5.4),
    };
    arms.right.hand = reach(arms.right.elbow, { x: 3.6, y: 1.4 }, 5.4);
  }
  if (look.tray) {
    const shoulder = arms.left.shoulder;
    const elbow = reach(shoulder, { x: -16.2, y: 0.4 }, 6.6);
    arms.left = { shoulder, elbow, hand: reach(elbow, { x: -18.4, y: 3.2 }, 6.1) };
  }
  if (look.clutch) {
    const shoulder = arms.left.shoulder;
    const elbow = reach(shoulder, { x: -18.4, y: 1.2 }, 7.2);
    arms.left = { shoulder, elbow, hand: reach(elbow, { x: -16.8, y: 7.4 }, 6.6) };
  }
  return arms;
}

/** Shoes under the hem. Positive stride sends the left foot backward (+Y). */
export function footPose(look, gait, seated) {
  if (seated) {
    return {
      left: { x: -4.2, y: 5.4 },
      right: { x: 4.4, y: 5.6 },
    };
  }
  const spread = look.gown === 'huge' ? 6.4 : look.broad ? 6.1 : 4.8;
  const len = gait.sprint ? 6.8 : gait.sneak ? 2.3 : 4.6;
  const step = (gait.stride || 0) * len;
  return {
    left: { x: -spread, y: 11.6 + step },
    right: { x: spread, y: 11.6 - step },
  };
}
