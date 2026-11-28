/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const ADDICTING_HUB_STORAGE_KEY = 'stickman_addicting_hub_v1';
export const PIGGY_VAULT_MAX_COINS = 6000;
export const PIGGY_VAULT_MAX_SHARDS = 24;
export const PIGGY_VAULT_SMASH_MIN_COINS = 2500;
export const HOURLY_DROP_COOLDOWN_MS = 60 * 60 * 1000;

export type ScratchSymbolId =
  | 'jackpot_777'
  | 'purple_orb'
  | 'diamond_gem'
  | 'coin_stack'
  | 'spin_star'
  | 'brick_stud';

export interface ScratchSymbolDef {
  id: ScratchSymbolId;
  label: string;
  badge: string;
  color: string;
  rewardText: string;
  coins: number;
  purpleShards: number;
  diamondShards: number;
  spinTokens: number;
}

export const SCRATCH_SYMBOLS: Record<ScratchSymbolId, ScratchSymbolDef> = {
  jackpot_777: {
    id: 'jackpot_777',
    label: '777 JACKPOT',
    badge: '777',
    color: '#fde047',
    rewardText: '2,800 C + 8P + 2D',
    coins: 2800,
    purpleShards: 8,
    diamondShards: 2,
    spinTokens: 0,
  },
  purple_orb: {
    id: 'purple_orb',
    label: 'SHARD SURGE',
    badge: 'SHRD',
    color: '#c084fc',
    rewardText: '900 C + 12 Purple',
    coins: 900,
    purpleShards: 12,
    diamondShards: 0,
    spinTokens: 0,
  },
  diamond_gem: {
    id: 'diamond_gem',
    label: 'DIAMOND HIT',
    badge: 'DIAM',
    color: '#38bdf8',
    rewardText: '1,100 C + 3 Diamond',
    coins: 1100,
    purpleShards: 0,
    diamondShards: 3,
    spinTokens: 0,
  },
  coin_stack: {
    id: 'coin_stack',
    label: 'GOLD VAULT',
    badge: 'GOLD',
    color: '#fbbf24',
    rewardText: '1,650 Coins',
    coins: 1650,
    purpleShards: 0,
    diamondShards: 0,
    spinTokens: 0,
  },
  spin_star: {
    id: 'spin_star',
    label: 'LUCKY SPIN',
    badge: 'SPIN',
    color: '#fb7185',
    rewardText: '750 C + 1 Spin Token',
    coins: 750,
    purpleShards: 0,
    diamondShards: 0,
    spinTokens: 1,
  },
  brick_stud: {
    id: 'brick_stud',
    label: 'LEGO STUD',
    badge: 'STUD',
    color: '#ef4444',
    rewardText: '850 C + 6 Purple',
    coins: 850,
    purpleShards: 6,
    diamondShards: 0,
    spinTokens: 0,
  },
};

export interface ScratchCardBoard {
  id: string;
  cells: ScratchSymbolId[];
  revealed: boolean[];
  isResolved: boolean;
  matchedSymbol: ScratchSymbolId | null;
  payoutCoins: number;
  payoutPurpleShards: number;
  payoutDiamondShards: number;
  payoutSpinTokens: number;
}

export type BountyMetric =
  | 'matches'
  | 'wins'
  | 'max_combo'
  | 'ults_in_match'
  | 'clutch_win'
  | 'custom_win'
  | 'orbs_collected';

export interface BountyContract {
  id: string;
  title: string;
  description: string;
  metric: BountyMetric;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardPurpleShards: number;
  rewardScratchTickets: number;
  claimed: boolean;
}

interface BountyTemplate {
  id: string;
  title: string;
  description: string;
  metric: BountyMetric;
  target: number;
  rewardCoins: number;
  rewardPurpleShards: number;
  rewardScratchTickets: number;
}

const BOUNTY_POOL: BountyTemplate[] = [
  {
    id: 'b_combo_10',
    title: 'COMBO MANIAC',
    description: 'Land a 10+ hit combo in any battle',
    metric: 'max_combo',
    target: 10,
    rewardCoins: 1800,
    rewardPurpleShards: 8,
    rewardScratchTickets: 1,
  },
  {
    id: 'b_matches_3',
    title: 'ARENA GRINDER',
    description: 'Complete 3 Ranked or Quick battles',
    metric: 'matches',
    target: 3,
    rewardCoins: 2200,
    rewardPurpleShards: 10,
    rewardScratchTickets: 1,
  },
  {
    id: 'b_clutch_win',
    title: 'LAST BREATH CLUTCH',
    description: 'Win a Ranked/Quick match below 40% HP',
    metric: 'clutch_win',
    target: 1,
    rewardCoins: 2800,
    rewardPurpleShards: 12,
    rewardScratchTickets: 1,
  },
  {
    id: 'b_ults_2',
    title: 'ULTIMATE OVERDRIVE',
    description: 'Unleash 2 Ultimates in a single match',
    metric: 'ults_in_match',
    target: 2,
    rewardCoins: 1700,
    rewardPurpleShards: 7,
    rewardScratchTickets: 1,
  },
  {
    id: 'b_orbs_3',
    title: 'LOOT ORB HUNTER',
    description: 'Smash 3 Golden Loot Orbs mid-match',
    metric: 'orbs_collected',
    target: 3,
    rewardCoins: 2000,
    rewardPurpleShards: 9,
    rewardScratchTickets: 1,
  },
  {
    id: 'b_wins_2',
    title: 'WIN STREAK BUILDER',
    description: 'Win 2 Ranked or Quick matches today',
    metric: 'wins',
    target: 2,
    rewardCoins: 2400,
    rewardPurpleShards: 10,
    rewardScratchTickets: 1,
  },
];

export interface AddictingHubState {
  piggyCoins: number;
  piggyPurpleShards: number;
  piggySmashesCount: number;
  scratchTickets: number;
  totalScratches: number;
  activeScratchCard: ScratchCardBoard | null;
  hourlyDropNextAt: number;
  hourlyDropsClaimed: number;
  bountyDate: string;
  bounties: BountyContract[];
  lifetimeLootOrbsCollected: number;
  bestHyperFeverCombo: number;
}

export function getTodayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildDailyBounties(dateKey: string): BountyContract[] {
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) % 9973;
  }
  const picked: BountyContract[] = [];
  const used = new Set<number>();
  for (let i = 0; i < 3; i++) {
    let idx = (seed + i * 2) % BOUNTY_POOL.length;
    while (used.has(idx)) {
      idx = (idx + 1) % BOUNTY_POOL.length;
    }
    used.add(idx);
    const tpl = BOUNTY_POOL[idx];
    picked.push({
      ...tpl,
      progress: 0,
      claimed: false,
    });
  }
  return picked;
}

export function createInitialAddictingHubState(now: Date = new Date()): AddictingHubState {
  const dateKey = getTodayKey(now);
  return {
    piggyCoins: 750,
    piggyPurpleShards: 3,
    piggySmashesCount: 0,
    scratchTickets: 2, // Start players hooked with 2 free scratch cards
    totalScratches: 0,
    activeScratchCard: null,
    hourlyDropNextAt: 0, // Ready immediately on first visit!
    hourlyDropsClaimed: 0,
    bountyDate: dateKey,
    bounties: buildDailyBounties(dateKey),
    lifetimeLootOrbsCollected: 0,
    bestHyperFeverCombo: 0,
  };
}

export function loadAddictingHubState(now: Date = new Date()): AddictingHubState {
  const today = getTodayKey(now);
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(ADDICTING_HUB_STORAGE_KEY) : null;
    if (!raw) {
      const init = createInitialAddictingHubState(now);
      saveAddictingHubState(init);
      return init;
    }
    const parsed = JSON.parse(raw) as Partial<AddictingHubState>;
    const bounties =
      parsed.bountyDate === today && Array.isArray(parsed.bounties) && parsed.bounties.length === 3
        ? parsed.bounties
        : buildDailyBounties(today);

    return {
      piggyCoins: typeof parsed.piggyCoins === 'number' ? Math.max(0, Math.min(PIGGY_VAULT_MAX_COINS, parsed.piggyCoins)) : 750,
      piggyPurpleShards:
        typeof parsed.piggyPurpleShards === 'number'
          ? Math.max(0, Math.min(PIGGY_VAULT_MAX_SHARDS, parsed.piggyPurpleShards))
          : 3,
      piggySmashesCount: typeof parsed.piggySmashesCount === 'number' ? Math.max(0, parsed.piggySmashesCount) : 0,
      scratchTickets: typeof parsed.scratchTickets === 'number' ? Math.max(0, parsed.scratchTickets) : 2,
      totalScratches: typeof parsed.totalScratches === 'number' ? Math.max(0, parsed.totalScratches) : 0,
      activeScratchCard: parsed.activeScratchCard ?? null,
      hourlyDropNextAt: typeof parsed.hourlyDropNextAt === 'number' ? parsed.hourlyDropNextAt : 0,
      hourlyDropsClaimed: typeof parsed.hourlyDropsClaimed === 'number' ? Math.max(0, parsed.hourlyDropsClaimed) : 0,
      bountyDate: today,
      bounties,
      lifetimeLootOrbsCollected:
        typeof parsed.lifetimeLootOrbsCollected === 'number' ? Math.max(0, parsed.lifetimeLootOrbsCollected) : 0,
      bestHyperFeverCombo: typeof parsed.bestHyperFeverCombo === 'number' ? Math.max(0, parsed.bestHyperFeverCombo) : 0,
    };
  } catch {
    return createInitialAddictingHubState(now);
  }
}

export function saveAddictingHubState(state: AddictingHubState): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ADDICTING_HUB_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {}
}

export function createScratchBoard(randomFn: () => number = Math.random): ScratchCardBoard {
  const keys = Object.keys(SCRATCH_SYMBOLS) as ScratchSymbolId[];
  const cells: ScratchSymbolId[] = [];
  const winRoll = randomFn();

  if (winRoll < 0.58) {
    // Winner board: pick a winning symbol and place 3 of them randomly
    const weightedPool: ScratchSymbolId[] = [
      'coin_stack',
      'coin_stack',
      'brick_stud',
      'brick_stud',
      'purple_orb',
      'spin_star',
      'diamond_gem',
      'jackpot_777',
    ];
    const winSym = weightedPool[Math.floor(randomFn() * weightedPool.length) % weightedPool.length];
    const indices = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(randomFn() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const winSlots = new Set(indices.slice(0, 3));
    const fillerPool = keys.filter((k) => k !== winSym);
    const fillerCounts: Record<string, number> = {};
    for (let i = 0; i < 9; i++) {
      if (winSlots.has(i)) {
        cells.push(winSym);
      } else {
        const candidates = fillerPool.filter((k) => (fillerCounts[k] || 0) < 2);
        const pick = candidates[Math.floor(randomFn() * candidates.length) % candidates.length] || fillerPool[0];
        fillerCounts[pick] = (fillerCounts[pick] || 0) + 1;
        cells.push(pick);
      }
    }
  } else {
    // Near-miss consolation board (max 2 of each symbol so player feels close!)
    const counts: Record<string, number> = {};
    for (let i = 0; i < 9; i++) {
      const candidates = keys.filter((k) => (counts[k] || 0) < 2);
      const pick = candidates[Math.floor(randomFn() * candidates.length) % candidates.length] || keys[i % keys.length];
      counts[pick] = (counts[pick] || 0) + 1;
      cells.push(pick);
    }
  }

  return {
    id: `card_${Date.now()}_${Math.floor(randomFn() * 9999)}`,
    cells,
    revealed: Array(9).fill(false),
    isResolved: false,
    matchedSymbol: null,
    payoutCoins: 0,
    payoutPurpleShards: 0,
    payoutDiamondShards: 0,
    payoutSpinTokens: 0,
  };
}

export function startNewScratchCard(
  state: AddictingHubState,
  randomFn: () => number = Math.random
): { started: boolean; nextState: AddictingHubState; reason?: string } {
  if (state.activeScratchCard && !state.activeScratchCard.isResolved) {
    return { started: true, nextState: state };
  }
  if (state.scratchTickets <= 0) {
    return {
      started: false,
      nextState: state,
      reason: 'Need a Scratch Ticket! Win Ranked matches, claim Hourly Drop, or finish Bounties.',
    };
  }
  const board = createScratchBoard(randomFn);
  const nextState: AddictingHubState = {
    ...state,
    scratchTickets: state.scratchTickets - 1,
    activeScratchCard: board,
  };
  saveAddictingHubState(nextState);
  return { started: true, nextState };
}

export function scratchCardTile(
  state: AddictingHubState,
  index: number
): {
  changed: boolean;
  justResolved: boolean;
  nextState: AddictingHubState;
} {
  const card = state.activeScratchCard;
  if (!card || card.isResolved || index < 0 || index >= 9 || card.revealed[index]) {
    return { changed: false, justResolved: false, nextState: state };
  }
  const revealed = [...card.revealed];
  revealed[index] = true;

  // Check if any symbol has 3 revealed matches
  const revealedCounts: Partial<Record<ScratchSymbolId, number>> = {};
  let revealedTotal = 0;
  let matchedSymbol: ScratchSymbolId | null = null;
  for (let i = 0; i < 9; i++) {
    if (revealed[i]) {
      revealedTotal++;
      const sym = card.cells[i];
      const nextCount = (revealedCounts[sym] || 0) + 1;
      revealedCounts[sym] = nextCount;
      if (nextCount >= 3 && !matchedSymbol) {
        matchedSymbol = sym;
      }
    }
  }

  let isResolved = false;
  let payoutCoins = 0;
  let payoutPurpleShards = 0;
  let payoutDiamondShards = 0;
  let payoutSpinTokens = 0;

  if (matchedSymbol) {
    isResolved = true;
    const def = SCRATCH_SYMBOLS[matchedSymbol];
    payoutCoins = def.coins;
    payoutPurpleShards = def.purpleShards;
    payoutDiamondShards = def.diamondShards;
    payoutSpinTokens = def.spinTokens;
  } else if (revealedTotal >= 9) {
    // Guaranteed minimum consolation prize so scratching always feels rewarding!
    isResolved = true;
    payoutCoins = 450;
    payoutPurpleShards = 2;
  }

  const nextCard: ScratchCardBoard = {
    ...card,
    revealed,
    isResolved,
    matchedSymbol,
    payoutCoins,
    payoutPurpleShards,
    payoutDiamondShards,
    payoutSpinTokens,
  };
  const nextState: AddictingHubState = {
    ...state,
    totalScratches: isResolved ? state.totalScratches + 1 : state.totalScratches,
    activeScratchCard: nextCard,
  };
  saveAddictingHubState(nextState);
  return { changed: true, justResolved: isResolved, nextState };
}

export function smashPiggyVault(state: AddictingHubState): {
  smashed: boolean;
  nextState: AddictingHubState;
  coinsAwarded: number;
  purpleShardsAwarded: number;
  reason?: string;
} {
  if (state.piggyCoins < PIGGY_VAULT_SMASH_MIN_COINS) {
    return {
      smashed: false,
      nextState: state,
      coinsAwarded: 0,
      purpleShardsAwarded: 0,
      reason: `Charge Vault to ${PIGGY_VAULT_SMASH_MIN_COINS.toLocaleString()} C first (${state.piggyCoins.toLocaleString()} C ready).`,
    };
  }
  const coinsAwarded = state.piggyCoins;
  const purpleShardsAwarded = state.piggyPurpleShards;
  const nextState: AddictingHubState = {
    ...state,
    piggyCoins: 0,
    piggyPurpleShards: 0,
    piggySmashesCount: state.piggySmashesCount + 1,
  };
  saveAddictingHubState(nextState);
  return {
    smashed: true,
    nextState,
    coinsAwarded,
    purpleShardsAwarded,
  };
}

export function isHourlyDropReady(state: AddictingHubState, nowMs: number = Date.now()): boolean {
  return nowMs >= state.hourlyDropNextAt;
}

export function claimHourlySupplyDrop(
  state: AddictingHubState,
  nowMs: number = Date.now()
): {
  claimed: boolean;
  nextState: AddictingHubState;
  coinsAwarded: number;
  purpleShardsAwarded: number;
  scratchTicketsAwarded: number;
} {
  if (!isHourlyDropReady(state, nowMs)) {
    return {
      claimed: false,
      nextState: state,
      coinsAwarded: 0,
      purpleShardsAwarded: 0,
      scratchTicketsAwarded: 0,
    };
  }
  const nextState: AddictingHubState = {
    ...state,
    hourlyDropNextAt: nowMs + HOURLY_DROP_COOLDOWN_MS,
    hourlyDropsClaimed: state.hourlyDropsClaimed + 1,
    scratchTickets: state.scratchTickets + 1,
  };
  saveAddictingHubState(nextState);
  return {
    claimed: true,
    nextState,
    coinsAwarded: 1500,
    purpleShardsAwarded: 5,
    scratchTicketsAwarded: 1,
  };
}

export function claimBountyContract(
  state: AddictingHubState,
  bountyId: string
): {
  claimed: boolean;
  nextState: AddictingHubState;
  coinsAwarded: number;
  purpleShardsAwarded: number;
  scratchTicketsAwarded: number;
} {
  const idx = state.bounties.findIndex((b) => b.id === bountyId);
  if (idx < 0) {
    return { claimed: false, nextState: state, coinsAwarded: 0, purpleShardsAwarded: 0, scratchTicketsAwarded: 0 };
  }
  const b = state.bounties[idx];
  if (b.claimed || b.progress < b.target) {
    return { claimed: false, nextState: state, coinsAwarded: 0, purpleShardsAwarded: 0, scratchTicketsAwarded: 0 };
  }
  const nextBounties = state.bounties.map((item, i) => (i === idx ? { ...item, claimed: true } : item));
  const nextState: AddictingHubState = {
    ...state,
    bounties: nextBounties,
    scratchTickets: state.scratchTickets + b.rewardScratchTickets,
  };
  saveAddictingHubState(nextState);
  return {
    claimed: true,
    nextState,
    coinsAwarded: b.rewardCoins,
    purpleShardsAwarded: b.rewardPurpleShards,
    scratchTicketsAwarded: b.rewardScratchTickets,
  };
}

export function recordMatchAddictingProgress(
  prevState: AddictingHubState,
  params: {
    mode: 'ranked' | 'quick' | 'training';
    won: boolean;
    maxCombo: number;
    ultimatesUsed: number;
    playerHpRatio: number;
    orbsCollectedInMatch: number;
    isCustomFighter?: boolean;
  },
  now: Date = new Date()
): {
  nextState: AddictingHubState;
  piggyCoinsAdded: number;
  piggyShardsAdded: number;
  scratchTicketsEarned: number;
  newlyReadyBounties: BountyContract[];
} {
  if (params.mode === 'training') {
    return {
      nextState: prevState,
      piggyCoinsAdded: 0,
      piggyShardsAdded: 0,
      scratchTicketsEarned: 0,
      newlyReadyBounties: [],
    };
  }

  const today = getTodayKey(now);
  const baseBounties =
    prevState.bountyDate === today && prevState.bounties.length === 3
      ? prevState.bounties
      : buildDailyBounties(today);

  const rawPiggyCoins =
    (params.mode === 'ranked' ? (params.won ? 850 : 450) : params.won ? 500 : 250) +
    Math.min(500, params.maxCombo * 25) +
    params.orbsCollectedInMatch * 100;
  const rawPiggyShards = (params.won ? 3 : 1) + (params.maxCombo >= 10 ? 1 : 0);

  const nextPiggyCoins = Math.min(PIGGY_VAULT_MAX_COINS, prevState.piggyCoins + rawPiggyCoins);
  const nextPiggyShards = Math.min(PIGGY_VAULT_MAX_SHARDS, prevState.piggyPurpleShards + rawPiggyShards);
  const piggyCoinsAdded = nextPiggyCoins - prevState.piggyCoins;
  const piggyShardsAdded = nextPiggyShards - prevState.piggyPurpleShards;

  const scratchTicketsEarned = params.mode === 'ranked' && params.won ? 1 : 0;

  const newlyReadyBounties: BountyContract[] = [];
  const nextBounties = baseBounties.map((b) => {
    if (b.claimed) return b;
    let delta = 0;
    let directVal = b.progress;
    if (b.metric === 'matches') delta = 1;
    else if (b.metric === 'wins' && params.won) delta = 1;
    else if (b.metric === 'max_combo') directVal = Math.max(b.progress, params.maxCombo);
    else if (b.metric === 'ults_in_match') directVal = Math.max(b.progress, params.ultimatesUsed);
    else if (b.metric === 'clutch_win' && params.won && params.playerHpRatio <= 0.4) delta = 1;
    else if (b.metric === 'custom_win' && params.won && params.isCustomFighter) delta = 1;
    else if (b.metric === 'orbs_collected') delta = params.orbsCollectedInMatch;

    const nextProgress = Math.min(b.target, b.metric === 'max_combo' || b.metric === 'ults_in_match' ? directVal : b.progress + delta);
    const updated = { ...b, progress: nextProgress };
    if (b.progress < b.target && nextProgress >= b.target) {
      newlyReadyBounties.push(updated);
    }
    return updated;
  });

  const nextState: AddictingHubState = {
    ...prevState,
    piggyCoins: nextPiggyCoins,
    piggyPurpleShards: nextPiggyShards,
    scratchTickets: prevState.scratchTickets + scratchTicketsEarned,
    bountyDate: today,
    bounties: nextBounties,
    lifetimeLootOrbsCollected: prevState.lifetimeLootOrbsCollected + params.orbsCollectedInMatch,
    bestHyperFeverCombo: Math.max(prevState.bestHyperFeverCombo, params.maxCombo),
  };
  saveAddictingHubState(nextState);

  return {
    nextState,
    piggyCoinsAdded,
    piggyShardsAdded,
    scratchTicketsEarned,
    newlyReadyBounties,
  };
}

export function countReadyArcadeActions(state: AddictingHubState, nowMs: number = Date.now()): number {
  let count = 0;
  if (isHourlyDropReady(state, nowMs)) count += 1;
  if (state.scratchTickets > 0 || (state.activeScratchCard && !state.activeScratchCard.isResolved)) count += 1;
  if (state.piggyCoins >= PIGGY_VAULT_SMASH_MIN_COINS) count += 1;
  count += state.bounties.filter((b) => !b.claimed && b.progress >= b.target).length;
  return count;
}
