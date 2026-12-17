/**
 * Subtle procedural ambient synthesizer & delicate UI interaction soundscapes.
 * Off by default until the visitor clicks the audio toggle or enables sound,
 * delivering lush harmonic pads and crisp tactile hover chimes.
 */
export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private padOsc1: OscillatorNode | null = null;
  private padOsc2: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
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
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 340;
      this.filter.Q.value = 1.5;

      const padGain = this.ctx.createGain();
      padGain.gain.value = 0.08;

      this.padOsc1 = this.ctx.createOscillator();
      this.padOsc1.type = 'sine';
      this.padOsc1.frequency.value = 110; // A2

      this.padOsc2 = this.ctx.createOscillator();
      this.padOsc2.type = 'triangle';
      this.padOsc2.frequency.value = 164.81; // E3 fifth

      this.padOsc1.connect(this.filter);
      this.padOsc2.connect(this.filter);
      this.filter.connect(padGain);
      padGain.connect(this.master);

      this.padOsc1.start();
      this.padOsc2.start();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.35);
    }
    this.enabled = true;
    this.playChime(587.33);
  }

  public disable(): void {
    this.enabled = false;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
  }

  public updateScroll(scrollProgress: number, velocity: number): void {
    if (!this.enabled || !this.ctx || !this.filter) return;
    const freq = 260 + scrollProgress * 240 + Math.min(400, Math.abs(velocity) * 18);
    this.filter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.1);
  }

  public playChime(freq = 523.25): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.14);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public dispose(): void {
    try {
      this.padOsc1?.stop();
      this.padOsc2?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore audio disposal issues
    }
  }
}
