// Apex Coast GP — Exact single 360° spin recovery invariant (0.72s full turn + 1.60s recovery i-frames).

export const SPIN_RULES = {
  turnSec: 0.72,
  graceSec: 1.60,
  twoPi: Math.PI * 2,
  speedKeep: 0.42,
};

export function initSpin() {
  return { active: false, time: 0, rad: 0, grace: 0, ringScale: 0, hits: 0, cause: '' };
}

export function triggerSpinOnce(spin, kart, cause = 'HIT') {
  if (spin.active || spin.grace > 0) return false;
  if (kart.shieldOn) {
    kart.shieldOn = false;
    kart.shieldLeft = 0;
    spin.grace = 0.65;
    return false;
  }
  spin.active = true;
  spin.time = 0;
  spin.rad = 0;
  spin.grace = SPIN_RULES.turnSec + SPIN_RULES.graceSec;
  spin.ringScale = 1.05;
  spin.hits += 1;
  spin.cause = cause;
  kart.speed *= SPIN_RULES.speedKeep;
  return true;
}

export function tickSpin(spin, dt) {
  if (spin.grace > 0) spin.grace = Math.max(0, spin.grace - dt);
  if (!spin.active) {
    spin.rad = 0;
    spin.ringScale += (0 - spin.ringScale) * Math.min(1, dt * 10);
    return { active: false, rad: 0, flicker: spin.grace > 0 && Math.floor(spin.grace * 14) % 2 === 0 };
  }
  spin.time += dt;
  const u = Math.min(1, spin.time / SPIN_RULES.turnSec);
  // Ease-out curve guarantees strictly 0 -> 2*PI exactly once per hit.
  spin.rad = SPIN_RULES.twoPi * (1 - (1 - u) * (1 - u));
  spin.ringScale = 0.85 + Math.sin(u * Math.PI) * 0.55;
  if (u >= 1) {
    spin.active = false;
    spin.time = 0;
    spin.rad = 0;
  }
  return { active: spin.active, rad: spin.rad, flicker: false };
}
