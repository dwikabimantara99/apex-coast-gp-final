// Standings sorter, gap computation, and final podium results rows.

import { fmtClock } from './lapFinish.js';
import { medalForPlace } from '../tracks/cups.js';

export function sortStandings(karts) {
  const arr = [...karts].sort((a, b) => {
    if (a.lap.finished && b.lap.finished) return a.lap.finishTime - b.lap.finishTime;
    if (a.lap.finished) return -1;
    if (b.lap.finished) return 1;
    return b.lap.progress - a.lap.progress;
  });
  const lead = arr[0];
  for (let i = 0; i < arr.length; i += 1) {
    const k = arr[i];
    k.rank = i + 1;
    if (i === 0) k.gap = 0;
    else if (k.lap.finished && lead.lap.finished) k.gap = Math.max(0.01, k.lap.finishTime - lead.lap.finishTime);
    else k.gap = Math.max(0.05, Math.max(0, lead.lap.progress - k.lap.progress) / Math.max(24, k.speed || 35));
  }
  return arr;
}

export function makeResultsTable(ordered, raceSec) {
  const base = ordered[0].lap.finished ? ordered[0].lap.finishTime : raceSec;
  return ordered.map((k, idx) => {
    const t = k.lap.finished ? k.lap.finishTime : base + Math.max(0.18, k.gap);
    const delta = idx === 0 ? 0 : Math.max(0.01, t - base);
    const m = medalForPlace(idx + 1);
    return {
      rank: idx + 1,
      name: k.isPlayer ? 'YOU' : k.name.toUpperCase(),
      css: k.css,
      isPlayer: k.isPlayer,
      clock: fmtClock(t),
      gap: idx === 0 ? fmtClock(t) : `+${delta.toFixed(2)}`,
      medal: m.tier,
      pts: m.pts,
    };
  });
}
