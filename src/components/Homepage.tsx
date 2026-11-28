/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  Blocks,
  Box,
  ChevronRight,
  Clock,
  Coins,
  Crown,
  ExternalLink,
  Flame,
  Gem,
  Gift,
  Heart,
  Lock,
  Maximize2,
  Minimize2,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Target,
  Ticket,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  Wand2,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import {
  PlayerProfile,
  getCurrentRank,
  getNextRank,
  calculateRankProgress,
  RANKS,
  DIFFICULTIES,
  DifficultyMode,
} from '../game/ranks';
import {
  RetentionState,
  SPIN_FEVER_MAX,
  computeNearMissHooks,
  getEquippedTitle,
  getFighterMasteryProgress,
  getNextFighterGoal,
  getStreakHeatInfo,
} from '../game/retention';
import { CharacterId, CHARACTER_LIST, PLAYABLE_CHARACTERS, getUnlockedCharacters } from '../game/characters';
import { computeFighterMaxHp } from '../game/combatRules';
import { soundFx } from '../game/soundEffects';
import { GraphicsQuality, getGraphicsQualityConfig } from '../game/graphicsSettings';
import { ArenaMapId, ARENA_MAP_LIST } from '../game/maps';
import { DifficultySlider } from './DifficultySlider';
import { getFighterTheme } from './fighterTheme';
import { BoosterLoadoutBar } from './BoosterLoadoutBar';
import { BoosterId, estimateBoosterWinPayout } from '../game/boosters';
import { isSummerWindActive, SUMMER_WIND_EVENT } from '../game/summerWindEvent';
import { SummerWindBackdrop } from './SummerWindBackdrop';
import { DopamineBurst } from './DopamineBurst';
import { BrandEmblemSvg } from './BrandEmblemSvg';
import beachDudeCrestArt from '../assets/images/beach_dude_crest_1795811318172.jpg';
import {
  AnyFighterId,
  BUILDER_UNLOCK_PURPLE_SHARDS,
  ShardWallet,
  computeCustomFighterMaxHp,
  isCustomCharacterId,
  resolveCustomCharacterConfig,
} from '../game/customCharacters';
import { AddictingHubState, countReadyArcadeActions } from '../game/addictingFeatures';
import {
  LEGO_EVENT_SEASON_LABEL,
  LEGO_EVENT_TITLE,
  LegoCountdownSnapshot,
  LegoUniverseEventState,
  isLegoUniverseLive,
} from '../game/legoUniverseEvent';

interface HomepageProps {
  profile: PlayerProfile;
  selectedCharacterId?: AnyFighterId;
  shardWallet?: ShardWallet;
  onOpenCharacterBuilder?: () => void;
  onOpenCharacterSelect?: () => void;
  onStartRanked: () => void;
  onStartQuickMatch: (difficulty: DifficultyMode) => void;
  onStartTraining: (mode: 'dummy' | 'bot', difficulty?: DifficultyMode, mapId?: ArenaMapId) => void;
  onOpenSettings?: () => void;
  onResetProfile?: () => void;
  rightDeadZonePx?: number;
  isNarrowSafeArea?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  rightSafePercent?: number;
  isInIframe?: boolean;
  graphicsQuality?: GraphicsQuality;
  retention?: RetentionState;
  unclaimedRetentionCount?: number;
  sfxMuted?: boolean;
  onToggleSfx?: () => void;
  onOpenMissions?: () => void;
  onOpenCareer?: () => void;
  onOpenWheel?: () => void;
  onOpenCrates?: () => void;
  onToggleBooster?: (id: BoosterId) => void;
  onOpenBoosterShop?: () => void;
  addictingHub?: AddictingHubState;
  legoEvent?: LegoUniverseEventState;
  legoSnapshot?: LegoCountdownSnapshot;
  onOpenArcade?: () => void;
  onOpenLegoTeaser?: () => void;
}

export const Homepage: React.FC<HomepageProps> = ({
  profile,
  selectedCharacterId = 'white',
  shardWallet,
  onOpenCharacterBuilder,
  onOpenCharacterSelect,
  onStartRanked,
  onStartQuickMatch,
  onStartTraining,
  onOpenSettings,
  onResetProfile,
  rightDeadZonePx = 0,
  isNarrowSafeArea = false,
  isFullscreen = false,
  onToggleFullscreen,
  rightSafePercent = 0,
  isInIframe = false,
  graphicsQuality = 'max',
  retention,
  unclaimedRetentionCount = 0,
  sfxMuted = false,
  onToggleSfx,
  onOpenMissions,
  onOpenCareer,
  onOpenWheel,
  onOpenCrates,
  onToggleBooster,
  onOpenBoosterShop,
  addictingHub,
  legoEvent,
  legoSnapshot,
  onOpenArcade,
  onOpenLegoTeaser,
}) => {
  const gfxCfg = getGraphicsQualityConfig(graphicsQuality);
  const blurCls = gfxCfg.allowBackdropBlur ? 'backdrop-blur-md' : '';
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyMode>('medium');
  const [showRankLadder, setShowRankLadder] = useState(false);
  const [trainingType, setTrainingType] = useState<'dummy' | 'bot'>('dummy');
  const [trainingMap, setTrainingMap] = useState<ArenaMapId>(() =>
    isLegoUniverseLive() ? 'lego_world' : 'classic'
  );
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(() => {
    try {
      return !localStorage.getItem('stickman_welcome_banner_seen_v2');
    } catch {
      return true;
    }
  });

  const currentRank = getCurrentRank(profile.xp);
  const nextRank = getNextRank(currentRank.id);
  const progress = calculateRankProgress(profile.xp, currentRank, nextRank);
  const activeCustomBuild =
    shardWallet && isCustomCharacterId(selectedCharacterId)
      ? shardWallet.builds.find((b) => b.id === selectedCharacterId)
      : undefined;
  const resolvedCustomChar = activeCustomBuild ? resolveCustomCharacterConfig(activeCustomBuild) : null;
  const char =
    resolvedCustomChar ||
    PLAYABLE_CHARACTERS[selectedCharacterId as CharacterId] ||
    PLAYABLE_CHARACTERS.white;
  const charTheme = getFighterTheme(char as unknown as import('../game/characters').CharacterConfig);
  const charMaxHp = activeCustomBuild ? computeCustomFighterMaxHp(activeCustomBuild) : computeFighterMaxHp(char.id);
  const purpleShards = shardWallet?.purpleShards ?? 0;
  const diamondShards = shardWallet?.diamondShards ?? 0;
  const builderUnlocked = shardWallet?.builderUnlocked ?? false;
  const builderReady = !builderUnlocked && purpleShards >= BUILDER_UNLOCK_PURPLE_SHARDS;
  const equippedTitle = retention ? getEquippedTitle(retention) : null;
  const heatInfo = getStreakHeatInfo(profile.winStreak);
  const masteryInfo = getFighterMasteryProgress(retention?.fighterMasteryXp?.[char.id] || 0);
  const pendingCratesCount = retention?.pendingCrates?.length ?? 0;
  const crateCharge = retention?.crateCharge ?? 0;
  const streakShields = retention?.streakShields ?? 0;
  const coinFeverMatches = retention?.coinFeverMatches ?? 0;
  const spinFever = retention?.spinFever ?? 0;
  const unlockedIds = getUnlockedCharacters();
  const nextFighterGoal = getNextFighterGoal(profile.coins, unlockedIds, CHARACTER_LIST);
  const nearMissHooks = retention
    ? computeNearMissHooks({
        xp: profile.xp,
        coins: profile.coins,
        nextRankName: nextRank?.name ?? null,
        nextRankRequiredXp: nextRank?.requiredXp ?? null,
        retention,
        nextFighterGoal,
      })
    : [];

  useEffect(() => {
    if (!showRankLadder) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowRankLadder(false);
        setShowResetConfirm(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showRankLadder]);

  // Smooth rolling coin counter & transient "+X" delta flash
  const [displayedCoins, setDisplayedCoins] = useState(profile.coins);
  const [coinDelta, setCoinDelta] = useState<number | null>(null);
  const [coinBurstKey, setCoinBurstKey] = useState(0);
  const prevCoinsRef = useRef(profile.coins);
  const displayedCoinsRef = useRef(profile.coins);

  useEffect(() => {
    const target = profile.coins;
    const prev = prevCoinsRef.current;
    if (target === prev) return;
    const diff = target - prev;
    prevCoinsRef.current = target;
    if (diff > 0) {
      setCoinDelta(diff);
      setCoinBurstKey((k) => k + 1);
    }
    const startVal = displayedCoinsRef.current;
    const startAt = performance.now();
    let rafId = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - startAt) / 520);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextVal = Math.round(startVal + (target - startVal) * eased);
      displayedCoinsRef.current = nextVal;
      setDisplayedCoins(nextVal);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    const clearTimer = diff > 0 ? window.setTimeout(() => setCoinDelta(null), 1800) : 0;
    return () => {
      cancelAnimationFrame(rafId);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [profile.coins]);

  const ultEntries = [
    { key: 'C', label: 'ULTIMATE #1', name: char.ultimates.ult1.name, color: '#fbbf24' },
    { key: 'V', label: 'ULTIMATE #2', name: char.ultimates.ult2.name, color: '#38bdf8' },
    char.ultimates.ult3 && { key: 'B', label: 'ULTIMATE #3', name: char.ultimates.ult3.name, color: '#fde047' },
    char.ultimates.ult4 && { key: 'N', label: 'ULTIMATE #4', name: char.ultimates.ult4.name, color: '#c084fc' },
    char.ultimates.ult5 && { key: 'M', label: 'ULTIMATE #5', name: char.ultimates.ult5.name, color: '#a3e635' },
    char.ultimates.ult6 && { key: 'G', label: 'ULTIMATE #6', name: char.ultimates.ult6.name, color: '#fbbf24' },
    char.ultimates.ult7 && { key: 'H', label: 'ULTIMATE #7', name: char.ultimates.ult7.name, color: '#fef08a' },
    char.ultimates.ult8 && { key: 'Y', label: 'ULTIMATE #8', name: char.ultimates.ult8.name, color: '#facc15' },
  ].filter(Boolean) as { key: string; label: string; name: string; color: string }[];

  const isLegoUi = isLegoUniverseLive() || Boolean(legoSnapshot?.isLegoThemeActive);
  const arcadeReadyCount = addictingHub ? countReadyArcadeActions(addictingHub) : 0;

  const renderLegoTeaserStrip = () => {
    if (!legoSnapshot) return null;
    const isLiveNow = isLegoUniverseLive();
    const isOvertime = !isLiveNow && legoSnapshot.phase === 'OVERTIME';
    const isLive = isLiveNow || legoSnapshot.phase === 'LIVE_LEGO';
    return (
      <div
        data-testid="lego-teaser-strip"
        className={`relative z-20 shrink-0 max-w-6xl w-full mx-auto rounded-xl overflow-hidden ${
          isLegoUi ? 'lego-brick-blue' : 'lego-brick-red'
        }`}
      >
        <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F]" />
        <div className="px-3 py-1.5 sm:px-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg lego-cta-brick flex items-center justify-center shrink-0">
              <Blocks className="w-4 h-4 text-slate-950" />
            </div>
            <div className="min-w-0">
              <div className="text-[9.5px] font-num font-black uppercase tracking-widest text-[#F5CD2F] truncate">
                {LEGO_EVENT_SEASON_LABEL} · {isLiveNow ? 'FULL LEGO UPDATE LIVE' : 'NEXT UPDATE TEASER'}
              </div>
              <div className="font-display font-black italic text-sm sm:text-base uppercase tracking-wide text-white leading-none truncate">
                {LEGO_EVENT_TITLE}
                <span className="ml-2 text-[11px] font-num not-italic font-bold text-amber-100">
                  {isLiveNow
                    ? 'LEGO MAN SPEED & LEGO MAN WORLD DEPLOYED!'
                    : isLive
                    ? 'FULL LEGO UI LIVE NOW!'
                    : isOvertime
                    ? 'OVERTIME: TIME CLIMBS & DROPS UNTIL UPDATE'
                    : `CHANGES EVERYTHING TO LEGO · ${legoSnapshot.targetTimeLabel}`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 ml-auto">
            <div className="px-2.5 py-1 rounded-lg bg-[#07142b]/90 border border-yellow-300/75 flex items-center gap-2 font-num tabular-nums">
              <Clock className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
              <div className="leading-none">
                <div className="text-[8px] font-black uppercase text-[#F5CD2F]">
                  {isLive ? 'LIVE EVENT' : isOvertime ? 'UP + / ROLL DOWN' : 'COUNTDOWN'}
                </div>
                <div data-testid="lego-strip-clock" className="text-xs sm:text-sm font-black text-yellow-300">
                  {isOvertime
                    ? `${legoSnapshot.formattedOvertimeClock} · ${legoSnapshot.formattedRollingClock}`
                    : legoSnapshot.formattedMainClock}
                </div>
              </div>
            </div>

            <button
              type="button"
              data-testid="btn-open-lego-teaser"
              onClick={(e) => {
                e.stopPropagation();
                soundFx.playBrickSnap();
                onOpenLegoTeaser?.();
              }}
              className="px-3 py-1.5 rounded-lg lego-cta-brick font-display font-black text-xs uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isLegoUi ? 'LEGO HUB' : legoEvent?.prelaunchClaimed ? 'OPEN TEASER' : 'TEASER + GIFT'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (!isSummerWindActive()) {
    return (
      <div
        data-lego-ui-active={isLegoUi ? 'true' : 'false'}
        className={`relative w-full h-full ${isLegoUi ? 'lego-baseplate' : 'bg-[#05060a]'} text-slate-100 flex flex-col justify-start gap-2 overflow-y-auto select-none p-2.5 sm:p-3.5 md:px-6 md:py-3.5 box-border`}
        style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
      >
      {/* Atmospheric Stage Spotlights & Arena Grid */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 75% 45% at 50% 0%, ${charTheme.glow}, rgba(5, 6, 10, 0) 70%), radial-gradient(circle at 88% 20%, rgba(251, 191, 36, 0.12), transparent 45%)`,
        }}
      />
      <div className="fixed inset-0 arena-scan-grid pointer-events-none opacity-80" />

      {/* Top Command Header */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 shrink-0 max-w-6xl w-full mx-auto flex flex-col ${
          isNarrowSafeArea ? '' : 'md:flex-row'
        } items-start ${isNarrowSafeArea ? '' : 'md:items-center'} justify-between gap-2.5 bg-[#0a0d16]/90 ${blurCls} border border-slate-800/90 border-t-amber-400/50 arcade-chamfer p-2.5 sm:px-5 sm:py-2.5 shadow-2xl`}
      >
        {/* Brand Emblem + Quick System Actions */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            {/* Custom SVG Combat Emblem */}
            <div className="w-11 h-11 arcade-chamfer-sm bg-gradient-to-br from-amber-300 via-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/25 shrink-0">
              <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
                <path d="M7 29L27 7M27 7H19M27 7V15" stroke="#09090b" strokeWidth="3.2" strokeLinecap="square" />
                <path d="M29 29L9 7M9 7H16M9 7V14" stroke="#09090b" strokeWidth="2.6" strokeLinecap="square" opacity="0.7" />
                <circle cx="18" cy="18" r="3" fill="#09090b" />
              </svg>
            </div>
            <div>
              <h1 className="font-display font-black italic text-xl sm:text-2xl md:text-[26px] tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-amber-200 to-amber-400 uppercase leading-none">
                STICKMAN PRO COMBAT
              </h1>
              <div className="text-[10px] font-num text-slate-400 tracking-widest uppercase mt-1 flex items-center gap-1.5">
                <span className="text-amber-400 font-bold">ARCADE PRO</span>
                <span className="text-slate-600">/</span>
                <span>{Object.keys(PLAYABLE_CHARACTERS).length} FIGHTERS</span>
                <span className="text-slate-600">/</span>
                <span>DUAL ULTS</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {onOpenArcade && (
              <button
                type="button"
                data-testid="btn-open-arcade"
                onClick={() => {
                  soundFx.playUiClick();
                  onOpenArcade();
                }}
                className={`px-2.5 h-9 arcade-chamfer-sm border flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  arcadeReadyCount > 0
                    ? 'bg-gradient-to-r from-amber-500/35 to-orange-500/30 border-amber-300 text-amber-100 shadow-md'
                    : 'bg-slate-900/90 border-amber-400/50 text-amber-200 hover:border-amber-300'
                }`}
                title="Scratch Cards, Smashable Piggy Vault, Hourly Drop & Bounties"
              >
                <Ticket className="w-3.5 h-3.5 text-amber-300" />
                <span>ARCADE</span>
                {arcadeReadyCount > 0 && (
                  <span className="px-1 py-0.5 bg-amber-300 text-slate-950 font-black text-[9px] leading-none tabular-nums">
                    {arcadeReadyCount}
                  </span>
                )}
              </button>
            )}
            {onOpenCharacterBuilder && (
              <button
                type="button"
                data-testid="btn-open-character-builder"
                onClick={() => {
                  soundFx.playUiClick();
                  onOpenCharacterBuilder();
                }}
                className={`px-2.5 h-9 arcade-chamfer-sm border flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                  builderReady
                    ? 'bg-gradient-to-r from-purple-500/40 to-amber-400/35 border-amber-300 text-white shadow-md'
                    : builderUnlocked
                    ? 'bg-purple-950/85 border-purple-400/75 text-purple-100 hover:border-amber-300'
                    : 'bg-slate-900/90 border-purple-400/50 text-purple-200 hover:border-purple-300'
                }`}
                title="Chapter 1 Exclusive: Build Flesh Fighters with Purple & Diamond Shards"
              >
                <Wand2 className="w-3.5 h-3.5 text-purple-300" />
                <span>BUILD</span>
                <span className="px-1 py-0.5 bg-amber-400/20 text-amber-200 font-black text-[8px] leading-none">
                  CH.1
                </span>
                <span className="px-1 py-0.5 bg-purple-400/25 text-purple-100 font-black text-[9px] leading-none tabular-nums">
                  {builderUnlocked ? 'OPEN' : builderReady ? 'READY!' : `${purpleShards}/${BUILDER_UNLOCK_PURPLE_SHARDS}`}
                </span>
              </button>
            )}
            {onOpenCrates && (
              <button
                type="button"
                data-testid="btn-open-crates"
                onClick={() => {
                  soundFx.playUiClick();
                  onOpenCrates();
                }}
                className={`px-2.5 h-9 arcade-chamfer-sm border flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                  pendingCratesCount > 0
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/35 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-amber-300 hover:border-amber-400/50'
                }`}
                title={pendingCratesCount > 0 ? 'Crack open Mystery Crates!' : `Mystery Crate Charge: ${crateCharge}%`}
              >
                <Box className={`w-3.5 h-3.5 ${pendingCratesCount > 0 ? 'text-amber-300' : 'text-sky-400'}`} />
                <span>CRATES</span>
                <span
                  className={`px-1 py-0.5 font-black text-[9px] leading-none tabular-nums ${
                    pendingCratesCount > 0
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-sky-300'
                  }`}
                >
                  {pendingCratesCount > 0 ? pendingCratesCount : `${crateCharge}%`}
                </span>
              </button>
            )}
            {onOpenMissions && (
              <button
                type="button"
                data-testid="btn-open-missions"
                onClick={() => {
                  soundFx.playUiClick();
                  onOpenMissions();
                }}
                className={`px-2.5 h-9 arcade-chamfer-sm border flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                  unclaimedRetentionCount > 0
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 hover:bg-emerald-500/30'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:text-amber-300 hover:border-amber-400/50'
                }`}
                title="Open Daily Missions & 7-Day Login Streak"
              >
                <Gift className="w-3.5 h-3.5 text-emerald-400" />
                <span>MISSIONS</span>
                {unclaimedRetentionCount > 0 && (
                  <span className="px-1 py-0.5 bg-emerald-400 text-slate-950 font-black text-[9px] leading-none tabular-nums">
                    {unclaimedRetentionCount}
                  </span>
                )}
              </button>
            )}
            {onOpenWheel && (
              <button
                type="button"
                data-testid="btn-open-wheel"
                onClick={() => {
                  soundFx.playUiClick();
                  onOpenWheel();
                }}
                className={`px-2.5 h-9 arcade-chamfer-sm border flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                  spinFever >= SPIN_FEVER_MAX && (retention?.spinTokens || 0) > 0
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/35'
                    : (retention?.spinTokens || 0) > 0
                    ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200 hover:bg-fuchsia-500/30'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-fuchsia-300 hover:border-fuchsia-400/50'
                }`}
                title="Open Arena Supply Wheel"
              >
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                <span>{spinFever >= SPIN_FEVER_MAX ? 'FEVER' : 'SPIN'}</span>
                <span className="px-1 py-0.5 bg-fuchsia-400/25 text-fuchsia-200 font-black text-[9px] leading-none tabular-nums">
                  {retention?.spinTokens ?? 0}
                </span>
              </button>
            )}
            {onOpenCareer && (
              <button
                type="button"
                data-testid="btn-open-career"
                onClick={() => {
                  soundFx.playUiClick();
                  onOpenCareer();
                }}
                className="px-2.5 h-9 arcade-chamfer-sm bg-slate-900/90 border border-slate-700/80 flex items-center justify-center gap-1.5 text-slate-200 hover:text-sky-300 hover:border-sky-400/60 transition-colors cursor-pointer text-[11px] font-num font-bold"
                title="View Career Records & Unlockable Titles"
              >
                <Crown className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden sm:inline">CAREER</span>
              </button>
            )}
            {onToggleSfx && (
              <button
                type="button"
                data-testid="btn-toggle-sfx-home"
                onClick={onToggleSfx}
                className={`px-2.5 h-9 arcade-chamfer-sm border flex items-center justify-center gap-1 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                  sfxMuted
                    ? 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:text-amber-300 hover:border-amber-400/50'
                }`}
                title={sfxMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
              >
                {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-amber-400" />}
                <span className="hidden sm:inline">{sfxMuted ? 'MUTED' : 'SFX'}</span>
              </button>
            )}
            {isInIframe && (
              <a
                href={typeof window !== 'undefined' ? window.location.href : '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 h-9 arcade-chamfer-sm border border-sky-500/40 bg-sky-950/60 hover:bg-sky-900/80 text-sky-300 font-num font-bold text-[11px] transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Open directly in a new tab for native Chrome fullscreen"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>TAB</span>
              </a>
            )}
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                className={`px-2.5 h-9 arcade-chamfer-sm border flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                  isFullscreen
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-amber-300 hover:border-amber-400/50'
                }`}
                title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{isFullscreen ? 'EXIT' : 'FULL'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSettings}
              className="px-2.5 h-9 arcade-chamfer-sm bg-slate-900/90 border border-slate-700/80 flex items-center justify-center gap-1.5 text-slate-200 hover:text-amber-300 hover:border-amber-400/60 transition-colors cursor-pointer text-[11px] font-num font-bold"
              title="Open Graphics, Anti-Lag & Display Settings"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>{rightSafePercent > 0 ? `SAFE ${rightSafePercent}%` : 'SETTINGS'}</span>
              <span className="text-slate-600">·</span>
              <span className="text-amber-300 uppercase">{gfxCfg.shortLabel}</span>
            </button>
          </div>
        </div>

        {/* Profile Telemetry & Rank Ladder Trigger */}
        <div className="flex items-center gap-2 flex-wrap">
          {coinFeverMatches > 0 && (
            <div
              data-testid="badge-coin-fever"
              className="flex items-center gap-1.5 bg-emerald-950/75 border border-emerald-400/60 arcade-chamfer-sm px-2.5 py-1.5"
              title={`Your next ${coinFeverMatches} Ranked match${coinFeverMatches > 1 ? 'es' : ''} award 2x Coins!`}
            >
              <Zap className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <div className="font-num leading-none">
                <div className="text-[8px] text-emerald-300 uppercase font-bold">2X COINS</div>
                <div className="text-xs font-black text-white tabular-nums">{coinFeverMatches} LEFT</div>
              </div>
            </div>
          )}

          {streakShields > 0 && (
            <div
              data-testid="badge-streak-shield"
              className="flex items-center gap-1.5 bg-sky-950/75 border border-sky-400/60 arcade-chamfer-sm px-2.5 py-1.5"
              title="Streak Shield protects your Ranked Win Streak if you lose!"
            >
              <Shield className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <div className="font-num leading-none">
                <div className="text-[8px] text-sky-300 uppercase font-bold">SHIELD</div>
                <div className="text-xs font-black text-white tabular-nums">x{streakShields}</div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5 bg-[#111623] border border-purple-400/40 arcade-chamfer-sm px-2.5 py-1.5 font-num" title="Purple & Diamond Shards for Fighter Builder">
            <Sparkles className="w-3.5 h-3.5 text-purple-300 shrink-0" />
            <span className="text-xs font-black text-purple-200 tabular-nums">{purpleShards}</span>
            <span className="text-slate-600">·</span>
            <Gem className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span className="text-xs font-black text-sky-200 tabular-nums">{diamondShards}</span>
          </div>

          <div className="relative flex items-center gap-2 bg-[#111623] border border-yellow-500/35 arcade-chamfer-sm px-3 py-1.5">
            <Coins className="w-4 h-4 text-yellow-400 shrink-0" />
            <div>
              <div className="text-[9px] font-num text-slate-400 uppercase leading-none flex items-center gap-1.5">
                <span>COINS</span>
                {coinDelta !== null && (
                  <span className="text-emerald-400 font-black tabular-nums">
                    +{coinDelta.toLocaleString()}
                  </span>
                )}
              </div>
              <div className="text-sm font-num font-extrabold text-yellow-300 leading-tight tabular-nums">
                {displayedCoins.toLocaleString()}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFx.playUiClick();
              setShowRankLadder(true);
            }}
            className="flex items-center gap-2.5 bg-[#111623] hover:bg-[#171e30] border border-amber-500/45 hover:border-amber-400 arcade-chamfer-sm px-3 py-1.5 transition-colors group cursor-pointer"
            title="View Rank Ladder"
          >
            <span className="text-xs font-num font-black px-1.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/35">
              {currentRank.icon}
            </span>
            <div className="text-left">
              <div className="text-[9px] font-num text-slate-400 uppercase tracking-wider leading-none group-hover:text-amber-300 transition-colors">
                RANK {currentRank.id}/{RANKS.length}
              </div>
              <div
                className="font-display font-black text-sm uppercase tracking-wide leading-tight"
                style={{ color: currentRank.color }}
              >
                {currentRank.name}
              </div>
            </div>
            <Trophy className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition-colors" />
          </button>
        </div>
      </motion.header>

      {/* Welcome Gift Banner */}
      <AnimatePresence>
        {showWelcomeBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.22 }}
            className={`relative z-10 shrink-0 max-w-6xl w-full mx-auto bg-gradient-to-r from-amber-950/75 via-yellow-950/55 to-[#0b0f1a]/95 border border-amber-400/50 arcade-chamfer-sm p-2.5 sm:px-4 shadow-lg flex items-center justify-between gap-3 ${blurCls}`}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 arcade-chamfer-sm bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center shrink-0 text-slate-950 shadow-md">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-display font-black text-sm sm:text-base text-amber-300 uppercase tracking-wide leading-none">
                    WELCOME BONUS: +4,000,000 COINS GRANTED
                  </span>
                  <span className="text-[10px] font-num font-bold text-amber-200/80 uppercase">
                    READY TO UNLOCK PRO FIGHTERS
                  </span>
                </div>
                <p className="text-[11px] font-body text-slate-300 mt-0.5 leading-snug">
                  Spend your welcoming treasury in Fighter Select to unlock champions and climb Ranked Combat.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowWelcomeBanner(false);
                try {
                  localStorage.setItem('stickman_welcome_banner_seen_v2', '1');
                } catch {}
              }}
              className="px-3 py-1 arcade-chamfer-sm bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border border-amber-400/45 text-[11px] font-num font-bold uppercase transition-colors shrink-0 cursor-pointer flex items-center gap-1"
            >
              <span>DISMISS</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Season 2 Chapter 1: LEGO Universe Teaser Strip */}
      {renderLegoTeaserStrip()}

      {/* Main Arena Lobby Grid */}
      <div
        className={`relative z-10 shrink-0 max-w-6xl w-full mx-auto grid grid-cols-1 ${
          isNarrowSafeArea ? '' : 'lg:grid-cols-12'
        } gap-2.5 sm:gap-3.5 items-start`}
      >
        {/* Left Column: Active Fighter Dossier Spotlight */}
        <motion.section
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className={`${
            isNarrowSafeArea ? '' : 'lg:col-span-5'
          } bg-[#0b0e18]/92 border border-slate-800/90 arcade-chamfer p-4 shadow-2xl relative overflow-hidden ${blurCls}`}
          style={{
            borderTopColor: `${charTheme.primary}88`,
          }}
        >
          {/* Ambient Character Corner Glow */}
          <div
            className="absolute -top-16 -left-16 w-48 h-48 rounded-full pointer-events-none opacity-25 blur-2xl"
            style={{ background: charTheme.primary }}
          />

          {/* Active Fighter Header */}
          <div className="relative flex items-center justify-between pb-3.5 border-b border-slate-800/90 gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 arcade-chamfer-sm flex items-center justify-center font-display font-black italic text-sm tracking-wider shadow-lg shrink-0 border border-white/25"
                style={{
                  background: `linear-gradient(135deg, ${charTheme.primary}, ${charTheme.secondary})`,
                  color: charTheme.textOnPrimary,
                  boxShadow: `0 6px 20px -4px ${charTheme.glow}`,
                }}
              >
                {charTheme.code}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-num uppercase tracking-widest text-slate-400 flex items-center gap-1.5 truncate">
                  <span>ACTIVE FIGHTER</span>
                  {equippedTitle && (
                    <>
                      <span className="text-slate-600">·</span>
                      <span className="font-bold truncate" style={{ color: equippedTitle.color }}>
                        {equippedTitle.name}
                      </span>
                    </>
                  )}
                </div>
                <h2 className="font-display font-black italic text-lg sm:text-2xl text-white uppercase tracking-wide leading-none truncate">
                  {char.name}
                </h2>
                <div className="text-[11px] font-num font-bold mt-1 flex items-center gap-1.5 truncate" style={{ color: charTheme.primary }}>
                  <span>{char.comboCount}-HIT</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-cyan-300">MASTERY LV.{masteryInfo.level}</span>
                  <span className="text-slate-600">·</span>
                  <span className="truncate text-slate-300">{charTheme.shortTrait}</span>
                </div>
              </div>
            </div>

            {onOpenCharacterSelect && (
              <button
                type="button"
                onClick={onOpenCharacterSelect}
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 arcade-skew-cta bg-slate-800 hover:bg-amber-400 border border-slate-600 hover:border-amber-300 text-amber-300 hover:text-slate-950 font-display font-black text-xs uppercase tracking-wider transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                title="Select fighter roster"
              >
                <span>CHANGE</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Season Stats Telemetry */}
          <div className="grid grid-cols-3 gap-2 my-3.5 text-center">
            <div className="bg-[#070910] p-2.5 arcade-chamfer-sm border border-slate-800/80">
              <div className="text-[9px] font-num text-slate-400 uppercase tracking-wider">RANK WINS</div>
              <div className="text-lg font-num font-extrabold text-emerald-400 leading-tight mt-0.5">{profile.wins}</div>
            </div>
            <div className="bg-[#070910] p-2.5 arcade-chamfer-sm border border-slate-800/80">
              <div className="text-[9px] font-num text-slate-400 uppercase tracking-wider">LOSSES</div>
              <div className="text-lg font-num font-extrabold text-rose-400 leading-tight mt-0.5">{profile.losses}</div>
            </div>
            <div className="bg-[#070910] p-2.5 arcade-chamfer-sm border border-slate-800/80">
              <div className="text-[9px] font-num text-slate-400 uppercase tracking-wider">WIN STREAK</div>
              <div className="text-lg font-num font-extrabold text-sky-400 leading-tight mt-0.5">
                {profile.winStreak}
                {heatInfo && (
                  <span className="ml-1 text-[10px]" style={{ color: heatInfo.accentColor }}>
                    +{heatInfo.bonusPercent}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Rank XP Progression Bar */}
          <div className="bg-[#070910] p-3.5 arcade-chamfer-sm border border-slate-800/90">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-display font-bold text-slate-200 uppercase tracking-wider text-sm flex items-center gap-1.5">
                <span className="text-[10px] font-num px-1.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/35">
                  {currentRank.icon}
                </span>
                <span style={{ color: currentRank.color }}>{currentRank.name}</span>
              </span>
              <span className="font-num text-amber-300 text-xs font-extrabold">{progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 overflow-hidden p-0.5 border border-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-200"
              />
            </div>
            <div className="flex justify-between items-center text-[10px] font-num text-slate-400 mt-1.5">
              <span>{profile.xp.toLocaleString()} XP</span>
              <span>{nextRank ? `${nextRank.requiredXp.toLocaleString()} XP (${nextRank.name})` : 'MAX RANK'}</span>
            </div>
          </div>

          {/* Next Fighter Unlock Goal */}
          {nextFighterGoal && (
            <div
              data-testid="next-fighter-goal"
              className={`mt-3 p-3 arcade-chamfer-sm border ${
                nextFighterGoal.canAfford
                  ? 'bg-emerald-950/35 border-emerald-400/70'
                  : 'bg-[#070910] border-slate-800/90'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-num">
                <span className="font-bold flex items-center gap-1.5 truncate" style={{ color: nextFighterGoal.color }}>
                  {nextFighterGoal.canAfford ? (
                    <Unlock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  )}
                  <span className="truncate">
                    {nextFighterGoal.canAfford
                      ? `UNLOCK READY: ${nextFighterGoal.name.toUpperCase()}`
                      : `NEXT FIGHTER: ${nextFighterGoal.name.toUpperCase()}`}
                  </span>
                </span>
                {onOpenCharacterSelect && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playUiClick();
                      onOpenCharacterSelect();
                    }}
                    className={`px-2 py-0.5 font-display font-black text-[10px] uppercase cursor-pointer shrink-0 transition-colors ${
                      nextFighterGoal.canAfford
                        ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                        : 'bg-slate-800 hover:bg-amber-400 text-amber-300 hover:text-slate-950'
                    }`}
                  >
                    {nextFighterGoal.canAfford ? 'UNLOCK NOW' : `${nextFighterGoal.progressPercent}%`}
                  </button>
                )}
              </div>
              <div className="w-full h-1.5 bg-slate-900 border border-slate-800 overflow-hidden mt-2">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${nextFighterGoal.progressPercent}%`,
                    backgroundColor: nextFighterGoal.canAfford ? '#34d399' : '#fbbf24',
                  }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-num text-slate-400 mt-1 tabular-nums">
                <span>
                  {nextFighterGoal.canAfford
                    ? 'Coins ready in wallet!'
                    : `${nextFighterGoal.coinsRemaining.toLocaleString()} Coins away`}
                </span>
                <span className="text-amber-300 font-bold">{nextFighterGoal.price.toLocaleString()} C</span>
              </div>
            </div>
          )}

          {/* Fighter Kit & Ultimates Readout */}
          <div className="mt-3.5 pt-3 border-t border-slate-800/80 text-[11px] space-y-1.5">
            <div className="flex items-center justify-between font-num">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-emerald-400" /> Base Health
              </span>
              <span className="text-emerald-300 font-bold">{charMaxHp} HP</span>
            </div>
            <div className="flex items-center justify-between font-num">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-400" /> Breakout Evades
              </span>
              <span className="text-cyan-300 font-bold">
                {char.id === 'crag' ? '2 Charges (Shift)' : '3 Charges (Shift)'}
              </span>
            </div>

            <div className="pt-1.5 space-y-1">
              {ultEntries.map((u) => (
                <div key={u.key} className="flex items-center justify-between gap-2 font-num text-[11px]">
                  <span className="text-slate-400 truncate">{u.label}</span>
                  <span className="font-bold truncate" style={{ color: u.color }}>
                    {u.name} <span className="text-slate-500">[{u.key}]</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Right Column: Combat Modes */}
        <motion.section
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className={`${isNarrowSafeArea ? '' : 'lg:col-span-7'} flex flex-col gap-1.5`}
        >
          {/* Near-Miss Action Hooks Strip */}
          {nearMissHooks.length > 0 && (
            <div
              data-testid="near-miss-strip"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              {nearMissHooks.map((hook) => {
                const handleHookClick = () => {
                  soundFx.playUiClick();
                  if (hook.id === 'crate_ready' && onOpenCrates) onOpenCrates();
                  else if (hook.id === 'spin_ready' && onOpenWheel) onOpenWheel();
                  else if ((hook.id === 'fighter_ready' || hook.id === 'fighter_close') && onOpenCharacterSelect) onOpenCharacterSelect();
                  else onStartRanked();
                };
                return (
                  <button
                    key={hook.id}
                    type="button"
                    onClick={handleHookClick}
                    className="px-2.5 py-1.5 arcade-chamfer-sm bg-[#0b101d] hover:bg-[#131a2e] border text-left transition-colors cursor-pointer flex items-center justify-between gap-1.5 min-w-0"
                    style={{ borderColor: `${hook.accentColor}66` }}
                  >
                    <span className="text-[10px] font-num font-black uppercase tracking-tight leading-tight truncate" style={{ color: hook.accentColor }}>
                      {hook.label}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" style={{ color: hook.accentColor }} />
                  </button>
                );
              })}
            </div>
          )}

          {/* Stackable Match Boosters Loadout */}
          {retention && onToggleBooster && onOpenBoosterShop && (
            <BoosterLoadoutBar
              inventory={retention.boosterInventory}
              equippedIds={retention.equippedBoosterIds}
              onToggleBooster={onToggleBooster}
              onOpenShop={onOpenBoosterShop}
            />
          )}

          {/* 1. RANKED MATCH HERO */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16 }}
            className={`relative overflow-hidden bg-gradient-to-br from-[#1f160a] via-[#111523] to-[#080b13] border-2 border-amber-400/80 arcade-chamfer p-2.5 sm:p-3 shadow-2xl ${blurCls}`}
          >
            {/* Kinetic Light Sheen */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-amber-300/10 to-transparent animate-kinetic-sweep" />
            </div>

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-num font-bold tracking-widest text-amber-300 uppercase mb-1">
                  <Swords className="w-3.5 h-3.5" />
                  <span>COMPETITIVE SEASON · LIVE MAP VOTE</span>
                </div>
                <h2 className="font-display font-black italic text-2xl sm:text-3xl tracking-wide text-white uppercase leading-none">
                  PLAY MATCH (RANKED)
                </h2>
                <p className="text-xs font-body text-slate-300 mt-1 leading-snug max-w-lg">
                  Battle randomized ranked rivals across Classic, Frozen Tundra, and Miyagi-Do&apos;s Dojo. Climb {RANKS.length} competitive tiers for XP, Coins, and Mystery Crates.
                </p>
              </div>
              <div className="hidden sm:flex flex-col items-end shrink-0 text-right font-num">
                <span className="text-[10px] text-slate-400 uppercase">REWARDS</span>
                <span className="text-sm font-black text-amber-300 tabular-nums">
                  {retention && retention.equippedBoosterIds.length > 0
                    ? `${estimateBoosterWinPayout(retention.equippedBoosterIds).totalMultiplier}X BOOST · `
                    : ''}
                  {coinFeverMatches > 0 ? '2X COINS + CRATE' : 'RANK XP + CRATES'}
                </span>
              </div>
            </div>

            <div className="relative mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-amber-500/25">
              <div className="text-[11px] font-num text-amber-200/85 truncate">
                {retention?.activeNemesis ? (
                  <>
                    <span className="text-rose-400 font-black">NEMESIS: {retention.activeNemesis.name}</span>
                    <span className="text-slate-500"> · </span>
                    <span>+1,500 C Revenge</span>
                    <span className="text-slate-500"> · </span>
                    <span>Tiebreak Vote</span>
                  </>
                ) : (
                  '3 Arena Maps · Tiebreak Vote · Bounty & Nemesis Rivals'
                )}
              </div>
              <button
                type="button"
                id="btn-play-ranked"
                onClick={() => {
                  soundFx.playUiClick();
                  onStartRanked();
                }}
                className="px-6 py-2 arcade-skew-cta bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-500 hover:brightness-110 text-slate-950 font-display font-black italic text-base tracking-wider uppercase transition-transform shadow-xl shadow-amber-500/25 hover:scale-[1.03] active:scale-[0.97] cursor-pointer flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4 fill-slate-950" />
                <span>Enter Arena</span>
              </button>
            </div>
          </motion.div>

          {/* 2. QUICK BATTLE / 11-STEP DIFFICULTY SLIDER */}
          <div className={`bg-[#0b0e18]/90 border border-slate-800/90 arcade-chamfer p-2.5 ${blurCls} shadow-xl`}>
            <div className="flex items-start justify-between gap-3 mb-1">
              <div>
                <div className="text-[10px] font-num font-bold tracking-widest text-sky-400 uppercase flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  <span>VERSUS AI · {Object.keys(DIFFICULTIES).length} DIFFICULTIES</span>
                </div>
                <h3 className="font-display font-black italic text-lg sm:text-xl text-white uppercase tracking-wide leading-tight mt-0.5">
                  QUICK BATTLE
                </h3>
                <p className="text-[11px] font-body text-slate-400 mt-0.5">
                  100% unbuffed HP & damage sparring from Novice to God.
                </p>
              </div>
            </div>

            <div className="my-1.5">
              <DifficultySlider
                selectedDifficulty={selectedDifficulty}
                onChange={setSelectedDifficulty}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-num text-slate-400">
                Practice Mode · <strong className="text-slate-200">0 Coins · 0 XP</strong>
              </span>
              <button
                type="button"
                id="btn-play-quick"
                onClick={() => onStartQuickMatch(selectedDifficulty)}
                className="px-5 py-1.5 arcade-skew-cta bg-slate-800 hover:bg-amber-400 hover:text-slate-950 border border-slate-600 hover:border-amber-300 text-slate-100 font-display font-black text-sm uppercase tracking-wider transition-colors cursor-pointer"
              >
                <span>Fight {DIFFICULTIES[selectedDifficulty].label} Bot</span>
              </button>
            </div>
          </div>

          {/* 3. TRAINING DOJO */}
          <div className={`bg-[#0b0e18]/90 border border-slate-800/90 arcade-chamfer p-2.5 ${blurCls} shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2`}>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400 shrink-0" />
                <h3 className="font-display font-black italic text-lg text-white uppercase tracking-wide leading-none">
                  TRAINING DOJO
                </h3>
                <span className="text-[10px] font-num font-bold text-emerald-300 uppercase">FREE LAB</span>
              </div>
              <p className="text-[11px] font-body text-slate-400 mt-0.5">
                Test combos, dual ultimates, and breakout evades on any arena stage.
              </p>

              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <button
                  type="button"
                  onClick={() => setTrainingType('dummy')}
                  className={`text-xs px-3 py-0.5 arcade-chamfer-sm font-num font-bold transition-colors cursor-pointer border ${
                    trainingType === 'dummy'
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/70'
                      : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-800'
                  }`}
                >
                  Passive Dummy
                </button>
                <button
                  type="button"
                  onClick={() => setTrainingType('bot')}
                  className={`text-xs px-3 py-0.5 arcade-chamfer-sm font-num font-bold transition-colors cursor-pointer border ${
                    trainingType === 'bot'
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/70'
                      : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-800'
                  }`}
                >
                  Sparring Bot
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="text-[10px] font-num text-slate-400 uppercase mr-1">Stage:</span>
                {ARENA_MAP_LIST.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`training-map-${m.id}`}
                    onClick={() => setTrainingMap(m.id)}
                    className={`text-[11px] px-2.5 py-1 arcade-chamfer-sm font-num font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                      trainingMap === m.id
                        ? m.id === 'miyagi_dojo'
                          ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/80'
                          : m.id === 'frozen_tundra'
                          ? 'bg-sky-500/25 text-sky-200 border-sky-400/80'
                          : 'bg-amber-500/20 text-amber-200 border-amber-400/70'
                        : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-800'
                    }`}
                  >
                    {m.name}{m.isNew ? ' (New)' : ''}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              id="btn-enter-training"
              onClick={() => onStartTraining(trainingType, selectedDifficulty, trainingMap)}
              className="px-5 py-2.5 arcade-skew-cta bg-emerald-500/15 hover:bg-emerald-400 border border-emerald-400/70 text-emerald-200 hover:text-slate-950 font-display font-black text-sm uppercase tracking-wider transition-colors shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span>Enter Dojo</span>
            </button>
          </div>
        </motion.section>
      </div>

      {/* Footer Metadata */}
      <footer className="relative z-10 shrink-0 mt-auto max-w-6xl w-full mx-auto text-center text-[10px] font-num text-slate-500 py-1.5 border-t border-slate-900/90">
        STICKMAN PRO COMBAT · {RANKS.length} RANK TIERS · {Object.keys(DIFFICULTIES).length} AI LEVELS · DUAL ULTIMATES
      </footer>

      {/* Rank Ladder Modal */}
      <AnimatePresence>
        {showRankLadder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/88 box-border"
            style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="relative w-full max-w-2xl bg-[#0a0d16] border-2 border-amber-400/60 arcade-chamfer p-4 sm:p-6 shadow-2xl text-white max-h-[85dvh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => {
                  setShowRankLadder(false);
                  setShowResetConfirm(false);
                }}
                aria-label="Close Rank Ladder"
                className="absolute top-4 right-4 w-8 h-8 arcade-chamfer-sm bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-slate-300 font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-5 border-b border-amber-500/25 pb-3.5">
                <div className="w-10 h-10 arcade-chamfer-sm bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-black italic text-2xl tracking-wide text-white uppercase leading-none">
                    COMPETITIVE RANK LADDER ({RANKS.length})
                  </h3>
                  <p className="text-xs text-slate-400 font-num mt-1">
                    Earn Rank XP in Ranked Combat to climb from {RANKS[0].name} to {RANKS[RANKS.length - 1].name}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {RANKS.map((r) => {
                  const isCurrent = r.id === currentRank.id;
                  const isPassed = profile.xp >= r.requiredXp;
                  return (
                    <div
                      key={r.id}
                      className={`flex items-center justify-between p-3 arcade-chamfer-sm border ${
                        isCurrent
                          ? 'bg-amber-500/18 border-amber-400 shadow-md shadow-amber-500/15'
                          : isPassed
                          ? 'bg-slate-900/75 border-slate-700/80'
                          : 'bg-slate-950/60 border-slate-900 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-num font-black px-2 py-0.5 bg-slate-800 text-slate-200 border border-slate-700">
                          {r.icon}
                        </span>
                        <div>
                          <div className="font-display font-black text-sm uppercase tracking-wide" style={{ color: r.color }}>
                            {r.name}
                          </div>
                          <div className="text-[10px] font-num text-slate-400">
                            {r.tier} Tier
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-num text-xs">
                        <div className="text-amber-300 font-bold">{r.requiredXp.toLocaleString()} XP</div>
                        {isCurrent && (
                          <span className="text-[9px] text-amber-400 font-black uppercase tracking-wider">
                            CURRENT
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between flex-wrap gap-2">
                {onResetProfile && (
                  <div className="flex items-center gap-2">
                    {!showResetConfirm ? (
                      <button
                        type="button"
                        onClick={() => setShowResetConfirm(true)}
                        className="px-4 py-2 arcade-chamfer-sm bg-rose-950/80 hover:bg-rose-900 border border-rose-600/50 text-rose-300 hover:text-white font-num font-bold text-xs uppercase cursor-pointer flex items-center gap-1.5"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Reset All Ranks</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetProfile();
                            setShowRankLadder(false);
                            setShowResetConfirm(false);
                          }}
                          className="px-4 py-2 arcade-chamfer-sm bg-rose-600 hover:bg-rose-500 border border-rose-400 text-white font-display font-black text-xs uppercase cursor-pointer shadow-lg shadow-rose-500/30 flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>CONFIRM RESET</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowResetConfirm(false)}
                          className="px-3 py-2 arcade-chamfer-sm bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                        >
                          CANCEL
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowRankLadder(false);
                    setShowResetConfirm(false);
                  }}
                  className="px-5 py-2 arcade-skew-cta bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-black text-sm uppercase cursor-pointer ml-auto"
                >
                  <span>Close Ladder</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    );
  }

  const beachDudeUnlocked = unlockedIds.includes('beachdude');
  const legoSpeedUnlocked = unlockedIds.includes('legomanspeed');

  return (
    <div
      data-lego-ui-active={isLegoUi ? 'true' : 'false'}
      className={`relative w-full h-full ${
        isLegoUi ? 'lego-baseplate' : 'bg-[#041c2e]'
      } text-slate-50 flex flex-col justify-start gap-2 overflow-y-auto overflow-x-hidden select-none p-2.5 sm:p-3 md:px-5 md:py-2.5 box-border`}
      style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
    >
      <SummerWindBackdrop variant="lobby" />

      {/* Top Command Header */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-20 shrink-0 max-w-6xl w-full mx-auto flex flex-col ${
          isNarrowSafeArea ? '' : 'xl:flex-row'
        } items-start ${isNarrowSafeArea ? '' : 'xl:items-center'} justify-between gap-2 ${
          isLegoUi
            ? 'lego-brick-card rounded-xl overflow-hidden'
            : 'sw-ocean-glass rounded-2xl border-cyan-300/35 p-2 sm:px-4 sm:py-2'
        }`}
      >
        {isLegoUi && <div className="lego-stud-bar w-full bg-[#D01012] border-b-2 border-[#09111F] xl:hidden" />}
        <div className={`w-full flex flex-col ${isNarrowSafeArea ? '' : 'xl:flex-row'} items-start ${isNarrowSafeArea ? '' : 'xl:items-center'} justify-between gap-2 ${isLegoUi ? 'p-2 sm:px-4 sm:py-2' : ''}`}>
          <div className="flex items-center justify-between w-full xl:w-auto gap-2.5 flex-wrap">
            <BrandEmblemSvg compact={isNarrowSafeArea} />

            <div className="flex items-center gap-1 flex-wrap">
              {onOpenArcade && (
                <motion.button
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  data-testid="btn-open-arcade"
                  onClick={() => {
                    soundFx.playUiClick();
                    onOpenArcade();
                  }}
                  className={`px-2.5 h-9 flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isLegoUi
                      ? 'rounded-md lego-cta-brick text-slate-950'
                      : arcadeReadyCount > 0
                      ? 'rounded-xl border bg-gradient-to-r from-amber-500/40 to-orange-500/35 border-amber-300 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.35)]'
                      : 'rounded-xl border bg-[#05263d]/85 border-amber-300/45 text-amber-100 hover:border-amber-200'
                  }`}
                  title="Scratch Cards, Smashable Piggy Vault, Hourly Drop & Bounties"
                >
                  <Ticket className={`w-3.5 h-3.5 ${isLegoUi ? 'text-slate-950' : 'text-amber-300'}`} />
                  <span>ARCADE</span>
                  {arcadeReadyCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded font-black text-[9px] leading-none tabular-nums bg-slate-950 text-[#F5CD2F]">
                      {arcadeReadyCount}
                    </span>
                  )}
                </motion.button>
              )}
              {onOpenCharacterBuilder && (
                <motion.button
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  data-testid="btn-open-character-builder"
                  onClick={() => {
                    soundFx.playUiClick();
                    onOpenCharacterBuilder();
                  }}
                  className={`px-2.5 h-9 flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isLegoUi
                      ? 'rounded-md border-2 border-[#09111F] bg-[#6d28d9] hover:bg-[#7c3aed] text-white shadow-[0_3px_0_#3b0764]'
                      : builderReady
                      ? 'rounded-xl border bg-gradient-to-r from-purple-500/45 to-amber-400/40 border-amber-300 text-white shadow-[0_0_16px_rgba(168,85,247,0.45)]'
                      : builderUnlocked
                      ? 'rounded-xl border bg-purple-950/85 border-purple-300/70 text-purple-100 hover:border-amber-300'
                      : 'rounded-xl border bg-[#05263d]/85 border-purple-300/45 text-purple-100 hover:border-purple-200'
                  }`}
                  title="Chapter 1 Exclusive: Build Flesh Fighters with Purple & Diamond Shards"
                >
                  <Wand2 className="w-3.5 h-3.5 text-[#F5CD2F]" />
                  <span>BUILD</span>
                  <span className="px-1 py-0.5 rounded bg-[#09111F]/50 text-[#F5CD2F] font-black text-[8px] leading-none">
                    CH.1
                  </span>
                  <span className="px-1.5 py-0.5 rounded font-black text-[9px] leading-none tabular-nums bg-white/15 text-white">
                    {builderUnlocked ? 'OPEN' : builderReady ? 'READY!' : `${purpleShards}/${BUILDER_UNLOCK_PURPLE_SHARDS}`}
                  </span>
                </motion.button>
              )}
              {onOpenCrates && (
                <motion.button
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  data-testid="btn-open-crates"
                  onClick={() => {
                    soundFx.playUiClick();
                    onOpenCrates();
                  }}
                  className={`px-2.5 h-9 flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                    isLegoUi
                      ? pendingCratesCount > 0
                        ? 'rounded-md border-2 border-[#09111F] bg-[#D01012] text-white shadow-[0_3px_0_#66070a]'
                        : 'rounded-md border-2 border-[#09111F] bg-[#0B1628] hover:bg-[#132544] text-white shadow-[0_3px_0_#050a14]'
                      : pendingCratesCount > 0
                      ? 'rounded-xl border bg-gradient-to-r from-amber-400/30 to-orange-500/25 border-amber-300 text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                      : 'rounded-xl border bg-[#05263d]/85 border-cyan-300/25 text-cyan-100 hover:border-cyan-200/70'
                  }`}
                  title={pendingCratesCount > 0 ? 'Crack open Mystery Crates!' : `Mystery Crate Charge: ${crateCharge}%`}
                >
                  <Box className={`w-3.5 h-3.5 ${pendingCratesCount > 0 ? 'text-[#F5CD2F]' : isLegoUi ? 'text-[#F5CD2F]' : 'text-cyan-300'}`} />
                  <span>CRATES</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-black text-[9px] leading-none tabular-nums ${
                      pendingCratesCount > 0
                        ? 'bg-[#F5CD2F] text-slate-950'
                        : isLegoUi
                        ? 'bg-[#0055BF] text-white'
                        : 'bg-cyan-950 text-cyan-200 border border-cyan-400/30'
                    }`}
                  >
                    {pendingCratesCount > 0 ? pendingCratesCount : `${crateCharge}%`}
                  </span>
                </motion.button>
              )}
              {onOpenMissions && (
                <motion.button
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  data-testid="btn-open-missions"
                  onClick={() => {
                    soundFx.playUiClick();
                    onOpenMissions();
                  }}
                  className={`px-2.5 h-9 flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                    isLegoUi
                      ? unclaimedRetentionCount > 0
                        ? 'rounded-md border-2 border-[#09111F] bg-[#16A34A] text-white shadow-[0_3px_0_#0a421f]'
                        : 'rounded-md border-2 border-[#09111F] bg-[#0B1628] hover:bg-[#132544] text-white shadow-[0_3px_0_#050a14]'
                      : unclaimedRetentionCount > 0
                      ? 'rounded-xl border bg-emerald-500/25 border-emerald-300 text-emerald-100 shadow-[0_0_16px_rgba(52,211,153,0.32)]'
                      : 'rounded-xl border bg-[#05263d]/85 border-cyan-300/25 text-cyan-100 hover:border-cyan-200/70'
                  }`}
                  title="Open Daily Missions & 7-Day Login Streak"
                >
                  <Gift className="w-3.5 h-3.5 text-emerald-300" />
                  <span>MISSIONS</span>
                  {unclaimedRetentionCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-[#F5CD2F] text-slate-950 font-black text-[9px] leading-none tabular-nums">
                      {unclaimedRetentionCount}
                    </span>
                  )}
                </motion.button>
              )}
              {onOpenWheel && (
                <motion.button
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  data-testid="btn-open-wheel"
                  onClick={() => {
                    soundFx.playUiClick();
                    onOpenWheel();
                  }}
                  className={`px-2.5 h-9 flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                    isLegoUi
                      ? (retention?.spinTokens || 0) > 0
                        ? 'rounded-md border-2 border-[#09111F] bg-[#D01012] text-white shadow-[0_3px_0_#66070a]'
                        : 'rounded-md border-2 border-[#09111F] bg-[#0B1628] hover:bg-[#132544] text-white shadow-[0_3px_0_#050a14]'
                      : spinFever >= SPIN_FEVER_MAX && (retention?.spinTokens || 0) > 0
                      ? 'rounded-xl border bg-amber-400/25 border-amber-300 text-amber-100'
                      : (retention?.spinTokens || 0) > 0
                      ? 'rounded-xl border bg-rose-500/25 border-rose-300 text-rose-100 shadow-[0_0_14px_rgba(255,94,91,0.35)]'
                      : 'rounded-xl border bg-[#05263d]/85 border-cyan-300/25 text-cyan-100 hover:border-rose-300/60'
                  }`}
                  title="Open Arena Supply Wheel"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F5CD2F]" />
                  <span>{spinFever >= SPIN_FEVER_MAX ? 'FEVER' : 'SPIN'}</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#F5CD2F] text-slate-950 font-black text-[9px] leading-none tabular-nums">
                    {retention?.spinTokens ?? 0}
                  </span>
                </motion.button>
              )}
              {onOpenCareer && (
                <motion.button
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  data-testid="btn-open-career"
                  onClick={() => {
                    soundFx.playUiClick();
                    onOpenCareer();
                  }}
                  className={`px-2.5 h-9 flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-[11px] font-num font-bold ${
                    isLegoUi
                      ? 'rounded-md border-2 border-[#09111F] bg-[#0B1628] hover:bg-[#132544] text-white shadow-[0_3px_0_#050a14]'
                      : 'rounded-xl bg-[#05263d]/85 border border-cyan-300/25 text-cyan-100 hover:text-white hover:border-cyan-200/70'
                  }`}
                  title="View Career Records & Unlockable Titles"
                >
                  <Crown className="w-3.5 h-3.5 text-[#F5CD2F]" />
                  <span className="hidden sm:inline">CAREER</span>
                </motion.button>
              )}
              {onToggleSfx && (
                <button
                  type="button"
                  data-testid="btn-toggle-sfx-home"
                  onClick={onToggleSfx}
                  className={`px-2.5 h-9 flex items-center justify-center gap-1 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                    isLegoUi
                      ? sfxMuted
                        ? 'rounded-md border-2 border-[#09111F] bg-[#D01012] text-white shadow-[0_3px_0_#66070a]'
                        : 'rounded-md border-2 border-[#09111F] bg-[#0B1628] hover:bg-[#132544] text-white shadow-[0_3px_0_#050a14]'
                      : sfxMuted
                      ? 'rounded-xl border bg-rose-950/75 border-rose-400/60 text-rose-200'
                      : 'rounded-xl border bg-[#05263d]/85 border-cyan-300/25 text-cyan-100 hover:border-amber-300/60'
                  }`}
                  title={sfxMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
                >
                  {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#F5CD2F]" />}
                  <span className="hidden sm:inline">{sfxMuted ? 'MUTED' : 'SFX'}</span>
                </button>
              )}
              {isInIframe && (
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-2.5 h-9 font-num font-bold text-[11px] transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isLegoUi
                      ? 'rounded-md border-2 border-[#09111F] bg-[#0055BF] text-white shadow-[0_3px_0_#002352]'
                      : 'rounded-xl border border-cyan-400/40 bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-200'
                  }`}
                  title="Open directly in a new tab for native Chrome fullscreen"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>TAB</span>
                </a>
              )}
              {onToggleFullscreen && (
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className={`px-2.5 h-9 flex items-center justify-center gap-1.5 font-num font-bold text-[11px] transition-colors cursor-pointer ${
                    isLegoUi
                      ? isFullscreen
                        ? 'rounded-md border-2 border-[#09111F] bg-[#0055BF] text-white shadow-[0_3px_0_#002352]'
                        : 'rounded-md border-2 border-[#09111F] bg-[#0B1628] hover:bg-[#132544] text-white shadow-[0_3px_0_#050a14]'
                      : isFullscreen
                      ? 'rounded-xl border bg-cyan-500/25 border-cyan-300 text-cyan-100'
                      : 'rounded-xl border bg-[#05263d]/85 border-cyan-300/25 text-cyan-100 hover:border-amber-300/60'
                  }`}
                  title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  <span>{isFullscreen ? 'EXIT' : 'FULL'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenSettings}
                className={`px-2 h-8 flex items-center justify-center gap-1 transition-colors cursor-pointer text-[10.5px] font-num font-bold ${
                  isLegoUi
                    ? 'rounded-md border-2 border-[#09111F] bg-[#0B1628] hover:bg-[#132544] text-white shadow-[0_3px_0_#050a14]'
                    : 'rounded-xl bg-[#05263d]/85 border border-cyan-300/25 text-cyan-100 hover:border-amber-300/60'
                }`}
                title="Open Graphics, Anti-Lag & Display Settings"
              >
                <Settings className="w-3.5 h-3.5 text-[#F5CD2F]" />
                <span>{rightSafePercent > 0 ? `SAFE ${rightSafePercent}%` : 'SETTINGS'}</span>
                <span className="text-slate-400">·</span>
                <span className="text-[#F5CD2F] uppercase">{gfxCfg.shortLabel}</span>
              </button>
            </div>
          </div>

          {/* Profile Telemetry & Rank Trigger */}
          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            {coinFeverMatches > 0 && (
              <div
                data-testid="badge-coin-fever"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 ${
                  isLegoUi
                    ? 'rounded-md bg-[#16A34A] border-2 border-[#09111F] shadow-[0_3px_0_#0a421f]'
                    : 'bg-emerald-950/75 border border-emerald-300/60 rounded-xl'
                }`}
                title={`Your next ${coinFeverMatches} Ranked match${coinFeverMatches > 1 ? 'es' : ''} award 2x Coins!`}
              >
                <Zap className="w-3.5 h-3.5 text-[#F5CD2F] shrink-0" />
                <div className="font-num leading-none">
                  <div className="text-[8px] text-amber-100 uppercase font-bold">2X COINS</div>
                  <div className="text-xs font-black text-white tabular-nums">{coinFeverMatches} LEFT</div>
                </div>
              </div>
            )}

            {streakShields > 0 && (
              <div
                data-testid="badge-streak-shield"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 ${
                  isLegoUi
                    ? 'rounded-md bg-[#0055BF] border-2 border-[#09111F] shadow-[0_3px_0_#002352]'
                    : 'bg-cyan-950/75 border border-cyan-300/60 rounded-xl'
                }`}
                title="Streak Shield protects your Ranked Win Streak if you lose!"
              >
                <Shield className="w-3.5 h-3.5 text-[#F5CD2F] shrink-0" />
                <div className="font-num leading-none">
                  <div className="text-[8px] text-amber-100 uppercase font-bold">SHIELD</div>
                  <div className="text-xs font-black text-white tabular-nums">x{streakShields}</div>
                </div>
              </div>
            )}

            <div
              className={`flex items-center gap-1.5 px-2.5 py-1.5 font-num ${
                isLegoUi
                  ? 'rounded-md bg-[#0B1628] border-2 border-[#09111F] shadow-[0_3px_0_#050a14]'
                  : 'bg-[#042136]/95 border border-purple-300/45 rounded-xl'
              }`}
              title="Purple & Diamond Shards"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-300 shrink-0" />
              <span className="text-xs font-black text-purple-100 tabular-nums">{purpleShards}</span>
              <span className="text-slate-500">·</span>
              <Gem className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span className="text-xs font-black text-sky-100 tabular-nums">{diamondShards}</span>
            </div>

            <div
              className={`relative flex items-center gap-2 px-3 py-1.5 ${
                isLegoUi
                  ? 'rounded-md bg-[#0B1628] border-2 border-[#F5CD2F] shadow-[0_3px_0_#050a14]'
                  : 'bg-[#042136]/95 border border-amber-300/50 rounded-xl shadow-[0_0_18px_rgba(251,191,36,0.2)]'
              }`}
            >
              <DopamineBurst triggerKey={coinBurstKey} particleCount={16} radius={64} accent="gold" />
              <Coins className="w-4 h-4 text-[#F5CD2F] shrink-0" />
              <div>
                <div className="text-[9px] font-num text-amber-200 uppercase leading-none flex items-center gap-1.5">
                  <span>COINS</span>
                  {coinDelta !== null && (
                    <span className="text-emerald-300 font-black tabular-nums">
                      +{coinDelta.toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="text-sm font-num font-extrabold text-[#F5CD2F] leading-tight tabular-nums">
                  {displayedCoins.toLocaleString()}
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => {
                soundFx.playUiClick();
                setShowRankLadder(true);
              }}
              className={`flex items-center gap-2.5 px-3 py-1.5 transition-colors group cursor-pointer ${
                isLegoUi
                  ? 'rounded-md bg-[#0B1628] hover:bg-[#132544] border-2 border-[#09111F] shadow-[0_3px_0_#050a14]'
                  : 'bg-[#042136]/95 hover:bg-[#07304d] border border-cyan-300/45 hover:border-amber-300 rounded-xl'
              }`}
              title="View Rank Ladder"
            >
              <span className="text-xs font-num font-black px-1.5 py-0.5 rounded bg-[#F5CD2F] text-slate-950 border border-[#09111F]">
                {currentRank.icon}
              </span>
              <div className="text-left">
                <div className="text-[9px] font-num text-amber-200 uppercase tracking-wider leading-none group-hover:text-[#F5CD2F] transition-colors">
                  RANK {currentRank.id}/{RANKS.length}
                </div>
                <div
                  className="font-display font-black text-sm uppercase tracking-wide leading-tight"
                  style={{ color: currentRank.color }}
                >
                  {currentRank.name}
                </div>
              </div>
              <Trophy className="w-3.5 h-3.5 text-[#F5CD2F]" />
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Welcome Treasury Banner */}
      <AnimatePresence>
        {showWelcomeBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.24 }}
            className={`relative z-10 shrink-0 max-w-6xl w-full mx-auto ${
              isLegoUi
                ? 'lego-brick-red rounded-xl py-1.5 px-3 sm:px-4'
                : 'bg-gradient-to-r from-amber-500/25 via-cyan-600/25 to-[#06263d]/95 border border-amber-300/60 rounded-xl py-1.5 px-2.5 sm:px-3.5 shadow-lg'
            } flex items-center justify-between gap-3`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md lego-brick-yellow flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4 text-slate-950" />
              </div>
              <div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-display font-black text-xs sm:text-sm text-[#F5CD2F] uppercase tracking-wide leading-none">
                    WELCOME BONUS: +4,000,000 COINS GRANTED
                  </span>
                  <span className="text-[10px] font-num font-bold text-white uppercase">
                    {isLegoUi
                      ? 'LEGO UNIVERSE S2 · READY FOR LEGO MAN SPEED'
                      : 'SUMMER WIND · READY FOR BEACH DUDE'}
                  </span>
                </div>
                <p className="text-[10.5px] font-body text-amber-50 mt-0.5 leading-tight">
                  {isLegoUi
                    ? 'Unlock Lego Man Speed and battle inside Lego Man World across Ranked & Training.'
                    : 'Unlock Beach Dude and tournament champions in Fighter Select and ride the Summer Wind ranks.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowWelcomeBanner(false);
                try {
                  localStorage.setItem('stickman_welcome_banner_seen_v2', '1');
                } catch {}
              }}
              className="px-2.5 py-1 rounded-md bg-[#0B1628] hover:bg-[#132544] text-white border-2 border-[#09111F] text-[10.5px] font-num font-bold uppercase transition-colors shrink-0 cursor-pointer flex items-center gap-1"
            >
              <span>DISMISS</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Season 2 Chapter 1: LEGO Universe Strip */}
      {renderLegoTeaserStrip()}

      {/* Main Lobby Grid */}
      <div
        className={`relative z-10 shrink-0 max-w-6xl w-full mx-auto grid grid-cols-1 ${
          isNarrowSafeArea ? '' : 'lg:grid-cols-12'
        } gap-2.5 items-start`}
      >
        {/* Left Column: New S2 Drop + Active Fighter Dossier */}
        <motion.section
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.34, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className={`${isNarrowSafeArea ? '' : 'lg:col-span-5'} flex flex-col gap-2.5`}
        >
          {/* Featured Season 2 Drop Card */}
          {isLegoUi ? (
            <div className="lego-brick-card rounded-xl overflow-hidden">
              <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F]" />
              <div className="p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-11 h-11 rounded-md lego-brick-red flex items-center justify-center shrink-0">
                      <Zap className="w-6 h-6 text-[#F5CD2F] fill-[#F5CD2F]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-[#F5CD2F]">
                        <Blocks className="w-3.5 h-3.5" />
                        <span>{LEGO_EVENT_SEASON_LABEL} DROP</span>
                      </div>
                      <div className="font-display font-black italic text-lg text-white uppercase leading-tight truncate">
                        NEW FIGHTER: LEGO MAN SPEED
                      </div>
                      <div className="text-[10.5px] font-num text-amber-100 truncate">
                        {legoSpeedUnlocked
                          ? 'Unlocked · LEGO + Flash Speedforce (1,320 HP)'
                          : `LEGO + Flash Hybrid · ${PLAYABLE_CHARACTERS.legomanspeed.price.toLocaleString()} C`}
                      </div>
                    </div>
                  </div>
                  {onOpenCharacterSelect && (
                    <button
                      type="button"
                      data-testid="btn-spotlight-lego-speed"
                      onClick={() => {
                        soundFx.playBrickSnap();
                        onOpenCharacterSelect();
                      }}
                      className="px-3 py-1.5 rounded-md lego-cta-brick font-display font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer"
                    >
                      {char.id === 'legomanspeed' ? 'EQUIPPED' : legoSpeedUnlocked ? 'SELECT' : 'UNLOCK'}
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-[#1e3a6d]">
                  <div className="min-w-0">
                    <div className="text-[10px] font-num font-black uppercase text-emerald-300">
                      NEW STAGE: LEGO MAN WORLD
                    </div>
                    <div className="text-[10.5px] font-body text-slate-200 truncate">
                      Studded brick towers, smashable crates &amp; speed pads
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="btn-quick-train-lego-world"
                    onClick={() => {
                      soundFx.playBrickSnap();
                      onStartTraining(trainingType, selectedDifficulty, 'lego_world');
                    }}
                    className="px-2.5 py-1 rounded-md bg-[#16A34A] hover:brightness-110 border-2 border-[#09111F] shadow-[0_3px_0_#0a421f] text-white font-display font-black text-[11px] uppercase tracking-wider shrink-0 cursor-pointer"
                  >
                    TRAIN MAP
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="sw-sun-card border-cyan-300/45 relative rounded-2xl p-3 overflow-hidden border">
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="sw-gleam w-28 h-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              </div>
              <div className="relative flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={beachDudeCrestArt}
                    alt="Beach Dude Event Fighter"
                    className="w-11 h-11 rounded-xl object-cover border border-amber-300/70 shadow-lg shrink-0 sw-float-bob"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-amber-300">
                      <Sun className="w-3.5 h-3.5" />
                      <span>{SUMMER_WIND_EVENT.seasonLabel}</span>
                    </div>
                    <div className="font-display font-black italic text-lg text-white uppercase leading-tight truncate">
                      NEW FIGHTER: BEACH DUDE
                    </div>
                    <div className="text-[10.5px] font-num text-cyan-100/90 truncate">
                      {beachDudeUnlocked
                        ? 'Unlocked · 4 Wave Ultimates'
                        : 'Tidal Surfer · 150,000 C'}
                    </div>
                  </div>
                </div>
                {onOpenCharacterSelect && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playUiClick();
                      onOpenCharacterSelect();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-300 to-amber-300 hover:brightness-110 text-slate-950 font-display font-black text-xs uppercase tracking-wider shadow-md shrink-0 cursor-pointer transition-transform hover:scale-105 active:scale-95"
                  >
                    {char.id === 'beachdude' ? 'EQUIPPED' : beachDudeUnlocked ? 'SELECT' : 'UNLOCK'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Fighter Dossier */}
          <div
            className={`${isLegoUi ? 'lego-brick-card rounded-xl' : 'sw-sun-card rounded-2xl'} p-3.5 relative overflow-hidden`}
            style={{
              borderTopColor: isLegoUi ? '#F5CD2F' : `${charTheme.primary}aa`,
            }}
          >
            <div
              className="absolute -top-16 -left-16 w-56 h-56 rounded-full pointer-events-none opacity-35"
              style={{ background: `radial-gradient(circle, ${charTheme.primary} 0%, transparent 70%)` }}
            />

            {/* Active Fighter Header */}
            <div className={`relative flex items-center justify-between pb-3.5 border-b gap-2 ${isLegoUi ? 'border-[#1e3a6d]' : 'border-cyan-300/20'}`}>
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-12 h-12 ${isLegoUi ? 'rounded-md border-2 border-[#09111F]' : 'rounded-xl border border-white/30'} flex items-center justify-center font-display font-black italic text-sm tracking-wider shadow-lg shrink-0`}
                  style={{
                    background: `linear-gradient(135deg, ${charTheme.primary}, ${charTheme.secondary})`,
                    color: charTheme.textOnPrimary,
                    boxShadow: isLegoUi ? '0 3px 0 #09111F' : `0 6px 20px -4px ${charTheme.glow}`,
                  }}
                >
                  {charTheme.code}
                </div>
                <div className="min-w-0">
                  <div className={`text-[10px] font-num uppercase tracking-widest flex items-center gap-1.5 truncate ${isLegoUi ? 'text-[#F5CD2F]' : 'text-cyan-200/80'}`}>
                    <span>ACTIVE FIGHTER</span>
                    {equippedTitle && (
                      <>
                        <span className="opacity-50">·</span>
                        <span className="font-bold truncate" style={{ color: equippedTitle.color }}>
                          {equippedTitle.name}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display font-black italic text-lg sm:text-2xl text-white uppercase tracking-wide leading-none truncate">
                    {char.name}
                  </h2>
                  <div className="text-[10px] font-num font-bold mt-1 flex items-center gap-1.5 truncate" style={{ color: charTheme.primary }}>
                    <span>{char.comboCount}-HIT</span>
                    <span className="opacity-50">·</span>
                    <span className={isLegoUi ? 'text-sky-300' : 'text-cyan-200'}>LV.{masteryInfo.level}</span>
                    <span className="opacity-50">·</span>
                    <span className="truncate text-amber-100/90">{charTheme.shortTrait}</span>
                  </div>
                </div>
              </div>

              {onOpenCharacterSelect && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={onOpenCharacterSelect}
                  className={`px-3 py-2 font-display font-black text-xs uppercase tracking-wider transition-colors flex items-center gap-1 cursor-pointer shrink-0 ${
                    isLegoUi
                      ? 'rounded-md lego-cta-brick'
                      : 'rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 shadow-lg'
                  }`}
                  title="Select fighter roster"
                >
                  <span>CHANGE</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </motion.button>
              )}
            </div>

            {/* Season Stats Telemetry */}
            <div className="grid grid-cols-3 gap-2 my-2.5 text-center">
              <div className={`${isLegoUi ? 'lego-brick-dark rounded-md' : 'bg-[#041d30]/90 rounded-xl border border-cyan-300/20'} p-2.5`}>
                <div className={`text-[9px] font-num uppercase tracking-wider ${isLegoUi ? 'text-slate-300' : 'text-cyan-200/80'}`}>RANK WINS</div>
                <div className="text-lg font-num font-extrabold text-emerald-300 leading-tight mt-0.5 tabular-nums">{profile.wins}</div>
              </div>
              <div className={`${isLegoUi ? 'lego-brick-dark rounded-md' : 'bg-[#041d30]/90 rounded-xl border border-cyan-300/20'} p-2.5`}>
                <div className={`text-[9px] font-num uppercase tracking-wider ${isLegoUi ? 'text-slate-300' : 'text-cyan-200/80'}`}>LOSSES</div>
                <div className="text-lg font-num font-extrabold text-rose-300 leading-tight mt-0.5 tabular-nums">{profile.losses}</div>
              </div>
              <div className={`${isLegoUi ? 'lego-brick-dark rounded-md' : 'bg-[#041d30]/90 rounded-xl border border-cyan-300/20'} p-2.5`}>
                <div className={`text-[9px] font-num uppercase tracking-wider ${isLegoUi ? 'text-slate-300' : 'text-cyan-200/80'}`}>WIN STREAK</div>
                <div className="text-lg font-num font-extrabold text-[#F5CD2F] leading-tight mt-0.5 tabular-nums">
                  {profile.winStreak}
                  {heatInfo && (
                    <span className="ml-1 text-[10px]" style={{ color: heatInfo.accentColor }}>
                      +{heatInfo.bonusPercent}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Rank XP Progression Bar */}
            <div className={`${isLegoUi ? 'lego-brick-dark rounded-md' : 'bg-[#041d30]/90 rounded-xl border border-cyan-300/25'} p-3.5`}>
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="font-display font-bold text-white uppercase tracking-wider text-sm flex items-center gap-1.5">
                  <span className="text-[10px] font-num px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-300/40">
                    {currentRank.icon}
                  </span>
                  <span style={{ color: currentRank.color }}>{currentRank.name}</span>
                </span>
                <span className="font-num text-[#F5CD2F] text-xs font-extrabold tabular-nums">{progress}%</span>
              </div>
              <div className={`w-full h-2.5 overflow-hidden p-0.5 ${isLegoUi ? 'rounded-sm bg-[#060d1a] border border-[#1e3a6d]' : 'rounded-full bg-[#02121f] border border-cyan-400/25'}`}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full ${isLegoUi ? 'rounded-sm bg-gradient-to-r from-[#D01012] via-[#F5CD2F] to-[#16A34A]' : 'rounded-full bg-gradient-to-r from-cyan-400 via-amber-300 to-rose-400'}`}
                />
              </div>
              <div className={`flex justify-between items-center text-[10px] font-num mt-1.5 tabular-nums ${isLegoUi ? 'text-slate-300' : 'text-cyan-200/80'}`}>
                <span>{profile.xp.toLocaleString()} XP</span>
                <span>{nextRank ? `${nextRank.requiredXp.toLocaleString()} XP (${nextRank.name})` : 'MAX RANK'}</span>
              </div>
            </div>

            {/* Next Fighter Unlock Goal */}
            {nextFighterGoal && (
              <div
                data-testid="next-fighter-goal"
                className={`mt-3 p-3 ${isLegoUi ? 'rounded-md border-2' : 'rounded-xl border'} ${
                  nextFighterGoal.canAfford
                    ? 'bg-emerald-950/55 border-emerald-400'
                    : isLegoUi
                    ? 'lego-brick-dark'
                    : 'bg-[#041d30]/90 border-cyan-300/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-num">
                  <span className="font-bold flex items-center gap-1.5 truncate" style={{ color: nextFighterGoal.color }}>
                    {nextFighterGoal.canAfford ? (
                      <Unlock className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#F5CD2F] shrink-0" />
                    )}
                    <span className="truncate">
                      {nextFighterGoal.canAfford
                        ? `UNLOCK READY: ${nextFighterGoal.name.toUpperCase()}`
                        : `NEXT FIGHTER: ${nextFighterGoal.name.toUpperCase()}`}
                    </span>
                  </span>
                  {onOpenCharacterSelect && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playUiClick();
                        onOpenCharacterSelect();
                      }}
                      className={`px-2.5 py-0.5 rounded font-display font-black text-[10px] uppercase cursor-pointer shrink-0 transition-colors ${
                        nextFighterGoal.canAfford
                          ? 'bg-emerald-300 hover:bg-emerald-200 text-slate-950'
                          : isLegoUi
                          ? 'bg-[#F5CD2F] hover:brightness-110 text-slate-950 border border-[#09111F]'
                          : 'bg-cyan-950 hover:bg-amber-300 text-amber-200 hover:text-slate-950 border border-cyan-400/30'
                      }`}
                    >
                      {nextFighterGoal.canAfford ? 'UNLOCK NOW' : `${nextFighterGoal.progressPercent}%`}
                    </button>
                  )}
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#02121f] border border-cyan-400/20 overflow-hidden mt-2">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${nextFighterGoal.progressPercent}%`,
                      backgroundColor: nextFighterGoal.canAfford ? '#34d399' : '#fbbf24',
                    }}
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] font-num text-cyan-200/80 mt-1 tabular-nums">
                  <span>
                    {nextFighterGoal.canAfford
                      ? 'Coins ready in wallet!'
                      : `${nextFighterGoal.coinsRemaining.toLocaleString()} Coins away`}
                  </span>
                  <span className="text-amber-300 font-bold">{nextFighterGoal.price.toLocaleString()} C</span>
                </div>
              </div>
            )}

            {/* Fighter Kit & Ultimates Readout */}
            <div className="mt-3.5 pt-3 border-t border-cyan-300/20 text-[11px] space-y-1.5">
              <div className="flex items-center justify-between font-num">
                <span className="text-cyan-200/85 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-emerald-300" /> Base Health
                </span>
                <span className="text-emerald-200 font-bold">{charMaxHp} HP</span>
              </div>
              <div className="flex items-center justify-between font-num">
                <span className="text-cyan-200/85 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-cyan-300" /> Breakout Evades
                </span>
                <span className="text-cyan-200 font-bold">
                  {char.id === 'crag' ? '2 Charges (Shift)' : '3 Charges (Shift)'}
                </span>
              </div>

              <div className="pt-1.5 space-y-1">
                {ultEntries.map((u) => (
                  <div key={u.key} className="flex items-center justify-between gap-2 font-num text-[11px]">
                    <span className="text-cyan-200/80 truncate">{u.label}</span>
                    <span className="font-bold truncate" style={{ color: u.color }}>
                      {u.name} <span className="text-cyan-300/70">[{u.key}]</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Right Column: Summer Wave Combat Modes */}
        <motion.section
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.34, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className={`${isNarrowSafeArea ? '' : 'lg:col-span-7'} flex flex-col gap-1.5`}
        >
          {/* Near-Miss Action Hooks Strip */}
          {nearMissHooks.length > 0 && (
            <div
              data-testid="near-miss-strip"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              {nearMissHooks.map((hook) => {
                const handleHookClick = () => {
                  soundFx.playUiClick();
                  if (hook.id === 'crate_ready' && onOpenCrates) onOpenCrates();
                  else if (hook.id === 'spin_ready' && onOpenWheel) onOpenWheel();
                  else if ((hook.id === 'fighter_ready' || hook.id === 'fighter_close') && onOpenCharacterSelect) onOpenCharacterSelect();
                  else onStartRanked();
                };
                return (
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    key={hook.id}
                    type="button"
                    onClick={handleHookClick}
                    className={`px-3 py-1.5 text-left transition-colors cursor-pointer flex items-center justify-between gap-1.5 min-w-0 ${
                      isLegoUi
                        ? 'rounded-md lego-brick-dark hover:border-[#F5CD2F]'
                        : 'rounded-xl bg-[#062a44]/90 hover:bg-[#08385a] border shadow-md'
                    }`}
                    style={isLegoUi ? { borderColor: hook.accentColor } : { borderColor: `${hook.accentColor}88` }}
                  >
                    <span className="text-[10px] font-num font-black uppercase tracking-tight leading-tight truncate" style={{ color: hook.accentColor }}>
                      {hook.label}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" style={{ color: hook.accentColor }} />
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Stackable Match Boosters Loadout */}
          {retention && onToggleBooster && onOpenBoosterShop && (
            <BoosterLoadoutBar
              inventory={retention.boosterInventory}
              equippedIds={retention.equippedBoosterIds}
              onToggleBooster={onToggleBooster}
              onOpenShop={onOpenBoosterShop}
            />
          )}

          {/* 1. RANKED MATCH HERO */}
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18 }}
            className={`relative overflow-hidden ${
              isLegoUi
                ? 'lego-brick-red'
                : 'bg-gradient-to-br from-[#0a4469]/95 via-[#07304d]/95 to-[#041d31]/95 border-2 border-amber-300/80 shadow-[0_20px_50px_-14px_rgba(6,182,212,0.45)]'
            } rounded-2xl p-2.5`}
          >
            {/* Kinetic Sunbeam Gleam */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="w-36 h-full bg-gradient-to-r from-transparent via-amber-200/20 to-transparent sw-gleam" />
            </div>

                <div className="relative flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-num font-bold tracking-widest text-[#F5CD2F] uppercase mb-0.5">
                  {isLegoUi ? (
                    <Blocks className="w-3.5 h-3.5 text-[#F5CD2F]" />
                  ) : (
                    <Waves className="w-3.5 h-3.5 text-cyan-300" />
                  )}
                  <span>
                    {isLegoUi
                      ? `${LEGO_EVENT_SEASON_LABEL} · ${LEGO_EVENT_TITLE} LIVE`
                      : `${SUMMER_WIND_EVENT.seasonLabel} · LIVE MAP VOTE`}
                  </span>
                </div>
                <h2 className="font-display font-black italic text-2xl tracking-wide text-white uppercase leading-none drop-shadow-[0_2px_0_#09111F]">
                  PLAY MATCH (RANKED)
                </h2>
                <p className="text-[11px] font-body text-amber-50 mt-0.5 leading-snug max-w-lg">
                  {isLegoUi
                    ? `Battle across 4 Brick & Pro Stages — Lego Man World, Classic, Frozen Tundra & Miyagi Dojo. Climb ${RANKS.length} tiers for Rank XP, Coins & Mystery Crates.`
                    : `Ride the coastal swell across Classic Beach, Frozen Tundra, and Miyagi-Do's Dojo. Climb ${RANKS.length} tiers for Rank XP, Coins, and Mystery Crates.`}
                </p>
              </div>
              <div className="hidden sm:flex flex-col items-end shrink-0 text-right font-num">
                <span className="text-[10px] text-amber-200 uppercase">REWARDS</span>
                <span className="text-sm font-black text-[#F5CD2F] tabular-nums">
                  {retention && retention.equippedBoosterIds.length > 0
                    ? `${estimateBoosterWinPayout(retention.equippedBoosterIds).totalMultiplier}X BOOST · `
                    : ''}
                  {coinFeverMatches > 0 ? '2X COINS + CRATE' : 'RANK XP + CRATES'}
                </span>
              </div>
            </div>

            <div className="relative mt-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1.5 border-t border-white/25">
              <div className="text-[11px] font-num text-amber-100 truncate">
                {retention?.activeNemesis ? (
                  <>
                    <span className="text-yellow-300 font-black">NEMESIS: {retention.activeNemesis.name}</span>
                    <span className="text-white/50"> · </span>
                    <span>+1,500 C Revenge</span>
                    <span className="text-white/50"> · </span>
                    <span>Tiebreak Vote</span>
                  </>
                ) : (
                  '4 Arena Stages · Tiebreak Vote · Bounty & Nemesis Rivals'
                )}
              </div>
              <button
                type="button"
                id="btn-play-ranked"
                onClick={() => {
                  soundFx.playUiClick();
                  onStartRanked();
                }}
                className={`relative overflow-hidden px-5 py-2 rounded-md ${
                  isLegoUi ? 'lego-cta-brick' : 'sw-wave-cta rounded-xl'
                } font-display font-black italic text-base tracking-wider uppercase cursor-pointer flex items-center justify-center gap-2 shrink-0`}
              >
                <Zap className="w-4 h-4 fill-slate-950" />
                <span>Enter Arena</span>
              </button>
            </div>
          </motion.div>

          {/* 2. QUICK BATTLE / 12-STEP DIFFICULTY SLIDER */}
          <div className={`${isLegoUi ? 'lego-brick-blue rounded-xl' : 'sw-sun-card rounded-2xl'} p-2.5`}>
            <div className="flex items-start justify-between gap-3 mb-0.5">
              <div>
                <div className="text-[10px] font-num font-bold tracking-widest text-[#F5CD2F] uppercase flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#F5CD2F]" />
                  <span>VERSUS AI · {Object.keys(DIFFICULTIES).length} DIFFICULTIES</span>
                </div>
                <h3 className="font-display font-black italic text-lg text-white uppercase tracking-wide leading-tight mt-0.5">
                  QUICK BATTLE
                </h3>
                <p className="text-[11px] font-body text-sky-100 leading-snug">
                  100% unbuffed HP &amp; damage sparring from Novice to True God.
                </p>
              </div>
            </div>

            <div className="my-1">
              <DifficultySlider
                selectedDifficulty={selectedDifficulty}
                onChange={setSelectedDifficulty}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-num text-sky-100">
                Practice Mode · <strong className="text-[#F5CD2F]">0 Coins · 0 XP</strong>
              </span>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                id="btn-play-quick"
                onClick={() => onStartQuickMatch(selectedDifficulty)}
                className={`px-4 py-1.5 font-display font-black text-sm uppercase tracking-wider transition-colors cursor-pointer ${
                  isLegoUi
                    ? 'rounded-md lego-cta-brick'
                    : 'rounded-xl bg-cyan-400/20 hover:bg-amber-300 hover:text-slate-950 border border-cyan-300/60 hover:border-amber-200 text-cyan-50'
                }`}
              >
                <span>Fight {DIFFICULTIES[selectedDifficulty].label} Bot</span>
              </motion.button>
            </div>
          </div>

          {/* 3. TRAINING DOJO */}
          <div className={`${isLegoUi ? 'lego-brick-card rounded-xl' : 'sw-sun-card rounded-2xl'} p-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2`}>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-300 shrink-0" />
                <h3 className="font-display font-black italic text-base sm:text-lg text-white uppercase tracking-wide leading-none">
                  TRAINING DOJO
                </h3>
                <span className="text-[10px] font-num font-black text-[#F5CD2F] uppercase">FREE LAB</span>
              </div>
              <p className="text-[10.5px] font-body text-slate-200 mt-0.5">
                {isLegoUi
                  ? 'Test Lego Man Speed bolts, brick-built combos, multi-ultimates & evades on any stage.'
                  : 'Test Beach Dude surf combos, multi-ultimates, and breakout evades on any stage.'}
              </p>

              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <button
                  type="button"
                  onClick={() => setTrainingType('dummy')}
                  className={`text-xs px-2.5 py-0.5 font-num font-bold transition-colors cursor-pointer border-2 ${
                    trainingType === 'dummy'
                      ? 'rounded-md bg-[#F5CD2F] text-slate-950 border-[#09111F]'
                      : 'rounded-md bg-[#0B1628] text-slate-200 hover:text-white border-[#1e3a6d]'
                  }`}
                >
                  Passive Dummy
                </button>
                <button
                  type="button"
                  onClick={() => setTrainingType('bot')}
                  className={`text-xs px-2.5 py-0.5 font-num font-bold transition-colors cursor-pointer border-2 ${
                    trainingType === 'bot'
                      ? 'rounded-md bg-[#F5CD2F] text-slate-950 border-[#09111F]'
                      : 'rounded-md bg-[#0B1628] text-slate-200 hover:text-white border-[#1e3a6d]'
                  }`}
                >
                  Sparring Bot
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <span className="text-[10px] font-num text-amber-200 uppercase mr-1 font-bold">Stage:</span>
                {ARENA_MAP_LIST.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`training-map-${m.id}`}
                    onClick={() => setTrainingMap(m.id)}
                    className={`text-[11px] px-2.5 py-0.5 rounded-md font-num font-bold transition-colors cursor-pointer whitespace-nowrap border-2 ${
                      trainingMap === m.id
                        ? m.id === 'lego_world'
                          ? 'bg-[#F5CD2F] text-slate-950 border-[#09111F]'
                          : m.id === 'miyagi_dojo'
                          ? 'bg-[#16A34A] text-white border-[#09111F]'
                          : m.id === 'frozen_tundra'
                          ? 'bg-[#0055BF] text-white border-[#09111F]'
                          : 'bg-[#D01012] text-white border-[#09111F]'
                        : 'bg-[#0B1628] text-slate-200 hover:text-white border-[#1e3a6d]'
                    }`}
                  >
                    {m.name}{m.isNew ? ' (New)' : ''}
                  </button>
                ))}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              id="btn-enter-training"
              onClick={() => onStartTraining(trainingType, selectedDifficulty, trainingMap)}
              className={`px-4 py-2 font-display font-black text-sm uppercase tracking-wider transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                isLegoUi
                  ? 'rounded-md lego-brick-green text-white'
                  : 'rounded-xl bg-gradient-to-r from-emerald-300 to-cyan-300 hover:brightness-110 text-slate-950 shadow-lg'
              }`}
            >
              <span>Enter Dojo</span>
            </motion.button>
          </div>
        </motion.section>
      </div>

      {/* Footer Metadata */}
      <footer className="relative z-10 shrink-0 mt-auto max-w-6xl w-full mx-auto text-center text-[10px] font-num text-amber-200 py-1 border-t-2 border-[#1e3a6d]">
        {isLegoUi
          ? `${LEGO_EVENT_SEASON_LABEL} · ${LEGO_EVENT_TITLE} · ${RANKS.length} RANK TIERS · ${Object.keys(DIFFICULTIES).length} AI LEVELS · LEGO MAN SPEED & LEGO MAN WORLD`
          : `${SUMMER_WIND_EVENT.seasonLabel.toUpperCase()} · ${RANKS.length} RANK TIERS · ${Object.keys(DIFFICULTIES).length} AI LEVELS · BEACH DUDE EVENT`}
      </footer>

      {/* Rank Ladder Modal */}
      <AnimatePresence>
        {showRankLadder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#050a14]/90 box-border"
            style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className={`relative w-full max-w-2xl ${
                isLegoUi ? 'lego-brick-card rounded-xl' : 'sw-ocean-glass rounded-2xl border-2 border-cyan-300/60'
              } p-4 sm:p-6 shadow-2xl text-white max-h-[85dvh] overflow-y-auto`}
            >
              <button
                type="button"
                onClick={() => {
                  setShowRankLadder(false);
                  setShowResetConfirm(false);
                }}
                aria-label="Close Rank Ladder"
                className="absolute top-4 right-4 w-8 h-8 rounded-md bg-[#D01012] hover:brightness-110 border-2 border-[#09111F] text-white font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-5 border-b-2 border-[#1e3a6d] pb-3.5">
                <div className="w-10 h-10 rounded-md lego-brick-yellow flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-slate-950" />
                </div>
                <div>
                  <h3 className="font-display font-black italic text-2xl tracking-wide text-white uppercase leading-none">
                    COMPETITIVE RANK LADDER ({RANKS.length})
                  </h3>
                  <p className="text-xs text-slate-200 font-num mt-1">
                    Earn Rank XP in Ranked Combat to climb from {RANKS[0].name} to {RANKS[RANKS.length - 1].name}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {RANKS.map((r) => {
                  const isCurrent = r.id === currentRank.id;
                  const isPassed = profile.xp >= r.requiredXp;
                  return (
                    <div
                      key={r.id}
                      className={`flex items-center justify-between p-3 rounded-lg border-2 ${
                        isCurrent
                          ? 'bg-[#132a4f] border-[#F5CD2F] shadow-md'
                          : isPassed
                          ? 'bg-[#0B1628] border-[#1e3a6d]'
                          : 'bg-[#07101f] border-[#132544] opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-num font-black px-2 py-0.5 rounded bg-[#0055BF] text-white border border-[#09111F]">
                          {r.icon}
                        </span>
                        <div>
                          <div className="font-display font-black text-sm uppercase tracking-wide" style={{ color: r.color }}>
                            {r.name}
                          </div>
                          <div className="text-[10px] font-num text-slate-300">
                            {r.tier} Tier
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-num text-xs">
                        <div className="text-[#F5CD2F] font-bold">{r.requiredXp.toLocaleString()} XP</div>
                        {isCurrent && (
                          <span className="text-[9px] text-emerald-300 font-black uppercase tracking-wider">
                            CURRENT
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 pt-3 border-t-2 border-[#1e3a6d] flex items-center justify-between flex-wrap gap-2">
                {onResetProfile && (
                  <div className="flex items-center gap-2">
                    {!showResetConfirm ? (
                      <button
                        type="button"
                        onClick={() => setShowResetConfirm(true)}
                        className="px-4 py-2 rounded-md bg-[#D01012] hover:brightness-110 border-2 border-[#09111F] text-white font-num font-bold text-xs uppercase cursor-pointer flex items-center gap-1.5"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Reset All Ranks</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetProfile();
                            setShowRankLadder(false);
                            setShowResetConfirm(false);
                          }}
                          className="px-4 py-2 rounded-md bg-[#D01012] hover:brightness-110 border-2 border-[#F5CD2F] text-white font-display font-black text-xs uppercase cursor-pointer flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>CONFIRM RESET</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowResetConfirm(false)}
                          className="px-3 py-2 rounded-md bg-[#0B1628] border border-slate-600 text-slate-100 text-xs font-bold cursor-pointer"
                        >
                          CANCEL
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowRankLadder(false);
                    setShowResetConfirm(false);
                  }}
                  className="px-5 py-2 rounded-md lego-cta-brick font-display font-black text-sm uppercase cursor-pointer ml-auto"
                >
                  <span>Close Ladder</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
