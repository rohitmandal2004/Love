/**
 * Pure Web Audio API romantic soundscape & tactile sound effects
 * with procedural warm room reverb, felt-piano harmonics, and harp chimes.
 */

class RomanticSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private isPlaying = false;
  private isMuted = false;
  private loopTimer: number | null = null;
  private phraseIndex = 0;

  private createReverbImpulse(ctx: AudioContext, seconds = 2.4, decay = 2.6): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.88;
      this.masterGain.connect(this.ctx.destination);

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createReverbImpulse(this.ctx, 2.5, 2.8);

      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.38;
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.reverbNode);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.88,
        this.ctx.currentTime,
        0.12
      );
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Gentle wax seal crack + warm crystalline chime
   */
  public playWaxBreak(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.022));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1250, now);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbNode) gain.connect(this.reverbNode);
    noise.start(now);

    // Delicate romantic bell shimmer
    this.playFeltNote(523.25, now + 0.05, 1.3, 0.07);
    this.playFeltNote(659.25, now + 0.14, 1.5, 0.05);
  }

  /**
   * Soft silk-like parchment sliding sound
   */
  public playPaperSlide(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    const duration = 0.72;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const progress = i / bufferSize;
      const env = Math.sin(progress * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.linearRampToValueAtTime(1180, now + duration);
    filter.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbNode) gain.connect(this.reverbNode);
    noise.start(now);
  }

  /**
   * Lush romantic harp & bell arpeggio for the final heart burst
   */
  public playHeartChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    const notes = [349.23, 440.0, 523.25, 659.25, 783.99, 880.0, 1046.5];
    notes.forEach((freq, idx) => {
      this.playFeltNote(freq, now + idx * 0.085, 2.4, 0.085);
    });
  }

  /**
   * Delicate two-note bell sparkle for letter reactions & seals
   */
  public playReactionChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    this.playFeltNote(587.33, now, 1.1, 0.065);
    this.playFeltNote(880.0, now + 0.09, 1.4, 0.055);
  }

  private playFeltNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    target?: AudioNode | null
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const dest = target ?? this.masterGain;

    const oscFundamental = this.ctx.createOscillator();
    const oscOctave = this.ctx.createOscillator();
    const oscWarmth = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    oscFundamental.type = 'sine';
    oscFundamental.frequency.setValueAtTime(freq, startTime);

    oscOctave.type = 'triangle';
    oscOctave.frequency.setValueAtTime(freq * 2, startTime);

    // Slight detuned sine for gentle chorus/felt-piano warmth
    oscWarmth.type = 'sine';
    oscWarmth.frequency.setValueAtTime(freq * 1.0025, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, startTime);
    filter.frequency.exponentialRampToValueAtTime(360, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const octaveGain = this.ctx.createGain();
    octaveGain.gain.value = 0.12;

    const warmthGain = this.ctx.createGain();
    warmthGain.gain.value = 0.28;

    oscFundamental.connect(filter);
    oscOctave.connect(octaveGain);
    octaveGain.connect(filter);
    oscWarmth.connect(warmthGain);
    warmthGain.connect(filter);

    filter.connect(gain);
    gain.connect(dest);
    if (!target && this.reverbNode) {
      gain.connect(this.reverbNode);
    }

    oscFundamental.start(startTime);
    oscOctave.start(startTime);
    oscWarmth.start(startTime);

    const stopAt = startTime + duration + 0.08;
    oscFundamental.stop(stopAt);
    oscOctave.stop(stopAt);
    oscWarmth.stop(stopAt);
  }

  /**
   * Starts a lush, slow romantic felt-piano progression with expressive melody.
   */
  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isPlaying) return;

    this.isPlaying = true;
    this.scheduleNextPhrase();
  }

  public stopMusic(): void {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public toggleMusic(): boolean {
    if (this.isPlaying) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isPlaying;
  }

  private scheduleNextPhrase(): void {
    if (!this.isPlaying || !this.ctx || !this.musicGain) return;

    // Romantic Fmaj9 -> Am7 -> Dm9 -> Bbmaj7 -> Gm7 -> C13sus4 progression
    const phrases: Array<{ chord: number[]; melody: Array<{ freq: number; offset: number }> }> = [
      {
        chord: [174.61, 261.63, 329.63, 392.0, 440.0], // Fmaj9
        melody: [
          { freq: 659.25, offset: 0.9 },
          { freq: 587.33, offset: 1.9 },
          { freq: 523.25, offset: 2.75 },
        ],
      },
      {
        chord: [110.0, 220.0, 261.63, 329.63, 392.0], // Am7
        melody: [
          { freq: 587.33, offset: 0.85 },
          { freq: 659.25, offset: 1.85 },
          { freq: 783.99, offset: 2.8 },
        ],
      },
      {
        chord: [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
        melody: [
          { freq: 698.46, offset: 0.9 },
          { freq: 659.25, offset: 1.95 },
          { freq: 587.33, offset: 2.85 },
        ],
      },
      {
        chord: [116.54, 233.08, 293.66, 349.23, 440.0], // Bbmaj7
        melody: [
          { freq: 523.25, offset: 0.95 },
          { freq: 587.33, offset: 1.95 },
          { freq: 440.0, offset: 2.85 },
        ],
      },
      {
        chord: [98.0, 196.0, 293.66, 349.23, 440.0], // Gm9
        melody: [
          { freq: 587.33, offset: 0.85 },
          { freq: 523.25, offset: 1.85 },
          { freq: 466.16, offset: 2.75 },
        ],
      },
      {
        chord: [130.81, 261.63, 293.66, 392.0, 440.0], // C13sus4 -> C6/9
        melody: [
          { freq: 440.0, offset: 0.9 },
          { freq: 523.25, offset: 1.85 },
          { freq: 587.33, offset: 2.75 },
        ],
      },
    ];

    const current = phrases[this.phraseIndex % phrases.length];
    const now = this.ctx.currentTime;

    // Gentle arpeggiated felt-piano chord
    current.chord.forEach((freq, i) => {
      const humanize = (i % 2 === 0 ? 0.015 : -0.01);
      this.playFeltNote(freq, now + i * 0.24 + humanize, 3.6, 0.125, this.musicGain);
    });

    // Expressive singing melody notes
    current.melody.forEach(({ freq, offset }) => {
      this.playFeltNote(freq, now + offset, 2.2, 0.075, this.musicGain);
    });

    this.phraseIndex += 1;
    this.loopTimer = window.setTimeout(() => {
      this.scheduleNextPhrase();
    }, 3650);
  }
}

export const soundEngine = new RomanticSoundEngine();
