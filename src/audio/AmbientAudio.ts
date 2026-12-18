/**
 * Ramez Pro Studio Web Audio Engine
 * - Strictly complies with browser autoplay policies (activates only on user gesture).
 * - Provides a short cinematic entrance swell, calm futuristic ambient soundscape,
 *   and delicate UI interaction chimes.
 */

interface MelodyBar {
  bass: number;
  chord: number[];
  melody: (number | null)[];
}

const PROGRESSION: MelodyBar[] = [
  {
    bass: 146.83, // D3
    chord: [220.0, 261.63, 329.63], // A3, C4, E4 (Dm9 feel)
    melody: [523.25, null, 659.25, 587.33],
  },
  {
    bass: 130.81, // C3
    chord: [196.0, 246.94, 293.66], // G3, B3, D4 (Cmaj9)
    melody: [493.88, null, 587.33, null],
  },
  {
    bass: 116.54, // Bb2
    chord: [174.61, 220.0, 293.66], // F3, A3, D4 (Bbmaj7)
    melody: [440.0, 493.88, 523.25, null],
  },
  {
    bass: 130.81, // C3
    chord: [196.0, 246.94, 329.63], // G3, B3, E4
    melody: [659.25, null, 587.33, 523.25],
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

  private ensureContext(): boolean {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.setupGraph(AudioCtx);
    }

    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume();
    }
    return true;
  }

  public enable(): void {
    if (!this.ensureContext()) return;

    if (this.master && this.ctx) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(0.6, this.ctx.currentTime, 0.45);
    }

    this.enabled = true;
    this.startSequencer();
  }

  /**
   * Short cinematic futuristic opening chord played when the user clicks "Enter Experience".
   */
  public playIntroAndStart(): void {
    if (!this.ensureContext() || !this.ctx || !this.dryGain || !this.master) return;

    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(0.62, this.ctx.currentTime, 0.15);
    this.enabled = true;

    const now = this.ctx.currentTime;
    // Cinematic warm riser + lush fifth/ninth chord
    const introFreqs = [146.83, 220.0, 293.66, 440.0, 659.25];
    introFreqs.forEach((freq, idx) => {
      this.playFeltNote(freq, idx === 0 ? 0.14 : 0.07, 2.8, idx * 0.07);
    });

    // Subtle soft airy shimmer sweep
    const shimmer = this.ctx.createOscillator();
    const shimmerFilter = this.ctx.createBiquadFilter();
    const shimmerGain = this.ctx.createGain();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(587.33, now);
    shimmer.frequency.exponentialRampToValueAtTime(880, now + 1.2);
    shimmerFilter.type = 'bandpass';
    shimmerFilter.frequency.value = 1100;
    shimmerGain.gain.setValueAtTime(0.0001, now);
    shimmerGain.gain.linearRampToValueAtTime(0.045, now + 0.35);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    shimmer.connect(shimmerFilter);
    shimmerFilter.connect(shimmerGain);
    shimmerGain.connect(this.dryGain);
    shimmer.start(now);
    shimmer.stop(now + 1.65);

    this.timer = window.setTimeout(() => {
      if (this.enabled) {
        this.startSequencer();
      }
    }, 1800) as unknown as number;
  }

  private setupGraph(AudioCtx: typeof AudioContext): void {
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0;

    this.masterFilter = this.ctx.createBiquadFilter();
    this.masterFilter.type = 'lowpass';
    this.masterFilter.frequency.value = 2100;
    this.masterFilter.Q.value = 0.5;

    this.masterFilter.connect(this.master);
    this.master.connect(this.ctx.destination);

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.52;
    this.dryGain.connect(this.masterFilter);

    const convolver = this.ctx.createConvolver();
    convolver.buffer = this.createReverbImpulse(3.0, 2.5);

    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0.54;
    convolver.connect(this.reverbGain);
    this.reverbGain.connect(this.masterFilter);

    const reverbSend = this.ctx.createGain();
    reverbSend.gain.value = 0.72;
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
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.06 * white) / 1.06;
        const env = Math.pow(1 - i / length, decay);
        data[i] = lastOut * env * 1.75;
      }
    }
    return impulse;
  }

  private playFeltNote(freq: number, volume: number, durationSec: number, delaySec = 0): void {
    if (!this.ctx || !this.dryGain) return;

    const start = this.ctx.currentTime + delaySec;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.frequency.setValueAtTime(freq * 2, start);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, start);

    const noteFilter = this.ctx.createBiquadFilter();
    noteFilter.type = 'lowpass';
    noteFilter.frequency.setValueAtTime(Math.min(1800, freq * 4), start);
    noteFilter.frequency.exponentialRampToValueAtTime(
      Math.max(220, freq * 1.35),
      start + durationSec * 0.85,
    );

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(volume, start + 0.04);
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
    this.timer = window.setInterval(() => {
      this.playStep();
    }, 920);
  }

  private playStep(): void {
    if (!this.enabled || !this.ctx) return;

    const barIndex = Math.floor(this.stepIndex / 4) % PROGRESSION.length;
    const beatInBar = this.stepIndex % 4;
    const bar = PROGRESSION[barIndex];

    if (beatInBar === 0) {
      this.playFeltNote(bar.bass, 0.1, 3.4, 0);
      bar.chord.forEach((n, idx) => {
        this.playFeltNote(n, 0.05, 3.0, 0.04 + idx * 0.06);
      });
    }

    const melodyFreq = bar.melody[beatInBar];
    if (melodyFreq) {
      this.playFeltNote(melodyFreq, 0.045, 2.2, Math.random() * 0.02);
    }

    this.stepIndex = (this.stepIndex + 1) % (PROGRESSION.length * 4);
  }

  private stopSequencer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  public disable(): void {
    this.enabled = false;
    this.stopSequencer();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    }
  }

  public updateScroll(scrollProgress: number, velocity: number): void {
    if (!this.enabled || !this.ctx || !this.masterFilter) return;
    const target = 1750 + scrollProgress * 650 + Math.min(450, Math.abs(velocity) * 14);
    this.masterFilter.frequency.setTargetAtTime(target, this.ctx.currentTime, 0.2);
  }

  public playChime(freq = 587.33): void {
    if (!this.enabled || !this.ctx) return;
    this.playFeltNote(freq, 0.028, 0.75, 0);
  }

  public playSuccess(): void {
    if (!this.enabled || !this.ctx) return;
    this.playFeltNote(523.25, 0.032, 0.9, 0);
    this.playFeltNote(659.25, 0.03, 1.0, 0.09);
    this.playFeltNote(783.99, 0.03, 1.2, 0.18);
  }

  public dispose(): void {
    this.stopSequencer();
    try {
      void this.ctx?.close();
    } catch {
      // Ignore cleanup issues
    }
  }
}
