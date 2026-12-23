// Apex Coast GP — Offline procedural Web Audio synth: engine note, boost surge, pickup chime, refit wrench, 1x spin, finish.

export function createAudioEngine() {
  let ctx = null;
  let osc = null;
  let gain = null;
  let ready = false;

  function boot() {
    if (ready) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 460;
      osc.type = 'sawtooth';
      osc.frequency.value = 72;
      gain.gain.value = 0.0;
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      ready = true;
    } catch {
      ready = false;
    }
  }

  function chirp(f0, f1, dur, type = 'triangle', peak = 0.08) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  }

  return {
    unlock() {
      boot();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    engine(ratio, drift, boost) {
      if (!ctx || !osc || !gain) return;
      const t = ctx.currentTime;
      osc.frequency.setTargetAtTime(68 + ratio * 138 + (drift ? 16 : 0) + (boost ? 48 : 0), t, 0.06);
      gain.gain.setTargetAtTime(0.025 + ratio * 0.022, t, 0.08);
    },
    countdown(go) { chirp(go ? 920 : 440, go ? 1240 : 440, go ? 0.30 : 0.14, 'square', 0.07); },
    pickup(n) { chirp(500 + n * 80, 740 + n * 95, 0.14, 'triangle', 0.09); },
    boost(t) { chirp(220 + t * 55, 620 + t * 110, 0.25, 'sawtooth', 0.08); },
    spin() { chirp(520, 110, 0.40, 'sawtooth', 0.10); },
    refit() { chirp(660, 990, 0.16, 'sine', 0.08); },
    finish() {
      chirp(523, 523, 0.14, 'triangle', 0.09);
      setTimeout(() => chirp(659, 659, 0.14, 'triangle', 0.09), 120);
      setTimeout(() => chirp(784, 1046, 0.36, 'triangle', 0.10), 240);
    },
  };
}
