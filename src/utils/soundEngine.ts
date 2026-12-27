/**
 * Pure Web Audio API romantic soundscape & tactile sound effects.
 * Zero external audio files required, starts only after user interaction.
 */

class RomanticSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private isPlaying = false;
  private isMuted = false;
  private loopTimer: number | null = null;
  private stepIndex = 0;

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
      this.masterGain.gain.value = this.isMuted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.24;
      this.musicGain.connect(this.masterGain);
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
        muted ? 0 : 0.85,
        this.ctx.currentTime,
        0.08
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
   * Gentle wax seal crack + subtle pop
   */
  public playWaxBreak(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;

    // Subtle crisp crack noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);

    // Warm soft chime accent
    this.playTone(523.25, now + 0.04, 0.7, 0.06, 'sine');
  }

  /**
   * Soft parchment sliding sound
   */
  public playPaperSlide(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    const duration = 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const progress = i / bufferSize;
      const env = Math.sin(progress * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.linearRampToValueAtTime(1250, now + duration);
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  /**
   * Warm romantic harp/bell arpeggio for the final heart burst
   */
  public playHeartChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    const notes = [349.23, 440.0, 523.25, 659.25, 880.0]; // Fmaj9 arpeggio
    notes.forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.085, 1.8, 0.08, 'sine');
    });
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = 'sine',
    target?: AudioNode | null
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const dest = target ?? this.masterGain;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    // Subtle warm harmonic
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.frequency.exponentialRampToValueAtTime(480, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.value = 0.16;

    osc.connect(filter);
    osc2.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  /**
   * Starts a gentle ambient romantic piano/music-box loop.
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

    // Gentle romantic progression: Fmaj7 -> Dm7 -> Bbmaj7 -> C9sus4
    const chords: number[][] = [
      [174.61, 261.63, 329.63, 440.0], // Fmaj7
      [146.83, 220.0, 261.63, 349.23], // Dm7
      [116.54, 233.08, 293.66, 349.23, 440.0], // Bbmaj7
      [130.81, 261.63, 293.66, 392.0, 440.0], // C6/9
    ];

    const chord = chords[this.stepIndex % chords.length];
    const now = this.ctx.currentTime;

    chord.forEach((freq, i) => {
      this.playTone(freq, now + i * 0.28, 3.2, 0.14, 'sine', this.musicGain);
    });

    // Delicate high melody note
    const melodyNotes = [659.25, 587.33, 523.25, 587.33];
    const melodyNote = melodyNotes[this.stepIndex % melodyNotes.length];
    this.playTone(melodyNote, now + 1.35, 2.1, 0.08, 'sine', this.musicGain);

    this.stepIndex += 1;
    this.loopTimer = window.setTimeout(() => {
      this.scheduleNextPhrase();
    }, 3400);
  }
}

export const soundEngine = new RomanticSoundEngine();
