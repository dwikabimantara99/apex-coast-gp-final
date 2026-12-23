// Apex Coast GP — 3-tier intentional drift controller (Cyan / Amber / Magenta sparks + apex bonus).

export const DRIFT_BANDS = [
  { tier: 0, tag: '', threshold: 0.0, dur: 0.0, mult: 1.0, hex: 0xffffff, css: '#cbd5e1' },
  { tier: 1, tag: 'CYAN', threshold: 0.50, dur: 0.85, mult: 1.18, hex: 0x22eeff, css: '#22eeff' },
  { tier: 2, tag: 'AMBER', threshold: 1.25, dur: 1.45, mult: 1.29, hex: 0xffb324, css: '#ffb324' },
  { tier: 3, tag: 'MAGENTA', threshold: 2.15, dur: 2.20, mult: 1.40, hex: 0xff36c0, css: '#ff36c0' },
];

export const DRIFT_CFG = {
  minRatio: 0.40,
  hopSec: 0.09,
  hopPeak: 0.25,
  slipYaw: 0.45,
  inwardGain: 1.36,
  outwardGain: 0.46,
  apexChargeAdd: 0.48,
};

export function initDrift() {
  return { on: false, side: 0, hopT: 0, meter: 0, tier: 0, yawVis: 0, smoke: false };
}

export function bandForCharge(val) {
  let out = DRIFT_BANDS[0];
  for (let i = 1; i < DRIFT_BANDS.length; i += 1) {
    if (val >= DRIFT_BANDS[i].threshold) out = DRIFT_BANDS[i];
  }
  return out;
}

export function updateDrift(d, inp, kart, dt, onApex, gripMul = 1.0) {
  const ratio = kart.topSpeed > 0 ? kart.speed / kart.topSpeed : 0;
  let burst = null;

  if (kart.spin.active) {
    d.on = false;
    d.side = 0;
    d.meter = 0;
    d.tier = 0;
    d.smoke = false;
    d.yawVis *= Math.max(0, 1 - dt * 10);
    return { burst: null, steerMul: 1.0, hopY: 0 };
  }

  if (!d.on) {
    if (inp.drift && Math.abs(inp.steer) > 0.14 && ratio >= DRIFT_CFG.minRatio) {
      d.on = true;
      d.side = inp.steer > 0 ? 1 : -1;
      d.hopT = DRIFT_CFG.hopSec;
      d.meter = 0.08;
      d.tier = 0;
    }
  } else if (!inp.drift || ratio < 0.26) {
    const band = bandForCharge(d.meter);
    if (band.tier > 0) burst = band;
    d.on = false;
    d.side = 0;
    d.meter = 0;
    d.tier = 0;
    d.smoke = false;
  } else {
    const align = Math.max(0, inp.steer * d.side);
    const rate = 1.05 + align * 0.55 + (onApex ? DRIFT_CFG.apexChargeAdd : 0);
    d.meter += dt * rate * (0.85 + kart.spec.boostRate * 0.35);
    d.tier = bandForCharge(d.meter).tier;
    d.smoke = true;
  }

  if (d.hopT > 0) d.hopT = Math.max(0, d.hopT - dt);
  const hopPhase = d.hopT > 0 ? Math.sin((d.hopT / DRIFT_CFG.hopSec) * Math.PI) : 0;
  const targetYaw = d.on ? d.side * (DRIFT_CFG.slipYaw + d.tier * 0.045) : 0;
  d.yawVis += (targetYaw - d.yawVis) * Math.min(1, dt * 11);

  const steerMul = d.on
    ? (inp.steer * d.side > 0 ? DRIFT_CFG.inwardGain : DRIFT_CFG.outwardGain) * gripMul
    : gripMul;

  return { burst, steerMul, hopY: hopPhase * DRIFT_CFG.hopPeak };
}
