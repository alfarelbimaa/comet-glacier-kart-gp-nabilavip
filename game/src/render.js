// Rendering: pseudo-3D glacier road projection, rivals and orbs placed
// on it, the huge hero kart in the foreground, and a minimal readable
// HUD — lap counter, position, item slot and speed, nothing else.

import {
  VIEW_W as W, VIEW_H as H, SEG_LEN, ROAD_W, CAM_H, CAM_DEPTH,
  DRAW_DIST, PLAYER_Z, MAX_SPEED, TOTAL_LAPS, RACERS, ITEMS, PLACE_LABEL, CIRCUITS,
} from './config.js';
import { findSegment, wrapZ } from './track.js';
import { drawKart, drawOrb } from './kart-art.js';
import { drawSky, drawMountains, drawSprite, drawArch } from './scenery.js';
import { formatTime, gradeFor } from './race.js';

const CHECKER = { road: '#232946', edge: '#ffd23f', rumble: '#141824', lane: '#ffffff' };

function project(p, cameraX, cameraY, cameraZ) {
  p.camera.x = (p.world.x || 0) - cameraX;
  p.camera.y = (p.world.y || 0) - cameraY;
  p.camera.z = (p.world.z || 0) - cameraZ;
  p.screen.scale = CAM_DEPTH / Math.max(1, p.camera.z);
  p.screen.x = Math.round(W / 2 + (p.screen.scale * p.camera.x * W) / 2);
  p.screen.y = Math.round(H / 2 - (p.screen.scale * p.camera.y * H) / 2);
  p.screen.w = Math.round((p.screen.scale * ROAD_W * W) / 2);
}

function polygon(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

function renderSegment(ctx, x1, y1, w1, x2, y2, w2, color) {
  const r1 = w1 * 0.16, r2 = w2 * 0.16;
  const l1 = w1 * 0.035, l2 = w2 * 0.035;
  polygon(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, color.rumble);
  polygon(ctx, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, color.rumble);
  polygon(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, color.road);
  // Glowing ice edges.
  polygon(ctx, x1 - w1, y1, x1 - w1 + l1 * 2, y1, x2 - w2 + l2 * 2, y2, x2 - w2, y2, color.edge);
  polygon(ctx, x1 + w1 - l1 * 2, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 - l2 * 2, y2, color.edge);
  if (color.lane) {
    for (const laneX of [-0.34, 0.34]) {
      polygon(ctx,
        x1 + laneX * w1 - l1, y1, x1 + laneX * w1 + l1, y1,
        x2 + laneX * w2 + l2, y2, x2 + laneX * w2 - l2, y2, color.lane);
    }
  }
}

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = 'rgba(10,16,48,0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,255,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#ffffff', align = 'center', weight = 900) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(6,10,36,0.85)';
  ctx.fillText(str, x + 3, y + 3);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawItemIcon(ctx, itemId, x, y, r, time) {
  const item = ITEMS[itemId];
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'boost') {
    const grad = ctx.createLinearGradient(0, -r, 0, r);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.5, '#ffd23f'); grad.addColorStop(1, '#ff7a1f');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.85, -r * 0.1, r * 0.4, r * 0.75);
    ctx.quadraticCurveTo(0, r * 0.35, -r * 0.4, r * 0.75);
    ctx.quadraticCurveTo(-r * 0.85, -r * 0.1, 0, -r);
    ctx.fill();
  } else if (itemId === 'shield') {
    ctx.fillStyle = 'rgba(105,240,174,0.35)';
    ctx.strokeStyle = '#69f0ae';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#eafff3';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.35, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'magnet') {
    ctx.lineWidth = r * 0.42;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#ff2e88';
    ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 0.62, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.05); ctx.lineTo(-r * 0.62, r * 0.55);
    ctx.moveTo(r * 0.62, -r * 0.05); ctx.lineTo(r * 0.62, r * 0.55);
    ctx.stroke();
  } else if (itemId === 'frost') {
    ctx.strokeStyle = '#b3e5fc';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(34,195,238,0.8)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const dy of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, r * dy + r * 0.5);
      ctx.lineTo(r * 0.15, r * dy - r * 0.1);
      ctx.stroke();
    }
    ctx.fillStyle = '#22c3ee';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5 + Math.sin(time * 3) * 0.12;
      const rad = i % 2 === 0 ? r * 0.72 : r * 0.32;
      const px = r * 0.35 + Math.cos(ang) * rad, py = -r * 0.15 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  void item;
  ctx.restore();
}

export function render(ctx, race, time) {
  const track = race.track;
  const p = race.player;
  const baseSegment = findSegment(track, race.position);
  const basePct = (race.position % SEG_LEN) / SEG_LEN;
  const playerSegment = findSegment(track, race.position + PLAYER_Z);
  const playerPct = ((race.position + PLAYER_Z) % SEG_LEN) / SEG_LEN;
  const playerY = playerSegment.p1.world.y
    + (playerSegment.p2.world.y - playerSegment.p1.world.y) * playerPct;
  const skyShift = -playerSegment.curve * (race.position / SEG_LEN) * 2.2;

  const palette = CIRCUITS[race.circuit] || CIRCUITS[0];
  drawSky(ctx, time, skyShift % W, palette);
  const horizonY = H * 0.50;
  drawMountains(ctx, horizonY, skyShift, palette);

  let maxY = H;
  let x = 0;
  let dx = -(baseSegment.curve * basePct);
  const drawn = [];
  for (let n = 0; n < DRAW_DIST; n++) {
    const seg = track.segments[(baseSegment.index + n) % track.segments.length];
    seg.looped = seg.index < baseSegment.index;
    seg.fog = Math.pow(n / DRAW_DIST, 2) * 0.55;
    seg.clip = maxY;
    seg.drawn = false;
    project(seg.p1, p.x * ROAD_W - x, playerY + CAM_H, race.position - (seg.looped ? track.trackLength : 0));
    project(seg.p2, p.x * ROAD_W - x - dx, playerY + CAM_H, race.position - (seg.looped ? track.trackLength : 0));
    x += dx;
    dx += seg.curve;
    if (seg.p1.camera.z <= CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxY) continue;
    renderSegment(ctx, seg.p1.screen.x, seg.p1.screen.y, seg.p1.screen.w,
      seg.p2.screen.x, seg.p2.screen.y, seg.p2.screen.w, seg.color === 2 ? CHECKER : palette.road[seg.color]);
    // The comet-tail ribbon: a glowing gold strip wandering lane to lane.
    if (seg.tail !== null) {
      const tw1 = seg.p1.screen.w * 0.44, tw2 = seg.p2.screen.w * 0.44;
      const tx1 = seg.p1.screen.x + seg.tail * seg.p1.screen.w;
      const tx2 = seg.p2.screen.x + seg.tail * seg.p2.screen.w;
      polygon(ctx, tx1 - tw1, seg.p1.screen.y, tx1 + tw1, seg.p1.screen.y,
        tx2 + tw2, seg.p2.screen.y, tx2 - tw2, seg.p2.screen.y,
        seg.index % 6 < 3 ? 'rgba(255,170,20,0.92)' : 'rgba(255,205,60,0.80)');
      polygon(ctx, tx1 - tw1 * 0.28, seg.p1.screen.y, tx1 + tw1 * 0.28, seg.p1.screen.y,
        tx2 + tw2 * 0.28, seg.p2.screen.y, tx2 - tw2 * 0.28, seg.p2.screen.y,
        'rgba(255,248,220,0.85)');
    }
    if (seg.fog > 0.02) {
      ctx.fillStyle = `rgba(150,180,235,${seg.fog.toFixed(3)})`;
      ctx.fillRect(0, seg.p2.screen.y, W, seg.p1.screen.y - seg.p2.screen.y);
    }
    seg.drawn = true;
    drawn.push(seg);
    maxY = seg.p1.screen.y;
  }

  // Entities back-to-front: arch, sprites, orbs, rival karts.
  const rivalBySegment = new Map();
  for (const r of race.rivals) {
    const seg = findSegment(track, wrapZ(track, r.progress));
    if (!rivalBySegment.has(seg.index)) rivalBySegment.set(seg.index, []);
    rivalBySegment.get(seg.index).push(r);
  }
  for (let n = drawn.length - 1; n >= 0; n--) {
    const seg = drawn[n];
    const sx = seg.p1.screen.x, sy = seg.p1.screen.y, sw = seg.p1.screen.w;
    if (seg.index === 0) drawArch(ctx, sx - sw, sx + sw, sy, sw * 1.02);
    for (const sprite of seg.sprites) {
      const destW = sw * 0.50 * sprite.scale;
      const destX = sx + sprite.offset * sw;
      if (destX < -destW || destX > W + destW) continue;
      if (sy > seg.clip + sw * 0.12 && n > 4) continue;
      drawSprite(ctx, sprite.kind, destX, sy, destW, time);
    }
    if (seg.orb !== null) {
      const taken = race.clock - seg.orbTakenAt <= 9;
      const r = Math.max(3, sw * 0.11);
      drawOrb(ctx, sx + seg.orb * sw, sy - sw * 0.30, r, time, taken);
    }
    for (const mine of race.mines) {
      if (findSegment(track, wrapZ(track, mine.progress)).index !== seg.index) continue;
      const mr = Math.max(4, sw * 0.13);
      const mx = sx + mine.lane * sw, my = sy - mr * 0.4;
      ctx.fillStyle = 'rgba(179,229,252,0.95)';
      ctx.strokeStyle = '#4fc3f7';
      ctx.lineWidth = Math.max(2, mr * 0.16);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + Math.cos(a) * mr, my + Math.sin(a) * mr * 0.72);
      }
      ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, mr * 0.34, 0, Math.PI * 2); ctx.fill();
    }
    const rivalsHere = rivalBySegment.get(seg.index);
    if (rivalsHere) {
      for (const r of rivalsHere) {
        const kw = Math.max(8, sw * 0.41);
        drawKart(ctx, sx + r.lane * sw, sy, kw, RACERS[r.racer], {
          lean: 0, boost: r.speed > MAX_SPEED * 0.92, spin: r.spin > 0,
          scarfPhase: time + r.racer, time,
        });
      }
    }
  }

  // Boost speed lines.
  if (p.boost > 0 && race.phase === 'racing') {
    ctx.strokeStyle = 'rgba(255,240,190,0.32)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const ang = (i / 16) * Math.PI * 2 + time * 2;
      const r1 = 300 + (i * 67 % 110), r2 = r1 + 64;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(ang) * r1, H * 0.52 + Math.sin(ang) * r1 * 0.62);
      ctx.lineTo(W / 2 + Math.cos(ang) * r2, H * 0.52 + Math.sin(ang) * r2 * 0.62);
      ctx.stroke();
    }
  }

  // Drift sparks at the rear tires.
  if (p.drift !== 0) {
    ctx.fillStyle = p.driftCharge > 0.45 ? '#ffd23f' : '#7ee7ff';
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const px = W / 2 + side * 178 + ((i * 41 + Math.floor(time * 60)) % 60 - 30);
      const py = H - 26 - ((i * 29 + Math.floor(time * 90)) % 44);
      ctx.beginPath();
      ctx.arc(px, py, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The hero kart: one dominant subject, sized so the road, the tail
  // ribbon and the rivals ahead all stay in frame around it.
  const heroW = 318;
  const heroX = W / 2 + p.x * 150 + p.steerVis * 26;
  drawKart(ctx, heroX, H - 14, heroW, RACERS[0], {
    hero: true, lean: p.steerVis, boost: p.boost > 0, shield: p.shield > 0,
    spin: p.spin > 0, scarfPhase: time, time,
  });

  renderHud(ctx, race, time);
  if (race.phase === 'title') renderTitle(ctx, race, time);
  if (race.phase === 'countdown') {
    const n = Math.ceil(race.countdown);
    if (n >= 1 && n <= 3) text(ctx, String(n), W / 2, H * 0.27, 150, '#ffd23f');
    text(ctx, 'ON THE GRID — LAP 1 / ' + TOTAL_LAPS, W / 2, H * 0.27 + 104, 34, '#ffffff');
  }
  if (race.banner && race.clock < race.bannerUntil && race.phase !== 'title') {
    text(ctx, race.banner, W / 2, H * 0.30, 72, '#ffd23f');
  }
  if (race.phase === 'finished') renderFinish(ctx, race, time);
}

function renderHud(ctx, race, time) {
  const p = race.player;
  // Lap counter, top-left.
  panel(ctx, 26, 24, 218, 92);
  text(ctx, 'LAP', 52, 52, 26, '#8fe3ff', 'left');
  text(ctx, Math.min(p.lap, TOTAL_LAPS) + ' / ' + TOTAL_LAPS, 52, 88, 48, '#ffffff', 'left');
  text(ctx, (CIRCUITS[race.circuit] || CIRCUITS[0]).name, 112, 52, 16, '#ffd23f', 'left', 800);
  // Position, top-right.
  panel(ctx, W - 244, 24, 218, 92);
  text(ctx, 'POSITION', W - 52, 52, 26, '#8fe3ff', 'right');
  text(ctx, PLACE_LABEL[race.place - 1] + ' / 8', W - 52, 92, 52,
    race.place === 1 ? '#ffd23f' : '#ffffff', 'right');
  // Race clock, top-centre, small.
  if (race.phase === 'racing' || race.phase === 'finished') {
    panel(ctx, W / 2 - 92, 24, 184, 54, 14);
    text(ctx, formatTime(race.clock), W / 2, 52, 34, '#ffffff');
  }
  // Item slot, bottom-left.
  panel(ctx, 26, H - 148, 272, 122);
  if (p.item) {
    drawItemIcon(ctx, p.item, 92, H - 96, 38, time);
    text(ctx, ITEMS[p.item].label, 146, H - 108, 23, ITEMS[p.item].color, 'left');
    text(ctx, 'SPACE / CLICK', 146, H - 74, 21, '#cfe6ff', 'left', 700);
  } else {
    ctx.strokeStyle = 'rgba(160,210,255,0.5)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(92, H - 96, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, 'NO ITEM', 146, H - 108, 27, '#9fb8d8', 'left');
    text(ctx, 'GRAB AN ORB', 146, H - 74, 21, '#cfe6ff', 'left', 700);
  }
  // Speed, bottom-right.
  panel(ctx, W - 252, H - 148, 226, 122);
  const kmh = Math.round((p.speed / MAX_SPEED) * 168);
  text(ctx, String(kmh), W - 92, H - 100, 64, p.boost > 0 ? '#ffd23f' : '#ffffff', 'right');
  text(ctx, 'km/h', W - 52, H - 62, 24, '#8fe3ff', 'right', 700);
  // Progress rail: one dot per kart across the whole race.
  const railX = W / 2 - 210, railW = 420, railY = 96;
  ctx.fillStyle = 'rgba(10,16,48,0.65)';
  ctx.beginPath();
  ctx.roundRect(railX - 14, railY - 13, railW + 28, 26, 13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,220,255,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(railX, railY);
  ctx.lineTo(railX + railW, railY);
  ctx.stroke();
  const total = race.track.trackLength * TOTAL_LAPS;
  for (const r of race.rivals) {
    const fx = railX + Math.min(1, r.progress / total) * railW;
    ctx.fillStyle = RACERS[r.racer].body;
    ctx.beginPath();
    ctx.arc(fx, railY, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  const myX = railX + Math.min(1, p.progress / total) * railW;
  ctx.fillStyle = '#ff2e88';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(myX, railY, 10, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Slingshot meter: ride the gold comet-tail ribbon to charge it.
  if (race.phase === 'racing') {
    const mx = W / 2 - 280, my = 118, mw = 560;
    panel(ctx, mx, my, mw, 48, 14);
    text(ctx, p.inTail ? 'TAIL CAUGHT!' : 'RIDE THE COMET TAIL', mx + 18, my + 24, 19,
      p.inTail ? '#ffd23f' : '#cfe6ff', 'left');
    const bx = mx + 252, bw = mw - 272;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(bx, my + 13, bw, 22, 11); ctx.fill();
    if (p.sling > 0.01 || p.slingTime > 0) {
      const fill = p.slingTime > 0 ? 1 : p.sling;
      const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      grad.addColorStop(0, '#ff7a1f'); grad.addColorStop(1, '#ffd23f');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(bx, my + 13, Math.max(22, bw * fill), 22, 11); ctx.fill();
    }
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('SLINGSHOT' + (p.slingChain > 0 ? ' x' + p.slingChain : ''), bx + bw / 2, my + 25);
  }
  // Message line.
  if (race.message && race.clock < race.messageUntil && race.phase === 'racing') {
    panel(ctx, W / 2 - 300, 176, 600, 52, 14);
    text(ctx, race.message, W / 2, 203, 28, '#ffffff');
  }
}

function renderTitle(ctx, race, time) {
  const circuit = CIRCUITS[race.circuit] || CIRCUITS[0];
  panel(ctx, W / 2 - 430, 108, 860, 300, 26);
  text(ctx, 'COMETFALL', W / 2, 176, 84, '#ffffff');
  text(ctx, 'SLINGSHOT GP', W / 2, 256, 84, '#ffd23f');
  text(ctx, "ride the comet's tail · slingshot past 7 rivals · 3 laps", W / 2, 316, 30, '#cfe6ff', 'center', 700);
  text(ctx, 'CIRCUIT ' + (race.circuit + 1) + '/3 — ' + circuit.name + ' · ' + circuit.tag + ' · press 1/2/3', W / 2, 350, 24, '#ffd23f', 'center', 800);
  const pulse = 0.72 + Math.sin(time * 4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS ENTER OR CLICK TO RACE', W / 2, 384, 32, '#69f0ae');
  ctx.globalAlpha = 1;
  panel(ctx, W / 2 - 430, H - 196, 860, 62, 16);
  text(ctx, '←→ / A D steer · ↑ accelerate · SHIFT drift · SPACE item · P pause · M mute',
    W / 2, H - 164, 25, '#ffffff', 'center', 700);
}

function renderFinish(ctx, race, time) {
  const p = race.player;
  // Confetti over the arch.
  for (let i = 0; i < 130; i++) {
    const seed = i * 137.5;
    const fx = (seed * 7.3) % W;
    const fy = ((seed + time * (90 + (i % 5) * 26)) % (H * 0.75));
    ctx.fillStyle = ['#ff2e88', '#ffd23f', '#22c3ee', '#69f0ae', '#ffffff'][i % 5];
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(seed + time * 3);
    ctx.fillRect(-6, -3.5, 12, 7);
    ctx.restore();
  }
  panel(ctx, W / 2 - 330, 92, 660, 318, 26);
  text(ctx, race.place === 1 ? 'YOU WIN!' : 'FINISHED ' + PLACE_LABEL[race.place - 1].toUpperCase(),
    W / 2, 158, 72, race.place === 1 ? '#ffd23f' : '#ffffff');
  text(ctx, PLACE_LABEL[race.place - 1] + ' of 8 · ' + TOTAL_LAPS + ' laps', W / 2, 216, 34, '#cfe6ff', 'center', 700);
  text(ctx, 'TIME  ' + formatTime(p.finishedAt), W / 2, 266, 40, '#ffffff');
  text(ctx, 'BEST LAP  ' + formatTime(p.bestLap), W / 2, 312, 32, '#8fe3ff', 'center', 700);
  text(ctx, 'GRADE  ' + gradeFor(race.place, p.finishedAt), W / 2, 360, 44, '#69f0ae');
  const pulse = 0.72 + Math.sin(time * 4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R TO RACE AGAIN', W / 2, 398, 26, '#ffffff', 'center', 700);
  ctx.globalAlpha = 1;
}
