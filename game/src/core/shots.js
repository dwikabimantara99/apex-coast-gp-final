// Deterministic ?shot=<name>&seed=<N> scene stager using the live simulation & 3D renderer.

import { findItem } from '../items/comeback.js';
import { fireBoost } from '../feel/boost.js';
import { triggerSpinOnce } from '../feel/spinOnce.js';
import { sortStandings, makeResultsTable } from '../race/standings.js';

function snapKart(k, spline, s, lat) {
  const w = ((s % spline.length) + spline.length) % spline.length;
  const pt = spline.point(w, lat, 0);
  k.s = w; k.prevS = w; k.lat = lat;
  k.wx = pt.x; k.wy = pt.y; k.wz = pt.z;
  k.heading = Math.atan2(pt.f.tx, pt.f.tz);
}

export function stageShot(name, simObj, world, fx, cam, hud, syncKarts) {
  const { state, step, announce } = simObj;
  const { spline, karts, player, shortcuts } = state;

  if (name === 'grid-start') {
    step(1.3, { throttle: 1, brake: 0, steer: 0, drift: false, useItem: false, refit: false });
    state.countdown.lights = 2;
    state.countdown.label = '2';
    state.raceSec = 0;
    state.rivalLine = 'DEWA IS CRUISING';
    cam.setLock({
      pos: spline.point((spline.length - 40) % spline.length, -1.2, 10.6),
      look: spline.point((spline.length - 6) % spline.length, 0, 2.6),
      fov: 56,
    });
  } else if (name === 'race-drift') {
    for (let i = 0; i < 200; i += 1) step(1 / 60, { throttle: 1, brake: 0, steer: 0.15, drift: false, useItem: false, refit: false });
    const cornerS = spline.length * 0.23;
    snapKart(player, spline, cornerS, 1.3);
    state.raceSec = 48.21;
    player.lap.lap = 2;
    player.lap.bestLap = 45.90;
    player.speed = 34.8; // ~108 km/h
    player.stack.count = 5;
    player.stack.alert = true;
    player.stackAngle = 0.28;
    player.item = findItem('apex_overdrive');
    player.drift.on = true;
    player.drift.side = 1;
    player.drift.tier = 2;
    player.drift.yawVis = 0.46;
    fireBoost(player.boost, 1.6, 1.32, 0xffb324, 'drift-2');
    player.boost.flame = 1.05;

    // Stamp authentic curved tire skidmarks, billowing smoke puffs, and Amber sparks
    for (let i = 10; i >= 0; i -= 1) {
      const gp = spline.point((cornerS - i * 1.45 + spline.length) % spline.length, 1.3 - i * 0.16, 0);
      const ox = player.wx; const oy = player.wy; const oz = player.wz; const oh = player.heading;
      player.wx = gp.x; player.wy = gp.y; player.wz = gp.z;
      player.heading = Math.atan2(gp.f.tx, gp.f.tz);
      fx.emitDriftForKart(player, i <= 3 ? 5 : 1);
      player.wx = ox; player.wy = oy; player.wz = oz; player.heading = oh;
    }

    const r = karts.filter((k) => !k.isPlayer);
    const sinta = r.find((k) => k.name === 'Sinta') || r[0];
    const bimo = r.find((k) => k.name === 'Bimo') || r[1];
    const dewa = r.find((k) => k.name === 'Dewa') || r[2];
    snapKart(sinta, spline, cornerS + 23.0, -2.0); sinta.lap.lap = 2; sinta.lap.progress = spline.length + cornerS + 23.0; sinta.stack.count = 3; sinta.speed = 35;
    snapKart(bimo, spline, cornerS + 13.0, 2.0); bimo.lap.lap = 2; bimo.lap.progress = spline.length + cornerS + 13.0; bimo.stack.count = 2; bimo.speed = 35;
    snapKart(dewa, spline, cornerS - 18.0, -2.5); dewa.lap.lap = 2; dewa.lap.progress = spline.length + cornerS - 18.0; dewa.speed = 35;
    player.lap.progress = spline.length + cornerS;
    sortStandings(karts);
    state.rivalLine = 'BIMO IS HUNTING';

    for (let i = 0; i < 4; i += 1) {
      state.pickups[i].s = (cornerS + 32) % spline.length;
      state.pickups[i].lat = -5.0 + i * 3.3;
      state.pickups[i].active = true;
    }
    cam.update(player, spline, 0.016, true);
  } else if (name === 'item-spin-shortcut') {
    for (let i = 0; i < 200; i += 1) step(1 / 60, { throttle: 1, brake: 0, steer: 0, drift: false, useItem: false, refit: false });
    const sc = shortcuts[0];
    const hs = (sc.startS - 11.5 + spline.length) % spline.length;
    snapKart(player, spline, hs, 2.6);
    state.raceSec = 96.40;
    player.lap.lap = 2;
    player.lap.bestLap = 45.90;
    player.speed = 33.4;
    player.stack.count = 4;
    player.item = findItem('storm_ring');
    fireBoost(player.boost, 1.4, 1.30, 0x22eeff, 'storm', true);
    player.boost.flame = 0.95;

    const r = karts.filter((k) => !k.isPlayer);
    const victim = r.find((k) => k.name === 'Bimo') || r[1];
    snapKart(victim, spline, hs + 15.0, -2.5);
    triggerSpinOnce(victim.spin, victim, 'STORM RING');
    victim.spin.time = 0.28;
    victim.spin.rad = Math.PI * 0.85;
    victim.spin.ringScale = 1.25;
    victim.stack.count = 1;
    fx.scatterCrates(victim, 6);

    const r2 = r.find((k) => k.name === 'Sinta') || r[0];
    const dewa3 = r.find((k) => k.name === 'Dewa') || r[2];
    snapKart(r2, spline, hs + 29.0, -2.8); r2.stack.count = 3; r2.speed = 34;
    snapKart(dewa3, spline, hs - 14.0, -3.0); dewa3.speed = 34; dewa3.lap.lap = 2; dewa3.lap.progress = spline.length + hs - 14;

    state.customArc = {
      from: { x: player.wx, y: player.wy + 1.1, z: player.wz },
      to: { x: victim.wx, y: victim.wy + 1.1, z: victim.wz },
    };
    for (const bx of state.pickups) {
      let ds = Math.abs(bx.s - hs); if (ds > spline.length * 0.5) ds = spline.length - ds;
      if (ds < 18) bx.active = false;
    }
    player.lap.progress = spline.length + hs;
    victim.lap.progress = spline.length + hs + 15;
    r2.lap.progress = spline.length + hs + 29;
    sortStandings(karts);
    state.rivalLine = 'BIMO IS RECOVERING';
    announce('1x SPIN!', 'comeback item lands — shortcut open on the right', 5.0);
    cam.setLock({
      pos: spline.point((hs - 9.5 + spline.length) % spline.length, 0.8, 5.8),
      look: spline.point((hs + 20) % spline.length, 3.6, 2.2),
      fov: 64,
    });
  } else if (name === 'finish-cup') {
    for (let i = 0; i < 200; i += 1) step(1 / 60, { throttle: 1, brake: 0, steer: 0, drift: false, useItem: false, refit: false });
    state.raceSec = 142.37;
    state.finished = true;
    state.countdown.lights = 4;
    const finS = spline.length - 6.5;
    snapKart(player, spline, finS, 1.3);
    player.speed = 36.2;
    player.stack.count = 5;
    player.stack.alert = true;
    player.lap.lap = 3;
    player.lap.bestLap = 45.90;
    player.lap.finished = true;
    player.lap.finishTime = 142.37;
    player.lap.progress = spline.length * 3 + 5;
    fireBoost(player.boost, 1.6, 1.36, 0xffaa22, 'finish');
    player.boost.flame = 1.0;

    const r = karts.filter((k) => !k.isPlayer);
    const p2 = r.find((k) => k.name === 'Sinta') || r[0];
    const p3 = r.find((k) => k.name === 'Bimo') || r[1];
    const p4 = r.find((k) => k.name === 'Dewa') || r[2];
    snapKart(p2, spline, finS - 2.6, -2.4); p2.lap.lap = 3; p2.lap.finished = true; p2.lap.finishTime = 142.75; p2.stack.count = 3;
    snapKart(p3, spline, finS - 11.5, 3.0); p3.lap.lap = 3; p3.lap.finished = true; p3.lap.finishTime = 143.61; p3.stack.count = 2;
    snapKart(p4, spline, finS - 19.0, -1.8); p4.lap.lap = 3; p4.lap.finished = true; p4.lap.finishTime = 144.42; p4.stack.count = 2;

    state.results = makeResultsTable(sortStandings(karts), state.raceSec);
    state.rivalLine = 'SINTA IS CRUISING';
    fx.spawnConfettiBurst(spline.point(6, 0, 5.5));
    cam.setLock({
      pos: spline.point((finS - 10.2 + spline.length) % spline.length, 0.2, 5.1),
      look: spline.point(10, 0, 4.9),
      fov: 60,
    });
  }

  fx.update(0.032, state);
  fx.update(0.032, state);
  syncKarts();
  world.track.setLights(state.countdown.lights);
  cam.update(player, spline, 0.016, true);
  hud.draw(state);
  world.sceneObj.renderer.render(world.sceneObj.scene, world.sceneObj.camera);

  let frames = 0;
  function paint() {
    world.sceneObj.renderer.render(world.sceneObj.scene, world.sceneObj.camera);
    frames += 1;
    if (frames < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}
