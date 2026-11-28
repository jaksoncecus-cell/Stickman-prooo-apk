import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_CHARACTERS, CHARACTER_LIST } from './characters.ts';
import { calculateHitReaction, computeFighterMaxHp } from './combatRules.ts';
import { applyMatchRewards, DIFFICULTIES, getInitialProfile } from './ranks.ts';
import {
  LEGO2_SCALE,
  LEGO2_MAX_HP,
  LEGO2_COMBO_STEPS,
  getLegoMan2ComboStepSpec,
  computeLegoMan2Pose,
  createLego2BrickBurst,
  stepLego2BrickParticles,
  createLego2WebVisual,
  stepLego2WebVisuals,
} from './legoMan2Graphics.ts';

test('LEGO Man 2 character metadata, scale, HP, and 4 ultimates', () => {
  const cfg = PLAYABLE_CHARACTERS.legoman2;
  assert.ok(cfg, 'legoman2 exists in PLAYABLE_CHARACTERS');
  assert.equal(cfg.name, 'LEGO Man 2');
  assert.equal(cfg.price, 1500000);
  assert.equal(cfg.isFree, false);
  assert.equal(cfg.comboCount, 4);
  assert.ok(cfg.ultimates.ult1);
  assert.ok(cfg.ultimates.ult2);
  assert.ok(cfg.ultimates.ult3);
  assert.ok(cfg.ultimates.ult4);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'legoman2'));
  assert.equal(LEGO2_SCALE, 1.16);
  assert.equal(LEGO2_MAX_HP, 1300);
  assert.equal(computeFighterMaxHp('legoman2'), 1300);
  assert.equal(LEGO2_COMBO_STEPS.length, 4);
  assert.equal(getLegoMan2ComboStepSpec(1).damageType, 'lego2_hit_1');
  assert.equal(getLegoMan2ComboStepSpec(99).damageType, 'lego2_hit_4');
});

test('LEGO Man 2 combat hit reactions calculate expected damage & knockback', () => {
  const hit1 = calculateHitReaction('lego2_hit_1', 1);
  const hit4 = calculateHitReaction('lego2_hit_4', 1);
  const up = calculateHitReaction('lego2_uppercut', 1);
  const far = calculateHitReaction('lego2_far_web', 1);
  const ult1 = calculateHitReaction('lego2_ult1_finish', 1);
  const ult2 = calculateHitReaction('lego2_ult2_finish', 1);
  const ult3 = calculateHitReaction('lego2_ult3_launch', 1);
  const ult4 = calculateHitReaction('lego2_ult4_finish', 1);

  assert.equal(hit1.damage, 18);
  assert.equal(hit4.damage, 34);
  assert.ok(hit4.damage > hit1.damage);
  assert.equal(up.damage, 28);
  assert.ok(up.velY < -15);
  assert.equal(far.damage, 24);
  assert.ok(ult1.damage >= 45);
  assert.ok(ult2.damage >= 55);
  assert.ok(ult3.damage >= 55);
  assert.ok(ult4.damage >= 60);
});

test('LEGO Man 2 idle blinks periodically and reacts with ultra-animated mask lenses', () => {
  const calmPose = computeLegoMan2Pose(10, 'idle', {});
  assert.equal(calmPose.face.mood, 'calm');
  assert.equal(calmPose.face.leftEyeOpen, 1.0);
  assert.equal(calmPose.webSwing.active, false);

  const blinkPose = computeLegoMan2Pose(92, 'idle', {});
  assert.equal(blinkPose.face.mood, 'blink');
  assert.ok(blinkPose.face.leftEyeOpen < 0.2);
  assert.ok(blinkPose.face.rightEyeOpen < 0.2);

  const hitPose = computeLegoMan2Pose(4, 'hit', {});
  assert.equal(hitPose.face.mood, 'shocked');
  assert.equal(hitPose.face.dizzyStarsActive, true);
  assert.equal(hitPose.face.mouthKind, 'open_gasp');
  assert.ok(hitPose.face.leftEyeOpen > 1.3);

  const stunnedPose = computeLegoMan2Pose(4, 'stunned', {});
  assert.equal(stunnedPose.face.mood, 'shocked');
  assert.equal(stunnedPose.face.dizzyStarsActive, true);
});

test('Every LEGO Man 2 attack includes overhead web-swing + acrobatic stunt rotation', () => {
  const p1 = computeLegoMan2Pose(5, 'punch_1', {});
  assert.equal(p1.webSwing.active, true);
  assert.ok(Math.abs(p1.bodyRotationRad) > 1.0, 'punch_1 front flip rotates body');
  assert.equal(p1.face.mood, 'stunt_cocky');
  assert.ok(p1.face.leftEyeOpen !== p1.face.rightEyeOpen, 'cocky wink has asymmetric eyes');

  const p2 = computeLegoMan2Pose(6, 'punch_2', {});
  assert.equal(p2.webSwing.active, true);
  assert.ok(Math.abs(p2.bodyRotationRad) > 1.0, 'punch_2 corkscrew rotates body');

  const p3 = computeLegoMan2Pose(6, 'punch_3', {});
  assert.equal(p3.webSwing.active, true);
  assert.ok(Math.abs(p3.bodyRotationRad - Math.PI) < 0.2, 'punch_3 hangs upside-down');
  assert.equal(p3.face.mouthKind, 'stunt_tongue');
  assert.equal(p3.face.spiderSenseActive, true);

  const p4 = computeLegoMan2Pose(14, 'punch_4', {});
  assert.equal(p4.webSwing.active, true);
  assert.equal(p4.webSwing.hand, 'both');
  assert.equal(p4.face.mood, 'heroic');
  assert.equal(p4.face.lensGlow, true);

  const upper = computeLegoMan2Pose(6, 'uppercut', {});
  assert.equal(upper.webSwing.active, true);
  assert.ok(Math.abs(upper.bodyRotationRad) > 1.0, 'uppercut barrel rolls');

  const dash = computeLegoMan2Pose(5, 'dash', {});
  assert.equal(dash.webSwing.active, true);
  assert.ok(Math.abs(dash.bodyRotationRad) > 1.0, 'dash web-vault front flips');
  assert.equal(dash.face.spiderSenseActive, true);

  const far = computeLegoMan2Pose(6, 'far_m1_legoman2', {});
  assert.equal(far.webSwing.active, true);
  assert.equal(far.face.mood, 'stunt_cocky');

  const ult1 = computeLegoMan2Pose(6, 'lego2_ult1_webblitz', {});
  const ult2 = computeLegoMan2Pose(20, 'lego2_ult2_webslam', {});
  const ult3 = computeLegoMan2Pose(20, 'lego2_ult3_spidermech', {});
  const ult4 = computeLegoMan2Pose(20, 'lego2_ult4_multiverse', {});
  assert.equal(ult1.webSwing.active, true);
  assert.equal(ult2.webSwing.active, true);
  assert.equal(ult3.webSwing.active, true);
  assert.equal(ult4.webSwing.active, true);
});

test('LEGO Man 2 Grinder Passive boosts Ranked XP (+35%) and Coins (+50%)', () => {
  const base = getInitialProfile();
  const diff = DIFFICULTIES.medium;

  const normalWin = applyMatchRewards(base, true, 'medium', 4, 'ranked', 'white');
  const grinderWin = applyMatchRewards(base, true, 'medium', 4, 'ranked', 'legoman2');

  assert.equal(normalWin.grinderBonusApplied, false);
  assert.equal(grinderWin.grinderBonusApplied, true);
  assert.equal(grinderWin.xpEarned, Math.round(normalWin.xpEarned * 1.35));
  assert.equal(grinderWin.coinsEarned, Math.round(normalWin.coinsEarned * 1.5));
  assert.ok(grinderWin.xpEarned > diff.xpReward);
  assert.ok(grinderWin.coinsEarned > diff.coinReward);

  const grinderLoss = applyMatchRewards(base, false, 'medium', 2, 'ranked', 'legoman2');
  assert.equal(grinderLoss.grinderBonusApplied, true);
  assert.equal(grinderLoss.coinsEarned, Math.round(Math.round(diff.coinReward * 0.5) * 1.5));

  const quickMatch = applyMatchRewards(base, true, 'medium', 10, 'quick', 'legoman2');
  assert.equal(quickMatch.xpEarned, 0);
  assert.equal(quickMatch.coinsEarned, 0);
  assert.equal(quickMatch.grinderBonusApplied, false);
});

test('LEGO Man 2 brick particles and web visuals step cleanly until expiration', () => {
  const burst = createLego2BrickBurst(500, 300, 1, 8, true, 0);
  assert.equal(burst.length, 8);
  assert.ok(burst.some((b) => b.isWebChunk), 'burst includes silk web chunks');
  assert.ok(burst.some((b) => !b.isWebChunk), 'burst includes ABS bricks');

  let particles = burst;
  for (let i = 0; i < 60; i++) {
    particles = stepLego2BrickParticles(particles, 1, 460);
  }
  assert.equal(particles.length, 0);

  let visuals = [createLego2WebVisual('thwip_burst', 400, 260, 1, { label: 'THWIP!' })];
  assert.equal(visuals[0].label, 'THWIP!');
  for (let i = 0; i < 30; i++) {
    visuals = stepLego2WebVisuals(visuals, 1);
  }
  assert.equal(visuals.length, 0);
});
