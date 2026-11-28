import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEGO_ABS_COLORS,
  LEGO_COMBO_MAX_HITS,
  LEGO_COMBO_STEPS,
  LEGO_COMBO_WINDOW_FRAMES,
  LEGO_MAN_MAX_HP,
  LEGO_MAN_SCALE,
  LEGO_UPPERCUT_SPEC,
  computeLegoManPose,
  createLegoAttackVisual,
  createLegoBrickBurst,
  createLegoConstructedWeapon,
  getLegoManComboStepSpec,
  stepLegoAttackVisuals,
  stepLegoBrickParticles,
  stepLegoConstructedWeapons,
} from './legoManGraphics';
import { PLAYABLE_CHARACTERS, CHARACTER_LIST, getUnlockedCharacters } from './characters';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  isOffensiveActionState,
} from './combatRules';
import { ALL_BOT_CHARACTER_IDS, OPPONENT_CHARACTERS } from './ranks';

test('Lego Man character config & roster registration enforce slow & heavy hit combos + 4 weapon-system ultimates', () => {
  const lego = PLAYABLE_CHARACTERS.legoman;
  assert.ok(lego, 'PLAYABLE_CHARACTERS.legoman must exist');
  assert.equal(lego.id, 'legoman');
  assert.equal(lego.name, 'Lego Man');
  assert.equal(lego.comboCount, LEGO_COMBO_MAX_HITS);
  assert.equal(lego.speed, 6.4);
  assert.equal(lego.dashSpeed, 25);
  assert.equal(lego.isFree, false);
  assert.equal(lego.price, 3100000);
  assert.ok(lego.ultimates.ult1);
  assert.ok(lego.ultimates.ult2);
  assert.ok(lego.ultimates.ult3);
  assert.ok(lego.ultimates.ult4);
  assert.equal(lego.ultimates.ult3?.damage, 225);
  assert.equal(lego.ultimates.ult4?.damage, 250);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'legoman'));
  assert.ok(OPPONENT_CHARACTERS.some((c) => c.id === 'legoman'));
  assert.ok(ALL_BOT_CHARACTER_IDS.includes('legoman'));
  assert.equal(getUnlockedCharacters().includes('legoman'), false);
});

test('Lego Man combo specs scale slower & heavier from step 1 to step 4', () => {
  assert.equal(LEGO_MAN_SCALE, 1.16);
  assert.equal(LEGO_MAN_MAX_HP, 1350);
  assert.equal(LEGO_COMBO_MAX_HITS, 4);
  assert.equal(LEGO_COMBO_WINDOW_FRAMES, 95);
  assert.equal(LEGO_COMBO_STEPS.length, 4);

  for (let i = 1; i <= 4; i++) {
    const spec = getLegoManComboStepSpec(i);
    assert.equal(spec.step, i);
    assert.equal(spec.stateName, `punch_${i}`);
    assert.equal(spec.damageType, `lego_hit_${i}`);
    assert.ok(spec.hitDelayMs >= 185, `hitDelayMs (${spec.hitDelayMs}) should feel deliberate & slow`);
    assert.ok(spec.durationMs >= 375, `durationMs (${spec.durationMs}) should feel heavy`);
    if (i > 1) {
      const prev = getLegoManComboStepSpec(i - 1);
      assert.ok(spec.hitDelayMs > prev.hitDelayMs);
      assert.ok(spec.durationMs > prev.durationMs);
      assert.ok(spec.screenShake > prev.screenShake);
    }
  }

  assert.equal(getLegoManComboStepSpec(0).step, 1);
  assert.equal(getLegoManComboStepSpec(99).step, 4);
  assert.equal(LEGO_UPPERCUT_SPEC.damageType, 'lego_uppercut');
  assert.ok(LEGO_UPPERCUT_SPEC.hitDelayMs >= 200);
});

test('Lego Man combat rules compute 1350 HP, heavy hit reactions, and all 4 offensive Ult states', () => {
  assert.equal(computeFighterMaxHp('legoman'), 1350);
  assert.equal(isOffensiveActionState('lego_ult1_combo'), true);
  assert.equal(isOffensiveActionState('lego_ult2_beatdown'), true);
  assert.equal(isOffensiveActionState('lego_ult3_hammer'), true);
  assert.equal(isOffensiveActionState('lego_ult4_arsenal'), true);

  const hit1 = calculateHitReaction('lego_hit_1', 1);
  const hit2 = calculateHitReaction('lego_hit_2', 1);
  const hit3 = calculateHitReaction('lego_hit_3', 1);
  const hit4 = calculateHitReaction('lego_hit_4', 1);
  const upper = calculateHitReaction('lego_uppercut', 1);
  const ult1Hit = calculateHitReaction('lego_ult1_hit', 1);
  const ult1Finish = calculateHitReaction('lego_ult1_finish', 1);
  const ult2Hit = calculateHitReaction('lego_ult2_hit', 1);
  const ult2Finish = calculateHitReaction('lego_ult2_finish', 1);
  const ult3Shock = calculateHitReaction('lego_ult3_hammer_shock', 1);
  const ult3Crush = calculateHitReaction('lego_ult3_hammer_crush', 1);
  const ult4Turret = calculateHitReaction('lego_ult4_turret', 1);
  const ult4Anvil = calculateHitReaction('lego_ult4_anvil', 1);

  assert.equal(hit1.damage, 24);
  assert.equal(hit2.damage, 28);
  assert.equal(hit3.damage, 34);
  assert.equal(hit4.damage, 44);
  assert.ok(hit4.damage > hit3.damage && hit3.damage > hit2.damage && hit2.damage > hit1.damage);
  assert.equal(hit4.isHeavy, true);
  assert.ok(hit4.velX > hit1.velX);
  assert.ok(hit4.velY < -10);

  assert.equal(upper.damage, 32);
  assert.ok(upper.velY < -30);

  assert.equal(ult1Hit.damage, 34);
  assert.equal(ult1Finish.damage, 60);
  assert.equal(ult1Hit.damage * 4 + ult1Finish.damage, 196);
  assert.equal(ult2Hit.damage, 38);
  assert.equal(ult2Finish.damage, 90);
  assert.equal(ult2Hit.damage * 4 + ult2Finish.damage, 242);
  assert.equal(ult3Shock.damage * 2 + ult3Crush.damage, 225);
  assert.equal(ult4Turret.damage * 5 + ult4Anvil.damage, 250);
  assert.equal(ult1Finish.isHeavy, true);
  assert.equal(ult2Finish.isHeavy, true);
  assert.equal(ult3Crush.isHeavy, true);
  assert.equal(ult4Anvil.isHeavy, true);
});

test('computeLegoManPose animates distinct windup, impact swing, and shocked hit states', () => {
  const zeroAngles = {
    head: 0,
    body: 0,
    lArm: [0, 0] as [number, number],
    rArm: [0, 0] as [number, number],
    lLeg: [0, 0] as [number, number],
    rLeg: [0, 0] as [number, number],
  };

  const p1Windup = computeLegoManPose(4, 'punch_1', zeroAngles);
  assert.equal(p1Windup.isWindup, true);
  assert.equal(p1Windup.isImpactSwing, false);
  assert.equal(p1Windup.mood, 'fierce');
  assert.equal(p1Windup.showFrontGauntlet, false);

  // Smooth keyframe interpolation between windup (f9) and impact peak (f13)
  const p1PeakWindup = computeLegoManPose(9, 'punch_1', zeroAngles);
  const p1MidSwing = computeLegoManPose(11, 'punch_1', zeroAngles);
  const p1Swing = computeLegoManPose(13, 'punch_1', zeroAngles);
  assert.equal(p1Swing.isWindup, false);
  assert.equal(p1Swing.isImpactSwing, true);
  assert.equal(p1Swing.smearKind, 'chop');
  assert.ok(p1Swing.frontArmReach > 1.3);
  assert.ok(
    p1MidSwing.frontArmAngle > p1PeakWindup.frontArmAngle &&
      p1MidSwing.frontArmAngle < p1Swing.frontArmAngle,
    'keyframed arm swing must interpolate smoothly between windup and peak'
  );
  assert.ok(p1MidSwing.frontForearmBend > p1PeakWindup.frontForearmBend);

  const p3Swing = computeLegoManPose(17, 'punch_3', zeroAngles);
  assert.equal(p3Swing.showFrontGauntlet, true);
  assert.equal(p3Swing.smearKind, 'haymaker');

  const p4Leap = computeLegoManPose(15, 'punch_4', zeroAngles);
  assert.equal(p4Leap.isWindup, true);
  assert.ok(p4Leap.bobY < -10, 'Punch 4 windup leaps up while hoisting the 2x4 Megablock');
  assert.equal(p4Leap.showFrontGauntlet, true);
  assert.equal(p4Leap.showBackGauntlet, true);
  assert.equal(p4Leap.showMegaBrickOverhead, true);
  assert.ok(p4Leap.frontArmAngle < -2);
  assert.ok(p4Leap.backArmAngle < -2);

  const p4Swing = computeLegoManPose(19, 'punch_4', zeroAngles);
  assert.equal(p4Swing.isImpactSwing, true);
  assert.equal(p4Swing.smearKind, 'double_slam');
  assert.ok(p4Swing.frontArmReach > 1.4);
  assert.ok(p4Swing.backArmReach > 1.4);

  const upperSwing = computeLegoManPose(16, 'uppercut', zeroAngles);
  assert.equal(upperSwing.isImpactSwing, true);
  assert.equal(upperSwing.smearKind, 'uppercut');
  assert.ok(upperSwing.bobY < -10);

  const ult2Charge = computeLegoManPose(95, 'lego_ult2_beatdown', zeroAngles);
  assert.equal(ult2Charge.showMegaBrickOverhead, true);
  const ult2FinishSwing = computeLegoManPose(104, 'lego_ult2_beatdown', zeroAngles);
  assert.equal(ult2FinishSwing.isImpactSwing, true);
  assert.equal(ult2FinishSwing.smearKind, 'ult_finisher');
  assert.ok(ult2FinishSwing.frontArmReach >= 1.5);

  const stunnedPose = computeLegoManPose(5, 'stunned', zeroAngles);
  assert.equal(stunnedPose.mood, 'shocked');
});

test('Lego brick burst particles simulate gravity, floor bounce, and lifetime expiry', () => {
  assert.ok(LEGO_ABS_COLORS.length >= 4);
  const burst = createLegoBrickBurst(200, 300, 1, 8, true, 2);
  assert.equal(burst.length, 8);
  assert.ok(burst.every((b) => b.studs === 1 || b.studs === 2));

  let active = burst;
  for (let i = 0; i < 60; i++) {
    active = stepLegoBrickParticles(active, 1, 420);
  }
  assert.equal(active.length, 0, 'all Lego bricks should expire after maxLife frames');

  // Single bounce check near floor
  const lowParticle = [{ ...burst[0], x: 100, y: 417, vx: 3, vy: 10, life: 20, maxLife: 20 }];
  const bounced = stepLegoBrickParticles(lowParticle, 1, 420);
  assert.equal(bounced.length, 1);
  assert.ok(bounced[0].vy < 0, 'brick particle hitting floor fast should bounce upward');
  assert.ok(bounced[0].y <= 420);
});

test('Lego world-space attack visuals spawn with distinct lifetimes and expire cleanly', () => {
  const visuals = [
    createLegoAttackVisual('impact_burst', 300, 350, 1),
    createLegoAttackVisual('slam_baseplate', 340, 420, 1, { scale: 1.4 }),
    createLegoAttackVisual('uppercut_pillar', 320, 420, -1),
    createLegoAttackVisual('slash_arc_trail', 290, 360, 1),
  ];
  assert.equal(visuals.length, 4);
  assert.equal(visuals[2].dir, -1);
  assert.equal(visuals[1].scale, 1.4);

  let active = visuals;
  for (let i = 0; i < 40; i++) {
    active = stepLegoAttackVisuals(active, 1);
  }
  assert.equal(active.length, 0, 'all world-space Lego attack visuals should expire after maxLife');
});

test('Lego weapon-system ultimates assemble brick-by-brick, slam downward, and expire cleanly', () => {
  const zeroAngles = {
    head: 0,
    body: 0,
    lArm: [0, 0] as [number, number],
    rArm: [0, 0] as [number, number],
    lLeg: [0, 0] as [number, number],
    rLeg: [0, 0] as [number, number],
  };

  const buildPose = computeLegoManPose(18, 'lego_ult3_hammer', zeroAngles);
  assert.equal(buildPose.mood, 'fierce');
  const slamPose = computeLegoManPose(52, 'lego_ult3_hammer', zeroAngles);
  assert.equal(slamPose.isImpactSwing, true);
  assert.equal(slamPose.smearKind, 'ult_finisher');

  const arsenalPose = computeLegoManPose(45, 'lego_ult4_arsenal', zeroAngles);
  assert.equal(arsenalPose.showFrontGauntlet, true);

  const hammer = createLegoConstructedWeapon({
    id: 1,
    ownerIsPlayer: true,
    kind: 'colossal_hammer',
    x: 300,
    y: 420,
    targetX: 460,
    targetY: 420,
    dir: 1,
  });
  assert.equal(hammer.pieces.length, 19);
  const initialAngle = hammer.swingAngle;

  const anvil = createLegoConstructedWeapon({
    id: 2,
    ownerIsPlayer: true,
    kind: 'saw_anvil',
    x: 460,
    y: 420,
    targetX: 460,
    targetY: 420,
    dir: 1,
  });
  assert.ok(anvil.dropYOffset < 0);

  let weapons = [hammer, anvil];
  weapons = stepLegoConstructedWeapons(weapons, 58);
  assert.equal(weapons.length, 2);
  assert.ok(weapons[0].swingAngle > initialAngle, 'colossal hammer swings downward after build+hold');
  assert.ok(weapons[1].dropYOffset > anvil.dropYOffset, 'overhead anvil drops onto target');

  for (let i = 0; i < 60; i++) {
    weapons = stepLegoConstructedWeapons(weapons, 1);
  }
  assert.equal(weapons.length, 0);
});
