// Apex Coast GP — 1.5s pre-hit threat telegraph arcs and HUD incoming hazard alert calculator.

export const TELEGRAPH_CFG = {
  leadSec: 1.50,
  criticalSec: 0.45,
  dots: 14,
  peakMeters: 3.2,
  colorHex: 0xff3366,
};

export function sampleArcPoints(from, to, count = TELEGRAPH_CFG.dots) {
  const pts = [];
  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    pts.push({
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t + Math.sin(t * Math.PI) * TELEGRAPH_CFG.peakMeters,
      z: from.z + (to.z - from.z) * t,
    });
  }
  return pts;
}

export function detectThreat(target, projectiles, trackLen) {
  let closest = null;
  let bestEta = TELEGRAPH_CFG.leadSec;
  for (const p of projectiles) {
    if (!p.alive || p.ownerId === target.id) continue;
    let ds = target.s - p.s;
    if (ds < -trackLen * 0.5) ds += trackLen;
    if (ds > trackLen * 0.5) ds -= trackLen;
    if (ds < -4 || ds > 72) continue;
    const rel = Math.max(8, p.speed - target.speed * 0.85);
    const eta = Math.max(0.05, Math.abs(ds) / rel);
    if (eta <= bestEta && (p.kind === 'homing' || p.kind === 'aoe' || Math.abs(p.lat - target.lat) < 4.5)) {
      bestEta = eta;
      closest = {
        active: true,
        label: p.label,
        eta,
        from: { x: p.wx, y: p.wy + 0.8, z: p.wz },
        to: { x: target.wx, y: target.wy + 0.8, z: target.wz },
      };
    }
  }
  return closest;
}
