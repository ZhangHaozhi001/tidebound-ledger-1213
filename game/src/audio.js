// Synthesised sound: waves, a low bell, card snaps and hit thuds, all
// from WebAudio oscillators and filtered noise. No audio files.

let ctx = null;
let master = null;
let muted = false;
let ambienceStarted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function startAmbience() {
  if (!ensureContext() || ambienceStarted) return;
  ambienceStarted = true;
  const seconds = 4;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03;
    data[i] = last * 3.2;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain).connect(gain.gain);
  source.connect(filter).connect(gain).connect(master);
  source.start();
  lfo.start();
}

function tone(freq, dur, type = 'sine', gainValue = 0.18, slideTo = null, delay = 0) {
  if (!ensureContext()) return;
  const at = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  gain.gain.setValueAtTime(gainValue, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function noiseBurst(dur, freq, gainValue = 0.2, delay = 0) {
  if (!ensureContext()) return;
  const at = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = gainValue;
  source.connect(filter).connect(gain).connect(master);
  source.start(at);
}

export const sfx = {
  card() { noiseBurst(0.09, 2400, 0.16); tone(520, 0.08, 'triangle', 0.06, 760); },
  hit() { noiseBurst(0.14, 300, 0.3); tone(120, 0.16, 'sine', 0.28, 55); },
  blocked() { tone(340, 0.1, 'square', 0.07, 240); noiseBurst(0.06, 1600, 0.1); },
  hurt() { tone(180, 0.22, 'sawtooth', 0.14, 90); noiseBurst(0.12, 500, 0.16); },
  heal() { tone(523, 0.25, 'sine', 0.12); tone(784, 0.35, 'sine', 0.12, null, 0.12); },
  coin() { tone(1320, 0.09, 'square', 0.06); tone(1760, 0.14, 'square', 0.06, null, 0.07); },
  bell() { tone(196, 1.6, 'sine', 0.3); tone(294, 1.1, 'sine', 0.14); tone(392, 0.7, 'sine', 0.08); },
  victory() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.4, 'triangle', 0.16, null, i * 0.13)); },
  defeat() { [330, 262, 196, 147].forEach((f, i) => tone(f, 0.55, 'sine', 0.18, null, i * 0.2)); },
  turn() { noiseBurst(0.08, 900, 0.1); },
  select() { tone(660, 0.06, 'triangle', 0.08); },
  refuse() { tone(160, 0.14, 'square', 0.08, 120); },
};
