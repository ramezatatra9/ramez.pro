/**
 * Lush, soothing generative ambient music engine using Web Audio API.
 * Plays a slow, warm Cmaj9 -> Am9 -> Fmaj9 -> G6 chord progression through
 * low-passed sine pads + stereo echo delay + gentle pentatonic bell droplets.
 */

const CHORDS: number[][] = [
  [130.81, 196.0, 246.94, 293.66], // Cmaj9 (C3, G3, B3, D4)
  [110.0, 164.81, 246.94, 261.63], // Am9 (A2, E3, B3, C4)
  [87.31, 130.81, 220.0, 261.63],  // Fmaj7/9 (F2, C3, A3, C4)
  [98.0, 146.83, 220.0, 246.94],   // G6 (G2, D3, A3, B3)
];

const PENTATONIC_BELLS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private delaySend: GainNode | null = null;
  private voices: { osc: OscillatorNode; subOsc: OscillatorNode; gain: GainNode }[] = [];
  private chordIndex = 0;
  private chordTimer: number | null = null;
  private bellTimer: number | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable();
    }
    return this.enabled;
  }

  public enable(): void {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.setupGraph(AudioCtx);
    }

    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0.42, this.ctx.currentTime, 0.8);
    }

    this.enabled = true;
    this.startTimers();
    this.playBellNote(659.25, 0.05);
  }

  private setupGraph(AudioCtx: typeof AudioContext): void {
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    // Warm, velvety lowpass filter for the pad
    this.padFilter = this.ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 420;
    this.padFilter.Q.value = 0.7;

    // Gentle stereo-like echo feedback loop for spatial warmth
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.value = 0.42;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.36;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1100;

    this.delaySend = this.ctx.createGain();
    this.delaySend.gain.value = 0.32;

    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(this.master);
    this.delaySend.connect(delay);

    this.padFilter.connect(this.master);
    this.padFilter.connect(this.delaySend);

    // 4-voice warm detuned sine pad
    const initialChord = CHORDS[0];
    initialChord.forEach((freq, idx) => {
      if (!this.ctx || !this.padFilter) return;
      const osc = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const voiceGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4;

      subOsc.type = 'sine';
      subOsc.frequency.value = freq * 1.003; // gentle chorus warmth

      voiceGain.gain.value = idx === 0 ? 0.085 : 0.055;

      osc.connect(voiceGain);
      subOsc.connect(voiceGain);
      voiceGain.connect(this.padFilter);

      osc.start();
      subOsc.start();
      this.voices.push({ osc, subOsc, gain: voiceGain });
    });
  }

  private startTimers(): void {
    this.stopTimers();

    // Rotate warm chords every 6.5 seconds with slow portamento glide
    this.chordTimer = window.setInterval(() => {
      if (!this.enabled || !this.ctx) return;
      this.chordIndex = (this.chordIndex + 1) % CHORDS.length;
      const nextChord = CHORDS[this.chordIndex];
      const now = this.ctx.currentTime;
      this.voices.forEach((v, i) => {
        const target = nextChord[i] ?? nextChord[0];
        v.osc.frequency.setTargetAtTime(target, now, 1.4);
        v.subOsc.frequency.setTargetAtTime(target * 1.003, now, 1.4);
      });
    }, 6500);

    // Soft generative pentatonic harp/bell droplets every ~2.4s
    this.bellTimer = window.setInterval(() => {
      if (!this.enabled || Math.random() < 0.25) return;
      const note = PENTATONIC_BELLS[Math.floor(Math.random() * PENTATONIC_BELLS.length)];
      this.playBellNote(note, 0.032);
    }, 2400);
  }

  private stopTimers(): void {
    if (this.chordTimer !== null) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.bellTimer !== null) {
      clearInterval(this.bellTimer);
      this.bellTimer = null;
    }
  }

  public disable(): void {
    this.enabled = false;
    this.stopTimers();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.35);
    }
  }

  public updateScroll(scrollProgress: number, velocity: number): void {
    if (!this.enabled || !this.ctx || !this.padFilter) return;
    const targetFreq = 360 + scrollProgress * 280 + Math.min(320, Math.abs(velocity) * 14);
    this.padFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.18);
  }

  public playBellNote(freq = 659.25, peakGain = 0.045): void {
    if (!this.enabled || !this.ctx || !this.master || !this.delaySend) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Smooth harp-like envelope
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.delaySend);

    osc.start(now);
    osc.stop(now + 1.5);
  }

  public playChime(freq = 587.33): void {
    this.playBellNote(freq, 0.04);
  }

  public dispose(): void {
    this.stopTimers();
    try {
      this.voices.forEach((v) => {
        v.osc.stop();
        v.subOsc.stop();
      });
      void this.ctx?.close();
    } catch {
      // Ignore audio cleanup issues
    }
  }
}
