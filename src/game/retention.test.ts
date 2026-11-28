import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeStyleRank,
  getStreakHeatInfo,
  createInitialRetentionState,
  claimDailyLoginReward,
  canClaimDailyLogin,
  recordMatchRetention,
  claimQuestReward,
  spinSupplyWheel,
  SUPPLY_WHEEL_WEDGES,
  syncRetentionForDate,
  equipCombatTitle,
  countUnclaimedRetentionItems,
  getFighterMasteryProgress,
  claimAchievementReward,
  rollRankedSpecialRival,
  openMysteryCrate,
  consumeStreakShield,
  resolveDoubleOrNothing,
  getNextFighterGoal,
  computeNearMissHooks,
  SPIN_FEVER_MAX,
} from './retention';

test('computeStyleRank maps combo tiers from D up to SSS', () => {
  assert.equal(computeStyleRank(1).grade, 'D');
  assert.equal(computeStyleRank(4).grade, 'C');
  assert.equal(computeStyleRank(7).grade, 'B');
  assert.equal(computeStyleRank(10).grade, 'A');
  assert.equal(computeStyleRank(15).grade, 'S');
  assert.equal(computeStyleRank(20).grade, 'SS');
  assert.equal(computeStyleRank(26).grade, 'SSS');
  assert.ok(computeStyleRank(26).bonusCoins > computeStyleRank(10).bonusCoins);
});

test('getStreakHeatInfo scales multiplier cleanly at 2, 3, and 5 wins', () => {
  assert.equal(getStreakHeatInfo(0), null);
  assert.equal(getStreakHeatInfo(1), null);
  assert.equal(getStreakHeatInfo(2)?.multiplier, 1.15);
  assert.equal(getStreakHeatInfo(3)?.multiplier, 1.25);
  assert.equal(getStreakHeatInfo(5)?.multiplier, 1.4);
});

test('daily login streak awards escalating coins and locks same-day re-claims', () => {
  const state = createInitialRetentionState('2026-11-26');
  assert.equal(canClaimDailyLogin(state, '2026-11-26'), true);

  const day1 = claimDailyLoginReward(state, '2026-11-26');
  assert.equal(day1.reward?.day, 1);
  assert.equal(day1.reward?.coins, 1000);
  assert.equal(canClaimDailyLogin(day1.nextState, '2026-11-26'), false);

  const duplicate = claimDailyLoginReward(day1.nextState, '2026-11-26');
  assert.equal(duplicate.reward, null);

  const day2 = claimDailyLoginReward(day1.nextState, '2026-11-27');
  assert.equal(day2.reward?.day, 2);
  assert.equal(day2.reward?.coins, 1750);

  const day3 = claimDailyLoginReward(day2.nextState, '2026-11-28');
  assert.equal(day3.reward?.day, 3);
  assert.equal(day3.reward?.spinTokens, 1);
  assert.equal(day3.nextState.spinTokens, 2);
});

test('recordMatchRetention increments quests, grants spin token on 3rd win, and unlocks titles', () => {
  let state = createInitialRetentionState('2026-11-26');
  const startSpins = state.spinTokens;

  // 3 wins -> 1 spin token + combo 14 title/quest progress
  for (let i = 0; i < 3; i++) {
    const out = recordMatchRetention(
      state,
      {
        mode: 'ranked',
        won: true,
        characterId: 'white',
        maxCombo: i === 2 ? 15 : 5,
        damageDealt: 1100,
        ultimatesUsed: 2,
        durationSeconds: 32,
        currentWinStreak: i + 1,
      },
      '2026-11-26'
    );
    state = out.nextState;
    if (i === 2) {
      assert.equal(out.earnedSpinTokenFromWins, true);
      assert.equal(state.winsTowardNextSpin, 0);
      assert.equal(state.spinTokens, startSpins + 1);
      assert.ok(state.unlockedTitles.includes('combo_artist'));
      assert.ok(state.unlockedTitles.includes('hot_streak'));
    }
  }

  // Claim any completed quest cleanly
  const readyQuest = state.quests.find((q) => q.progress >= q.target);
  assert.ok(readyQuest);
  if (readyQuest) {
    const claimRes = claimQuestReward(state, readyQuest.id);
    assert.ok(claimRes.claimedQuest);
    assert.equal(claimRes.claimedQuest?.claimed, true);
    const secondClaim = claimQuestReward(claimRes.nextState, readyQuest.id);
    assert.equal(secondClaim.claimedQuest, null);
  }
});

test('supply spin wheel consumes token, grants deterministic wedge, and handles bonus spins', () => {
  const state = createInitialRetentionState('2026-11-26');
  assert.equal(state.spinTokens, 1);

  const first = spinSupplyWheel(state, 0.01);
  assert.ok(first);
  assert.equal(first?.wedge.id, SUPPLY_WHEEL_WEDGES[0].id);
  assert.equal(first?.nextState.spinTokens, 0);

  const emptySpin = spinSupplyWheel(first!.nextState, 0.5);
  assert.equal(emptySpin, null);
});

test('syncRetentionForDate rotates quests and grants 1 daily spin on new calendar day', () => {
  const day1 = createInitialRetentionState('2026-11-26');
  const spent = { ...day1, spinTokens: 0 };
  const day2 = syncRetentionForDate(spent, '2026-11-27');
  assert.equal(day2.questDateKey, '2026-11-27');
  assert.equal(day2.spinTokens, 1);
  assert.equal(day2.quests.length, 4);

  const equipped = equipCombatTitle(day2, 'rookie');
  assert.equal(equipped.equippedTitleId, 'rookie');
  assert.ok(countUnclaimedRetentionItems(equipped, '2026-11-27') >= 1);
});

test('fighter mastery levels up, achievements unlock & claim once, and nemesis/bounty flow works', () => {
  assert.equal(getFighterMasteryProgress(0).level, 1);
  assert.equal(getFighterMasteryProgress(120).level, 2);

  let state = createInitialRetentionState('2026-11-26');
  const loss = recordMatchRetention(
    state,
    {
      mode: 'ranked',
      won: false,
      characterId: 'flash',
      maxCombo: 4,
      damageDealt: 600,
      ultimatesUsed: 1,
      durationSeconds: 40,
      currentWinStreak: 0,
      opponentName: 'BotViper',
      opponentCharacterId: 'naruto',
    },
    '2026-11-26'
  );
  state = loss.nextState;
  assert.equal(state.activeNemesis?.name, 'BotViper');
  assert.equal(rollRankedSpecialRival(state, 0.1)?.kind, 'nemesis');

  const revengeWin = recordMatchRetention(
    state,
    {
      mode: 'ranked',
      won: true,
      characterId: 'flash',
      maxCombo: 11,
      damageDealt: 1050,
      ultimatesUsed: 2,
      durationSeconds: 18,
      currentWinStreak: 1,
      playerHpRatio: 0.2,
      gotFirstStrike: true,
      wasNemesisTarget: true,
    },
    '2026-11-26'
  );
  state = revengeWin.nextState;
  assert.equal(state.activeNemesis, null);
  assert.ok(revengeWin.newMasteryLevel >= 2);
  assert.ok(revengeWin.microBonusCoinsTotal >= 150 + 400 + 300 + 1500);
  assert.ok(revengeWin.newlyUnlockedAchievements.some((a) => a.id === 'ach_first_win'));

  const claimAch = claimAchievementReward(state, 'ach_first_win');
  assert.equal(claimAch.claimed?.rewardCoins, 1500);
  const dupAch = claimAchievementReward(claimAch.nextState, 'ach_first_win');
  assert.equal(dupAch.claimed, null);
});

test('mystery crates open, charge from matches, and award mythic drops with pity', () => {
  let state = createInitialRetentionState('2026-11-26');
  assert.equal(state.pendingCrates.length, 1);

  const opened = openMysteryCrate(state, 0.2);
  assert.ok(opened);
  assert.equal(opened?.drop.rarity, 'bronze');
  assert.ok((opened?.drop.coins ?? 0) >= 1600);
  assert.equal(opened?.nextState.pendingCrates.length, 0);
  assert.equal(opened?.nextState.cratesOpened, 1);

  state = opened!.nextState;
  // Starter crateCharge is 55; one Ranked Win (+50) pushes past 100 and awards a crate
  const winOut = recordMatchRetention(
    state,
    {
      mode: 'ranked',
      won: true,
      characterId: 'white',
      maxCombo: 6,
      damageDealt: 1000,
      ultimatesUsed: 1,
      durationSeconds: 28,
      currentWinStreak: 1,
    },
    '2026-11-26'
  );
  assert.ok(winOut.earnedCrate !== null);
  assert.equal(winOut.nextState.pendingCrates.length, 1);
});

test('spin fever guarantees high-tier wedges when full and streak shield protects streaks', () => {
  const readyFever = {
    ...createInitialRetentionState('2026-11-26'),
    spinTokens: 2,
    spinFever: SPIN_FEVER_MAX,
  };
  const feverSpin = spinSupplyWheel(readyFever, 0.01);
  assert.ok(feverSpin);
  assert.equal(feverSpin?.wasFeverSpin, true);
  assert.equal(feverSpin?.nextState.spinFever, 0);
  assert.ok(
    feverSpin!.wedge.coins >= 4500 ||
      feverSpin!.wedge.xp >= 250 ||
      feverSpin!.wedge.bonusSpins > 0
  );

  const shieldState = { ...createInitialRetentionState('2026-11-26'), streakShields: 1 };
  const shieldUse = consumeStreakShield(shieldState);
  assert.equal(shieldUse.saved, true);
  assert.equal(shieldUse.nextState.streakShields, 0);
  assert.equal(consumeStreakShield(shieldUse.nextState).saved, false);
});

test('double-or-nothing, next fighter goal, and near-miss hooks calculate accurately', () => {
  const winFlip = resolveDoubleOrNothing(1000, 0.2);
  assert.equal(winFlip.won, true);
  assert.equal(winFlip.deltaCoins, 1000);
  assert.equal(winFlip.finalBonusCoins, 2000);

  const loseFlip = resolveDoubleOrNothing(1000, 0.8);
  assert.equal(loseFlip.won, false);
  assert.equal(loseFlip.deltaCoins, -1000);
  assert.equal(loseFlip.finalBonusCoins, 0);

  const fighters = [
    { id: 'white', name: 'White', price: 0, isFree: true, color: '#fff' },
    { id: 'titan', name: 'Titan', price: 8500, color: '#f59e0b' },
    { id: 'superman', name: 'Superman', price: 15000, color: '#2563eb' },
  ];
  const affordGoal = getNextFighterGoal(9000, ['white'], fighters);
  assert.equal(affordGoal?.id, 'titan');
  assert.equal(affordGoal?.canAfford, true);

  const closeGoal = getNextFighterGoal(7000, ['white'], fighters);
  assert.equal(closeGoal?.id, 'titan');
  assert.equal(closeGoal?.canAfford, false);
  assert.equal(closeGoal?.coinsRemaining, 1500);
  assert.ok((closeGoal?.progressPercent ?? 0) >= 80);

  const hooks = computeNearMissHooks({
    xp: 90,
    coins: 7000,
    nextRankName: 'Novice II',
    nextRankRequiredXp: 150,
    retention: { ...createInitialRetentionState('2026-11-26'), spinTokens: 0, winsTowardNextSpin: 2 },
    nextFighterGoal: closeGoal,
  });
  assert.ok(hooks.some((h) => h.id === 'rank_up_close'));
  assert.ok(hooks.some((h) => h.id === 'spin_1win'));
});
