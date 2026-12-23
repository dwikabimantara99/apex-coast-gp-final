// Apex Coast GP — Ideal racing-line apex corridor that charges drift faster and stabilizes cargo stacks.

export const APEX_CFG = {
  corridorHalf: 2.4,
  apexSpeedBoost: 1.035,
};

export function targetApexLat(curvature, halfWidth) {
  const usable = Math.max(2.6, halfWidth - 2.2);
  const clamped = Math.max(-1, Math.min(1, curvature * 42));
  return -clamped * usable * 0.78;
}

export function evalApexLine(lat, curvature, halfWidth) {
  const target = targetApexLat(curvature, halfWidth);
  const onApex = Math.abs(lat - target) <= APEX_CFG.corridorHalf;
  return { onApex, target, speedMul: onApex ? APEX_CFG.apexSpeedBoost : 1.0 };
}
