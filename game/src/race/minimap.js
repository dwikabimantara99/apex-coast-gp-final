// Vector minimap displaying circuit loop, dashed gold shortcuts, and live racer markers.

import { sampleShortcut } from '../tracks/shortcuts.js';

export function makeMinimap(spline, shortcuts) {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 122;
  c.style.cssText = 'display:block;width:160px;height:122px;border-radius:12px;background:rgba(12,24,42,0.88);border:1.5px solid rgba(190,225,255,0.28);box-shadow:0 6px 18px rgba(0,0,0,0.34);';
  const ctx = c.getContext('2d');

  let minX = Infinity; let maxX = -Infinity; let minZ = Infinity; let maxZ = -Infinity;
  for (let i = 0; i < spline.count; i += 2) {
    const f = spline.frames[i];
    if (f.x < minX) minX = f.x; if (f.x > maxX) maxX = f.x;
    if (f.z < minZ) minZ = f.z; if (f.z > maxZ) maxZ = f.z;
  }
  const pad = 16;
  const sc = Math.min((c.width - pad * 2) / Math.max(1, maxX - minX), (c.height - pad * 2) / Math.max(1, maxZ - minZ));
  const ox = (c.width - (maxX - minX) * sc) * 0.5 - minX * sc;
  const oz = (c.height - (maxZ - minZ) * sc) * 0.5 - minZ * sc;
  const pt = (x, z) => [x * sc + ox, z * sc + oz];

  return {
    el: c,
    draw(karts) {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.beginPath();
      for (let i = 0; i <= spline.count; i += 3) {
        const f = spline.frames[i % spline.count];
        const [x, y] = pt(f.x, f.z);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(241,245,249,0.9)';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.8;
      for (const sObj of shortcuts) {
        const span = (sObj.endS - sObj.startS + spline.length) % spline.length;
        ctx.beginPath();
        for (let i = 0; i <= 12; i += 1) {
          const s = (sObj.startS + (i / 12) * span) % spline.length;
          const smp = sampleShortcut(sObj, s, spline.length);
          const f = spline.sample(s);
          const [x, y] = pt(f.x + f.rx * (smp ? smp.lat : sObj.entryLat), f.z + f.rz * (smp ? smp.lat : sObj.entryLat));
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      for (const k of karts) {
        if (k.isPlayer) continue;
        const [x, y] = pt(k.wx, k.wz);
        ctx.fillStyle = k.css;
        ctx.beginPath();
        ctx.arc(x, y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      const p = karts.find((k) => k.isPlayer);
      if (p) {
        const [x, y] = pt(p.wx, p.wz);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.css;
        ctx.beginPath();
        ctx.arc(x, y, 4.0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}
