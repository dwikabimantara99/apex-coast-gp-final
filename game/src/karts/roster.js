// Apex Coast GP — 8 distinct coastal racers (primary colors matching visual silhouettes & balanced stats).

export const RACERS = [
  { id: 'sinta', name: 'Sinta', num: 7, body: 0xdc2626, accent: 0xffffff, helmet: 0xb91c1c, css: '#ef4444', style: 'wing', spec: { top: 0.92, accel: 0.84, grip: 0.86, boostRate: 0.86 } },
  { id: 'bimo', name: 'Bimo', num: 12, body: 0x1d4ed8, accent: 0x93c5fd, helmet: 0x1e40af, css: '#3b82f6', style: 'rally', spec: { top: 0.87, accel: 0.89, grip: 0.91, boostRate: 0.86 } },
  { id: 'laras', name: 'Laras', num: 1, body: 0xf4cf24, accent: 0x1e293b, helmet: 0xe6be14, css: '#facc15', style: 'sprint', spec: { top: 0.89, accel: 0.90, grip: 0.92, boostRate: 0.94 } },
  { id: 'dewa', name: 'Dewa', num: 21, body: 0x16a34a, accent: 0xdcfce7, helmet: 0x15803d, css: '#22c55e', style: 'buggy', spec: { top: 0.84, accel: 0.94, grip: 0.89, boostRate: 0.90 } },
  { id: 'putri', name: 'Putri', num: 18, body: 0xea580c, accent: 0xfef3c7, helmet: 0xc2410c, css: '#f97316', style: 'wing', spec: { top: 0.90, accel: 0.85, grip: 0.86, boostRate: 0.90 } },
  { id: 'agus', name: 'Agus', num: 33, body: 0x7e22ce, accent: 0xe9d5ff, helmet: 0x6b21a8, css: '#a855f7', style: 'sprint', spec: { top: 0.88, accel: 0.87, grip: 0.90, boostRate: 0.88 } },
  { id: 'maya', name: 'Maya', num: 44, body: 0x0891b2, accent: 0xcffafe, helmet: 0x0e7490, css: '#06b6d4', style: 'buggy', spec: { top: 0.85, accel: 0.92, grip: 0.90, boostRate: 0.87 } },
  { id: 'rudi', name: 'Rudi', num: 88, body: 0xe5e7eb, accent: 0x0f172a, helmet: 0x334155, css: '#f1f5f9', style: 'rally', spec: { top: 0.91, accel: 0.82, grip: 0.87, boostRate: 0.85 } },
];

export function racerById(id) {
  return RACERS.find((r) => r.id === id) || RACERS[2];
}
