// Rival driver steering, pack avoidance, tactical hunting/shortcut gambles, and fair rubber-banding.

import { evaluateRivalIntent } from './rivalIntent.js';

export function computeRivalInput(rival, ctx, dt) {
  const { player, idealLat, curv, nearShortcut, karts, trackLen } = ctx;
  rival.intent = evaluateRivalIntent(rival, player, Boolean(nearShortcut), trackLen);

  let tgt = idealLat + rival.laneBias;
  if (rival.intent.id === 'SHORTCUT GAMBLE' && nearShortcut) {
    tgt = nearShortcut.lat;
  } else if (rival.intent.id === 'HUNTING' && Math.abs(player.s - rival.s) < 28) {
    tgt = player.lat;
  }
  for (const o of karts) {
    if (o.id === rival.id) continue;
    const ds = o.s - rival.s;
    if (ds > 0 && ds < 9 && Math.abs(o.lat - rival.lat) < 2.5) {
      tgt += rival.lat >= o.lat ? 2.6 : -2.6;
    }
  }
  const steer = Math.max(-1, Math.min(1, (tgt - rival.lat) * 0.25));
  const drift = Math.abs(curv) > 0.010 && rival.speed > rival.topSpeed * 0.62 && Math.abs(steer) > 0.20;

  const gap = player.lap.progress - rival.lap.progress;
  let pace = 0.94 * rival.intent.speedBias;
  if (gap > 22) pace = Math.min(1.06, pace + 0.065);
  else if (gap < -32) pace = Math.max(0.84, pace - 0.06);

  rival.aiCd = Math.max(0, (rival.aiCd || 0) - dt);
  const useItem = Boolean(rival.item) && rival.aiCd <= 0 && (
    ['boost', 'boost2', 'overdrive', 'shield', 'tether'].includes(rival.item.kind) ||
    rival.intent.id === 'HUNTING'
  );
  if (useItem) rival.aiCd = 2.8;

  return { throttle: 1, brake: 0, steer, drift, useItem, paceMul: pace };
}
