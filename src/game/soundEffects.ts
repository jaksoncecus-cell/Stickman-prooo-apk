/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const SFX_MUTED_KEY = 'stickman_sfx_muted_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private lastHitAt = 0;

  constructor() {
    try {
      this.muted = localStorage.getItem(SFX_MUTED_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): boolean {
    this.muted = next;
    try {
      localStorage.setItem(SFX_MUTED_KEY, next ? '1' : '0');
    } catch {}
    return this.muted;
  }

  public toggleMuted(): boolean {
    return this.setMuted(!this.muted);
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const nav = typeof navigator !== 'undefined'
      ? (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
      : null;
    if (nav?.userActivation && !nav.userActivation.hasBeenActive && !this.ctx) {
      return null;
    }
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        if (!nav?.userActivation || nav.userActivation.hasBeenActive) {
          void this.ctx.resume().catch(() => {});
        }
      }
      return this.ctx.state === 'running' ? this.ctx : null;
    } catch {
      return null;
    }
  }

  public unlock(): void {
    if (this.muted || typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    } catch {}
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    gainStart: number,
    delaySec = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(30, freqStart), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), now + durationSec);

      gain.gain.setValueAtTime(Math.max(0.0001, gainStart), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {}
  }

  private noiseBurst(durationSec: number, filterFreq: number, gainStart: number, delaySec = 0): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const sampleCount = Math.max(128, Math.floor(ctx.sampleRate * durationSec));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(1.1, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(Math.max(0.0001, gainStart), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    } catch {}
  }

  public playHit(damage: number, combo: number, isHeavy: boolean): void {
    const nowMs = Date.now();
    if (nowMs - this.lastHitAt < 28) return;
    this.lastHitAt = nowMs;

    // Punchy sub-thump
    const baseFreq = isHeavy ? 155 : 195;
    this.tone(baseFreq, isHeavy ? 42 : 58, isHeavy ? 0.14 : 0.085, 'triangle', isHeavy ? 0.22 : 0.14);
    this.noiseBurst(isHeavy ? 0.09 : 0.05, isHeavy ? 900 : 1400, isHeavy ? 0.14 : 0.08);

    // Ascending pentatonic combo chime for addictive escalation
    if (combo >= 2) {
      const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const idx = Math.min(pentatonic.length - 1, Math.max(0, combo - 2));
      const chimeFreq = pentatonic[idx];
      this.tone(chimeFreq, chimeFreq * 1.04, 0.11, 'sine', Math.min(0.11, 0.045 + combo * 0.005));
    }
    if (damage >= 90) {
      this.tone(310, 95, 0.16, 'sawtooth', 0.08);
    }
  }

  public playUppercut(): void {
    this.tone(180, 620, 0.14, 'sine', 0.11);
    this.noiseBurst(0.11, 1600, 0.09);
  }

  public playDash(): void {
    this.noiseBurst(0.08, 1900, 0.075);
    this.tone(240, 120, 0.07, 'sine', 0.05);
  }

  public playEvade(): void {
    this.tone(520, 1080, 0.09, 'sine', 0.08);
    this.noiseBurst(0.06, 2600, 0.06);
  }

  public playUltReady(): void {
    this.tone(523.25, 523.25, 0.09, 'triangle', 0.08, 0);
    this.tone(783.99, 783.99, 0.14, 'triangle', 0.1, 0.07);
  }

  public playUltActivate(): void {
    this.tone(110, 44, 0.34, 'sawtooth', 0.16, 0);
    this.tone(240, 880, 0.24, 'triangle', 0.12, 0.02);
    this.noiseBurst(0.22, 1200, 0.12, 0.03);
  }

  public playKo(): void {
    this.tone(140, 32, 0.55, 'sawtooth', 0.22, 0);
    this.tone(420, 110, 0.42, 'triangle', 0.15, 0.03);
    this.noiseBurst(0.35, 700, 0.18, 0);
  }

  public playMatchStart(): void {
    this.tone(440, 440, 0.08, 'triangle', 0.09, 0);
    this.tone(659.25, 659.25, 0.16, 'triangle', 0.11, 0.1);
  }

  public playVictory(): void {
    this.tone(523.25, 523.25, 0.1, 'triangle', 0.09, 0);
    this.tone(659.25, 659.25, 0.1, 'triangle', 0.09, 0.09);
    this.tone(783.99, 783.99, 0.12, 'triangle', 0.1, 0.18);
    this.tone(1046.5, 1046.5, 0.26, 'triangle', 0.12, 0.27);
  }

  public playDefeat(): void {
    this.tone(329.63, 293.66, 0.14, 'triangle', 0.08, 0);
    this.tone(261.63, 196.0, 0.28, 'triangle', 0.09, 0.14);
  }

  public playCoinClaim(): void {
    this.tone(987.77, 987.77, 0.07, 'sine', 0.09, 0);
    this.tone(1318.51, 1318.51, 0.14, 'sine', 0.11, 0.06);
    this.tone(1567.98, 1567.98, 0.18, 'triangle', 0.08, 0.12);
  }

  public playWheelTick(): void {
    this.tone(720, 480, 0.03, 'triangle', 0.06);
  }

  public playWheelJackpot(): void {
    this.playVictory();
    this.playCoinClaim();
  }

  public playUiClick(): void {
    this.tone(640, 760, 0.035, 'sine', 0.045);
  }

  public playStyleRankUp(tier: number = 1): void {
    const base = 440 + Math.min(5, tier) * 65;
    this.tone(base, base * 1.12, 0.08, 'triangle', 0.075, 0);
    this.tone(base * 1.25, base * 1.5, 0.14, 'sine', 0.09, 0.05);
  }

  public playFirstStrike(): void {
    this.tone(587.33, 880, 0.1, 'triangle', 0.08, 0);
    this.noiseBurst(0.06, 2200, 0.07, 0);
  }

  public playBountyAlert(): void {
    this.tone(330, 440, 0.09, 'sawtooth', 0.06, 0);
    this.tone(440, 659.25, 0.16, 'triangle', 0.09, 0.08);
  }

  public playAchievementClaim(): void {
    this.tone(659.25, 659.25, 0.08, 'triangle', 0.09, 0);
    this.tone(880, 880, 0.09, 'triangle', 0.09, 0.07);
    this.tone(1174.66, 1318.51, 0.2, 'sine', 0.11, 0.14);
  }

  public playCoinTick(): void {
    this.tone(1380, 1660, 0.025, 'sine', 0.032);
  }

  public playCrateShake(step = 1): void {
    const base = 170 + step * 55;
    this.noiseBurst(0.06, 850 + step * 350, 0.09, 0);
    this.tone(base, base * 1.18, 0.07, 'triangle', 0.08, 0);
  }

  public playCrateOpen(rarity: 'bronze' | 'gold' | 'mythic'): void {
    this.noiseBurst(0.2, rarity === 'mythic' ? 2400 : 1600, 0.14, 0);
    const notes =
      rarity === 'mythic'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
        : rarity === 'gold'
        ? [440, 554.37, 659.25, 880]
        : [392, 493.88, 587.33];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.03, 0.16, 'triangle', 0.1, idx * 0.065);
    });
  }

  public playCharacterUnlock(): void {
    const chord = [440, 554.37, 659.25, 880, 1108.73];
    chord.forEach((n, idx) => {
      this.tone(n, n, 0.18, 'triangle', 0.1, idx * 0.055);
    });
    this.tone(1318.51, 1318.51, 0.28, 'sine', 0.09, 0.28);
  }

  public playDoubleWin(): void {
    this.tone(659.25, 783.99, 0.08, 'sine', 0.1, 0);
    this.tone(987.77, 1318.51, 0.18, 'triangle', 0.12, 0.07);
    this.tone(1567.98, 1567.98, 0.22, 'sine', 0.1, 0.15);
  }

  public playDoubleFail(): void {
    this.tone(311.13, 220, 0.14, 'sawtooth', 0.075, 0);
    this.tone(207.65, 138.59, 0.24, 'triangle', 0.09, 0.11);
  }

  public playShieldSave(): void {
    this.tone(587.33, 880, 0.12, 'sine', 0.09, 0);
    this.tone(1174.66, 1318.51, 0.22, 'triangle', 0.1, 0.08);
  }

  public playFeverTrigger(): void {
    this.tone(329.63, 659.25, 0.14, 'triangle', 0.09, 0);
    this.tone(659.25, 1318.51, 0.2, 'sine', 0.1, 0.09);
  }

  public playBoosterEquip(activeCount = 1): void {
    const pitchScale = activeCount >= 2 ? 1.25 : 1.0;
    this.tone(523.25 * pitchScale, 783.99 * pitchScale, 0.08, 'triangle', 0.085, 0);
    this.tone(783.99 * pitchScale, 1046.5 * pitchScale, 0.12, 'sine', 0.095, 0.055);
  }

  public playBoosterBuy(): void {
    this.tone(587.33, 587.33, 0.06, 'triangle', 0.08, 0);
    this.tone(880, 1174.66, 0.11, 'sine', 0.09, 0.05);
    this.tone(1318.51, 1567.98, 0.16, 'triangle', 0.085, 0.1);
  }

  public playBoosterSurge(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.04, 0.14, idx % 2 === 0 ? 'triangle' : 'sine', 0.085, idx * 0.045);
    });
  }

  public playScratchFoil(): void {
    this.noiseBurst(0.055, 2900, 0.09, 0);
    this.tone(920, 1480, 0.07, 'sine', 0.075, 0.01);
  }

  public playPiggySmash(): void {
    this.noiseBurst(0.18, 1200, 0.16, 0);
    this.tone(240, 75, 0.16, 'triangle', 0.16, 0);
    [783.99, 987.77, 1318.51, 1567.98, 2093.0].forEach((n, idx) => {
      this.tone(n, n * 1.03, 0.14, 'sine', 0.085, 0.05 + idx * 0.045);
    });
  }

  public playBrickSnap(): void {
    this.tone(420, 880, 0.045, 'square', 0.05, 0);
    this.tone(1120, 1280, 0.05, 'triangle', 0.07, 0.03);
  }

  public playLootOrbCollect(): void {
    this.tone(1046.5, 1318.51, 0.06, 'sine', 0.09, 0);
    this.tone(1567.98, 2093.0, 0.12, 'triangle', 0.09, 0.05);
  }

  public playFeverActivate(): void {
    [440, 554.37, 659.25, 880, 1108.73].forEach((n, idx) => {
      this.tone(n, n * 1.08, 0.15, 'sawtooth', 0.065, idx * 0.035);
    });
  }
}

export const soundFx = new SoundEngine();
