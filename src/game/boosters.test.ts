import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOSTER_SURGE_HARD_CAP,
  BoosterId,
  MAX_EQUIPPED_BOOSTERS,
  computeBoosterMatchPayout,
  consumeEquippedBoosters,
  createInitialBoosterInventory,
  estimateBoosterWinPayout,
  purchaseBooster,
  rollRandomBoosterDrop,
  toggleEquippedBooster,
} from './boosters';

test('booster inventory starts with free samples including 12X Titan and equips up to 3 slots', () => {
  const inv = createInitialBoosterInventory();
  assert.ok(inv.turbo_coin >= 1);
  assert.ok(inv.mega_overdrive >= 1);
  assert.ok(inv.combo_jackpot >= 1);
  assert.ok(inv.bounty_magnet >= 1);
  assert.ok(inv.titan_vault >= 1);
  assert.equal(inv.godlike_surge, 0);

  let equipped: BoosterId[] = [];
  equipped = toggleEquippedBooster(equipped, inv, 'turbo_coin').equipped;
  equipped = toggleEquippedBooster(equipped, inv, 'mega_overdrive').equipped;
  equipped = toggleEquippedBooster(equipped, inv, 'titan_vault').equipped;
  assert.deepEqual(equipped, ['turbo_coin', 'mega_overdrive', 'titan_vault']);
  assert.equal(equipped.length, MAX_EQUIPPED_BOOSTERS);

  // Adding a 4th rotates oldest slot cleanly instead of exceeding 3 slots
  equipped = toggleEquippedBooster(equipped, inv, 'bounty_magnet').equipped;
  assert.deepEqual(equipped, ['mega_overdrive', 'titan_vault', 'bounty_magnet']);

  // Clicking an already-equipped booster unequips it
  equipped = toggleEquippedBooster(equipped, inv, 'titan_vault').equipped;
  assert.deepEqual(equipped, ['mega_overdrive', 'bounty_magnet']);
});

test('higher-tier boosters surge Ranked wins into 80k-135k without one-shotting 425k+ fighters', () => {
  // Entry/mid 2-slot stack hits ~30k-45k
  const midPayout = computeBoosterMatchPayout({
    equippedIds: ['turbo_coin', 'mega_overdrive'],
    baseMatchCoins: 1800,
    maxCombo: 10,
    won: true,
    mode: 'ranked',
  });
  const midTotal = 1800 + midPayout.extraCoinsAwarded;
  assert.ok(midTotal >= 28000 && midTotal <= 45000, `Expected ~30k-40k payout, got ${midTotal}`);

  // Stacking 12X Titan Vault + 20X Godlike Surge pushes Novice win over 100,000 C!
  const godlikePayout = computeBoosterMatchPayout({
    equippedIds: ['titan_vault', 'godlike_surge'],
    baseMatchCoins: 1800,
    maxCombo: 10,
    won: true,
    mode: 'ranked',
  });
  const godlikeTotal = 1800 + godlikePayout.extraCoinsAwarded;
  assert.ok(godlikeTotal >= 90000 && godlikeTotal <= 140000, `Expected ~100k+ payout, got ${godlikeTotal}`);
  assert.equal(godlikePayout.crateChargeMultiplier, 3);

  // Even 3 top boosters at high rank stay capped at BOOSTER_SURGE_HARD_CAP (still far under 425,000 Titan)
  const tripleHighRank = computeBoosterMatchPayout({
    equippedIds: ['mega_overdrive', 'titan_vault', 'godlike_surge'],
    baseMatchCoins: 16000,
    maxCombo: 25,
    won: true,
    mode: 'ranked',
  });
  assert.equal(tripleHighRank.extraCoinsAwarded, BOOSTER_SURGE_HARD_CAP);
  assert.equal(tripleHighRank.wasSoftCapped, true);

  // Quick / Training practice modes never pay booster coins
  const quickPayout = computeBoosterMatchPayout({
    equippedIds: ['titan_vault', 'godlike_surge'],
    baseMatchCoins: 0,
    maxCombo: 20,
    won: true,
    mode: 'quick',
  });
  assert.equal(quickPayout.extraCoinsAwarded, 0);
});

test('combo_jackpot and godlike_surge stack per-hit combo bonuses and consume cleanly', () => {
  const comboPayout = computeBoosterMatchPayout({
    equippedIds: ['combo_jackpot', 'godlike_surge'],
    baseMatchCoins: 1800,
    maxCombo: 12,
    won: true,
    mode: 'ranked',
  });
  // 750 + 1250 = 2000 * 12 = 24,000
  assert.equal(comboPayout.comboHitCoins, 24000);
  const total = 1800 + comboPayout.extraCoinsAwarded;
  assert.ok(total >= 90000 && total <= 135000, `Expected ~100k payout, got ${total}`);

  const inv = createInitialBoosterInventory();
  const afterConsume = consumeEquippedBoosters(inv, ['turbo_coin', 'titan_vault']);
  assert.equal(afterConsume.inventory.turbo_coin, inv.turbo_coin - 1);
  assert.equal(afterConsume.inventory.titan_vault, inv.titan_vault - 1);
  // turbo_coin had 2 so stays auto-equipped; titan_vault hit 0 so leaves slot
  assert.deepEqual(afterConsume.equipped, ['turbo_coin']);
});

test('purchasing higher boosters & 3-packs deducts coins and updates inventory safely', () => {
  const inv = createInitialBoosterInventory();
  const fail = purchaseBooster(500, inv, [], 'godlike_surge', 'single');
  assert.equal(fail.success, false);
  assert.equal(fail.coins, 500);

  const buyGodlike = purchaseBooster(40000, inv, [], 'godlike_surge', 'single');
  assert.equal(buyGodlike.success, true);
  assert.equal(buyGodlike.coins, 40000 - 16000);
  assert.equal(buyGodlike.inventory.godlike_surge, 1);
  assert.deepEqual(buyGodlike.equipped, ['godlike_surge']);

  const est = estimateBoosterWinPayout(['mega_overdrive', 'titan_vault', 'godlike_surge'], 1800, 10);
  assert.ok(est.estimatedTotalCoins >= 110000);
  assert.equal(rollRandomBoosterDrop(0.1), 'turbo_coin');
  assert.equal(rollRandomBoosterDrop(0.9), 'titan_vault');
  assert.equal(rollRandomBoosterDrop(0.98), 'godlike_surge');
});
