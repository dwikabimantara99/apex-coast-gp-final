// Apex Coast GP — 6 live rival AI intents driving aggressive racing, defense, stacking, and shortcut gambles.

export const RIVAL_INTENTS = [
  { id: 'HUNTING', label: 'HUNTING', color: '#ff4d6d', speedBias: 1.05, laneAggro: 1.2 },
  { id: 'DEFENDING', label: 'DEFENDING', color: '#f59e0b', speedBias: 1.01, laneAggro: 0.9 },
  { id: 'STACKING', label: 'STACKING', color: '#22d3ee', speedBias: 1.00, laneAggro: 0.7 },
  { id: 'SHORTCUT GAMBLE', label: 'SHORTCUT GAMBLE', color: '#ffd166', speedBias: 1.04, laneAggro: 1.3 },
  { id: 'RECOVERING', label: 'RECOVERING', color: '#fb7185', speedBias: 0.96, laneAggro: 0.5 },
  { id: 'CRUISING', label: 'CRUISING', color: '#94a3b8', speedBias: 0.99, laneAggro: 0.6 },
];

export function evaluateRivalIntent(rival, player, nearbyShortcut, trackLen) {
  if (rival.spin.active || rival.spin.grace > 0.8) return RIVAL_INTENTS[4]; // RECOVERING
  if (nearbyShortcut && (rival.stack.count <= 3 || rival.boost.left > 0.2)) return RIVAL_INTENTS[3]; // SHORTCUT GAMBLE

  let dsAhead = player.s - rival.s;
  if (dsAhead < -trackLen * 0.5) dsAhead += trackLen;
  if (dsAhead > trackLen * 0.5) dsAhead -= trackLen;

  if (dsAhead > 2 && dsAhead < 40 && (rival.item || rival.rank > player.rank)) {
    return RIVAL_INTENTS[0]; // HUNTING
  }
  if (dsAhead < -2 && dsAhead > -26 && rival.rank < player.rank) {
    return RIVAL_INTENTS[1]; // DEFENDING
  }
  if (rival.stack.count < 3) return RIVAL_INTENTS[2]; // STACKING
  return RIVAL_INTENTS[5]; // CRUISING
}

export function pickFeaturedRivalCallout(karts, player) {
  let nearest = null;
  let minGap = Infinity;
  for (const k of karts) {
    if (k.isPlayer) continue;
    const gap = Math.abs(k.lap.progress - player.lap.progress);
    if (gap < minGap) {
      minGap = gap;
      nearest = k;
    }
  }
  if (!nearest) return 'PACK IS CRUISING';
  const intentLabel = nearest.intent ? nearest.intent.label : 'CRUISING';
  return `${nearest.name.toUpperCase()} IS ${intentLabel}`;
}
