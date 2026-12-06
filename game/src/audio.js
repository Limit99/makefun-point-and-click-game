// The Lantern Keeper's Door — every sound is synthesized with WebAudio.
// No audio files, no network: a tone is an oscillator, a creak is filtered
// noise, the wind is a looped noise buffer. Created on the first click, so
// the browser's autoplay rules are never fought.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.noiseBuf = null;
    this.windGain = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        // resume() rejects when the page navigates away mid-call; swallow
        // it, or the rejection surfaces as a console error.
        const p = this.ctx.resume();
        if (p && p.catch) p.catch(() => {});
      }
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.startWind();
    } catch {
      this.ctx = null;
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.9;
  }

  tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, filterFreq, gain = 0.1, delay = 0, slideTo = null) {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(filterFreq, t0);
    if (slideTo) filt.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  // A quiet wind bed under everything, so the rooms feel alive.
  startWind() {
    if (!this.ctx) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 320;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.022;
    src.connect(filt);
    filt.connect(this.windGain);
    this.windGain.connect(this.master);
    src.start();
  }

  click() { this.tone(660, 0.06, 'triangle', 0.07); }
  pickup() {
    this.tone(523, 0.09, 'sine', 0.11);
    this.tone(784, 0.13, 'sine', 0.11, 0.08);
  }
  door() {
    this.noise(0.45, 500, 0.09, 0, 180);
    this.tone(140, 0.3, 'triangle', 0.05, 0.05, 90);
  }
  chime() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.1, i * 0.09));
  }
  error() { this.tone(185, 0.16, 'sawtooth', 0.05); }
  strike() {
    this.noise(0.12, 3000, 0.12);
    this.tone(1200, 0.08, 'sine', 0.06, 0.02, 300);
  }
  fanfare() {
    [392, 523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.09, i * 0.11));
    this.noise(0.8, 600, 0.04, 0.1, 2400);
  }
  dusk() {
    [330, 262, 196].forEach((f, i) => this.tone(f, 0.7, 'sine', 0.07, i * 0.25));
  }
}
