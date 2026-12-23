// Closed arc-length Catmull-Rom track spline with Frenet frames, curvature, and coastal ground elevation.

function cm(a, b, c, d, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

export function buildCoastSpline(rawPts, subSeg = 36) {
  const n = rawPts.length;
  const dense = [];
  for (let i = 0; i < n; i += 1) {
    const p0 = rawPts[(i - 1 + n) % n];
    const p1 = rawPts[i];
    const p2 = rawPts[(i + 1) % n];
    const p3 = rawPts[(i + 2) % n];
    for (let j = 0; j < subSeg; j += 1) {
      const t = j / subSeg;
      dense.push([cm(p0[0], p1[0], p2[0], p3[0], t), cm(p0[1], p1[1], p2[1], p3[1], t), cm(p0[2], p1[2], p2[2], p3[2], t)]);
    }
  }
  const cum = new Float64Array(dense.length + 1);
  for (let i = 0; i < dense.length; i += 1) {
    const u = dense[i];
    const v = dense[(i + 1) % dense.length];
    cum[i + 1] = cum[i] + Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]);
  }
  const length = cum[dense.length];
  const count = Math.max(380, Math.round(length / 1.55));
  const step = length / count;
  const frames = new Array(count);
  let idx = 0;
  for (let i = 0; i < count; i += 1) {
    const ts = i * step;
    while (idx < dense.length - 1 && cum[idx + 1] < ts) idx += 1;
    const f = (ts - cum[idx]) / Math.max(1e-6, cum[idx + 1] - cum[idx]);
    const u = dense[idx];
    const v = dense[(idx + 1) % dense.length];
    frames[i] = { s: ts, x: u[0] + (v[0] - u[0]) * f, y: u[1] + (v[1] - u[1]) * f, z: u[2] + (v[2] - u[2]) * f, tx: 0, ty: 0, tz: 1, rx: 1, rz: 0, curv: 0 };
  }
  for (let i = 0; i < count; i += 1) {
    const a = frames[(i - 1 + count) % count];
    const b = frames[(i + 1) % count];
    const dx = b.x - a.x; const dy = b.y - a.y; const dz = b.z - a.z;
    const l = Math.max(1e-6, Math.hypot(dx, dy, dz));
    const tx = dx / l; const ty = dy / l; const tz = dz / l;
    const rl = Math.max(1e-6, Math.hypot(tz, tx));
    frames[i].tx = tx; frames[i].ty = ty; frames[i].tz = tz;
    frames[i].rx = -tz / rl; frames[i].rz = tx / rl;
  }
  for (let i = 0; i < count; i += 1) {
    const a = frames[(i - 2 + count) % count];
    const c = frames[i];
    const b = frames[(i + 2) % count];
    c.curv = ((b.tx - a.tx) * c.rx + (b.tz - a.tz) * c.rz) / (4 * step);
  }

  function sample(s) {
    const w = ((s % length) + length) % length;
    const e = w / step;
    const i0 = Math.floor(e) % count;
    const i1 = (i0 + 1) % count;
    const t = e - Math.floor(e);
    const a = frames[i0]; const b = frames[i1];
    const tx = a.tx + (b.tx - a.tx) * t; const ty = a.ty + (b.ty - a.ty) * t; const tz = a.tz + (b.tz - a.tz) * t;
    const tl = Math.max(1e-6, Math.hypot(tx, ty, tz));
    const ntx = tx / tl; const nty = ty / tl; const ntz = tz / tl;
    const rl = Math.max(1e-6, Math.hypot(ntz, ntx));
    return {
      s: w, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t,
      tx: ntx, ty: nty, tz: ntz, rx: -ntz / rl, rz: ntx / rl,
      curv: a.curv + (b.curv - a.curv) * t,
    };
  }

  function point(s, lat = 0, lift = 0) {
    const f = sample(s);
    return { x: f.x + f.rx * lat, y: f.y + lift, z: f.z + f.rz * lat, f };
  }

  function groundY(x, z) {
    let bestD2 = Infinity;
    let bestY = 0;
    for (let i = 0; i < count; i += 4) {
      const f = frames[i];
      const d2 = (x - f.x) ** 2 + (z - f.z) ** 2;
      if (d2 < bestD2) { bestD2 = d2; bestY = f.y; }
    }
    const dist = Math.sqrt(bestD2);
    if (dist <= 16.5) return bestY - 0.72;
    if (dist >= 76) return -1.85;
    const t = (dist - 16.5) / 59.5;
    const s = t * t * (3 - 2 * t);
    const hill = Math.sin(x * 0.04) * Math.cos(z * 0.04) * 1.4 * (1 - s);
    return (bestY - 0.72) * (1 - s) + (-1.85) * s + hill;
  }

  return { length, count, step, frames, sample, point, groundY };
}
