// Executes all 9 comeback items and steps active homing/bouncing/mine/shockwave projectiles.

import { pushStackCrate, toppleStack } from '../feel/towerStack.js';
import { fireBoost, BOOST_PROFILE } from '../feel/boost.js';
import { triggerSpinOnce } from '../feel/spinOnce.js';

let pid = 1;

export function fireKartItem(kart, projectiles, len, emit) {
  const it = kart.item;
  if (!it) return false;
  kart.item = null;
  if (it.kind === 'shield') {
    kart.shieldOn = true;
    kart.shieldLeft = 9.0;
    emit('shield', kart);
    return true;
  }
  if (it.kind === 'boost') {
    fireBoost(kart.boost, BOOST_PROFILE.cellSec, BOOST_PROFILE.cellMult, 0xffb324, 'cell');
    pushStackCrate(kart.stack, 1);
    emit('boost', kart);
    return true;
  }
  if (it.kind === 'boost2') {
    fireBoost(kart.boost, 2.2, 1.38, 0xfacc15, 'twin', true);
    emit('boost', kart);
    return true;
  }
  if (it.kind === 'overdrive') {
    fireBoost(kart.boost, BOOST_PROFILE.overdriveSec, BOOST_PROFILE.overdriveMult, 0xff36c0, 'overdrive', true);
    kart.shieldOn = true;
    kart.shieldLeft = 3.5;
    emit('boost', kart);
    return true;
  }
  if (it.kind === 'tether') {
    fireBoost(kart.boost, 2.5, 1.40, 0x10b981, 'tether', true);
    pushStackCrate(kart.stack, 2);
    emit('boost', kart);
    return true;
  }
  if (it.kind === 'aoe') {
    projectiles.push({
      id: pid++, ownerId: kart.id, kind: 'aoe', label: 'STORM RING',
      s: (kart.s + 3) % len, lat: kart.lat, speed: kart.speed + 24, lv: 0,
      rad: 11.5, ttl: 1.45, color: 0xe879f9, alive: true, wx: kart.wx, wy: kart.wy, wz: kart.wz,
    });
    fireBoost(kart.boost, 1.15, 1.24, 0xe879f9, 'storm');
    emit('storm', kart);
    return true;
  }
  if (it.kind === 'mine') {
    projectiles.push({
      id: pid++, ownerId: kart.id, kind: 'mine', label: 'ANCHOR MINE',
      s: (kart.s - 3.6 + len) % len, lat: kart.lat, speed: 0, lv: 0,
      rad: 2.2, ttl: 18.0, color: 0xef4444, alive: true, wx: kart.wx, wy: kart.wy, wz: kart.wz,
    });
    return true;
  }
  const homing = it.kind === 'homing';
  projectiles.push({
    id: pid++, ownerId: kart.id, kind: it.kind, label: homing ? 'PULSE DART' : 'RICOCHET DISC',
    s: (kart.s + 3.8) % len, lat: kart.lat, speed: Math.max(58, kart.speed + 26),
    lv: homing ? 0 : (kart.steer >= 0 ? 7.5 : -7.5), rad: 2.2, ttl: 4.5,
    color: homing ? 0xff4d6d : 0xfb923c, alive: true, wx: kart.wx, wy: kart.wy, wz: kart.wz,
  });
  emit('fire', kart);
  return true;
}

export function tickProjectiles(projectiles, karts, spline, halfW, dt, onHit) {
  const len = spline.length;
  for (const p of projectiles) {
    if (!p.alive) continue;
    p.ttl -= dt;
    if (p.ttl <= 0) { p.alive = false; continue; }
    p.s = ((p.s + p.speed * dt) % len + len) % len;
    if (p.kind === 'homing') {
      let best = null; let bestD = 72;
      for (const k of karts) {
        if (k.id === p.ownerId) continue;
        let ds = k.s - p.s; if (ds < -len * 0.5) ds += len;
        if (ds > 0 && ds < bestD) { bestD = ds; best = k; }
      }
      if (best) p.lat += Math.max(-14, Math.min(14, (best.lat - p.lat) * 4.5)) * dt;
    } else if (p.kind === 'bounce') {
      p.lat += p.lv * dt;
      if (Math.abs(p.lat) > halfW) { p.lat = Math.sign(p.lat) * halfW; p.lv = -p.lv; }
    }
    const pt = spline.point(p.s, p.lat, 0.72);
    p.wx = pt.x; p.wy = pt.y; p.wz = pt.z;
    for (const k of karts) {
      if (k.id === p.ownerId) continue;
      let ds = Math.abs(k.s - p.s); if (ds > len * 0.5) ds = len - ds;
      if (ds < p.rad && Math.abs(k.lat - p.lat) < p.rad) {
        if (triggerSpinOnce(k.spin, k, p.label)) {
          const lost = toppleStack(k.stack, 1);
          onHit(k, p, lost);
        }
        if (p.kind !== 'aoe') { p.alive = false; break; }
      }
    }
  }
}
