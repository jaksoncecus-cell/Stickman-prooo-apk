/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GraphicsQuality = 'ultra' | 'max' | 'medium' | 'low' | 'potato';

export interface GraphicsQualityConfig {
  id: GraphicsQuality;
  label: string;
  shortLabel: string;
  badge: string;
  description: string;
  particleMultiplier: number;
  allowGlow: boolean;
  shadowBlurScale: number;
  allowAmbientParticles: boolean;
  allowHitSparks: boolean;
  allowTrails: boolean;
  allowShockwaves: boolean;
  maxActiveParticles: number;
  allowArenaGrid: boolean;
  gridStepPx: number;
  maxWallCraters: number;
  maxAfterimages: number;
  maxDebrisItems: number;
  allowBackdropBlur: boolean;
  fastParticleRects: boolean;
  imageSmoothing: boolean;
}

export const GRAPHICS_QUALITY_ORDER: GraphicsQuality[] = [
  'ultra',
  'max',
  'medium',
  'low',
  'potato',
];

export const GRAPHICS_QUALITY_CONFIG: Record<GraphicsQuality, GraphicsQualityConfig> = {
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    shortLabel: 'ULTRA',
    badge: '150% VFX',
    description: '150% particles, maximum radiant glow, full grid, craters & trails.',
    particleMultiplier: 1.5,
    allowGlow: true,
    shadowBlurScale: 1.25,
    allowAmbientParticles: true,
    allowHitSparks: true,
    allowTrails: true,
    allowShockwaves: true,
    maxActiveParticles: 650,
    allowArenaGrid: true,
    gridStepPx: 120,
    maxWallCraters: 14,
    maxAfterimages: 32,
    maxDebrisItems: 60,
    allowBackdropBlur: true,
    fastParticleRects: false,
    imageSmoothing: true,
  },
  max: {
    id: 'max',
    label: 'Max',
    shortLabel: 'MAX',
    badge: '100% VFX',
    description: 'Full native particles, bright glow shadows & complete effects.',
    particleMultiplier: 1.0,
    allowGlow: true,
    shadowBlurScale: 1.0,
    allowAmbientParticles: true,
    allowHitSparks: true,
    allowTrails: true,
    allowShockwaves: true,
    maxActiveParticles: 420,
    allowArenaGrid: true,
    gridStepPx: 120,
    maxWallCraters: 10,
    maxAfterimages: 26,
    maxDebrisItems: 40,
    allowBackdropBlur: true,
    fastParticleRects: false,
    imageSmoothing: true,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    shortLabel: 'MEDIUM',
    badge: '55% VFX',
    description: '55% particles, halved glow, sparse arena grid & capped trails for smooth FPS.',
    particleMultiplier: 0.55,
    allowGlow: true,
    shadowBlurScale: 0.5,
    allowAmbientParticles: true,
    allowHitSparks: true,
    allowTrails: true,
    allowShockwaves: true,
    maxActiveParticles: 220,
    allowArenaGrid: true,
    gridStepPx: 240,
    maxWallCraters: 4,
    maxAfterimages: 10,
    maxDebrisItems: 18,
    allowBackdropBlur: true,
    fastParticleRects: true,
    imageSmoothing: true,
  },
  low: {
    id: 'low',
    label: 'Low',
    shortLabel: 'LOW',
    badge: '25% · No Glow',
    description: '25% sparks; disables glow blur, afterimages, arena grid & UI backdrop blur.',
    particleMultiplier: 0.25,
    allowGlow: false,
    shadowBlurScale: 0,
    allowAmbientParticles: false,
    allowHitSparks: true,
    allowTrails: false,
    allowShockwaves: true,
    maxActiveParticles: 90,
    allowArenaGrid: false,
    gridStepPx: 0,
    maxWallCraters: 2,
    maxAfterimages: 0,
    maxDebrisItems: 6,
    allowBackdropBlur: false,
    fastParticleRects: true,
    imageSmoothing: true,
  },
  potato: {
    id: 'potato',
    label: 'Potato Mode',
    shortLabel: 'POTATO',
    badge: 'Zero Lag',
    description: 'Strips all particles, glow, trails, shockwaves, craters, grid & blur for max FPS.',
    particleMultiplier: 0,
    allowGlow: false,
    shadowBlurScale: 0,
    allowAmbientParticles: false,
    allowHitSparks: false,
    allowTrails: false,
    allowShockwaves: false,
    maxActiveParticles: 0,
    allowArenaGrid: false,
    gridStepPx: 0,
    maxWallCraters: 0,
    maxAfterimages: 0,
    maxDebrisItems: 0,
    allowBackdropBlur: false,
    fastParticleRects: true,
    imageSmoothing: false,
  },
};

export const GRAPHICS_QUALITY_STORAGE_KEY = 'stickman_graphics_quality';
export const LEGACY_LOW_QUALITY_STORAGE_KEY = 'stickman_low_quality';

export function isValidGraphicsQuality(value: unknown): value is GraphicsQuality {
  return (
    value === 'ultra' ||
    value === 'max' ||
    value === 'medium' ||
    value === 'low' ||
    value === 'potato'
  );
}

export function getGraphicsQualityConfig(quality: GraphicsQuality): GraphicsQualityConfig {
  return GRAPHICS_QUALITY_CONFIG[quality] || GRAPHICS_QUALITY_CONFIG.max;
}

export function getNextGraphicsQuality(current: GraphicsQuality): GraphicsQuality {
  const idx = GRAPHICS_QUALITY_ORDER.indexOf(current);
  if (idx < 0) return 'max';
  return GRAPHICS_QUALITY_ORDER[(idx + 1) % GRAPHICS_QUALITY_ORDER.length];
}

export function scaleParticleCount(baseCount: number, quality: GraphicsQuality): number {
  if (baseCount <= 0) return 0;
  const cfg = getGraphicsQualityConfig(quality);
  if (cfg.particleMultiplier <= 0 || !cfg.allowHitSparks) return 0;
  return Math.max(1, Math.round(baseCount * cfg.particleMultiplier));
}

export function scaleShadowBlur(baseBlur: number, quality: GraphicsQuality): number {
  if (baseBlur <= 0) return 0;
  const cfg = getGraphicsQualityConfig(quality);
  if (!cfg.allowGlow || cfg.shadowBlurScale <= 0) return 0;
  return Math.max(1, Math.round(baseBlur * cfg.shadowBlurScale));
}

export function shouldSpawnParticles(
  quality: GraphicsQuality,
  category: 'hit' | 'ambient' | 'trail' = 'hit'
): boolean {
  const cfg = getGraphicsQualityConfig(quality);
  if (cfg.particleMultiplier <= 0) return false;
  if (category === 'ambient') return cfg.allowAmbientParticles;
  if (category === 'trail') return cfg.allowTrails;
  return cfg.allowHitSparks;
}

export function applyArrayCapInPlace<T>(items: T[], maxItems: number): number {
  if (maxItems <= 0) {
    const removed = items.length;
    items.length = 0;
    return removed;
  }
  if (items.length <= maxItems) return 0;
  const removed = items.length - maxItems;
  items.splice(0, removed);
  return removed;
}

export function thinAddedParticles<T>(
  particles: T[],
  startIndex: number,
  quality: GraphicsQuality
): void {
  const cfg = getGraphicsQualityConfig(quality);
  if (cfg.particleMultiplier <= 0 || !cfg.allowHitSparks || cfg.maxActiveParticles <= 0) {
    particles.length = 0;
    return;
  }

  const safeStart = Math.max(0, Math.min(startIndex, particles.length));
  if (cfg.particleMultiplier < 1 && particles.length > safeStart) {
    const mult = cfg.particleMultiplier;
    let writeIdx = safeStart;
    for (let i = safeStart; i < particles.length; i++) {
      const offset = i - safeStart;
      if (Math.ceil((offset + 1) * mult) > Math.ceil(offset * mult)) {
        particles[writeIdx++] = particles[i];
      }
    }
    particles.length = writeIdx;
  }

  applyArrayCapInPlace(particles, cfg.maxActiveParticles);
}

export function loadGraphicsQuality(): GraphicsQuality {
  try {
    const saved = localStorage.getItem(GRAPHICS_QUALITY_STORAGE_KEY);
    if (isValidGraphicsQuality(saved)) {
      return saved;
    }
    const legacy = localStorage.getItem(LEGACY_LOW_QUALITY_STORAGE_KEY);
    if (legacy === 'true') return 'low';
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'max';
}

export function saveGraphicsQuality(quality: GraphicsQuality): void {
  try {
    localStorage.setItem(GRAPHICS_QUALITY_STORAGE_KEY, quality);
    localStorage.setItem(
      LEGACY_LOW_QUALITY_STORAGE_KEY,
      quality === 'low' || quality === 'potato' ? 'true' : 'false'
    );
  } catch {
    // Ignore storage write errors
  }
}
