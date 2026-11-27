// All sound is synthesized with WebAudio: no audio files, no network.
// The context is created lazily on the first user gesture, as browsers require.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
  // One oscillator note with a quick fade so nothing clicks.
  tone(freq, dur, type, vol, slideTo) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  // A burst of filtered noise: thuds, bumps and wing flaps.
  noise(dur, vol, cutoff) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff || 900;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  }
  // The turkey's own voice: three quick low gobbles.
  gobble() {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    [0, 0.09, 0.18].forEach((d, i) => {
      window.setTimeout(() => this.tone(320 - i * 40, 0.09, 'square', 0.07, 180), d * 1000);
    });
  }
  pickup() { this.tone(880, 0.12, 'sine', 0.12, 1320); }
  gold() {
    this.tone(660, 0.1, 'triangle', 0.12);
    window.setTimeout(() => this.tone(990, 0.16, 'triangle', 0.12), 90);
  }
  jump() { this.tone(280, 0.18, 'sine', 0.09, 620); }
  dash() { this.noise(0.22, 0.1, 2400); this.tone(500, 0.2, 'sawtooth', 0.05, 1100); }
  hit() { this.noise(0.25, 0.28, 500); this.tone(140, 0.25, 'square', 0.12, 70); }
  click() { this.tone(1200, 0.05, 'sine', 0.07); }
  heart() { this.tone(520, 0.12, 'sine', 0.11, 780); }
  // A short happy arpeggio for reaching the forest.
  win() {
    [523, 659, 784, 1047].forEach((f, i) => {
      window.setTimeout(() => this.tone(f, 0.22, 'triangle', 0.13), i * 130);
    });
  }
  // A low descending line for getting caught.
  lose() {
    [392, 330, 262, 196].forEach((f, i) => {
      window.setTimeout(() => this.tone(f, 0.26, 'sawtooth', 0.08), i * 170);
    });
  }
}

