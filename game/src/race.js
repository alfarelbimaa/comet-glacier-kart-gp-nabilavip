// Race rules as pure state: the grid, countdown, three laps, seven AI
// rivals with rubber-banding, item orbs, drift charge and the finish.
// The renderer only reads this; the node playtest drives it headless.

import { MAX_SPEED, OFFROAD_MAX, PLAYER_Z, SEG_LEN, TOTAL_LAPS, CENTRIFUGAL, drawItem } from './config.js';
import { buildTrack, findSegment, wrapZ, forwardGap } from './track.js';

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const overlap = (x1, w1, x2, w2) => Math.abs(x1 - x2) < (w1 + w2) / 2;

export function createRace(seed = 7, circuitIndex = 0) {
  const track = buildTrack(circuitIndex);
  const rand = mulberry(seed);
  // Grid: seven rivals staggered ahead in two columns, you at the back.
  const rivals = [];
  for (let i = 0; i < 7; i++) {
    const row = Math.floor(i / 2);
    rivals.push({
      racer: i + 1,
      progress: 1000 + (3 - Math.floor(i / 2)) * SEG_LEN * 3.5, // grid rows ahead
      lane: i % 2 === 0 ? -0.45 : 0.45,
      laneTarget: i % 2 === 0 ? -0.45 : 0.45,
      speed: 0,
      topSpeed: MAX_SPEED * (0.90 + rand() * 0.085),
      wobble: rand() * Math.PI * 2,
      spin: 0,                                  // seconds left spinning (comet hit)
      finishedAt: null,
      row,
    });
  }
  return {
    track, rand, circuit: circuitIndex, mines: [],
    phase: 'title',            // title | countdown | racing | finished
    clock: 0,                  // seconds since GO
    countdown: 3.6,
    position: wrapZ(track, -PLAYER_Z), // camera z, PLAYER_Z behind the kart
    player: {
      progress: 0, x: 0, speed: 0, lap: 1,
      item: null, boost: 0, shield: 0, magnet: 0, drift: 0, driftCharge: 0,
      sling: 0, slingTime: 0, slingChain: 0, inTail: false,
      spin: 0, steerVis: 0, finishedAt: null, bestLap: null, lapStart: 0,
    },
    rivals,
    place: 8,
    message: '', messageUntil: -1,
    banner: '', bannerUntil: -1,
    events: [],                // drained by the audio layer each frame
    confettiSeed: seed,
  };
}

export function playerSegment(race) {
  return findSegment(race.track, race.position + PLAYER_Z);
}

export function rivalZ(race, rival) {
  return wrapZ(race.track, rival.progress);
}

function say(race, text, secs = 2.2) {
  race.message = text;
  race.messageUntil = race.clock + secs;
}

function banner(race, text, secs = 1.6) {
  race.banner = text;
  race.bannerUntil = race.clock + secs;
}

export function startCountdown(race) {
  race.phase = 'countdown';
  race.countdown = 3.0;
  race.events.push('count');
}

function computePlace(race) {
  const mine = race.player.progress;
  let place = 1;
  for (const r of race.rivals) if (r.progress > mine) place++;
  race.place = place;
  return place;
}

export function useItem(race) {
  const p = race.player;
  if (race.phase !== 'racing' || !p.item || p.spin > 0) return false;
  const item = p.item;
  p.item = null;
  if (item === 'boost') {
    p.boost = Math.max(p.boost, 2.4);
    banner(race, 'COMET BOOST!');
    race.events.push('boost');
  } else if (item === 'shield') {
    p.shield = 7;
    banner(race, 'AURORA SHIELD!');
    race.events.push('shield');
  } else if (item === 'comet') {
    // The star comet hunts the nearest rival ahead and spins them.
    let best = null, bestGap = Infinity;
    for (const r of race.rivals) {
      const gap = r.progress - p.progress;
      if (gap > 0 && gap < bestGap) { bestGap = gap; best = r; }
    }
    if (best) {
      best.spin = 2.2;
      banner(race, 'STAR COMET HIT ' + ['PIKO','NOVA','BRAM','LUMI','ORIN','VESK','TARA'][best.racer - 1] + '!');
    } else {
      banner(race, 'STAR COMET!');
    }
    race.events.push('comet');
  } else if (item === 'magnet') {
    p.magnet = 6;
    banner(race, 'TAIL MAGNET!');
    race.events.push('pickup');
  } else if (item === 'frost') {
    race.mines.push({ progress: p.progress - SEG_LEN * 1.5, lane: p.x, armedAt: race.clock + 0.8 });
    banner(race, 'FROST MINE DROPPED!');
    race.events.push('shield');
  }
  return true;
}

function updateRival(race, r, dt) {
  const seg = findSegment(race.track, rivalZ(race, r));
  let top = r.topSpeed;
  // Rubber-band gently: far ahead eases off, far behind finds pace, so
  // the pack stays in sight and the finish can still be crossed first.
  const gap = r.progress - race.player.progress;
  if (gap > SEG_LEN * 55) top *= 0.88;
  else if (gap < -SEG_LEN * 55) top *= 1.09;
  if (r.spin > 0) { r.spin -= dt; top = MAX_SPEED * 0.18; }
  top *= 1 - Math.min(0.20, Math.abs(seg.curve) * 0.022);
  const accel = top > r.speed ? MAX_SPEED * 0.34 : MAX_SPEED * 0.9;
  r.speed += clamp(top - r.speed, -accel * dt, accel * dt);
  r.progress += r.speed * dt;
  // Lane craft: hold a line, wander a little, avoid the orb rows' edges.
  r.wobble += dt * 0.7;
  if (race.rand() < dt * 0.25) r.laneTarget = clamp(r.laneTarget + (race.rand() - 0.5) * 0.9, -0.72, 0.72);
  r.lane += (r.laneTarget + Math.sin(r.wobble) * 0.08 - r.lane) * Math.min(1, dt * 1.6);
  const lapsDone = Math.floor(r.progress / race.track.trackLength);
  if (lapsDone >= TOTAL_LAPS && r.finishedAt === null) r.finishedAt = race.clock;
}

export function updateRace(race, input, dt) {
  const p = race.player;
  if (race.phase === 'countdown') {
    const before = Math.ceil(race.countdown);
    race.countdown -= dt;
    const after = Math.ceil(race.countdown);
    if (after !== before && after >= 1) race.events.push('count');
    if (race.countdown <= 0) {
      race.phase = 'racing';
      race.clock = 0;
      p.lapStart = 0;
      banner(race, 'GO!', 1.1);
      race.events.push('go');
    }
    return race;
  }
  if (race.phase !== 'racing') return race;

  race.clock += dt;
  const seg = playerSegment(race);
  const speedPct = p.speed / MAX_SPEED;
  const dx = dt * 2.1 * speedPct;

  if (p.spin > 0) p.spin -= dt;
  if (p.boost > 0) p.boost -= dt;
  if (p.shield > 0) p.shield -= dt;
  if (p.magnet > 0) p.magnet -= dt;
  if (p.slingTime > 0) p.slingTime -= dt;

  // Steering, with drift: hold drift into a turn to charge a mini boost.
  const steer = p.spin > 0 ? 0 : input.steer;
  p.steerVis += (steer - p.steerVis) * Math.min(1, dt * 10);
  const drifting = input.drift && steer !== 0 && speedPct > 0.45 && p.spin <= 0;
  if (drifting) {
    p.drift = steer;
    p.driftCharge = Math.min(1, p.driftCharge + dt * 0.55);
    p.x += steer * dx * 1.45;
  } else {
    if (p.drift !== 0 && p.driftCharge > 0.45) {
      p.boost = Math.max(p.boost, 0.7 + p.driftCharge * 0.9);
      say(race, 'DRIFT BOOST!');
      race.events.push('boost');
    }
    p.drift = 0;
    p.driftCharge = Math.max(0, p.driftCharge - dt * 2);
    p.x += steer * dx;
  }
  // The curve throws you outward; the snowbank slows you down.
  p.x -= dx * speedPct * seg.curve * CENTRIFUGAL * (drifting ? 0.45 : 1);
  const offroad = Math.abs(p.x) > 1;
  p.x = clamp(p.x, -2.4, 2.4);

  const topSpeed = p.boost > 0 ? MAX_SPEED * 1.32 : offroad ? OFFROAD_MAX : MAX_SPEED;
  if (input.accel && p.spin <= 0) p.speed += MAX_SPEED * 0.42 * dt * (p.boost > 0 ? 1.7 : 1);
  else if (input.brake) p.speed -= MAX_SPEED * 0.85 * dt;
  else p.speed -= MAX_SPEED * 0.16 * dt;
  if (offroad && p.speed > OFFROAD_MAX && p.boost <= 0) p.speed -= MAX_SPEED * 0.8 * dt;
  if (p.spin > 0) p.speed -= MAX_SPEED * 0.7 * dt;
  p.speed = clamp(p.speed, 0, Math.max(topSpeed, p.speed - MAX_SPEED * dt));

  const prevProgress = p.progress;
  p.progress += p.speed * dt;
  race.position = wrapZ(race.track, p.progress - PLAYER_Z);

  // Item orbs: drive through one with an empty slot to draw an item.
  const here = playerSegment(race);
  if (here.orb !== null && !p.item && (overlap(p.x, 0.55, here.orb, 0.5) || p.magnet > 0)
      && race.clock - here.orbTakenAt > 9) {
    here.orbTakenAt = race.clock;
    p.item = drawItem(race.place, race.rand);
    say(race, 'ITEM: ' + p.item.toUpperCase() + ' — SPACE TO USE');
    race.events.push('pickup');
  }

  // The comet's tail: ride inside the golden ribbon to charge the
  // slingshot. A full meter fires at once — a long, hot boost that
  // chains: each firing inside one race raises the chain count.
  p.inTail = here.tail !== null && overlap(p.x, 0.62, here.tail, 0.66) && p.spin <= 0;
  if (p.inTail) {
    p.sling = Math.min(1, p.sling + dt * 0.95);
    if (p.sling >= 1) {
      p.sling = 0;
      p.slingChain++;
      p.slingTime = 2.0;
      p.boost = Math.max(p.boost, 2.0);
      banner(race, 'SLINGSHOT x' + p.slingChain + '!');
      race.events.push('boost');
    }
  } else {
    p.sling = Math.max(0, p.sling - dt * 0.07);
  }

  // Rival contact: a bump costs speed unless the shield is up.
  for (const r of race.rivals) {
    const gap = forwardGap(race.track, wrapZ(race.track, p.progress), rivalZ(race, r));
    const behind = forwardGap(race.track, rivalZ(race, r), wrapZ(race.track, p.progress));
    if ((gap < SEG_LEN * 0.9 || behind < SEG_LEN * 0.9) && overlap(p.x, 0.62, r.lane, 0.62)) {
      if (p.shield > 0) {
        r.spin = Math.max(r.spin, 1.4);
      } else if (p.speed > r.speed) {
        p.speed = Math.min(p.speed, r.speed * 0.92 + MAX_SPEED * 0.05);
        p.x += (p.x < r.lane ? -1 : 1) * dt * 1.4;
        race.events.push('bump');
      }
    }
  }

  // Frost mines: a rival who runs over an armed mine spins out.
  for (const mine of race.mines) {
    if (mine.hit || race.clock < mine.armedAt) continue;
    for (const r of race.rivals) {
      if (Math.abs(r.progress - mine.progress) < SEG_LEN * 0.8 && overlap(r.lane, 0.62, mine.lane, 0.55)) {
        mine.hit = true;
        r.spin = Math.max(r.spin, 2.0);
        say(race, 'FROST MINE GOT ' + ['PIKO','NOVA','BRAM','LUMI','ORIN','VESK','TARA'][r.racer - 1] + '!');
        race.events.push('comet');
        break;
      }
    }
  }
  race.mines = race.mines.filter((m) => !m.hit && p.progress - m.progress < SEG_LEN * 220);

  for (const r of race.rivals) updateRival(race, r, dt);
  computePlace(race);

  // Laps and the finish.
  const lapNow = Math.floor(p.progress / race.track.trackLength) + 1;
  if (lapNow > p.lap && prevProgress < p.progress) {
    const lapTime = race.clock - p.lapStart;
    if (p.bestLap === null || lapTime < p.bestLap) p.bestLap = lapTime;
    p.lapStart = race.clock;
    p.lap = lapNow;
    if (lapNow > TOTAL_LAPS) {
      p.finishedAt = race.clock;
      race.phase = 'finished';
      banner(race, 'FINISH!', 3);
      race.events.push('finish');
    } else if (lapNow === TOTAL_LAPS) {
      banner(race, 'FINAL LAP!');
      race.events.push('lap');
    } else {
      banner(race, 'LAP ' + lapNow + ' / ' + TOTAL_LAPS);
      race.events.push('lap');
    }
  }
  return race;
}

export function formatTime(secs) {
  if (secs === null || secs === undefined) return '--:--.-';
  const m = Math.floor(secs / 60);
  const s = secs - m * 60;
  return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
}

export function gradeFor(place, time) {
  if (place === 1) return 'S';
  if (place <= 3) return 'A';
  if (place <= 5) return 'B';
  return 'C';
}
