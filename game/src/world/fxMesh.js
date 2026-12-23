// Visual FX system: translucent "?" item boxes, drift smoke puffs, spark streaks, curved tire skidmarks,
// tumbling cargo crates, confetti burst at finish, projectiles, and 1.5s telegraph arcs.

import { DRIFT_BANDS } from '../feel/drift.js';
import { CARGO_COLORS } from '../feel/towerStack.js';
import { sampleArcPoints, TELEGRAPH_CFG } from '../items/telegraph.js';
import { makeItemCrateTex } from './textures.js';

const THREE = window.THREE;

export function buildFxSystem(scene, simState) {
  const { spline, pickups } = simState;
  const boxTex = makeItemCrateTex();
  const boxMeshes = pickups.map((p) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.92, 0.92),
      new THREE.MeshBasicMaterial({ map: boxTex, transparent: true, opacity: 0.92 }),
    );
    const pt = spline.point(p.s, p.lat, 1.05);
    m.position.set(pt.x, pt.y, pt.z);
    scene.add(m);
    return m;
  });

  // Drift tire smoke puffs (compact subtle wisps behind rear tires, never blocking exhaust/kart!)
  const smokePool = [];
  const smokeGeo = new THREE.DodecahedronGeometry(0.32, 1);
  for (let i = 0; i < 48; i += 1) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.22 });
    const mesh = new THREE.Mesh(smokeGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    smokePool.push({ mesh, mat, life: 0, maxLife: 0.40, vy: 1.0 });
  }
  let smIdx = 0;

  // Drift sparks (Cyan / Amber / Magenta / White streaks)
  const sparks = [];
  const spGeo = new THREE.BoxGeometry(0.11, 0.11, 0.68);
  for (let i = 0; i < 90; i += 1) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb324 });
    const mesh = new THREE.Mesh(spGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    sparks.push({ mesh, mat, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.30 });
  }
  let spIdx = 0;

  // Tire skidmarks
  const skids = [];
  const skGeo = new THREE.PlaneGeometry(0.45, 2.2);
  const skMat = new THREE.MeshBasicMaterial({ color: 0x090d14, transparent: true, opacity: 0.72 });
  for (let i = 0; i < 110; i += 1) {
    const m = new THREE.Mesh(skGeo, skMat);
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    scene.add(m);
    skids.push(m);
  }
  let skIdx = 0;

  // Tumbling crate debris on topple/hit
  const debris = [];
  const dbGeo = new THREE.BoxGeometry(0.52, 0.30, 0.54);
  for (let i = 0; i < 20; i += 1) {
    const m = new THREE.Mesh(dbGeo, new THREE.MeshLambertMaterial({ color: CARGO_COLORS[i % CARGO_COLORS.length].wood }));
    m.visible = false;
    scene.add(m);
    debris.push({ m, vx: 0, vy: 0, vz: 0, life: 0 });
  }
  let dbIdx = 0;

  // Confetti ribbons for P1 Finish!
  const confetti = [];
  const cfCols = [0xffd166, 0xef4444, 0x22d3ee, 0x22c55e, 0xe879f9, 0xf97316];
  for (let i = 0; i < 70; i += 1) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22), new THREE.MeshBasicMaterial({ color: cfCols[i % cfCols.length], side: THREE.DoubleSide }));
    m.visible = false;
    scene.add(m);
    confetti.push({ m, vx: 0, vy: 0, vz: 0, active: false });
  }

  // Telegraph arc nodes
  const arcDots = [];
  for (let i = 0; i <= TELEGRAPH_CFG.dots; i += 1) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: TELEGRAPH_CFG.colorHex }));
    d.visible = false;
    scene.add(d);
    arcDots.push(d);
  }
  const projMeshes = new Map();

  function emitDriftForKart(k, bursts = 2) {
    const band = DRIFT_BANDS[Math.max(1, k.drift.tier)] || DRIFT_BANDS[1];
    const yaw = k.heading + k.drift.yawVis;
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    for (const side of [-0.96, 0.96]) {
      const wx = k.wx + cosY * side - sinY * 0.92;
      const wz = k.wz - sinY * side - cosY * 0.92;
      const sk = skids[skIdx++ % skids.length];
      sk.position.set(wx, k.wy + 0.08, wz);
      sk.rotation.z = -yaw;
      sk.visible = true;

      const sm = smokePool[smIdx++ % smokePool.length];
      sm.mesh.position.set(wx - sinY * 0.85, k.wy + 0.30, wz - cosY * 0.85);
      sm.mesh.scale.setScalar(0.65 + ((smIdx % 3) * 0.16));
      sm.life = 0.36;
      sm.maxLife = 0.36;
      sm.mesh.visible = true;

      for (let i = 0; i < bursts; i += 1) {
        const sp = sparks[spIdx++ % sparks.length];
        const ang = yaw + Math.PI - (k.drift.side || 1) * 0.95 + (((spIdx * 37) % 100) / 100 - 0.5) * 0.9;
        sp.mesh.position.set(wx, k.wy + 0.26, wz);
        sp.mesh.rotation.y = ang;
        sp.mat.color.setHex(spIdx % 3 === 0 ? 0xffffff : band.hex);
        const spd = 8 + (spIdx % 7);
        sp.vx = Math.sin(ang) * spd;
        sp.vy = 2.6 + (spIdx % 4) * 0.6;
        sp.vz = Math.cos(ang) * spd;
        sp.life = 0.28;
        sp.maxLife = 0.28;
        sp.mesh.visible = true;
      }
    }
  }

  function scatterCrates(kart, count = 5) {
    for (let i = 0; i < Math.max(2, count); i += 1) {
      const db = debris[dbIdx++ % debris.length];
      const a = (i / Math.max(2, count)) * Math.PI * 2 + 0.4;
      db.m.position.set(kart.wx, kart.wy + 1.4, kart.wz);
      db.vx = Math.cos(a) * 6.8;
      db.vy = 6.0 + (i % 3) * 1.4;
      db.vz = Math.sin(a) * 6.8;
      db.life = 1.2;
      db.m.visible = true;
    }
  }

  function spawnConfettiBurst(origin) {
    for (let i = 0; i < confetti.length; i += 1) {
      const cf = confetti[i];
      const ang = (i * 2.399) % (Math.PI * 2);
      const r = 2 + (i % 9) * 1.65;
      cf.m.position.set(origin.x + Math.cos(ang) * r, origin.y + 2.0 + (i % 7) * 1.35, origin.z + Math.sin(ang) * r);
      cf.m.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      cf.vx = Math.cos(ang) * 1.2;
      cf.vy = -1.6 - (i % 3) * 0.5;
      cf.vz = Math.sin(ang) * 1.2;
      cf.active = true;
      cf.m.visible = true;
    }
  }

  function update(dt, sim) {
    for (let i = 0; i < sim.pickups.length; i += 1) {
      const p = sim.pickups[i];
      const m = boxMeshes[i];
      m.visible = p.active;
      if (p.active) {
        const pt = spline.point(p.s, p.lat, 1.05 + Math.sin(p.phase) * 0.16);
        m.position.set(pt.x, pt.y, pt.z);
        m.rotation.y = p.phase;
      }
    }
    for (const k of sim.karts) {
      if (k.drift.on && k.speed > 14) emitDriftForKart(k, k.isPlayer ? 2 : 1);
    }
    for (const ev of sim.events) {
      if (ev.type === 'topple' || ev.type === 'hit') scatterCrates(ev.kart, ev.lost || 4);
    }
    for (const sm of smokePool) {
      if (sm.life <= 0) continue;
      sm.life -= dt;
      if (sm.life <= 0) { sm.mesh.visible = false; continue; }
      sm.mesh.position.y += sm.vy * dt;
      sm.mat.opacity = 0.22 * (sm.life / sm.maxLife);
    }
    for (const sp of sparks) {
      if (sp.life <= 0) continue;
      sp.life -= dt;
      if (sp.life <= 0) { sp.mesh.visible = false; continue; }
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      sp.vy -= 14 * dt;
    }
    for (const db of debris) {
      if (db.life <= 0) continue;
      db.life -= dt;
      if (db.life <= 0) { db.m.visible = false; continue; }
      db.m.position.x += db.vx * dt;
      db.m.position.y += db.vy * dt;
      db.m.position.z += db.vz * dt;
      db.vy -= 16 * dt;
      db.m.rotation.x += 5.5 * dt;
      db.m.rotation.z += 4.2 * dt;
    }
    for (const cf of confetti) {
      if (!cf.active) continue;
      cf.m.position.x += cf.vx * dt;
      cf.m.position.y += cf.vy * dt;
      cf.m.position.z += cf.vz * dt;
      cf.m.rotation.x += 3.0 * dt;
      cf.m.rotation.y += 2.2 * dt;
    }
    const alive = new Set();
    for (const pr of sim.projectiles) {
      if (!pr.alive) continue;
      alive.add(pr.id);
      let m = projMeshes.get(pr.id);
      if (!m) {
        const g = pr.kind === 'aoe' ? new THREE.TorusGeometry(2.6, 0.25, 8, 22) : new THREE.OctahedronGeometry(0.66, 0);
        m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: pr.color }));
        if (pr.kind === 'aoe') m.rotation.x = Math.PI / 2;
        scene.add(m);
        projMeshes.set(pr.id, m);
      }
      m.position.set(pr.wx, pr.wy + 0.4, pr.wz);
      m.rotation.y += dt * 7;
    }
    for (const [id, m] of projMeshes.entries()) {
      if (!alive.has(id)) { scene.remove(m); projMeshes.delete(id); }
    }
    const arc = sim.customArc || sim.threat;
    if (arc) {
      const pts = sampleArcPoints(arc.from, arc.to);
      for (let i = 0; i < arcDots.length; i += 1) {
        arcDots[i].visible = true;
        arcDots[i].position.set(pts[i].x, pts[i].y, pts[i].z);
      }
    } else {
      for (const d of arcDots) d.visible = false;
    }
  }

  return { update, emitDriftForKart, scatterCrates, spawnConfettiBurst };
}
