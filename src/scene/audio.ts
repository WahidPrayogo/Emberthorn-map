export class ForgeAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private fireGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;

  public setEnabled(on: boolean): boolean {
    if (on) {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (!AudioCtx) return false;
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.28;
          this.masterGain.connect(this.ctx.destination);

          // shared 2s white noise buffer
          const sr = this.ctx.sampleRate;
          this.noiseBuffer = this.ctx.createBuffer(1, sr * 2, sr);
          const data = this.noiseBuffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = Math.random() * 2 - 1;
          }

          // continuous gentle fire rumble
          const fireSrc = this.ctx.createBufferSource();
          fireSrc.buffer = this.noiseBuffer;
          fireSrc.loop = true;

          const lowpass = this.ctx.createBiquadFilter();
          lowpass.type = 'lowpass';
          lowpass.frequency.value = 260;

          this.fireGain = this.ctx.createGain();
          this.fireGain.gain.value = 0.2;

          fireSrc.connect(lowpass);
          lowpass.connect(this.fireGain);
          this.fireGain.connect(this.masterGain);
          fireSrc.start();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => undefined);
        }
        if (this.masterGain && this.ctx) {
          this.masterGain.gain.setTargetAtTime(0.28, this.ctx.currentTime, 0.08);
        }
        this.enabled = true;
        return true;
      } catch {
        this.enabled = false;
        return false;
      }
    } else {
      this.enabled = false;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.08);
      }
      return false;
    }
  }

  public setFireIntensity(norm: number): void {
    if (!this.fireGain || !this.ctx || !this.enabled) return;
    this.fireGain.gain.setTargetAtTime(0.14 + norm * 0.22, this.ctx.currentTime, 0.1);
  }

  public playAnvilStrike(strength = 1): void {
    if (!this.ctx || !this.masterGain || !this.enabled) return;
    const now = this.ctx.currentTime;

    // Harmonic steel bell overtones for realistic anvil ring
    const baseFreq = 1120 + (Math.random() - 0.5) * 65;
    const partials = [
      { mult: 1.0, amp: 0.24, decay: 0.55 },
      { mult: 2.13, amp: 0.15, decay: 0.34 },
      { mult: 3.18, amp: 0.09, decay: 0.18 },
    ];
    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq * p.mult, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * p.mult * 0.992, now + p.decay);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(p.amp * strength, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + p.decay + 0.02);
    }

    // Crisp transient metallic clink noise burst
    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 3400;
      bp.Q.value = 2.5;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.2 * strength, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.masterGain);
      n.start(now);
      n.stop(now + 0.07);
    }
  }

  public playBellowsPuff(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.enabled) return;
    const now = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(210, now + 0.36);
    bp.Q.value = 1.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    n.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    n.start(now);
    n.stop(now + 0.42);
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}
