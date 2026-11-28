import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_LIST, PLAYABLE_CHARACTERS } from './characters';
import { WARRIOR_SCALE } from './warriorGraphics';
import {
  WARRIOR2_SCALE,
  WARRIOR2_LINE_WIDTH,
  WARRIOR2_MAX_HP,
  WARRIOR2_COMBO_MAX_HITS,
  WARRIOR2_COMBO_SPECS,
  WARRIOR2_UPPERCUT_SPEC,
  WARRIOR2_ULTIMATE_SPECS,
  getWarrior2ComboStepSpec,
  computeWarrior2GrapplePoint,
} from './warrior2Graphics';
import {
  WARRIOR2_FAR_M1_COOLDOWN_FRAMES,
  WARRIOR2_BOUNCE_COOLDOWN_FRAMES,
  canExecuteWarrior2Bounce,
  computeWarrior2ChaseStep,
  calculateHitReaction,
  computeFighterMaxHp,
  applyHorizontalFriction,
  isOffensiveActionState,
} from './combatRules';

test('Warrior 2 roster entry, colossal bulkiness scale/line-width, and 1550 HP', () => {
  const char = PLAYABLE_CHARACTERS.warrior2;
  assert.ok(char);
  assert.equal(char.id, 'warrior2');
  assert.equal(char.name, 'Warrior 2');
  assert.equal(char.comboCount, 4);
  assert.equal(char.speed, 6.4);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'warrior2'));

  assert.equal(WARRIOR2_SCALE, 1.38);
  assert.ok(WARRIOR2_SCALE > WARRIOR_SCALE);
  assert.equal(WARRIOR2_LINE_WIDTH, 17);
  assert.equal(computeFighterMaxHp('warrior2'), WARRIOR2_MAX_HP);
  assert.equal(WARRIOR2_MAX_HP, 1550);
});

test('Warrior 2 slow dreadful combo windups & massive 208-DMG 4-hit chain + specials', () => {
  assert.equal(WARRIOR2_COMBO_MAX_HITS, 4);
  assert.equal(WARRIOR2_COMBO_SPECS.length, 4);

  let comboTotalDamage = 0;
  for (let step = 1; step <= 4; step++) {
    const spec = getWarrior2ComboStepSpec(step);
    assert.equal(spec.step, step);
    assert.ok(spec.hitDelayMs >= 145, `step ${step} should have slow windup`);
    assert.ok(spec.durationMs >= 325, `step ${step} should have heavy slow duration`);
    const hit = calculateHitReaction(spec.damageType, 1);
    assert.ok(hit.damage >= 34, `step ${step} should hit massively`);
    assert.equal(hit.isHeavy, true);
    comboTotalDamage += hit.damage;
  }
  assert.equal(comboTotalDamage, 208);

  const uppercutHit = calculateHitReaction(WARRIOR2_UPPERCUT_SPEC.damageType, 1);
  assert.equal(uppercutHit.damage, 46);
  assert.equal(uppercutHit.isHeavy, true);
  assert.ok(WARRIOR2_UPPERCUT_SPEC.hitDelayMs >= 180);

  const ramHit = calculateHitReaction('warrior2_ram', 1);
  assert.equal(ramHit.damage, 42);
  assert.equal(calculateHitReaction('warrior2_bounce_slam', 1).damage, 40);

  assert.equal(WARRIOR2_FAR_M1_COOLDOWN_FRAMES, 120);
  assert.equal(WARRIOR2_BOUNCE_COOLDOWN_FRAMES, 114);
  assert.equal(canExecuteWarrior2Bounce(0, true), true);
  assert.equal(canExecuteWarrior2Bounce(10, true), false);
  assert.equal(canExecuteWarrior2Bounce(0, false), false);
});

test('Warrior 2 Ultimates are 2.85s–3.55s longest melee combos with exact hit counts and damage sums', () => {
  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult1.durationMs, 2850);
  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult1.hitCount, 12);
  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult1.totalDamage, 260);

  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult2.durationMs, 3150);
  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult2.hitCount, 14);
  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult2.totalDamage, 285);

  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult3.durationMs, 3550);
  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult3.hitCount, 16);
  assert.equal(WARRIOR2_ULTIMATE_SPECS.ult3.totalDamage, 320);

  // Verify exact per-hit damage sums match card totals
  const ult1Sum =
    calculateHitReaction('warrior2_ult1_knee', 1).damage * 3 +
    calculateHitReaction('warrior2_ult1_suplex', 1).damage +
    calculateHitReaction('warrior2_ult1_pound', 1).damage * 6 +
    calculateHitReaction('warrior2_ult1_spine', 1).damage +
    calculateHitReaction('warrior2_ult1_finish', 1).damage;
  assert.equal(ult1Sum, 260);

  const ult2Sum =
    calculateHitReaction('warrior2_ult2_ram', 1).damage * 4 +
    calculateHitReaction('warrior2_ult2_toss', 1).damage +
    calculateHitReaction('warrior2_ult2_maul', 1).damage * 7 +
    calculateHitReaction('warrior2_ult2_press', 1).damage +
    calculateHitReaction('warrior2_ult2_finish', 1).damage;
  assert.equal(ult2Sum, 285);

  const ult3Sum =
    calculateHitReaction('warrior2_ult3_clinch', 1).damage * 3 +
    calculateHitReaction('warrior2_ult3_backbreak', 1).damage +
    calculateHitReaction('warrior2_ult3_chokedrop', 1).damage +
    calculateHitReaction('warrior2_ult3_rampage', 1).damage * 8 +
    calculateHitReaction('warrior2_ult3_powerbomb', 1).damage +
    calculateHitReaction('warrior2_ult3_collarup', 1).damage +
    calculateHitReaction('warrior2_ult3_finish', 1).damage;
  assert.equal(ult3Sum, 320);

  // Muted matte steel colors only (zero neon glow colors)
  const mutedColors = new Set(['#94a3b8', '#64748b']);
  const reactions = [
    'warrior2_club_1',
    'warrior2_cleave_2',
    'warrior2_skull_3',
    'warrior2_titan_4',
    'warrior2_ram',
    'warrior2_uppercut',
    'warrior2_bounce_slam',
    'warrior2_ult1_knee',
    'warrior2_ult1_suplex',
    'warrior2_ult1_pound',
    'warrior2_ult1_spine',
    'warrior2_ult1_finish',
    'warrior2_ult2_ram',
    'warrior2_ult2_toss',
    'warrior2_ult2_maul',
    'warrior2_ult2_press',
    'warrior2_ult2_finish',
    'warrior2_ult3_clinch',
    'warrior2_ult3_backbreak',
    'warrior2_ult3_chokedrop',
    'warrior2_ult3_rampage',
    'warrior2_ult3_powerbomb',
    'warrior2_ult3_collarup',
    'warrior2_ult3_finish',
  ];
  for (const r of reactions) {
    const res = calculateHitReaction(r, 1);
    assert.ok(mutedColors.has(res.color), `Expected matte color for ${r}, got ${res.color}`);
  }
});

test('Warrior 2 grapple kinematics, friction, and offensive state guards behave properly', () => {
  const floorY = 600;
  for (const kind of ['suplex', 'choke_hoist', 'backbreaker', 'giant_swing', 'powerbomb'] as const) {
    const mid = computeWarrior2GrapplePoint(500, floorY, 1, 0.5, kind);
    const end = computeWarrior2GrapplePoint(500, floorY, 1, 1, kind);
    assert.ok(Number.isFinite(mid.x) && Number.isFinite(mid.y) && Number.isFinite(mid.rollAngle));
    assert.ok(mid.y <= floorY);
    assert.ok(Number.isFinite(end.x) && Number.isFinite(end.y));
  }

  for (const state of [
    'far_m1_warrior2',
    'warrior2_ground_bounce',
    'warrior2_ult1_marathon',
    'warrior2_ult2_siegetoss',
    'warrior2_ult3_symphony',
  ]) {
    assert.equal(isOffensiveActionState(state), true);
  }

  assert.equal(applyHorizontalFriction(20, 'far_m1_warrior2', false), 20 * 0.94);
  assert.equal(applyHorizontalFriction(20, 'warrior2_ult3_symphony', false), 20 * 0.94);

  // Cross-arena chase step closes 690px Dojo spawn gap cleanly within 28 ticks
  let x = 270;
  const targetX = 960;
  let ticks = 0;
  let reached = false;
  while (ticks < 30 && !reached) {
    const step = computeWarrior2ChaseStep(x, targetX, 1230, 100, 34, 122);
    assert.equal(step.nextDir, 1);
    x = step.nextX;
    reached = step.inReach;
    ticks++;
  }
  assert.equal(reached, true);
  assert.ok(ticks <= 22, `Expected chase to close 690px gap quickly, took ${ticks} ticks`);
  assert.ok(Math.abs(targetX - x) <= 122);
});
