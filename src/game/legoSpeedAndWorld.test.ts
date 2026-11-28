import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEGOSPEED_COMBO_MAX_HITS,
  LEGOSPEED_COMBO_STEPS,
  LEGOSPEED_MAX_HP,
  LEGOSPEED_UPPERCUT_SPEC,
  getLegoSpeedComboStepSpec,
} from './legoSpeedGraphics.ts';
import {
  createLegoWorldState,
  getLegoWorldAmbientBudget,
  resetLegoWorldState,
  stepLegoWorldState,
} from './legoWorldGraphics.ts';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  isOffensiveActionState,
} from './combatRules.ts';
import {
  getCharacterKillComboUlt,
  getCharacterMaxComboHits,
  OPPONENT_CHARACTERS,
} from './ranks.ts';
import {
  getLegoUniverseMatchHeadline,
  isLegoUniverseLive,
  LEGO_UNIVERSE_LIVE,
} from './legoUniverseEvent.ts';
import { PLAYABLE_CHARACTERS, isFullBodyGroundedCharacter } from './characters.ts';

test('LEGO Universe live update flag and celebration headlines are active', () => {
  assert.equal(LEGO_UNIVERSE_LIVE, true);
  assert.equal(isLegoUniverseLive(), true);
  assert.equal(isLegoUniverseLive(false), false);

  assert.equal(getLegoUniverseMatchHeadline(true, true, 12).headline, 'MASTER BUILDER RANK UP!');
  assert.equal(getLegoUniverseMatchHeadline(true, false, 11).headline, 'SPEED-BRICK KNOCKOUT!');
  assert.equal(getLegoUniverseMatchHeadline(true, false, 3).headline, 'MASTER BUILDER VICTORY!');
  assert.equal(getLegoUniverseMatchHeadline(false, false, 2).headline, 'BRICKS SCATTERED · REBUILD!');
});

test('Lego Man Speed is registered as full-body Speedforce-LEGO fighter with 5-hit fast combo & 4 Ultimates', () => {
  const cfg = PLAYABLE_CHARACTERS.legomanspeed;
  assert.ok(cfg);
  assert.equal(cfg.name, 'Lego Man Speed');
  assert.equal(cfg.comboCount, 5);
  assert.ok(cfg.speed >= 10.5);
  assert.ok(cfg.dashSpeed >= 42);
  assert.ok(cfg.ultimates.ult1 && cfg.ultimates.ult2 && cfg.ultimates.ult3 && cfg.ultimates.ult4);
  assert.equal(isFullBodyGroundedCharacter('legomanspeed'), true);

  assert.equal(computeFighterMaxHp('legomanspeed'), LEGOSPEED_MAX_HP);
  assert.equal(LEGOSPEED_MAX_HP, 1320);
  assert.equal(LEGOSPEED_COMBO_MAX_HITS, 5);
  assert.equal(LEGOSPEED_COMBO_STEPS.length, 5);
  assert.equal(getLegoSpeedComboStepSpec(1).damageType, 'legospeed_hit_1');
  assert.equal(getLegoSpeedComboStepSpec(5).damageType, 'legospeed_hit_5');
  assert.equal(LEGOSPEED_UPPERCUT_SPEC.damageType, 'legospeed_uppercut');

  // Verify fast Speedforce timings (noticeably faster than standard Lego Man)
  assert.ok(LEGOSPEED_COMBO_STEPS[0].hitDelayMs < 60);
  assert.ok(LEGOSPEED_COMBO_STEPS[4].durationMs < 260);

  // Hit reactions and offensive states
  assert.equal(calculateHitReaction('legospeed_hit_1', 1).damage, 12);
  assert.equal(calculateHitReaction('legospeed_hit_5', 1).damage, 32);
  assert.equal(calculateHitReaction('legospeed_far_bolt', -1).damage, 26);
  assert.equal(calculateHitReaction('legospeed_uppercut', 1).velY < -30, true);
  assert.equal(calculateHitReaction('legospeed_ult1_cannon', 1).damage, 145);
  assert.equal(calculateHitReaction('legospeed_ult4_punch', 1).damage, 215);
  assert.equal(isOffensiveActionState('legospeed_ult1_cannon'), true);
  assert.equal(isOffensiveActionState('far_m1_legospeed'), true);

  // AI integration
  assert.equal(getCharacterMaxComboHits('legomanspeed'), 5);
  assert.equal(getCharacterKillComboUlt('legomanspeed'), 'ultimate_4');
  assert.ok(OPPONENT_CHARACTERS.some((c) => c.id === 'legomanspeed'));
});

test('Lego Man World interactive brick crates knock apart on dashes, respect GFX tiers, and reset cleanly', () => {
  assert.equal(getLegoWorldAmbientBudget('potato'), 0);
  assert.equal(getLegoWorldAmbientBudget('low'), 0);
  assert.ok(getLegoWorldAmbientBudget('medium') > 0);
  assert.ok(getLegoWorldAmbientBudget('ultra') > getLegoWorldAmbientBudget('max'));

  const state = createLegoWorldState(1440, 64);
  assert.equal(state.crates.length, 4);
  const firstCrate = state.crates[0];
  const startX = firstCrate.x;

  const smashes = stepLegoWorldState(
    state,
    [{ x: startX, y: 740, vx: 14, vy: 0, dir: 1, state: 'dash' }],
    1,
    1440,
    740,
    64,
    'max',
    () => 0.4
  );
  assert.equal(smashes, 1);
  assert.equal(firstCrate.smashed, true);
  assert.ok(firstCrate.vx > 8);
  assert.ok(state.brickDebris.length > 0);

  // Potato GFX disables ambient & debris while keeping physics
  stepLegoWorldState(state, [], 1, 1440, 740, 64, 'potato', () => 0.5);
  assert.equal(state.ambientStuds.length, 0);
  assert.equal(state.brickDebris.length, 0);

  // Reset restores crate positions
  resetLegoWorldState(state, 1440, 64);
  assert.equal(state.crates[0].x, startX);
  assert.equal(state.crates[0].smashed, false);
  assert.equal(state.totalBrickSmashes, 0);
});
