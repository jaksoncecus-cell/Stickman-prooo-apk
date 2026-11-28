import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARENA_MAPS,
  ARENA_MAP_LIST,
  DEFAULT_ARENA_MAP_ID,
  isValidArenaMapId,
  getArenaMapConfig,
  pickAiMapVote,
  pickRankedMatchVotePriority,
  resolveRankedMapVote,
} from './maps.ts';
import {
  getFrozenTundraSnowBudget,
  syncFrozenSnowPool,
  stepFrozenSnowPool,
  type FrozenSnowflake,
} from './frozenTundraGraphics.ts';
import {
  createMiyagiDojoState,
  resetMiyagiDojoState,
  stepMiyagiDojoState,
  getMiyagiDojoDustBudget,
  getMiyagiDojoDebrisBudget,
} from './miyagiDojoGraphics.ts';

test("Arena map registry includes Classic Arena, Frozen Tundra, Miyagi-Do's Dojo, and NEW Lego Man World", () => {
  assert.equal(DEFAULT_ARENA_MAP_ID, 'classic');
  assert.equal(ARENA_MAP_LIST.length, 4);
  assert.equal(isValidArenaMapId('classic'), true);
  assert.equal(isValidArenaMapId('frozen_tundra'), true);
  assert.equal(isValidArenaMapId('miyagi_dojo'), true);
  assert.equal(isValidArenaMapId('lego_world'), true);
  assert.equal(isValidArenaMapId('invalid_map'), false);

  assert.equal(ARENA_MAPS.classic.isNew, false);
  assert.equal(ARENA_MAPS.frozen_tundra.isNew, true);
  assert.equal(ARENA_MAPS.miyagi_dojo.isNew, true);
  assert.equal(ARENA_MAPS.lego_world.isNew, true);
  assert.equal(getArenaMapConfig('frozen_tundra').name, 'Frozen Tundra');
  assert.equal(getArenaMapConfig('miyagi_dojo').name, "Miyagi-Do's Dojo");
  assert.equal(getArenaMapConfig('lego_world').name, 'Lego Man World');
  assert.ok(
    ARENA_MAPS.lego_world.aiVoteWeight > ARENA_MAPS.miyagi_dojo.aiVoteWeight,
    'Newest Lego Man World map should carry highest AI vote weight'
  );
});

test('AI ranked map voting strongly favors new maps (Lego Man World, Miyagi-Do Dojo, Frozen Tundra)', () => {
  let newMapCount = 0;
  let legoWorldCount = 0;
  const samples = 500;
  for (let i = 0; i < samples; i++) {
    const roll = i / samples;
    const picked = pickAiMapVote(() => roll);
    if (picked !== 'classic') newMapCount++;
    if (picked === 'lego_world') legoWorldCount++;
  }
  const newShare = newMapCount / samples;
  const legoShare = legoWorldCount / samples;
  assert.ok(newShare >= 0.85, `Expected AI to vote for new maps >= 85%, got ${(newShare * 100).toFixed(1)}%`);
  assert.ok(legoShare >= 0.45, `Expected AI to favor Lego Man World >= 45%, got ${(legoShare * 100).toFixed(1)}%`);
});

test('Ranked map voting makes your vote win most ties while giving AI deciding ties in some matches', () => {
  const sequence = Array.from({ length: 9 }, (_, idx) => pickRankedMatchVotePriority(idx));
  assert.deepEqual(sequence, [
    'player',
    'player',
    'ai',
    'player',
    'player',
    'ai',
    'player',
    'player',
    'ai',
  ]);
  assert.equal(sequence[0], 'player', 'First ranked match always respects player deciding vote');
  const playerCount = sequence.filter((p) => p === 'player').length;
  const aiCount = sequence.filter((p) => p === 'ai').length;
  assert.ok(playerCount > aiCount && aiCount > 0, 'Both player votes and periodic AI votes must decide matches');

  const unanimousDojo = resolveRankedMapVote('miyagi_dojo', 'miyagi_dojo', 'ai');
  assert.equal(unanimousDojo.winner, 'miyagi_dojo');
  assert.equal(unanimousDojo.wasTie, false);
  assert.equal(unanimousDojo.tieWinnerSource, 'unanimous');
  assert.equal(unanimousDojo.votes.miyagi_dojo, 2);

  const playerTieWin = resolveRankedMapVote('classic', 'miyagi_dojo', 'player');
  assert.equal(playerTieWin.wasTie, true);
  assert.equal(playerTieWin.winner, 'classic');
  assert.equal(playerTieWin.tieWinnerSource, 'player');
  assert.equal(playerTieWin.tiePriority, 'player');

  const aiTieWin = resolveRankedMapVote('classic', 'frozen_tundra', 'ai');
  assert.equal(aiTieWin.wasTie, true);
  assert.equal(aiTieWin.winner, 'frozen_tundra');
  assert.equal(aiTieWin.tieWinnerSource, 'ai');
  assert.equal(aiTieWin.tiePriority, 'ai');

  // Legacy RNG tiebreak signature remains supported
  assert.equal(resolveRankedMapVote('classic', 'miyagi_dojo', () => 0.25).winner, 'classic');
  assert.equal(resolveRankedMapVote('classic', 'frozen_tundra', () => 0.8).winner, 'frozen_tundra');
});

test('Frozen Tundra snow budget respects all GFX tiers and clears completely on potato/low', () => {
  assert.equal(getFrozenTundraSnowBudget('potato'), 0);
  assert.equal(getFrozenTundraSnowBudget('low'), 0);
  assert.equal(getFrozenTundraSnowBudget('medium'), 24);
  assert.equal(getFrozenTundraSnowBudget('max'), 52);
  assert.equal(getFrozenTundraSnowBudget('ultra'), 84);

  const pool: FrozenSnowflake[] = [];
  syncFrozenSnowPool(pool, 'max', 1280, 720, () => 0.4);
  assert.equal(pool.length, 52);

  for (let i = 0; i < 400; i++) {
    stepFrozenSnowPool(pool, 1, 1280, 560);
  }
  assert.equal(pool.length, 52);
  assert.ok(pool.every((f) => f.y <= 560));

  syncFrozenSnowPool(pool, 'potato', 1280, 720);
  assert.equal(pool.length, 0);
});

test("Miyagi-Do's Dojo interactive tables react to crashes, bounce off walls, respect GFX tiers, and reset", () => {
  assert.equal(getMiyagiDojoDustBudget('potato'), 0);
  assert.equal(getMiyagiDojoDustBudget('low'), 0);
  assert.equal(getMiyagiDojoDebrisBudget('potato'), 0);
  assert.ok(getMiyagiDojoDustBudget('max') > 0);
  assert.ok(getMiyagiDojoDebrisBudget('ultra') > getMiyagiDojoDebrisBudget('max'));

  const state = createMiyagiDojoState(1440, 64);
  const teaTable = state.props.find((p) => p.id === 'tea_table');
  assert.ok(teaTable, 'tea_table prop must exist');
  const startX = teaTable.x;

  // Dash/punch directly into tea table at ground level (floorY = 740)
  const events = stepMiyagiDojoState(
    state,
    [{ x: startX, y: 740, vx: 12, vy: 0, dir: 1, state: 'dash' }],
    1,
    1440,
    740,
    64,
    'max',
    () => 0.5
  );
  assert.equal(events.length, 1);
  assert.equal(events[0].propId, 'tea_table');
  assert.equal(events[0].hard, true);
  assert.equal(teaTable.flipped, true);
  assert.ok(teaTable.vx > 5, 'Table should slide forward when crashed into');
  assert.ok(teaTable.vy < 0, 'Table should hop upward on hard crash');
  assert.ok(state.splinters.length > 0, 'Max GFX should spawn wood/ceramic crash splinters');

  // Step forward so table flies across room, tumbles, and stays inside dojo walls
  for (let i = 0; i < 90; i++) {
    stepMiyagiDojoState(state, [], 1, 1440, 740, 64, 'max', () => 0.5);
  }
  assert.ok(teaTable.x >= 64 + teaTable.width * 0.5 && teaTable.x <= 1440 - 64 - teaTable.width * 0.5);
  assert.ok(Math.abs(teaTable.angle) > 0.3, 'Table should tilt/flip after crash');

  // Verify Potato GFX clears dust & splinters while keeping table physics active
  const potatoEvents = stepMiyagiDojoState(
    state,
    [{ x: state.props[2].x, y: 740, vx: -10, vy: 0, dir: -1, state: 'punch' }],
    1,
    1440,
    740,
    64,
    'potato',
    () => 0.5
  );
  assert.ok(potatoEvents.some((e) => e.propId === 'craft_table'));
  assert.equal(state.dust.length, 0);
  assert.equal(state.splinters.length, 0);

  // Reset restores tables upright to home positions
  resetMiyagiDojoState(state, 1440, 64);
  assert.equal(teaTable.x, startX);
  assert.equal(teaTable.flipped, false);
  assert.equal(teaTable.angle, 0);
  assert.equal(state.totalCrashes, 0);
});
