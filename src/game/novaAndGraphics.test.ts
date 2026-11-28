import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRAPHICS_QUALITY_ORDER,
  GRAPHICS_QUALITY_CONFIG,
  GRAPHICS_QUALITY_STORAGE_KEY,
  LEGACY_LOW_QUALITY_STORAGE_KEY,
  isValidGraphicsQuality,
  getGraphicsQualityConfig,
  getNextGraphicsQuality,
  scaleParticleCount,
  scaleShadowBlur,
  shouldSpawnParticles,
  applyArrayCapInPlace,
  thinAddedParticles,
  loadGraphicsQuality,
  saveGraphicsQuality,
} from './graphicsSettings.ts';
import {
  NOVA_SCALE,
  NOVA_MAX_HP,
  NOVA_COMBO_MAX_HITS,
  NOVA_COMBO_WINDOW_FRAMES,
  NOVA_FAR_M1_COOLDOWN_FRAMES,
  computeNovaHoverY,
  computeNovaPose,
  stepNovaStarBolts,
  stepNovaStarBursts,
  stepNovaStarfallPillars,
} from './novaGraphics.ts';
import { PLAYABLE_CHARACTERS, CHARACTER_LIST } from './characters.ts';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  isOffensiveActionState,
  applyHorizontalFriction,
} from './combatRules.ts';
import {
  OPPONENT_CHARACTERS,
  NEWER_BOT_CHARACTER_IDS,
  ALL_BOT_CHARACTER_IDS,
} from './ranks.ts';

describe('Graphics Quality Settings (5-tier)', () => {
  it('defines exact 5-tier order from ultra to potato', () => {
    assert.deepEqual(GRAPHICS_QUALITY_ORDER, ['ultra', 'max', 'medium', 'low', 'potato']);
  });

  it('validates graphics quality IDs and falls back cleanly', () => {
    for (const tier of GRAPHICS_QUALITY_ORDER) {
      assert.equal(isValidGraphicsQuality(tier), true);
      assert.equal(getGraphicsQualityConfig(tier).id, tier);
    }
    assert.equal(isValidGraphicsQuality('potato_mode'), false);
    assert.equal(isValidGraphicsQuality(null), false);
  });

  it('cycles smoothly through ultra -> max -> medium -> low -> potato -> ultra', () => {
    assert.equal(getNextGraphicsQuality('ultra'), 'max');
    assert.equal(getNextGraphicsQuality('max'), 'medium');
    assert.equal(getNextGraphicsQuality('medium'), 'low');
    assert.equal(getNextGraphicsQuality('low'), 'potato');
    assert.equal(getNextGraphicsQuality('potato'), 'ultra');
  });

  it('scales particle counts accurately per tier and zeroes out in potato mode', () => {
    assert.equal(scaleParticleCount(20, 'ultra'), 30); // 1.5x
    assert.equal(scaleParticleCount(20, 'max'), 20); // 1.0x
    assert.equal(scaleParticleCount(20, 'medium'), 11); // 0.55x
    assert.equal(scaleParticleCount(20, 'low'), 5); // 0.25x
    assert.equal(scaleParticleCount(20, 'potato'), 0); // 0x
    assert.equal(scaleParticleCount(0, 'ultra'), 0);
  });

  it('scales shadowBlur per tier and eliminates it on low and potato', () => {
    assert.equal(scaleShadowBlur(16, 'ultra'), 20);
    assert.equal(scaleShadowBlur(16, 'max'), 16);
    assert.equal(scaleShadowBlur(16, 'medium'), 8);
    assert.equal(scaleShadowBlur(16, 'low'), 0);
    assert.equal(scaleShadowBlur(16, 'potato'), 0);
    assert.equal(scaleShadowBlur(0, 'ultra'), 0);
  });

  it('disables particles, glow, trails, shockwaves, craters, grid & blur in potato mode', () => {
    const potato = GRAPHICS_QUALITY_CONFIG.potato;
    assert.equal(potato.particleMultiplier, 0);
    assert.equal(potato.maxActiveParticles, 0);
    assert.equal(potato.allowGlow, false);
    assert.equal(potato.shadowBlurScale, 0);
    assert.equal(potato.allowAmbientParticles, false);
    assert.equal(potato.allowHitSparks, false);
    assert.equal(potato.allowTrails, false);
    assert.equal(potato.allowShockwaves, false);
    assert.equal(potato.allowArenaGrid, false);
    assert.equal(potato.maxWallCraters, 0);
    assert.equal(potato.maxAfterimages, 0);
    assert.equal(potato.maxDebrisItems, 0);
    assert.equal(potato.allowBackdropBlur, false);
    assert.equal(potato.imageSmoothing, false);

    assert.equal(shouldSpawnParticles('potato', 'hit'), false);
    assert.equal(shouldSpawnParticles('potato', 'ambient'), false);
    assert.equal(shouldSpawnParticles('potato', 'trail'), false);
  });

  it('disables ambient, trails, grid & blur in low mode while keeping sparse grid in medium', () => {
    assert.equal(shouldSpawnParticles('low', 'hit'), true);
    assert.equal(shouldSpawnParticles('low', 'ambient'), false);
    assert.equal(shouldSpawnParticles('low', 'trail'), false);
    assert.equal(GRAPHICS_QUALITY_CONFIG.low.allowGlow, false);
    assert.equal(GRAPHICS_QUALITY_CONFIG.low.allowArenaGrid, false);
    assert.equal(GRAPHICS_QUALITY_CONFIG.low.allowBackdropBlur, false);
    assert.equal(GRAPHICS_QUALITY_CONFIG.low.maxAfterimages, 0);

    assert.equal(GRAPHICS_QUALITY_CONFIG.medium.allowArenaGrid, true);
    assert.equal(GRAPHICS_QUALITY_CONFIG.medium.gridStepPx, 240);
    assert.equal(GRAPHICS_QUALITY_CONFIG.medium.fastParticleRects, true);

    assert.equal(shouldSpawnParticles('medium', 'ambient'), true);
    assert.equal(shouldSpawnParticles('max', 'trail'), true);
    assert.equal(shouldSpawnParticles('ultra', 'ambient'), true);
  });

  it('thins newly added raw particle bursts in-place without shrinking pre-existing particles', () => {
    const existing = Array.from({ length: 10 }, (_, idx) => ({ id: `old-${idx}` }));
    const burst = Array.from({ length: 20 }, (_, idx) => ({ id: `new-${idx}` }));

    const medArr = [...existing, ...burst];
    thinAddedParticles(medArr, existing.length, 'medium');
    assert.equal(medArr.length, 10 + 11); // 55% of 20 newly pushed = 11 kept
    assert.equal(medArr[9].id, 'old-9');

    const lowArr = [...existing, ...burst];
    thinAddedParticles(lowArr, existing.length, 'low');
    assert.equal(lowArr.length, 10 + 5); // 25% of 20 newly pushed = 5 kept

    const potatoArr = [...existing, ...burst];
    thinAddedParticles(potatoArr, existing.length, 'potato');
    assert.equal(potatoArr.length, 0);
  });

  it('caps visual arrays in-place via applyArrayCapInPlace', () => {
    const arr = [1, 2, 3, 4, 5];
    assert.equal(applyArrayCapInPlace(arr, 10), 0);
    assert.deepEqual(arr, [1, 2, 3, 4, 5]);

    assert.equal(applyArrayCapInPlace(arr, 3), 2);
    assert.deepEqual(arr, [3, 4, 5]);

    assert.equal(applyArrayCapInPlace(arr, 0), 3);
    assert.deepEqual(arr, []);
  });

  it('persists and loads quality tier including legacy fallback via localStorage', () => {
    const store = new Map<string, string>();
    const prevStorage = (globalThis as Record<string, unknown>).localStorage;
    (globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    };

    try {
      assert.equal(loadGraphicsQuality(), 'max');

      store.set(LEGACY_LOW_QUALITY_STORAGE_KEY, 'true');
      assert.equal(loadGraphicsQuality(), 'low');

      saveGraphicsQuality('potato');
      assert.equal(store.get(GRAPHICS_QUALITY_STORAGE_KEY), 'potato');
      assert.equal(store.get(LEGACY_LOW_QUALITY_STORAGE_KEY), 'true');
      assert.equal(loadGraphicsQuality(), 'potato');

      saveGraphicsQuality('ultra');
      assert.equal(store.get(GRAPHICS_QUALITY_STORAGE_KEY), 'ultra');
      assert.equal(store.get(LEGACY_LOW_QUALITY_STORAGE_KEY), 'false');
      assert.equal(loadGraphicsQuality(), 'ultra');
    } finally {
      if (prevStorage === undefined) {
        delete (globalThis as Record<string, unknown>).localStorage;
      } else {
        (globalThis as Record<string, unknown>).localStorage = prevStorage;
      }
    }
  });
});

describe('Nova Playable Character & Combat Mechanics', () => {
  it('registers Nova in PLAYABLE_CHARACTERS, CHARACTER_LIST, and bot pools', () => {
    const nova = PLAYABLE_CHARACTERS.nova;
    assert.ok(nova, 'PLAYABLE_CHARACTERS.nova should exist');
    assert.equal(nova.id, 'nova');
    assert.equal(nova.name, 'Nova');
    assert.equal(nova.comboCount, 5);
    assert.ok(nova.ultimates.ult1);
    assert.ok(nova.ultimates.ult2);
    assert.ok(nova.ultimates.ult3);
    assert.ok(CHARACTER_LIST.some((c) => c.id === 'nova'));
    assert.ok(OPPONENT_CHARACTERS.some((c) => c.id === 'nova'));
    assert.ok(NEWER_BOT_CHARACTER_IDS.includes('nova'));
    assert.ok(ALL_BOT_CHARACTER_IDS.includes('nova'));
  });

  it('sets Nova max HP to 1250 and matches Nova constants', () => {
    assert.equal(NOVA_MAX_HP, 1250);
    assert.equal(computeFighterMaxHp('nova'), 1250);
    assert.equal(NOVA_SCALE, 1.14);
    assert.equal(NOVA_COMBO_MAX_HITS, 5);
    assert.equal(NOVA_COMBO_WINDOW_FRAMES, 75);
    assert.equal(NOVA_FAR_M1_COOLDOWN_FRAMES, 78);
  });

  it('marks all Nova offensive states as offensive actions and preserves flight momentum', () => {
    for (const st of [
      'far_m1_nova',
      'nova_ult1_blitz',
      'nova_ult2_laser',
      'nova_ult2_dive',
      'nova_ult3_starfall',
      'nova_ult3_crush',
    ]) {
      assert.equal(isOffensiveActionState(st), true, `${st} should be offensive`);
    }
    const flightVel = applyHorizontalFriction(20, 'nova_ult1_blitz', true);
    assert.ok(flightVel > 18);
  });

  it('calculates hit reactions for every Nova melee, uppercut, bolt, and ultimate hit', () => {
    const reactions = [
      'nova_hit_1',
      'nova_hit_2',
      'nova_hit_3',
      'nova_hit_4',
      'nova_hit_5',
      'nova_uppercut',
      'nova_far_bolt',
      'nova_ult1_hit',
      'nova_ult1_finish',
      'nova_ult2_beam',
      'nova_ult2_crush',
      'nova_ult3_star',
      'nova_ult3_cataclysm',
    ];
    for (const reaction of reactions) {
      const hit = calculateHitReaction(reaction, 1);
      assert.ok(hit.damage > 10, `${reaction} should deal Nova-tier damage (got ${hit.damage})`);
      assert.ok(hit.velX > 0, `${reaction} should knock away along fromDir=1`);
      assert.ok(
        hit.color === '#fde047' || hit.color === '#f472b6' || hit.color === '#ffffff',
        `${reaction} should use bright starlight palette`
      );
    }
    assert.equal(calculateHitReaction('nova_ult2_crush', 1).damage, 113);
    assert.equal(calculateHitReaction('nova_ult3_cataclysm', 1).damage, 103);
    assert.equal(calculateHitReaction('nova_ult1_finish', 1).damage, 82);
  });

  it('floats continuously in active states and lands when KO/knocked down', () => {
    const floorY = 600;
    const idleHover = computeNovaHoverY(floorY, 10, 'idle');
    assert.ok(idleHover.hoverOffset > 25);
    assert.ok(idleHover.targetY < floorY);

    const runHover = computeNovaHoverY(floorY, 10, 'run');
    assert.ok(runHover.hoverOffset > 30);
    assert.ok(runHover.targetY < floorY);

    const ultHover = computeNovaHoverY(floorY, 10, 'nova_ult2_laser');
    assert.ok(ultHover.hoverOffset > 140);
    assert.ok(ultHover.targetY < floorY - 140);

    for (const grounded of ['KO', 'hit_launch', 'stunned', 'wall_slam']) {
      const g = computeNovaHoverY(floorY, 10, grounded);
      assert.equal(g.hoverOffset, 0);
      assert.equal(g.targetY, floorY);
    }
  });

  it('computes angry expression, high eye flare, and Supergirl horizontal flight pose', () => {
    const baseAngles = {
      head: 0,
      body: 0,
      lArm: [0, 0] as [number, number],
      rArm: [0, 0] as [number, number],
      lLeg: [0, 0] as [number, number],
      rLeg: [0, 0] as [number, number],
    };

    const idlePose = computeNovaPose(12, 'idle', baseAngles);
    assert.ok(idlePose.angerLevel >= 1.0);
    assert.ok(idlePose.eyeFlare > 0.5);

    const runPose = computeNovaPose(12, 'run', baseAngles);
    assert.ok(runPose.bodyLean >= 0.5, 'Nova run pose should lean forward like Supergirl flight');
    assert.ok(runPose.capeBillow > 1.4);

    const ultPose = computeNovaPose(12, 'nova_ult2_laser', baseAngles);
    assert.equal(ultPose.angerLevel, 2.0);
    assert.ok(ultPose.eyeFlare >= 2.0);
    assert.equal(ultPose.smearKind, 'beam');
  });

  it('steps Star Bolts, Star Bursts, and Starfall Pillars cleanly', () => {
    const bolts = stepNovaStarBolts(
      [
        {
          id: 1,
          ownerIsPlayer: true,
          x: 200,
          y: 400,
          vx: 24,
          vy: 0,
          dir: 1,
          radius: 18,
          life: 1,
          hit: false,
        },
        {
          id: 2,
          ownerIsPlayer: true,
          x: 200,
          y: 400,
          vx: 24,
          vy: 0,
          dir: 1,
          radius: 18,
          life: 1,
          hit: true,
        },
      ],
      1,
      1280
    );
    assert.equal(bolts.length, 1);
    assert.equal(bolts[0].x, 224);

    const bursts = stepNovaStarBursts(
      [
        {
          id: 1,
          x: 300,
          y: 400,
          radius: 10,
          maxRadius: 100,
          life: 1,
          maxLife: 1,
          primaryColor: '#fde047',
          secondaryColor: '#f472b6',
          points: 8,
          rotation: 0,
        },
      ],
      1
    );
    assert.equal(bursts.length, 1);
    assert.ok(bursts[0].radius > 25);

    const pillars = stepNovaStarfallPillars(
      [
        {
          id: 1,
          x: 500,
          y: 100,
          groundY: 600,
          width: 48,
          life: 1,
          maxLife: 1,
          fallProgress: 0.2,
        },
      ],
      1
    );
    assert.equal(pillars.length, 1);
    assert.ok(pillars[0].fallProgress > 0.2);
  });
});
