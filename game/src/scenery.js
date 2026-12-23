// The glacier night: aurora ribbons, a huge falling comet, snow peaks,
// ice crystals, dark pines, lanterns and the checkered finish arch.
// Everything is drawn with canvas shapes — no image files, no network.

import { VIEW_W, VIEW_H } from './config.js';

const STARS = Array.from({ length: 170 }, (_, i) => ({
  x: (i * 733) % VIEW_W,
  y: (i * 389) % 360,
  r: 0.8 + (i % 4) * 0.55,
  tw: i * 0.7,
}));

export function drawSky(ctx, time, skyShift, palette) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H * 0.62);
  grad.addColorStop(0, palette.sky[0]);
  grad.addColorStop(0.45, palette.sky[1]);
  grad.addColorStop(0.78, palette.sky[2]);
  grad.addColorStop(1, palette.sky[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  for (const s of STARS) {
    const a = 0.45 + 0.55 * Math.abs(Math.sin(time * 1.4 + s.tw));
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(((s.x + skyShift * 0.4) % VIEW_W + VIEW_W) % VIEW_W, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aurora ribbons: three translucent sine curtains, green into violet.
  const ribbons = [
    { y: 92, amp: 46, color: palette.aurora[0], width: 74, speed: 0.35 },
    { y: 140, amp: 58, color: palette.aurora[1], width: 96, speed: 0.24 },
    { y: 66, amp: 34, color: palette.aurora[2], width: 54, speed: 0.45 },
  ];
  for (const rb of ribbons) {
    ctx.beginPath();
    for (let x = -40; x <= VIEW_W + 40; x += 32) {
      const y = rb.y + Math.sin(x * 0.004 + time * rb.speed + skyShift * 0.002) * rb.amp
        + Math.sin(x * 0.011 - time * rb.speed * 1.7) * rb.amp * 0.35;
      if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let x = VIEW_W + 40; x >= -40; x -= 32) {
      const y = rb.y + rb.width + Math.sin(x * 0.004 + time * rb.speed + skyShift * 0.002) * rb.amp;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = rb.color;
    ctx.fill();
  }

  // The comet: one bright head, a long gold tail — the sky's hero.
  const cx = VIEW_W * 0.70 + skyShift * 0.15;
  const cy = 118 + Math.sin(time * 0.5) * 6;
  const tail = ctx.createLinearGradient(cx, cy, cx - 430, cy - 190);
  tail.addColorStop(0, 'rgba(255,240,190,0.95)');
  tail.addColorStop(0.4, 'rgba(255,190,80,0.45)');
  tail.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 17);
  ctx.lineTo(cx - 440, cy - 205);
  ctx.lineTo(cx - 380, cy - 150);
  ctx.lineTo(cx, cy + 17);
  ctx.closePath();
  ctx.fill();
  const head = ctx.createRadialGradient(cx, cy, 2, cx, cy, 46);
  head.addColorStop(0, '#ffffff');
  head.addColorStop(0.4, '#ffe9a8');
  head.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();

  // Moon, small and bright, opposite the comet.
  ctx.fillStyle = '#f4f8ff';
  ctx.beginPath();
  ctx.arc(VIEW_W * 0.235 + skyShift * 0.1, 80, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,200,235,0.7)';
  ctx.beginPath();
  ctx.arc(VIEW_W * 0.235 - 8 + skyShift * 0.1, 73, 5.5, 0, Math.PI * 2);
  ctx.arc(VIEW_W * 0.235 + 7 + skyShift * 0.1, 89, 4, 0, Math.PI * 2);
  ctx.fill();
}

// Layered snow peaks along the horizon, parallaxed by the road's curve.
export function drawMountains(ctx, horizonY, shift, palette) {
  const layers = [
    { base: horizonY + 6, h: 150, color: palette.peaks[0], snow: palette.caps[0], par: 0.25, seed: 3 },
    { base: horizonY + 14, h: 104, color: palette.peaks[1], snow: palette.caps[1], par: 0.5, seed: 11 },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(-60, layer.base);
    const peaks = [];
    for (let i = 0; i <= 10; i++) {
      const x = -60 + i * ((VIEW_W + 120) / 10) + ((shift * layer.par) % 140);
      const peakH = layer.h * (0.55 + ((i * layer.seed) % 5) * 0.14);
      peaks.push({ x, y: layer.base - peakH });
      ctx.lineTo(x - 70, layer.base);
      ctx.lineTo(x, layer.base - peakH);
      ctx.lineTo(x + 70, layer.base);
    }
    ctx.lineTo(VIEW_W + 60, layer.base);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = layer.snow;
    for (const p of peaks) {
      ctx.beginPath();
      ctx.moveTo(p.x - 21, p.y + 30);
      ctx.lineTo(p.x, p.y);
      ctx.lineTo(p.x + 21, p.y + 30);
      ctx.lineTo(p.x + 8, p.y + 22);
      ctx.lineTo(p.x, p.y + 30);
      ctx.lineTo(p.x - 9, p.y + 21);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Snowfield the road sits in.
  const snow = ctx.createLinearGradient(0, horizonY, 0, VIEW_H);
  snow.addColorStop(0, palette.ground[0]);
  snow.addColorStop(0.35, palette.ground[1]);
  snow.addColorStop(1, palette.ground[2]);
  ctx.fillStyle = snow;
  ctx.fillRect(0, horizonY + 8, VIEW_W, VIEW_H - horizonY);
}

// Roadside sprites, drawn at road scale (w = sprite width in px).
export function drawSprite(ctx, kind, x, y, w, time) {
  if (w < 4) return;
  if (kind === 'crystal') {
    const shards = [[0, 1, 0], [-0.34, 0.62, -0.2], [0.34, 0.74, 0.18]];
    for (const [dx, hs, tilt] of shards) {
      const h = w * 1.5 * hs, bw = w * 0.34;
      const grad = ctx.createLinearGradient(x + dx * w, y - h, x + dx * w, y);
      grad.addColorStop(0, 'rgba(210,250,255,0.95)');
      grad.addColorStop(0.55, 'rgba(90,200,240,0.85)');
      grad.addColorStop(1, 'rgba(50,110,220,0.9)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x + dx * w - bw / 2, y);
      ctx.lineTo(x + dx * w + tilt * w, y - h);
      ctx.lineTo(x + dx * w + bw / 2, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.moveTo(x + dx * w - bw * 0.12, y);
      ctx.lineTo(x + dx * w + tilt * w, y - h);
      ctx.lineTo(x + dx * w + bw * 0.2, y);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'pine') {
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(x - w * 0.045, y - w * 0.34, w * 0.09, w * 0.34);
    const tiers = [[1.0, 0.30], [0.78, 0.62], [0.52, 0.94]];
    for (const [tw, ty] of tiers) {
      ctx.fillStyle = '#0e3d33';
      ctx.beginPath();
      ctx.moveTo(x - (w * tw) / 2, y - w * ty);
      ctx.lineTo(x, y - w * (ty + 0.62));
      ctx.lineTo(x + (w * tw) / 2, y - w * ty);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(235,248,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(x - w * tw * 0.20, y - w * (ty + 0.38));
      ctx.lineTo(x, y - w * (ty + 0.62));
      ctx.lineTo(x + w * tw * 0.20, y - w * (ty + 0.38));
      ctx.lineTo(x, y - w * (ty + 0.30));
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'lantern') {
    ctx.fillStyle = '#26304d';
    ctx.fillRect(x - w * 0.03, y - w * 1.15, w * 0.06, w * 1.15);
    const glow = ctx.createRadialGradient(x, y - w * 1.28, 1, x, y - w * 1.28, w * 0.42);
    const flick = 0.85 + Math.sin(time * 7 + x) * 0.15;
    glow.addColorStop(0, `rgba(255,220,140,${0.95 * flick})`);
    glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - w * 1.28, w * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(x, y - w * 1.28, w * 0.13, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'snowman') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y - w * 0.30, w * 0.34, 0, Math.PI * 2);
    ctx.arc(x, y - w * 0.78, w * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff2e88';
    ctx.fillRect(x - w * 0.24, y - w * 0.62, w * 0.48, w * 0.11);
    ctx.fillStyle = '#ff8f1f';
    ctx.beginPath();
    ctx.moveTo(x, y - w * 0.80);
    ctx.lineTo(x + w * 0.30, y - w * 0.74);
    ctx.lineTo(x, y - w * 0.70);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#141824';
    ctx.beginPath();
    ctx.arc(x - w * 0.08, y - w * 0.86, w * 0.035, 0, Math.PI * 2);
    ctx.arc(x + w * 0.08, y - w * 0.86, w * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The checkered start/finish arch spanning the road at segment zero.
// x1/x2 = road edges in px at that segment, y = road surface, h = height.
export function drawArch(ctx, x1, x2, y, h) {
  if (h < 14) return;
  const postW = Math.max(3, h * 0.055);
  ctx.fillStyle = '#26304d';
  ctx.fillRect(x1 - postW, y - h, postW, h);
  ctx.fillRect(x2, y - h, postW, h);
  ctx.fillStyle = '#ff2e88';
  ctx.fillRect(x1 - postW, y - h, postW, h * 0.16);
  ctx.fillRect(x2, y - h, postW, h * 0.16);
  // Banner with a checkered top strip and the race name.
  const bw = x2 - x1 + postW * 2;
  const bh = h * 0.30;
  const bx = x1 - postW, by = y - h;
  ctx.fillStyle = '#101736';
  ctx.fillRect(bx, by, bw, bh);
  const sq = bh * 0.30;
  for (let i = 0; i * sq < bw; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#141824';
    ctx.fillRect(bx + i * sq, by, Math.min(sq, bw - i * sq), sq);
    ctx.fillStyle = i % 2 === 0 ? '#141824' : '#ffffff';
    ctx.fillRect(bx + i * sq, by + sq, Math.min(sq, bw - i * sq), sq);
  }
  if (bh > 26) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = `900 ${Math.min(bh * 0.34, bw / 13)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('COMETFALL GP', bx + bw / 2, by + bh * 0.78);
  }
  // Flags on the posts.
  for (const px of [x1 - postW / 2, x2 + postW / 2]) {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(px, by - h * 0.10);
    ctx.lineTo(px + h * 0.16, by - h * 0.045);
    ctx.lineTo(px, by + h * 0.01);
    ctx.closePath();
    ctx.fill();
  }
}
