// Elevated chase camera keeping hero kart prominent while looking cleanly over the low spice cargo rack.

import { BOOST_PROFILE } from './boost.js';

export function makeChaseCam(camera) {
  const st = { x: 0, y: 6, z: -12, lx: 0, ly: 2, lz: 12, init: false, lock: null };
  return {
    setLock(cfg) { st.lock = cfg; },
    update(p, spline, dt, snap = false) {
      if (st.lock) {
        camera.position.set(st.lock.pos.x, st.lock.pos.y, st.lock.pos.z);
        camera.fov = st.lock.fov || 58;
        camera.updateProjectionMatrix();
        camera.lookAt(st.lock.look.x, st.lock.look.y, st.lock.look.z);
        return;
      }
      const dist = 8.4 - p.boost.flame * 0.4;
      const shift = -p.drift.yawVis * 3.0;
      const sh = Math.sin(p.heading);
      const ch = Math.cos(p.heading);
      const tx = p.wx - sh * dist + ch * shift;
      const ty = p.wy + 4.45;
      const tz = p.wz - ch * dist - sh * shift;
      const look = spline.point((p.s + 18) % spline.length, p.lat * 0.55, 1.35);
      if (!st.init || snap) {
        st.x = tx; st.y = ty; st.z = tz; st.lx = look.x; st.ly = look.y; st.lz = look.z; st.init = true;
      } else {
        const kp = Math.min(1, dt * 8.5);
        const kl = Math.min(1, dt * 11.0);
        st.x += (tx - st.x) * kp; st.y += (ty - st.y) * kp; st.z += (tz - st.z) * kp;
        st.lx += (look.x - st.lx) * kl; st.ly += (look.y - st.ly) * kl; st.lz += (look.z - st.lz) * kl;
      }
      camera.position.set(st.x, st.y, st.z);
      const wantFov = BOOST_PROFILE.baseFov + p.boost.fovAdd + (p.drift.on ? 3.5 : 0);
      camera.fov += (wantFov - camera.fov) * (snap ? 1 : Math.min(1, dt * 9));
      camera.updateProjectionMatrix();
      camera.lookAt(st.lx, st.ly, st.lz);
    },
  };
}
