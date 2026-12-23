// Keyboard & mouse controller: WASD/Arrows drive, Shift drift, Space/E/Click item, F pit refit, P/Esc pause, R restart.

export function makeInput(canvas, onInteract) {
  const held = new Set();
  let ptrDown = false;
  let ptrSteer = 0;
  let qItem = false;
  let qRefit = false;
  let qPause = false;
  let qRestart = false;

  const down = (e) => {
    onInteract();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!held.has(e.code)) {
      if (e.code === 'Space' || e.code === 'KeyE') qItem = true;
      if (e.code === 'KeyF') qRefit = true;
      if (e.code === 'Escape' || e.code === 'KeyP') qPause = true;
      if (e.code === 'KeyR') qRestart = true;
    }
    held.add(e.code);
  };
  const up = (e) => held.delete(e.code);
  const steerPtr = (e) => {
    const r = canvas.getBoundingClientRect();
    ptrSteer = Math.max(-1, Math.min(1, (((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1) * 1.45));
  };
  const pDown = (e) => { if (e.target !== canvas) return; onInteract(); ptrDown = true; steerPtr(e); if (e.button === 0) qItem = true; };
  const pMove = (e) => { if (ptrDown) steerPtr(e); };
  const pUp = () => { ptrDown = false; ptrSteer = 0; };

  window.addEventListener('keydown', down, { passive: false });
  window.addEventListener('keyup', up);
  window.addEventListener('pointerdown', pDown);
  window.addEventListener('pointermove', pMove);
  window.addEventListener('pointerup', pUp);

  return {
    read() {
      const steerKb = (held.has('KeyD') || held.has('ArrowRight') ? 1 : 0) - (held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0);
      const out = {
        throttle: (held.has('KeyW') || held.has('ArrowUp') || ptrDown) ? 1 : 0,
        brake: (held.has('KeyS') || held.has('ArrowDown')) ? 1 : 0,
        steer: steerKb !== 0 ? steerKb : (ptrDown ? ptrSteer : 0),
        drift: held.has('ShiftLeft') || held.has('ShiftRight'),
        useItem: qItem,
        refit: qRefit,
        pause: qPause,
        restart: qRestart,
      };
      qItem = false;
      qRefit = false;
      qPause = false;
      qRestart = false;
      return out;
    },
    dispose() {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('pointerdown', pDown);
      window.removeEventListener('pointermove', pMove);
      window.removeEventListener('pointerup', pUp);
    },
  };
}
