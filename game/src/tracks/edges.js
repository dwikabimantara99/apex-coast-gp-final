// Apex Coast GP — Alternating crimson/cream kerb zones, weathered stone guardrails, and off-road drag rules.

export const TRACK_EDGES = {
  kerbW: 1.65,
  kerbStripeLen: 4.4,
  shoulderW: 5.2,
  wallExtra: 3.8,
  offroadMul: 0.68,
  wallBounceKeep: 0.72,
  redHex: 0xc92a2a,
  creamHex: 0xf4eee1,
};

export function evalSurface(lat, halfWidth, onShortcut) {
  if (onShortcut) return { kind: 'shortcut', mul: 1.0 };
  const a = Math.abs(lat);
  if (a <= halfWidth) return { kind: 'asphalt', mul: 1.0 };
  if (a <= halfWidth + TRACK_EDGES.kerbW) return { kind: 'kerb', mul: 0.96 };
  return { kind: 'shoulder', mul: TRACK_EDGES.offroadMul };
}

export function resolveWallBounce(kart, halfWidth, onShortcut) {
  if (onShortcut) return false;
  const lim = halfWidth + TRACK_EDGES.wallExtra;
  if (Math.abs(kart.lat) > lim) {
    kart.lat = Math.sign(kart.lat) * lim;
    kart.latVel = -Math.sign(kart.lat) * Math.max(3.2, Math.abs(kart.latVel) * 0.44);
    kart.speed *= TRACK_EDGES.wallBounceKeep;
    return true;
  }
  return false;
}
