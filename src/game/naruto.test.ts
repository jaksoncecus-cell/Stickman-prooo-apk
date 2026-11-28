import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_CHARACTERS, CHARACTER_LIST } from './characters';
import {
  applyHorizontalFriction,
  calculateHitReaction,
  computeFighterMaxHp,
  isOffensiveActionState,
} from './combatRules';
import { OPPONENT_CHARACTERS } from './ranks';
import {
  NARUTO_COMBO_MAX_HITS,
  NARUTO_MAX_HP,
  computeNarutoPose,
  stepNarutoBijuudamaBeam,
  stepNarutoClones,
  stepNarutoKunai,
  stepNarutoRasenshurikens,
  stepNarutoSmokePuffs,
} from './narutoGraphics';

test('Naruto roster, stats, HP tier, and bot opponent registration', () => {
  const naruto = PLAYABLE_CHARACTERS.naruto;
  assert.ok(naruto);
  assert.equal(naruto.id, 'naruto');
  assert.equal(naruto.name, 'Naruto');
  assert.equal(naruto.comboCount, NARUTO_COMBO_MAX_HITS);
  assert.equal(computeFighterMaxHp('naruto'), NARUTO_MAX_HP);
  assert.equal(computeFighterMaxHp('naruto'), 1250);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'naruto'));
  assert.ok(naruto.ultimates.ult1);
  assert.ok(naruto.ultimates.ult2);
  assert.ok(naruto.ultimates.ult3);
  assert.ok(naruto.ultimates.ult4);
  assert.ok(OPPONENT_CHARACTERS.some((o) => o.id === 'naruto'));
});

test('Naruto hit reactions match 5-hit combo and 4 ultimate damage totals', () => {
  const m1Total =
    calculateHitReaction('naruto_taijutsu_1', 1).damage +
    calculateHitReaction('naruto_taijutsu_2', 1).damage +
    calculateHitReaction('naruto_clone_assist_3', 1).damage +
    calculateHitReaction('naruto_taijutsu_4', 1).damage +
    calculateHitReaction('naruto_rasengan_finisher_5', 1).damage;
  assert.equal(m1Total, 108);

  assert.equal(calculateHitReaction('naruto_uppercut', 1).damage, 28);
  assert.equal(calculateHitReaction('naruto_kunai_far', 1).damage, 24);
  assert.equal(calculateHitReaction('naruto_clone_ambush', 1).damage, 24);

  const ult1Total =
    calculateHitReaction('naruto_rasengan_tick', 1).damage * 3 +
    calculateHitReaction('naruto_rasengan_blast', 1).damage;
  assert.equal(ult1Total, 160);

  const ult2Total =
    calculateHitReaction('naruto_barrage_hit', 1).damage * 5 +
    calculateHitReaction('naruto_barrage_slam', 1).damage;
  assert.equal(ult2Total, 180);

  const ult3Total =
    calculateHitReaction('naruto_rasenshuriken_tick', 1).damage * 4 +
    calculateHitReaction('naruto_rasenshuriken_burst', 1).damage;
  assert.equal(ult3Total, 205);

  const ult4Total =
    calculateHitReaction('naruto_bijuudama_tick', 1).damage * 3 +
    calculateHitReaction('naruto_bijuudama_blast', 1).damage;
  assert.equal(ult4Total, 240);
});

test('Naruto offensive states and horizontal friction behave properly', () => {
  const narutoStates = [
    'far_m1_naruto',
    'naruto_clone_trap',
    'naruto_ult1_rasengan',
    'naruto_ult2_barrage',
    'naruto_ult3_rasenshuriken',
    'naruto_ult4_kurama',
  ];
  for (const state of narutoStates) {
    assert.equal(isOffensiveActionState(state), true, `${state} should be offensive`);
    const nextVx = applyHorizontalFriction(10, state, false);
    assert.ok(nextVx > 9.0 && nextVx < 10, `${state} should apply 0.94 momentum decay`);
  }
});

test('Naruto procedural poses reflect run, Rasengan, Sage Mode, and Kurama cloak', () => {
  const zeroAngles = {
    head: 0,
    body: 0,
    lArm: [0, 0] as [number, number],
    rArm: [0, 0] as [number, number],
    lLeg: [0, 0] as [number, number],
    rLeg: [0, 0] as [number, number],
  };

  const runPose = computeNarutoPose(10, 'run', zeroAngles);
  assert.ok(runPose.bodyLean > 0.5);
  assert.ok(runPose.fArmRaise < -1.4);

  const finisherPose = computeNarutoPose(6, 'punch_5', zeroAngles);
  assert.equal(finisherPose.mode, 'rasengan');
  assert.equal(finisherPose.holdingRasengan, true);

  const sageWindup = computeNarutoPose(10, 'naruto_ult3_rasenshuriken', zeroAngles);
  assert.equal(sageWindup.mode, 'sage');
  assert.equal(sageWindup.holdingRasenshuriken, true);

  const sageThrown = computeNarutoPose(28, 'naruto_ult3_rasenshuriken', zeroAngles);
  assert.equal(sageThrown.mode, 'sage');
  assert.equal(sageThrown.holdingRasenshuriken, false);

  const kuramaPose = computeNarutoPose(32, 'naruto_ult4_kurama', zeroAngles);
  assert.equal(kuramaPose.mode, 'kurama');
  assert.equal(kuramaPose.smearKind, 'bijuudama');
});

test('Naruto world VFX steppers update kunai, clones, smoke, rasenshuriken, and bijuudama', () => {
  const kunai = stepNarutoKunai(
    [
      {
        id: 1,
        ownerIsPlayer: true,
        x: 200,
        y: 300,
        vx: 20,
        vy: 0,
        dir: 1,
        radius: 22,
        rotation: 0,
        isDemonShuriken: true,
        life: 1.5,
        hit: false,
      },
    ],
    1,
    1200
  );
  assert.equal(kunai.length, 1);
  assert.equal(kunai[0].x, 220);
  assert.ok(kunai[0].rotation > 0);

  const clones = stepNarutoClones(
    [
      {
        id: 2,
        ownerIsPlayer: true,
        kind: 'trap',
        x: 200,
        y: 400,
        vx: 0,
        vy: 0,
        dir: 1,
        life: 100,
        maxLife: 100,
        frame: 0,
        poseState: 'idle',
        hasStruck: false,
      },
    ],
    1,
    1200,
    450,
    400
  );
  assert.equal(clones.length, 1);
  assert.equal(clones[0].poseState, 'run');
  assert.ok(clones[0].x > 200);

  const smoke = stepNarutoSmokePuffs(
    [{ id: 3, x: 200, y: 350, radius: 10, maxRadius: 50, life: 1.0, maxLife: 1.0, color: '#fff' }],
    1
  );
  assert.equal(smoke.length, 1);
  assert.ok(smoke[0].radius > 10);

  const expandedRs = stepNarutoRasenshurikens(
    [
      {
        id: 4,
        ownerIsPlayer: true,
        x: 400,
        y: 320,
        vx: 21,
        dir: 1,
        radius: 34,
        domeRadius: 34,
        maxDomeRadius: 195,
        expanded: true,
        rotation: 0,
        life: 100,
        maxLife: 100,
        ticksLeft: 5,
        tickTimer: 5,
      },
    ],
    1,
    1200
  );
  assert.equal(expandedRs[0].x, 400);
  assert.equal(expandedRs[0].domeRadius, 50);
  assert.equal(expandedRs[0].tickTimer, 4);

  const beam = stepNarutoBijuudamaBeam(
    {
      ownerIsPlayer: true,
      x: 250,
      y: 320,
      dir: 1,
      orbRadius: 40,
      beamLength: 100,
      beamWidth: 96,
      phase: 'fire',
      life: 40,
      maxLife: 40,
    },
    1
  );
  assert.ok(beam);
  assert.equal(beam.beamLength, 225);
  assert.equal(beam.life, 39);
});
