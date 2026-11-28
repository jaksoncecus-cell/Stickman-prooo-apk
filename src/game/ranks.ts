/**
 * Ranks, progression, opponent generation, and difficulty scaling
 * for Stickman Pro Combat
 */

import type { CustomCharacterBuild } from './customCharacters';
import { pickCustomBuildForAi } from './customCharacters';

export interface RankDefinition {
  id: number;
  name: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Master' | 'Grandmaster' | 'Apex' | 'God' | 'Kratos' | 'Absolute' | 'True God';
  requiredXp: number;
  icon: string;
  color: string;
  badgeBg: string;
}

export const RANKS: RankDefinition[] = [
  { id: 1, name: 'Novice I', tier: 'Bronze', requiredXp: 0, icon: 'N1', color: '#cd7f32', badgeBg: 'from-amber-900/60 to-amber-700/60' },
  { id: 2, name: 'Novice II', tier: 'Bronze', requiredXp: 600, icon: 'N2', color: '#cd7f32', badgeBg: 'from-amber-800/60 to-amber-600/60' },
  { id: 3, name: 'Novice III', tier: 'Bronze', requiredXp: 1400, icon: 'N3', color: '#cd7f32', badgeBg: 'from-amber-700/60 to-amber-500/60' },
  { id: 4, name: 'Contender I', tier: 'Silver', requiredXp: 2500, icon: 'C1', color: '#94a3b8', badgeBg: 'from-slate-600/60 to-slate-400/60' },
  { id: 5, name: 'Contender II', tier: 'Silver', requiredXp: 4000, icon: 'C2', color: '#94a3b8', badgeBg: 'from-slate-500/60 to-slate-300/60' },
  { id: 6, name: 'Contender III', tier: 'Silver', requiredXp: 5800, icon: 'C3', color: '#94a3b8', badgeBg: 'from-slate-400/60 to-slate-200/60' },
  { id: 7, name: 'Brawler I', tier: 'Gold', requiredXp: 8000, icon: 'B1', color: '#eab308', badgeBg: 'from-yellow-600/60 to-amber-500/60' },
  { id: 8, name: 'Brawler II', tier: 'Gold', requiredXp: 10500, icon: 'B2', color: '#eab308', badgeBg: 'from-yellow-500/60 to-amber-400/60' },
  { id: 9, name: 'Brawler III', tier: 'Gold', requiredXp: 13500, icon: 'B3', color: '#eab308', badgeBg: 'from-yellow-400/60 to-amber-300/60' },
  { id: 10, name: 'Warrior I', tier: 'Platinum', requiredXp: 17000, icon: 'W1', color: '#38bdf8', badgeBg: 'from-sky-600/60 to-cyan-400/60' },
  { id: 11, name: 'Warrior II', tier: 'Platinum', requiredXp: 21000, icon: 'W2', color: '#38bdf8', badgeBg: 'from-sky-500/60 to-cyan-300/60' },
  { id: 12, name: 'Warrior III', tier: 'Platinum', requiredXp: 25500, icon: 'W3', color: '#38bdf8', badgeBg: 'from-sky-400/60 to-cyan-200/60' },
  { id: 13, name: 'Vanguard I', tier: 'Diamond', requiredXp: 31000, icon: 'V1', color: '#a855f7', badgeBg: 'from-purple-600/60 to-fuchsia-500/60' },
  { id: 14, name: 'Vanguard II', tier: 'Diamond', requiredXp: 37000, icon: 'V2', color: '#a855f7', badgeBg: 'from-purple-500/60 to-fuchsia-400/60' },
  { id: 15, name: 'Master I', tier: 'Master', requiredXp: 44000, icon: 'M1', color: '#c084fc', badgeBg: 'from-fuchsia-600/60 to-pink-500/60' },
  { id: 16, name: 'Master II', tier: 'Master', requiredXp: 52000, icon: 'M2', color: '#c084fc', badgeBg: 'from-fuchsia-500/60 to-pink-400/60' },
  { id: 17, name: 'Grandmaster', tier: 'Grandmaster', requiredXp: 61000, icon: 'GM', color: '#f43f5e', badgeBg: 'from-rose-600/60 to-pink-600/60' },
  { id: 18, name: 'Apex Legend', tier: 'Apex', requiredXp: 71000, icon: 'APX', color: '#f97316', badgeBg: 'from-orange-600/60 to-amber-500/60' },
  { id: 19, name: 'God of Combat', tier: 'God', requiredXp: 82000, icon: 'GOD', color: '#fbbf24', badgeBg: 'from-yellow-500/70 via-amber-400/70 to-red-600/70' },
  { id: 20, name: 'Kratos God', tier: 'Kratos', requiredXp: 95000, icon: 'KRT', color: '#dc2626', badgeBg: 'from-red-950 via-red-700 to-amber-500' },
  { id: 21, name: 'Absolute Rank', tier: 'Absolute', requiredXp: 115000, icon: 'ABS', color: '#e879f9', badgeBg: 'from-fuchsia-950 via-purple-800 to-rose-600' },
  { id: 22, name: 'God Initiate', tier: 'True God', requiredXp: 140000, icon: 'G1', color: '#fde047', badgeBg: 'from-amber-950 via-yellow-700 to-amber-400' },
  { id: 23, name: 'God Sovereign', tier: 'True God', requiredXp: 175000, icon: 'G2', color: '#fef08a', badgeBg: 'from-yellow-900 via-amber-500 to-yellow-200' },
  { id: 24, name: 'True God', tier: 'True God', requiredXp: 215000, icon: 'TG', color: '#ffffff', badgeBg: 'from-amber-600 via-yellow-300 to-white' },
];


export type DifficultyMode =
  | 'easy'
  | 'medium'
  | 'advanced'
  | 'hard'
  | 'expert'
  | 'elite'
  | 'nightmare'
  | 'god'
  | 'divine_god'
  | 'kratos_god'
  | 'absolute'
  | 'true_god';

export interface DifficultyConfig {
  name: DifficultyMode;
  step: number;
  label: string;
  description: string;
  aiReactionDelay: [number, number]; // min, max frames between decisions
  dashChance: number;
  attackAggression: number;
  hpMultiplier: number;
  damageMultiplier: number;
  xpReward: number;
  coinReward: number;
  color: string;
}

export const DIFFICULTIES: Record<DifficultyMode, DifficultyConfig> = {
  easy: {
    name: 'easy',
    step: 1,
    label: 'Easy (Novice)',
    description: 'Forgiving reaction times and relaxed bot. Great for learning basic controls.',
    aiReactionDelay: [22, 38],
    dashChance: 0.05,
    attackAggression: 0.30,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 120,
    coinReward: 1200,
    color: '#22c55e',
  },
  medium: {
    name: 'medium',
    step: 2,
    label: 'Medium (Contender)',
    description: 'Balanced fighting bot with steady dashes and fundamental strikes.',
    aiReactionDelay: [14, 26],
    dashChance: 0.12,
    attackAggression: 0.50,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 180,
    coinReward: 1800,
    color: '#84cc16',
  },
  advanced: {
    name: 'advanced',
    step: 3,
    label: 'Advanced (Brawler)',
    description: 'Competent brawler with tighter strike timing and occasional cross-dashes.',
    aiReactionDelay: [11, 20],
    dashChance: 0.22,
    attackAggression: 0.65,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 250,
    coinReward: 2500,
    color: '#eab308',
  },
  hard: {
    name: 'hard',
    step: 4,
    label: 'Hard (Warrior)',
    description: 'Aggressive opponent with quick gap-closers and dangerous juggles.',
    aiReactionDelay: [9, 16],
    dashChance: 0.32,
    attackAggression: 0.75,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 320,
    coinReward: 3300,
    color: '#f97316',
  },
  expert: {
    name: 'expert',
    step: 5,
    label: 'Expert (Vanguard)',
    description: 'Tactical fighter using frequent breakout evades and swift counter-attacks.',
    aiReactionDelay: [7, 13],
    dashChance: 0.42,
    attackAggression: 0.82,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 400,
    coinReward: 4200,
    color: '#fb923c',
  },
  elite: {
    name: 'elite',
    step: 6,
    label: 'Elite (Master)',
    description: 'Master class fighter with punishing counters and relentless pressure.',
    aiReactionDelay: [5, 10],
    dashChance: 0.52,
    attackAggression: 0.88,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 500,
    coinReward: 5400,
    color: '#a855f7',
  },
  nightmare: {
    name: 'nightmare',
    step: 7,
    label: 'Nightmare (Grandmaster)',
    description: 'Ruthless assassin bot. Rapid evades, wall-splat punishes, and frame-tight reads.',
    aiReactionDelay: [3, 8],
    dashChance: 0.62,
    attackAggression: 0.92,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 620,
    coinReward: 6800,
    color: '#f43f5e',
  },
  god: {
    name: 'god',
    step: 8,
    label: 'God Mode (Apex)',
    description: 'High aggression nightmare bot. Instant reactions and lethal reads.',
    aiReactionDelay: [2, 6],
    dashChance: 0.72,
    attackAggression: 0.95,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 750,
    coinReward: 8500,
    color: '#ef4444',
  },
  divine_god: {
    name: 'divine_god',
    step: 9,
    label: 'Divine God Mode',
    description: 'Divine combatant. Near-instant reactions and rapid breakout escapes.',
    aiReactionDelay: [1, 4],
    dashChance: 0.80,
    attackAggression: 0.97,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 900,
    coinReward: 10500,
    color: '#fbbf24',
  },
  kratos_god: {
    name: 'kratos_god',
    step: 10,
    label: 'Kratos God Mode',
    description: 'The ultimate mythic nightmare. Instant reaction speed and frame-perfect evades.',
    aiReactionDelay: [1, 2],
    dashChance: 0.88,
    attackAggression: 0.99,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 1050,
    coinReward: 13000,
    color: '#dc2626',
  },
  absolute: {
    name: 'absolute',
    step: 11,
    label: 'Absolute Difficulty',
    description: 'Smarter and faster than Kratos God. Zero hesitation, lethal reads, and relentless pressure. GGs.',
    aiReactionDelay: [0, 1],
    dashChance: 0.95,
    attackAggression: 1.0,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 1250,
    coinReward: 16000,
    color: '#e879f9',
  },
  true_god: {
    name: 'true_god',
    step: 12,
    label: 'God',
    description: 'Peak competitive sweat. Frame-tight whiff punishes, cross-up evades, corner traps, and one-shot combo chains.',
    aiReactionDelay: [0, 0],
    dashChance: 0.98,
    attackAggression: 1.0,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    xpReward: 1500,
    coinReward: 20000,
    color: '#fef08a',
  },
};

export interface AiDifficultyProfile {
  breakoutChance: number;
  evadeChance: number;
  dodgeChance: number;
  ultChance: number;
  ultRange: number;
  walkSpeed: number;
  dashDistance: number;
  dashCooldownAfterBreakout: number;
  dashCooldownAfterEvade: number;
  decisionDelayAfterBreakout: number;
  decisionDelayAfterEvade: number;
  decisionDelayAfterDash: number;
  decisionDelayAfterUlt: number;
  comboContinueChance: number;
  smartReadAllAttacks: boolean;
  smartProjectileDodge: boolean;
  knowsOneShotCombos: boolean;
  sweatyTactics: boolean;
}

export const AI_DIFFICULTY_PROFILES: Record<DifficultyMode, AiDifficultyProfile> = {
  easy: {
    breakoutChance: 0.15,
    evadeChance: 0.04,
    dodgeChance: 0.06,
    ultChance: 0.10,
    ultRange: 420,
    walkSpeed: 4.8,
    dashDistance: 360,
    dashCooldownAfterBreakout: 75,
    dashCooldownAfterEvade: 85,
    decisionDelayAfterBreakout: 20,
    decisionDelayAfterEvade: 28,
    decisionDelayAfterDash: 16,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.75,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  medium: {
    breakoutChance: 0.28,
    evadeChance: 0.10,
    dodgeChance: 0.14,
    ultChance: 0.18,
    ultRange: 420,
    walkSpeed: 5.8,
    dashDistance: 360,
    dashCooldownAfterBreakout: 75,
    dashCooldownAfterEvade: 85,
    decisionDelayAfterBreakout: 20,
    decisionDelayAfterEvade: 28,
    decisionDelayAfterDash: 16,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.75,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  advanced: {
    breakoutChance: 0.42,
    evadeChance: 0.18,
    dodgeChance: 0.24,
    ultChance: 0.28,
    ultRange: 420,
    walkSpeed: 6.4,
    dashDistance: 360,
    dashCooldownAfterBreakout: 75,
    dashCooldownAfterEvade: 85,
    decisionDelayAfterBreakout: 20,
    decisionDelayAfterEvade: 26,
    decisionDelayAfterDash: 16,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.75,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  hard: {
    breakoutChance: 0.55,
    evadeChance: 0.26,
    dodgeChance: 0.35,
    ultChance: 0.38,
    ultRange: 420,
    walkSpeed: 7.0,
    dashDistance: 360,
    dashCooldownAfterBreakout: 75,
    dashCooldownAfterEvade: 85,
    decisionDelayAfterBreakout: 20,
    decisionDelayAfterEvade: 24,
    decisionDelayAfterDash: 16,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.75,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  expert: {
    breakoutChance: 0.68,
    evadeChance: 0.35,
    dodgeChance: 0.45,
    ultChance: 0.50,
    ultRange: 420,
    walkSpeed: 7.5,
    dashDistance: 360,
    dashCooldownAfterBreakout: 75,
    dashCooldownAfterEvade: 85,
    decisionDelayAfterBreakout: 20,
    decisionDelayAfterEvade: 24,
    decisionDelayAfterDash: 16,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.75,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  elite: {
    breakoutChance: 0.78,
    evadeChance: 0.45,
    dodgeChance: 0.56,
    ultChance: 0.65,
    ultRange: 420,
    walkSpeed: 8.0,
    dashDistance: 360,
    dashCooldownAfterBreakout: 75,
    dashCooldownAfterEvade: 85,
    decisionDelayAfterBreakout: 20,
    decisionDelayAfterEvade: 22,
    decisionDelayAfterDash: 16,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.75,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  nightmare: {
    breakoutChance: 0.86,
    evadeChance: 0.56,
    dodgeChance: 0.68,
    ultChance: 0.78,
    ultRange: 420,
    walkSpeed: 8.5,
    dashDistance: 360,
    dashCooldownAfterBreakout: 75,
    dashCooldownAfterEvade: 85,
    decisionDelayAfterBreakout: 20,
    decisionDelayAfterEvade: 20,
    decisionDelayAfterDash: 16,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.75,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  god: {
    breakoutChance: 0.92,
    evadeChance: 0.68,
    dodgeChance: 0.78,
    ultChance: 0.88,
    ultRange: 420,
    walkSpeed: 9.0,
    dashDistance: 240,
    dashCooldownAfterBreakout: 60,
    dashCooldownAfterEvade: 65,
    decisionDelayAfterBreakout: 12,
    decisionDelayAfterEvade: 14,
    decisionDelayAfterDash: 8,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.95,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  divine_god: {
    breakoutChance: 0.96,
    evadeChance: 0.78,
    dodgeChance: 0.86,
    ultChance: 0.94,
    ultRange: 420,
    walkSpeed: 9.5,
    dashDistance: 240,
    dashCooldownAfterBreakout: 60,
    dashCooldownAfterEvade: 65,
    decisionDelayAfterBreakout: 12,
    decisionDelayAfterEvade: 14,
    decisionDelayAfterDash: 8,
    decisionDelayAfterUlt: 50,
    comboContinueChance: 0.95,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  kratos_god: {
    breakoutChance: 0.99,
    evadeChance: 0.88,
    dodgeChance: 0.92,
    ultChance: 0.98,
    ultRange: 420,
    walkSpeed: 10.0,
    dashDistance: 150,
    dashCooldownAfterBreakout: 45,
    dashCooldownAfterEvade: 50,
    decisionDelayAfterBreakout: 6,
    decisionDelayAfterEvade: 6,
    decisionDelayAfterDash: 4,
    decisionDelayAfterUlt: 20,
    comboContinueChance: 0.95,
    smartReadAllAttacks: false,
    smartProjectileDodge: false,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  absolute: {
    breakoutChance: 1.0,
    evadeChance: 0.96,
    dodgeChance: 0.98,
    ultChance: 1.0,
    ultRange: 480,
    walkSpeed: 11.6,
    dashDistance: 125,
    dashCooldownAfterBreakout: 30,
    dashCooldownAfterEvade: 34,
    decisionDelayAfterBreakout: 0,
    decisionDelayAfterEvade: 0,
    decisionDelayAfterDash: 0,
    decisionDelayAfterUlt: 10,
    comboContinueChance: 1.0,
    smartReadAllAttacks: true,
    smartProjectileDodge: true,
    knowsOneShotCombos: false,
    sweatyTactics: false,
  },
  true_god: {
    breakoutChance: 1.0,
    evadeChance: 0.99,
    dodgeChance: 0.99,
    ultChance: 1.0,
    ultRange: 580,
    walkSpeed: 13.4,
    dashDistance: 100,
    dashCooldownAfterBreakout: 14,
    dashCooldownAfterEvade: 14,
    decisionDelayAfterBreakout: 0,
    decisionDelayAfterEvade: 0,
    decisionDelayAfterDash: 0,
    decisionDelayAfterUlt: 2,
    comboContinueChance: 1.0,
    smartReadAllAttacks: true,
    smartProjectileDodge: true,
    knowsOneShotCombos: true,
    sweatyTactics: true,
  },
};

export function getAiDifficultyProfile(diff: DifficultyMode): AiDifficultyProfile {
  return AI_DIFFICULTY_PROFILES[diff] || AI_DIFFICULTY_PROFILES.medium;
}


export interface CharacterArchetype {
  id: string;
  name: string;
  color: string;
  specialty: string;
  title: string;
}

export const OPPONENT_CHARACTERS: CharacterArchetype[] = [
  { id: 'gungirl', name: 'Gun Girl', color: '#e2e8f0', specialty: 'Switch Pistols/AK-47/RPG & Tactical Nuke', title: 'Human Arsenal & Tactical Nuke Specialist' },
  { id: 'warrior', name: 'Warrior', color: '#e2e8f0', specialty: 'Damage Steal & 6-Hit Martial Combos', title: 'Ironclad Strength & Damage-Steal Duelist' },
  { id: 'warrior2', name: 'Warrior 2', color: '#cbd5e1', specialty: '1550 HP · Slow Massive Hits · Zero VFX · Longest Melee Ults', title: 'Dreadnought Warlord · Zero VFX' },
  { id: 'aimbot', name: 'Aimbot', color: '#22d3ee', specialty: '750 HP · Auto-Face on Hit · Slow-Loading Target-Lock Ults', title: 'Auto-Face Cyber Tactician · Precision Edition' },
  { id: 'tentacle', name: 'Tentacle Man', color: '#10b981', specialty: '6 Slimy Tentacles & Abyssal Cage', title: '6-Limbed Slimy Multi-Attack Horror' },
  { id: 'tentacle2', name: 'Tentacle Man 2', color: '#dc2626', specialty: 'Iron-Spider 6-Waldo Armor, Wall-Crawl & 5 Ultimates', title: 'Iron-Spider Tentacle Sovereign · 5 Ultimates' },
  { id: 'mecca', name: 'Mecca', color: '#22d3ee', specialty: 'Modular Body-Part Tech & 4 Ultimates', title: 'Modular Full-Tech Automaton' },
  { id: 'boxer', name: 'Boxer', color: '#ef4444', specialty: 'Heavy Boxing Gloves, Bat & Madness', title: 'Heavyweight Ring Champion' },
  { id: 'crag', name: 'Crag', color: '#64748b', specialty: 'Tectonic Boulder & Monolith Slam', title: 'Colossal SPG Rock Golem' },
  { id: 'monkeyking', name: 'Monkey King', color: '#ef4444', specialty: 'Spinning Ruyi Staff & Hand-Catch Arts', title: 'Great Sage, Equal of Heaven' },
  { id: 'bubblegum2', name: 'Bubblegum 2', color: '#f43f5e', specialty: 'Pop-Trap Floor Puddles & Mega-Bubble', title: 'Pop-Trap Candy Brawler' },
  { id: 'spiderman', name: 'Spider-Man', color: '#ef4444', specialty: 'Web-Snare & Iron Spider Arms', title: 'Web-Slinging Acrobat' },
  { id: 'white2', name: 'Stickman Pro V2', color: '#ffffff', specialty: 'Endless Combo Loops & Ground-Bounce Chains', title: 'Apex Combo Sovereign' },
  { id: 'lightning2', name: 'Lightning V2', color: '#38bdf8', specialty: 'Storm God Cutscene Ultimates', title: 'Apex Storm God' },
  { id: 'dragon2', name: 'Drag On 2', color: '#f97316', specialty: 'Full SVG Winged Wyrm & Meteor Breath', title: 'True Sovereign Wyrm' },
  { id: 'legoman', name: 'Lego Man', color: '#facc15', specialty: 'Slow & Heavy Combos + Brick-Built Hammer & Turret Ults', title: 'Master Builder · Brick Weapons & Heavy Brawler' },
  { id: 'legoman2', name: 'LEGO Man 2', color: '#dc2626', specialty: 'Web-Swing Stunt Combos · Animated Mask · +35% XP / +50% Coins Grinder', title: 'Spider-LEGO Acrobat · Rank & Coin Grinder' },
  { id: 'legoman3', name: 'Lego Man 3 Audacity', color: '#fde047', specialty: '1650 HP · 12 Animated Moods · Goofy OP Prop M1 & 5 Mental Crush Ults', title: 'Goofy Master Builder · 5 Mental Crush Ults' },
  { id: 'gangster', name: 'Gangster', color: '#f59e0b', specialty: '1350 HP · Black Gang Vans · Crew Homies Teaming & Smoking Blunt', title: 'Godfather Stickman · Vans & Gang Crew' },
  { id: 'galaxyman', name: 'Galaxy Man', color: '#38bdf8', specialty: '5 Cosmic Ultimates & 2 Skins (Nebula / Eclipse)', title: 'Cosmic Sovereign · 5 Ultimates' },
  { id: 'elemental', name: 'Elemental', color: '#d97706', specialty: '1350 HP · Huge Boulder Attacks & Outer Earth Zoom Meteor', title: 'Ancient Earth Elemental · Outer Earth Zoom' },
  { id: 'nova', name: 'Nova', color: '#fde047', specialty: '1250 HP · Continuous Hover · Eye-Lasers & Falling Star Pillars', title: 'Furious Starlight Sovereign · Floats' },
  { id: 'waterboy', name: 'Water Boy', color: '#0ea5e9', specialty: '1200 HP · Hydro Geysers · Tidal Wave, Whirlpool & Tsunami', title: 'Hydro-Tidal Prodigy · Full Water Arsenal' },
  { id: 'naruto', name: 'Naruto', color: '#f97316', specialty: '1250 HP · Shadow Clones · Rasengan, Sage Rasenshuriken & Kurama', title: 'Shinobi Prodigy · Shadow Clones & Rasengan' },
  { id: 'narutorage1', name: 'Naruto Rage One', color: '#ef4444', specialty: '1400 HP · All-Fours Beast Crawl · Chakra Arm & Ninja Storm Ults', title: 'One-Tailed Kyuubi Cloak · Feral Ninja Storm' },
  { id: 'narutokurama', name: 'Naruto Kurama Mode', color: '#facc15', specialty: '1550 HP · Evolving Kurama Avatar · 8 Cinematic Ultimates', title: 'Nine-Tails Chakra Sovereign · 8 Evolving Ultimates' },
  { id: 'beachdude', name: 'Beach Dude', color: '#06b6d4', specialty: '1280 HP · Barrel Wave Surf, Tropical Cyclone & Solar Meteor', title: 'Summer Wind Chapter 1 · Pro Surfer' },
  { id: 'legomanspeed', name: 'Lego Man Speed', color: '#D01012', specialty: '1320 HP · Scarlet Speedforce LEGO Minifigure & Brick Tornado', title: 'LEGO Universe S2 · Scarlet Speedforce Builder' },
];

export const NEWER_BOT_CHARACTER_IDS = [
  'legomanspeed',
  'beachdude',
  'gungirl',
  'warrior',
  'warrior2',
  'aimbot',
  'tentacle',
  'tentacle2',
  'mecca',
  'boxer',
  'crag',
  'monkeyking',
  'legoman',
  'legoman2',
  'legoman3',
  'gangster',
  'galaxyman',
  'elemental',
  'nova',
  'waterboy',
  'naruto',
  'narutorage1',
  'narutokurama',
  'bubblegum2',
  'spiderman',
  'white2',
  'lightning2',
  'dragon2',
] as const;

export const ALL_BOT_CHARACTER_IDS = [
  'white',
  'white2',
  'lightning',
  'lightning2',
  'dragon',
  'dragon2',
  'bubblegum',
  'bubblegum2',
  'titan',
  'crag',
  'master',
  'light',
  'superman',
  'mech',
  'mecca',
  'cloner',
  'qattara',
  'spiderman',
  'boxer',
  'tentacle',
  'tentacle2',
  'warrior',
  'warrior2',
  'aimbot',
  'gungirl',
  'monkeyking',
  'monkeyking2',
  'legoman',
  'legoman2',
  'legoman3',
  'legomanspeed',
  'gangster',
  'galaxyman',
  'elemental',
  'nova',
  'waterboy',
  'beachdude',
  'naruto',
  'narutorage1',
  'narutokurama',
] as const;

export type BotPlayableCharacterId = (typeof ALL_BOT_CHARACTER_IDS)[number];

export function pickBotCharacterId(rand: number = Math.random()): BotPlayableCharacterId {
  const r = Math.max(0, Math.min(0.999999, rand));
  const idx = Math.floor(r * ALL_BOT_CHARACTER_IDS.length);
  return ALL_BOT_CHARACTER_IDS[idx];
}

export const WATER_BOT_CHARACTER_IDS: readonly BotPlayableCharacterId[] = ['waterboy'];

export const POWERHOUSE_BOT_CHARACTER_IDS: readonly BotPlayableCharacterId[] = [
  'legomanspeed',
  'beachdude',
  'legoman',
  'legoman2',
  'legoman3',
  'elemental',
  'tentacle',
  'tentacle2',
  'gangster',
  'aimbot',
  'monkeyking',
  'monkeyking2',
  'warrior',
  'warrior2',
  'naruto',
  'narutorage1',
  'narutokurama',
] as const;

export const SPAMMY_BOT_CHARACTER_IDS: readonly BotPlayableCharacterId[] = [
  'aimbot',
  'narutokurama',
  'gangster',
  'elemental',
  'tentacle2',
  'legoman3',
  'monkeyking',
  'monkeyking2',
  'warrior2',
  'narutorage1',
  'legoman',
  'tentacle',
  'legoman2',
  'warrior',
  'naruto',
  'gungirl',
  'nova',
  'bubblegum2',
  'white2',
  'lightning2',
  'spiderman',
  'galaxyman',
  'mecca',
  'cloner',
  'legomanspeed',
];

const FALLBACK_NON_WATER_POOL: readonly BotPlayableCharacterId[] = ALL_BOT_CHARACTER_IDS.filter(
  (id) => !POWERHOUSE_BOT_CHARACTER_IDS.includes(id) && id !== 'waterboy'
);

/**
 * Selects bot character tailored to difficulty.
 * Heavily prioritizes genuine powerhouse high-damage characters (Lego Mans 1/2/3,
 * Elemental, Tentacle Man 1/2, Gangster, Aimbot, Monkey King, Warrior 1/2, Naruto & Naruto Rage 2)
 * so bots deal real damage instead of relying on trash characters like Water Boy.
 */
export function pickBotCharacterIdForDifficulty(
  diff: DifficultyMode,
  rand: number = Math.random()
): BotPlayableCharacterId {
  const r = Math.max(0, Math.min(0.999999, rand));
  const isCompetitiveTier =
    diff === 'true_god' ||
    diff === 'kratos_god' ||
    diff === 'divine_god' ||
    diff === 'god' ||
    diff === 'nightmare' ||
    diff === 'elite' ||
    diff === 'expert' ||
    diff === 'hard' ||
    diff === 'absolute';

  const powerhouseChance = isCompetitiveTier ? 0.88 : 0.70;
  if (r < powerhouseChance) {
    const pIdx = Math.floor((r / powerhouseChance) * POWERHOUSE_BOT_CHARACTER_IDS.length);
    return POWERHOUSE_BOT_CHARACTER_IDS[pIdx] || 'legoman3';
  }

  // Non-powerhouse fallback completely excludes waterboy so bots actually do damage
  const fNorm = (r - powerhouseChance) / (1 - powerhouseChance);
  const fIdx = Math.floor(fNorm * FALLBACK_NON_WATER_POOL.length);
  return FALLBACK_NON_WATER_POOL[fIdx] || POWERHOUSE_BOT_CHARACTER_IDS[0];
}

export function getCharacterMaxComboHits(characterId: string): number {
  if (
    characterId === 'white2' ||
    characterId === 'spiderman' ||
    characterId === 'warrior' ||
    characterId === 'monkeyking' ||
    characterId === 'monkeyking2' ||
    characterId === 'aimbot' ||
    characterId === 'narutokurama'
  ) {
    return 6;
  }
  if (
    characterId === 'bubblegum2' ||
    characterId === 'master' ||
    characterId === 'light' ||
    characterId === 'lightning' ||
    characterId === 'lightning2' ||
    characterId === 'qattara' ||
    characterId === 'dragon2' ||
    characterId === 'mecca' ||
    characterId === 'tentacle' ||
    characterId === 'tentacle2' ||
    characterId === 'gungirl' ||
    characterId === 'galaxyman' ||
    characterId === 'nova' ||
    characterId === 'waterboy' ||
    characterId === 'beachdude' ||
    characterId === 'legomanspeed' ||
    characterId === 'naruto' ||
    characterId === 'narutorage1' ||
    characterId === 'gangster'
  ) {
    return 5;
  }
  if (
    characterId === 'superman' ||
    characterId === 'mech' ||
    characterId === 'cloner' ||
    characterId === 'boxer' ||
    characterId === 'legoman' ||
    characterId === 'legoman2' ||
    characterId === 'legoman3' ||
    characterId === 'elemental' ||
    characterId === 'warrior2'
  ) {
    return 4;
  }
  return 3;
}

export function getCharacterKillComboUlt(characterId: string, outerEarthReady = true): string {
  if (characterId === 'narutokurama') return 'ultimate_8';
  if (
    characterId === 'gungirl' ||
    characterId === 'galaxyman' ||
    characterId === 'tentacle2' ||
    characterId === 'legoman3' ||
    characterId === 'monkeyking2'
  ) {
    return 'ultimate_5';
  }
  if (
    characterId === 'naruto' ||
    characterId === 'narutorage1' ||
    characterId === 'warrior' ||
    characterId === 'aimbot' ||
    characterId === 'gangster' ||
    characterId === 'legoman' ||
    characterId === 'legoman2' ||
    characterId === 'tentacle' ||
    characterId === 'spiderman' ||
    characterId === 'crag' ||
    characterId === 'mecca' ||
    characterId === 'beachdude' ||
    characterId === 'legomanspeed'
  ) {
    return 'ultimate_4';
  }
  if (characterId === 'elemental') {
    return outerEarthReady ? 'ultimate_3' : 'ultimate_2';
  }
  if (
    characterId === 'white2' ||
    characterId === 'nova' ||
    characterId === 'waterboy' ||
    characterId === 'warrior2' ||
    characterId === 'monkeyking' ||
    characterId === 'boxer' ||
    characterId === 'lightning' ||
    characterId === 'lightning2' ||
    characterId === 'dragon2' ||
    characterId === 'bubblegum2' ||
    characterId === 'superman' ||
    characterId === 'mech' ||
    characterId === 'cloner' ||
    characterId === 'qattara'
  ) {
    return 'ultimate_3';
  }
  return 'ultimate_2';
}

export type GodComboDecision =
  | { type: 'ult'; ultType: string }
  | { type: 'extender' }
  | { type: 'uppercut' }
  | { type: 'punch' }
  | { type: 'far_m1' }
  | { type: 'chase_dash' }
  | { type: 'walk' };

export interface GodComboContext {
  characterId: string;
  absDist: number;
  comboIndex: number;
  comboTimer: number;
  ultMeter: number;
  outerEarthReady: boolean;
  extenderReady: boolean;
  farM1Ready: boolean;
  uppercutAllowed: boolean;
  dashReady: boolean;
  oppIsInComboState: boolean;
  oppIsAirborne: boolean;
}

/**
 * Deterministic one-shot combo planner for God difficulty across every playable character.
 * Sequences: Hit-Confirm -> Full M1 Chain -> Extender/Uppercut -> Highest-Damage Kill Ultimate.
 */
export function pickGodOneShotComboStep(ctx: GodComboContext): GodComboDecision {
  const maxHits = getCharacterMaxComboHits(ctx.characterId);
  const killUlt = getCharacterKillComboUlt(ctx.characterId, ctx.outerEarthReady);

  // Elemental's Outer Earth Zoom works on its own independent cooldown (no meter required!)
  if (ctx.characterId === 'elemental' && ctx.outerEarthReady && ctx.absDist <= 560 && (ctx.oppIsInComboState || ctx.absDist <= 320)) {
    return { type: 'ult', ultType: 'ultimate_3' };
  }

  // Confirmed hitstun / launch with full Ult meter:
  // If mid-chain early hits at close range, carry through to uppercut/finisher window then drop Kill Ult!
  if (ctx.ultMeter >= 100 && ctx.absDist <= 560) {
    const readyToCashOut =
      ctx.oppIsInComboState &&
      (ctx.comboIndex >= maxHits - 1 || ctx.comboIndex === 0 || ctx.absDist > 135);
    if (readyToCashOut || (!ctx.oppIsInComboState && ctx.absDist <= 280)) {
      return { type: 'ult', ultType: killUlt };
    }
  }

  // Active melee combo range (<= 135px)
  if (ctx.absDist <= 135) {
    // Chain up to final hit seamlessly before knocking foe away unless extender/uppercut links
    if (ctx.comboIndex > 0 && ctx.comboTimer > 0 && ctx.comboIndex < maxHits - 1) {
      return { type: 'punch' };
    }
    if (ctx.oppIsInComboState && ctx.extenderReady) {
      return { type: 'extender' };
    }
    if ((ctx.comboIndex >= maxHits - 1 || ctx.oppIsAirborne || ctx.oppIsInComboState) && ctx.uppercutAllowed) {
      return { type: 'uppercut' };
    }
    return { type: 'punch' };
  }

  // Mid/long range follow-up during juggle or neutral pressure
  if (ctx.absDist > 135 && ctx.absDist <= 380 && ctx.farM1Ready) {
    return { type: 'far_m1' };
  }
  if (ctx.absDist > 105 && ctx.dashReady) {
    return { type: 'chase_dash' };
  }
  return { type: 'walk' };
}

export type GodSweatTactic =
  | { type: 'evade_crossup'; dashDir: 1 | -1 }
  | { type: 'evade_back'; dashDir: 1 | -1 }
  | { type: 'whiff_punish_dash'; dashDir: 1 | -1 }
  | { type: 'anti_air_uppercut' }
  | { type: 'none' };

export interface GodSweatTacticContext {
  aiX: number;
  oppX: number;
  arenaWidth: number;
  wallMargin: number;
  absDist: number;
  aiEvadeCharges: number;
  aiDashCooldown: number;
  oppIsAttacking: boolean;
  oppIsInComboState: boolean;
  oppIsAirborne: boolean;
  oppEvadeCharges: number;
  uppercutAllowed: boolean;
  rand?: number;
}

/**
 * Competitive "sweats" neutral & defensive tactical planner for God difficulty.
 * - Cross-up evades out of corners and behind melee pressure for instant back-punishes.
 * - Whiff-punishes long-range misses immediately when opponent swings outside hit range.
 * - Anti-airs airborne threats before they land.
 */
export function pickGodSweatTactic(ctx: GodSweatTacticContext): GodSweatTactic {
  const toOpp: 1 | -1 = ctx.oppX >= ctx.aiX ? 1 : -1;
  const awayFromOpp: 1 | -1 = toOpp === 1 ? -1 : 1;
  const minX = ctx.wallMargin + 16;
  const maxX = Math.max(minX, ctx.arenaWidth - ctx.wallMargin - 16);
  const aiNearLeftWall = ctx.aiX - minX < 120;
  const aiNearRightWall = maxX - ctx.aiX < 120;
  const aiCornered = (aiNearLeftWall && toOpp === 1) || (aiNearRightWall && toOpp === -1);
  const roll = ctx.rand ?? Math.random();

  // 1. Instant Anti-Air when target is airborne in strike range
  if (ctx.oppIsAirborne && ctx.absDist <= 135 && ctx.uppercutAllowed && !ctx.oppIsInComboState) {
    return { type: 'anti_air_uppercut' };
  }

  // 2. Reactive Evade against threatening melee attack in strike range
  if (ctx.oppIsAttacking && ctx.absDist <= 195 && ctx.aiDashCooldown <= 0 && ctx.aiEvadeCharges > 0) {
    // If cornered, ALWAYS cross-up dash through the opponent toward center stage
    if (aiCornered || roll < 0.6) {
      return { type: 'evade_crossup', dashDir: toOpp };
    }
    return { type: 'evade_back', dashDir: awayFromOpp };
  }

  // 3. Whiff Punish: opponent swung from too far away (>195px) — dash straight in to punish recovery!
  if (ctx.oppIsAttacking && ctx.absDist > 195 && ctx.absDist <= 380 && ctx.aiDashCooldown <= 0 && !ctx.oppIsInComboState) {
    return { type: 'whiff_punish_dash', dashDir: toOpp };
  }

  return { type: 'none' };
}

export const BOT_USERNAMES: string[] = [
  'Vortex_Blade',
  'ShadowStriker99',
  'NeoStick_24',
  'VoidWalker_X',
  'Kage_Ronin',
  'Zenith_Pro',
  'Echo_Viper',
  'GhostRider_01',
  'Apex_Prey',
  'TitanSlayer',
  'KombatKing_7',
  'CyberSamurai',
  'IronClad_Guy',
  'FlashStep_God',
  'Blitzkrieg_9',
  'FatalBlow_X',
  'NoMercy_88',
  'Pulse_Demon',
  'DragonPunch_Z',
  'OmegaRuler',
];

export interface PlayerProfile {
  xp: number;
  coins: number;
  rankId: number;
  wins: number;
  losses: number;
  winStreak: number;
}

const STORAGE_KEY = 'stickman_pro_combat_profile_v1';
const COIN_BOOST_KEY = 'stickman_pro_combat_coin_boost_v1';
const WELCOME_BONUS_KEY = 'stickman_pro_combat_welcome_4000000_coins_bonus_v1';
export const INITIAL_COINS = 4000000;
export const WELCOME_COINS_BONUS = 4000000;

export function getInitialProfile(): PlayerProfile {
  return {
    xp: 0,
    coins: INITIAL_COINS,
    rankId: 1,
    wins: 0,
    losses: 0,
    winStreak: 0,
  };
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialProfile();
      try {
        localStorage.setItem(COIN_BOOST_KEY, '1');
        localStorage.setItem(WELCOME_BONUS_KEY, '1');
      } catch {}
      return initial;
    }
    const parsed = JSON.parse(raw);
    let coins = typeof parsed.coins === 'number' ? parsed.coins : INITIAL_COINS;
    const loaded: PlayerProfile = {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      coins,
      rankId: typeof parsed.rankId === 'number' ? parsed.rankId : 1,
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      losses: typeof parsed.losses === 'number' ? parsed.losses : 0,
      winStreak: typeof parsed.winStreak === 'number' ? parsed.winStreak : 0,
    };
    try {
      if (!localStorage.getItem(WELCOME_BONUS_KEY)) {
        // Welcome bonus: ensure player receives 4,000,000 welcoming coins
        loaded.coins = Math.max(loaded.coins + WELCOME_COINS_BONUS, 4000000);
        localStorage.setItem(WELCOME_BONUS_KEY, '1');
        saveProfile(loaded);
      }
    } catch {}
    return loaded;
  } catch {
    return getInitialProfile();
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage write errors (e.g. quota/iframe restrictions)
  }
}

export function resetProfile(): PlayerProfile {
  const clean = getInitialProfile();
  saveProfile(clean);
  try {
    localStorage.setItem(WELCOME_BONUS_KEY, '1');
  } catch {}
  return clean;
}

export function getCurrentRank(xp: number): RankDefinition {
  let highest = RANKS[0];
  for (const rank of RANKS) {
    if (xp >= rank.requiredXp) {
      highest = rank;
    } else {
      break;
    }
  }
  return highest;
}

export function getNextRank(currentRankId: number): RankDefinition | null {
  const next = RANKS.find((r) => r.id === currentRankId + 1);
  return next || null;
}

export function calculateRankProgress(xp: number, currentRank: RankDefinition, nextRank: RankDefinition | null): number {
  if (!nextRank) return 100;
  const rankSpan = nextRank.requiredXp - currentRank.requiredXp;
  if (rankSpan <= 0) return 100;
  const currentSpan = xp - currentRank.requiredXp;
  return Math.min(100, Math.max(0, Math.round((currentSpan / rankSpan) * 100)));
}

export type RankedOpponent = ReturnType<typeof generateRandomOpponent>;

export function generateRandomOpponent(
  playerRankId: number,
  customBuilds: CustomCharacterBuild[] = []
): {
  username: string;
  character: CharacterArchetype & { playableId: BotPlayableCharacterId; customBuild?: CustomCharacterBuild };
  difficulty: DifficultyMode;
  botRank: RankDefinition;
} {
  const randomUsername = BOT_USERNAMES[Math.floor(Math.random() * BOT_USERNAMES.length)];

  // Scale difficulty based on rank ID (1..20 -> steps 1..10, Rank 21 -> Absolute, Rank 22+ -> True God)
  const diffKeys: DifficultyMode[] = [
    'easy',
    'medium',
    'advanced',
    'hard',
    'expert',
    'elite',
    'nightmare',
    'god',
    'divine_god',
    'kratos_god',
  ];
  const clampedRankId = Math.max(1, Math.min(RANKS.length, playerRankId));
  const difficulty: DifficultyMode =
    clampedRankId >= 22
      ? 'true_god'
      : clampedRankId === 21
      ? 'absolute'
      : diffKeys[Math.ceil(clampedRankId / 2) - 1] || 'easy';

  const pickedCustom = pickCustomBuildForAi(customBuilds);
  if (pickedCustom) {
    const botRankOffset = Math.floor(Math.random() * 5) - 2;
    const botRankId = Math.max(1, Math.min(RANKS.length, playerRankId + botRankOffset));
    const botRank = RANKS.find((r) => r.id === botRankId) || RANKS[0];
    return {
      username: randomUsername,
      character: {
        id: pickedCustom.id,
        playableId: pickedCustom.m1SourceId as BotPlayableCharacterId,
        customBuild: pickedCustom,
        name: pickedCustom.name,
        color: pickedCustom.primaryColor,
        specialty: pickedCustom.description || 'Player-forged custom fighter in AI hands.',
        title: `Custom Build · Slot #${pickedCustom.slotIndex}`,
      },
      difficulty,
      botRank,
    };
  }

  // Pick character using difficulty-aware pool (God difficulty favors water & spammy kits; others uniform)
  const playableId: BotPlayableCharacterId = pickBotCharacterIdForDifficulty(difficulty);
  const isNarutoKurama = playableId === 'narutokurama';
  const isNarutoRage1 = playableId === 'narutorage1';
  const isNaruto = playableId === 'naruto';
  const isWaterBoy = playableId === 'waterboy';
  const isBeachDude = playableId === 'beachdude';
  const isNova = playableId === 'nova';
  const isElemental = playableId === 'elemental';
  const isMonkeyKing = playableId === 'monkeyking';
  const isMonkeyKing2 = playableId === 'monkeyking2';
  const isLegoMan = playableId === 'legoman';
  const isLegoMan2 = playableId === 'legoman2';
  const isLegoMan3 = playableId === 'legoman3';
  const isLegoManSpeed = playableId === 'legomanspeed';
  const isGangster = playableId === 'gangster';
  const isGunGirl = playableId === 'gungirl';
  const isWarrior = playableId === 'warrior';
  const isAimbot = playableId === 'aimbot';
  const isTentacle = playableId === 'tentacle';
  const isTentacle2 = playableId === 'tentacle2';
  const isMecca = playableId === 'mecca';
  const isBoxer = playableId === 'boxer';
  const isCrag = playableId === 'crag';
  const isBubblegum2 = playableId === 'bubblegum2';
  const isSpiderman = playableId === 'spiderman';
  const isWhite2 = playableId === 'white2';
  const isLightning2 = playableId === 'lightning2';
  const isDragon2 = playableId === 'dragon2';
  const isQattara = playableId === 'qattara';
  const isCloner = playableId === 'cloner';
  const isMech = playableId === 'mech';
  const isSuperman = playableId === 'superman';
  const isLight = playableId === 'light';
  const isMaster = playableId === 'master';
  const isTitan = playableId === 'titan';
  const isBubblegum = playableId === 'bubblegum';
  const isDragon = playableId === 'dragon';
  const isLightning = playableId === 'lightning';

  const randomChar: CharacterArchetype & { playableId: BotPlayableCharacterId } = {
    id: playableId,
    playableId: playableId,
    name: isNarutoKurama
      ? 'Naruto Kurama Mode'
      : isNarutoRage1
      ? 'Naruto Rage One'
      : isNaruto
      ? 'Naruto'
      : isBeachDude
      ? 'Beach Dude'
      : isWaterBoy
      ? 'Water Boy'
      : isNova
      ? 'Nova'
      : isElemental
      ? 'Elemental'
      : isGangster
      ? 'Gangster'
      : isLegoManSpeed
      ? 'Lego Man Speed'
      : isLegoMan3
      ? 'Lego Man 3 Audacity'
      : isLegoMan2
      ? 'LEGO Man 2'
      : isLegoMan
      ? 'Lego Man'
      : isMonkeyKing2
      ? 'Monkey King 2'
      : isMonkeyKing
      ? 'Monkey King'
      : isGunGirl
      ? 'Gun Girl'
      : isWarrior
      ? 'Warrior'
      : isAimbot
      ? 'Aimbot'
      : isTentacle
      ? 'Tentacle Man'
      : isTentacle2
      ? 'Tentacle Man 2'
      : isMecca
      ? 'Mecca'
      : isBoxer
      ? 'Boxer'
      : isCrag
      ? 'Crag'
      : isBubblegum2
      ? 'Bubblegum 2'
      : isSpiderman
      ? 'Spider-Man'
      : isWhite2
      ? 'Stickman Pro V2'
      : isLightning2
      ? 'Lightning V2'
      : isDragon2
      ? 'Drag On 2'
      : isQattara
      ? 'Qattara'
      : isCloner
      ? 'Cloner'
      : isMech
      ? 'Forge'
      : isSuperman
      ? 'Superman'
      : isLight
      ? 'Light'
      : isMaster
      ? 'Master'
      : isTitan
      ? 'Titan'
      : isBubblegum
      ? 'Bubblegum Girl'
      : isDragon
      ? 'Drag On'
      : isLightning
      ? 'Flash'
      : 'Stickman Pro',
    color: isNarutoRage1
      ? '#ef4444'
      : isNaruto
      ? '#f97316'
      : isBeachDude
      ? '#06b6d4'
      : isWaterBoy
      ? '#0ea5e9'
      : isNova
      ? '#fde047'
      : isElemental
      ? '#d97706'
      : isGangster
      ? '#f59e0b'
      : isLegoManSpeed
      ? '#D01012'
      : isLegoMan3
      ? '#fde047'
      : isLegoMan2
      ? '#dc2626'
      : isLegoMan
      ? '#facc15'
      : isMonkeyKing2
      ? '#facc15'
      : isMonkeyKing
      ? '#ef4444'
      : isGunGirl
      ? '#e2e8f0'
      : isWarrior
      ? '#e2e8f0'
      : isAimbot
      ? '#22d3ee'
      : isTentacle
      ? '#10b981'
      : isTentacle2
      ? '#dc2626'
      : isMecca
      ? '#22d3ee'
      : isBoxer
      ? '#ef4444'
      : isCrag
      ? '#64748b'
      : isBubblegum2
      ? '#f43f5e'
      : isSpiderman
      ? '#ef4444'
      : isWhite2
      ? '#f8fafc'
      : isLightning2
      ? '#38bdf8'
      : isDragon2
      ? '#f97316'
      : isQattara
      ? '#e2e8f0'
      : isCloner
      ? '#10b981'
      : isMech
      ? '#f97316'
      : isSuperman
      ? '#2563eb'
      : isLight
      ? '#fef08a'
      : isMaster
      ? '#8b5cf6'
      : isTitan
      ? '#f59e0b'
      : isBubblegum
      ? '#ec4899'
      : isDragon
      ? '#ef4444'
      : isLightning
      ? '#ef4444'
      : '#ffffff',
    specialty: isNarutoRage1
      ? '1400 HP · All-Fours Crawl · Chakra Arm Grapple & Vermilion Rasengan'
      : isNaruto
      ? '1250 HP · Shadow Clones · Rasengan, Sage Rasenshuriken & Kurama'
      : isBeachDude
      ? '1280 HP · Barrel Wave Surf, Tropical Cyclone & Solar Meteor'
      : isWaterBoy
      ? '1200 HP · Hydro Geysers · Tidal Wave, Whirlpool & Tsunami'
      : isNova
      ? '1250 HP · Continuous Hover · Eye-Lasers & Falling Star Pillars'
      : isElemental
      ? '1350 HP · Huge Boulder Attacks & Outer Earth Zoom'
      : isGangster
      ? '1350 HP · 7 Mafia Idles · Tommy Gun Burst & 4 Syndicate Ults'
      : isLegoManSpeed
      ? '1320 HP · Scarlet Speedforce LEGO Combo, Volt Bolt & Brick Tornado'
      : isLegoMan3
      ? '1650 HP · 12 Animated Moods · Goofy OP Prop M1 & 5 Mental Crush Ults'
      : isLegoMan2
      ? '1300 HP · Web-Swing Stunt Combos · Animated Mask · +35% XP / +50% Coins'
      : isLegoMan
      ? '1350 HP · Slow & Heavy Brick Hit Combos Only'
      : isMonkeyKing2
      ? '1480 HP · Aerobatic Flips, Celestial Sage Transform & 5 Ults'
      : isMonkeyKing
      ? '1150 HP · Air-Spinning Ruyi Staff & Hand-Catch Arts'
      : isGunGirl
      ? '1150 HP · Zero VFX · Switch Pistols/AK-47/RPG & Nuke Ult'
      : isWarrior
      ? '1250 HP · Zero VFX · Damage Steal & 6-Hit Combos'
      : isAimbot
      ? '1150 HP · Auto-Face on Hit · 14-32 Hit Target-Lock Ults'
      : isTentacle
      ? '1250 HP · 6 Slimy Tentacles · Multi-Hit Barrage'
      : isTentacle2
      ? '1400 HP · Iron-Spider 6-Waldo Armor, Wall-Crawl & 5 Ults'
      : isMecca
      ? 'Full-Tech Modular Body · 4 Body-Part Ultimates'
      : isBoxer
      ? 'Heavy Boxing Gloves, Bat Beatdown & Boxing Madness'
      : isCrag
      ? '1500 HP · 2 Evades · 4 Massive Ultimates'
      : isBubblegum2
      ? 'Pop-Trap Floor Puddles & Mega-Bubble'
      : isSpiderman
      ? '4 Ultimates · Web-Snare & Iron Spider'
      : isWhite2
      ? 'Endless Combo Extensions & Kinetic Tether'
      : isLightning2
      ? 'Storm God Cutscene Ultimates'
      : isDragon2
      ? 'Full SVG Winged Wyrm & Meteor Breath'
      : isQattara
      ? 'Damascus Swords & Blade Rain'
      : isCloner
      ? 'Autonomous Holo-Clones & Mirage Swaps'
      : isMech
      ? 'Goliath Big Robot, Bombs & Guns'
      : isSuperman
      ? 'Levitation & 3 Kryptonian Ultimates'
      : isLight
      ? 'Solar Beam & Gravity Planet'
      : isMaster
      ? '5-Hit Combos & Aerial Minigun'
      : isTitan
      ? 'Colossal Health & Slam Throw'
      : isBubblegum
      ? 'Bubble Snipe & Gum Sword'
      : isDragon
      ? 'Dragon Arts'
      : isLightning
      ? '3 Ultimates & Speedforce Blitz'
      : 'Martial Arts',
    title: isNarutoRage1
      ? 'One-Tailed Kyuubi Cloak · Feral Ninja Storm'
      : isNaruto
      ? 'Shinobi Prodigy · Shadow Clones & Rasengan'
      : isBeachDude
      ? 'Summer Wind Chapter 1 · Pro Surfer'
      : isWaterBoy
      ? 'Hydro-Tidal Prodigy · Full Water Arsenal'
      : isNova
      ? 'Furious Starlight Sovereign · Floats'
      : isElemental
      ? 'Ancient Earth Elemental · Outer Earth Zoom'
      : isLegoManSpeed
      ? 'LEGO Universe S2 · Scarlet Speedforce Builder'
      : isLegoMan3
      ? 'Goofy Master Builder · 5 Mental Crush Ultimates'
      : isLegoMan2
      ? 'Spider-LEGO Acrobat · Rank & Coin Grinder'
      : isLegoMan
      ? 'ABS Plastic Heavy Brawler'
      : isMonkeyKing2
      ? 'Victorious Fighting Buddha · 5 Ults & Transformation'
      : isMonkeyKing
      ? 'Great Sage, Equal of Heaven · Ruyi Staff Master'
      : isGunGirl
      ? 'Human Arsenal & Tactical Nuke Specialist'
      : isWarrior
      ? 'Ironclad Strength & Damage-Steal Duelist'
      : isAimbot
      ? 'Auto-Face Cyber Tactician · Precision Edition'
      : isTentacle
      ? '6-Limbed Slimy Multi-Attack Horror'
      : isTentacle2
      ? 'Iron-Spider Tentacle Sovereign · 5 Ultimates'
      : isMecca
      ? 'Modular Full-Tech Automaton'
      : isBoxer
      ? 'Heavyweight Ring Champion'
      : isCrag
      ? 'Colossal SPG Rock Golem'
      : isBubblegum2
      ? 'Pop-Trap Candy Brawler'
      : isSpiderman
      ? 'Web-Slinging Acrobat'
      : isWhite2
      ? 'Apex Combo Sovereign'
      : isLightning2
      ? 'Apex Storm God'
      : isDragon2
      ? 'True Sovereign Wyrm'
      : isQattara
      ? 'Grandmaster Blade Sovereign'
      : isCloner
      ? 'Phantom Mirage & Holo-Duplicate Master'
      : isMech
      ? 'Heavy Ordnance & Mech Engineer'
      : isSuperman
      ? 'Man of Steel'
      : isLight
      ? 'Luminous Sovereign'
      : isMaster
      ? 'Elite Arms & Combat Specialist'
      : isTitan
      ? 'Colossal Health Taker'
      : isBubblegum
      ? 'Sweet Pop Prodigy'
      : isDragon
      ? 'Dragon Sovereign'
      : isLightning
      ? 'Scarlet Speedforce Sovereign'
      : 'Grandmaster Brawler',
  };

  // Pick an appropriate bot rank close to the player across all ranks
  const botRankOffset = Math.floor(Math.random() * 5) - 2; // -2 to +2 rank variance
  const botRankId = Math.max(1, Math.min(RANKS.length, playerRankId + botRankOffset));
  const botRank = RANKS.find((r) => r.id === botRankId) || RANKS[0];


  return {
    username: randomUsername,
    character: randomChar,
    difficulty,
    botRank,
  };
}

export interface MatchRewardResult {
  xpEarned: number;
  coinsEarned: number;
  oldRank: RankDefinition;
  newRank: RankDefinition;
  didRankUp: boolean;
  didDerank: boolean;
  grinderBonusApplied?: boolean;
  updatedProfile: PlayerProfile;
}

export function applyMatchRewards(
  currentProfile: PlayerProfile,
  won: boolean,
  difficulty: DifficultyMode,
  maxCombo: number,
  matchType: 'ranked' | 'quick' | 'training' = 'ranked',
  characterId?: string
): MatchRewardResult {
  const cfg = DIFFICULTIES[difficulty];
  const oldRank = getCurrentRank(currentProfile.xp);

  let xpEarned = 0;
  let coinsEarned = 0;
  let grinderBonusApplied = false;

  if (matchType === 'training' || matchType === 'quick') {
    // Training mode and Quick difficulty battles give 0 XP and 0 Coins (Practice only - play Ranked Ladder to earn Coins & XP!)
    xpEarned = 0;
    coinsEarned = 0;
  } else {
    // Ranked Match awards full Rank XP on win & generous Coins payout
    if (won) {
      const comboBonus = Math.min(80, maxCombo * 6);
      const winStreakBonus = Math.min(150, currentProfile.winStreak * 25);
      const coinComboBonus = Math.min(250, maxCombo * 15);
      const coinStreakBonus = Math.min(450, currentProfile.winStreak * 75);
      xpEarned = cfg.xpReward + comboBonus + winStreakBonus;
      coinsEarned = cfg.coinReward + coinComboBonus + coinStreakBonus;
    } else {
      // Gentle XP loss penalty on Ranked Loss (max 180 XP loss or 3% of XP)
      const lossPenalty = Math.min(180, Math.round(currentProfile.xp * 0.03));
      xpEarned = -lossPenalty;
      coinsEarned = Math.round(cfg.coinReward * 0.50);
    }

    // LEGO Man 2 Grinder Passive: +35% Rank XP on wins & +50% Coins in Ranked matches!
    if (characterId === 'legoman2') {
      grinderBonusApplied = true;
      if (xpEarned > 0) {
        xpEarned = Math.round(xpEarned * 1.35);
      }
      coinsEarned = Math.round(coinsEarned * 1.5);
    }
  }

  const updatedXp = Math.max(0, currentProfile.xp + xpEarned);
  const updatedCoins = currentProfile.coins + coinsEarned;
  const newRank = getCurrentRank(updatedXp);
  const didRankUp = newRank.id > oldRank.id;
  const didDerank = newRank.id < oldRank.id;

  const updatedProfile: PlayerProfile = {
    xp: updatedXp,
    coins: updatedCoins,
    rankId: newRank.id,
    wins: won && matchType === 'ranked' ? currentProfile.wins + 1 : currentProfile.wins,
    losses: !won && matchType === 'ranked' ? currentProfile.losses + 1 : currentProfile.losses,
    winStreak: matchType === 'ranked' ? (won ? currentProfile.winStreak + 1 : 0) : currentProfile.winStreak,
  };

  saveProfile(updatedProfile);

  return {
    xpEarned,
    coinsEarned,
    oldRank,
    newRank,
    didRankUp,
    didDerank,
    grinderBonusApplied,
    updatedProfile,
  };
}
