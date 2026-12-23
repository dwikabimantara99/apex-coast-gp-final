// Apex Coast GP — 9 original rank-conditioned comeback items tuned by current race position (1..8).

export const ITEMS = {
  prism_shield: { id: 'prism_shield', name: 'Prism Shield', kind: 'shield', color: '#22d3ee', glyph: 'S' },
  anchor_mine: { id: 'anchor_mine', name: 'Anchor Mine', kind: 'mine', color: '#ef4444', glyph: 'M' },
  spark_cell: { id: 'spark_cell', name: 'Spark Cell', kind: 'boost', color: '#f59e0b', glyph: '+' },
  pulse_dart: { id: 'pulse_dart', name: 'Pulse Dart', kind: 'homing', color: '#ff4d6d', glyph: '>' },
  ricochet_disc: { id: 'ricochet_disc', name: 'Ricochet Disc', kind: 'bounce', color: '#fb923c', glyph: 'O' },
  twin_surge: { id: 'twin_surge', name: 'Twin Surge', kind: 'boost2', color: '#facc15', glyph: '>>' },
  slip_tether: { id: 'slip_tether', name: 'Slipstream Tether', kind: 'tether', color: '#10b981', glyph: 'T' },
  storm_ring: { id: 'storm_ring', name: 'Storm Ring', kind: 'aoe', color: '#e879f9', glyph: '*' },
  apex_overdrive: { id: 'apex_overdrive', name: 'Apex Overdrive', kind: 'overdrive', color: '#ff9f1c', glyph: '^' },
};

export const ITEM_BANDS = [
  { lo: 1, hi: 2, pool: [['prism_shield', 36], ['anchor_mine', 38], ['spark_cell', 26]] },
  { lo: 3, hi: 5, pool: [['pulse_dart', 30], ['ricochet_disc', 22], ['twin_surge', 26], ['prism_shield', 12], ['storm_ring', 10]] },
  { lo: 6, hi: 8, pool: [['apex_overdrive', 32], ['storm_ring', 28], ['slip_tether', 26], ['twin_surge', 14]] },
];

export function rollRankItem(rank, rng) {
  const r = Math.max(1, Math.min(8, rank));
  const band = ITEM_BANDS.find((b) => r >= b.lo && r <= b.hi) || ITEM_BANDS[1];
  let sum = 0;
  for (const [, w] of band.pool) sum += w;
  let roll = rng() * sum;
  for (const [id, w] of band.pool) {
    roll -= w;
    if (roll <= 0) return ITEMS[id];
  }
  return ITEMS[band.pool[0][0]];
}

export function findItem(id) {
  return ITEMS[id] || null;
}
