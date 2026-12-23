// Apex Coast GP — 2 named discoverable risk-reward shortcuts per track (timber ramps & coastal cuts).

export const SHORTCUT_CFG = {
  safeStackMax: 3,
  boostSpeedBonus: 1.07,
  heavyStackDrag: 0.07,
};

export function buildShortcutsForTrack(track, trackLen) {
  const names = track.shortcutNames || ['Timber Ramp', 'Ridge Cut'];
  const s1 = trackLen * 0.255;
  const s2 = trackLen * 0.675;
  return [
    {
      id: `${track.id}_sc_a`,
      name: names[0],
      startS: s1,
      endS: (s1 + trackLen * 0.095) % trackLen,
      side: 1,
      entryLat: track.halfWidth + 1.4,
      peakLat: track.halfWidth + 9.2,
      width: 6.2,
      liftPeak: 2.2,
      found: false,
    },
    {
      id: `${track.id}_sc_b`,
      name: names[1],
      startS: s2,
      endS: (s2 + trackLen * 0.092) % trackLen,
      side: -1,
      entryLat: -(track.halfWidth + 1.4),
      peakLat: -(track.halfWidth + 8.8),
      width: 5.8,
      liftPeak: 1.8,
      found: false,
    },
  ];
}

export function sampleShortcut(sc, s, trackLen) {
  const span = (sc.endS - sc.startS + trackLen) % trackLen;
  const rel = (s - sc.startS + trackLen) % trackLen;
  if (rel > span) return null;
  const t = rel / Math.max(1, span);
  const arc = Math.sin(t * Math.PI);
  return {
    t,
    lat: sc.entryLat + (sc.peakLat - sc.entryLat) * arc,
    lift: sc.liftPeak * arc,
    halfW: sc.width * 0.5,
  };
}

export function queryShortcutState(kart, shortcuts, trackLen) {
  for (const sc of shortcuts) {
    const smp = sampleShortcut(sc, kart.s, trackLen);
    if (!smp) continue;
    if (Math.abs(kart.lat - smp.lat) <= smp.halfW + 1.5) {
      if (kart.isPlayer && !sc.found) {
        sc.found = true;
        kart.shortcutsFound += 1;
      }
      const heavy = kart.stack.count > SHORTCUT_CFG.safeStackMax;
      return {
        active: true,
        sc,
        lift: smp.lift,
        speedMul: (!heavy || kart.boost.left > 0) ? SHORTCUT_CFG.boostSpeedBonus : (1 - SHORTCUT_CFG.heavyStackDrag),
        swayMul: heavy ? 1.52 : 1.0,
      };
    }
  }
  return { active: false, sc: null, lift: 0, speedMul: 1.0, swayMul: 1.0 };
}
