// Floating translucent golden item box rows and glowing speed pads.

export function spawnTrackPickups(len, halfW) {
  const pickups = [];
  let id = 1;
  for (const frac of [0.14, 0.34, 0.56, 0.77, 0.90]) {
    const s = len * frac;
    for (let j = 0; j < 4; j += 1) {
      pickups.push({
        id: id++,
        s,
        lat: -halfW * 0.62 + (j / 3) * (halfW * 1.24),
        active: true,
        wait: 0,
        phase: j * 0.8 + frac * 11,
      });
    }
  }
  const pads = [0.08, 0.38, 0.54, 0.74, 0.88].map((frac, i) => ({
    s: len * frac,
    lat: (i % 2 === 0 ? -1 : 1) * halfW * 0.30,
    w: 3.5,
    l: 8.5,
  }));
  return { pickups, pads };
}

export function tickPickups(pickups, karts, len, dt, onTake) {
  for (const p of pickups) {
    p.phase += dt * 2.5;
    if (!p.active) {
      p.wait -= dt;
      if (p.wait <= 0) p.active = true;
      continue;
    }
    for (const k of karts) {
      let ds = Math.abs(k.s - p.s);
      if (ds > len * 0.5) ds = len - ds;
      if (ds < 2.2 && Math.abs(k.lat - p.lat) < 2.1) {
        p.active = false;
        p.wait = 4.2;
        onTake(k, p);
        break;
      }
    }
  }
}

export function onBoostPad(pads, kart, len) {
  for (const pd of pads) {
    let ds = Math.abs(kart.s - pd.s);
    if (ds > len * 0.5) ds = len - ds;
    if (ds < pd.l * 0.55 && Math.abs(kart.lat - pd.lat) < pd.w * 0.68) return pd;
  }
  return null;
}
