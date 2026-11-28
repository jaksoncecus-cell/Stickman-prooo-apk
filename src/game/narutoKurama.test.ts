/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_LIST, PLAYABLE_CHARACTERS } from './characters.ts';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  isOffensiveActionState,
} from './combatRules.ts';
import {
  NARUTOKURAMA_COMBO_MAX_HITS,
  NARUTOKURAMA_MAX_HP,
  computeNarutoKuramaPose,
  createNarutoKuramaCutscene,
  stepNarutoKuramaBeam,
  stepNarutoKuramaChakraArms,
  stepNarutoKuramaCutscene,
  stepNarutoKuramaOrbs,
  type NarutoKuramaChakraArm,
  type NarutoKuramaOrb,
} from './narutoKuramaGraphics.ts';

test('Naruto Kurama Mode roster configuration, 5,000,000 cost, and 8 ultimates', () => {
  const char = PLAYABLE_CHARACTERS.narutokurama;
  assert.ok(char, 'narutokurama should exist in PLAYABLE_CHARACTERS');
  assert.equal(char.name, 'Naruto Kurama Mode');
  assert.equal(char.isFree, false);
  assert.equal(char.price, 5000000);
  assert.equal(char.comboCount, 6);
  assert.equal(NARUTOKURAMA_COMBO_MAX_HITS, 6);
  assert.equal(computeFighterMaxHp('narutokurama'), NARUTOKURAMA_MAX_HP);
  assert.equal(computeFighterMaxHp('narutokurama'), 1550);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'narutokurama'));

  assert.equal(char.ultimates.ult1.damage, 190);
  assert.equal(char.ultimates.ult2.damage, 215);
  assert.equal(char.ultimates.ult3?.damage, 240);
  assert.equal(char.ultimates.ult4?.damage, 270);
  assert.equal(char.ultimates.ult5?.damage, 300);
  assert.equal(char.ultimates.ult6?.damage, 330);
  assert.equal(char.ultimates.ult7?.damage, 370);
  assert.equal(char.ultimates.ult8?.damage, 450);
});

test('Naruto Kurama Mode offensive state classification & combat reaction damages match UI', () => {
  assert.equal(isOffensiveActionState('far_m1_narutokurama'), true);
  assert.equal(isOffensiveActionState('narutokurama_roar'), true);
  assert.equal(isOffensiveActionState('narutokurama_ult1_fang'), true);
  assert.equal(isOffensiveActionState('narutokurama_ult8_ashura'), true);
  assert.equal(isOffensiveActionState('idle'), false);

  // 6-hit base combo: 18 + 20 + 22 + 24 + 28 + 38 = 150
  const comboReactions = [
    'narutokurama_strike_1',
    'narutokurama_claw_2',
    'narutokurama_tail_3',
    'narutokurama_arm_4',
    'narutokurama_bomb_5',
    'narutokurama_finisher_6',
  ];
  const comboTotal = comboReactions.reduce(
    (sum, r) => sum + calculateHitReaction(r, 1).damage,
    0
  );
  assert.equal(comboTotal, 150);

  // Far M1 Golden Chakra Arm pulls defender inward (negative velX when facing right)
  const farArmHit = calculateHitReaction('narutokurama_far_arm', 1);
  assert.equal(farArmHit.damage, 30);
  assert.ok(farArmHit.velX < 0);

  const arm4Hit = calculateHitReaction('narutokurama_arm_4', 1);
  assert.equal(arm4Hit.damage, 24);
  assert.ok(arm4Hit.velX < 0);

  // Roar burst damage
  assert.equal(calculateHitReaction('narutokurama_roar', 1).damage, 36);
});

test('Naruto Kurama Mode pose evolution across Stages 1-4', () => {
  const zeroAngles = {
    head: 0,
    body: 0,
    lArm: [0, 0] as [number, number],
    rArm: [0, 0] as [number, number],
    lLeg: [0, 0] as [number, number],
    rLeg: [0, 0] as [number, number],
  };

  const s1 = computeNarutoKuramaPose(10, 'idle', zeroAngles, 1);
  const s2 = computeNarutoKuramaPose(10, 'idle', zeroAngles, 2);
  const s3 = computeNarutoKuramaPose(10, 'idle', zeroAngles, 3);
  const s4 = computeNarutoKuramaPose(10, 'idle', zeroAngles, 4);

  assert.equal(s1.visibleTails, 3);
  assert.equal(s2.visibleTails, 6);
  assert.equal(s3.visibleTails, 9);
  assert.equal(s4.visibleTails, 9);
  assert.equal(s1.showTruthSeekers, false);
  assert.equal(s3.showTruthSeekers, false);
  assert.equal(s4.showTruthSeekers, true);
  assert.ok(s4.auraIntensity > s1.auraIntensity);
});

test('Naruto Kurama Mode cinematic cutscenes step to exact ultimate damage totals', () => {
  const cases: Array<{
    kind:
      | 'colossus_smash'
      | 'sage_rasenshuriken'
      | 'truthseeker_barrage'
      | 'twin_cataclysm'
      | 'ashura_six_paths';
    expectedDamage: number;
    expectedStage: number;
  }> = [
    { kind: 'colossus_smash', expectedDamage: 270, expectedStage: 3 },
    { kind: 'sage_rasenshuriken', expectedDamage: 300, expectedStage: 3 },
    { kind: 'truthseeker_barrage', expectedDamage: 330, expectedStage: 4 },
    { kind: 'twin_cataclysm', expectedDamage: 370, expectedStage: 4 },
    { kind: 'ashura_six_paths', expectedDamage: 450, expectedStage: 4 },
  ];

  for (const tc of cases) {
    let cs = createNarutoKuramaCutscene({
      kind: tc.kind,
      casterIsPlayer: true,
      casterX: 400,
      casterY: 420,
      targetX: 600,
      floorY: 420,
      dir: 1,
    });
    assert.equal(cs.stage, tc.expectedStage);

    let totalDamage = 0;
    let guard = 0;
    while (cs.active && guard < 300) {
      const res = stepNarutoKuramaCutscene(cs, 1);
      cs = res.state;
      for (const ev of res.events) {
        totalDamage += calculateHitReaction(ev.reactionType, 1).damage;
      }
      guard++;
    }
    assert.equal(cs.active, false);
    assert.equal(totalDamage, tc.expectedDamage, `${tc.kind} should deal ${tc.expectedDamage}`);
  }
});

test('Naruto Kurama Mode chakra arm, orb, and beam steppers advance and expire cleanly', () => {
  let arms: NarutoKuramaChakraArm[] = [
    {
      id: 1,
      ownerIsPlayer: true,
      x: 300,
      y: 350,
      dir: 1,
      reach: 12,
      maxReach: 200,
      speed: 40,
      phase: 'extend',
      life: 24,
      maxLife: 24,
      hit: false,
      thickness: 14,
    },
  ];
  for (let i = 0; i < 6; i++) arms = stepNarutoKuramaChakraArms(arms, 1);
  assert.equal(arms.length, 1);
  assert.equal(arms[0].phase, 'retract');
  for (let i = 0; i < 25; i++) arms = stepNarutoKuramaChakraArms(arms, 1);
  assert.equal(arms.length, 0);

  let orbs: NarutoKuramaOrb[] = [
    {
      id: 2,
      ownerIsPlayer: true,
      x: 100,
      y: 300,
      vx: 15,
      vy: 0,
      radius: 24,
      kind: 'bijuudama',
      rotation: 0,
      life: 3,
      maxLife: 3,
      hitConfirmed: false,
    },
  ];
  orbs = stepNarutoKuramaOrbs(orbs, 1);
  assert.equal(orbs[0].x, 115);
  orbs = stepNarutoKuramaOrbs(orbs, 5);
  assert.equal(orbs.length, 0);

  let beam = stepNarutoKuramaBeam(
    {
      ownerIsPlayer: true,
      x: 300,
      y: 360,
      dir: 1,
      coreRadius: 30,
      length: 0,
      width: 60,
      phase: 'fire',
      life: 10,
      maxLife: 10,
    },
    2
  );
  assert.ok(beam);
  assert.equal(beam!.length, 160);
  beam = stepNarutoKuramaBeam(beam, 10);
  assert.equal(beam, null);
});
