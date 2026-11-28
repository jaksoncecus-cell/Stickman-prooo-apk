import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_CHARACTERS, CHARACTER_LIST } from './characters';
import {
  applyHorizontalFriction,
  calculateHitReaction,
  computeFighterMaxHp,
  isOffensiveActionState,
} from './combatRules';
import { OPPONENT_CHARACTERS, ALL_BOT_CHARACTER_IDS, NEWER_BOT_CHARACTER_IDS } from './ranks';
import {
  NARUTO_RAGE1_COMBO_MAX_HITS,
  NARUTO_RAGE1_MAX_HP,
  computeNarutoRage1Pose,
  stepNarutoRage1BeamWave,
  stepNarutoRage1ChakraArms,
  stepNarutoRage1RoarWaves,
  stepNarutoRage1SlashArcs,
} from './narutoRage1Graphics';

test('Naruto Rage One roster, 1,200,000 coin price, 1400 HP tier, and Ninja Storm ultimates', () => {
  const rage1 = PLAYABLE_CHARACTERS.narutorage1;
  const naruto = PLAYABLE_CHARACTERS.naruto;
  assert.ok(rage1);
  assert.equal(rage1.id, 'narutorage1');
  assert.equal(rage1.name, 'Naruto Rage One');
  assert.equal(rage1.price, 1200000);
  assert.equal(rage1.isFree, false);
  assert.ok(rage1.price > naruto.price);
  assert.ok(rage1.speed > naruto.speed);
  assert.ok(rage1.dashSpeed > naruto.dashSpeed);
  assert.equal(rage1.comboCount, NARUTO_RAGE1_COMBO_MAX_HITS);
  assert.equal(computeFighterMaxHp('narutorage1'), NARUTO_RAGE1_MAX_HP);
  assert.equal(computeFighterMaxHp('narutorage1'), 1400);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'narutorage1'));

  assert.equal(rage1.ultimates.ult1.name, 'Vermilion Rasengan');
  assert.equal(rage1.ultimates.ult2.name, 'Demon Fox Chakra Arm Slam');
  assert.equal(rage1.ultimates.ult3?.name, 'Nine-Tails Crawling Frenzy');
  assert.equal(rage1.ultimates.ult4?.name, 'Tailed Beast Rampage Roar');
  assert.ok(rage1.ultimates.ult1.damage > naruto.ultimates.ult1.damage);
  assert.ok(rage1.ultimates.ult2.damage > naruto.ultimates.ult2.damage);
  assert.ok((rage1.ultimates.ult3?.damage || 0) > (naruto.ultimates.ult3?.damage || 0));
  assert.ok((rage1.ultimates.ult4?.damage || 0) > (naruto.ultimates.ult4?.damage || 0));

  assert.ok(OPPONENT_CHARACTERS.some((o) => o.id === 'narutorage1'));
  assert.ok(NEWER_BOT_CHARACTER_IDS.includes('narutorage1'));
  assert.ok(ALL_BOT_CHARACTER_IDS.includes('narutorage1'));
});

test('Naruto Rage One hit reactions match 5-hit combo, pull grapple, roar, and 4 ultimates', () => {
  const m1Total =
    calculateHitReaction('narutorage1_claw_1', 1).damage +
    calculateHitReaction('narutorage1_claw_2', 1).damage +
    calculateHitReaction('narutorage1_arm_pull_3', 1).damage +
    calculateHitReaction('narutorage1_spin_4', 1).damage +
    calculateHitReaction('narutorage1_finisher_5', 1).damage;
  assert.equal(m1Total, 118);

  const armPull = calculateHitReaction('narutorage1_arm_pull_3', 1);
  assert.ok(armPull.velX < 0, 'Arm pull 3 should yank opponent toward attacker');

  const farArm = calculateHitReaction('narutorage1_far_arm', 1);
  assert.equal(farArm.damage, 26);
  assert.ok(farArm.velX < 0, 'Far M1 extendable chakra arm should pull target inward');

  assert.equal(calculateHitReaction('narutorage1_uppercut', 1).damage, 32);
  assert.equal(calculateHitReaction('narutorage1_roar', 1).damage, 30);

  const ult1Total =
    calculateHitReaction('narutorage1_vermilion_tick', 1).damage * 3 +
    calculateHitReaction('narutorage1_vermilion_blast', 1).damage;
  assert.equal(ult1Total, 185);

  const ult2Total =
    calculateHitReaction('narutorage1_armslam_whip', 1).damage * 4 +
    calculateHitReaction('narutorage1_armslam_crash', 1).damage;
  assert.equal(ult2Total, 210);

  const ult3Total =
    calculateHitReaction('narutorage1_frenzy_slash', 1).damage * 5 +
    calculateHitReaction('narutorage1_frenzy_finisher', 1).damage;
  assert.equal(ult3Total, 235);

  const ult4Total =
    calculateHitReaction('narutorage1_rampage_tick', 1).damage * 4 +
    calculateHitReaction('narutorage1_rampage_blast', 1).damage;
  assert.equal(ult4Total, 275);
});

test('Naruto Rage One offensive states and horizontal friction behave properly', () => {
  const rage1States = [
    'far_m1_narutorage1',
    'narutorage1_roar',
    'narutorage1_ult1_vermilion',
    'narutorage1_ult2_armslam',
    'narutorage1_ult3_frenzy',
    'narutorage1_ult4_rampage',
  ];
  for (const state of rage1States) {
    assert.equal(isOffensiveActionState(state), true, `${state} should be offensive`);
    const nextVx = applyHorizontalFriction(10, state, false);
    assert.ok(nextVx > 9.0 && nextVx < 10, `${state} should apply 0.94 momentum decay`);
  }
});

test('Naruto Rage One always crawls on all fours during walk/run, dash, and frenzy', () => {
  const zeroAngles = {
    head: 0,
    body: 0,
    lArm: [0, 0] as [number, number],
    rArm: [0, 0] as [number, number],
    lLeg: [0, 0] as [number, number],
    rLeg: [0, 0] as [number, number],
  };

  for (const crawlState of ['run', 'dash', 'narutorage1_ult3_frenzy']) {
    const pose = computeNarutoRage1Pose(12, crawlState, zeroAngles);
    assert.equal(pose.isCrawling, true, `${crawlState} must crawl on all fours`);
    assert.ok(pose.hipDrop >= 20, `${crawlState} should lower hips for quadruped crawl`);
    assert.ok(pose.bodyLean > 1.1, `${crawlState} spine should lean horizontally`);
  }

  const idlePose = computeNarutoRage1Pose(10, 'idle', zeroAngles);
  assert.equal(idlePose.isCrawling, false);
  assert.ok(idlePose.hipDrop > 10);

  const vermilionPose = computeNarutoRage1Pose(15, 'narutorage1_ult1_vermilion', zeroAngles);
  assert.equal(vermilionPose.holdingVermilionRasengan, true);

  const roarPose = computeNarutoRage1Pose(15, 'narutorage1_roar', zeroAngles);
  assert.equal(roarPose.roaring, true);
});

test('Naruto Rage One world VFX steppers advance and expire chakra arms, slash arcs, roar waves, and beam wave', () => {
  let arms = stepNarutoRage1ChakraArms(
    [
      {
        id: 1,
        ownerIsPlayer: true,
        x: 300,
        y: 400,
        targetX: 600,
        targetY: 400,
        dir: 1,
        reach: 120,
        maxReach: 250,
        speed: 40,
        phase: 'extend',
        life: 30,
        maxLife: 30,
        hit: false,
        pullTarget: true,
        thickness: 14,
      },
    ],
    1
  );
  assert.equal(arms.length, 1);
  assert.equal(arms[0].reach, 160);
  // Advance past maxReach -> switches to retract
  arms = stepNarutoRage1ChakraArms(arms, 4);
  assert.equal(arms[0].phase, 'retract');

  const arcs = stepNarutoRage1SlashArcs(
    [
      {
        id: 2,
        x: 400,
        y: 400,
        dir: 1,
        radius: 30,
        angle: 0,
        spread: 1.4,
        life: 1,
        maxLife: 1,
        style: 'claw',
      },
    ],
    1
  );
  assert.equal(arcs.length, 1);
  assert.ok(arcs[0].radius > 30);
  assert.ok(arcs[0].life < 1);

  const waves = stepNarutoRage1RoarWaves(
    [
      {
        id: 3,
        ownerIsPlayer: true,
        x: 400,
        y: 400,
        dir: 1,
        radius: 22,
        maxRadius: 190,
        life: 1,
        maxLife: 1,
        kind: 'roar',
      },
    ],
    1
  );
  assert.equal(waves.length, 1);
  assert.ok(waves[0].radius > 22);

  let beam = stepNarutoRage1BeamWave(
    {
      ownerIsPlayer: true,
      x: 300,
      y: 400,
      dir: 1,
      coreRadius: 20,
      length: 0,
      width: 120,
      phase: 'charge',
      life: 30,
      maxLife: 50,
    },
    2
  );
  assert.ok(beam);
  assert.ok(beam.coreRadius > 20);
  beam = stepNarutoRage1BeamWave({ ...beam, phase: 'fire' }, 2);
  assert.ok(beam);
  assert.ok(beam.length > 0);
  const expired = stepNarutoRage1BeamWave({ ...beam, life: 1 }, 2);
  assert.equal(expired, null);
});
