// audio.js — procedural WebAudio sounds: no audio files, no network.
// One job: every blip, chime and swell the game makes, plus a mute toggle.

export function createAudio() {
  const audio = { ctx: null, muted: false, ambient: null };

  function context() {
    if (!audio.ctx) {
      try {
        audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        return null;
      }
    }
    if (audio.ctx && audio.ctx.state === 'suspended') void audio.ctx.resume();
    return audio.ctx;
  }

  // A short tone: frequency, start delay, length, volume, wave shape.
  function tone(freq, delay, length, volume, type = 'sine') {
    if (audio.muted) return;
    const ctx = context();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      const t = ctx.currentTime + delay;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + length + 0.05);
    } catch {
      // Sound is garnish; a browser without audio still plays.
    }
  }

  // Filtered noise burst (waves, a match strike, a door clunk).
  function noise(delay, length, volume, cutoff) {
    if (audio.muted) return;
    const ctx = context();
    if (!ctx) return;
    try {
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * length), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      const gain = ctx.createGain();
      const t = ctx.currentTime + delay;
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(t);
    } catch {
      // Sound is garnish.
    }
  }

  const sounds = {
    click() { tone(520, 0, 0.07, 0.05, 'triangle'); },
    hover() { tone(760, 0, 0.05, 0.025, 'sine'); },
    pickup() { tone(660, 0, 0.12, 0.07); tone(880, 0.08, 0.16, 0.07); tone(1320, 0.16, 0.2, 0.05); },
    unlock() { noise(0, 0.18, 0.12, 500); tone(220, 0.05, 0.2, 0.08, 'square'); tone(330, 0.16, 0.24, 0.07); },
    pour() { noise(0, 0.5, 0.06, 900); tone(392, 0.1, 0.3, 0.04); },
    ignite() {
      noise(0, 0.35, 0.14, 2400);
      tone(196, 0.1, 0.5, 0.08, 'sawtooth');
      tone(294, 0.22, 0.6, 0.07);
      tone(392, 0.34, 0.8, 0.07);
      tone(523, 0.5, 1.0, 0.08);
      tone(659, 0.66, 1.1, 0.08);
      tone(784, 0.82, 1.4, 0.09);
    },
    meow() { tone(620, 0, 0.14, 0.05, 'sine'); tone(880, 0.12, 0.2, 0.05, 'sine'); },
    wrong() { tone(180, 0, 0.18, 0.06, 'square'); tone(150, 0.12, 0.22, 0.05, 'square'); },
    win() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.14, 0.7, 0.08));
      noise(0.1, 1.2, 0.03, 1200);
    },
  };

  audio.play = (name) => { if (sounds[name]) sounds[name](); };
  audio.toggleMute = () => { audio.muted = !audio.muted; return audio.muted; };
  return audio;
}
