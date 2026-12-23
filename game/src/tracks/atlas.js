// Apex Coast GP — 8 sunlit volcanic coast circuits across 2 cups (Ember Cup & Obsidian Cup).

export const TRACK_LIST = [
  {
    id: 'caldera-rim',
    name: 'Caldera Rim',
    cup: 'ember-cup',
    biome: 'pine-coast',
    halfWidth: 9.0,
    laps: 3,
    bestRefSec: 45.90,
    shortcutNames: ['Ash Chute', 'Rim Gap'],
    pts: [
      [0, 1.8, 0], [84, 2.2, -12], [156, 6.4, 24], [182, 9.8, 92],
      [136, 7.0, 158], [60, 4.0, 174], [-22, 5.2, 138], [-98, 7.6, 150],
      [-158, 4.4, 92], [-148, 2.2, 18], [-86, 1.9, -10],
    ],
  },
  {
    id: 'lagoon-causeway',
    name: 'Lagoon Causeway',
    cup: 'ember-cup',
    biome: 'lagoon',
    halfWidth: 9.2,
    laps: 3,
    bestRefSec: 44.80,
    shortcutNames: ['Jetty Cut', 'Salt Flat Run'],
    pts: [
      [0, 1.5, 0], [96, 1.6, -6], [166, 3.8, 42], [158, 2.4, 120],
      [90, 4.6, 168], [14, 2.2, 134], [-60, 1.8, 170], [-140, 3.2, 128],
      [-164, 5.4, 48], [-104, 2.2, -14],
    ],
  },
  {
    id: 'palm-ash-loop',
    name: 'Palm Ash Loop',
    cup: 'ember-cup',
    biome: 'pine-coast',
    halfWidth: 8.8,
    laps: 3,
    bestRefSec: 47.10,
    shortcutNames: ['Grove Tunnel', 'Ash Berm Jump'],
    pts: [
      [0, 2.0, 0], [80, 5.0, -24], [154, 9.8, 8], [184, 7.2, 86],
      [120, 4.4, 126], [138, 8.2, 192], [44, 9.4, 212], [-42, 4.8, 156],
      [-126, 6.8, 168], [-168, 3.6, 82], [-110, 2.2, 8],
    ],
  },
  {
    id: 'sulfur-terraces',
    name: 'Sulfur Terraces',
    cup: 'ember-cup',
    biome: 'sulfur',
    halfWidth: 9.2,
    laps: 3,
    bestRefSec: 46.40,
    shortcutNames: ['Terrace Drop', 'Vent Alley'],
    pts: [
      [0, 1.6, 0], [92, 2.2, -18], [178, 4.2, 28], [168, 6.4, 114],
      [96, 3.2, 152], [28, 2.0, 194], [-64, 3.8, 178], [-146, 2.8, 118],
      [-136, 4.6, 36], [-72, 2.0, -12],
    ],
  },
  {
    id: 'basalt-bridges',
    name: 'Basalt Bridges',
    cup: 'obsidian-cup',
    biome: 'obsidian',
    halfWidth: 8.7,
    laps: 3,
    bestRefSec: 48.20,
    shortcutNames: ['Column Span', 'Falls Underpass'],
    pts: [
      [0, 2.4, 0], [88, 4.8, -18], [162, 9.4, 36], [134, 11.4, 110],
      [62, 6.6, 86], [42, 4.8, 168], [-38, 8.4, 202], [-124, 6.2, 154],
      [-158, 3.8, 66], [-92, 2.4, -8],
    ],
  },
  {
    id: 'coral-switchbacks',
    name: 'Coral Switchbacks',
    cup: 'obsidian-cup',
    biome: 'lagoon',
    halfWidth: 9.0,
    laps: 3,
    bestRefSec: 46.80,
    shortcutNames: ['Reef Notch', 'Tide Gate'],
    pts: [
      [0, 1.6, 0], [104, 1.8, 6], [174, 3.4, 68], [136, 2.4, 146],
      [48, 3.8, 174], [-28, 1.8, 128], [-108, 2.8, 164], [-172, 4.0, 96],
      [-140, 2.0, 10], [-74, 1.6, -16],
    ],
  },
  {
    id: 'spice-market-mile',
    name: 'Spice Market Mile',
    cup: 'obsidian-cup',
    biome: 'sulfur',
    halfWidth: 8.9,
    laps: 3,
    bestRefSec: 47.60,
    shortcutNames: ['Market Arcade', 'Warehouse Yard'],
    pts: [
      [0, 2.4, 0], [84, 6.4, -22], [166, 12.0, 24], [192, 8.8, 108],
      [112, 5.2, 166], [24, 7.6, 144], [-58, 10.6, 186], [-146, 7.0, 134],
      [-162, 3.8, 46], [-92, 2.6, -12],
    ],
  },
  {
    id: 'obsidian-crown',
    name: 'Obsidian Crown',
    cup: 'obsidian-cup',
    biome: 'obsidian',
    halfWidth: 8.7,
    laps: 3,
    bestRefSec: 49.00,
    shortcutNames: ['Crown Breach', 'Glass Ramp'],
    pts: [
      [0, 2.2, 0], [92, 3.6, -24], [176, 8.8, 16], [186, 11.4, 106],
      [108, 6.8, 138], [88, 4.4, 204], [-12, 7.4, 208], [-98, 9.6, 152],
      [-168, 5.8, 78], [-128, 2.4, -6],
    ],
  },
];

export function selectTrack(idx) {
  const safe = ((idx % TRACK_LIST.length) + TRACK_LIST.length) % TRACK_LIST.length;
  return { ...TRACK_LIST[safe], index: safe };
}
