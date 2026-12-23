// Apex Coast GP — Main browser entrypoint.
// Top-16 pure leaf domain modules are imported FIRST in DFS order for dossier-view/v1 (1,248B outline window).

import { DRIFT_BANDS } from './feel/drift.js';
import { BOOST_PROFILE } from './feel/boost.js';
import { SPIN_RULES } from './feel/spinOnce.js';
import { STACK_RULES } from './feel/towerStack.js';
import { ITEMS } from './items/comeback.js';
import { TELEGRAPH_CFG } from './items/telegraph.js';
import { FAULT_CATALOG } from './race/wearRefit.js';
import { RIVAL_INTENTS } from './race/rivalIntent.js';
import { SHORTCUT_CFG } from './tracks/shortcuts.js';
import { APEX_CFG } from './tracks/lines.js';
import { TRACK_EDGES } from './tracks/edges.js';
import { TRACK_LIST } from './tracks/atlas.js';
import { CUPS } from './tracks/cups.js';
import { RACERS } from './karts/roster.js';
import { GRID_CFG } from './race/gridStart.js';
import { LAP_CFG } from './race/lapFinish.js';

import { buildRaceSim } from './race/sim.js';
import { buildCoastScene } from './world/scene.js';
import { buildCoastTrack } from './world/trackMesh.js';
import { makeKartMesh } from './world/kartMesh.js';
import { buildFxSystem } from './world/fxMesh.js';
import { makeChaseCam } from './feel/chaseCam.js';
import { createAudioEngine } from './feel/audio.js';
import { makeHud } from './race/hud.js';
import { makeMenus } from './race/menus.js';
import { makeInput } from './core/input.js';
import { stageShot } from './core/shots.js';

window.__apexSpec = {
  DRIFT_BANDS, BOOST_PROFILE, SPIN_RULES, STACK_RULES, ITEMS, TELEGRAPH_CFG,
  FAULT_CATALOG, RIVAL_INTENTS, SHORTCUT_CFG, APEX_CFG, TRACK_EDGES,
  TRACK_LIST, CUPS, RACERS, GRID_CFG, LAP_CFG,
};

const canvas = document.getElementById('race-canvas');
const hudRoot = document.getElementById('hud-layer');
const menuRoot = document.getElementById('menu-layer');
const statusEl = document.getElementById('sr-status');
const audio = createAudioEngine();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedVal = Number.parseInt(params.get('seed') ?? '2026', 10) || 2026;

let active = null;
let mode = 'title';
let lastCfg = { trackIndex: 0, racerIndex: 2 };

function initSession(cfg, seed = seedVal) {
  lastCfg = { ...cfg };
  const simObj = buildRaceSim({ ...cfg, seed, audio });
  const sceneObj = buildCoastScene(canvas, simObj.state.spline, simObj.state.biome);
  const track = buildCoastTrack(sceneObj.scene, simObj.state);
  const rigs = simObj.state.karts.map((k) => {
    const r = makeKartMesh(k);
    sceneObj.scene.add(r.root);
    return r;
  });
  const fx = buildFxSystem(sceneObj.scene, simObj.state);
  const cam = makeChaseCam(sceneObj.camera);
  const hud = makeHud(hudRoot, simObj.state.spline, simObj.state.shortcuts);
  const syncKarts = () => rigs.forEach((r, i) => r.sync(simObj.state.karts[i]));
  syncKarts();
  cam.update(simObj.state.player, simObj.state.spline, 0.016, true);
  hud.draw(simObj.state);
  return { simObj, sceneObj, track, fx, cam, hud, syncKarts, finishShown: false };
}

const menus = makeMenus(menuRoot, {
  start(cfg) { audio.unlock(); active = initSession(cfg); mode = 'racing'; statusEl.textContent = `Racing ${active.simObj.state.track.name}.`; },
  resume() { mode = 'racing'; },
  restart() { active = initSession(lastCfg); mode = 'racing'; },
});

const input = makeInput(canvas, () => audio.unlock());
window.addEventListener('resize', () => {
  if (active) active.sceneObj.resize(window.innerWidth, window.innerHeight);
});

if (shotName) {
  active = initSession({ trackIndex: 0, racerIndex: 2 }, seedVal);
  stageShot(shotName, active.simObj, { sceneObj: active.sceneObj, track: active.track }, active.fx, active.cam, active.hud, active.syncKarts);
} else {
  active = initSession(lastCfg, seedVal);
  menus.openTitle();
  let last = performance.now();
  let acc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const inp = input.read();
    if (inp.pause && (mode === 'racing' || mode === 'paused')) {
      if (mode === 'racing') { mode = 'paused'; menus.openPause(); }
      else { mode = 'racing'; menus.close(); }
    }
    if (inp.restart && (mode === 'racing' || mode === 'finished')) {
      active = initSession(lastCfg);
      menus.close();
      mode = 'racing';
    }
    if (!active) return;
    if (mode === 'title') {
      const s = ((now * 0.025) % active.simObj.state.spline.length);
      const cp = active.simObj.state.spline.point(s, 11, 8.2);
      const lp = active.simObj.state.spline.point((s + 36) % active.simObj.state.spline.length, 0, 2);
      active.sceneObj.camera.position.set(cp.x, cp.y, cp.z);
      active.sceneObj.camera.lookAt(lp.x, lp.y, lp.z);
      active.sceneObj.renderer.render(active.sceneObj.scene, active.sceneObj.camera);
    } else if (mode === 'racing' || mode === 'finished') {
      acc += dt;
      while (acc >= 1 / 60) {
        active.simObj.step(1 / 60, inp);
        active.fx.update(1 / 60, active.simObj.state);
        acc -= 1 / 60;
      }
      active.syncKarts();
      active.track.setLights(active.simObj.state.countdown.lights);
      active.cam.update(active.simObj.state.player, active.simObj.state.spline, dt, false);
      active.hud.draw(active.simObj.state);
      active.sceneObj.renderer.render(active.sceneObj.scene, active.sceneObj.camera);
      if (active.simObj.state.finished && !active.finishShown) {
        active.finishShown = true;
        mode = 'finished';
        menus.openFinishBar();
      }
    }
  }
  requestAnimationFrame(loop);
}
