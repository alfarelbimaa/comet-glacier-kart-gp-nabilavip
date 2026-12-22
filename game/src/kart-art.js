// Vector kart art, drawn from behind: wide rear tires, a glossy body, a
// tall spoiler, exhaust flames under boost and a helmeted driver whose
// scarf streams in the wind. The hero kart is drawn huge in the
// foreground; rivals use the same shapes at road scale.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Draw a kart centred at (x, y) = ground contact, width w. opts:
// { lean, boost, shield, spin, scarfPhase, hero }
export function drawKart(ctx, x, y, w, racer, opts = {}) {
  const u = w / 100;                       // one design unit
  const lean = opts.lean || 0;
  const bounce = opts.hero ? Math.sin((opts.time || 0) * 22) * u * 0.7 : 0;
  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.rotate(lean * 0.10 + (opts.spin ? Math.sin((opts.time || 0) * 14) * 0.35 : 0));

  // Ground shadow and spray of snow.
  ellipse(ctx, 0, u * 2, w * 0.52, u * 7, 'rgba(8,16,48,0.45)');
  if (opts.hero) {
    ctx.fillStyle = 'rgba(230,246,255,0.75)';
    for (let i = 0; i < 14; i++) {
      const px = (i % 2 === 0 ? -1 : 1) * (w * 0.42 + (i * 37 % 30) * u * 0.5);
      const py = -((i * 53) % 26) * u * 0.55;
      ctx.beginPath();
      ctx.arc(px, py, u * (1.6 + (i % 4)), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Exhaust flames first, behind everything.
  if (opts.boost) {
    for (const side of [-1, 1]) {
      const fx = side * w * 0.20, fy = -u * 10;
      const flick = 1 + Math.sin((opts.time || 0) * 40 + side) * 0.25;
      const grad = ctx.createLinearGradient(fx, fy, fx, fy + u * 34 * flick);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#ffd23f');
      grad.addColorStop(0.75, '#ff7a1f');
      grad.addColorStop(1, 'rgba(255,60,60,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(fx - u * 6, fy);
      ctx.lineTo(fx + u * 6, fy);
      ctx.lineTo(fx, fy + u * 24 * flick);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Rear tires: fat, dark, with bright hubs.
  for (const side of [-1, 1]) {
    const tx = side * w * 0.40;
    ctx.fillStyle = '#141824';
    rr(ctx, tx - u * 11, -u * 30, u * 22, u * 32, u * 9);
    ctx.fill();
    ctx.fillStyle = '#2b3350';
    rr(ctx, tx - u * 11, -u * 30, u * 7, u * 32, u * 4);
    ctx.fill();
    ellipse(ctx, tx, -u * 13, u * 6.5, u * 8, racer.trim);
    ellipse(ctx, tx, -u * 13, u * 3, u * 4, '#141824');
  }

  // Body: a glossy wedge with a darker under-tray.
  ctx.fillStyle = racer.dark;
  rr(ctx, -w * 0.38, -u * 30, w * 0.76, u * 24, u * 10);
  ctx.fill();
  const bodyGrad = ctx.createLinearGradient(0, -u * 52, 0, -u * 6);
  bodyGrad.addColorStop(0, racer.body);
  bodyGrad.addColorStop(1, racer.dark);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.40, -u * 14);
  ctx.quadraticCurveTo(-w * 0.42, -u * 40, -w * 0.24, -u * 46);
  ctx.lineTo(w * 0.24, -u * 46);
  ctx.quadraticCurveTo(w * 0.42, -u * 40, w * 0.40, -u * 14);
  ctx.quadraticCurveTo(0, -u * 4, -w * 0.40, -u * 14);
  ctx.closePath();
  ctx.fill();
  // Gloss stripe and racing stripe.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(-w * 0.16, -u * 38, w * 0.16, u * 5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = racer.trim;
  rr(ctx, -u * 5, -u * 46, u * 10, u * 30, u * 4);
  ctx.fill();
  // Number plate.
  ctx.fillStyle = '#ffffff';
  rr(ctx, -u * 11, -u * 34, u * 22, u * 20, u * 5);
  ctx.fill();
  ctx.fillStyle = '#141824';
  ctx.font = `900 ${u * 17}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(racer.number, 0, -u * 23.5);
  // Exhaust pipes.
  for (const side of [-1, 1]) {
    ellipse(ctx, side * w * 0.20, -u * 12, u * 6, u * 4.5, '#cfd8e3');
    ellipse(ctx, side * w * 0.20, -u * 12, u * 3.4, u * 2.6, '#141824');
  }

  // Spoiler on two struts, trim-edged.
  ctx.fillStyle = racer.dark;
  rr(ctx, -w * 0.30, -u * 62, u * 6, u * 20, u * 3);
  ctx.fill();
  rr(ctx, w * 0.30 - u * 6, -u * 62, u * 6, u * 20, u * 3);
  ctx.fill();
  const wingGrad = ctx.createLinearGradient(0, -u * 72, 0, -u * 56);
  wingGrad.addColorStop(0, racer.trim);
  wingGrad.addColorStop(1, racer.body);
  ctx.fillStyle = wingGrad;
  rr(ctx, -w * 0.41, -u * 68, w * 0.82, u * 13, u * 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,24,36,0.85)';
  ctx.font = `900 ${u * 9.5}px system-ui, sans-serif`;
  ctx.fillText(racer.name, 0, -u * 61);

  // Driver: suit shoulders, arms to the wheel, helmet, streaming scarf.
  ctx.fillStyle = racer.dark;
  ctx.beginPath();
  ctx.ellipse(0, -u * 52, w * 0.20, u * 15, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = racer.dark;
  ctx.lineWidth = u * 8;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * w * 0.15, -u * 56);
    ctx.quadraticCurveTo(side * w * 0.26, -u * 50, side * w * 0.24, -u * 42);
    ctx.stroke();
  }
  // Scarf: a ribbon waving behind the helmet.
  const wave = Math.sin((opts.scarfPhase || 0) * 9) * u * 4;
  ctx.fillStyle = racer.trim;
  ctx.beginPath();
  ctx.moveTo(u * 8, -u * 78);
  ctx.quadraticCurveTo(w * 0.28, -u * 82 + wave, w * 0.40, -u * 72 + wave * 1.6);
  ctx.quadraticCurveTo(w * 0.32, -u * 70 + wave, u * 9, -u * 68);
  ctx.closePath();
  ctx.fill();
  // Helmet with visor band and centre stripe.
  const helmGrad = ctx.createRadialGradient(-u * 7, -u * 88, u * 4, 0, -u * 80, u * 24);
  helmGrad.addColorStop(0, '#ffffff');
  helmGrad.addColorStop(0.35, racer.helmet);
  helmGrad.addColorStop(1, racer.dark);
  ctx.fillStyle = helmGrad;
  ctx.beginPath();
  ctx.arc(0, -u * 79, u * 17.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = racer.trim;
  rr(ctx, -u * 4, -u * 96.5, u * 8, u * 35, u * 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(10,18,38,0.88)';
  rr(ctx, -u * 16.5, -u * 85, u * 33, u * 8.5, u * 4.5);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,225,255,0.8)';
  rr(ctx, -u * 15, -u * 84.5, u * 13, u * 3.4, u * 1.7);
  ctx.fill();

  // Aurora shield bubble.
  if (opts.shield) {
    const pulse = 1 + Math.sin((opts.time || 0) * 6) * 0.03;
    const grad = ctx.createRadialGradient(0, -u * 48, u * 10, 0, -u * 48, w * 0.62 * pulse);
    grad.addColorStop(0, 'rgba(105,240,174,0.05)');
    grad.addColorStop(0.8, 'rgba(105,240,174,0.16)');
    grad.addColorStop(1, 'rgba(105,240,174,0.55)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, -u * 46, w * 0.60 * pulse, u * 62 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,255,220,0.85)';
    ctx.lineWidth = Math.max(1.5, u * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// A floating item orb: a glassy sphere with a star inside, bobbing.
export function drawOrb(ctx, x, y, r, time, taken) {
  const bob = Math.sin(time * 3.2 + x * 0.01) * r * 0.14;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.globalAlpha = taken ? 0.18 : 1;
  const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.45, 'rgba(120,220,255,0.55)');
  grad.addColorStop(1, 'rgba(124,77,255,0.55)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = Math.max(1, r * 0.07);
  ctx.stroke();
  // Star inside.
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5 + Math.sin(time * 2) * 0.15;
    const rad = i % 2 === 0 ? r * 0.58 : r * 0.26;
    const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
