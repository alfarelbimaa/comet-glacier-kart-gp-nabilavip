// Cometfall Slingshot GP — input, the frame loop and screenshot staging.
// Keyboard: arrows/WASD drive, Shift drifts, Space fires the item.
// Mouse: move to steer toward the pointer, click to start / use item.

import { VIEW_W, VIEW_H, MAX_SPEED, SEG_LEN, PLAYER_Z } from './config.js';
import { createRace, updateRace, startCountdown, useItem } from './race.js';
import { render } from './render.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const audio = createAudio();

let race = createRace(seed);
let paused = false;
const keys = new Set();
let pointerX = null;

function reset() {
  race = createRace(seed);
  paused = false;
}

function begin() {
  audio.unlock();
  if (race.phase === 'title') startCountdown(race);
  else if (race.phase === 'finished') { reset(); startCountdown(race); }
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k);
  audio.unlock();
  if (k === 'enter' && race.phase !== 'racing') begin();
  if (k === ' ' && race.phase === 'racing') useItem(race);
  if (k === 'r') { reset(); if (!shot) startCountdown(race); }
  if (k === 'p' && race.phase === 'racing') paused = !paused;
  if (k === 'm') audio.toggleMute();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
});
canvas.addEventListener('pointerdown', () => {
  audio.unlock();
  if (race.phase === 'racing') useItem(race);
  else begin();
});
canvas.addEventListener('pointerleave', () => { pointerX = null; });

function readInput() {
  let steer = 0;
  if (keys.has('arrowleft') || keys.has('a')) steer -= 1;
  if (keys.has('arrowright') || keys.has('d')) steer += 1;
  if (steer === 0 && pointerX !== null && race.phase === 'racing') {
    const want = pointerX * 0.85;
    steer = Math.max(-1, Math.min(1, (want - race.player.x) * 2.2));
    if (Math.abs(steer) < 0.08) steer = 0;
  }
  return {
    steer,
    accel: keys.has('arrowup') || keys.has('w') || race.phase === 'racing',
    brake: keys.has('arrowdown') || keys.has('s'),
    drift: keys.has('shift'),
  };
}

// Screenshot staging: real race states, posed so each frame shows what
// the rules ask for — grid, items, lap counter, finish arch.
function stageShot(name) {
  const len = race.track.trackLength;
  const p = race.player;
  if (name === 'grid') {
    // Just after GO: the whole grid launches ahead of you.
    race.phase = 'racing';
    race.clock = 0.9;
    race.place = 8;
    p.progress = SEG_LEN * 3;
    p.x = -0.62;
    p.speed = MAX_SPEED * 0.52;
    p.steerVis = 0.2;
    race.banner = 'GO!';
    race.bannerUntil = race.clock + 2;
    race.position = ((p.progress - PLAYER_Z) % len + len) % len;
  } else if (name === 'cover') {
    // The signature moment: riding the gold comet-tail ribbon mid-curve,
    // meter nearly full, three rivals ahead to slingshot past.
    race.phase = 'racing';
    race.clock = 71.2;
    const segIdx = Math.floor(race.track.segments.length * 0.526);
    p.progress = len + segIdx * SEG_LEN;
    p.lap = 2;
    p.x = race.track.segments[segIdx].tail ?? 0;
    p.speed = MAX_SPEED * 1.08;
    p.item = 'boost';
    p.boost = 1.4;
    p.sling = 0.84;
    p.inTail = true;
    p.slingChain = 2;
    p.steerVis = 0.4;
    race.banner = 'TAIL CAUGHT!';
    race.bannerUntil = race.clock + 2;
    race.rivals[0].progress = p.progress + SEG_LEN * 9;
    race.rivals[0].lane = 0.62;
    race.rivals[1].progress = p.progress + SEG_LEN * 15;
    race.rivals[1].lane = -0.58;
    race.rivals[2].progress = p.progress + SEG_LEN * 22;
    race.rivals[2].lane = 0.15;
    for (let i = 3; i < 7; i++) race.rivals[i].progress = p.progress - SEG_LEN * (26 + i * 13);
    race.place = 4;
    race.position = ((p.progress - PLAYER_Z) % len + len) % len;
  } else if (name === 'item') {
    race.phase = 'racing';
    race.clock = 41.7;
    p.progress = len * 0.285;
    p.lap = 1;
    p.x = 0.1;
    p.speed = MAX_SPEED * 0.88;
    p.item = 'comet';
    p.shield = 5;
    p.sling = 0.45;
    p.slingChain = 1;
    p.steerVis = -0.3;
    race.rivals[0].progress = p.progress + SEG_LEN * 5;
    race.rivals[0].lane = -0.55;
    race.rivals[1].progress = p.progress + SEG_LEN * 9;
    race.rivals[1].lane = 0.5;
    race.rivals[2].progress = p.progress + SEG_LEN * 15;
    race.rivals[2].lane = -0.1;
    for (let i = 3; i < 7; i++) race.rivals[i].progress = p.progress - SEG_LEN * (16 + i * 10);
    race.place = 4;
    race.banner = 'AURORA SHIELD!';
    race.bannerUntil = race.clock + 2;
    race.position = ((p.progress - PLAYER_Z) % len + len) % len;
  } else if (name === 'finish') {
    race.phase = 'finished';
    race.clock = 142.6;
    p.progress = len * 3 - SEG_LEN * 13;
    p.lap = 3;
    p.x = 0;
    p.speed = MAX_SPEED * 0.9;
    p.boost = 1.2;
    p.finishedAt = 142.6;
    p.bestLap = 44.9;
    race.rivals[0].progress = p.progress - len + SEG_LEN * 24;
    race.rivals[0].lane = -0.55;
    race.rivals[1].progress = p.progress - len + SEG_LEN * 32;
    race.rivals[1].lane = 0.5;
    for (let i = 2; i < 7; i++) race.rivals[i].progress = p.progress - SEG_LEN * (24 + i * 16);
    race.place = 1;
    race.position = ((p.progress - PLAYER_Z) % len + len) % len;
  }
  for (const r of race.rivals) r.speed = MAX_SPEED * 0.88;
}

if (shot) { document.body.classList.add('shot'); stageShot(shot); }

let last = performance.now();
let elapsed = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;
  if (!paused && !shot) {
    updateRace(race, readInput(), dt);
    for (const event of race.events.splice(0)) audio.play(event);
    audio.engine(race.player.speed / MAX_SPEED, race.phase === 'racing');
  }
  render(ctx, race, shot ? 12.5 : elapsed);
  if (paused) {
    ctx.fillStyle = 'rgba(6,10,36,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
