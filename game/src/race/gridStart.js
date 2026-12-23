// Apex Coast GP — Staggered 2x4 starting grid layout and 3-2-1-GO gantry lights + launch boost window.

export const GRID_CFG = {
  rowGap: 5.5,
  stagger: 1.8,
  laneX: 3.3,
  frontOffset: 6.2,
  countdownSec: 3.1,
};

export function makeGridSlots(count, trackLen) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / 2);
    const col = i % 2;
    const dist = GRID_CFG.frontOffset + row * GRID_CFG.rowGap + col * GRID_CFG.stagger;
    out.push({ slot: i, s: (trackLen - (dist % trackLen)) % trackLen, lat: col === 0 ? -GRID_CFG.laneX : GRID_CFG.laneX });
  }
  return out;
}

export function initCountdown() {
  return { left: GRID_CFG.countdownSec, lights: 0, label: '3', started: false, launchReady: false };
}

export function tickCountdown(cd, throttleOn, dt) {
  if (cd.started) return { justGo: false, launch: false };
  cd.left = Math.max(0, cd.left - dt);
  if (cd.left > 2.05) { cd.lights = 1; cd.label = '3'; }
  else if (cd.left > 1.05) { cd.lights = 2; cd.label = '2'; cd.launchReady = throttleOn; }
  else if (cd.left > 0.04) { cd.lights = 3; cd.label = '1'; cd.launchReady = throttleOn; }
  else {
    cd.lights = 4;
    cd.label = 'GO!';
    cd.started = true;
    return { justGo: true, launch: cd.launchReady && throttleOn };
  }
  return { justGo: false, launch: false };
}
