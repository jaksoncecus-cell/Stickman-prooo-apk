import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLAYABLE_CHARACTERS,
  CHARACTER_LIST,
  isFullBodyGroundedCharacter,
  getStickmanGroundHipOffset,
} from './characters';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  applyHorizontalFriction,
  isOffensiveActionState,
  isCinematicUltState,
} from './combatRules';
import {
  ALL_BOT_CHARACTER_IDS,
  POWERHOUSE_BOT_CHARACTER_IDS,
  getCharacterMaxComboHits,
  getCharacterKillComboUlt,
} from './ranks';
import { getFighterPresentation, getUltimateCount } from './uiPresentation';
import {
  MONKEYKING2_MAX_HP,
  MONKEYKING2_COMBO_MAX_HITS,
  MONKEYKING2_TRANSFORM_DURATION_FRAMES,
  MONKEYKING2_TRANSFORM_COOLDOWN_FRAMES,
  canActivateMonkeyKing2Transform,
  stepMonkeyKing2TransformTimers,
  getMonkeyKing2TransformDamageMultiplier,
  createMonkeyKing2CosmicCutscene,
  stepMonkeyKing2CosmicCutscene,
  stepMonkeyKing2StaffProjectile,
  stepMonkeyKing2AcroClone,
  computeMonkeyKing2Pose,
} from './monkeyKing2Graphics';

test('Monkey King 2 character profile is stronger than Monkey King with 5 ultimates and full-body grounding', () => {
  const mk1 = PLAYABLE_CHARACTERS.monkeyking;
  const mk2 = PLAYABLE_CHARACTERS.monkeyking2;
  assert.ok(mk2, 'monkeyking2 should exist in PLAYABLE_CHARACTERS');
  assert.equal(mk2.name, 'Monkey King 2');
  assert.equal(mk2.comboCount, 6);

  // Five ultimates configured
  assert.ok(mk2.ultimates.ult1);
  assert.ok(mk2.ultimates.ult2);
  assert.ok(mk2.ultimates.ult3);
  assert.ok(mk2.ultimates.ult4);
  assert.ok(mk2.ultimates.ult5);

  // Stronger than Monkey King across HP and stats
  assert.ok(computeFighterMaxHp('monkeyking2') > computeFighterMaxHp('monkeyking'));
  assert.equal(computeFighterMaxHp('monkeyking2'), MONKEYKING2_MAX_HP);
  assert.ok(mk2.stats.power >= mk1.stats.power);
  assert.ok(mk2.stats.speed >= mk1.stats.speed);
  assert.ok(mk2.stats.combos >= mk1.stats.combos);
  assert.ok(mk2.stats.range >= mk1.stats.range);

  // Listed right after Monkey King in roster & full-body grounded
  const mk1Idx = CHARACTER_LIST.findIndex((c) => c.id === 'monkeyking');
  const mk2Idx = CHARACTER_LIST.findIndex((c) => c.id === 'monkeyking2');
  assert.ok(mk1Idx >= 0 && mk2Idx === mk1Idx + 1);
  assert.equal(isFullBodyGroundedCharacter('monkeyking2'), true);
  assert.equal(getStickmanGroundHipOffset('monkeyking2'), 0);
});

test('Monkey King 2 combat rules, hit reactions, friction, and offensive flags behave consistently', () => {
  const reactionTypes = [
    'monkeyking2_acro_1',
    'monkeyking2_acro_2',
    'monkeyking2_acro_3',
    'monkeyking2_acro_4',
    'monkeyking2_acro_5',
    'monkeyking2_acro_6',
    'monkeyking2_uppercut',
    'monkeyking2_far_lance',
    'monkeyking2_acro_dive',
    'monkeyking2_transform_burst',
    'monkeyking2_ult1_spin',
    'monkeyking2_ult1_slam',
    'monkeyking2_ult2_clone',
    'monkeyking2_ult2_finish',
    'monkeyking2_ult3_sweep',
    'monkeyking2_ult3_pillar',
    'monkeyking2_ult4_lotus',
    'monkeyking2_ult4_detonate',
    'monkeyking2_ult5_tick',
    'monkeyking2_ult5_cataclysm',
  ];

  for (const rt of reactionTypes) {
    const res = calculateHitReaction(rt, 1);
    assert.ok(res.damage > 0, `${rt} must deal positive damage`);
    assert.ok(res.velX > 0, `${rt} must knock back in direction`);
  }

  // Finisher hits deal more damage than opener jabs
  assert.ok(calculateHitReaction('monkeyking2_acro_6', 1).damage > calculateHitReaction('monkeyking2_acro_1', 1).damage);
  assert.ok(calculateHitReaction('monkeyking2_ult5_cataclysm', 1).damage > calculateHitReaction('monkeyking2_ult1_slam', 1).damage);

  // Offensive and cinematic ult state detection
  assert.equal(isOffensiveActionState('far_m1_monkeyking2'), true);
  assert.equal(isOffensiveActionState('monkeyking2_acro_dive'), true);
  assert.equal(isOffensiveActionState('monkeyking2_ult3_pillar'), true);
  assert.equal(isCinematicUltState('monkeyking2_ult5_cataclysm'), true);
  assert.equal(isCinematicUltState('monkeyking2_acro_dive'), false);

  // Horizontal friction preserves dive/ult glide momentum (0.94 decay instead of stopping)
  assert.equal(applyHorizontalFriction(20, 'monkeyking2_acro_dive', false), 20 * 0.94);
  assert.equal(applyHorizontalFriction(18, 'far_m1_monkeyking2', false), 18 * 0.94);
  assert.equal(applyHorizontalFriction(18, 'idle', false), 18 * 0.22);
});

test('Monkey King 2 ranks and UI presentation metadata match 5 ultimates and 6-hit combos', () => {
  assert.ok(ALL_BOT_CHARACTER_IDS.includes('monkeyking2'));
  assert.ok(POWERHOUSE_BOT_CHARACTER_IDS.includes('monkeyking2'));
  assert.equal(getCharacterMaxComboHits('monkeyking2'), MONKEYKING2_COMBO_MAX_HITS);
  assert.equal(getCharacterKillComboUlt('monkeyking2'), 'ultimate_5');

  const pres = getFighterPresentation('monkeyking2');
  const mk2 = PLAYABLE_CHARACTERS.monkeyking2;
  assert.equal(pres.code, 'SAGE2');
  assert.equal(getUltimateCount(mk2), 5);
});

test('Monkey King 2 Celestial Sage transformation lifecycle and damage multiplier', () => {
  assert.equal(canActivateMonkeyKing2Transform(0, 0), true);
  assert.equal(canActivateMonkeyKing2Transform(100, 0), false);
  assert.equal(canActivateMonkeyKing2Transform(0, 45), false);

  assert.equal(getMonkeyKing2TransformDamageMultiplier(false), 1.0);
  assert.equal(getMonkeyKing2TransformDamageMultiplier(true), 1.25);

  // Countdown until expiry triggers cooldown
  const mid = stepMonkeyKing2TransformTimers(10, 0, 4);
  assert.equal(mid.transformTimer, 6);
  assert.equal(mid.transformCooldown, 0);
  assert.equal(mid.justEnded, false);

  const ended = stepMonkeyKing2TransformTimers(3, 0, 5);
  assert.equal(ended.transformTimer, 0);
  assert.equal(ended.justEnded, true);
  assert.equal(ended.transformCooldown, MONKEYKING2_TRANSFORM_COOLDOWN_FRAMES);

  const cooling = stepMonkeyKing2TransformTimers(0, 120, 30);
  assert.equal(cooling.transformCooldown, 90);
  assert.equal(cooling.justEnded, false);
  assert.ok(MONKEYKING2_TRANSFORM_DURATION_FRAMES > MONKEYKING2_TRANSFORM_COOLDOWN_FRAMES);
});

test('Monkey King 2 aerobatic poses, projectiles, clones, and cosmic ult 5 cutscene step cleanly', () => {
  const baseAngles = {
    head: 0,
    body: 0,
    lArm: [0, 0] as [number, number],
    rArm: [0, 0] as [number, number],
    lLeg: [0, 0] as [number, number],
    rLeg: [0, 0] as [number, number],
  };

  // Aerobatic poses spin/invert body and show Nimbus cloud
  const handstand = computeMonkeyKing2Pose(6, 'punch_3', baseAngles, false);
  assert.ok(Math.abs(handstand.bodySpinRad) > 2.5, 'punch_3 should perform inverted handstand split');
  assert.equal(handstand.showNimbusUnderFeet, true);

  const backflip = computeMonkeyKing2Pose(7, 'punch_5', baseAngles, false);
  assert.ok(backflip.hoverY > 30);
  assert.equal(backflip.smearKind, 'flip_arc');

  const transformedIdle = computeMonkeyKing2Pose(10, 'idle', baseAngles, true);
  const normalIdle = computeMonkeyKing2Pose(10, 'idle', baseAngles, false);
  assert.ok(transformedIdle.staffLength > normalIdle.staffLength);
  assert.equal(transformedIdle.showNimbusUnderFeet, true);

  // Nimbus disc projectile travels and hits opponent
  const discRes = stepMonkeyKing2StaffProjectile(
    {
      id: 1,
      ownerIsPlayer: true,
      kind: 'nimbus_disc',
      x: 400,
      y: 300,
      vx: 20,
      vy: 0,
      dir: 1,
      rotation: 0,
      length: 130,
      thickness: 8,
      life: 1,
      maxLife: 1,
      hasHit: false,
      damageReaction: 'monkeyking2_far_lance',
      isTransformed: true,
    },
    415,
    350,
    1200,
    500,
    1
  );
  assert.equal(discRes.hitTriggered, true);
  assert.equal(discRes.proj.hasHit, true);

  // Acro clone advances & spins
  const cloneRes = stepMonkeyKing2AcroClone(
    {
      id: 2,
      ownerIsPlayer: true,
      x: 100,
      y: 200,
      vx: 12,
      vy: -1,
      dir: 1,
      spinAngle: 0,
      life: 10,
      maxLife: 10,
      isTransformed: false,
    },
    1
  );
  assert.equal(cloneRes.clone.x, 112);
  assert.ok(cloneRes.clone.spinAngle > 0);
  assert.equal(cloneRes.active, true);

  // Cosmic Ult 5 Cutscene triggers 5 ticks + 1 cataclysm finish and finishes cleanly
  let cs = createMonkeyKing2CosmicCutscene({
    casterIsPlayer: true,
    casterX: 200,
    casterY: 400,
    targetX: 600,
    floorY: 400,
    dir: 1,
  });
  let ticks = 0;
  let finishes = 0;
  for (let i = 0; i < 200 && cs.active; i++) {
    const step = stepMonkeyKing2CosmicCutscene(cs, 1);
    for (const ev of step.events) {
      if (ev.type === 'hit_tick') ticks++;
      if (ev.type === 'hit_finish') finishes++;
    }
    cs = step.state;
  }
  assert.equal(ticks, 5);
  assert.equal(finishes, 1);
  assert.equal(cs.active, false);
});
