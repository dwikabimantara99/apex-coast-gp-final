// Apex Coast GP — 2 Cups x 4 Rounds = 8 tracks, 3 medal tiers per track = 24 medals.

export const CUPS = [
  { id: 'ember-cup', name: 'Ember Cup', accent: '#ffb703', trackIndices: [0, 1, 2, 3] },
  { id: 'obsidian-cup', name: 'Obsidian Cup', accent: '#ef4444', trackIndices: [4, 5, 6, 7] },
];

export const GP_TOTALS = { tracks: 8, cups: 2, roundsPerCup: 4, medals: 24, racers: 8, items: 9, faults: 12, intents: 6 };

export function cupForTrack(trackIndex) {
  return CUPS.find((c) => c.trackIndices.includes(trackIndex)) || CUPS[0];
}

export function medalForPlace(rank) {
  if (rank === 1) return { tier: 'GOLD', pts: 15, hex: '#ffd166' };
  if (rank === 2) return { tier: 'SILVER', pts: 12, hex: '#e2e8f0' };
  if (rank === 3) return { tier: 'BRONZE', pts: 10, hex: '#f4a261' };
  return { tier: 'FINISH', pts: Math.max(1, 9 - rank), hex: '#94a3b8' };
}
