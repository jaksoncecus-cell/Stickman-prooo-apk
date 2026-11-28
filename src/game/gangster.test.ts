import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_CHARACTERS, CHARACTER_LIST } from './characters.ts';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  isOffensiveActionState,
} from './combatRules.ts';
import {
  GANGSTER_SCALE,
  GANGSTER_MAX_HP,
  GANGSTER_COMBO_MAX_HITS,
  GANGSTER_IDLE_ANIMATIONS,
  GANGSTER_COMBO_STEPS,
  GANGSTER_UPPERCUT_SPEC,
  getGangsterIdleMood,
  getGangsterComboStepSpec,
  computeGangsterPose,
  createGangsterLootBurst,
  stepGangsterParticles,
  createGangsterMobCar,
  stepGangsterMobCars,
  createGangsterHomie,
  stepGangsterHomies,
  createGangsterVisual,
  stepGangsterVisuals,
} from './gangsterGraphics.ts';

test('Gangster character metadata, price, scale, HP, 5-hit combo, and 4 ultimates', () => {
  const cfg = PLAYABLE_CHARACTERS.gangster;
  assert.ok(cfg, 'gangster exists in PLAYABLE_CHARACTERS');
  assert.equal(cfg.name, 'Gangster');
  assert.equal(cfg.title, 'Godfather Stickman · Vans & Gang Crew');
  assert.equal(cfg.price, 1800000);
  assert.equal(cfg.isFree, false);
  assert.equal(cfg.comboCount, 5);
  assert.ok(cfg.ultimates.ult1);
  assert.ok(cfg.ultimates.ult2);
  assert.ok(cfg.ultimates.ult3);
  assert.ok(cfg.ultimates.ult4);
  assert.equal(cfg.ultimates.ult5, undefined);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'gangster'));

  assert.equal(GANGSTER_SCALE, 1.12);
  assert.equal(GANGSTER_MAX_HP, 1350);
  assert.equal(computeFighterMaxHp('gangster'), 1350);
  assert.equal(GANGSTER_COMBO_MAX_HITS, 5);
  assert.equal(GANGSTER_COMBO_STEPS.length, 5);
  assert.equal(getGangsterComboStepSpec(1).damageType, 'gangster_hit_1');
  assert.equal(getGangsterComboStepSpec(5).damageType, 'gangster_hit_5');
  assert.equal(getGangsterComboStepSpec(99).damageType, 'gangster_hit_5');
  assert.equal(GANGSTER_UPPERCUT_SPEC.damageType, 'gangster_uppercut');
});

test('Gangster cycles 7 idle moods plus combat and hit expressions', () => {
  assert.equal(GANGSTER_IDLE_ANIMATIONS.length, 7);

  const seenIdleMoods = new Set<string>();
  for (let slot = 0; slot < GANGSTER_IDLE_ANIMATIONS.length; slot++) {
    const frame = slot * 48 + 4;
    seenIdleMoods.add(getGangsterIdleMood(frame));
    seenIdleMoods.add(computeGangsterPose(frame, 'idle', {}).mood);
  }
  assert.equal(seenIdleMoods.size, 7);
  assert.ok(seenIdleMoods.has('cigar_puff'));
  assert.ok(seenIdleMoods.has('fedora_tip'));
  assert.ok(seenIdleMoods.has('coin_flip'));

  assert.equal(computeGangsterPose(5, 'punch_1', {}).mood, 'smirk_glint');
  assert.equal(computeGangsterPose(5, 'gangster_ult1_driveby', {}).mood, 'scowl_don');
  assert.equal(computeGangsterPose(5, 'hit_1', {}).mood, 'shocked_shades');
});

test('Gangster combo steps and far M1 equip expected mafia props', () => {
  assert.equal(computeGangsterPose(6, 'punch_1', {}).prop, 'brass_knuckles');
  assert.equal(computeGangsterPose(6, 'punch_2', {}).prop, 'gold_cane');
  assert.equal(computeGangsterPose(6, 'punch_3', {}).prop, 'brass_knuckles');
  assert.equal(computeGangsterPose(6, 'punch_4', {}).prop, 'tommy_gun');
  assert.equal(computeGangsterPose(6, 'punch_5', {}).prop, 'brass_knuckles');
  assert.equal(computeGangsterPose(6, 'uppercut', {}).prop, 'gold_cane');
  assert.equal(computeGangsterPose(6, 'far_m1_gangster', {}).prop, 'tommy_gun');
});

test('Gangster combat rules: M1 total, uppercut, far M1, 4 Ultimates, and offensive states', () => {
  const m1Total =
    calculateHitReaction('gangster_hit_1', 1).damage +
    calculateHitReaction('gangster_hit_2', 1).damage +
    calculateHitReaction('gangster_hit_3', 1).damage +
    calculateHitReaction('gangster_hit_4', 1).damage +
    calculateHitReaction('gangster_hit_5', 1).damage;
  assert.equal(m1Total, 140);

  const up = calculateHitReaction('gangster_uppercut', 1);
  assert.equal(up.damage, 36);
  assert.ok(up.velY <= -16);

  const far = calculateHitReaction('gangster_far_tommy', 1);
  assert.equal(far.damage, 28);

  const u1 =
    calculateHitReaction('gangster_ult1_shot', 1).damage * 5 +
    calculateHitReaction('gangster_ult1_finish', 1).damage;
  const u2 =
    calculateHitReaction('gangster_ult2_hit', 1).damage * 4 +
    calculateHitReaction('gangster_ult2_finish', 1).damage;
  const u3 =
    calculateHitReaction('gangster_ult3_lock', 1).damage +
    calculateHitReaction('gangster_ult3_crush', 1).damage;
  const u4 =
    calculateHitReaction('gangster_ult4_barrage', 1).damage * 4 +
    calculateHitReaction('gangster_ult4_finish', 1).damage;

  assert.equal(u1, 245);
  assert.equal(u2, 265);
  assert.equal(u3, 280);
  assert.equal(u4, 330);

  assert.equal(isOffensiveActionState('far_m1_gangster'), true);
  assert.equal(isOffensiveActionState('gangster_ult1_driveby'), true);
  assert.equal(isOffensiveActionState('gangster_ult4_godfather'), true);
});

test('Gangster vans, gang homies, loot particles, and visuals step cleanly until expiry', () => {
  let vans = [createGangsterMobCar(1, 300, 460, 1, { isLimousine: true })];
  assert.equal(vans[0].vehicleType, 'van');
  for (let i = 0; i < 90; i++) {
    vans = stepGangsterMobCars(vans, 1);
  }
  assert.equal(vans.length, 0);

  let homies = [createGangsterHomie(1, 420, 460, 1, { pose: 'bat', maxLife: 40 })];
  for (let i = 0; i < 45; i++) {
    homies = stepGangsterHomies(homies, 1);
  }
  assert.equal(homies.length, 0);

  let particles = createGangsterLootBurst(400, 340, 1, 12, true);
  assert.equal(particles.length, 12);
  for (let i = 0; i < 65; i++) {
    particles = stepGangsterParticles(particles, 1, 460);
  }
  assert.equal(particles.length, 0);

  let visuals = [
    createGangsterVisual('syndicate_safe', 500, 460, 1),
    createGangsterVisual('concrete_block', 500, 460, 1),
    createGangsterVisual('smoke_puff', 480, 350, 1),
  ];
  assert.ok((visuals[0].dropOffsetY ?? 0) < 0);
  for (let i = 0; i < 12; i++) {
    visuals = stepGangsterVisuals(visuals, 1);
  }
  assert.equal(visuals[0].dropOffsetY, 0);
  for (let i = 0; i < 95; i++) {
    visuals = stepGangsterVisuals(visuals, 1);
  }
  assert.equal(visuals.length, 0);
});
