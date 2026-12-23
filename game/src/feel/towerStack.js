// Apex Coast GP — Low-rack spice cargo stacking (max x5, +2.8% top speed each = +14% max).
// Hard corners and shortcuts sway the stack; apex lines stabilize it; overflow topples and triggers 1x SPIN!.

export const STACK_RULES = {
  maxItems: 5,
  bonusPerItem: 0.028,
  rackHeightRatio: 1.15,
  springK: 17.5,
  baseDamp: 5.2,
  apexDampFactor: 2.4,
  shortcutTorqueMul: 1.55,
  toppleLimit: 1.0,
};

export const CARGO_COLORS = [
  { label: 'Turmeric Barrel', wood: 0x7c4a21, lid: 0xf4a261 },
  { label: 'Clove Crate', wood: 0x6f431e, lid: 0xffd166 },
  { label: 'Lagoon Jar', wood: 0x5c3a1d, lid: 0x2ec4b6 },
  { label: 'Chili Crate', wood: 0x7a331d, lid: 0xe63946 },
  { label: 'Saffron Barrel', wood: 0x804c1d, lid: 0xff9f1c },
];

export function initStack(startCount = 0) {
  return {
    count: Math.max(0, Math.min(STACK_RULES.maxItems, startCount)),
    sway: 0,
    swayRate: 0,
    stress: 0,
    alert: false,
    droppedLast: 0,
  };
}

export function pushStackCrate(st, add = 1) {
  const prev = st.count;
  st.count = Math.min(STACK_RULES.maxItems, st.count + add);
  return st.count - prev;
}

export function stackSpeedFactor(st) {
  return 1 + st.count * STACK_RULES.bonusPerItem;
}

export function toppleStack(st, keep = 1) {
  const lost = Math.max(0, st.count - keep);
  st.count = Math.min(st.count, keep);
  st.sway = 0;
  st.swayRate = 0;
  st.stress = 0;
  st.alert = false;
  st.droppedLast = lost;
  return lost;
}

export function tickStack(st, lateralLoad, onApex, onShortcut, drifting, strapFaultMul, dt) {
  if (st.count <= 0) {
    st.sway = 0;
    st.swayRate = 0;
    st.stress = 0;
    st.alert = false;
    return { toppled: false, angle: 0, speedMul: 1.0 };
  }
  const loadScale = (0.45 + (st.count / STACK_RULES.maxItems) * 0.85) * strapFaultMul;
  const scMul = onShortcut ? STACK_RULES.shortcutTorqueMul : 1.0;
  const apexMul = onApex ? 0.42 : 1.0;
  const driftMul = drifting ? 0.84 : 1.0;
  const torque = lateralLoad * loadScale * scMul * apexMul * driftMul;
  const damp = STACK_RULES.baseDamp * (onApex ? STACK_RULES.apexDampFactor : 1.0);
  st.swayRate += (torque - st.sway * STACK_RULES.springK - st.swayRate * damp) * dt;
  st.sway += st.swayRate * dt;

  const mag = Math.abs(st.sway);
  if (mag > 0.62 && !onApex) {
    st.stress = Math.min(1.15, st.stress + dt * (mag - 0.54) * (0.95 + st.count * 0.16) * strapFaultMul);
  } else {
    st.stress = Math.max(0, st.stress - dt * (onApex ? 1.85 : 0.72));
  }

  let toppled = false;
  if (st.stress >= STACK_RULES.toppleLimit && st.count >= 3) {
    toppleStack(st, 1);
    toppled = true;
  }
  st.alert = st.stress > 0.50 || st.count >= 5;
  return {
    toppled,
    angle: Math.max(-0.46, Math.min(0.46, st.sway * 0.5)),
    speedMul: stackSpeedFactor(st),
  };
}
