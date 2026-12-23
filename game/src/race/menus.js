// Interactive title menu (8 tracks, 2 cups, 8 racers, 24 medals), pause menu, and post-race controls.

import { TRACK_LIST } from '../tracks/atlas.js';
import { GP_TOTALS } from '../tracks/cups.js';
import { RACERS } from '../karts/roster.js';

export function makeMenus(el, cb) {
  let trackIdx = 0;
  let racerIdx = 2; // Laras (yellow) default

  function close() { el.className = ''; el.innerHTML = ''; }

  function openTitle() {
    el.className = 'open';
    const tBtns = TRACK_LIST.map((t, i) => `<button class="pick-btn ${i === trackIdx ? 'sel' : ''}" data-t="${i}">${i + 1}. ${t.name}</button>`).join('');
    const rBtns = RACERS.map((r, i) => `<button class="pick-btn ${i === racerIdx ? 'sel' : ''}" data-r="${i}" style="border-left:5px solid ${r.css};">${r.name}</button>`).join('');
    el.innerHTML = `
      <div class="panel" style="padding:20px 26px;max-width:740px;width:92%;text-align:center;border:2px solid #ffd166;">
        <div style="font-size:44px;font-weight:900;font-style:italic;color:#ffd166;line-height:1;">APEX COAST GP</div>
        <div style="margin-top:6px;font-size:14px;font-weight:700;color:#dbeafe;">Every pickup stacks you faster (+2.8%/crate, max x5) — one hard corner or hit triggers 1x SPIN!</div>
        <div style="margin-top:6px;font-size:12px;font-weight:800;color:#93c5fd;">${GP_TOTALS.tracks} TRACKS · ${GP_TOTALS.cups} CUPS x ${GP_TOTALS.roundsPerCup} ROUNDS · ${GP_TOTALS.medals} MEDALS · ${GP_TOTALS.items} ITEMS · ${GP_TOTALS.faults} FAULTS · ${GP_TOTALS.intents} RIVAL INTENTS</div>
        <div style="margin-top:14px;text-align:left;font-size:11px;font-weight:900;color:#ffd166;">CIRCUIT</div>
        <div style="margin-top:5px;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">${tBtns}</div>
        <div style="margin-top:12px;text-align:left;font-size:11px;font-weight:900;color:#ffd166;">RACER</div>
        <div style="margin-top:5px;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">${rBtns}</div>
        <div style="margin-top:16px;"><button class="btn-main" id="go-race">START RACE</button></div>
        <div style="margin-top:8px;font-size:11px;color:#94a3b8;">WASD / Arrows / Mouse steer · SHIFT drift · SPACE / Click item · F refit faults · P pause</div>
      </div>
    `;
    el.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { trackIdx = Number(b.dataset.t); openTitle(); }));
    el.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { racerIdx = Number(b.dataset.r); openTitle(); }));
    el.querySelector('#go-race').addEventListener('click', () => { close(); cb.start({ trackIndex: trackIdx, racerIndex: racerIdx }); });
  }

  function openPause() {
    el.className = 'open';
    el.innerHTML = `
      <div class="panel" style="padding:22px 30px;text-align:center;">
        <div style="font-size:32px;font-weight:900;color:#ffd166;">PAUSED</div>
        <div style="margin-top:14px;display:flex;gap:10px;justify-content:center;">
          <button class="btn-main" id="m-resume">RESUME</button>
          <button class="btn-sub" id="m-restart">RESTART</button>
          <button class="btn-sub" id="m-tracks">TRACKS</button>
        </div>
      </div>
    `;
    el.querySelector('#m-resume').addEventListener('click', () => { close(); cb.resume(); });
    el.querySelector('#m-restart').addEventListener('click', () => { close(); cb.restart(); });
    el.querySelector('#m-tracks').addEventListener('click', openTitle);
  }

  function openFinishBar() {
    el.className = '';
    el.innerHTML = `
      <div style="position:fixed;bottom:56px;left:50%;transform:translateX(-50%);display:flex;gap:10px;pointer-events:auto;">
        <button class="btn-main" id="m-next">NEXT TRACK</button>
        <button class="btn-sub" id="m-again">RACE AGAIN</button>
        <button class="btn-sub" id="m-menu">ALL TRACKS</button>
      </div>
    `;
    el.querySelector('#m-next').addEventListener('click', () => {
      trackIdx = (trackIdx + 1) % TRACK_LIST.length;
      close();
      cb.start({ trackIndex: trackIdx, racerIndex: racerIdx });
    });
    el.querySelector('#m-again').addEventListener('click', () => { close(); cb.restart(); });
    el.querySelector('#m-menu').addEventListener('click', openTitle);
  }

  return { openTitle, openPause, openFinishBar, close };
}
