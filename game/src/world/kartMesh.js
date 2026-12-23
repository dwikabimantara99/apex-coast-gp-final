// Detailed mechanical low-poly kart rig: sculpted chassis, grooved tires & colored rims, articulated driver,
// twin metallic exhausts with dual-layer flames, low strapped wooden cargo rack holding spice barrels & crates,
// translucent shield dome, and bright 360° 1x SPIN vortex ring.

import { CARGO_COLORS } from '../feel/towerStack.js';

const THREE = window.THREE;

export function makeKartMesh(kart) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Soft dark grounded contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 16),
    new THREE.MeshBasicMaterial({ color: 0x050911, transparent: true, opacity: 0.48 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  shadow.scale.set(1.0, 1.38, 1);
  root.add(shadow);

  const paint = new THREE.MeshPhongMaterial({ color: kart.body, shininess: 48, specular: 0x444c5a });
  const trim = new THREE.MeshLambertMaterial({ color: kart.accent });
  const metal = new THREE.MeshPhongMaterial({ color: 0x94a3b8, shininess: 70 });
  const tireMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
  const suitMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
  const helmMat = new THREE.MeshPhongMaterial({ color: kart.helmet, shininess: 65 });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

  // Lower floorpan + sculpted side pods + tapered nose fairing
  const pan = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 2.75), darkMat);
  pan.position.y = 0.30;
  body.add(pan);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.36, 2.38), paint);
  deck.position.set(0, 0.48, 0.04);
  body.add(deck);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.30, 0.98), paint);
  nose.position.set(0, 0.44, 1.48);
  body.add(nose);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.20, 0.28), trim);
  bumper.position.set(0, 0.35, 1.94);
  body.add(bumper);
  for (const s of [-0.88, 0.88]) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 1.38), paint);
    pod.position.set(s, 0.46, 0.05);
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.56), trim);
    vent.position.set(s, 0.52, -0.08);
    body.add(pod, vent);
  }

  // Rear wing tailored by chassis style
  if (kart.style === 'wing' || kart.style === 'sprint') {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.10, 0.34), trim);
    wing.position.set(0, 1.02, -1.26);
    for (const s of [-0.62, 0.62]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.18), darkMat);
      strut.position.set(s, 0.78, -1.22);
      body.add(strut);
    }
    body.add(wing);
  } else if (kart.style === 'rally') {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.13, 0.26), metal);
    bar.position.set(0, 0.94, -1.20);
    body.add(bar);
  }

  // Chunky tires with bright contrasting rims
  const wheels = [];
  for (const [wx, wy, wz] of [[-0.96, 0.38, 0.98], [0.96, 0.38, 0.98], [-1.04, 0.43, -0.86], [1.04, 0.43, -0.86]]) {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(wy, wy, 0.40, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(wy * 0.55, wy * 0.55, 0.43, 8), new THREE.MeshBasicMaterial({ color: kart.accent }));
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    wg.position.set(wx, wy, wz);
    body.add(wg);
    wheels.push(wg);
  }

  // Twin metallic angled exhausts + dual-layer boost flames
  const flames = [];
  const fOuterMat = new THREE.MeshBasicMaterial({ color: 0xffaa22, transparent: true, opacity: 0.92 });
  const fInnerMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96 });
  for (const s of [-0.42, 0.42]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.58, 10), metal);
    pipe.rotation.x = Math.PI / 2 + 0.14;
    pipe.position.set(s, 0.50, -1.42);
    body.add(pipe);

    const fg = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.55, 9), fOuterMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.z = -0.78;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.92, 8), fInnerMat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.z = -0.46;
    fg.add(outer, inner);
    fg.position.set(s, 0.46, -1.66);
    fg.visible = false;
    body.add(fg);
    flames.push(fg);
  }

  // Articulated driver torso, arms, helmet & dark visor (seated slightly forward so cargo stays visible & low!)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.56, 0.46), suitMat);
  torso.position.set(0, 0.96, 0.30);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.48), paint);
  stripe.position.set(0, 0.96, 0.30);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.37, 14, 12), helmMat);
  head.position.set(0, 1.48, 0.32);
  const helmStripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.72), trim);
  helmStripe.position.set(0, 1.58, 0.32);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.17, 0.24), darkMat);
  visor.position.set(0, 1.49, 0.60);
  body.add(torso, stripe, head, helmStripe, visor);
  for (const s of [-0.42, 0.42]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.58), suitMat);
    arm.position.set(s, 1.02, 0.64);
    arm.rotation.y = s > 0 ? -0.25 : 0.25;
    body.add(arm);
  }

  // LOW REAR CARGO RACK holding strapped wooden crates + spice barrels (max x5, <=1.15x kart height!)
  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 0.88), new THREE.MeshLambertMaterial({ color: 0x5c3818 }));
  rack.position.set(0, 0.72, -0.76);
  body.add(rack);
  const stackPivot = new THREE.Group();
  stackPivot.position.set(0, 0.78, -0.76);
  body.add(stackPivot);

  const cargoMeshes = [];
  for (let i = 0; i < 5; i += 1) {
    const spec = CARGO_COLORS[i % CARGO_COLORS.length];
    const row = Math.floor(i / 2);
    const col = i % 2;
    const cg = new THREE.Group();
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.60), new THREE.MeshLambertMaterial({ color: spec.wood }));
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.08, 0.62), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 10), new THREE.MeshLambertMaterial({ color: spec.lid }));
    barrel.position.y = 0.21;
    cg.add(crate, strap, barrel);
    const xPos = i === 4 ? 0 : (col === 0 ? -0.32 : 0.32);
    cg.position.set(xPos, 0.16 + row * 0.38, 0);
    cg.visible = false;
    stackPivot.add(cg);
    cargoMeshes.push(cg);
  }

  const shield = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.28, wireframe: true }),
  );
  shield.position.y = 0.92;
  shield.visible = false;
  root.add(shield);

  // Vivid 360° SPIN_ONCE vortex rings (unmistakable in Shot 3!)
  const spinRing = new THREE.Group();
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.16, 8, 28), new THREE.MeshBasicMaterial({ color: 0xff36c0 }));
  ringA.rotation.x = Math.PI / 2;
  ringA.position.y = 0.68;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.13, 8, 24), new THREE.MeshBasicMaterial({ color: 0x22eeff }));
  ringB.rotation.x = Math.PI / 2;
  ringB.position.y = 1.38;
  spinRing.add(ringA, ringB);
  spinRing.visible = false;
  root.add(spinRing);

  return {
    root,
    sync(k) {
      root.position.set(k.wx, k.wy, k.wz);
      root.rotation.y = k.heading;
      body.rotation.y = k.drift.yawVis + (k.spin.active ? k.spin.rad : 0);
      body.rotation.z = -k.drift.yawVis * 0.22;
      body.visible = !(!k.spin.active && k.spin.grace > 0 && Math.floor(k.spin.grace * 14) % 2 === 0);

      for (let i = 0; i < wheels.length; i += 1) {
        wheels[i].rotation.x = k.wheelRot;
        if (i < 2) wheels[i].rotation.y = k.steer * 0.34;
      }
      for (let i = 0; i < cargoMeshes.length; i += 1) {
        cargoMeshes[i].visible = i < k.stack.count;
      }
      stackPivot.rotation.z = -k.stackAngle;

      const onFlame = k.boost.flame > 0.08;
      fOuterMat.color.setHex(k.boost.hex || 0xffaa22);
      for (const fl of flames) {
        fl.visible = onFlame;
        if (onFlame) fl.scale.set(0.95, 0.95, k.boost.flame * 1.05);
      }
      shield.visible = Boolean(k.shieldOn);
      shield.rotation.y += 0.04;

      const showRing = k.spin.active || k.spin.ringScale > 0.14;
      spinRing.visible = showRing;
      if (showRing) {
        const s = Math.max(0.45, k.spin.ringScale);
        spinRing.scale.set(s, 1, s);
        spinRing.rotation.y = k.spin.rad * 1.4;
      }
    },
  };
}
