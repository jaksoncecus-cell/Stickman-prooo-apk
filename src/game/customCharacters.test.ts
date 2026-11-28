import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_LIST } from './characters.ts';
import {
  ALL_FAR_M1_CATALOG,
  ALL_M1_CATALOG,
  ALL_PART_SOURCES,
  ALL_ULTIMATE_CATALOG,
  ALL_UPPERCUT_CATALOG,
  applyShardRewards,
  BUILDER_CHAPTER_BADGE,
  BUILDER_UNLOCK_PURPLE_SHARDS,
  calculateMatchShardRewards,
  canUnlockBuilder,
  computeCustomBuildStats,
  computeCustomFighterMaxHp,
  craftBlueprintPiece,
  createDefaultCustomBuild,
  createDefaultPartPlacements,
  createDefaultShardWallet,
  getBlueprintCraftCost,
  getNextSlotUnlockCost,
  isBlueprintUnlocked,
  M1_VISUAL_STYLES,
  pickCustomBuildForAi,
  resolveCustomCharacterConfig,
  SLOT_UNLOCK_COSTS,
  STARTER_BLUEPRINT_IDS,
  unlockBuilderWithPurpleShards,
  unlockExtraCustomSlot,
  upsertCustomBuild,
  YOUNG_GIRL_TUTORIAL_STEPS,
} from './customCharacters.ts';

test('Every single character, part, M1, Far M1, Uppercut, and Ultimate is represented in catalogs', () => {
  assert.equal(ALL_PART_SOURCES.length, CHARACTER_LIST.length);
  assert.equal(ALL_M1_CATALOG.length, CHARACTER_LIST.length);
  assert.equal(ALL_FAR_M1_CATALOG.length, CHARACTER_LIST.length);
  assert.equal(ALL_UPPERCUT_CATALOG.length, CHARACTER_LIST.length);

  // Sum all ultimates across all characters
  let totalExpectedUlts = 0;
  for (const ch of CHARACTER_LIST) {
    totalExpectedUlts += Object.keys(ch.ultimates).length;
  }
  assert.equal(ALL_ULTIMATE_CATALOG.length, totalExpectedUlts);
  assert.ok(ALL_ULTIMATE_CATALOG.length >= 120, 'Should include 120+ ultimates from all fighters');
  assert.ok(M1_VISUAL_STYLES.length >= 8, 'Should provide distinct M1 visual styles');
});

test('Young Girl tutorial steps include all poses and cover M1 look, parts, and attacks', () => {
  assert.ok(YOUNG_GIRL_TUTORIAL_STEPS.length >= 5);
  const poses = new Set(YOUNG_GIRL_TUTORIAL_STEPS.map((s) => s.pose));
  assert.ok(poses.has('wave'));
  assert.ok(poses.has('point'));
  assert.ok(poses.has('think'));
  assert.ok(poses.has('cheer'));
  assert.ok(poses.has('proud'));
  assert.ok(YOUNG_GIRL_TUTORIAL_STEPS.some((s) => s.id === 'm1_style'));
});

test('Purple Shards accumulate from matches and unlock Build Character page at threshold', () => {
  let wallet = createDefaultShardWallet();
  assert.equal(wallet.builderUnlocked, false);
  assert.equal(canUnlockBuilder(wallet), false);

  // Training awards 0 shards
  const trainReward = calculateMatchShardRewards({
    mode: 'training',
    won: true,
    maxCombo: 12,
    difficulty: 'hard',
  });
  assert.equal(trainReward.purpleShardsEarned, 0);
  assert.equal(trainReward.diamondShardsEarned, 0);

  // Ranked matches grant purple & diamond shards and require grinding (~8+ wins for 160 Purple Shards)
  for (let i = 0; i < 12; i++) {
    const r = calculateMatchShardRewards({
      mode: 'ranked',
      won: true,
      maxCombo: 10,
      difficulty: 'hard',
      unlockedBlueprintIds: wallet.unlockedBlueprintIds,
      randomRoll: 0.2,
    });
    assert.ok(r.purpleShardsEarned >= 14);
    assert.ok(r.diamondShardsEarned >= 2);
    wallet = applyShardRewards(wallet, r);
  }

  assert.ok(BUILDER_UNLOCK_PURPLE_SHARDS >= 160);
  assert.ok(wallet.purpleShards >= BUILDER_UNLOCK_PURPLE_SHARDS);
  assert.equal(canUnlockBuilder(wallet), true);
  assert.ok(BUILDER_CHAPTER_BADGE.includes('CHAPTER 1'));

  const unlockRes = unlockBuilderWithPurpleShards(wallet);
  assert.equal(unlockRes.unlocked, true);
  assert.equal(unlockRes.wallet.builderUnlocked, true);
  assert.equal(unlockRes.wallet.unlockedSlots, 1);
  assert.equal(unlockRes.wallet.purpleShards, wallet.purpleShards - BUILDER_UNLOCK_PURPLE_SHARDS);
});

test('Extra character slots require both high Coins and Diamond Shards', () => {
  let wallet = createDefaultShardWallet();
  wallet.builderUnlocked = true;
  wallet.diamondShards = 10;

  const slot2Cost = getNextSlotUnlockCost(wallet.unlockedSlots);
  assert.ok(slot2Cost);
  assert.equal(slot2Cost.slotNumber, 2);
  assert.equal(slot2Cost.coins, SLOT_UNLOCK_COSTS[2].coins);
  assert.equal(slot2Cost.diamondShards, SLOT_UNLOCK_COSTS[2].diamondShards);

  // Fails with insufficient diamond shards even with high coins
  const failDiamond = unlockExtraCustomSlot(wallet, 10_000_000);
  assert.equal(failDiamond.success, false);
  assert.match(failDiamond.reason || '', /Diamond Shards/i);

  // Fails with insufficient coins even with enough diamond shards
  wallet.diamondShards = 40;
  const failCoins = unlockExtraCustomSlot(wallet, 500_000);
  assert.equal(failCoins.success, false);
  assert.match(failCoins.reason || '', /Coins/i);

  // Succeeds when both Coins and Diamond Shards meet cost
  const ok = unlockExtraCustomSlot(wallet, 5_000_000);
  assert.equal(ok.success, true);
  assert.equal(ok.wallet.unlockedSlots, 2);
  assert.equal(ok.wallet.diamondShards, 40 - SLOT_UNLOCK_COSTS[2].diamondShards);
  assert.equal(ok.remainingCoins, 5_000_000 - SLOT_UNLOCK_COSTS[2].coins);
});

test('Custom builds save cleanly, resolve CharacterConfig, and AIs can occasionally pick them', () => {
  let wallet = createDefaultShardWallet();
  wallet.builderUnlocked = true;
  const build = createDefaultCustomBuild(1);
  build.name = 'Omega Shadow';
  build.description = 'Built with Dragon wings, Kurama ult, and Flash speed.';
  build.ult4Source = { charId: 'narutokurama', slot: 8 };

  wallet = upsertCustomBuild(wallet, build);
  assert.equal(wallet.builds.length, 1);
  assert.equal(wallet.builds[0].name, 'Omega Shadow');

  const resolved = resolveCustomCharacterConfig(wallet.builds[0]);
  assert.equal(resolved.name, 'Omega Shadow');
  assert.equal(resolved.tagline, 'Built with Dragon wings, Kurama ult, and Flash speed.');
  assert.ok(resolved.ultimates.ult4);
  assert.equal(resolved.ultimates.ult4.name, 'Ashura Kurama: Six-Paths Ultra Big Ball');
  assert.ok(computeCustomFighterMaxHp(wallet.builds[0]) >= 1050);

  // AI picks custom fighter when random roll hits, and skips when roll is high
  assert.equal(pickCustomBuildForAi(wallet.builds, 0.05)?.name, 'Omega Shadow');
  assert.equal(pickCustomBuildForAi(wallet.builds, 0.85), null);
  assert.equal(pickCustomBuildForAi([], 0.05), null);
});

test('Blueprint Piece collection requires grinding matches or crafting with shards', () => {
  let wallet = createDefaultShardWallet();
  assert.equal(wallet.unlockedBlueprintIds.length, STARTER_BLUEPRINT_IDS.length);
  assert.equal(isBlueprintUnlocked(wallet, 'white'), true);
  assert.equal(isBlueprintUnlocked(wallet, 'tentacle'), false);

  // Crafting fails with 0 shards
  const cost = getBlueprintCraftCost('tentacle');
  assert.ok(cost.purpleShards > 0);
  const failCraft = craftBlueprintPiece(wallet, 'tentacle');
  assert.equal(failCraft.crafted, false);

  // Ranked win drops a locked fighter blueprint piece
  const dropReward = calculateMatchShardRewards({
    mode: 'ranked',
    won: true,
    maxCombo: 8,
    difficulty: 'medium',
    unlockedBlueprintIds: wallet.unlockedBlueprintIds,
    randomRoll: 0.4,
  });
  assert.ok(dropReward.blueprintDroppedId);
  wallet = applyShardRewards(wallet, dropReward);
  assert.equal(isBlueprintUnlocked(wallet, dropReward.blueprintDroppedId!), true);

  // Crafting succeeds once enough shards are earned
  wallet.purpleShards = 100;
  wallet.diamondShards = 20;
  const okCraft = craftBlueprintPiece(wallet, 'tentacle');
  assert.equal(okCraft.crafted, true);
  assert.equal(isBlueprintUnlocked(okCraft.wallet, 'tentacle'), true);
});

test('Flesh builds, direct part placements, and live stat increases/decreases compute accurately', () => {
  const heavyFlesh = createDefaultCustomBuild(1);
  heavyFlesh.bodyStyle = 'flesh';
  heavyFlesh.skinTone = '#d99a74';
  heavyFlesh.limbBulk = 1.32;
  heavyFlesh.scaleMultiplier = 1.15;
  heavyFlesh.powerFocus = 2;
  heavyFlesh.agilityFocus = -2;
  heavyFlesh.torsoPartId = 'crag';
  heavyFlesh.armsPartId = 'tentacle';
  heavyFlesh.partPlacements = {
    ...createDefaultPartPlacements(),
    arms: { offsetX: 8, offsetY: -6, scale: 1.3, angleDeg: 18 },
  };

  const heavyStats = computeCustomBuildStats(heavyFlesh);
  assert.ok(heavyStats.deltaHp > 0, 'Heavy flesh build should increase Max HP');
  assert.ok(heavyStats.deltaDamagePct > 0, 'Power focus + heavy parts should increase damage %');
  assert.ok(heavyStats.deltaReachPx > 0, 'Tentacle arms + scale should increase reach');
  assert.ok(heavyStats.deltaAttackSpeedPct < 0, 'Heavy bulk & power focus should decrease attack speed %');
  assert.ok(heavyStats.deltaMovePct < 0, 'Heavy armor + negative agility should decrease move speed %');
  assert.equal(heavyStats.evadeCharges, 2);
  assert.equal(heavyStats.deltaEvades, -1);

  const speedBuild = createDefaultCustomBuild(2);
  speedBuild.bodyStyle = 'stick';
  speedBuild.limbBulk = 0.85;
  speedBuild.scaleMultiplier = 0.92;
  speedBuild.powerFocus = -2;
  speedBuild.agilityFocus = 2;
  speedBuild.legsPartId = 'lightning';
  const speedStats = computeCustomBuildStats(speedBuild);
  assert.ok(speedStats.deltaMovePct > 0, 'Agility focus + Flash legs should increase move speed %');
  assert.ok(speedStats.deltaAttackSpeedPct > 0, 'Light stick build should increase attack speed %');
  assert.equal(speedStats.evadeCharges, 4);
  assert.equal(speedStats.deltaEvades, 1);

  // Sanitization persists partPlacements & flesh properties through upsert
  let wallet = createDefaultShardWallet();
  wallet = upsertCustomBuild(wallet, heavyFlesh);
  assert.equal(wallet.builds[0].bodyStyle, 'flesh');
  assert.equal(wallet.builds[0].skinTone, '#d99a74');
  assert.equal(wallet.builds[0].partPlacements.arms.offsetX, 8);
  assert.equal(wallet.builds[0].partPlacements.arms.angleDeg, 18);
});
