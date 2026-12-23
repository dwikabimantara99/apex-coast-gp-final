// Apex Coast GP — Deterministic fixed-step race simulation coordinator.

import { initDrift } from '../feel/drift.js';
import { initBoost, fireBoost, BOOST_PROFILE } from '../feel/boost.js';
import { initSpin } from '../feel/spinOnce.js';
import { initStack, pushStackCrate } from '../feel/towerStack.js';
import { rollRankItem } from '../items/comeback.js';
import { detectThreat } from '../items/telegraph.js';
import { initWearState, triggerFault, runPitRefit } from './wearRefit.js';
import { pickFeaturedRivalCallout } from './rivalIntent.js';
import { buildShortcutsForTrack, sampleShortcut } from '../tracks/shortcuts.js';
import { targetApexLat } from '../tracks/lines.js';
import { selectTrack } from '../tracks/atlas.js';
import { cupForTrack } from '../tracks/cups.js';
import { RACERS } from '../karts/roster.js';
import { makeGridSlots, initCountdown, tickCountdown } from './gridStart.js';
import { initLap, tickLap } from './lapFinish.js';
import { computeRivalInput } from './rivalAi.js';
import { sortStandings, makeResultsTable } from './standings.js';
import { buildCoastSpline } from '../tracks/spline.js';
import { pickBiome } from '../tracks/biomes.js';
import { spawnTrackPickups, tickPickups, onBoostPad } from '../items/pickups.js';
import { fireKartItem, tickProjectiles } from '../items/projectiles.js';
import { tickKart } from '../karts/physics.js';
import { makeRng } from '../core/prng.js';

export function buildRaceSim(opts = {}) {
  const track = selectTrack(opts.trackIndex ?? 0);
  const cup = cupForTrack(track.index);
  const biome = pickBiome(track.biome);
  const rng = makeRng(opts.seed ?? 2026);
  const spline = buildCoastSpline(track.pts, 36);
  const shortcuts = buildShortcutsForTrack(track, spline.length);
  const { pickups, pads } = spawnTrackPickups(spline.length, track.halfWidth);
  const slots = makeGridSlots(RACERS.length, spline.length);
  const audio = opts.audio || null;

  // Put player (Laras yellow by default) in slot 2 so 2 rivals sit directly ahead & 5 fill the staggered grid behind.
  const line = [...RACERS];
  const chosen = line.splice((opts.racerIndex ?? 2) % line.length, 1)[0];
  line.splice(2, 0, chosen);

  const karts = line.map((r, i) => {
    const sl = slots[i];
    const p = spline.point(sl.s, sl.lat, 0);
    return {
      id: i, name: r.name, num: r.num, body: r.body, accent: r.accent, helmet: r.helmet, css: r.css, style: r.style, spec: r.spec,
      isPlayer: i === 2,
      s: sl.s, prevS: sl.s, lat: sl.lat, latVel: 0, speed: 0, topSpeed: 42, steer: 0,
      wx: p.x, wy: p.y, wz: p.z, heading: Math.atan2(p.f.tx, p.f.tz), wheelRot: 0,
      stackAngle: 0, rank: i + 1, gap: 0, item: null, shieldOn: false, shieldLeft: 0,
      onApex: false, onShortcut: false, shortcutsFound: 0,
      laneBias: (i % 2 === 0 ? -1.3 : 1.3) + (rng() - 0.5) * 1.1,
      aiCd: 2.0 + rng() * 2.5,
      intent: null,
      drift: initDrift(),
      boost: initBoost(),
      spin: initSpin(),
      stack: initStack(0),
      wear: initWearState(),
      lap: initLap(track.laps),
    };
  });

  const player = karts.find((k) => k.isPlayer);
  const projectiles = [];
  const events = [];
  const countdown = initCountdown();

  const state = {
    track, cup, biome, spline, shortcuts, pickups, pads, karts, player, projectiles, countdown,
    raceSec: 0,
    finished: false,
    results: [],
    bannerMain: '',
    bannerSub: '',
    bannerLeft: 0,
    rivalLine: 'BIMO IS CRUISING',
    threat: null,
    customArc: null,
    events,
  };

  const announce = (main, sub = '', dur = 1.6) => {
    state.bannerMain = main;
    state.bannerSub = sub;
    state.bannerLeft = dur;
  };

  function step(dt, playerInp) {
    events.length = 0;
    if (state.bannerLeft > 0) state.bannerLeft = Math.max(0, state.bannerLeft - dt);

    const prevL = countdown.lights;
    const cd = tickCountdown(countdown, playerInp.throttle > 0, dt);
    if (countdown.lights !== prevL && audio) audio.countdown(countdown.lights === 4);
    if (cd.justGo && cd.launch) {
      fireBoost(player.boost, BOOST_PROFILE.launchSec, BOOST_PROFILE.launchMult, 0x22eeff, 'launch');
      if (audio) audio.boost(1);
    }
    if (countdown.started && !state.finished) state.raceSec += dt;

    if (playerInp.refit && runPitRefit(player.wear)) {
      announce('REFIT COMPLETE!', 'WEAR FAULTS CLEARED', 1.1);
      if (audio) audio.refit();
    }

    const ctx = { spline, halfW: track.halfWidth, shortcuts, started: countdown.started };
    for (const k of karts) {
      let inp;
      if (k.isPlayer && !k.lap.finished) {
        inp = playerInp;
      } else {
        const fr = spline.sample(k.s);
        let nearSc = null;
        for (const sc of shortcuts) {
          const smp = sampleShortcut(sc, (k.s + 14) % spline.length, spline.length);
          if (smp) { nearSc = smp; break; }
        }
        inp = computeRivalInput(k, { player, idealLat: targetApexLat(fr.curv, track.halfWidth), curv: fr.curv, nearShortcut: nearSc, karts, trackLen: spline.length }, dt);
      }

      if (countdown.started && inp.useItem && k.item) {
        fireKartItem(k, projectiles, spline.length, (ev, actor) => {
          events.push({ type: ev, kart: actor });
          if (actor.isPlayer && ev === 'boost' && audio) audio.boost(2);
        });
      }

      tickKart(
        k,
        inp,
        ctx,
        dt,
        (actor, lost) => {
          events.push({ type: 'topple', kart: actor, lost });
          triggerFault(actor.wear, rng);
          if (actor.isPlayer) {
            announce('1x SPIN!', 'STACK TOPPLED · PRESS [F] REFIT', 1.4);
            if (audio) audio.spin();
          }
        },
        (actor, tier) => {
          events.push({ type: 'driftBoost', kart: actor, tier });
          if (actor.isPlayer && audio) audio.boost(tier);
        },
        (actor) => {
          if (rng() < 0.14) triggerFault(actor.wear, rng);
        },
      );

      if (countdown.started) {
        if (onBoostPad(pads, k, spline.length) && k.boost.left < 0.25) {
          fireBoost(k.boost, BOOST_PROFILE.padSec, BOOST_PROFILE.padMult, 0x22eeff, 'pad');
          if (k.isPlayer && audio) audio.boost(1);
        }
        const lr = tickLap(k.lap, k.prevS, k.s, spline.length, state.raceSec);
        if (lr.finishedRace && k.isPlayer && !state.finished) {
          state.finished = true;
          state.results = makeResultsTable(sortStandings(karts), state.raceSec);
          if (audio) audio.finish();
        }
      }
    }

    if (countdown.started) {
      tickPickups(pickups, karts, spline.length, dt, (collector) => {
        pushStackCrate(collector.stack, 1);
        if (!collector.item) collector.item = rollRankItem(collector.rank, rng);
        events.push({ type: 'pickup', kart: collector });
        if (collector.isPlayer && audio) audio.pickup(collector.stack.count);
      });
      tickProjectiles(projectiles, karts, spline, track.halfWidth, dt, (victim, proj, lost) => {
        events.push({ type: 'hit', kart: victim, lost });
        triggerFault(victim.wear, rng);
        if (victim.isPlayer) {
          announce('1x SPIN!', `HIT BY ${proj.label}`, 1.4);
          if (audio) audio.spin();
        } else if (proj.ownerId === player.id) {
          announce('1x SPIN!', 'COMEBACK ITEM LANDS — SHORTCUT RIGHT', 1.4);
        }
      });
      for (let i = projectiles.length - 1; i >= 0; i -= 1) {
        if (!projectiles[i].alive) projectiles.splice(i, 1);
      }
      sortStandings(karts);
      state.rivalLine = pickFeaturedRivalCallout(karts, player);
      state.threat = detectThreat(player, projectiles, spline.length);
      if (audio) audio.engine(Math.min(1, player.speed / 54), player.drift.on, player.boost.left > 0);
    }
  }

  return { state, step, announce };
}
