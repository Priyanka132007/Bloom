/**
 * Procedural Web Audio API ambient botanical soundscape (zero external .mp3 404s).
 * Produces gentle filtered pink-noise breeze and occasional soft glass harmonics.
 */
class AmbientBotanicalAudio {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private chimeTimer: number | null = null;
  private active = false;

  public start() {
    if (this.active) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.gainNode.gain.exponentialRampToValueAtTime(0.14, this.ctx.currentTime + 1.4);
    this.gainNode.connect(this.ctx.destination);

    // Soft filtered garden breeze noise buffer
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.16;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 540;

    noise.connect(filter);
    filter.connect(this.gainNode);
    noise.start();

    // Gentle pentatonic botanical chime notes
    const notes = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
    const playChime = () => {
      if (!this.ctx || !this.gainNode || !this.active) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.11, now + 0.12);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
      osc.connect(env);
      env.connect(this.gainNode);
      osc.start(now);
      osc.stop(now + 3.5);
    };

    playChime();
    this.chimeTimer = window.setInterval(playChime, 4200);
    this.active = true;
  }

  public stop() {
    if (!this.active) return;
    this.active = false;
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.ctx && this.gainNode) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(Math.max(0.0001, this.gainNode.gain.value), now);
      this.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 600);
    }
    this.ctx = null;
    this.gainNode = null;
  }

  public isPlaying() {
    return this.active;
  }
}

export const ambientSound = new AmbientBotanicalAudio();
