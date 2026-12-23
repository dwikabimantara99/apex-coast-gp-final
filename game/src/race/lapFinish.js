// Apex Coast GP — 3-lap progressive checkpoint validation and race time formatting.

export const LAP_CFG = { totalLaps: 3, checkpoints: 10, minHit: 7 };

export function initLap(laps = LAP_CFG.totalLaps) {
  return { lap: 1, totalLaps: laps, maxCp: 0, hitCount: 0, lapStart: 0, bestLap: 0, finished: false, finishTime: 0, progress: 0 };
}

export function tickLap(tr, prevS, currS, len, raceSec) {
  if (tr.finished) return { completedLap: false, finishedRace: false };
  const cp = Math.floor((((currS % len) + len) % len) / (len / LAP_CFG.checkpoints));
  if (cp > tr.maxCp && cp <= tr.maxCp + 3) {
    tr.maxCp = cp;
    tr.hitCount += 1;
  }
  let completedLap = false;
  let finishedRace = false;
  if (prevS > len * 0.78 && currS < len * 0.22 && tr.hitCount >= LAP_CFG.minHit) {
    const dur = Math.max(10, raceSec - tr.lapStart);
    if (tr.bestLap === 0 || dur < tr.bestLap) tr.bestLap = dur;
    tr.lapStart = raceSec;
    tr.maxCp = 0;
    tr.hitCount = 0;
    completedLap = true;
    if (tr.lap >= tr.totalLaps) {
      tr.finished = true;
      tr.finishTime = raceSec;
      finishedRace = true;
    } else {
      tr.lap += 1;
    }
  }
  tr.progress = (tr.lap - 1) * len + (tr.finished ? len + (raceSec - tr.finishTime) * 42 : currS);
  return { completedLap, finishedRace };
}

export function fmtClock(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${m}:${String(Math.floor(r)).padStart(2, '0')}.${String(Math.floor((r % 1) * 100)).padStart(2, '0')}`;
}
