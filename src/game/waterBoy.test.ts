/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLAYABLE_CHARACTERS,
  CHARACTER_LIST,
} from './characters.ts';
import {
  WATERBOY_SCALE,
  WATERBOY_MAX_HP,
  WATERBOY_COMBO_MAX_HITS,
  WATERBOY_COMBO_WINDOW_FRAMES,
  WATERBOY_FAR_M1_COOLDOWN_FRAMES,
  computeWaterBoyPose,
  stepWaterBoyBolts,
  stepWaterBoySplashBursts,
  stepWaterBoyGeysers,
  stepWaterBoyWave,
  stepWaterBoyWhirlpool,
} from './waterBoyGraphics.ts';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  applyHorizontalFriction,
  isOffensiveActionState,
  WATERBOY_FAR_M1_COOLDOWN_FRAMES as RULES_FAR_M1_CD,
} from './combatRules.ts';
import {
  OPPONENT_CHARACTERS,
  NEWER_BOT_CHARACTER_IDS,
  ALL_BOT_CHARACTER_IDS,
} from './ranks.ts';

const ZERO_ANGLES = {
  head: 0,
  body: 0,
  lArm: [0, 0] as [number, number],
  rArm: [0, 0] as [number, number],
  lLeg: [0, 0] as [number, number],
  rLeg: [0, 0] as [number, number],
};

test('Water Boy roster and rank pool configuration', () => {
  const wb = PLAYABLE_CHARACTERS.waterboy;
  assert.ok(wb, 'waterboy should exist in PLAYABLE_CHARACTERS');
  assert.equal(wb.id, 'waterboy');
  assert.equal(wb.name, 'Water Boy');
  assert.equal(wb.category, 'elemental');
  assert.equal(wb.comboCount, 5);
  assert.equal(wb.price, 700000);
  assert.equal(wb.isFree, false);
  assert.equal(wb.ultimates.ult1.damage, 155);
  assert.equal(wb.ultimates.ult2.damage, 175);
  assert.ok(wb.ultimates.ult3);
  assert.equal(wb.ultimates.ult3.damage, 196);

  assert.ok(CHARACTER_LIST.some((c) => c.id === 'waterboy'));
  assert.ok(OPPONENT_CHARACTERS.some((c) => c.id === 'waterboy'));
  assert.ok(NEWER_BOT_CHARACTER_IDS.includes('waterboy'));
  assert.ok(ALL_BOT_CHARACTER_IDS.includes('waterboy'));
});

test('Water Boy combat rules, HP, friction, and hit reactions match ult & combo totals', () => {
  assert.equal(computeFighterMaxHp('waterboy'), WATERBOY_MAX_HP);
  assert.equal(WATERBOY_MAX_HP, 1200);
  assert.equal(WATERBOY_SCALE, 1.12);
  assert.equal(WATERBOY_COMBO_MAX_HITS, 5);
  assert.equal(WATERBOY_COMBO_WINDOW_FRAMES, 78);
  assert.equal(WATERBOY_FAR_M1_COOLDOWN_FRAMES, RULES_FAR_M1_CD);
  assert.equal(RULES_FAR_M1_CD, 72);

  // 5-hit combo sum: 14 + 17 + 21 + 25 + 34 = 111
  const m1Total =
    calculateHitReaction('waterboy_hit_1', 1).damage +
    calculateHitReaction('waterboy_hit_2', 1).damage +
    calculateHitReaction('waterboy_hit_3', 1).damage +
    calculateHitReaction('waterboy_hit_4', 1).damage +
    calculateHitReaction('waterboy_hit_5', 1).damage;
  assert.equal(m1Total, 111);

  assert.equal(calculateHitReaction('waterboy_uppercut', 1).damage, 28);
  assert.equal(calculateHitReaction('waterboy_uppercut', 1).velY, -34);
  assert.equal(calculateHitReaction('waterboy_far_bolt', -1).damage, 24);
  assert.equal(calculateHitReaction('waterboy_far_bolt', -1).velX, -22);

  // Ult 1: 3x25 + 80 = 155
  const ult1Total =
    calculateHitReaction('waterboy_ult1_surge', 1).damage * 3 +
    calculateHitReaction('waterboy_ult1_slam', 1).damage;
  assert.equal(ult1Total, 155);

  // Ult 2: 4x22 + 87 = 175
  const ult2Total =
    calculateHitReaction('waterboy_ult2_spin', 1).damage * 4 +
    calculateHitReaction('waterboy_ult2_eruption', 1).damage;
  assert.equal(ult2Total, 175);

  // Ult 3: 3x26 + 118 = 196
  const ult3Total =
    calculateHitReaction('waterboy_ult3_geyser', 1).damage * 3 +
    calculateHitReaction('waterboy_ult3_tsunami', 1).damage;
  assert.equal(ult3Total, 196);

  // Offensive detection & glide friction
  for (const st of [
    'far_m1_waterboy',
    'waterboy_ult1_wave',
    'waterboy_ult2_vortex',
    'waterboy_ult3_rain',
    'waterboy_ult3_crash',
  ]) {
    assert.equal(isOffensiveActionState(st), true, `${st} should be offensive`);
    assert.ok(
      Math.abs(applyHorizontalFriction(20, st, false) - 20 * 0.94) < 1e-6,
      `${st} should use slide friction`
    );
  }
});

test('Water Boy pose calculations handle all combat states cleanly', () => {
  const states = [
    'idle',
    'run',
    'dash',
    'punch_1',
    'punch_2',
    'punch_3',
    'punch_4',
    'punch_5',
    'uppercut',
    'far_m1_waterboy',
    'waterboy_ult1_wave',
    'waterboy_ult2_vortex',
    'waterboy_ult3_rain',
    'waterboy_ult3_crash',
    'KO',
  ];
  for (const state of states) {
    const pose = computeWaterBoyPose(8, state, ZERO_ANGLES);
    assert.ok(Number.isFinite(pose.bodyLean), `${state} bodyLean should be finite`);
    assert.ok(Number.isFinite(pose.hydroCharge), `${state} hydroCharge should be finite`);
  }
  assert.equal(computeWaterBoyPose(6, 'uppercut', ZERO_ANGLES).smearKind, 'geyser');
  assert.equal(computeWaterBoyPose(6, 'punch_5', ZERO_ANGLES).smearKind, 'tsunami');
  assert.equal(computeWaterBoyPose(6, 'far_m1_waterboy', ZERO_ANGLES).smearKind, 'bolt');
});

test('Water Boy world VFX steppers advance and expire accurately', () => {
  const bolts = stepWaterBoyBolts(
    [
      { id: 1, ownerIsPlayer: true, x: 200, y: 300, vx: 20, vy: 0, dir: 1, radius: 18, life: 1, hit: false },
      { id: 2, ownerIsPlayer: true, x: 950, y: 300, vx: 20, vy: 0, dir: 1, radius: 18, life: 1, hit: false },
    ],
    1,
    800
  );
  assert.equal(bolts.length, 1);
  assert.equal(bolts[0].x, 220);

  const bursts = stepWaterBoySplashBursts(
    [
      {
        id: 1,
        x: 100,
        y: 200,
        radius: 10,
        maxRadius: 100,
        life: 0.5,
        maxLife: 1.0,
        primaryColor: '#0ea5e9',
        secondaryColor: '#67e8f9',
        droplets: 8,
        rotation: 0,
      },
    ],
    1
  );
  assert.equal(bursts.length, 1);
  assert.ok(bursts[0].radius > 10);

  const geysers = stepWaterBoyGeysers(
    [{ id: 1, x: 200, groundY: 400, width: 64, maxHeight: 240, riseProgress: 0.2, life: 0.5, maxLife: 1.0 }],
    1
  );
  assert.equal(geysers.length, 1);
  assert.ok(geysers[0].riseProgress > 0.2);

  const wave = stepWaterBoyWave(
    { ownerIsPlayer: true, x: 100, groundY: 400, vx: 15, dir: 1, width: 160, height: 150, life: 10, maxLife: 60, frame: 0 },
    1,
    800
  );
  assert.ok(wave);
  assert.equal(wave.x, 115);
  assert.equal(wave.life, 9);

  const whirlpool = stepWaterBoyWhirlpool(
    { ownerIsPlayer: true, x: 300, groundY: 400, radius: 80, height: 200, life: 10, maxLife: 60, spin: 0 },
    1
  );
  assert.ok(whirlpool);
  assert.equal(whirlpool.life, 9);
  assert.ok(whirlpool.spin > 0);
});
