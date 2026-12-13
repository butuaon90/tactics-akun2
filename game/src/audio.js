// audio.js — procedural WebAudio: whistle, rail clack, coupling iron, wind.
// No audio files; every sound is synthesized so the game stays self-contained.

let ctx = null;
let master = null;

export function unlockAudio() {
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  env.gain.setValueAtTime(gain, ctx.currentTime);
  env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(env).connect(master);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

function noise(dur, gain = 0.15, filterFreq = 1200) {
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const env = ctx.createGain();
  env.gain.value = gain;
  src.connect(filter).connect(env).connect(master);
  src.start();
}

export const sfx = {
  select() { tone(660, 0.07, 'triangle', 0.12); },
  move() { noise(0.12, 0.1, 700); tone(220, 0.1, 'triangle', 0.06); },
  strike() { noise(0.16, 0.22, 2400); tone(140, 0.16, 'square', 0.1, 70); },
  shot() { noise(0.22, 0.25, 3200); tone(900, 0.18, 'sawtooth', 0.05, 180); },
  ember() { noise(0.4, 0.14, 900); },
  coupling() { tone(1180, 0.25, 'square', 0.06); tone(790, 0.3, 'square', 0.05); noise(0.2, 0.1, 1800); },
  uncouple() { tone(520, 0.7, 'triangle', 0.16, 130); noise(0.6, 0.16, 500); },
  whistle() { tone(622, 0.55, 'sine', 0.14); tone(466, 0.55, 'sine', 0.12); },
  arrive() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.14), i * 140)); },
  junction() { tone(392, 0.2, 'triangle', 0.12); setTimeout(() => tone(587, 0.3, 'triangle', 0.12), 160); },
};
