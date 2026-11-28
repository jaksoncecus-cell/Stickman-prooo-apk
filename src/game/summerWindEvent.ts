/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Central Summer Wind Chapter 1 event toggle.
 * When set to false after the event concludes, all UI screens cleanly fall back
 * to the preserved original dark-slate & gold UI without any deletion.
 */
export const SUMMER_WIND_EVENT_ACTIVE = true;

export const SUMMER_WIND_EVENT = {
  id: 'summer_wind_ch1',
  chapter: 1,
  name: 'Summer Wind',
  subtitle: 'Chapter 1 · Beach Wave',
  seasonLabel: 'Summer Wind · Chapter 1',
  eventFighterId: 'beachdude' as const,
  eventFighterName: 'Beach Dude',
  heroKeyArtPath: '/src/assets/images/summer_wind_beach_arena_1795811318003.jpg',
  crestArtPath: '/src/assets/images/beach_dude_crest_1795811318172.jpg',
  palette: {
    deepLagoon: '#06263d',
    oceanMid: '#0284c7',
    turquoise: '#06b6d4',
    aquaFoam: '#67e8f9',
    coral: '#ff5e5b',
    sunGold: '#fbbf24',
    warmSand: '#fef3c7',
    shellWhite: '#f8fafc',
  },
} as const;

export function isSummerWindActive(override?: boolean): boolean {
  return override ?? SUMMER_WIND_EVENT_ACTIVE;
}

export interface DopamineBurstParticle {
  id: number;
  angleRad: number;
  distance: number;
  size: number;
  color: string;
  shape: 'circle' | 'spark' | 'shell';
  delayMs: number;
}

const SUMMER_BURST_COLORS = [
  '#22d3ee',
  '#fde047',
  '#ff6b6b',
  '#38bdf8',
  '#ffffff',
  '#fb923c',
];

/**
 * Generates deterministic dopamine celebration particles for unlocks, wins,
 * rank-ups, and jackpot triggers (compositor-friendly transform offsets).
 */
export function computeDopamineBurstParticles(
  count: number,
  seed: number = 1,
  maxRadius: number = 150
): DopamineBurstParticle[] {
  const safeCount = Math.max(0, Math.min(64, Math.floor(count)));
  const particles: DopamineBurstParticle[] = [];
  for (let i = 0; i < safeCount; i++) {
    const hash = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453);
    const frac = hash - Math.floor(hash);
    const angleRad = (i / Math.max(1, safeCount)) * Math.PI * 2 + (frac - 0.5) * 0.42;
    const distance = maxRadius * (0.42 + frac * 0.65);
    const size = 5 + Math.round(frac * 7);
    const shapes: DopamineBurstParticle['shape'][] = ['circle', 'spark', 'shell'];
    particles.push({
      id: i,
      angleRad,
      distance,
      size,
      color: SUMMER_BURST_COLORS[i % SUMMER_BURST_COLORS.length],
      shape: shapes[i % shapes.length],
      delayMs: (i % 5) * 28,
    });
  }
  return particles;
}

/**
 * Computes smooth sinusoidal wave crest offset for Summer Wind wave layers.
 */
export function computeWaveOffset(
  phase: number,
  amplitude: number,
  speed: number,
  timeSec: number
): number {
  return Math.sin(timeSec * speed + phase) * amplitude;
}

/**
 * Computes a coastal celebration headline & sublabel for Post-Match / Rank Up dopamine screens.
 */
export function getSummerWindMatchHeadline(
  won: boolean,
  didRankUp: boolean,
  maxCombo: number
): { headline: string; kicker: string } {
  if (didRankUp) {
    return {
      headline: 'TIDAL RANK SURGE!',
      kicker: 'SUMMER WIND CHAPTER 1 · PROMOTION',
    };
  }
  if (won && maxCombo >= 10) {
    return {
      headline: 'PERFECT SWELL VICTORY!',
      kicker: 'UNSTOPPABLE BEACH WAVE COMBO',
    };
  }
  if (won) {
    return {
      headline: 'WAVE VICTORY!',
      kicker: 'SUMMER WIND CHAPTER 1 · CLEAR',
    };
  }
  return {
    headline: 'WIPEOUT · RIDE AGAIN',
    kicker: 'THE NEXT SWELL IS YOURS',
  };
}
