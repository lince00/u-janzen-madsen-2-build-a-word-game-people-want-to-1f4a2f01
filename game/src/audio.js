// Ladderlight — sound. One job: short synthesized WebAudio blips for
// every feedback moment. No audio files, no network; the first user gesture
// unlocks the audio context.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctx();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, when, dur, type = 'sine', gain = 0.08) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  key() {
    this.tone(660, 0, 0.06, 'triangle', 0.04);
  }

  accept() {
    this.tone(523, 0, 0.09, 'sine', 0.09);
    this.tone(784, 0.07, 0.12, 'sine', 0.09);
  }

  spark() {
    this.tone(523, 0, 0.09, 'sine', 0.09);
    this.tone(659, 0.06, 0.09, 'sine', 0.09);
    this.tone(1047, 0.12, 0.16, 'sine', 0.1);
  }

  reject() {
    this.tone(160, 0, 0.16, 'square', 0.05);
    this.tone(120, 0.05, 0.18, 'square', 0.05);
  }

  win() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.09, 0.18, 'sine', 0.09));
  }

  timeout() {
    [392, 311, 233].forEach((f, i) => this.tone(f, i * 0.12, 0.2, 'triangle', 0.08));
  }
}
