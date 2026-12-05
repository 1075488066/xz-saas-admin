(() => {
  "use strict";

  class GameAudio {
    constructor(enabled) {
      this.enabled = Boolean(enabled);
      this.context = null;
      this.master = null;
      this.engineGain = null;
      this.engineFilter = null;
      this.engineOscillators = [];
      this.racing = false;
      this.paused = false;
    }

    unlock() {
      if (!this.context) this.createContext();
      if (this.context && this.context.state === "suspended") {
        this.context.resume().catch(() => {});
      }
    }

    createContext() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      try {
        this.context = new AudioContextClass();
        this.master = this.context.createGain();
        this.master.gain.value = this.enabled ? 0.55 : 0;
        this.master.connect(this.context.destination);

        this.engineFilter = this.context.createBiquadFilter();
        this.engineFilter.type = "lowpass";
        this.engineFilter.frequency.value = 420;
        this.engineFilter.Q.value = 1.8;

        this.engineGain = this.context.createGain();
        this.engineGain.gain.value = this.racing && !this.paused ? 0.055 : 0;
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.master);

        [52, 78].forEach((frequency, index) => {
          const oscillator = this.context.createOscillator();
          oscillator.type = index === 0 ? "sawtooth" : "square";
          oscillator.frequency.value = frequency;
          const gain = this.context.createGain();
          gain.gain.value = index === 0 ? 0.5 : 0.16;
          oscillator.connect(gain);
          gain.connect(this.engineFilter);
          oscillator.start();
          this.engineOscillators.push(oscillator);
        });
      } catch (error) {
        this.context = null;
      }
    }

    setEnabled(enabled) {
      this.enabled = enabled;
      if (this.master && this.context) {
        this.master.gain.setTargetAtTime(enabled ? 0.55 : 0, this.context.currentTime, 0.03);
      }
    }

    setRacing(racing) {
      this.racing = racing;
      if (!this.context || !this.engineGain) return;
      this.engineGain.gain.setTargetAtTime(racing && !this.paused ? 0.055 : 0, this.context.currentTime, 0.12);
    }

    setPaused(paused) {
      this.paused = paused;
      if (!this.context || !this.engineGain) return;
      this.engineGain.gain.setTargetAtTime(paused ? 0 : (this.racing ? 0.055 : 0), this.context.currentTime, 0.08);
    }

    updateEngine(speedRatio, boosting) {
      if (!this.context || !this.engineOscillators.length || !this.racing) return;
      const now = this.context.currentTime;
      const base = 48 + speedRatio * 116 + (boosting ? 18 : 0);
      this.engineOscillators[0].frequency.setTargetAtTime(base, now, 0.07);
      this.engineOscillators[1].frequency.setTargetAtTime(base * 1.51, now, 0.07);
      this.engineFilter.frequency.setTargetAtTime(340 + speedRatio * 1150 + (boosting ? 420 : 0), now, 0.09);
    }

    tone(frequency, duration, type = "sine", volume = 0.12, slideTo = null, delay = 0) {
      if (!this.enabled || !this.context || !this.master) return;
      const start = this.context.currentTime + delay;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.03);
    }

    noise(duration = 0.28, volume = 0.2) {
      if (!this.enabled || !this.context || !this.master) return;
      const sampleCount = Math.floor(this.context.sampleRate * duration);
      const buffer = this.context.createBuffer(1, sampleCount, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const source = this.context.createBufferSource();
      const filter = this.context.createBiquadFilter();
      const gain = this.context.createGain();
      filter.type = "lowpass";
      filter.frequency.value = 900;
      gain.gain.value = volume;
      source.buffer = buffer;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      source.start();
    }

    play(name) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.context) return;

      switch (name) {
        case "click":
          this.tone(520, 0.06, "square", 0.045, 660);
          break;
        case "countdown":
          this.tone(440, 0.13, "square", 0.09);
          break;
        case "go":
          this.tone(660, 0.3, "square", 0.1, 990);
          break;
        case "overtake":
          this.tone(620, 0.09, "sine", 0.08, 880);
          this.tone(930, 0.12, "sine", 0.06, 1180, 0.06);
          break;
        case "near":
          this.tone(740, 0.12, "sawtooth", 0.055, 1180);
          this.tone(1110, 0.18, "sine", 0.07, 1480, 0.08);
          break;
        case "pickup":
          this.tone(520, 0.1, "sine", 0.09, 780);
          this.tone(780, 0.16, "sine", 0.08, 1170, 0.08);
          break;
        case "collision":
          this.noise(0.34, 0.26);
          this.tone(110, 0.32, "sawtooth", 0.12, 48);
          break;
        case "gameover":
          this.tone(220, 0.35, "triangle", 0.09, 165);
          this.tone(165, 0.55, "triangle", 0.08, 82, 0.22);
          break;
        default:
          break;
      }
    }
  }

  window.GameAudio = GameAudio;
})();
