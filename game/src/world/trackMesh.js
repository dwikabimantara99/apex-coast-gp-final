// Builds the complete 3D track ribbon: double-sided wet-sheen asphalt, crimson/cream bevelled kerbs,
// visible timber shortcut ramps with unclipped SHORTCUT >>> signs, APEX COAST GP gantry & grid boxes.

import { TRACK_EDGES } from '../tracks/edges.js';
import { sampleShortcut } from '../tracks/shortcuts.js';
import { targetApexLat } from '../tracks/lines.js';
import { makeGridSlots } from '../race/gridStart.js';
import { makeAsphaltTex, makeCheckerTex, makeGantryBannerTex, makeShortcutWoodTex, makeShortcutSignTex } from './textures.js';
import { buildPitAndFlags, buildRoadsideScenery } from './trackProps.js';

const THREE = window.THREE;

function buildRibbon(spline, latL, latR, yOff) {
  const n = spline.count;
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= n; i += 1) {
    const f = spline.frames[i % n];
    const v = i / n;
    pos.push(f.x + f.rx * latL, f.y + yOff, f.z + f.rz * latL, f.x + f.rx * latR, f.y + yOff, f.z + f.rz * latR);
    uv.push(0, v, 1, v);
    if (i < n) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function buildKerbs(spline, halfW, shortcuts) {
  const n = spline.count;
  const pos = [];
  const col = [];
  const idx = [];
  const cRed = new THREE.Color(TRACK_EDGES.redHex);
  const cCream = new THREE.Color(TRACK_EDGES.creamHex);
  for (const side of [-1, 1]) {
    const a = Math.min(side * halfW, side * (halfW + TRACK_EDGES.kerbW));
    const b = Math.max(side * halfW, side * (halfW + TRACK_EDGES.kerbW));
    let off = pos.length / 3;
    for (let i = 0; i < n; i += 1) {
      const f0 = spline.frames[i];
      const f1 = spline.frames[(i + 1) % n];
      if (shortcuts.some((sc) => sc.side === side && sampleShortcut(sc, f0.s, spline.length) !== null)) continue;
      const c = Math.floor(f0.s / TRACK_EDGES.kerbStripeLen) % 2 === 0 ? cRed : cCream;
      pos.push(
        f0.x + f0.rx * a, f0.y + 0.08, f0.z + f0.rz * a,
        f0.x + f0.rx * b, f0.y + 0.08, f0.z + f0.rz * b,
        f1.x + f1.rx * a, f1.y + 0.08, f1.z + f1.rz * a,
        f1.x + f1.rx * b, f1.y + 0.08, f1.z + f1.rz * b,
      );
      for (let k = 0; k < 4; k += 1) col.push(c.r, c.g, c.b);
      idx.push(off, off + 1, off + 2, off + 1, off + 3, off + 2);
      off += 4;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}

function buildApexRibbon(spline, halfW) {
  const n = spline.count;
  const pos = [];
  const idx = [];
  for (let i = 0; i <= n; i += 1) {
    const f = spline.frames[i % n];
    const lat = targetApexLat(f.curv, halfW);
    pos.push(f.x + f.rx * (lat - 0.38), f.y + 0.055, f.z + f.rz * (lat - 0.38), f.x + f.rx * (lat + 0.38), f.y + 0.055, f.z + f.rz * (lat + 0.38));
    if (i < n) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
}

function buildShortcutRamps(spline, shortcuts) {
  const g = new THREE.Group();
  const deckMat = new THREE.MeshLambertMaterial({ map: makeShortcutWoodTex(), side: THREE.DoubleSide });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x5c3818 });
  const signMat = new THREE.MeshBasicMaterial({ map: makeShortcutSignTex() });
  const yellowMat = new THREE.MeshBasicMaterial({ color: 0xffd230 });

  for (const sc of shortcuts) {
    const span = (sc.endS - sc.startS + spline.length) % spline.length;
    const steps = 28;
    const pos = [];
    const uv = [];
    const idx = [];
    for (let i = 0; i <= steps; i += 1) {
      const frac = i / steps;
      const s = (sc.startS + frac * span) % spline.length;
      const smp = sampleShortcut(sc, s, spline.length) || { lat: sc.entryLat, lift: 0, halfW: sc.width * 0.5 };
      const f = spline.sample(s);
      pos.push(
        f.x + f.rx * (smp.lat - smp.halfW), f.y + smp.lift + 0.16, f.z + f.rz * (smp.lat - smp.halfW),
        f.x + f.rx * (smp.lat + smp.halfW), f.y + smp.lift + 0.16, f.z + f.rz * (smp.lat + smp.halfW),
      );
      uv.push(0, frac, 1, frac);
      if (i < steps) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
      if (i > 0 && i < steps && i % 7 === 0) {
        const cx = f.x + f.rx * smp.lat;
        const cz = f.z + f.rz * smp.lat;
        const gy = spline.groundY(cx, cz);
        const h = Math.max(1.2, f.y + smp.lift - gy + 0.6);
        for (const off of [-smp.halfW * 0.82, smp.halfW * 0.82]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, h, 0.45), woodMat);
          post.position.set(f.x + f.rx * (smp.lat + off), gy + h * 0.5, f.z + f.rz * (smp.lat + off));
          g.add(post);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, deckMat));

    // Bold unclipped "SHORTCUT >>>" arch spanning the timber ramp entrance!
    const archS = (sc.startS + span * 0.14) % spline.length;
    const smp = sampleShortcut(sc, archS, spline.length);
    const af = spline.sample(archS);
    if (smp) {
      const arch = new THREE.Group();
      const postH = 4.6;
      const w = sc.width + 0.6;
      const lp = new THREE.Mesh(new THREE.BoxGeometry(0.5, postH, 0.5), woodMat);
      lp.position.set(-w * 0.5, postH * 0.5, 0);
      const rp = lp.clone();
      rp.position.x = w * 0.5;
      const board = new THREE.Mesh(new THREE.BoxGeometry(w + 1.8, 1.85, 0.65), [yellowMat, yellowMat, yellowMat, yellowMat, signMat, signMat]);
      board.position.set(0, postH + 0.35, 0);
      arch.add(lp, rp, board);
      arch.position.set(af.x + af.rx * smp.lat, af.y + smp.lift, af.z + af.rz * smp.lat);
      arch.rotation.y = Math.atan2(af.tx, af.tz);
      g.add(arch);
    }
  }
  return g;
}

function buildApexGantry(spline, halfW) {
  const g = new THREE.Group();
  const f = spline.sample(0);
  const yaw = Math.atan2(f.tx, f.tz);

  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(halfW * 2, 2.8),
    new THREE.MeshBasicMaterial({ map: makeCheckerTex(16, 4) }),
  );
  stripe.rotation.x = -Math.PI / 2;
  stripe.rotation.z = -yaw;
  stripe.position.set(f.x, f.y + 0.08, f.z);
  g.add(stripe);

  // Staggered 2x4 painted grid lines
  const gridMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
  for (const sl of makeGridSlots(8, spline.length)) {
    const pt = spline.point(sl.s, sl.lat, 0.07);
    const box = new THREE.Group();
    const front = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.32), gridMat);
    front.rotation.x = -Math.PI / 2;
    front.position.set(0, 0, 1.8);
    const sideL = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 3.2), gridMat);
    sideL.rotation.x = -Math.PI / 2;
    sideL.position.set(-1.2, 0, 0.25);
    const sideR = sideL.clone();
    sideR.position.x = 1.2;
    box.add(front, sideL, sideR);
    box.position.set(pt.x, pt.y, pt.z);
    box.rotation.y = Math.atan2(pt.f.tx, pt.f.tz);
    g.add(box);
  }

  // Iconic navy & gold "APEX COAST GP" gantry arch with 3 countdown lights
  const gantry = new THREE.Group();
  const span = halfW * 2 + 2.8;
  const h = 7.4;
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x0f1d32 });
  const checkMat = new THREE.MeshBasicMaterial({ map: makeCheckerTex(4, 12) });
  const bannerMat = new THREE.MeshBasicMaterial({ map: makeGantryBannerTex() });

  const lp = new THREE.Mesh(new THREE.BoxGeometry(1.15, h, 1.15), darkMat);
  lp.position.set(-span * 0.5, h * 0.5, 0);
  const rp = lp.clone();
  rp.position.x = span * 0.5;
  const lc = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.2, 1.25), checkMat);
  lc.position.set(-span * 0.5, h - 1.1, 0);
  const rc = lc.clone();
  rc.position.x = span * 0.5;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 1.8, 1.95, 1.1), [darkMat, darkMat, darkMat, darkMat, bannerMat, bannerMat]);
  beam.position.set(0, h + 0.4, 0);
  const house = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 0.85), darkMat);
  house.position.set(0, h - 1.25, 0);
  gantry.add(lp, rp, lc, rc, beam, house);

  const bulbs = [];
  for (let i = 0; i < 3; i += 1) {
    const bm = new THREE.MeshBasicMaterial({ color: 0x263244 });
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), bm);
    s1.position.set((i - 1) * 1.65, h - 1.25, -0.42);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), bm);
    s2.position.set((i - 1) * 1.65, h - 1.25, 0.42);
    gantry.add(s1, s2);
    bulbs.push(bm);
  }
  gantry.position.set(f.x, f.y, f.z);
  gantry.rotation.y = yaw;
  g.add(gantry);

  return {
    group: g,
    setLights(n) {
      for (let i = 0; i < 3; i += 1) {
        if (n >= 4) bulbs[i].color.setHex(0x22c55e);
        else if (i < n) bulbs[i].color.setHex(0xff3030);
        else bulbs[i].color.setHex(0x263244);
      }
    },
  };
}

export function buildCoastTrack(scene, simState) {
  const { spline, track, biome, shortcuts, pads } = simState;
  const root = new THREE.Group();

  root.add(new THREE.Mesh(
    buildRibbon(spline, -(track.halfWidth + 5.2), track.halfWidth + 5.2, -0.05),
    new THREE.MeshLambertMaterial({ color: biome.sandHex, side: THREE.DoubleSide }),
  ));
  root.add(new THREE.Mesh(
    buildRibbon(spline, -track.halfWidth, track.halfWidth, 0.04),
    new THREE.MeshPhongMaterial({ map: makeAsphaltTex(biome.asphaltHex), shininess: 18, specular: 0x202733, side: THREE.DoubleSide }),
  ));
  root.add(buildKerbs(spline, track.halfWidth, shortcuts));
  root.add(buildApexRibbon(spline, track.halfWidth));
  root.add(buildShortcutRamps(spline, shortcuts));

  const padCore = new THREE.MeshBasicMaterial({ color: 0x22eeff });
  const padEdge = new THREE.MeshBasicMaterial({ color: 0xffd166 });
  for (const pd of pads) {
    const pt = spline.point(pd.s, pd.lat, 0.07);
    const pg = new THREE.Group();
    const r = new THREE.Mesh(new THREE.PlaneGeometry(pd.w + 0.5, pd.l + 0.5), padEdge);
    r.rotation.x = -Math.PI / 2;
    const c = new THREE.Mesh(new THREE.PlaneGeometry(pd.w, pd.l), padCore);
    c.rotation.x = -Math.PI / 2;
    c.position.y = 0.015;
    pg.add(r, c);
    pg.position.set(pt.x, pt.y, pt.z);
    pg.rotation.y = Math.atan2(pt.f.tx, pt.f.tz);
    root.add(pg);
  }

  const gantry = buildApexGantry(spline, track.halfWidth);
  root.add(gantry.group);
  root.add(buildPitAndFlags(spline, track.halfWidth));
  root.add(buildRoadsideScenery(spline, track.halfWidth, shortcuts, biome, track.index * 47 + 19));

  scene.add(root);
  return { root, setLights: gantry.setLights };
}
