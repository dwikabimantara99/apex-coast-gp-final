// Sunlit volcanic coast biome palettes calibrated for rich daytime contrast & JPEG Q82 clarity.

export const COAST_BIOMES = {
  'pine-coast': {
    skyTop: '#1e78c8',
    skyMid: '#7bc6ef',
    skyLow: '#dff4ff',
    fogHex: 0xaadbf5,
    oceanHex: 0x3b86b0,
    grassHex: 0x3d7d2f,
    grassDarkHex: 0x26541d,
    sandHex: 0xd9c293,
    rockHex: 0x4f4a45,
    asphaltHex: 0x23272f,
    pineHex: 0x1d4d24,
  },
  lagoon: {
    skyTop: '#1775c4',
    skyMid: '#86d6f5',
    skyLow: '#e6faff',
    fogHex: 0xb6e8f8,
    oceanHex: 0x1f8fb5,
    grassHex: 0x3f8c36,
    grassDarkHex: 0x276124,
    sandHex: 0xe6d3a5,
    rockHex: 0x62574f,
    asphaltHex: 0x222730,
    pineHex: 0x1f592a,
  },
  sulfur: {
    skyTop: '#2474bf',
    skyMid: '#a6d2e8',
    skyLow: '#f7ebd1',
    fogHex: 0xd8e0d8,
    oceanHex: 0x347f9e,
    grassHex: 0x5d8232,
    grassDarkHex: 0x3c591e,
    sandHex: 0xe0c385,
    rockHex: 0x6d5642,
    asphaltHex: 0x252830,
    pineHex: 0x295224,
  },
  obsidian: {
    skyTop: '#1b62a8',
    skyMid: '#72b8df',
    skyLow: '#d9edf8',
    fogHex: 0x9ec8e2,
    oceanHex: 0x29688f,
    grassHex: 0x346b2f,
    grassDarkHex: 0x1f451d,
    sandHex: 0xbda886,
    rockHex: 0x3c3b40,
    asphaltHex: 0x1e222a,
    pineHex: 0x194222,
  },
};

export function pickBiome(key) {
  return COAST_BIOMES[key] || COAST_BIOMES['pine-coast'];
}
