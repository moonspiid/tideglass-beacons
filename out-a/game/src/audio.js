// Procedural WebAudio ambience and feedback tones; no audio files, no network requests.
export function createAudio() {
  let ctx = null;
  let wind = null;
  let engine = null;
  let muted = true;

  function start() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    wind = ctx.createGain();
    wind.gain.value = 0.05;
    noise.connect(filter).connect(wind).connect(ctx.destination);
    noise.start();
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 74;
    engine = ctx.createGain();
    engine.gain.value = 0;
    osc.connect(engine).connect(ctx.destination);
    osc.start();
    muted = false;
  }

  function tone(freq, duration = 0.45, gain = 0.12) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + duration);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    start,
    beaconChime() {
      tone(330, 0.35, 0.14);
      setTimeout(() => tone(495, 0.5, 0.12), 140);
      setTimeout(() => tone(660, 0.7, 0.10), 300);
    },
    shardChime() { tone(880, 0.25, 0.09); },
    update(speed, mounted) {
      if (!ctx || muted) return;
      engine.gain.value = mounted ? Math.min(0.08, Math.abs(speed) * 0.002) : 0;
      wind.gain.value = 0.045 + Math.min(0.05, Math.abs(speed) * 0.001);
    },
  };
}
