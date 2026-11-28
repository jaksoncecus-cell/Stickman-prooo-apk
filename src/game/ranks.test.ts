import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RANKS,
  DIFFICULTIES,
  AI_DIFFICULTY_PROFILES,
  ALL_BOT_CHARACTER_IDS,
  WATER_BOT_CHARACTER_IDS,
  POWERHOUSE_BOT_CHARACTER_IDS,
  SPAMMY_BOT_CHARACTER_IDS,
  getCurrentRank,
  getNextRank,
  calculateRankProgress,
  applyMatchRewards,
  getInitialProfile,
  generateRandomOpponent,
  pickBotCharacterId,
  pickBotCharacterIdForDifficulty,
  getAiDifficultyProfile,
  getCharacterMaxComboHits,
  getCharacterKillComboUlt,
  pickGodOneShotComboStep,
  pickGodSweatTactic,
  resetProfile,
} from './ranks';

test('24 ranks (including 3 God Bot ranks) and 12 difficulties are defined with ascending XP requirements', () => {
  assert.equal(RANKS.length, 24);
  assert.equal(Object.keys(DIFFICULTIES).length, 12);
  assert.equal(Object.keys(AI_DIFFICULTY_PROFILES).length, 12);
  for (let i = 0; i < RANKS.length - 1; i++) {
    assert.ok(
      RANKS[i + 1].requiredXp > RANKS[i].requiredXp,
      `Rank ${RANKS[i + 1].name} XP should be greater than ${RANKS[i].name}`
    );
  }
  assert.equal(RANKS[20].name, 'Absolute Rank');
  assert.equal(RANKS[21].name, 'God Initiate');
  assert.equal(RANKS[22].name, 'God Sovereign');
  assert.equal(RANKS[23].name, 'True God');
  assert.equal(RANKS[23].tier, 'True God');
  assert.equal(DIFFICULTIES.absolute.step, 11);
  assert.equal(DIFFICULTIES.absolute.label, 'Absolute Difficulty');
  assert.equal(DIFFICULTIES.true_god.step, 12);
  assert.equal(DIFFICULTIES.true_god.label, 'God');
});

test('getCurrentRank correctly maps XP to 24 rank tiers including God Bot ranks', () => {
  assert.equal(getCurrentRank(0).name, 'Novice I');
  assert.equal(getCurrentRank(599).name, 'Novice I');
  assert.equal(getCurrentRank(600).name, 'Novice II');
  assert.equal(getCurrentRank(2500).name, 'Contender I');
  assert.equal(getCurrentRank(82000).name, 'God of Combat');
  assert.equal(getCurrentRank(95000).name, 'Kratos God');
  assert.equal(getCurrentRank(114999).name, 'Kratos God');
  assert.equal(getCurrentRank(115000).name, 'Absolute Rank');
  assert.equal(getCurrentRank(140000).name, 'God Initiate');
  assert.equal(getCurrentRank(175000).name, 'God Sovereign');
  assert.equal(getCurrentRank(215000).name, 'True God');
  assert.equal(getCurrentRank(999999).name, 'True God');
});

test('calculateRankProgress returns percentage between current and next rank', () => {
  const rank1 = RANKS[0]; // Novice I: 0
  const rank2 = RANKS[1]; // Novice II: 600
  const progress = calculateRankProgress(300, rank1, rank2);
  assert.equal(progress, 50);

  const topRank = RANKS[RANKS.length - 1];
  assert.equal(calculateRankProgress(250000, topRank, null), 100);
});

test('applyMatchRewards calculates rebalanced XP, bonuses, and loss penalty', () => {
  const profile = getInitialProfile();
  const result = applyMatchRewards(profile, true, 'medium', 5);

  assert.ok(result.xpEarned >= DIFFICULTIES.medium.xpReward);
  assert.equal(DIFFICULTIES.easy.xpReward, 120);
  assert.equal(DIFFICULTIES.medium.xpReward, 180);
  assert.ok(result.coinsEarned >= DIFFICULTIES.medium.coinReward);
  assert.equal(result.updatedProfile.wins, 1);
  assert.equal(result.updatedProfile.winStreak, 1);

  // Playing against a difficulty in Quick Battle yields NO money and NO XP (practice only)
  const quickResult = applyMatchRewards(profile, true, 'kratos_god', 8, 'quick');
  assert.equal(quickResult.xpEarned, 0);
  assert.equal(quickResult.coinsEarned, 0);

  // Test rank up
  const highXpResult = applyMatchRewards(
    { ...profile, xp: 590 },
    true,
    'hard',
    10
  );
  assert.equal(highXpResult.didRankUp, true);
  assert.ok(highXpResult.newRank.id > 1);

  // Test XP Loss Penalty on Ranked Loss (capped at 180)
  const lossResult = applyMatchRewards(
    { ...profile, xp: 10000, rankId: 7 },
    false,
    'medium',
    0,
    'ranked'
  );
  // 3% of 10000 is 300, but cap is 180
  assert.equal(lossResult.xpEarned, -180);
  assert.equal(lossResult.updatedProfile.xp, 9820);
});

test('generateRandomOpponent generates bot with valid username and scaled difficulty mapping', () => {
  const opp = generateRandomOpponent(1);
  assert.ok(opp.username.length > 0);
  assert.ok(opp.character.color.startsWith('#'));
  assert.equal(opp.difficulty, 'easy');

  // Rank 20 should map to step 10 (kratos_god)
  const kratosOpp = generateRandomOpponent(20);
  assert.equal(kratosOpp.difficulty, 'kratos_god');

  // Rank 21 (Absolute Rank) should map to step 11 (absolute)
  const absOpp = generateRandomOpponent(21);
  assert.equal(absOpp.difficulty, 'absolute');

  // Ranks 22-24 (God Bot ranks) should map to step 12 (true_god)
  assert.equal(generateRandomOpponent(22).difficulty, 'true_god');
  assert.equal(generateRandomOpponent(24).difficulty, 'true_god');

  // Rank 10 should map to step 5 (expert)
  const expertOpp = generateRandomOpponent(10);
  assert.equal(expertOpp.difficulty, 'expert');
});

test('Absolute Difficulty is strictly smarter and faster than Kratos God with unbuffed 1.0x fair stats', () => {
  const kratosCfg = DIFFICULTIES.kratos_god;
  const absCfg = DIFFICULTIES.absolute;
  const kratosAi = getAiDifficultyProfile('kratos_god');
  const absAi = getAiDifficultyProfile('absolute');

  assert.ok(absCfg.aiReactionDelay[0] < kratosCfg.aiReactionDelay[0]);
  assert.ok(absCfg.aiReactionDelay[1] < kratosCfg.aiReactionDelay[1]);
  assert.ok(absCfg.dashChance > kratosCfg.dashChance);
  assert.ok(absCfg.attackAggression > kratosCfg.attackAggression);
  // Both have removed HP and damage buffs (fair 100% stats)
  assert.equal(absCfg.damageMultiplier, 1.0);
  assert.equal(absCfg.hpMultiplier, 1.0);
  assert.equal(kratosCfg.damageMultiplier, 1.0);
  assert.equal(kratosCfg.hpMultiplier, 1.0);
  assert.ok(absAi.walkSpeed > kratosAi.walkSpeed);
  assert.ok(absAi.breakoutChance > kratosAi.breakoutChance);
  assert.ok(absAi.evadeChance > kratosAi.evadeChance);
  assert.ok(absAi.dodgeChance > kratosAi.dodgeChance);
  assert.ok(absAi.ultChance > kratosAi.ultChance);
  assert.ok(absAi.dashCooldownAfterBreakout < kratosAi.dashCooldownAfterBreakout);
  assert.ok(absAi.dashCooldownAfterEvade < kratosAi.dashCooldownAfterEvade);
  assert.ok(absAi.decisionDelayAfterEvade < kratosAi.decisionDelayAfterEvade);
  assert.equal(absAi.smartReadAllAttacks, true);
  assert.equal(absAi.smartProjectileDodge, true);
});

test('resetProfile resets profile to initial clean state', () => {
  const reset = resetProfile();
  assert.equal(reset.xp, 0);
  assert.equal(reset.rankId, 1);
  assert.equal(reset.wins, 0);
  assert.equal(reset.losses, 0);
});

test('bots randomly pick across all playable characters without glazing only newer ones', () => {
  const allowed = new Set<string>(ALL_BOT_CHARACTER_IDS);
  const pickedSet = new Set<string>();

  for (let i = 0; i < ALL_BOT_CHARACTER_IDS.length; i++) {
    const picked = pickBotCharacterId((i + 0.5) / ALL_BOT_CHARACTER_IDS.length);
    assert.ok(allowed.has(picked), `Unexpected bot character: ${picked}`);
    pickedSet.add(picked);
  }
  assert.equal(pickedSet.size, ALL_BOT_CHARACTER_IDS.length);
  assert.ok(pickedSet.has('white'));
  assert.ok(pickedSet.has('lightning'));
  assert.ok(pickedSet.has('dragon'));
  assert.ok(pickedSet.has('titan'));
  assert.ok(pickedSet.has('superman'));
  assert.ok(pickedSet.has('qattara'));
  assert.ok(pickedSet.has('monkeyking'));

  const seenRanked = new Set<string>();
  for (let i = 0; i < 200; i++) {
    const opp = generateRandomOpponent((i % 21) + 1);
    assert.ok(
      allowed.has(opp.character.playableId),
      `Ranked opponent used invalid character: ${opp.character.playableId}`
    );
    seenRanked.add(opp.character.playableId);
  }
  assert.ok(seenRanked.size >= 15, `Expected broad random variety, got ${seenRanked.size}`);
});

test('initial profile grants 4,000,000 welcoming coins and ranked rewards scale up', () => {
  const initial = getInitialProfile();
  assert.equal(initial.coins, 4000000, `Expected 4000000 welcome coins, got ${initial.coins}`);
  assert.ok(DIFFICULTIES.easy.coinReward >= 1200);
  assert.ok(DIFFICULTIES.medium.coinReward >= 1800);

  const reset = resetProfile();
  assert.equal(reset.coins, 4000000, `Expected reset profile to have 40000 welcome coins, got ${reset.coins}`);
});

test('God difficulty (true_god) is faster and smarter than Kratos God & Absolute with fair 1.0x stats', () => {
  const kratosCfg = DIFFICULTIES.kratos_god;
  const absCfg = DIFFICULTIES.absolute;
  const godCfg = DIFFICULTIES.true_god;
  const kratosAi = getAiDifficultyProfile('kratos_god');
  const absAi = getAiDifficultyProfile('absolute');
  const godAi = getAiDifficultyProfile('true_god');

  assert.equal(godCfg.label, 'God');
  assert.equal(godCfg.step, 12);
  assert.equal(godCfg.hpMultiplier, 1.0);
  assert.equal(godCfg.damageMultiplier, 1.0);
  assert.deepEqual(godCfg.aiReactionDelay, [0, 0]);
  assert.ok(godCfg.dashChance > absCfg.dashChance && godCfg.dashChance > kratosCfg.dashChance);
  assert.ok(godAi.walkSpeed > absAi.walkSpeed && godAi.walkSpeed > kratosAi.walkSpeed);
  assert.ok(godAi.evadeChance > absAi.evadeChance && godAi.evadeChance > kratosAi.evadeChance);
  assert.ok(godAi.dodgeChance > absAi.dodgeChance && godAi.dodgeChance > kratosAi.dodgeChance);
  assert.ok(godAi.ultRange > absAi.ultRange);
  assert.ok(godAi.dashCooldownAfterBreakout < absAi.dashCooldownAfterBreakout);
  assert.ok(godAi.dashCooldownAfterEvade < absAi.dashCooldownAfterEvade);
  assert.ok(godAi.decisionDelayAfterUlt < absAi.decisionDelayAfterUlt);
  assert.equal(godAi.knowsOneShotCombos, true);
  assert.equal(absAi.knowsOneShotCombos, false);
  assert.equal(kratosAi.knowsOneShotCombos, false);
});

test('Bot difficulty selection heavily prioritizes high-damage powerhouse characters and never prioritizes Water Boy', () => {
  let powerhouseCount = 0;
  let waterCount = 0;
  const samples = 100;
  for (let i = 0; i < samples; i++) {
    const pick = pickBotCharacterIdForDifficulty('true_god', i / samples);
    if ((POWERHOUSE_BOT_CHARACTER_IDS as readonly string[]).includes(pick)) powerhouseCount++;
    if ((WATER_BOT_CHARACTER_IDS as readonly string[]).includes(pick)) waterCount++;
  }
  assert.ok(powerhouseCount >= 85, `Expected >=85% powerhouse characters, got ${powerhouseCount}`);
  assert.equal(waterCount, 0, 'Water Boy should never be selected in competitive difficulty');

  let medPowerhouse = 0;
  let medWater = 0;
  for (let i = 0; i < samples; i++) {
    const pick = pickBotCharacterIdForDifficulty('medium', i / samples);
    if ((POWERHOUSE_BOT_CHARACTER_IDS as readonly string[]).includes(pick)) medPowerhouse++;
    if ((WATER_BOT_CHARACTER_IDS as readonly string[]).includes(pick)) medWater++;
  }
  assert.ok(medPowerhouse >= 65, `Expected >=65% powerhouse in medium, got ${medPowerhouse}`);
  assert.equal(medWater, 0, 'Water Boy should not be selected in bot matches');
});

test('God difficulty plans one-shot combos (M1 chain -> extender/uppercut -> kill ult) for every playable character', () => {
  for (const id of ALL_BOT_CHARACTER_IDS) {
    const maxHits = getCharacterMaxComboHits(id);
    assert.ok(maxHits >= 3 && maxHits <= 6, `Invalid maxComboHits for ${id}: ${maxHits}`);

    const killUlt = getCharacterKillComboUlt(id, true);
    assert.ok(/^ultimate_[1-8]$/.test(killUlt), `Invalid kill ult for ${id}: ${killUlt}`);

    // Mid-combo close M1 should keep chaining hits cleanly before cash-out
    const midChain = pickGodOneShotComboStep({
      characterId: id,
      absDist: 90,
      comboIndex: 1,
      comboTimer: 40,
      ultMeter: 100,
      outerEarthReady: false,
      extenderReady: false,
      farM1Ready: false,
      uppercutAllowed: true,
      dashReady: true,
      oppIsInComboState: true,
      oppIsAirborne: false,
    });
    if (id === 'elemental') {
      assert.equal(midChain.type, 'punch');
    } else {
      assert.equal(midChain.type, 'punch');
    }

    // Final hit window with extender ready extends the combo cleanly before finisher knocks foe out of range
    const extendStep = pickGodOneShotComboStep({
      characterId: id,
      absDist: 90,
      comboIndex: maxHits - 1,
      comboTimer: 40,
      ultMeter: 40,
      outerEarthReady: false,
      extenderReady: true,
      farM1Ready: false,
      uppercutAllowed: true,
      dashReady: true,
      oppIsInComboState: true,
      oppIsAirborne: false,
    });
    assert.equal(extendStep.type, 'extender');

    // Final hit window with no extender & uppercut allowed launches into uppercut follow-up
    const uppercutStep = pickGodOneShotComboStep({
      characterId: id,
      absDist: 90,
      comboIndex: maxHits - 1,
      comboTimer: 40,
      ultMeter: 40,
      outerEarthReady: false,
      extenderReady: false,
      farM1Ready: false,
      uppercutAllowed: true,
      dashReady: true,
      oppIsInComboState: true,
      oppIsAirborne: false,
    });
    assert.equal(uppercutStep.type, 'uppercut');

    // Final hit window with full ult meter drops that character's highest-damage kill ultimate
    const cashOut = pickGodOneShotComboStep({
      characterId: id,
      absDist: 95,
      comboIndex: maxHits - 1,
      comboTimer: 40,
      ultMeter: 100,
      outerEarthReady: true,
      extenderReady: true,
      farM1Ready: false,
      uppercutAllowed: true,
      dashReady: true,
      oppIsInComboState: true,
      oppIsAirborne: false,
    });
    assert.deepEqual(cashOut, { type: 'ult', ultType: id === 'elemental' ? 'ultimate_3' : killUlt });
  }
});

test('God difficulty sweaty tactical planner handles anti-air, corner cross-up, and whiff punishes', () => {
  // Airborne player in close range -> instant anti-air uppercut
  assert.deepEqual(
    pickGodSweatTactic({
      aiX: 600,
      oppX: 680,
      arenaWidth: 1280,
      wallMargin: 80,
      absDist: 80,
      aiEvadeCharges: 2,
      aiDashCooldown: 0,
      oppIsAttacking: false,
      oppIsInComboState: false,
      oppIsAirborne: true,
      oppEvadeCharges: 1,
      uppercutAllowed: true,
      rand: 0.5,
    }),
    { type: 'anti_air_uppercut' }
  );

  // Cornered AI against left wall under attack -> ALWAYS cross-up dash toward center stage
  assert.deepEqual(
    pickGodSweatTactic({
      aiX: 110,
      oppX: 210,
      arenaWidth: 1280,
      wallMargin: 80,
      absDist: 100,
      aiEvadeCharges: 1,
      aiDashCooldown: 0,
      oppIsAttacking: true,
      oppIsInComboState: false,
      oppIsAirborne: false,
      oppEvadeCharges: 1,
      uppercutAllowed: true,
      rand: 0.99,
    }),
    { type: 'evade_crossup', dashDir: 1 }
  );

  // Player whiffing out of range -> instant whiff punish dash toward opponent
  assert.deepEqual(
    pickGodSweatTactic({
      aiX: 400,
      oppX: 660,
      arenaWidth: 1280,
      wallMargin: 80,
      absDist: 260,
      aiEvadeCharges: 0,
      aiDashCooldown: 0,
      oppIsAttacking: true,
      oppIsInComboState: false,
      oppIsAirborne: false,
      oppEvadeCharges: 1,
      uppercutAllowed: true,
      rand: 0.5,
    }),
    { type: 'whiff_punish_dash', dashDir: 1 }
  );
});


