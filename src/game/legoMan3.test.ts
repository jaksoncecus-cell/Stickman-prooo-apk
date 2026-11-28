import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_CHARACTERS, CHARACTER_LIST } from './characters.ts';
import { calculateHitReaction, computeFighterMaxHp } from './combatRules.ts';
import {
  LEGO3_SCALE,
  LEGO3_MAX_HP,
  LEGO3_IDLE_ANIMATIONS,
  LEGO3_COMBO_STEPS,
  LEGO3_UPPERCUT_SPEC,
  getLego3IdleMood,
  getLegoMan3ComboStepSpec,
  computeLegoMan3Pose,
  createLego3BrickBurst,
  stepLego3BrickParticles,
  createLego3AttackVisual,
  stepLego3AttackVisuals,
  createLego3MentalConstruct,
  stepLego3MentalConstructs,
  type Lego3ConstructKind,
} from './legoMan3Graphics.ts';

test('Lego Man 3 Audacity metadata, price, scale, HP, and 5 ultimates', () => {
  const cfg = PLAYABLE_CHARACTERS.legoman3;
  const baseLego = PLAYABLE_CHARACTERS.legoman;
  assert.ok(cfg, 'legoman3 exists in PLAYABLE_CHARACTERS');
  assert.equal(cfg.name, 'Lego Man 3 Audacity');
  assert.ok(cfg.price > baseLego.price, 'Lego Man 3 Audacity must be more expensive than Lego Man');
  assert.equal(cfg.price, 4400000);
  assert.equal(cfg.isFree, false);
  assert.equal(cfg.comboCount, 4);
  assert.ok(cfg.ultimates.ult1);
  assert.ok(cfg.ultimates.ult2);
  assert.ok(cfg.ultimates.ult3);
  assert.ok(cfg.ultimates.ult4);
  assert.ok(cfg.ultimates.ult5);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'legoman3'));
  assert.equal(LEGO3_SCALE, 1.24);
  assert.equal(LEGO3_MAX_HP, 1650);
  assert.equal(computeFighterMaxHp('legoman3'), 1650);
  assert.equal(LEGO3_COMBO_STEPS.length, 4);
  assert.equal(getLegoMan3ComboStepSpec(1).damageType, 'lego3_hit_1');
  assert.equal(getLegoMan3ComboStepSpec(99).damageType, 'lego3_hit_4');
  assert.equal(LEGO3_UPPERCUT_SPEC.damageType, 'lego3_uppercut');
});

test('Lego Man 3 Audacity has over 10 idle/combat animations including smile, angry, and steam_ears', () => {
  assert.ok(LEGO3_IDLE_ANIMATIONS.length >= 12, 'Should define 12 animations');
  assert.ok(LEGO3_IDLE_ANIMATIONS.includes('smile'));
  assert.ok(LEGO3_IDLE_ANIMATIONS.includes('angry'));
  assert.ok(LEGO3_IDLE_ANIMATIONS.includes('steam_ears'));

  const seenIdleMoods = new Set<string>();
  for (let slot = 0; slot < 10; slot++) {
    const frame = slot * 42 + 5;
    seenIdleMoods.add(getLego3IdleMood(frame));
    const idlePose = computeLegoMan3Pose(frame, 'idle', {});
    seenIdleMoods.add(idlePose.mood);
  }
  assert.equal(seenIdleMoods.size, 10, 'Idle cycles cleanly through 10 distinct idle animations');
  assert.ok(seenIdleMoods.has('smile'));
  assert.ok(seenIdleMoods.has('angry'));
  assert.ok(seenIdleMoods.has('steam_ears'));

  const steamPose = computeLegoMan3Pose(3 * 42 + 5, 'idle', {});
  assert.equal(steamPose.mood, 'steam_ears');
  assert.equal(steamPose.steamIntensity, 1);

  const ultPose = computeLegoMan3Pose(4, 'lego3_ult5_fortress', {});
  assert.equal(ultPose.mood, 'maniacal_laugh');

  const hitPose = computeLegoMan3Pose(4, 'hit', {});
  assert.equal(hitPose.mood, 'shocked_goofy');
});

test('Goofy OP M1 combo, uppercut, and far M1 equip distinct goofy props', () => {
  assert.equal(computeLegoMan3Pose(6, 'punch_1', {}).prop, 'rubber_chicken');
  assert.equal(computeLegoMan3Pose(6, 'punch_2', {}).prop, 'toilet_plunger');
  assert.equal(computeLegoMan3Pose(6, 'punch_3', {}).prop, 'frying_pan');
  assert.equal(computeLegoMan3Pose(6, 'punch_4', {}).prop, 'brick_safe');
  assert.equal(computeLegoMan3Pose(6, 'uppercut', {}).prop, 'spring_fist');
  assert.equal(computeLegoMan3Pose(6, 'far_m1_legoman3', {}).prop, 'rubber_duck');
});

test('Very OP damage scaling for M1 combo, uppercut, far duck, and all 5 mental brick Ultimates', () => {
  const h1 = calculateHitReaction('lego3_hit_1', 1);
  const h2 = calculateHitReaction('lego3_hit_2', 1);
  const h3 = calculateHitReaction('lego3_hit_3', 1);
  const h4 = calculateHitReaction('lego3_hit_4', 1);
  const up = calculateHitReaction('lego3_uppercut', 1);
  const duck = calculateHitReaction('lego3_far_duck', 1);

  assert.equal(h1.damage + h2.damage + h3.damage + h4.damage, 178);
  assert.equal(up.damage, 48);
  assert.ok(up.velY <= -19);
  assert.equal(duck.damage, 38);

  const u1 = calculateHitReaction('lego3_ult1_flush', 1).damage * 3 + calculateHitReaction('lego3_ult1_crush', 1).damage;
  const u2 = calculateHitReaction('lego3_ult2_tick', 1).damage * 4 + calculateHitReaction('lego3_ult2_flatten', 1).damage;
  const u3 = calculateHitReaction('lego3_ult3_piano', 1).damage + calculateHitReaction('lego3_ult3_safe', 1).damage;
  const u4 = calculateHitReaction('lego3_ult4_ram', 1).damage * 3 + calculateHitReaction('lego3_ult4_derail', 1).damage;
  const u5 = calculateHitReaction('lego3_ult5_barrage', 1).damage * 3 + calculateHitReaction('lego3_ult5_obliterate', 1).damage;

  assert.equal(u1, 295);
  assert.equal(u2, 320);
  assert.equal(u3, 310);
  assert.equal(u4, 350);
  assert.equal(u5, 425);
});

test('All 5 mental brick contraptions build piece-by-piece, crush, and expire cleanly', () => {
  const kinds: Lego3ConstructKind[] = [
    'toilet_plunger',
    'steamroller',
    'piano_safe',
    'mega_train',
    'omega_fortress',
  ];

  for (const kind of kinds) {
    let list = [createLego3MentalConstruct(1, kind, 500, 440, 1)];
    assert.equal(list[0].phase, 'building');

    let sawImpacted = false;
    for (let f = 0; f < 130; f++) {
      list = stepLego3MentalConstructs(list, 1);
      if (list[0]?.phase === 'impacted') {
        sawImpacted = true;
      }
    }
    assert.equal(sawImpacted, true, `${kind} reaches impacted state`);
    assert.equal(list.length, 0, `${kind} expires after maxLife`);
  }
});

test('Goofy brick particles and comic burst visuals step until cleared', () => {
  let bricks = createLego3BrickBurst(400, 320, 1, 10, true, 0);
  assert.equal(bricks.length, 10);
  for (let i = 0; i < 65; i++) {
    bricks = stepLego3BrickParticles(bricks, 1, 460);
  }
  assert.equal(bricks.length, 0);

  let visuals = [createLego3AttackVisual('comic_burst', 400, 300, 1, { label: 'BONK!' })];
  for (let i = 0; i < 30; i++) {
    visuals = stepLego3AttackVisuals(visuals, 1);
  }
  assert.equal(visuals.length, 0);
});
