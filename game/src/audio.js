// Synthesised sound: no audio files, just WebAudio oscillators shaped
// into card snaps, hits, tide swells and a low sea drone. M mutes.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.05, freq = 800, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  card: () => { noise(0.08, 0.06, 2400); tone(520, 0.07, 'triangle', 0.04, 760); },
  hit: () => { noise(0.12, 0.1, 300); tone(120, 0.16, 'sawtooth', 0.06, 55); },
  blocked: () => { tone(880, 0.09, 'square', 0.03, 660); noise(0.05, 0.04, 3200); },
  heal: () => { tone(523, 0.18, 'sine', 0.05); tone(784, 0.24, 'sine', 0.05, null, 0.09); },
  coin: () => { tone(1320, 0.08, 'square', 0.025); tone(1760, 0.12, 'square', 0.025, null, 0.06); },
  tide: () => { noise(0.7, 0.05, 500); tone(98, 0.7, 'sine', 0.05, 147); },
  death: () => { tone(300, 0.5, 'sawtooth', 0.05, 40); noise(0.4, 0.05, 200); },
  turn: () => tone(392, 0.1, 'triangle', 0.04, 523),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.06, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.06, null, i * 0.18)),
  click: () => tone(660, 0.05, 'triangle', 0.03),
  error: () => tone(160, 0.14, 'square', 0.04, 120),
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
