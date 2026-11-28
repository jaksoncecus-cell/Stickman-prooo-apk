/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BoosterId =
  | 'turbo_coin'
  | 'combo_jackpot'
  | 'bounty_magnet'
  | 'mega_overdrive'
  | 'titan_vault'
  | 'godlike_surge';

export interface BoosterDefinition {
  id: BoosterId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  badge: string;
  color: string;
  accentHex: string;
  unitPrice: number;
  packPrice: number; // 3-pack price (~10-12% savings)
  packCount: number;
  bonusMultiplier: number; // Additive bonus to 1.0x base (e.g. +19.0 => 20.0x total alone)
  flatWinBonus: number;
  flatLossBonus: number;
  perComboHitCoins: number;
  crateChargeMultiplier: number;
  powerMeter: number; // 1..100 visual energy bar
}

export const MAX_EQUIPPED_BOOSTERS = 3;
export const BOOSTER_SURGE_SOFT_CAP = 95000;
export const BOOSTER_SURGE_HARD_CAP = 135000;

export const BOOSTER_CATALOG: BoosterDefinition[] = [
  {
    id: 'turbo_coin',
    name: '4X TURBO COIL',
    shortName: '4X TURBO',
    tagline: 'High-voltage coin surge for every Ranked match',
    description: 'Adds +3.0x Coin Multiplier plus +3,500 Coins on win (+1,600 C salvage on loss).',
    badge: '4X COIN',
    color: '#fbbf24',
    accentHex: 'amber',
    unitPrice: 1800,
    packPrice: 4800,
    packCount: 3,
    bonusMultiplier: 3.0,
    flatWinBonus: 3500,
    flatLossBonus: 1600,
    perComboHitCoins: 0,
    crateChargeMultiplier: 1,
    powerMeter: 48,
  },
  {
    id: 'combo_jackpot',
    name: 'COMBO JACKPOT',
    shortName: 'COMBO PAY',
    tagline: 'Every combo hit prints golden Coins live in combat',
    description: 'Adds +2.5x Coin Multiplier plus +750 Coins for every Max Combo hit landed.',
    badge: '+750/HIT',
    color: '#38bdf8',
    accentHex: 'sky',
    unitPrice: 2400,
    packPrice: 6400,
    packCount: 3,
    bonusMultiplier: 2.5,
    flatWinBonus: 2500,
    flatLossBonus: 1400,
    perComboHitCoins: 750,
    crateChargeMultiplier: 1,
    powerMeter: 60,
  },
  {
    id: 'bounty_magnet',
    name: '5.5X GOLD MAGNET',
    shortName: 'GOLD MAGNET',
    tagline: 'Heavy Gold Rush surge plus 2x Mystery Crate Charge',
    description: 'Adds +4.5x Coin Multiplier, +9,500 Coins on win, and doubles Crate Charge!',
    badge: '5.5X + CRATE',
    color: '#34d399',
    accentHex: 'emerald',
    unitPrice: 3200,
    packPrice: 8600,
    packCount: 3,
    bonusMultiplier: 4.5,
    flatWinBonus: 9500,
    flatLossBonus: 2800,
    perComboHitCoins: 0,
    crateChargeMultiplier: 2,
    powerMeter: 72,
  },
  {
    id: 'mega_overdrive',
    name: '8X HYPER OVERDRIVE',
    shortName: '8X OVERDRIVE',
    tagline: 'Explosive overdrive multiplier for massive Ranked hauls',
    description: 'Adds +7.0x Coin Multiplier, +9,500 Coins on win, and 1.5x Crate Charge.',
    badge: '8X HYPER',
    color: '#f472b6',
    accentHex: 'pink',
    unitPrice: 4500,
    packPrice: 12000,
    packCount: 3,
    bonusMultiplier: 7.0,
    flatWinBonus: 9500,
    flatLossBonus: 3200,
    perComboHitCoins: 0,
    crateChargeMultiplier: 1.5,
    powerMeter: 84,
  },
  {
    id: 'titan_vault',
    name: '12X TITAN VAULT',
    shortName: '12X TITAN',
    tagline: 'High-roller vault surge — stack for ~65K–100K+ wins',
    description: 'Adds +11.0x Coin Multiplier, +22,000 Coins on win, and 2.5x Crate Charge!',
    badge: '12X + 2.5X CRT',
    color: '#fb923c',
    accentHex: 'orange',
    unitPrice: 9500,
    packPrice: 25500,
    packCount: 3,
    bonusMultiplier: 11.0,
    flatWinBonus: 22000,
    flatLossBonus: 6500,
    perComboHitCoins: 0,
    crateChargeMultiplier: 2.5,
    powerMeter: 94,
  },
  {
    id: 'godlike_surge',
    name: '20X GODLIKE SURGE',
    shortName: '20X GODLIKE',
    tagline: 'Apex arena core — insane 20x surge + 1,250 Coins/hit',
    description: 'Adds +19.0x Multiplier, +36,000 Win Bonus, +1,250 C/Hit, & 3x Crate Charge!',
    badge: '20X + 1.25K/HIT',
    color: '#fde047',
    accentHex: 'yellow',
    unitPrice: 16000,
    packPrice: 42000,
    packCount: 3,
    bonusMultiplier: 19.0,
    flatWinBonus: 36000,
    flatLossBonus: 10500,
    perComboHitCoins: 1250,
    crateChargeMultiplier: 3,
    powerMeter: 100,
  },
];

export const BOOSTER_MAP: Record<BoosterId, BoosterDefinition> = BOOSTER_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<BoosterId, BoosterDefinition>
);

export type BoosterInventory = Record<BoosterId, number>;

export function createInitialBoosterInventory(): BoosterInventory {
  return {
    turbo_coin: 2,
    combo_jackpot: 2,
    bounty_magnet: 1,
    mega_overdrive: 1,
    titan_vault: 1,
    godlike_surge: 0,
  };
}

export function normalizeBoosterInventory(raw?: Partial<Record<string, number>>): BoosterInventory {
  const base: BoosterInventory = {
    turbo_coin: 0,
    combo_jackpot: 0,
    bounty_magnet: 0,
    mega_overdrive: 0,
    titan_vault: 0,
    godlike_surge: 0,
  };
  if (!raw) return createInitialBoosterInventory();
  (Object.keys(base) as BoosterId[]).forEach((id) => {
    const v = raw[id];
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      base[id] = Math.min(99, Math.floor(v));
    }
  });
  return base;
}

export function normalizeEquippedBoosters(
  equipped: unknown,
  inventory: BoosterInventory
): BoosterId[] {
  if (!Array.isArray(equipped)) return [];
  const unique: BoosterId[] = [];
  for (const item of equipped) {
    if (
      typeof item === 'string' &&
      item in BOOSTER_MAP &&
      !unique.includes(item as BoosterId) &&
      inventory[item as BoosterId] > 0
    ) {
      unique.push(item as BoosterId);
      if (unique.length >= MAX_EQUIPPED_BOOSTERS) break;
    }
  }
  return unique;
}

export function toggleEquippedBooster(
  equipped: BoosterId[],
  inventory: BoosterInventory,
  targetId: BoosterId
): { equipped: BoosterId[]; changed: boolean; isNowEquipped: boolean } {
  if (equipped.includes(targetId)) {
    return {
      equipped: equipped.filter((id) => id !== targetId),
      changed: true,
      isNowEquipped: false,
    };
  }
  if ((inventory[targetId] ?? 0) <= 0) {
    return { equipped, changed: false, isNowEquipped: false };
  }
  if (equipped.length >= MAX_EQUIPPED_BOOSTERS) {
    // Replace oldest equipped slot for fast snappy switching
    const next = [...equipped.slice(1), targetId];
    return { equipped: next, changed: true, isNowEquipped: true };
  }
  return { equipped: [...equipped, targetId], changed: true, isNowEquipped: true };
}

export function purchaseBooster(
  coins: number,
  inventory: BoosterInventory,
  equipped: BoosterId[],
  boosterId: BoosterId,
  mode: 'single' | 'pack' = 'single'
): {
  success: boolean;
  coins: number;
  inventory: BoosterInventory;
  equipped: BoosterId[];
  cost: number;
  quantityAdded: number;
} {
  const def = BOOSTER_MAP[boosterId];
  if (!def) {
    return { success: false, coins, inventory, equipped, cost: 0, quantityAdded: 0 };
  }
  const cost = mode === 'pack' ? def.packPrice : def.unitPrice;
  const qty = mode === 'pack' ? def.packCount : 1;
  if (coins < cost) {
    return { success: false, coins, inventory, equipped, cost, quantityAdded: 0 };
  }
  const nextInventory: BoosterInventory = {
    ...inventory,
    [boosterId]: Math.min(99, (inventory[boosterId] ?? 0) + qty),
  };
  let nextEquipped = equipped;
  if (!nextEquipped.includes(boosterId) && nextEquipped.length < MAX_EQUIPPED_BOOSTERS) {
    nextEquipped = [...nextEquipped, boosterId];
  }
  return {
    success: true,
    coins: coins - cost,
    inventory: nextInventory,
    equipped: nextEquipped,
    cost,
    quantityAdded: qty,
  };
}

export interface BoosterMatchPayout {
  activeBoosterIds: BoosterId[];
  totalMultiplier: number;
  multiplierCoins: number;
  flatBonusCoins: number;
  comboHitCoins: number;
  rawExtraCoins: number;
  extraCoinsAwarded: number;
  crateChargeMultiplier: number;
  wasSoftCapped: boolean;
}

export function applyBoosterSoftCap(rawExtraCoins: number): {
  cappedExtraCoins: number;
  wasSoftCapped: boolean;
} {
  if (rawExtraCoins <= BOOSTER_SURGE_SOFT_CAP) {
    return { cappedExtraCoins: Math.max(0, Math.round(rawExtraCoins)), wasSoftCapped: false };
  }
  const excess = rawExtraCoins - BOOSTER_SURGE_SOFT_CAP;
  const tapered = BOOSTER_SURGE_SOFT_CAP + Math.round(excess * 0.45);
  return {
    cappedExtraCoins: Math.min(BOOSTER_SURGE_HARD_CAP, tapered),
    wasSoftCapped: true,
  };
}

export function computeBoosterMatchPayout(params: {
  equippedIds: BoosterId[];
  baseMatchCoins: number;
  maxCombo: number;
  won: boolean;
  mode: 'ranked' | 'quick' | 'training';
}): BoosterMatchPayout {
  const { equippedIds, baseMatchCoins, maxCombo, won, mode } = params;
  if (mode !== 'ranked' || equippedIds.length === 0) {
    return {
      activeBoosterIds: [],
      totalMultiplier: 1,
      multiplierCoins: 0,
      flatBonusCoins: 0,
      comboHitCoins: 0,
      rawExtraCoins: 0,
      extraCoinsAwarded: 0,
      crateChargeMultiplier: 1,
      wasSoftCapped: false,
    };
  }

  const activeDefs = equippedIds
    .slice(0, MAX_EQUIPPED_BOOSTERS)
    .map((id) => BOOSTER_MAP[id])
    .filter(Boolean);

  if (activeDefs.length === 0) {
    return {
      activeBoosterIds: [],
      totalMultiplier: 1,
      multiplierCoins: 0,
      flatBonusCoins: 0,
      comboHitCoins: 0,
      rawExtraCoins: 0,
      extraCoinsAwarded: 0,
      crateChargeMultiplier: 1,
      wasSoftCapped: false,
    };
  }

  let additiveMult = 0;
  let flatBonus = 0;
  let comboHitRate = 0;
  let crateChargeMultiplier = 1;

  for (const def of activeDefs) {
    additiveMult += def.bonusMultiplier;
    flatBonus += won ? def.flatWinBonus : def.flatLossBonus;
    comboHitRate += def.perComboHitCoins;
    crateChargeMultiplier = Math.max(crateChargeMultiplier, def.crateChargeMultiplier);
  }

  // On defeats, multiplier gives 45% strength so losses still feel salvageable without beating wins
  const effectiveAdditiveMult = won ? additiveMult : additiveMult * 0.45;
  const totalMultiplier = Number((1 + effectiveAdditiveMult).toFixed(1));
  const multiplierCoins = Math.round(Math.max(0, baseMatchCoins) * effectiveAdditiveMult);
  const comboHitCoins = comboHitRate > 0 ? Math.min(30000, Math.max(0, maxCombo) * comboHitRate * (won ? 1 : 0.4)) : 0;
  const rawExtraCoins = multiplierCoins + flatBonus + Math.round(comboHitCoins);
  const { cappedExtraCoins, wasSoftCapped } = applyBoosterSoftCap(rawExtraCoins);

  return {
    activeBoosterIds: activeDefs.map((d) => d.id),
    totalMultiplier,
    multiplierCoins,
    flatBonusCoins: flatBonus,
    comboHitCoins: Math.round(comboHitCoins),
    rawExtraCoins,
    extraCoinsAwarded: cappedExtraCoins,
    crateChargeMultiplier,
    wasSoftCapped,
  };
}

export function consumeEquippedBoosters(
  inventory: BoosterInventory,
  equipped: BoosterId[]
): { inventory: BoosterInventory; equipped: BoosterId[] } {
  if (equipped.length === 0) {
    return { inventory, equipped: [] };
  }
  const nextInv: BoosterInventory = { ...inventory };
  const nextEquipped: BoosterId[] = [];
  for (const id of equipped) {
    const current = nextInv[id] ?? 0;
    const remaining = Math.max(0, current - 1);
    nextInv[id] = remaining;
    // Auto-keep equipped if player still has spares for seamless continuous grind!
    if (remaining > 0) {
      nextEquipped.push(id);
    }
  }
  return { inventory: nextInv, equipped: nextEquipped };
}

export function estimateBoosterWinPayout(
  equippedIds: BoosterId[],
  baseEstimatedCoins: number = 1800,
  sampleCombo: number = 10
): { totalMultiplier: number; estimatedTotalCoins: number; extraCoins: number } {
  const sim = computeBoosterMatchPayout({
    equippedIds,
    baseMatchCoins: baseEstimatedCoins,
    maxCombo: sampleCombo,
    won: true,
    mode: 'ranked',
  });
  return {
    totalMultiplier: sim.totalMultiplier,
    extraCoins: sim.extraCoinsAwarded,
    estimatedTotalCoins: baseEstimatedCoins + sim.extraCoinsAwarded,
  };
}

export function rollRandomBoosterDrop(randomRoll: number = Math.random()): BoosterId {
  if (randomRoll < 0.28) return 'turbo_coin';
  if (randomRoll < 0.54) return 'combo_jackpot';
  if (randomRoll < 0.72) return 'bounty_magnet';
  if (randomRoll < 0.87) return 'mega_overdrive';
  if (randomRoll < 0.96) return 'titan_vault';
  return 'godlike_surge';
}
