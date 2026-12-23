// Sleek dark-navy broadcast HUD: analog SVG speedometer dial, compact corner standings, race progress bar,
// item card, fault/rival-intent readout, stack risk pill, and high-contrast Finish/24-Medals trophy card.

import { DRIFT_BANDS } from '../feel/drift.js';
import { fmtClock } from './lapFinish.js';
import { summarizeWear } from './wearRefit.js';
import { GP_TOTALS } from '../tracks/cups.js';
import { makeMinimap } from './minimap.js';

function ordinalSuffix(r) {
  return r === 1 ? 'st' : r === 2 ? 'nd' : r === 3 ? 'rd' : 'th';
}

function makeDialSvg(kmh) {
  const max = 160;
  const frac = Math.max(0, Math.min(1, kmh / max));
  const deg = -132 + frac * 264;
  return `
    <svg width="132" height="132" viewBox="0 0 132 132" style="display:block;filter:drop-shadow(0 6px 14px rgba(0,0,0,0.45));">
      <circle cx="66" cy="66" r="61" fill="rgba(10,20,36,0.92)" stroke="rgba(190,225,255,0.34)" stroke-width="2.5"/>
      <path d="M22 96 A 52 52 0 1 1 110 96" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="8" stroke-linecap="round"/>
      <path d="M22 96 A 52 52 0 1 1 110 96" fill="none" stroke="url(#spdGrad)" stroke-width="8" stroke-linecap="round" stroke-dasharray="235" stroke-dashoffset="${Math.round(235 * (1 - frac))}"/>
      <defs><linearGradient id="spdGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#f97316"/><stop offset="55%" stop-color="#ffd166"/><stop offset="100%" stop-color="#22eeff"/></linearGradient></defs>
      <text x="66" y="88" text-anchor="middle" fill="#fff" font-size="30" font-weight="900" font-style="italic">${kmh}</text>
      <text x="66" y="105" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="800">km/h</text>
      <g transform="translate(66,66) rotate(${deg.toFixed(1)})"><rect x="-2" y="-49" width="4" height="36" rx="2" fill="#f8fafc"/></g>
      <circle cx="66" cy="66" r="6" fill="#ffd166"/>
    </svg>
  `;
}

export function makeHud(root, spline, shortcuts) {
  root.innerHTML = '';

  const tl = document.createElement('div');
  tl.style.cssText = 'position:absolute;top:14px;left:16px;display:flex;flex-direction:column;gap:8px;';

  const tc = document.createElement('div');
  tc.style.cssText = 'position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;width:max-content;max-width:74%;';

  const tr = document.createElement('div');
  tr.style.cssText = 'position:absolute;top:14px;right:16px;display:flex;flex-direction:column;gap:8px;align-items:flex-end;';

  const bl = document.createElement('div');
  bl.style.cssText = 'position:absolute;bottom:14px;left:16px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;';
  const minimap = makeMinimap(spline, shortcuts);
  const itemCard = document.createElement('div');
  itemCard.className = 'panel';
  itemCard.style.cssText = 'padding:8px 14px;min-width:210px;';
  bl.append(minimap.el, itemCard);

  const br = document.createElement('div');
  br.style.cssText = 'position:absolute;bottom:14px;right:16px;display:flex;flex-direction:column;align-items:flex-end;gap:6px;';
  const statusStack = document.createElement('div');
  statusStack.style.cssText = 'display:flex;flex-direction:column;align-items:flex-end;gap:5px;';
  const dialRow = document.createElement('div');
  dialRow.style.cssText = 'display:flex;align-items:flex-end;gap:10px;';
  br.append(statusStack, dialRow);

  const botStrip = document.createElement('div');
  botStrip.style.cssText = 'position:absolute;bottom:14px;left:50%;transform:translateX(-50%);padding:5px 16px;border-radius:999px;background:rgba(10,20,36,0.86);border:1.5px solid rgba(190,225,255,0.28);font-size:12px;font-weight:900;letter-spacing:0.6px;color:#e2e8f0;white-space:nowrap;';
  botStrip.textContent = `${GP_TOTALS.tracks} TRACKS · ${GP_TOTALS.cups} CUPS · ${GP_TOTALS.medals} MEDALS · ${GP_TOTALS.items} ITEMS · ${GP_TOTALS.faults} FAULTS · RIVALS HUNT YOU`;

  root.append(tl, tc, tr, bl, br, botStrip);

  return {
    draw(sim) {
      const p = sim.player;
      const kmh = Math.round(p.speed * 3.12);
      const pctRace = Math.min(100, Math.round((p.lap.progress / (spline.length * p.lap.totalLaps)) * 100));
      const wear = summarizeWear(p.wear);

      // Top-left: Rank badge + compact top-4 standings
      const top4 = [...sim.karts].sort((a, b) => a.rank - b.rank).slice(0, 4);
      const standHtml = top4.map((k) => `
        <div style="display:flex;justify-content:space-between;gap:14px;font-size:12px;font-weight:800;padding:2px 6px;border-radius:5px;background:${k.isPlayer ? 'rgba(250,204,21,0.22)' : 'transparent'};color:${k.isPlayer ? '#ffd166' : '#f1f5f9'};">
          <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${k.css};margin-right:5px;"></span>${k.rank} ${k.isPlayer ? 'YOU' : k.name.toUpperCase()}</span>
          <span style="font-variant-numeric:tabular-nums;">+${k.gap.toFixed(2)}</span>
        </div>
      `).join('');
      tl.innerHTML = `
        <div class="panel" style="padding:7px 14px;display:flex;align-items:baseline;gap:3px;width:fit-content;">
          <span style="font-size:38px;font-weight:900;line-height:1;">${p.rank}</span>
          <span style="font-size:17px;font-weight:900;color:#e2e8f0;">${ordinalSuffix(p.rank)}</span>
          <span style="font-size:15px;font-weight:800;color:#94a3b8;margin-left:4px;">/${sim.karts.length}</span>
        </div>
        <div class="panel" style="padding:7px 10px;min-width:162px;">
          <div style="font-size:10px;font-weight:900;letter-spacing:1.2px;color:#93c5fd;margin-bottom:3px;">STANDINGS</div>
          ${standHtml}
        </div>
      `;

      // Top-right: Lap, Time, Best, Gap (+ clean Results card directly beneath on Finish!)
      const bestClock = fmtClock(p.lap.bestLap > 0 ? p.lap.bestLap : sim.track.bestRefSec);
      let finishTableHtml = '';
      if (sim.finished && sim.results.length > 0) {
        const rowsHtml = sim.results.slice(0, 4).map((r) => `
          <div style="display:flex;justify-content:space-between;gap:18px;padding:3px 8px;border-radius:6px;background:${r.isPlayer ? 'rgba(255,209,102,0.22)' : 'transparent'};font-size:15px;font-weight:900;">
            <span><span style="color:#ffd166;">${r.rank}</span> <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${r.css};margin:0 4px;"></span>${r.name}</span>
            <span style="color:${r.rank === 1 ? '#80ed99' : '#ffd166'};font-variant-numeric:tabular-nums;">${r.gap}</span>
          </div>
        `).join('');
        finishTableHtml = `
          <div class="panel" style="padding:8px 12px;min-width:218px;">
            <div style="font-size:10px;font-weight:900;letter-spacing:1.2px;color:#93c5fd;margin-bottom:3px;">RESULTS · ${sim.cup.name.toUpperCase()}</div>
            ${rowsHtml}
          </div>
        `;
      }
      tr.innerHTML = `
        <div class="panel" style="padding:8px 14px;min-width:166px;text-align:right;">
          <div style="font-size:20px;font-weight:900;line-height:1.1;">LAP ${Math.min(p.lap.lap, p.lap.totalLaps)}/${p.lap.totalLaps}</div>
          <div style="margin-top:4px;display:flex;justify-content:space-between;font-size:12px;font-weight:800;"><span style="color:#94a3b8;">TIME</span><span style="font-variant-numeric:tabular-nums;">${fmtClock(sim.raceSec)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;"><span style="color:#94a3b8;">BEST</span><span style="font-variant-numeric:tabular-nums;">${bestClock}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:900;"><span style="color:#94a3b8;">GAP</span><span style="color:#ffd166;font-variant-numeric:tabular-nums;">+${p.gap.toFixed(2)}</span></div>
        </div>
        ${finishTableHtml}
      `;

      // Top-center: Race progress bar + contextual banner (cleanly ABOVE gantry!)
      const progHtml = `
        <div style="display:flex;align-items:center;gap:10px;width:300px;">
          <span style="font-size:11px;font-weight:900;color:#fff;text-shadow:0 1px 4px #000;">RACE</span>
          <div style="flex:1;height:10px;border-radius:99px;background:rgba(10,20,36,0.75);border:1.5px solid rgba(255,255,255,0.28);overflow:hidden;">
            <div style="width:${pctRace}%;height:100%;background:linear-gradient(90deg,#22c55e,#ffd166);"></div>
          </div>
          <span style="font-size:12px;font-weight:900;color:#fff;text-shadow:0 1px 4px #000;">${pctRace}%</span>
        </div>
      `;

      if (sim.finished && sim.results.length > 0) {
        const pRes = sim.results.find((r) => r.isPlayer) || sim.results[0];
        const heading = pRes.rank === 1 ? '1st PLACE!' : `${pRes.rank}${ordinalSuffix(pRes.rank)} PLACE!`;
        tc.innerHTML = `
          <div class="panel" style="padding:12px 24px;border:2.5px solid #ffd166;display:flex;align-items:center;gap:18px;max-width:650px;">
            <div style="width:48px;height:48px;border-radius:50%;background:#ffd166;color:#0b1628;font-size:26px;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0;">&#127942;</div>
            <div style="text-align:left;">
              <div style="font-size:40px;font-weight:900;font-style:italic;line-height:1;color:#ffd166;">${heading}</div>
              <div style="margin-top:4px;font-size:14px;font-weight:900;color:#fff;letter-spacing:0.4px;">
                ${GP_TOTALS.tracks} TRACKS · ${GP_TOTALS.cups} CUPS x ${GP_TOTALS.roundsPerCup} ROUNDS · ${GP_TOTALS.racers} RACERS · ${GP_TOTALS.items} ITEMS · ${GP_TOTALS.medals} MEDALS
              </div>
            </div>
          </div>
        `;
      } else if (!sim.countdown.started) {
        tc.innerHTML = `
          ${progHtml}
          <div class="panel" style="padding:7px 22px;border:2px solid #ffd166;text-align:center;">
            <div style="font-size:34px;font-weight:900;line-height:1;color:#ffd166;">${sim.countdown.label}</div>
            <div style="font-size:14px;font-weight:900;color:#fff;">${sim.track.name.toUpperCase()} · ${GP_TOTALS.tracks} TRACKS · ${GP_TOTALS.cups} CUPS x ${GP_TOTALS.roundsPerCup} ROUNDS · ${GP_TOTALS.medals} MEDALS</div>
          </div>
        `;
      } else if (sim.bannerLeft > 0 && sim.bannerMain) {
        tc.innerHTML = `
          ${progHtml}
          <div style="text-align:center;text-shadow:0 3px 12px rgba(0,0,0,0.75);">
            <div style="font-size:44px;font-weight:900;font-style:italic;line-height:1;color:#f8fafc;">${sim.bannerMain}</div>
            ${sim.bannerSub ? `<div style="margin-top:3px;font-size:18px;font-weight:900;color:#ffd166;">${sim.bannerSub}</div>` : ''}
          </div>
        `;
      } else {
        tc.innerHTML = progHtml;
      }

      // Bottom-left item card
      const iName = p.item ? p.item.name : (p.shieldOn ? 'Shield Active' : 'Ready');
      const iCol = p.item ? p.item.color : '#22d3ee';
      const chargePct = Math.round(Math.min(100, (p.boost.left / Math.max(0.25, p.boost.cap)) * 100));
      itemCard.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:36px;height:36px;border-radius:8px;background:rgba(255,183,3,0.18);border:2px solid ${iCol};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;color:${iCol};">${p.item ? p.item.glyph : '?'}</div>
          <div>
            <div style="font-size:10px;font-weight:900;letter-spacing:1.1px;color:#94a3b8;">ITEM</div>
            <div style="font-size:17px;font-weight:900;color:#fff;line-height:1.1;">${iName}</div>
          </div>
        </div>
        <div style="margin-top:6px;height:6px;border-radius:99px;background:rgba(255,255,255,0.14);overflow:hidden;">
          <div style="width:${Math.max(20, chargePct)}%;height:100%;background:linear-gradient(90deg,#22d3ee,#ffd166);"></div>
        </div>
      `;

      // Bottom-right status pills + analog dial
      const pct = Math.round(p.stack.count * 2.8);
      const driftBadge = p.drift.on && p.drift.tier > 0
        ? `<div class="panel" style="padding:4px 12px;font-size:14px;font-weight:900;color:${DRIFT_BANDS[p.drift.tier].css};border-color:${DRIFT_BANDS[p.drift.tier].css};">DRIFT TIER ${p.drift.tier} · ${DRIFT_BANDS[p.drift.tier].tag}</div>`
        : '';
      const stackBorder = p.stack.alert ? '#ef4444' : '#ffd166';
      statusStack.innerHTML = `
        <div class="panel" style="padding:4px 11px;font-size:11px;font-weight:900;color:#fecaca;border-color:rgba(248,113,113,0.45);">${wear.statusText} · ${sim.rivalLine}</div>
        ${driftBadge}
        <div class="panel" style="padding:6px 14px;font-size:19px;font-weight:900;font-style:italic;border:2px solid ${stackBorder};">
          <span style="color:#f8fafc;">STACK x${p.stack.count}</span> <span style="color:#4ade80;">+${pct}% SPEED</span>${p.stack.alert ? ' <span style="color:#f87171;">RISK!</span>' : ''}
        </div>
      `;
      dialRow.innerHTML = makeDialSvg(kmh);
      minimap.draw(sim.karts);
    },
  };
}
