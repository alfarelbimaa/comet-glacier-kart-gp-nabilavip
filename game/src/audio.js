// Synthesized sound: an engine hum that follows speed, countdown beeps,
// pickup chimes, boost whooshes and a finish fanfare. No audio files.

export function createAudio() {
  let ctx = null;
  let engine = null;
  let engineGain = null;
  let muted = false;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    engine = ctx.createOscillator();
    engine.type = 'sawtooth';
    engine.frequency.value = 55;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 640;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engine.connect(filter).connect(engineGain).connect(ctx.destination);
    engine.start();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
    if (!ensure() || muted) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    engine(speedPct, racing) {
      if (!ctx || !engine) return;
      const target = muted || !racing ? 0 : 0.028 + speedPct * 0.05;
      engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
      engine.frequency.setTargetAtTime(55 + speedPct * 165, ctx.currentTime, 0.06);
    },
    play(event) {
      if (muted) return;
      switch (event) {
        case 'count': tone(440, 0.16, 'square', 0.12); break;
        case 'go': tone(880, 0.42, 'square', 0.16); tone(1320, 0.42, 'sine', 0.10, 0.02); break;
        case 'pickup': tone(1046, 0.12, 'sine', 0.16); tone(1568, 0.18, 'sine', 0.16, 0.08); break;
        case 'boost': tone(320, 0.55, 'sawtooth', 0.13, 0, 1180); break;
        case 'shield': tone(660, 0.4, 'sine', 0.14, 0, 990); break;
        case 'comet': tone(1500, 0.5, 'sine', 0.15, 0, 380); tone(190, 0.3, 'square', 0.12, 0.42); break;
        case 'bump': tone(120, 0.14, 'square', 0.14, 0, 70); break;
        case 'lap': tone(784, 0.14, 'square', 0.12); tone(1046, 0.22, 'square', 0.12, 0.12); break;
        case 'finish':
          [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.18, i * 0.15));
          break;
      }
    },
  };
}
