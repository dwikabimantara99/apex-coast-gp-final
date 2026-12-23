// Apex Coast GP — Boost impulse controller: drift release, pad surge, launch turbo, item overdrive, and FOV kick.

export const BOOST_PROFILE = {
  baseFov: 58,
  fovKickMax: 12,
  padSec: 1.15,
  padMult: 1.32,
  launchSec: 1.05,
  launchMult: 1.28,
  cellSec: 1.45,
  cellMult: 1.34,
  overdriveSec: 3.35,
  overdriveMult: 1.43,
};

export function initBoost() {
  return { left: 0, cap: 1.0, mult: 1.0, hex: 0xffaa22, flame: 0, fovAdd: 0, lines: 0, offroadFree: false, tag: '' };
}

export function fireBoost(b, dur, mult, hex, tag, offroadFree = false) {
  if (mult >= b.mult || b.left < dur * 0.65) {
    b.left = Math.max(b.left, dur);
    b.cap = Math.max(dur, 0.25);
    b.mult = Math.max(b.mult, mult);
    b.hex = hex;
    b.tag = tag;
    b.offroadFree = b.offroadFree || offroadFree;
  }
}

export function tickBoost(b, dt) {
  if (b.left > 0) {
    b.left = Math.max(0, b.left - dt);
    const pct = Math.min(1, b.left / b.cap);
    b.flame += ((0.75 + pct * 0.68) - b.flame) * Math.min(1, dt * 16);
    b.fovAdd += (BOOST_PROFILE.fovKickMax * Math.min(1, (b.mult - 1) / 0.38) - b.fovAdd) * Math.min(1, dt * 9);
    b.lines += (Math.min(1, 0.40 + (b.mult - 1) * 1.4) - b.lines) * Math.min(1, dt * 11);
    if (b.left === 0) {
      b.mult = 1.0;
      b.offroadFree = false;
      b.tag = '';
    }
  } else {
    b.flame += (0 - b.flame) * Math.min(1, dt * 10);
    b.fovAdd += (0 - b.fovAdd) * Math.min(1, dt * 7);
    b.lines += (0 - b.lines) * Math.min(1, dt * 9);
  }
  return {
    speedMult: b.left > 0 ? b.mult : 1.0,
    offroadFree: b.left > 0 && b.offroadFree,
    chargeRatio: b.cap > 0 ? Math.min(1, b.left / b.cap) : 0,
  };
}
