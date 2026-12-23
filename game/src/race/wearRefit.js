// Apex Coast GP — 12 mechanical wear faults across 6 systems with instant pit refits (press F).

export const FAULT_CATALOG = [
  { id: 'flat_tyres', group: 'TYRES', label: 'FLAT-SPOTTED TYRES', gripPenalty: 0.14, speedPenalty: 0.03, strapPenalty: 0.0, heatPenalty: 0.0 },
  { id: 'grained_rears', group: 'TYRES', label: 'GRAINED REARS', gripPenalty: 0.18, speedPenalty: 0.02, strapPenalty: 0.0, heatPenalty: 0.0 },
  { id: 'frayed_strap', group: 'RACK STRAPS', label: 'FRAYED RACK STRAP', gripPenalty: 0.0, speedPenalty: 0.0, strapPenalty: 0.30, heatPenalty: 0.0 },
  { id: 'loose_cradle', group: 'RACK STRAPS', label: 'LOOSE CRATE CRADLE', gripPenalty: 0.04, speedPenalty: 0.0, strapPenalty: 0.38, heatPenalty: 0.0 },
  { id: 'hot_rad', group: 'COOLING', label: 'HOT RADIATOR', gripPenalty: 0.0, speedPenalty: 0.05, strapPenalty: 0.0, heatPenalty: 0.25 },
  { id: 'split_hose', group: 'COOLING', label: 'SPLIT COOLANT HOSE', gripPenalty: 0.0, speedPenalty: 0.07, strapPenalty: 0.0, heatPenalty: 0.35 },
  { id: 'bent_rod', group: 'STEERING', label: 'BENT TIE ROD', gripPenalty: 0.12, speedPenalty: 0.02, strapPenalty: 0.05, heatPenalty: 0.0 },
  { id: 'notchy_steer', group: 'STEERING', label: 'NOTCHY STEERING', gripPenalty: 0.15, speedPenalty: 0.0, strapPenalty: 0.08, heatPenalty: 0.0 },
  { id: 'cracked_wing', group: 'WING', label: 'CRACKED WING', gripPenalty: 0.10, speedPenalty: 0.04, strapPenalty: 0.06, heatPenalty: 0.0 },
  { id: 'torn_gurney', group: 'WING', label: 'TORN GURNEY FLAP', gripPenalty: 0.08, speedPenalty: 0.03, strapPenalty: 0.04, heatPenalty: 0.0 },
  { id: 'cooked_brakes', group: 'DRIVETRAIN', label: 'COOKED BRAKES', gripPenalty: 0.09, speedPenalty: 0.02, strapPenalty: 0.0, heatPenalty: 0.12 },
  { id: 'slipping_belt', group: 'DRIVETRAIN', label: 'SLIPPING DRIVE BELT', gripPenalty: 0.0, speedPenalty: 0.08, strapPenalty: 0.0, heatPenalty: 0.15 },
];

export const FAULT_TOTALS = { count: 12, checks: 6 };

export function initWearState() {
  return { faults: [], checksPassed: 0, refitsDone: 0, refitCooldown: 0 };
}

export function triggerFault(wear, rng, forcedId = null) {
  if (wear.faults.length >= 3) return null;
  const activeIds = new Set(wear.faults.map((f) => f.id));
  let pick = forcedId ? FAULT_CATALOG.find((f) => f.id === forcedId) : null;
  if (!pick) {
    const avail = FAULT_CATALOG.filter((f) => !activeIds.has(f.id));
    if (avail.length === 0) return null;
    pick = avail[Math.floor(rng() * avail.length) % avail.length];
  }
  if (!activeIds.has(pick.id)) wear.faults.push(pick);
  return pick;
}

export function runPitRefit(wear) {
  if (wear.refitCooldown > 0 || wear.faults.length === 0) return false;
  wear.checksPassed = Math.min(FAULT_TOTALS.checks, wear.checksPassed + wear.faults.length);
  wear.faults.length = 0;
  wear.refitsDone += 1;
  wear.refitCooldown = 5.0;
  return true;
}

export function summarizeWear(wear) {
  let gripLoss = 0;
  let speedLoss = 0;
  let strapAdd = 0;
  for (const f of wear.faults) {
    gripLoss += f.gripPenalty;
    speedLoss += f.speedPenalty;
    strapAdd += f.strapPenalty;
  }
  return {
    gripMul: Math.max(0.74, 1 - gripLoss),
    speedMul: Math.max(0.84, 1 - speedLoss),
    strapMul: Math.min(1.65, 1 + strapAdd),
    statusText: wear.faults.length === 0
      ? `NO FAULTS · ${wear.checksPassed}/${FAULT_TOTALS.checks} CHECKS`
      : `${wear.faults[0].label} (${wear.faults.length}) · [F] REFIT`,
  };
}
