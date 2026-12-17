/**
 * Warm Felt-Piano & Lush Hall Reverb Generative Music Engine.
 * Zero harsh continuous buzzing oscillators: instead, each note is softly
 * plucked with a felt-hammer lowpass envelope and routed through a stereo
 * algorithmic hall reverb (ConvolverNode) playing a calm lo-fi progression.
 */

interface MelodyBar {
  bass: number;
  chord: number[];
  melody: (number | null)[]; // 4 eighth-note steps per bar
}

// Soothing Fmaj7 -> G6 -> Em7 -> Am9 chill ambient progression (68 BPM)
const PROGRESSION: MelodyBar[] = [
  {
    bass: 174.61, // F3
    chord: [220.0, 261.63, 329.63], // A3, C4, E4
    melody: [523.25, null, 659.25, 587.33], // C5, -, E5, D5
  },
  {
    bass: 196.0, // G3
    chord: [246.94, 293.66, 329.63], // B3, D4, E4
    melody: [493.88, null, 587.33, null], // B4, -, D5, -
  },
  {
    bass: 164.81, // E3
    chord: [196.0, 246.94, 293.66], // G3, B3, D4
    melody: [440.0, 493.88, 523.25, null], // A4, B4, C5, -
  },
  {
    bass: 220.0, // A3
    chord: [261.63, 329.63, 392.0], // C4, E4, G4
    melody: [659.25, null, 587.33, 523.25], // E5, -, D5, C5
  },
];

export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private reverbGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private timer: number | null = null;
  private stepIndex = 0;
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
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(0.65, this.ctx.currentTime, 0.4);
    }

    this.enabled = true;
    this.startSequencer();
  }

  private setupGraph(AudioCtx: typeof AudioContext): void {
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0;

    // Gentle warmth filter cutting any clinical digital brightness above 2.4kHz
    this.masterFilter = this.ctx.createBiquadFilter();
    this.masterFilter.type = 'lowpass';
    this.masterFilter.frequency.value = 2200;
    this.masterFilter.Q.value = 0.5;

    this.masterFilter.connect(this.master);
    this.master.connect(this.ctx.destination);

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.55;
    this.dryGain.connect(this.masterFilter);

    // Algorithmic 2.8-second lush stereo hall reverb
    const convolver = this.ctx.createConvolver();
    convolver.buffer = this.createReverbImpulse(2.8, 2.4);

    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0.5;
    convolver.connect(this.reverbGain);
    this.reverbGain.connect(this.masterFilter);

    // Connect dry bus -> convolver too for natural room bloom
    const reverbSend = this.ctx.createGain();
    reverbSend.gain.value = 0.68;
    this.dryGain.connect(reverbSend);
    reverbSend.connect(convolver);
  }

  private createReverbImpulse(durationSec: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = ctx.createBuffer(2, length, rate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        // Soft damped pink-ish noise tail (much warmer than white noise)
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.06 * white) / 1.06;
        const env = Math.pow(1 - i / length, decay);
        data[i] = lastOut * env * 1.8;
      }
    }
    return impulse;
  }

  private playFeltNote(freq: number, volume: number, durationSec: number, delaySec = 0): void {
    if (!this.ctx || !this.dryGain) return;

    const start = this.ctx.currentTime + delaySec;

    // Fundamental + soft octave overtone (classic warm felt-piano character)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.frequency.setValueAtTime(freq * 2, start);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, start);

    // Per-note hammer filter: opens softly on attack then closes warmly
    const noteFilter = this.ctx.createBiquadFilter();
    noteFilter.type = 'lowpass';
    noteFilter.frequency.setValueAtTime(Math.min(1800, freq * 4.2), start);
    noteFilter.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 1.4), start + durationSec * 0.85);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(volume, start + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc1.connect(noteFilter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteFilter);
    noteFilter.connect(env);
    env.connect(this.dryGain);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + durationSec + 0.05);
    osc2.stop(start + durationSec + 0.05);
  }

  private startSequencer(): void {
    this.stopSequencer();
    this.playStep();
    // 68 BPM -> quarter note ~880ms
    this.timer = window.setInterval(() => {
      this.playStep();
    }, 880);
  }

  private playStep(): void {
    if (!this.enabled || !this.ctx) return;

    const barIndex = Math.floor(this.stepIndex / 4) % PROGRESSION.length;
    const beatInBar = this.stepIndex % 4;
    const bar = PROGRESSION[barIndex];

    // On beat 0 of every bar: play warm bass + gently rolled felt-piano chord
    if (beatInBar === 0) {
      this.playFeltNote(bar.bass, 0.11, 3.2, 0);
      bar.chord.forEach((n, idx) => {
        // Humanized strum / roll (~45ms per voice)
        this.playFeltNote(n, 0.055, 2.9, 0.04 + idx * 0.055);
      });
    }

    // Gentle melodic note on selected steps
    const melodyFreq = bar.melody[beatInBar];
    if (melodyFreq) {
      const humanDelay = Math.random() * 0.02;
      this.playFeltNote(melodyFreq, 0.052, 2.2, humanDelay);
    }

    this.stepIndex = (this.stepIndex + 1) % (PROGRESSION.length * 4);
  }

  private stopSequencer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public disable(): void {
    this.enabled = false;
    this.stopSequencer();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.35);
    }
  }

  public updateScroll(scrollProgress: number, velocity: number): void {
    if (!this.enabled || !this.ctx || !this.masterFilter) return;
    const target = 1800 + scrollProgress * 600 + Math.min(500, Math.abs(velocity) * 15);
    this.masterFilter.frequency.setTargetAtTime(target, this.ctx.currentTime, 0.2);
  }

  public playChime(freq = 523.25): void {
    if (!this.enabled || !this.ctx) return;
    // Ultra-delicate felt tap when interacting
    this.playFeltNote(freq, 0.025, 0.85, 0);
  }

  public dispose(): void {
    this.stopSequencer();
    try {
      void this.ctx?.close();
    } catch {
      // Ignore audio cleanup issues
    }
  }
}
