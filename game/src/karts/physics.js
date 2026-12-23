// Kart spline-domain physics integrating drift tiers, boost, stack balance, wear faults, shortcuts, and walls.

import { updateDrift } from '../feel/drift.js';
import { fireBoost, tickBoost } from '../feel/boost.js';
import { tickSpin, triggerSpinOnce } from '../feel/spinOnce.js';
import { tickStack } from '../feel/towerStack.js';
import { evalApexLine } from '../tracks/lines.js';
import { queryShortcutState } from '../tracks/shortcuts.js';
import { evalSurface, resolveWallBounce } from '../tracks/edges.js';
import { summarizeWear } from '../race/wearRefit.js';

export function tickKart(kart, inp, ctx, dt, onTopple, onDriftBoost, onWallHit) {
  const { spline, halfW, shortcuts, started } = ctx;
  const f = spline.sample(kart.s);
  if (kart.shieldLeft > 0) {
    kart.shieldLeft = Math.max(0, kart.shieldLeft - dt);
    if (kart.shieldLeft === 0) kart.shieldOn = false;
  }
  if (kart.wear.refitCooldown > 0) kart.wear.refitCooldown = Math.max(0, kart.wear.refitCooldown - dt);

  const spinInfo = tickSpin(kart.spin, dt);
  if (!started) {
    kart.speed = 0; kart.latVel = 0;
    const p = spline.point(kart.s, kart.lat, 0);
    kart.wx = p.x; kart.wy = p.y; kart.wz = p.z;
    kart.heading = Math.atan2(p.f.tx, p.f.tz);
    tickBoost(kart.boost, dt);
    return;
  }

  const wear = summarizeWear(kart.wear);
  const apex = evalApexLine(kart.lat, f.curv, halfW);
  const sc = queryShortcutState(kart, shortcuts, spline.length);
  const surf = evalSurface(kart.lat, halfW, sc.active);
  kart.onApex = apex.onApex;
  kart.onShortcut = sc.active;

  const driftRes = updateDrift(kart.drift, inp, kart, dt, apex.onApex, wear.gripMul);
  if (driftRes.burst) {
    fireBoost(kart.boost, driftRes.burst.dur, driftRes.burst.mult, driftRes.burst.hex, `drift-${driftRes.burst.tier}`);
    onDriftBoost(kart, driftRes.burst.tier);
  }
  const boostRes = tickBoost(kart.boost, dt);
  const load = (Math.abs(f.curv) * kart.speed * 0.42 + Math.abs(inp.steer) * 0.92) * (inp.steer >= 0 ? 1 : -1);
  const stackRes = tickStack(kart.stack, load, apex.onApex, sc.active, kart.drift.on, wear.strapMul, dt);
  kart.stackAngle = stackRes.angle;

  if (stackRes.toppled && triggerSpinOnce(kart.spin, kart, 'TOPPLE')) {
    onTopple(kart, kart.stack.droppedLast);
  }

  const surfMul = boostRes.offroadFree ? 1.0 : surf.mul;
  kart.topSpeed = (39.5 + kart.spec.top * 4.5) * stackRes.speedMul * apex.speedMul * sc.speedMul * boostRes.speedMult * surfMul * wear.speedMul * (inp.paceMul ?? 1);

  if (spinInfo.active) {
    kart.speed = Math.max(8, kart.speed - 14 * dt);
  } else if (inp.throttle > 0) {
    const accel = 22.8 * (0.85 + kart.spec.accel * 0.35) * (boostRes.speedMult > 1.05 ? 1.85 : 1);
    kart.speed = kart.speed < kart.topSpeed
      ? Math.min(kart.topSpeed, kart.speed + accel * inp.throttle * dt)
      : kart.speed + (kart.topSpeed - kart.speed) * Math.min(1, dt * 4);
  } else if (inp.brake > 0) {
    kart.speed = Math.max(0, kart.speed - 34 * inp.brake * dt);
  } else {
    kart.speed = Math.max(0, kart.speed - 9.5 * dt);
  }

  const cent = -f.curv * kart.speed * kart.speed * 0.082;
  kart.steer = spinInfo.active ? 0 : inp.steer;
  const wantLat = kart.steer * 16.2 * driftRes.steerMul * (0.8 + kart.spec.grip * 0.3) + cent;
  kart.latVel += (wantLat - kart.latVel) * Math.min(1, dt * 8.6);

  kart.prevS = kart.s;
  kart.s = ((kart.s + kart.speed * dt) % spline.length + spline.length) % spline.length;
  kart.lat += kart.latVel * dt;
  if (resolveWallBounce(kart, halfW, sc.active)) onWallHit(kart);

  const pt = spline.point(kart.s, kart.lat, sc.lift + driftRes.hopY);
  kart.wx = pt.x; kart.wy = pt.y; kart.wz = pt.z;
  kart.heading = Math.atan2(pt.f.tx, pt.f.tz);
  kart.wheelRot = (kart.wheelRot + kart.speed * dt * 1.7) % (Math.PI * 2);
}
