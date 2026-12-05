export class RaceAudio {
  constructor(enabled) {
    this.enabled = enabled;
    this.ctx = null;
    this.master = null;
    this.engine = null;
    this.engineGain = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.32 : 0;
      this.master.connect(this.ctx.destination);
      this.engine = this.ctx.createOscillator();
      this.engine.type = "sawtooth";
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;
      this.engine.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.master);
      this.engine.start();
      this.filter = filter;
    }
    this.ctx.resume?.().catch(() => {});
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(enabled ? 0.32 : 0, this.ctx.currentTime, 0.03);
    }
  }

  setRunning(running) {
    if (!this.ctx || !this.engineGain) return;
    this.engineGain.gain.setTargetAtTime(running ? 0.035 : 0, this.ctx.currentTime, 0.1);
  }

  update(speed, boosting) {
    if (!this.ctx || !this.engine || !this.enabled) return;
    const now = this.ctx.currentTime;
    this.engine.frequency.setTargetAtTime(48 + speed * 0.48 + (boosting ? 18 : 0), now, 0.08);
    this.filter.frequency.setTargetAtTime(300 + speed * 4, now, 0.1);
  }

  tone(frequency, duration, endFrequency = frequency, volume = 0.08, type = "sine") {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start();
    oscillator.stop(now + duration + 0.02);
  }

  play(name) {
    if (!this.enabled) return;
    this.unlock();
    if (name === "overtake") this.tone(540, 0.13, 840, 0.055, "triangle");
    if (name === "near") {
      this.tone(720, 0.18, 1280, 0.07, "triangle");
      this.tone(1080, 0.2, 1560, 0.045, "sine");
    }
    if (name === "pickup") this.tone(440, 0.3, 1100, 0.08, "sine");
    if (name === "crash") {
      this.tone(130, 0.35, 42, 0.15, "sawtooth");
      this.tone(90, 0.25, 35, 0.1, "square");
    }
    if (name === "go") this.tone(440, 0.3, 880, 0.08, "square");
    if (name === "count") this.tone(330, 0.12, 330, 0.06, "square");
    if (name === "finish") this.tone(330, 0.6, 110, 0.08, "triangle");
    if (name === "click") this.tone(520, 0.06, 650, 0.035, "square");
  }
}
