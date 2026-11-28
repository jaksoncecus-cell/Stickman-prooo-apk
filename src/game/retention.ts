/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BoosterId,
  BoosterInventory,
  createInitialBoosterInventory,
  normalizeBoosterInventory,
  normalizeEquippedBoosters,
  rollRandomBoosterDrop,
} from './boosters';

export const RETENTION_STORAGE_KEY = 'stickman_pro_retention_v1';

export type StyleGrade = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export interface StyleRankInfo {
  grade: StyleGrade;
  label: string;
  color: string;
  glow: string;
  bonusCoins: number;
}

export function computeStyleRank(combo: number): StyleRankInfo {
  if (combo >= 25) {
    return {
      grade: 'SSS',
      label: 'STICKMAN GOD!',
      color: '#fde047',
      glow: 'rgba(250, 204, 21, 0.75)',
      bonusCoins: 1200,
    };
  }
  if (combo >= 18) {
    return {
      grade: 'SS',
      label: 'SUPREME!',
      color: '#f472b6',
      glow: 'rgba(244, 114, 182, 0.7)',
      bonusCoins: 800,
    };
  }
  if (combo >= 13) {
    return {
      grade: 'S',
      label: 'STYLISH!',
      color: '#fb923c',
      glow: 'rgba(251, 146, 60, 0.65)',
      bonusCoins: 550,
    };
  }
  if (combo >= 9) {
    return {
      grade: 'A',
      label: 'SAVAGE',
      color: '#ef4444',
      glow: 'rgba(239, 68, 68, 0.55)',
      bonusCoins: 350,
    };
  }
  if (combo >= 6) {
    return {
      grade: 'B',
      label: 'BLITZING',
      color: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.5)',
      bonusCoins: 200,
    };
  }
  if (combo >= 3) {
    return {
      grade: 'C',
      label: 'COMBO FLOW',
      color: '#34d399',
      glow: 'rgba(52, 211, 153, 0.45)',
      bonusCoins: 100,
    };
  }
  return {
    grade: 'D',
    label: 'WARMING UP',
    color: '#94a3b8',
    glow: 'rgba(148, 163, 184, 0.35)',
    bonusCoins: 0,
  };
}

export interface StreakHeatInfo {
  tierName: string;
  multiplier: number;
  accentColor: string;
  bonusPercent: number;
}

export function getStreakHeatInfo(winStreak: number): StreakHeatInfo | null {
  if (winStreak >= 5) {
    return {
      tierName: 'UNSTOPPABLE HEAT',
      multiplier: 1.4,
      accentColor: '#f43f5e',
      bonusPercent: 40,
    };
  }
  if (winStreak >= 3) {
    return {
      tierName: 'ON FIRE',
      multiplier: 1.25,
      accentColor: '#fb923c',
      bonusPercent: 25,
    };
  }
  if (winStreak >= 2) {
    return {
      tierName: 'HOT STREAK',
      multiplier: 1.15,
      accentColor: '#fbbf24',
      bonusPercent: 15,
    };
  }
  return null;
}

export interface DailyLoginDayReward {
  day: number;
  coins: number;
  spinTokens: number;
  label: string;
}

export const DAILY_LOGIN_REWARDS: DailyLoginDayReward[] = [
  { day: 1, coins: 1000, spinTokens: 0, label: '1,000 C' },
  { day: 2, coins: 1750, spinTokens: 0, label: '1,750 C' },
  { day: 3, coins: 2500, spinTokens: 1, label: '2,500 C + 1 SPIN' },
  { day: 4, coins: 3500, spinTokens: 0, label: '3,500 C' },
  { day: 5, coins: 5000, spinTokens: 1, label: '5,000 C + 1 SPIN' },
  { day: 6, coins: 7500, spinTokens: 0, label: '7,500 C' },
  { day: 7, coins: 12500, spinTokens: 2, label: '12,500 C + 2 SPINS' },
];

export type QuestMetric =
  | 'wins'
  | 'ranked_wins'
  | 'max_combo'
  | 'ultimates'
  | 'damage'
  | 'matches';

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  metric: QuestMetric;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardXp: number;
  rewardSpins: number;
  claimed: boolean;
}

interface QuestTemplate {
  id: string;
  title: string;
  description: string;
  metric: QuestMetric;
  target: number;
  rewardCoins: number;
  rewardXp: number;
  rewardSpins: number;
}

const DAILY_QUEST_POOL: QuestTemplate[] = [
  {
    id: 'q_combo_8',
    title: 'COMBO TECHNICIAN',
    description: 'Land an 8+ hit combo in a single match',
    metric: 'max_combo',
    target: 8,
    rewardCoins: 1800,
    rewardXp: 45,
    rewardSpins: 0,
  },
  {
    id: 'q_ranked_2',
    title: 'ARENA CONTENDER',
    description: 'Win 2 Ranked matches today',
    metric: 'ranked_wins',
    target: 2,
    rewardCoins: 2800,
    rewardXp: 80,
    rewardSpins: 1,
  },
  {
    id: 'q_ults_4',
    title: 'OVERDRIVE SURGE',
    description: 'Unleash 4 Ultimates in any combat mode',
    metric: 'ultimates',
    target: 4,
    rewardCoins: 1600,
    rewardXp: 40,
    rewardSpins: 0,
  },
  {
    id: 'q_dmg_2500',
    title: 'HEAVY BREAKER',
    description: 'Deal 2,500 total damage across fights',
    metric: 'damage',
    target: 2500,
    rewardCoins: 2200,
    rewardXp: 55,
    rewardSpins: 0,
  },
  {
    id: 'q_wins_3',
    title: 'TRIPLE CROWN',
    description: 'Win 3 Ranked or Quick matches',
    metric: 'wins',
    target: 3,
    rewardCoins: 3200,
    rewardXp: 90,
    rewardSpins: 1,
  },
  {
    id: 'q_matches_4',
    title: 'IRON SPARRER',
    description: 'Complete 4 Ranked or Quick matches',
    metric: 'matches',
    target: 4,
    rewardCoins: 2000,
    rewardXp: 50,
    rewardSpins: 0,
  },
  {
    id: 'q_combo_14',
    title: 'STYLISH EXECUTION',
    description: 'Hit a 14+ hit S-Rank combo',
    metric: 'max_combo',
    target: 14,
    rewardCoins: 3500,
    rewardXp: 75,
    rewardSpins: 1,
  },
];

export interface CombatTitle {
  id: string;
  name: string;
  requirementText: string;
  color: string;
}

export const COMBAT_TITLES: CombatTitle[] = [
  { id: 'rookie', name: 'ARENA CHALLENGER', requirementText: 'Starter Title', color: '#94a3b8' },
  { id: 'combo_artist', name: 'COMBO ARTIST', requirementText: 'Best Combo >= 10 Hits', color: '#38bdf8' },
  { id: 'ult_overlord', name: 'ULTIMATE OVERLORD', requirementText: 'Unleash 10 Ultimates', color: '#c084fc' },
  { id: 'hot_streak', name: 'UNSTOPPABLE FORCE', requirementText: 'Win Streak >= 3', color: '#fb923c' },
  { id: 'damage_titan', name: 'DAMAGE TITAN', requirementText: '15,000 Lifetime Damage', color: '#ef4444' },
  { id: 'grand_victor', name: 'ARENA VICTOR', requirementText: '10 Total Wins', color: '#34d399' },
  { id: 'god_combo', name: 'SSS STICKMAN GOD', requirementText: 'Best Combo >= 22 Hits', color: '#fde047' },
  { id: 'legend_25', name: 'IMMORTAL PRO', requirementText: '25 Total Wins', color: '#f472b6' },
];

export interface NemesisRival {
  name: string;
  characterId: string;
  recordedAtDate: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardSpins: number;
  target: number;
  getValue: (state: RetentionState) => number;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'ach_first_win',
    title: 'FIRST VICTORY',
    description: 'Win your first Ranked or Quick match',
    rewardCoins: 1500,
    rewardSpins: 0,
    target: 1,
    getValue: (s) => s.career.totalWins,
  },
  {
    id: 'ach_wins_5',
    title: 'RISING CONTENDER',
    description: 'Win 5 Ranked or Quick matches',
    rewardCoins: 3000,
    rewardSpins: 1,
    target: 5,
    getValue: (s) => s.career.totalWins,
  },
  {
    id: 'ach_wins_15',
    title: 'ARENA WARLORD',
    description: 'Win 15 Ranked or Quick matches',
    rewardCoins: 6500,
    rewardSpins: 1,
    target: 15,
    getValue: (s) => s.career.totalWins,
  },
  {
    id: 'ach_combo_10',
    title: 'RHYTHM BREAKER',
    description: 'Land a 10+ hit combo in any mode',
    rewardCoins: 2000,
    rewardSpins: 0,
    target: 10,
    getValue: (s) => s.career.bestComboEver,
  },
  {
    id: 'ach_combo_20',
    title: 'SUPREME CONDUCTOR',
    description: 'Land a 20+ hit SS-Rank combo',
    rewardCoins: 5000,
    rewardSpins: 1,
    target: 20,
    getValue: (s) => s.career.bestComboEver,
  },
  {
    id: 'ach_dmg_10k',
    title: 'HEAVY HITTER',
    description: 'Deal 10,000 lifetime combat damage',
    rewardCoins: 2500,
    rewardSpins: 0,
    target: 10000,
    getValue: (s) => s.career.totalDamageDealt,
  },
  {
    id: 'ach_dmg_50k',
    title: 'WORLD SHAKER',
    description: 'Deal 50,000 lifetime combat damage',
    rewardCoins: 8000,
    rewardSpins: 2,
    target: 50000,
    getValue: (s) => s.career.totalDamageDealt,
  },
  {
    id: 'ach_ults_15',
    title: 'OVERDRIVE ADDICT',
    description: 'Unleash 15 Ultimates across any mode',
    rewardCoins: 2500,
    rewardSpins: 1,
    target: 15,
    getValue: (s) => s.career.totalUltimatesUsed,
  },
  {
    id: 'ach_spins_3',
    title: 'LUCKY SPINNER',
    description: 'Spin the Arena Supply Wheel 3 times',
    rewardCoins: 2000,
    rewardSpins: 1,
    target: 3,
    getValue: (s) => s.totalSpinsUsed,
  },
  {
    id: 'ach_bounty_1',
    title: 'BOUNTY HUNTER',
    description: 'Defeat a High-Bounty or Nemesis rival',
    rewardCoins: 3500,
    rewardSpins: 1,
    target: 1,
    getValue: (s) => s.career.bountiesClaimed,
  },
];

export interface CareerStats {
  totalMatches: number;
  totalWins: number;
  totalKOs: number;
  totalDamageDealt: number;
  totalUltimatesUsed: number;
  bestComboEver: number;
  bestStyleGrade: StyleGrade;
  fastestWinSeconds: number | null;
  bountiesClaimed: number;
  charPlays: Record<string, number>;
}

export type CrateRarity = 'bronze' | 'gold' | 'mythic';

export interface CrateRewardDrop {
  rarity: CrateRarity;
  label: string;
  subLabel: string;
  coins: number;
  xp: number;
  spinTokens: number;
  streakShields: number;
  coinFeverMatches: number;
  boosterDrop?: { id: BoosterId; count: number };
  isJackpot: boolean;
}

export interface RetentionState {
  questDateKey: string;
  quests: DailyQuest[];
  loginStreak: number; // 0 = never claimed yet, 1..7 active cycle
  lastLoginClaimDate: string | null;
  spinTokens: number;
  dailySpinDateKey: string | null;
  winsTowardNextSpin: number; // 0..2 -> at 3 resets to 0 and adds +1 spinToken
  totalSpinsUsed: number;
  spinFever: number; // 0..5 -> at 5, next spin is a guaranteed Fever Spin (4,500+ C / Jackpot / 250 XP / 2 Spins)
  equippedTitleId: string;
  unlockedTitles: string[];
  fighterMasteryXp: Record<string, number>;
  masteryAuraEnabled: boolean;
  claimedAchievements: string[];
  activeNemesis: NemesisRival | null;
  pendingCrates: CrateRarity[];
  crateCharge: number; // 0..99 endowed progress toward next Mystery Crate
  cratesEarnedTotal: number;
  cratesOpened: number;
  streakShields: number; // max 2 -> protects Ranked Win Streak on loss
  coinFeverMatches: number; // doubles Ranked match coin earnings while > 0
  boosterInventory: BoosterInventory;
  equippedBoosterIds: BoosterId[];
  career: CareerStats;
}

export const SPIN_FEVER_MAX = 5;
export const MAX_STREAK_SHIELDS = 2;

export interface WheelWedge {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  textColor: string;
  weight: number;
  coins: number;
  xp: number;
  bonusSpins: number;
  isJackpot?: boolean;
}

export const SUPPLY_WHEEL_WEDGES: WheelWedge[] = [
  { id: 'w1', label: '+1,000 COINS', shortLabel: '1,000 C', color: '#1e293b', textColor: '#fde047', weight: 24, coins: 1000, xp: 0, bonusSpins: 0 },
  { id: 'w2', label: '+2,500 COINS', shortLabel: '2,500 C', color: '#0f766e', textColor: '#ffffff', weight: 20, coins: 2500, xp: 0, bonusSpins: 0 },
  { id: 'w3', label: '+120 RANK XP', shortLabel: '120 XP', color: '#1d4ed8', textColor: '#bae6fd', weight: 16, coins: 0, xp: 120, bonusSpins: 0 },
  { id: 'w4', label: '+4,500 COINS', shortLabel: '4,500 C', color: '#9333ea', textColor: '#ffffff', weight: 14, coins: 4500, xp: 0, bonusSpins: 0 },
  { id: 'w5', label: '+8,000 JACKPOT', shortLabel: '8,000 C', color: '#d97706', textColor: '#09090b', weight: 9, coins: 8000, xp: 0, bonusSpins: 0, isJackpot: true },
  { id: 'w6', label: '+250 RANK XP', shortLabel: '250 XP', color: '#0369a1', textColor: '#ffffff', weight: 9, coins: 0, xp: 250, bonusSpins: 0 },
  { id: 'w7', label: '+2 FREE SPINS', shortLabel: '2 SPINS', color: '#be123c', textColor: '#ffffff', weight: 5, coins: 500, xp: 0, bonusSpins: 2 },
  { id: 'w8', label: '+15,000 MEGA DROP', shortLabel: '15K MEGA', color: '#facc15', textColor: '#09090b', weight: 3, coins: 15000, xp: 100, bonusSpins: 0, isJackpot: true },
];

export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generateDailyQuests(dateKey: string): DailyQuest[] {
  const seed = hashDateKey(dateKey);
  const pool = [...DAILY_QUEST_POOL];
  const picked: DailyQuest[] = [];
  for (let i = 0; i < 4 && pool.length > 0; i++) {
    const idx = (seed + i * 7 + Math.floor(seed / (i + 3))) % pool.length;
    const tpl = pool.splice(idx, 1)[0];
    picked.push({
      ...tpl,
      progress: 0,
      claimed: false,
    });
  }
  return picked;
}

export function createInitialRetentionState(dateKey: string = getLocalDateKey()): RetentionState {
  return {
    questDateKey: dateKey,
    quests: generateDailyQuests(dateKey),
    loginStreak: 0,
    lastLoginClaimDate: null,
    spinTokens: 1,
    dailySpinDateKey: dateKey,
    winsTowardNextSpin: 0,
    totalSpinsUsed: 0,
    spinFever: 0,
    equippedTitleId: 'rookie',
    unlockedTitles: ['rookie'],
    fighterMasteryXp: {},
    masteryAuraEnabled: true,
    claimedAchievements: [],
    activeNemesis: null,
    pendingCrates: ['bronze'],
    crateCharge: 55,
    cratesEarnedTotal: 1,
    cratesOpened: 0,
    streakShields: 0,
    coinFeverMatches: 1,
    boosterInventory: createInitialBoosterInventory(),
    equippedBoosterIds: ['turbo_coin'],
    career: {
      totalMatches: 0,
      totalWins: 0,
      totalKOs: 0,
      totalDamageDealt: 0,
      totalUltimatesUsed: 0,
      bestComboEver: 0,
      bestStyleGrade: 'D',
      fastestWinSeconds: null,
      bountiesClaimed: 0,
      charPlays: {},
    },
  };
}

export function syncRetentionForDate(
  state: RetentionState,
  dateKey: string = getLocalDateKey()
): RetentionState {
  if (state.questDateKey === dateKey && state.dailySpinDateKey === dateKey) {
    return state;
  }
  const next = { ...state };
  if (next.questDateKey !== dateKey) {
    next.questDateKey = dateKey;
    next.quests = generateDailyQuests(dateKey);
  }
  if (next.dailySpinDateKey !== dateKey) {
    next.dailySpinDateKey = dateKey;
    next.spinTokens = Math.min(20, next.spinTokens + 1);
  }
  return next;
}

export function loadRetentionState(dateKey: string = getLocalDateKey()): RetentionState {
  try {
    const raw = localStorage.getItem(RETENTION_STORAGE_KEY);
    if (!raw) {
      const initial = createInitialRetentionState(dateKey);
      saveRetentionState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<RetentionState>;
    const base = createInitialRetentionState(dateKey);
    const normalizedInv = normalizeBoosterInventory(parsed.boosterInventory as Partial<Record<string, number>> | undefined);
    const normalizedEquipped = parsed.boosterInventory
      ? normalizeEquippedBoosters(parsed.equippedBoosterIds, normalizedInv)
      : base.equippedBoosterIds;
    const merged: RetentionState = {
      ...base,
      ...parsed,
      spinFever: typeof parsed.spinFever === 'number' ? Math.max(0, Math.min(SPIN_FEVER_MAX, parsed.spinFever)) : 0,
      pendingCrates: Array.isArray(parsed.pendingCrates)
        ? (parsed.pendingCrates.filter((c) => c === 'bronze' || c === 'gold' || c === 'mythic') as CrateRarity[])
        : base.pendingCrates,
      crateCharge: typeof parsed.crateCharge === 'number' ? Math.max(0, Math.min(99, parsed.crateCharge)) : base.crateCharge,
      cratesEarnedTotal: typeof parsed.cratesEarnedTotal === 'number' ? Math.max(0, parsed.cratesEarnedTotal) : base.cratesEarnedTotal,
      cratesOpened: typeof parsed.cratesOpened === 'number' ? Math.max(0, parsed.cratesOpened) : 0,
      streakShields: typeof parsed.streakShields === 'number' ? Math.max(0, Math.min(MAX_STREAK_SHIELDS, parsed.streakShields)) : 0,
      coinFeverMatches: typeof parsed.coinFeverMatches === 'number' ? Math.max(0, parsed.coinFeverMatches) : base.coinFeverMatches,
      boosterInventory: normalizedInv,
      equippedBoosterIds: normalizedEquipped,
      fighterMasteryXp: { ...(parsed.fighterMasteryXp || {}) },
      masteryAuraEnabled: parsed.masteryAuraEnabled !== undefined ? Boolean(parsed.masteryAuraEnabled) : true,
      claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
      activeNemesis: parsed.activeNemesis || null,
      career: {
        ...base.career,
        ...(parsed.career || {}),
        bountiesClaimed: parsed.career?.bountiesClaimed ?? 0,
        charPlays: { ...(parsed.career?.charPlays || {}) },
      },
      quests: Array.isArray(parsed.quests) && parsed.quests.length > 0 ? parsed.quests : base.quests,
      unlockedTitles: Array.isArray(parsed.unlockedTitles) && parsed.unlockedTitles.length > 0 ? parsed.unlockedTitles : ['rookie'],
    };
    const synced = syncRetentionForDate(merged, dateKey);
    if (synced !== merged) saveRetentionState(synced);
    return synced;
  } catch {
    return createInitialRetentionState(dateKey);
  }
}

export function saveRetentionState(state: RetentionState): void {
  try {
    localStorage.setItem(RETENTION_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function resetRetentionState(dateKey: string = getLocalDateKey()): RetentionState {
  const clean = createInitialRetentionState(dateKey);
  saveRetentionState(clean);
  return clean;
}

export function canClaimDailyLogin(state: RetentionState, dateKey: string = getLocalDateKey()): boolean {
  return state.lastLoginClaimDate !== dateKey;
}

export function getNextLoginDayIndex(state: RetentionState): number {
  return (state.loginStreak % 7) + 1;
}

export function claimDailyLoginReward(
  state: RetentionState,
  dateKey: string = getLocalDateKey()
): { nextState: RetentionState; reward: DailyLoginDayReward | null } {
  if (!canClaimDailyLogin(state, dateKey)) {
    return { nextState: state, reward: null };
  }
  const nextDay = getNextLoginDayIndex(state);
  const reward = DAILY_LOGIN_REWARDS[nextDay - 1] || DAILY_LOGIN_REWARDS[0];
  const nextState: RetentionState = {
    ...state,
    loginStreak: nextDay,
    lastLoginClaimDate: dateKey,
    spinTokens: state.spinTokens + reward.spinTokens,
  };
  saveRetentionState(nextState);
  return { nextState, reward };
}

export function evaluateUnlockedTitles(
  currentUnlocked: string[],
  career: CareerStats,
  winStreak: number
): { unlockedTitles: string[]; newlyUnlocked: CombatTitle[] } {
  const set = new Set(currentUnlocked);
  const newlyUnlocked: CombatTitle[] = [];

  const check = (id: string, cond: boolean) => {
    if (cond && !set.has(id)) {
      set.add(id);
      const found = COMBAT_TITLES.find((t) => t.id === id);
      if (found) newlyUnlocked.push(found);
    }
  };

  check('rookie', true);
  check('combo_artist', career.bestComboEver >= 10);
  check('ult_overlord', career.totalUltimatesUsed >= 10);
  check('hot_streak', winStreak >= 3);
  check('damage_titan', career.totalDamageDealt >= 15000);
  check('grand_victor', career.totalWins >= 10);
  check('god_combo', career.bestComboEver >= 22);
  check('legend_25', career.totalWins >= 25);

  return { unlockedTitles: Array.from(set), newlyUnlocked };
}

const STYLE_ORDER: Record<StyleGrade, number> = {
  D: 0,
  C: 1,
  B: 2,
  A: 3,
  S: 4,
  SS: 5,
  SSS: 6,
};

export const MASTERY_LEVEL_THRESHOLDS = [0, 100, 260, 480, 760, 1120, 1560, 2100, 2750, 3550];

export function getFighterMasteryProgress(xp: number): {
  level: number;
  currentXp: number;
  nextThreshold: number | null;
  progressPercent: number;
  tierLabel: string;
  isMax: boolean;
} {
  const safeXp = Math.max(0, Math.round(xp));
  let level = 1;
  for (let i = MASTERY_LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (safeXp >= MASTERY_LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }
  const currentFloor = MASTERY_LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextThreshold = level < MASTERY_LEVEL_THRESHOLDS.length ? MASTERY_LEVEL_THRESHOLDS[level] : null;
  const progressPercent =
    nextThreshold === null
      ? 100
      : Math.min(100, Math.round(((safeXp - currentFloor) / Math.max(1, nextThreshold - currentFloor)) * 100));
  const tierLabel =
    level >= 8 ? 'GRANDMASTER AURA' : level >= 5 ? 'VETERAN AURA' : level >= 2 ? 'AWAKENED AURA' : 'INITIATE';
  return {
    level,
    currentXp: safeXp,
    nextThreshold,
    progressPercent,
    tierLabel,
    isMax: nextThreshold === null,
  };
}

export interface MatchMicroBonus {
  id: string;
  label: string;
  coins: number;
}

export interface MatchTelemetryInput {
  mode: 'ranked' | 'quick' | 'training';
  won: boolean;
  characterId: string;
  maxCombo: number;
  damageDealt: number;
  ultimatesUsed: number;
  durationSeconds: number;
  currentWinStreak: number;
  playerHpRatio?: number;
  gotFirstStrike?: boolean;
  wasBountyTarget?: boolean;
  wasNemesisTarget?: boolean;
  opponentName?: string;
  opponentCharacterId?: string;
  crateChargeMultiplier?: number;
}

export interface MatchRetentionOutcome {
  nextState: RetentionState;
  earnedSpinTokenFromWins: boolean;
  earnedCrate: CrateRarity | null;
  crateChargeGain: number;
  earnedStreakShield: boolean;
  usedCoinFever: boolean;
  earnedBooster: { id: BoosterId; count: number } | null;
  newlyCompletedQuests: DailyQuest[];
  newlyUnlockedTitles: CombatTitle[];
  newlyUnlockedAchievements: AchievementDefinition[];
  styleInfo: StyleRankInfo;
  masteryXpEarned: number;
  oldMasteryLevel: number;
  newMasteryLevel: number;
  microBonuses: MatchMicroBonus[];
  microBonusCoinsTotal: number;
}

export function computeMatchMicroBonuses(input: MatchTelemetryInput): MatchMicroBonus[] {
  if (input.mode === 'training') return [];
  const bonuses: MatchMicroBonus[] = [];
  if (input.gotFirstStrike) {
    bonuses.push({ id: 'first_strike', label: 'FIRST STRIKE', coins: 150 });
  }
  if (input.won) {
    if (typeof input.playerHpRatio === 'number') {
      if (input.playerHpRatio >= 0.8) {
        bonuses.push({ id: 'flawless', label: 'DOMINANT WIN (80%+ HP)', coins: 500 });
      } else if (input.playerHpRatio <= 0.25 && input.playerHpRatio > 0) {
        bonuses.push({ id: 'clutch', label: 'CLUTCH SURVIVOR', coins: 400 });
      }
    }
    if (input.durationSeconds > 1 && input.durationSeconds <= 25) {
      bonuses.push({ id: 'blitz', label: 'SPEED BLITZ (<25s)', coins: 300 });
    }
    if (input.wasNemesisTarget) {
      bonuses.push({ id: 'nemesis', label: 'NEMESIS REVENGE!', coins: 1500 });
    } else if (input.wasBountyTarget) {
      bonuses.push({ id: 'bounty', label: 'BOUNTY COLLECTED!', coins: 1200 });
    }
  }
  return bonuses;
}

export function rollRankedSpecialRival(
  state: RetentionState,
  randomRoll: number = Math.random()
): { kind: 'nemesis'; nemesis: NemesisRival } | { kind: 'bounty' } | null {
  if (state.activeNemesis && randomRoll < 0.45) {
    return { kind: 'nemesis', nemesis: state.activeNemesis };
  }
  if (randomRoll >= 0.45 && randomRoll < 0.7) {
    return { kind: 'bounty' };
  }
  return null;
}

export function getUnlockedAchievementIds(state: RetentionState): string[] {
  return ACHIEVEMENTS.filter((a) => a.getValue(state) >= a.target).map((a) => a.id);
}

export function claimAchievementReward(
  state: RetentionState,
  achievementId: string
): { nextState: RetentionState; claimed: AchievementDefinition | null } {
  const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
  if (!def) return { nextState: state, claimed: null };
  if (state.claimedAchievements.includes(achievementId)) return { nextState: state, claimed: null };
  if (def.getValue(state) < def.target) return { nextState: state, claimed: null };

  const nextState: RetentionState = {
    ...state,
    claimedAchievements: [...state.claimedAchievements, achievementId],
    spinTokens: state.spinTokens + def.rewardSpins,
  };
  saveRetentionState(nextState);
  return { nextState, claimed: def };
}

export function toggleMasteryAuraSetting(state: RetentionState): RetentionState {
  const nextState: RetentionState = {
    ...state,
    masteryAuraEnabled: !state.masteryAuraEnabled,
  };
  saveRetentionState(nextState);
  return nextState;
}

export function recordMatchRetention(
  state: RetentionState,
  input: MatchTelemetryInput,
  dateKey: string = getLocalDateKey()
): MatchRetentionOutcome {
  const synced = syncRetentionForDate(state, dateKey);
  const isRealMatch = input.mode === 'ranked' || input.mode === 'quick';
  const styleInfo = computeStyleRank(input.maxCombo);
  const prevUnlockedAch = new Set(getUnlockedAchievementIds(synced));

  const prevCareer = synced.career;
  const nextCharPlays = { ...prevCareer.charPlays };
  nextCharPlays[input.characterId] = (nextCharPlays[input.characterId] || 0) + 1;

  const nextBestCombo = Math.max(prevCareer.bestComboEver, input.maxCombo);
  const nextBestGrade =
    STYLE_ORDER[styleInfo.grade] > STYLE_ORDER[prevCareer.bestStyleGrade]
      ? styleInfo.grade
      : prevCareer.bestStyleGrade;

  const validWinSec =
    isRealMatch && input.won && input.durationSeconds > 1
      ? Math.round(input.durationSeconds)
      : null;
  const nextFastest =
    validWinSec === null
      ? prevCareer.fastestWinSeconds
      : prevCareer.fastestWinSeconds === null
      ? validWinSec
      : Math.min(prevCareer.fastestWinSeconds, validWinSec);

  const bountyWon = isRealMatch && input.won && Boolean(input.wasBountyTarget || input.wasNemesisTarget);

  const nextCareer: CareerStats = {
    totalMatches: prevCareer.totalMatches + (isRealMatch ? 1 : 0),
    totalWins: prevCareer.totalWins + (isRealMatch && input.won ? 1 : 0),
    totalKOs: prevCareer.totalKOs + (isRealMatch && input.won ? 1 : 0),
    totalDamageDealt: prevCareer.totalDamageDealt + Math.max(0, Math.round(input.damageDealt)),
    totalUltimatesUsed: prevCareer.totalUltimatesUsed + Math.max(0, Math.round(input.ultimatesUsed)),
    bestComboEver: nextBestCombo,
    bestStyleGrade: nextBestGrade,
    fastestWinSeconds: nextFastest,
    bountiesClaimed: (prevCareer.bountiesClaimed || 0) + (bountyWon ? 1 : 0),
    charPlays: nextCharPlays,
  };

  let nextWinsTowardSpin = synced.winsTowardNextSpin;
  let nextSpinTokens = synced.spinTokens;
  let earnedSpinTokenFromWins = false;

  if (isRealMatch && input.won) {
    nextWinsTowardSpin += 1;
    if (nextWinsTowardSpin >= 3) {
      nextWinsTowardSpin = 0;
      nextSpinTokens += 1;
      earnedSpinTokenFromWins = true;
    }
  }

  const newlyCompletedQuests: DailyQuest[] = [];
  const nextQuests = synced.quests.map((q) => {
    const wasComplete = q.progress >= q.target;
    let nextProgress = q.progress;

    if (q.metric === 'max_combo') {
      nextProgress = Math.max(q.progress, input.maxCombo);
    } else if (q.metric === 'ultimates') {
      nextProgress = q.progress + Math.max(0, input.ultimatesUsed);
    } else if (q.metric === 'damage') {
      nextProgress = q.progress + Math.max(0, Math.round(input.damageDealt));
    } else if (q.metric === 'matches' && isRealMatch) {
      nextProgress = q.progress + 1;
    } else if (q.metric === 'wins' && isRealMatch && input.won) {
      nextProgress = q.progress + 1;
    } else if (q.metric === 'ranked_wins' && input.mode === 'ranked' && input.won) {
      nextProgress = q.progress + 1;
    }

    const clamped = Math.min(q.target, nextProgress);
    const updated = { ...q, progress: clamped };
    if (!wasComplete && clamped >= q.target) {
      newlyCompletedQuests.push(updated);
    }
    return updated;
  });

  // Fighter Mastery XP calculation
  const prevMasteryXp = synced.fighterMasteryXp[input.characterId] || 0;
  const oldMasteryLevel = getFighterMasteryProgress(prevMasteryXp).level;
  const masteryXpEarned = isRealMatch
    ? (input.won ? 75 : 30) + Math.min(45, input.maxCombo * 2) + (input.mode === 'ranked' ? 20 : 0)
    : Math.min(25, Math.floor(input.damageDealt / 150) + input.maxCombo);
  const nextMasteryXp = prevMasteryXp + Math.max(0, masteryXpEarned);
  const newMasteryLevel = getFighterMasteryProgress(nextMasteryXp).level;
  const nextFighterMasteryXp = {
    ...synced.fighterMasteryXp,
    [input.characterId]: nextMasteryXp,
  };

  // Nemesis tracking (Ranked mode)
  let nextNemesis = synced.activeNemesis;
  if (input.mode === 'ranked') {
    if (input.won && input.wasNemesisTarget) {
      nextNemesis = null;
    } else if (!input.won && input.opponentName && input.opponentCharacterId) {
      nextNemesis = {
        name: input.opponentName,
        characterId: input.opponentCharacterId,
        recordedAtDate: dateKey,
      };
    }
  }

  const microBonuses = computeMatchMicroBonuses(input);
  const microBonusCoinsTotal = microBonuses.reduce((sum, b) => sum + b.coins, 0);

  // Crate Charge progression (variable-ratio chest drops with Mythic pity every 5th crate!)
  let crateChargeGain = 0;
  let earnedCrate: CrateRarity | null = null;
  let nextCrateCharge = synced.crateCharge ?? 0;
  let nextCratesEarnedTotal = synced.cratesEarnedTotal ?? 0;
  const nextPendingCrates = [...(synced.pendingCrates || [])];

  if (isRealMatch) {
    const baseCharge = input.mode === 'ranked' ? (input.won ? 50 : 30) : input.won ? 28 : 15;
    const styleBonusCharge = input.maxCombo >= 13 ? 20 : input.maxCombo >= 8 ? 10 : 0;
    const chargeMult = Math.max(1, input.crateChargeMultiplier ?? 1);
    crateChargeGain = Math.round((baseCharge + styleBonusCharge) * chargeMult);
    nextCrateCharge += crateChargeGain;
    if (nextCrateCharge >= 100) {
      nextCrateCharge = nextCrateCharge % 100;
      nextCratesEarnedTotal += 1;
      if (nextCratesEarnedTotal % 5 === 0) {
        earnedCrate = 'mythic';
      } else if ((input.won && input.currentWinStreak >= 3) || input.maxCombo >= 13) {
        earnedCrate = 'gold';
      } else {
        earnedCrate = 'bronze';
      }
      if (nextPendingCrates.length < 12) {
        nextPendingCrates.push(earnedCrate);
      }
    }
  }

  // Bonus Match Booster reward on every 2nd Ranked win or S+ combo victory!
  const nextBoosterInventory: BoosterInventory = normalizeBoosterInventory(synced.boosterInventory);
  let earnedBooster: { id: BoosterId; count: number } | null = null;
  if (input.mode === 'ranked' && input.won && (nextCareer.totalWins % 2 === 0 || input.maxCombo >= 13)) {
    const droppedId = rollRandomBoosterDrop();
    nextBoosterInventory[droppedId] = Math.min(99, (nextBoosterInventory[droppedId] ?? 0) + 1);
    earnedBooster = { id: droppedId, count: 1 };
  }

  // Streak Shield earned on every 4th Ranked win streak (or 4th win milestone), capped at MAX_STREAK_SHIELDS
  let nextStreakShields = synced.streakShields ?? 0;
  let earnedStreakShield = false;
  if (
    input.mode === 'ranked' &&
    input.won &&
    input.currentWinStreak >= 4 &&
    input.currentWinStreak % 4 === 0 &&
    nextStreakShields < MAX_STREAK_SHIELDS
  ) {
    nextStreakShields += 1;
    earnedStreakShield = true;
  }

  // Consume 2x Coin Fever match charge on Ranked matches
  let nextCoinFeverMatches = synced.coinFeverMatches ?? 0;
  const usedCoinFever = input.mode === 'ranked' && nextCoinFeverMatches > 0;
  if (usedCoinFever) {
    nextCoinFeverMatches = Math.max(0, nextCoinFeverMatches - 1);
  }

  const titleCheck = evaluateUnlockedTitles(
    synced.unlockedTitles,
    nextCareer,
    input.currentWinStreak
  );

  const nextState: RetentionState = {
    ...synced,
    quests: nextQuests,
    spinTokens: nextSpinTokens,
    winsTowardNextSpin: nextWinsTowardSpin,
    unlockedTitles: titleCheck.unlockedTitles,
    fighterMasteryXp: nextFighterMasteryXp,
    activeNemesis: nextNemesis,
    pendingCrates: nextPendingCrates,
    crateCharge: nextCrateCharge,
    cratesEarnedTotal: nextCratesEarnedTotal,
    streakShields: nextStreakShields,
    coinFeverMatches: nextCoinFeverMatches,
    boosterInventory: nextBoosterInventory,
    career: nextCareer,
  };
  saveRetentionState(nextState);

  const newlyUnlockedAchievements = ACHIEVEMENTS.filter(
    (a) => !prevUnlockedAch.has(a.id) && a.getValue(nextState) >= a.target
  );

  return {
    nextState,
    earnedSpinTokenFromWins,
    earnedCrate,
    crateChargeGain,
    earnedStreakShield,
    usedCoinFever,
    earnedBooster,
    newlyCompletedQuests,
    newlyUnlockedTitles: titleCheck.newlyUnlocked,
    newlyUnlockedAchievements,
    styleInfo,
    masteryXpEarned,
    oldMasteryLevel,
    newMasteryLevel,
    microBonuses,
    microBonusCoinsTotal,
  };
}

export function claimQuestReward(
  state: RetentionState,
  questId: string
): { nextState: RetentionState; claimedQuest: DailyQuest | null } {
  const target = state.quests.find((q) => q.id === questId);
  if (!target || target.claimed || target.progress < target.target) {
    return { nextState: state, claimedQuest: null };
  }
  const nextQuests = state.quests.map((q) =>
    q.id === questId ? { ...q, claimed: true } : q
  );
  const nextState: RetentionState = {
    ...state,
    quests: nextQuests,
    spinTokens: state.spinTokens + target.rewardSpins,
  };
  saveRetentionState(nextState);
  return { nextState, claimedQuest: { ...target, claimed: true } };
}

export function equipCombatTitle(state: RetentionState, titleId: string): RetentionState {
  if (!state.unlockedTitles.includes(titleId)) return state;
  const nextState: RetentionState = {
    ...state,
    equippedTitleId: titleId,
  };
  saveRetentionState(nextState);
  return nextState;
}

export function getEquippedTitle(state: RetentionState): CombatTitle {
  return (
    COMBAT_TITLES.find((t) => t.id === state.equippedTitleId) || COMBAT_TITLES[0]
  );
}

export function countUnclaimedRetentionItems(
  state: RetentionState,
  dateKey: string = getLocalDateKey()
): number {
  const dailyReady = canClaimDailyLogin(state, dateKey) ? 1 : 0;
  const questsReady = state.quests.filter((q) => !q.claimed && q.progress >= q.target).length;
  const achievementsReady = ACHIEVEMENTS.filter(
    (a) => !state.claimedAchievements.includes(a.id) && a.getValue(state) >= a.target
  ).length;
  return dailyReady + questsReady + achievementsReady;
}

export function spinSupplyWheel(
  state: RetentionState,
  randomRoll: number = Math.random()
): { nextState: RetentionState; wedge: WheelWedge; wedgeIndex: number; wasFeverSpin: boolean } | null {
  if (state.spinTokens <= 0) return null;

  const isFeverSpin = (state.spinFever ?? 0) >= SPIN_FEVER_MAX;
  const candidateEntries = SUPPLY_WHEEL_WEDGES.map((wedge, idx) => ({ wedge, idx })).filter(
    ({ wedge }) => !isFeverSpin || wedge.coins >= 4500 || wedge.xp >= 250 || wedge.bonusSpins > 0
  );

  const totalWeight = candidateEntries.reduce((sum, e) => sum + e.wedge.weight, 0);
  const clamped = Math.max(0, Math.min(0.999999, randomRoll));
  let threshold = clamped * totalWeight;
  let picked = candidateEntries[0];

  for (let i = 0; i < candidateEntries.length; i++) {
    threshold -= candidateEntries[i].wedge.weight;
    if (threshold <= 0) {
      picked = candidateEntries[i];
      break;
    }
  }

  const wedge = picked.wedge;
  const wedgeIndex = picked.idx;
  const nextFever = isFeverSpin ? 0 : Math.min(SPIN_FEVER_MAX, (state.spinFever ?? 0) + 1);

  const nextState: RetentionState = {
    ...state,
    spinTokens: state.spinTokens - 1 + wedge.bonusSpins,
    totalSpinsUsed: state.totalSpinsUsed + 1,
    spinFever: nextFever,
  };
  saveRetentionState(nextState);

  return { nextState, wedge, wedgeIndex, wasFeverSpin: isFeverSpin };
}

export function consumeStreakShield(state: RetentionState): { nextState: RetentionState; saved: boolean } {
  if ((state.streakShields ?? 0) <= 0) {
    return { nextState: state, saved: false };
  }
  const nextState: RetentionState = {
    ...state,
    streakShields: state.streakShields - 1,
  };
  saveRetentionState(nextState);
  return { nextState, saved: true };
}

export function openMysteryCrate(
  state: RetentionState,
  randomRoll: number = Math.random()
): { nextState: RetentionState; drop: CrateRewardDrop } | null {
  const queue = state.pendingCrates || [];
  if (queue.length === 0) return null;

  const rarity = queue[0];
  const rest = queue.slice(1);
  const r = Math.max(0, Math.min(0.999999, randomRoll));

  let drop: CrateRewardDrop;
  if (rarity === 'mythic') {
    if (r < 0.35) {
      drop = {
        rarity: 'mythic',
        label: '12,000 COINS + SHIELD',
        subLabel: 'Mythic Arena Vault Drop + Streak Shield!',
        coins: 12000,
        xp: 150,
        spinTokens: 1,
        streakShields: 1,
        coinFeverMatches: 1,
        isJackpot: true,
      };
    } else if (r < 0.72) {
      drop = {
        rarity: 'mythic',
        label: '15,000 JACKPOT + 2x FEVER',
        subLabel: 'Mythic Coin Explosion + 2 Double-Coin Matches!',
        coins: 15000,
        xp: 120,
        spinTokens: 0,
        streakShields: 0,
        coinFeverMatches: 2,
        isJackpot: true,
      };
    } else {
      drop = {
        rarity: 'mythic',
        label: '9,500 COINS + 2 SPINS',
        subLabel: 'Mythic Supply Stash + 350 Rank XP!',
        coins: 9500,
        xp: 350,
        spinTokens: 2,
        streakShields: 1,
        coinFeverMatches: 1,
        isJackpot: true,
      };
    }
  } else if (rarity === 'gold') {
    if (r < 0.34) {
      drop = {
        rarity: 'gold',
        label: '5,500 COINS + 2x FEVER',
        subLabel: 'Gold Treasury + Next Ranked Match 2x Coins!',
        coins: 5500,
        xp: 90,
        spinTokens: 0,
        streakShields: 0,
        coinFeverMatches: 1,
        isJackpot: true,
      };
    } else if (r < 0.68) {
      drop = {
        rarity: 'gold',
        label: '4,200 COINS + 1 SPIN',
        subLabel: 'Gold Supply Drop + Wheel Token!',
        coins: 4200,
        xp: 75,
        spinTokens: 1,
        streakShields: 0,
        coinFeverMatches: 0,
        isJackpot: false,
      };
    } else {
      drop = {
        rarity: 'gold',
        label: '4,000 COINS + STREAK SHIELD',
        subLabel: 'Protects Your Next Ranked Win Streak!',
        coins: 4000,
        xp: 110,
        spinTokens: 0,
        streakShields: 1,
        coinFeverMatches: 0,
        isJackpot: true,
      };
    }
  } else {
    // bronze
    if (r < 0.4) {
      drop = {
        rarity: 'bronze',
        label: '2,200 COINS + 40 XP',
        subLabel: 'Arena Combat Cache',
        coins: 2200,
        xp: 40,
        spinTokens: 0,
        streakShields: 0,
        coinFeverMatches: 0,
        isJackpot: false,
      };
    } else if (r < 0.72) {
      drop = {
        rarity: 'bronze',
        label: '1,600 COINS + 2x FEVER',
        subLabel: 'Next Ranked Match Pays 2x Coins!',
        coins: 1600,
        xp: 30,
        spinTokens: 0,
        streakShields: 0,
        coinFeverMatches: 1,
        isJackpot: false,
      };
    } else if (r < 0.92) {
      drop = {
        rarity: 'bronze',
        label: '1,800 COINS + 1 SPIN',
        subLabel: 'Bonus Wheel Token Inside!',
        coins: 1800,
        xp: 25,
        spinTokens: 1,
        streakShields: 0,
        coinFeverMatches: 0,
        isJackpot: false,
      };
    } else {
      drop = {
        rarity: 'bronze',
        label: 'LUCKY UPGRADE! 4,500 C',
        subLabel: 'Critical Chest Roll + 100 XP!',
        coins: 4500,
        xp: 100,
        spinTokens: 1,
        streakShields: 0,
        coinFeverMatches: 0,
        isJackpot: true,
      };
    }
  }

  const crateBoosterDrop: { id: BoosterId; count: number } =
    rarity === 'mythic'
      ? { id: r < 0.55 ? 'godlike_surge' : 'titan_vault', count: r < 0.55 ? 1 : 2 }
      : rarity === 'gold'
      ? { id: r >= 0.55 ? 'titan_vault' : rollRandomBoosterDrop(r), count: 1 }
      : { id: rollRandomBoosterDrop(r), count: 1 };
  drop.boosterDrop = crateBoosterDrop;

  const nextInv = normalizeBoosterInventory(state.boosterInventory);
  nextInv[crateBoosterDrop.id] = Math.min(99, (nextInv[crateBoosterDrop.id] ?? 0) + crateBoosterDrop.count);

  const nextState: RetentionState = {
    ...state,
    pendingCrates: rest,
    cratesOpened: (state.cratesOpened ?? 0) + 1,
    spinTokens: Math.min(25, state.spinTokens + drop.spinTokens),
    streakShields: Math.min(MAX_STREAK_SHIELDS, (state.streakShields ?? 0) + drop.streakShields),
    coinFeverMatches: Math.min(10, (state.coinFeverMatches ?? 0) + drop.coinFeverMatches),
    boosterInventory: nextInv,
  };
  saveRetentionState(nextState);
  return { nextState, drop };
}

export function resolveDoubleOrNothing(
  stakedCoins: number,
  randomRoll: number = Math.random()
): { won: boolean; deltaCoins: number; finalBonusCoins: number } {
  const safeStake = Math.max(0, Math.round(stakedCoins));
  if (safeStake <= 0) {
    return { won: false, deltaCoins: 0, finalBonusCoins: 0 };
  }
  // Player-favorable 55% win odds for addictive thrill without feeling rigged
  const won = randomRoll < 0.55;
  return won
    ? { won: true, deltaCoins: safeStake, finalBonusCoins: safeStake * 2 }
    : { won: false, deltaCoins: -safeStake, finalBonusCoins: 0 };
}

export interface FighterUnlockTargetInput {
  id: string;
  name: string;
  price: number;
  isFree?: boolean;
  color: string;
}

export interface NextFighterGoal {
  id: string;
  name: string;
  price: number;
  color: string;
  coinsRemaining: number;
  progressPercent: number;
  canAfford: boolean;
}

export function getNextFighterGoal(
  coins: number,
  unlockedIds: string[],
  fighters: FighterUnlockTargetInput[]
): NextFighterGoal | null {
  const unlockedSet = new Set(unlockedIds);
  const lockedPaid = fighters
    .filter((f) => !f.isFree && f.price > 0 && !unlockedSet.has(f.id))
    .sort((a, b) => a.price - b.price);

  if (lockedPaid.length === 0) return null;

  // Prefer the highest-tier fighter you can ALREADY afford, or the closest fighter just above your bank
  const affordable = lockedPaid.filter((f) => coins >= f.price);
  if (affordable.length > 0) {
    const pick = affordable[affordable.length - 1];
    return {
      id: pick.id,
      name: pick.name,
      price: pick.price,
      color: pick.color,
      coinsRemaining: 0,
      progressPercent: 100,
      canAfford: true,
    };
  }

  const nextTarget = lockedPaid[0];
  const pct = Math.min(99, Math.max(0, Math.round((coins / Math.max(1, nextTarget.price)) * 100)));
  return {
    id: nextTarget.id,
    name: nextTarget.name,
    price: nextTarget.price,
    color: nextTarget.color,
    coinsRemaining: Math.max(0, nextTarget.price - coins),
    progressPercent: pct,
    canAfford: false,
  };
}

export interface NearMissHook {
  id: string;
  label: string;
  accentColor: string;
  urgency: number; // higher = show first
}

export function computeNearMissHooks(params: {
  xp: number;
  coins: number;
  nextRankName: string | null;
  nextRankRequiredXp: number | null;
  retention: RetentionState;
  nextFighterGoal: NextFighterGoal | null;
}): NearMissHook[] {
  const hooks: NearMissHook[] = [];
  const { xp, nextRankName, nextRankRequiredXp, retention, nextFighterGoal } = params;

  if (nextRankName && typeof nextRankRequiredXp === 'number' && nextRankRequiredXp > xp) {
    const xpLeft = nextRankRequiredXp - xp;
    if (xpLeft <= 220) {
      hooks.push({
        id: 'rank_up_close',
        label: `${xpLeft} XP TO ${nextRankName.toUpperCase()}!`,
        accentColor: '#fbbf24',
        urgency: 95,
      });
    }
  }

  if ((retention.pendingCrates?.length ?? 0) > 0) {
    hooks.push({
      id: 'crate_ready',
      label: `${retention.pendingCrates.length} CRATE READY TO CRACK!`,
      accentColor: '#38bdf8',
      urgency: 98,
    });
  } else if ((retention.crateCharge ?? 0) >= 50) {
    hooks.push({
      id: 'crate_close',
      label: `CRATE ${retention.crateCharge}% · 1 MATCH!`,
      accentColor: '#38bdf8',
      urgency: 82,
    });
  }

  if (retention.spinTokens > 0) {
    hooks.push({
      id: 'spin_ready',
      label: `${retention.spinTokens} WHEEL SPIN${retention.spinTokens > 1 ? 'S' : ''} READY!`,
      accentColor: '#f472b6',
      urgency: 90,
    });
  } else if (retention.winsTowardNextSpin >= 2) {
    hooks.push({
      id: 'spin_1win',
      label: '1 WIN TO FREE SPIN!',
      accentColor: '#f472b6',
      urgency: 88,
    });
  }

  if (nextFighterGoal) {
    if (nextFighterGoal.canAfford) {
      hooks.push({
        id: 'fighter_ready',
        label: `UNLOCK ${nextFighterGoal.name.toUpperCase()}!`,
        accentColor: '#34d399',
        urgency: 92,
      });
    } else if (nextFighterGoal.progressPercent >= 65) {
      hooks.push({
        id: 'fighter_close',
        label: `${nextFighterGoal.progressPercent}% TO ${nextFighterGoal.name.toUpperCase()}`,
        accentColor: '#fbbf24',
        urgency: 80,
      });
    }
  }

  return hooks.sort((a, b) => b.urgency - a.urgency).slice(0, 3);
}

