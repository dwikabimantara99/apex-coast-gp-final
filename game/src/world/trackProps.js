// Grounded coastal pine trees (sunk deep into slopes), shrubs, weathered stone guardrails, pit tent & flags.

import { TRACK_EDGES } from '../tracks/edges.js';
import { sampleShortcut } from '../tracks/shortcuts.js';
import { makeStoneTex, makeCheckerTex, makeChevronSignTex } from './textures.js';
import { makeRng } from '../core/prng.js';

const THREE = window.THREE;

function makePineTree(trunkMat, leafMatA, leafMatB, scale) {
  const g = new THREE.Group();
  // Sink trunk -1.6m below origin so tree bases NEVER float on steep coastal slopes!
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.44 * scale, 4.8 * scale, 6), trunkMat);
  trunk.position.y = 0.8 * scale;
  g.add(trunk);
  const tiers = [
    [2.6, 4.2, 3.3, leafMatA],
    [2.05, 3.7, 5.4, leafMatB],
    [1.45, 3.2, 7.2, leafMatA],
    [0.85, 2.5, 8.7, leafMatB],
  ];
  for (const [r, h, y, m] of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r * scale, h * scale, 7), m);
    cone.position.y = y * scale;
    g.add(cone);
  }
  return g;
}

export function buildPitAndFlags(spline, halfWidth) {
  const g = new THREE.Group();
  const f = spline.sample(0);
  const angle = Math.atan2(f.tx, f.tz);
  const checkerMat = new THREE.MeshBasicMaterial({ map: makeCheckerTex(8, 6), side: THREE.DoubleSide });
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

  // White peaked pit pavilion tent neatly positioned on right shoulder behind start line
  const tent = new THREE.Group();
  const wallMat = new THREE.MeshLambertMaterial({ color: 0xeef2f6 });
  const roofMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.8, 9.5), wallMat);
  base.position.y = 1.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.4, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 5.1;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
  finial.position.y = 6.9;
  tent.add(base, roof, finial);
  const tx = f.x + f.rx * (halfWidth + 10.5) + f.tx * 5.0;
  const tz = f.z + f.rz * (halfWidth + 10.5) + f.tz * 5.0;
  tent.position.set(tx, f.y - 0.6, tz);
  tent.rotation.y = angle;
  g.add(tent);

  // Checkered flags beside start gantry
  for (const side of [-1, 1]) {
    const fg = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 9.5, 6), poleMat);
    pole.position.y = 4.4;
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), checkerMat);
    cloth.position.set(1.6, 8.1, 0);
    fg.add(pole, cloth);
    const fx = f.x + f.rx * side * (halfWidth + 3.4) + f.tx * 2.5;
    const fz = f.z + f.rz * side * (halfWidth + 3.4) + f.tz * 2.5;
    fg.position.set(fx, f.y - 0.4, fz);
    fg.rotation.y = angle;
    g.add(fg);
  }

  // Yellow ">>>" chevron turn sign on left shoulder before start gantry
  const chevMat = new THREE.MeshBasicMaterial({ map: makeChevronSignTex() });
  const signG = new THREE.Group();
  const sPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.0, 0.28), poleMat);
  sPost.position.y = 1.3;
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.5, 0.24), [poleMat, poleMat, poleMat, poleMat, chevMat, chevMat]);
  board.position.y = 2.9;
  signG.add(sPost, board);
  const sf = spline.sample(spline.length - 10);
  signG.position.set(sf.x + sf.rx * -(halfWidth + 5.2), sf.y - 0.2, sf.z + sf.rz * -(halfWidth + 5.2));
  signG.rotation.y = Math.atan2(sf.tx, sf.tz);
  g.add(signG);

  return g;
}

export function buildRoadsideScenery(spline, halfWidth, shortcuts, biome, seed) {
  const g = new THREE.Group();
  const rng = makeRng(seed);
  const stoneMat = new THREE.MeshLambertMaterial({ map: makeStoneTex() });
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5c3c24 });
  const leafA = new THREE.MeshLambertMaterial({ color: biome.pineHex, flatShading: true });
  const leafB = new THREE.MeshLambertMaterial({ color: biome.grassDarkHex, flatShading: true });
  const lampPostMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });

  // Weathered low stone guardrails (leaving open gap at every shortcut entrance!)
  for (let s = 10; s < spline.length; s += 14) {
    const f = spline.sample(s);
    const yaw = Math.atan2(f.tx, f.tz);
    for (const side of [-1, 1]) {
      const gap = shortcuts.some((sc) => sc.side === side && sampleShortcut(sc, s, spline.length) !== null);
      if (gap) continue;
      const lat = side * (halfWidth + TRACK_EDGES.wallExtra + 0.5);
      const bx = f.x + f.rx * lat;
      const bz = f.z + f.rz * lat;
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.25, 4.9), stoneMat);
      block.position.set(bx, f.y + 0.32, bz);
      block.rotation.y = yaw;
      g.add(block);
    }
  }

  // Coastal streetlamps spacing outside kerbs
  for (let s = 28; s < spline.length; s += 56) {
    const f = spline.sample(s);
    const side = (Math.floor(s / 56) % 2 === 0) ? 1 : -1;
    const gap = shortcuts.some((sc) => sc.side === side && sampleShortcut(sc, s, spline.length) !== null);
    if (gap) continue;
    const lat = side * (halfWidth + TRACK_EDGES.wallExtra + 2.2);
    const lx = f.x + f.rx * lat;
    const lz = f.z + f.rz * lat;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 6), lampPostMat);
    pole.position.set(lx, f.y + 2.1, lz);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), lampGlowMat);
    globe.position.set(lx, f.y + 4.85, lz);
    g.add(pole, globe);
  }

  // Dense grounded coastal pine groves & shrubs (deeply embedded into terrain)
  for (let s = 8; s < spline.length; s += 16) {
    const f = spline.sample(s);
    for (const side of [-1, 1]) {
      const dist = halfWidth + 11.5 + rng() * 26;
      const px = f.x + f.rx * side * dist;
      const pz = f.z + f.rz * side * dist;
      const gy = spline.groundY(px, pz);
      if (gy < 0.0) continue;
      const nearSc = shortcuts.some((sc) => {
        const smp = sampleShortcut(sc, s, spline.length);
        return smp && Math.abs(side * dist - smp.lat) < 8.0;
      });
      if (nearSc) continue;

      if (rng() > 0.28) {
        const tree = makePineTree(trunkMat, leafA, leafB, 0.78 + rng() * 0.55);
        tree.position.set(px, gy, pz);
        tree.rotation.y = rng() * Math.PI * 2;
        g.add(tree);
      } else {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 + rng() * 0.9, 0), leafB);
        bush.scale.set(1.3, 0.72, 1.2);
        bush.position.set(px, gy + 0.18, pz);
        g.add(bush);
      }
    }
  }
  return g;
}
