/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Blocks, Box, Check, Coins, Flame, Gem, Home, RotateCcw, Shield, Sparkles, Sun, TrendingDown, Trophy, Unlock, Wand2, Waves, Zap } from 'lucide-react';
import { MatchRewardResult, RankDefinition, calculateRankProgress, getNextRank } from '../game/ranks';
import {
  AchievementDefinition,
  CombatTitle,
  CrateRarity,
  DailyQuest,
  MatchMicroBonus,
  NearMissHook,
  NextFighterGoal,
  StyleRankInfo,
} from '../game/retention';
import { BOOSTER_MAP, BoosterId, BoosterMatchPayout } from '../game/boosters';
import { PLAYABLE_CHARACTERS, CharacterId } from '../game/characters';
import { BUILDER_CHAPTER_BADGE, BUILDER_UNLOCK_PURPLE_SHARDS } from '../game/customCharacters';
import { soundFx } from '../game/soundEffects';
import { isSummerWindActive, getSummerWindMatchHeadline } from '../game/summerWindEvent';
import { getLegoUniverseMatchHeadline, isLegoUniverseLive } from '../game/legoUniverseEvent';
import { BountyContract } from '../game/addictingFeatures';
import { DopamineBurst } from './DopamineBurst';

interface PostMatchModalProps {
  isOpen: boolean;
  won: boolean;
  rewards: MatchRewardResult | null;
  maxCombo: number;
  opponentName: string;
  opponentRank?: RankDefinition;
  characterId?: string;
  styleInfo?: StyleRankInfo;
  styleBonusCoins?: number;
  microBonuses?: MatchMicroBonus[];
  masteryXpEarned?: number;
  oldMasteryLevel?: number;
  newMasteryLevel?: number;
  newlyCompletedQuests?: DailyQuest[];
  newlyUnlockedTitles?: CombatTitle[];
  newlyUnlockedAchievements?: AchievementDefinition[];
  spinTokens?: number;
  winsTowardNextSpin?: number;
  earnedCrate?: CrateRarity | null;
  crateCharge?: number;
  crateChargeGain?: number;
  pendingCratesCount?: number;
  streakSavedByShield?: boolean;
  earnedStreakShield?: boolean;
  usedCoinFever?: boolean;
  boosterPayout?: BoosterMatchPayout | null;
  earnedBooster?: { id: BoosterId; count: number } | null;
  onOpenBoosterShop?: () => void;
  nearMissHooks?: NearMissHook[];
  nextFighterGoal?: NextFighterGoal | null;
  onDoubleOrNothing?: (stakedCoins: number) => { won: boolean; deltaCoins: number; finalBonusCoins: number } | null;
  onUnlockNextFighter?: (charId: string) => boolean;
  onOpenCrates?: () => void;
  onPlayAgain: () => void;
  onReturnToMenu: () => void;
  onOpenWheel?: () => void;
  purpleShardsEarned?: number;
  diamondShardsEarned?: number;
  blueprintDroppedId?: CharacterId;
  totalPurpleShards?: number;
  totalDiamondShards?: number;
  builderUnlocked?: boolean;
  onOpenBuilder?: () => void;
  piggyCoinsAdded?: number;
  piggyShardsAdded?: number;
  scratchTicketsEarned?: number;
  newlyReadyBounties?: BountyContract[];
  orbsCollectedInMatch?: number;
  onOpenArcade?: () => void;
  isLegoThemeActive?: boolean;
  rightDeadZonePx?: number;
}

function useCountUp(target: number, isOpen: boolean, playTicks = false, durationMs = 680): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!isOpen) {
      setVal(0);
      return;
    }
    const startAt = performance.now();
    let rafId = 0;
    let lastTickAt = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - startAt) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * eased));
      if (playTicks && target > 0 && t < 0.92 && now - lastTickAt > 110) {
        lastTickAt = now;
        soundFx.playCoinTick();
      }
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, isOpen, durationMs, playTicks]);
  return val;
}

export const PostMatchModal: React.FC<PostMatchModalProps> = ({
  isOpen,
  won,
  rewards,
  maxCombo,
  opponentName,
  opponentRank,
  characterId,
  styleInfo,
  styleBonusCoins = 0,
  microBonuses = [],
  masteryXpEarned = 0,
  oldMasteryLevel = 1,
  newMasteryLevel = 1,
  newlyCompletedQuests = [],
  newlyUnlockedTitles = [],
  newlyUnlockedAchievements = [],
  spinTokens = 0,
  winsTowardNextSpin = 0,
  earnedCrate = null,
  crateCharge = 0,
  crateChargeGain = 0,
  pendingCratesCount = 0,
  streakSavedByShield = false,
  earnedStreakShield = false,
  usedCoinFever = false,
  boosterPayout = null,
  earnedBooster = null,
  onOpenBoosterShop,
  nearMissHooks = [],
  nextFighterGoal = null,
  onDoubleOrNothing,
  onUnlockNextFighter,
  onOpenCrates,
  onPlayAgain,
  onReturnToMenu,
  onOpenWheel,
  purpleShardsEarned = 0,
  diamondShardsEarned = 0,
  blueprintDroppedId,
  totalPurpleShards = 0,
  totalDiamondShards = 0,
  builderUnlocked = false,
  onOpenBuilder,
  piggyCoinsAdded = 0,
  piggyShardsAdded = 0,
  scratchTicketsEarned = 0,
  newlyReadyBounties = [],
  orbsCollectedInMatch = 0,
  onOpenArcade,
  isLegoThemeActive = false,
  rightDeadZonePx = 0,
}) => {
  const cutsceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gambleOutcome, setGambleOutcome] = useState<{ won: boolean; deltaCoins: number; finalBonusCoins: number } | null>(null);
  const [unlockedFighterId, setUnlockedFighterId] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState<number>(0);

  const boosterExtraCoins = boosterPayout?.extraCoinsAwarded ?? 0;

  useEffect(() => {
    if (isOpen) {
      setGambleOutcome(null);
      setUnlockedFighterId(null);
      if (won) {
        setBurstKey((k) => k + 1);
      }
      if (boosterExtraCoins > 0) {
        soundFx.playBoosterSurge();
      }
    }
  }, [isOpen, boosterExtraCoins, won]);

  const microBonusCoinsTotal = microBonuses.reduce((sum, b) => sum + b.coins, 0);
  const baseCoinsAwarded = (rewards?.coinsEarned ?? 0) + styleBonusCoins + microBonusCoinsTotal + boosterExtraCoins;
  const totalCoinsAwarded = Math.max(0, baseCoinsAwarded + (gambleOutcome?.deltaCoins ?? 0));
  const animatedXp = useCountUp(rewards?.xpEarned ?? 0, isOpen, false);
  const animatedCoins = useCountUp(totalCoinsAwarded, isOpen, true);

  useEffect(() => {
    if (!isOpen || !rewards) return;
    const canvas = cutsceneCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    let rafId = 0;
    const isRankUp = rewards.didRankUp;
    const rankColor = rewards.newRank.color || '#facc15';

    const confetti = won
      ? Array.from({ length: 24 }, (_, idx) => ({
          x: (idx / 24) * canvas.width,
          y: Math.random() * canvas.height,
          vy: 0.9 + (idx % 4) * 0.45,
          vx: ((idx % 5) - 2) * 0.45,
          color: idx % 3 === 0 ? '#fde047' : idx % 3 === 1 ? '#38bdf8' : '#f472b6',
          size: 2.5 + (idx % 3),
        }))
      : [];

    const drawProgressionCutscene = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;
      const t = Math.min(1, frame / 54);
      const ease = 1 - Math.pow(1 - t, 3);

      const bg = ctx.createLinearGradient(0, 0, w, h);
      if (isRankUp) {
        bg.addColorStop(0, '#090d1f');
        bg.addColorStop(0.5, '#3b2406');
        bg.addColorStop(1, '#1e1b4b');
      } else if (won) {
        bg.addColorStop(0, '#090b16');
        bg.addColorStop(0.5, '#1e293b');
        bg.addColorStop(1, '#17122a');
      } else {
        bg.addColorStop(0, '#13070b');
        bg.addColorStop(0.5, '#2b0d17');
        bg.addColorStop(1, '#090508');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalAlpha = 0.25;
      for (let i = 0; i < 8; i++) {
        const sx = ((i * 75 + frame * (isRankUp ? 7 : 4)) % (w + 140)) - 70;
        ctx.strokeStyle = isRankUp ? '#fde047' : won ? '#38bdf8' : '#f43f5e';
        ctx.lineWidth = 2 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(sx, h);
        ctx.lineTo(sx + 58, 0);
        ctx.stroke();
      }
      ctx.restore();

      for (const c of confetti) {
        c.y += c.vy;
        c.x += c.vx;
        if (c.y > h) c.y = -4;
        if (c.x < 0) c.x = w;
        if (c.x > w) c.x = 0;
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x, c.y, c.size, c.size);
      }

      for (let r = 0; r < 2; r++) {
        const wave = ((frame * 0.028 + r * 0.5) % 1);
        ctx.save();
        ctx.globalAlpha = (1 - wave) * 0.55;
        ctx.strokeStyle = isRankUp ? '#facc15' : won ? '#fbbf24' : '#fb7185';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 12 + wave * 120, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (frame < 24) {
        ctx.save();
        ctx.globalAlpha = (1 - frame / 24) * 0.85;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(w * 0.15, h * 0.82);
        ctx.lineTo(w * 0.85, h * 0.18);
        ctx.stroke();
        ctx.restore();
      }

      const crestScale = 0.6 + ease * 0.4 + Math.sin(frame * 0.1) * 0.03;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(crestScale, crestScale);

      ctx.fillStyle = 'rgba(8, 10, 18, 0.9)';
      ctx.strokeStyle = isRankUp ? '#facc15' : won ? rankColor : '#e11d48';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = isRankUp ? '#facc15' : rankColor;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.roundRect(-124, -27, 248, 54, 8);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.textAlign = 'center';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = isRankUp ? '#fde047' : won ? '#38bdf8' : '#fda4af';
      ctx.fillText(
        isRankUp
          ? 'RANK ASCENSION'
          : rewards.didDerank
          ? 'RANK FALL · RISE AGAIN'
          : won
          ? 'PROGRESSION MILESTONE'
          : 'DEFEAT · REMATCH READY',
        0,
        -7
      );

      ctx.font = '900 18px "Barlow Condensed", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(
        isRankUp
          ? `${rewards.oldRank.icon} -> ${rewards.newRank.icon} ${rewards.newRank.name.toUpperCase()}`
          : `${rewards.newRank.icon} ${rewards.newRank.name.toUpperCase()}`,
        0,
        14
      );
      ctx.restore();

      ctx.fillStyle = '#020307';
      ctx.fillRect(0, 0, w, 6);
      ctx.fillRect(0, h - 6, w, 6);

      rafId = requestAnimationFrame(drawProgressionCutscene);
    };

    drawProgressionCutscene();
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, rewards, won, characterId]);

  const currentRank = rewards?.newRank;
  const nextRank = currentRank ? getNextRank(currentRank.id) : null;
  const progress = rewards && currentRank ? calculateRankProgress(rewards.updatedProfile.xp, currentRank, nextRank) : 0;

  if (!isSummerWindActive()) {
    return (
      <AnimatePresence>
        {isOpen && rewards && currentRank && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/88 select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className={`relative w-full max-w-md bg-gradient-to-b ${
              won ? 'from-[#141928] via-[#0d111b] to-[#06080f]' : 'from-[#221016] via-[#12090d] to-[#06070c]'
            } border-2 ${
              won ? 'border-amber-400/80 shadow-amber-500/25' : 'border-rose-500/70 shadow-rose-500/20'
            } arcade-chamfer p-4 sm:p-5 shadow-2xl text-white max-h-[92dvh] overflow-y-auto`}
          >
            {/* Progression Mini-Cutscene Header */}
            <div className="mb-2.5 arcade-chamfer-sm overflow-hidden border border-slate-700/80 shadow-lg bg-slate-950">
              <canvas
                ref={cutsceneCanvasRef}
                width={400}
                height={88}
                className="w-full h-[84px] block"
                aria-label="Progression Cutscene Banner"
              />
            </div>

            {/* Outcome Header */}
            <div className="text-center pb-1.5">
              <motion.div
                initial={{ scale: 1.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                className={`font-display font-black italic text-5xl tracking-wide uppercase leading-none ${
                  won
                    ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 drop-shadow-[0_4px_18px_rgba(251,191,36,0.45)]'
                    : 'text-rose-500 drop-shadow-[0_4px_18px_rgba(244,63,94,0.4)]'
                }`}
              >
                {won ? 'VICTORY' : 'DEFEAT'}
              </motion.div>
              <p className="text-xs font-num text-slate-400 mt-1">
                VS <span className="text-slate-100 font-bold">{opponentName}</span>
                {opponentRank ? ` · ${opponentRank.name}` : ''}
              </p>
            </div>

            {/* Streak Shield Saved / Earned / 2x Fever Status */}
            {(streakSavedByShield || earnedStreakShield || usedCoinFever) && (
              <div className="my-2 space-y-1.5">
                {streakSavedByShield && (
                  <div className="px-3 py-1.5 arcade-chamfer-sm bg-emerald-500/20 border border-emerald-400 text-emerald-200 text-[11px] font-num font-bold flex items-center justify-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-300" />
                    <span>STREAK SHIELD ACTIVATED — WIN STREAK SAVED!</span>
                  </div>
                )}
                {earnedStreakShield && (
                  <div className="px-3 py-1.5 arcade-chamfer-sm bg-cyan-500/20 border border-cyan-400 text-cyan-200 text-[11px] font-num font-bold flex items-center justify-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cyan-300" />
                    <span>+1 STREAK SHIELD EARNED FOR 4-WIN STREAK!</span>
                  </div>
                )}
                {usedCoinFever && (
                  <div className="px-3 py-1.5 arcade-chamfer-sm bg-orange-500/20 border border-orange-400 text-orange-200 text-[11px] font-num font-bold flex items-center justify-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-orange-300" />
                    <span>2X COIN FEVER APPLIED TO THIS MATCH!</span>
                  </div>
                )}
              </div>
            )}

            {/* Rank Up / Derank */}
            {rewards.didRankUp && (
              <div className="my-2.5 p-2.5 bg-gradient-to-r from-yellow-500/20 via-amber-500/25 to-yellow-500/20 border border-amber-400/70 arcade-chamfer-sm text-center">
                <span className="text-[11px] font-display font-black tracking-widest text-amber-300 uppercase flex items-center justify-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  RANK UP PROMOTION
                </span>
                <div className="text-lg font-display font-black text-white flex items-center justify-center gap-2 mt-0.5 uppercase">
                  <span className="text-xs font-num bg-amber-500/20 px-1.5 py-0.5 border border-amber-500/40 text-amber-300">
                    {currentRank.icon}
                  </span>
                  <span style={{ color: currentRank.color }}>{currentRank.name}</span>
                </div>
              </div>
            )}

            {rewards.didDerank && (
              <div className="my-2.5 p-2.5 bg-gradient-to-r from-red-950/90 via-red-900/70 to-rose-950/90 border border-red-500/80 arcade-chamfer-sm text-center">
                <span className="text-[11px] font-display font-black tracking-widest text-red-400 uppercase flex items-center justify-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5" />
                  RANK DEMOTION
                </span>
                <div className="text-lg font-display font-black text-white flex items-center justify-center gap-2 mt-0.5 uppercase">
                  <span className="text-xs font-num bg-red-500/20 px-1.5 py-0.5 border border-red-500/40 text-red-300">
                    {currentRank.icon}
                  </span>
                  <span style={{ color: currentRank.color }}>{currentRank.name}</span>
                </div>
              </div>
            )}

            {/* Animated Rewards Grid */}
            <div className="grid grid-cols-2 gap-2.5 my-2.5">
              <div className="bg-slate-900/75 border border-slate-800 arcade-chamfer-sm p-2.5 text-center">
                <div className="text-[10px] font-num text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span>{rewards.xpEarned >= 0 ? 'XP Earned' : 'XP Loss'}</span>
                </div>
                <div
                  className={`text-2xl font-num font-black mt-0.5 ${
                    rewards.xpEarned >= 0 ? 'text-amber-300' : 'text-rose-400'
                  }`}
                >
                  {animatedXp >= 0 ? `+${animatedXp}` : animatedXp}{' '}
                  <span className="text-xs text-slate-400">XP</span>
                </div>
              </div>

              <div className="bg-slate-900/75 border border-slate-800 arcade-chamfer-sm p-2.5 text-center">
                <div className="text-[10px] font-num text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
                  <Coins className="w-3 h-3 text-yellow-400" />
                  <span>Coins Earned</span>
                </div>
                <div className="text-2xl font-num font-black text-yellow-300 mt-0.5 tabular-nums">
                  +{animatedCoins.toLocaleString()} <span className="text-xs text-yellow-400">C</span>
                </div>
              </div>
            </div>

            {(purpleShardsEarned > 0 || diamondShardsEarned > 0 || blueprintDroppedId) && (
              <div
                data-testid="postmatch-shards-earned"
                className="mb-2.5 p-2.5 arcade-chamfer-sm bg-gradient-to-r from-purple-950/75 via-slate-900 to-sky-950/75 border border-purple-400/55 flex items-center justify-between gap-2 text-[11px] font-num"
              >
                <div className="flex items-center gap-3 flex-wrap">
                  {purpleShardsEarned > 0 && (
                    <span className="font-black text-purple-200 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                      +{purpleShardsEarned} PURPLE ({totalPurpleShards}
                      {!builderUnlocked ? `/${BUILDER_UNLOCK_PURPLE_SHARDS}` : ''})
                    </span>
                  )}
                  {diamondShardsEarned > 0 && (
                    <span className="font-black text-sky-200 flex items-center gap-1">
                      <Gem className="w-3.5 h-3.5 text-sky-300" />
                      +{diamondShardsEarned} DIAMOND ({totalDiamondShards})
                    </span>
                  )}
                  {blueprintDroppedId && (
                    <span
                      data-testid="postmatch-blueprint-drop"
                      className="px-2 py-0.5 bg-amber-400/20 border border-amber-300/60 text-amber-200 font-black text-[10px] uppercase flex items-center gap-1"
                      title={BUILDER_CHAPTER_BADGE}
                    >
                      <Unlock className="w-3 h-3 text-amber-300" />
                      +PIECE: {PLAYABLE_CHARACTERS[blueprintDroppedId]?.name ?? blueprintDroppedId}
                    </span>
                  )}
                </div>
                {onOpenBuilder && (!builderUnlocked ? totalPurpleShards >= BUILDER_UNLOCK_PURPLE_SHARDS : true) && (
                  <button
                    type="button"
                    onClick={onOpenBuilder}
                    className="px-2.5 py-1 bg-purple-400 hover:bg-purple-300 text-slate-950 font-black uppercase text-[10px] cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>{builderUnlocked ? 'BUILDER (CH.1)' : 'UNLOCK FORGE'}</span>
                  </button>
                )}
              </div>
            )}

            {(piggyCoinsAdded > 0 || scratchTicketsEarned > 0 || orbsCollectedInMatch > 0 || newlyReadyBounties.length > 0) && (
              <div
                data-testid="postmatch-arcade-vault"
                className="mb-2.5 p-2.5 arcade-chamfer-sm bg-gradient-to-r from-amber-950/75 via-slate-900 to-orange-950/75 border border-amber-400/60 flex items-center justify-between gap-2 text-[11px] font-num"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  {piggyCoinsAdded > 0 && (
                    <span className="font-black text-amber-300 tabular-nums">
                      VAULT +{piggyCoinsAdded.toLocaleString()} C{piggyShardsAdded > 0 ? ` · +${piggyShardsAdded}P` : ''}
                    </span>
                  )}
                  {scratchTicketsEarned > 0 && (
                    <span className="font-black text-yellow-200">+{scratchTicketsEarned} SCRATCH TICKET!</span>
                  )}
                  {orbsCollectedInMatch > 0 && (
                    <span className="font-bold text-cyan-200">{orbsCollectedInMatch} ORB{orbsCollectedInMatch > 1 ? 'S' : ''} POPPED</span>
                  )}
                  {newlyReadyBounties.length > 0 && (
                    <span className="font-black text-emerald-300">{newlyReadyBounties.length} BOUNTY READY!</span>
                  )}
                </div>
                {onOpenArcade && (
                  <button
                    type="button"
                    data-testid="btn-postmatch-open-arcade"
                    onClick={onOpenArcade}
                    className="px-2.5 py-1 bg-amber-300 hover:bg-amber-200 text-slate-950 font-black uppercase text-[10px] cursor-pointer shrink-0"
                  >
                    OPEN ARCADE
                  </button>
                )}
              </div>
            )}

            {/* Animated Booster Overdrive Surge Breakdown */}
            {boosterPayout && boosterExtraCoins > 0 && (
              <motion.div
                data-testid="postmatch-booster-surge"
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25, delay: 0.1 }}
                className="relative overflow-hidden mb-2.5 p-3 arcade-chamfer-sm bg-gradient-to-br from-fuchsia-950/70 via-[#15132b] to-amber-950/60 border border-fuchsia-400/70 shadow-lg"
              >
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-amber-300/15 to-transparent animate-kinetic-sweep" />
                </div>
                <div className="relative flex items-center justify-between gap-2 pb-1.5 border-b border-fuchsia-400/25">
                  <span className="text-[11px] font-display font-black italic uppercase tracking-wider text-fuchsia-200 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-300" />
                    <span>BOOSTER OVERDRIVE SURGE</span>
                  </span>
                  <span className="text-xs font-num font-black text-amber-300 tabular-nums">
                    {boosterPayout.totalMultiplier}X · +{boosterExtraCoins.toLocaleString()} C
                  </span>
                </div>
                <div className="relative mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-num font-black uppercase">
                  {boosterPayout.activeBoosterIds.map((bid, idx) => {
                    const def = BOOSTER_MAP[bid];
                    return (
                      <React.Fragment key={bid}>
                        {idx > 0 && <span className="text-slate-500">·</span>}
                        <span style={{ color: def.color }}>{def.shortName}</span>
                      </React.Fragment>
                    );
                  })}
                </div>
                <div className="relative mt-2 space-y-0.5 text-[10px] font-num tabular-nums">
                  {boosterPayout.multiplierCoins > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Multiplier Surge ({boosterPayout.totalMultiplier}x)</span>
                      <span className="text-amber-300 font-bold">+{boosterPayout.multiplierCoins.toLocaleString()} C</span>
                    </div>
                  )}
                  {boosterPayout.flatBonusCoins > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>{won ? 'Victory Surge Bonus' : 'Salvage Surge Bonus'}</span>
                      <span className="text-emerald-300 font-bold">+{boosterPayout.flatBonusCoins.toLocaleString()} C</span>
                    </div>
                  )}
                  {boosterPayout.comboHitCoins > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Combo Jackpot ({maxCombo} Hits)</span>
                      <span className="text-sky-300 font-bold">+{boosterPayout.comboHitCoins.toLocaleString()} C</span>
                    </div>
                  )}
                  {boosterPayout.crateChargeMultiplier > 1 && (
                    <div className="flex justify-between text-emerald-300 font-bold">
                      <span>Crate Magnet Boost</span>
                      <span>x{boosterPayout.crateChargeMultiplier} CHARGE</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Free Match Booster Drop Banner */}
            {earnedBooster && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-2.5 px-3 py-2 arcade-chamfer-sm bg-emerald-950/65 border border-emerald-400/75 flex items-center justify-between gap-2 text-[11px] font-num"
              >
                <span className="font-black text-emerald-200 flex items-center gap-1.5 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">
                    +{earnedBooster.count} FREE {BOOSTER_MAP[earnedBooster.id].shortName} DROPPED!
                  </span>
                </span>
                {onOpenBoosterShop && (
                  <button
                    type="button"
                    onClick={onOpenBoosterShop}
                    className="px-2 py-0.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black uppercase text-[10px] shrink-0 cursor-pointer"
                  >
                    BOOST SHOP
                  </button>
                )}
              </motion.div>
            )}

            {/* Double-or-Nothing Gamble (Opt-in 55% win chance on Ranked Win earnings!) */}
            {won && baseCoinsAwarded > 0 && onDoubleOrNothing && (
              <div className="mb-2.5 p-2.5 arcade-chamfer-sm bg-gradient-to-r from-amber-950/75 via-yellow-950/50 to-slate-900 border border-amber-400/60 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-num font-black text-amber-300 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>
                      {gambleOutcome === null
                        ? 'DOUBLE-OR-NOTHING RISK FLIP (55% ODDS)'
                        : gambleOutcome.won
                        ? 'FLIP WON — MATCH COINS DOUBLED!'
                        : 'FLIP LOST — REMATCH TO WIN IT BACK!'}
                    </span>
                  </div>
                  <div className="text-[11px] font-num text-slate-300 truncate">
                    {gambleOutcome === null
                      ? `Risk +${baseCoinsAwarded.toLocaleString()} C to win +${(baseCoinsAwarded * 2).toLocaleString()} C!`
                      : gambleOutcome.won
                      ? `+${gambleOutcome.deltaCoins.toLocaleString()} Extra Bonus Coins Credited!`
                      : 'Banked wallet remains untouched.'}
                  </div>
                </div>
                {gambleOutcome === null ? (
                  <button
                    type="button"
                    data-testid="btn-double-or-nothing"
                    onClick={() => {
                      const out = onDoubleOrNothing(baseCoinsAwarded);
                      if (out) {
                        setGambleOutcome(out);
                        if (out.won) soundFx.playDoubleWin();
                        else soundFx.playDoubleFail();
                      }
                    }}
                    className="px-3 py-1.5 arcade-skew-cta bg-gradient-to-r from-amber-300 to-yellow-400 hover:brightness-110 text-slate-950 font-display font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer"
                  >
                    <span>2X FLIP!</span>
                  </button>
                ) : (
                  <span
                    className={`px-2 py-1 font-num font-black text-[10px] uppercase shrink-0 border ${
                      gambleOutcome.won
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                    }`}
                  >
                    {gambleOutcome.won ? 'DOUBLED!' : 'BUSTED'}
                  </span>
                )}
              </div>
            )}

            {(rewards.grinderBonusApplied || characterId === 'legoman2') && (
              <div className="mb-2.5 px-3 py-1.5 arcade-chamfer-sm bg-gradient-to-r from-red-950/90 via-blue-950/90 to-red-950/90 border border-sky-400/60 text-center text-[11px] font-num font-bold text-sky-200 tracking-wide">
                SPIDER-LEGO GRINDER: +35% RANK XP · +50% COINS
              </div>
            )}

            {/* Style Grade + Combo + Streak Strip */}
            <div className="bg-slate-950/75 arcade-chamfer-sm p-2.5 border border-slate-800/80 flex items-center justify-between text-xs font-num text-slate-400 mb-2.5 gap-2">
              <div className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Combo:</span>
                <span className="text-amber-300 font-bold">{maxCombo}</span>
              </div>
              {styleInfo && (
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Style:</span>
                  <span className="font-display font-black italic text-base leading-none" style={{ color: styleInfo.color }}>
                    {styleInfo.grade}
                  </span>
                  {styleBonusCoins > 0 && (
                    <span className="text-[10px] text-yellow-300 font-bold">+{styleBonusCoins}C</span>
                  )}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-sky-400" />
                <span>Streak:</span>
                <span className="text-sky-300 font-bold">{rewards.updatedProfile.winStreak}</span>
              </div>
            </div>

            {/* Mystery Crate Drop / Charge Progress */}
            <div className="mb-2.5 p-2.5 arcade-chamfer-sm bg-slate-900/75 border border-sky-500/40">
              <div className="flex items-center justify-between gap-2 text-[11px] font-num">
                <span className="flex items-center gap-1.5 font-bold text-sky-200">
                  <Box className="w-3.5 h-3.5 text-sky-400" />
                  {pendingCratesCount > 0 ? (
                    <strong className="text-amber-300">
                      {earnedCrate ? `${earnedCrate.toUpperCase()} CRATE DROPPED! ` : ''}
                      ({pendingCratesCount} READY)
                    </strong>
                  ) : (
                    <span>
                      Mystery Crate Charge: <strong className="text-sky-300">{crateCharge}%</strong>
                      {crateChargeGain > 0 && <span className="text-emerald-400 ml-1">(+{crateChargeGain}%)</span>}
                    </span>
                  )}
                </span>
                {pendingCratesCount > 0 && onOpenCrates && (
                  <button
                    type="button"
                    data-testid="btn-postmatch-open-crate"
                    onClick={onOpenCrates}
                    className="px-2.5 py-1 bg-sky-400 hover:bg-sky-300 text-slate-950 font-black uppercase text-[10px] cursor-pointer"
                  >
                    OPEN CRATE
                  </button>
                )}
              </div>
              {pendingCratesCount === 0 && (
                <div className="w-full h-1.5 bg-slate-950 border border-slate-800 mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-cyan-300"
                    style={{ width: `${crateCharge}%` }}
                  />
                </div>
              )}
            </div>

            {/* Next Fighter Unlock Progress / Instant Unlock CTA */}
            {nextFighterGoal && (
              <div
                className={`mb-2.5 p-2.5 arcade-chamfer-sm border ${
                  unlockedFighterId === nextFighterGoal.id
                    ? 'bg-emerald-950/60 border-emerald-400'
                    : nextFighterGoal.canAfford
                    ? 'bg-emerald-950/40 border-emerald-400/75'
                    : 'bg-slate-900/65 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-num">
                  <span className="font-bold text-slate-200 truncate flex items-center gap-1.5">
                    {unlockedFighterId === nextFighterGoal.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                    <span className="truncate">
                      {unlockedFighterId === nextFighterGoal.id
                        ? `${nextFighterGoal.name.toUpperCase()} UNLOCKED!`
                        : nextFighterGoal.canAfford
                        ? `READY TO UNLOCK: ${nextFighterGoal.name.toUpperCase()}`
                        : `NEXT UNLOCK: ${nextFighterGoal.name.toUpperCase()} (${nextFighterGoal.progressPercent}%)`}
                    </span>
                  </span>
                  {unlockedFighterId !== nextFighterGoal.id && nextFighterGoal.canAfford && onUnlockNextFighter ? (
                    <button
                      type="button"
                      data-testid="btn-postmatch-unlock-fighter"
                      onClick={() => {
                        if (onUnlockNextFighter(nextFighterGoal.id)) {
                          setUnlockedFighterId(nextFighterGoal.id);
                          soundFx.playCharacterUnlock();
                        }
                      }}
                      className="px-2.5 py-1 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black uppercase text-[10px] cursor-pointer shrink-0"
                    >
                      UNLOCK · {nextFighterGoal.price.toLocaleString()}C
                    </button>
                  ) : (
                    <span className="text-[10px] text-amber-300 font-bold shrink-0">
                      {nextFighterGoal.coinsRemaining.toLocaleString()} C LEFT
                    </span>
                  )}
                </div>
                {!nextFighterGoal.canAfford && (
                  <div className="w-full h-1.5 bg-slate-950 border border-slate-800 mt-1.5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-400"
                      style={{ width: `${nextFighterGoal.progressPercent}%` }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Skill Micro-Bonuses Breakdown */}
            {microBonuses.length > 0 && (
              <div className="mb-2.5 bg-slate-900/65 border border-amber-400/35 arcade-chamfer-sm p-2.5 space-y-1">
                <div className="text-[10px] font-num font-bold text-amber-300 uppercase tracking-wider">
                  SKILL &amp; MATCH BONUSES
                </div>
                {microBonuses.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between text-[11px] font-num"
                  >
                    <span className="text-slate-200 font-bold">{b.label}</span>
                    <span className="text-yellow-300 font-black">+{b.coins.toLocaleString()} C</span>
                  </div>
                ))}
              </div>
            )}

            {/* Fighter Mastery Gain / Level-Up */}
            {masteryXpEarned > 0 && (
              <div
                className={`mb-2.5 px-3 py-1.5 arcade-chamfer-sm border text-[11px] font-num flex items-center justify-between gap-2 ${
                  newMasteryLevel > oldMasteryLevel
                    ? 'bg-cyan-950/65 border-cyan-400/80 text-cyan-200'
                    : 'bg-slate-900/75 border-slate-800 text-slate-300'
                }`}
              >
                <span className="font-bold">
                  {newMasteryLevel > oldMasteryLevel
                    ? `MASTERY LEVEL UP! LV.${oldMasteryLevel} -> LV.${newMasteryLevel}`
                    : `FIGHTER MASTERY · LV.${newMasteryLevel}`}
                </span>
                <span className="text-cyan-300 font-black">+{masteryXpEarned} MXP</span>
              </div>
            )}

            {/* Newly Completed Quests / Trophies / Titles / Spin Token Strip */}
            {(newlyCompletedQuests.length > 0 ||
              newlyUnlockedTitles.length > 0 ||
              newlyUnlockedAchievements.length > 0 ||
              spinTokens > 0 ||
              winsTowardNextSpin > 0) && (
              <div className="mb-2.5 space-y-1.5">
                {newlyCompletedQuests.map((q) => (
                  <div
                    key={q.id}
                    className="px-3 py-1.5 arcade-chamfer-sm bg-emerald-950/60 border border-emerald-400/60 text-[11px] font-num font-bold text-emerald-200 flex items-center justify-between gap-2"
                  >
                    <span>MISSION READY: {q.title}</span>
                    <span className="text-yellow-300">+{q.rewardCoins.toLocaleString()} C</span>
                  </div>
                ))}
                {newlyUnlockedAchievements.map((a) => (
                  <div
                    key={a.id}
                    className="px-3 py-1.5 arcade-chamfer-sm bg-amber-950/60 border border-amber-400/60 text-[11px] font-num font-bold text-amber-200 flex items-center justify-between gap-2"
                  >
                    <span>TROPHY READY: {a.title}</span>
                    <span className="text-yellow-300">+{a.rewardCoins.toLocaleString()} C</span>
                  </div>
                ))}
                {newlyUnlockedTitles.map((t) => (
                  <div
                    key={t.id}
                    className="px-3 py-1.5 arcade-chamfer-sm bg-purple-950/60 border border-purple-400/60 text-[11px] font-num font-bold text-purple-200 flex items-center justify-between gap-2"
                  >
                    <span>TITLE UNLOCKED: {t.name}</span>
                    <span className="text-amber-300">CAREER</span>
                  </div>
                ))}
                <div className="px-3 py-1.5 arcade-chamfer-sm bg-slate-900/80 border border-fuchsia-500/40 text-[11px] font-num flex items-center justify-between gap-2">
                  <span className="text-fuchsia-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                    {spinTokens > 0 ? (
                      <strong>{spinTokens} SUPPLY SPIN{spinTokens > 1 ? 'S' : ''} READY!</strong>
                    ) : (
                      <span>Next Free Spin: {winsTowardNextSpin}/3 Wins</span>
                    )}
                  </span>
                  {spinTokens > 0 && onOpenWheel && (
                    <button
                      type="button"
                      onClick={onOpenWheel}
                      className="px-2 py-0.5 bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 font-black uppercase text-[10px] cursor-pointer"
                    >
                      SPIN NOW
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Near-Miss "Almost There" Pull Strip */}
            {nearMissHooks.length > 0 && (
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {nearMissHooks.slice(0, 2).map((h) => (
                  <div
                    key={h.id}
                    className="flex-1 min-w-[160px] px-2.5 py-1 arcade-chamfer-sm bg-slate-950/80 border border-slate-800 text-[10px] font-num font-bold text-center truncate"
                    style={{ color: h.accentColor }}
                  >
                    {h.label}
                  </div>
                ))}
              </div>
            )}

            {/* Rank Progress Bar */}
            <div className="bg-slate-900/50 arcade-chamfer-sm p-3 border border-slate-800 mb-3.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-1.5 font-display font-bold uppercase text-sm">
                  <span className="text-[10px] font-num bg-slate-800 px-1.5 py-0.5 text-slate-200 border border-slate-700">
                    {currentRank.icon}
                  </span>
                  <span style={{ color: currentRank.color }}>{currentRank.name}</span>
                </div>
                {nextRank ? (
                  <span className="text-[11px] font-num text-slate-400">
                    Next: <span className="text-slate-200 font-bold">{nextRank.name}</span>
                  </span>
                ) : (
                  <span className="text-[11px] font-num text-amber-400 font-bold">MAX RANK</span>
                )}
              </div>

              <div className="w-full h-2.5 bg-slate-950 overflow-hidden p-0.5 border border-slate-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300"
                />
              </div>

              <div className="flex justify-between items-center text-[10px] font-num text-slate-400 mt-1.5">
                <span>{rewards.updatedProfile.xp.toLocaleString()} XP</span>
                <span>{nextRank ? `${nextRank.requiredXp.toLocaleString()} XP` : 'Apex Level'}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-testid="btn-postmatch-play-again"
                onClick={onPlayAgain}
                className="flex-1 py-3 px-4 arcade-skew-cta bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:brightness-110 text-slate-950 font-display font-black text-base tracking-wider uppercase transition-transform shadow-lg shadow-amber-500/25 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Next Match</span>
              </button>
              <button
                type="button"
                data-testid="btn-postmatch-main-menu"
                onClick={onReturnToMenu}
                className="py-3 px-5 arcade-chamfer-sm bg-slate-800 hover:bg-slate-700 text-slate-100 font-display font-bold text-sm uppercase tracking-wider transition-colors border border-slate-700 hover:border-slate-500 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    );
  }

  const isLegoLive = isLegoThemeActive || isLegoUniverseLive();
  const waveHeadline = isLegoLive
    ? getLegoUniverseMatchHeadline(won, Boolean(rewards?.didRankUp), maxCombo)
    : getSummerWindMatchHeadline(won, Boolean(rewards?.didRankUp), maxCombo);

  return (
    <AnimatePresence>
      {isOpen && rewards && currentRank && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#060d1a]/88 backdrop-blur-sm select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className={`relative w-full max-w-md ${
              isLegoLive ? 'lego-brick-card border-[#F5CD2F]' : 'sw-ocean-glass border-2'
            } rounded-xl ${
              isLegoLive
                ? ''
                : won
                ? 'border-cyan-300/85 shadow-[0_24px_60px_-12px_rgba(34,211,238,0.45)]'
                : 'border-rose-400/75 shadow-[0_24px_60px_-12px_rgba(244,63,94,0.35)]'
            } p-4 sm:p-5 text-white max-h-[92dvh] overflow-y-auto`}
          >
            {isLegoLive && (
              <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F] -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 mb-3" />
            )}

            <DopamineBurst
              triggerKey={burstKey}
              label={
                isLegoLive
                  ? rewards.didRankUp
                    ? 'BRICK RANK UP!'
                    : won
                    ? 'LEGO UNIVERSE VICTORY!'
                    : undefined
                  : rewards.didRankUp
                  ? 'TIDAL RANK UP!'
                  : won
                  ? 'PURE WAVE VICTORY!'
                  : undefined
              }
              sublabel={won ? `+${totalCoinsAwarded.toLocaleString()} COINS` : undefined}
              particleCount={30}
              radius={160}
              accent={rewards.didRankUp || isLegoLive ? 'gold' : 'aqua'}
            />

            {/* Progression Cutscene Banner */}
            <div className={`mb-2.5 rounded-lg overflow-hidden shadow-lg ${isLegoLive ? 'border-2 border-[#09111F] bg-[#09111F]' : 'border border-cyan-300/40 bg-[#041929]'}`}>
              <canvas
                ref={cutsceneCanvasRef}
                width={400}
                height={88}
                className="w-full h-[84px] block"
                aria-label="Progression Cutscene Banner"
              />
            </div>

            {/* Outcome Header */}
            <div className="text-center pb-1.5">
              <div className={`inline-flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest mb-0.5 ${isLegoLive ? 'text-[#F5CD2F]' : 'text-cyan-200'}`}>
                {isLegoLive ? (
                  <Blocks className="w-3.5 h-3.5 text-[#F5CD2F]" />
                ) : won ? (
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <Waves className="w-3.5 h-3.5 text-rose-300" />
                )}
                <span>{waveHeadline.kicker}</span>
              </div>
              <motion.div
                initial={{ scale: 1.32, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                className={`font-display font-black italic text-4xl sm:text-5xl tracking-wide uppercase leading-none ${
                  won
                    ? isLegoLive
                      ? 'text-[#F5CD2F] drop-shadow-[0_3px_0_#09111F]'
                      : 'text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-cyan-200 to-rose-300 drop-shadow-[0_4px_18px_rgba(34,211,238,0.45)]'
                    : 'text-rose-400 drop-shadow-[0_3px_0_#09111F]'
                }`}
              >
                {waveHeadline.headline}
              </motion.div>
              <p className={`text-xs font-num mt-1 ${isLegoLive ? 'text-amber-100/85' : 'text-cyan-200/80'}`}>
                VS <span className="text-white font-bold">{opponentName}</span>
                {opponentRank ? ` · ${opponentRank.name}` : ''}
              </p>
            </div>

            {/* Streak Shield / 2x Fever Status */}
            {(streakSavedByShield || earnedStreakShield || usedCoinFever) && (
              <div className="my-2 space-y-1.5">
                {streakSavedByShield && (
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-300 text-emerald-100 text-[11px] font-num font-bold flex items-center justify-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-300" />
                    <span>STREAK SHIELD ACTIVATED — WIN STREAK SAVED!</span>
                  </div>
                )}
                {earnedStreakShield && (
                  <div className="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-300 text-cyan-100 text-[11px] font-num font-bold flex items-center justify-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cyan-300" />
                    <span>+1 STREAK SHIELD EARNED FOR 4-WIN STREAK!</span>
                  </div>
                )}
                {usedCoinFever && (
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-300 text-amber-100 text-[11px] font-num font-bold flex items-center justify-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-300" />
                    <span>2X COIN FEVER APPLIED TO THIS MATCH!</span>
                  </div>
                )}
              </div>
            )}

            {/* Rank Up / Derank */}
            {rewards.didRankUp && (
              <div className="my-2.5 p-2.5 rounded-xl bg-gradient-to-r from-amber-400/25 via-cyan-400/20 to-amber-400/25 border border-amber-300/80 text-center">
                <span className="text-[11px] font-display font-black tracking-widest text-amber-200 uppercase flex items-center justify-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  RANK UP PROMOTION
                </span>
                <div className="text-lg font-display font-black text-white flex items-center justify-center gap-2 mt-0.5 uppercase">
                  <span className="text-xs font-num rounded bg-amber-400/25 px-1.5 py-0.5 border border-amber-300/50 text-amber-200">
                    {currentRank.icon}
                  </span>
                  <span style={{ color: currentRank.color }}>{currentRank.name}</span>
                </div>
              </div>
            )}

            {rewards.didDerank && (
              <div className="my-2.5 p-2.5 rounded-xl bg-gradient-to-r from-rose-950/90 via-rose-900/70 to-rose-950/90 border border-rose-400/80 text-center">
                <span className="text-[11px] font-display font-black tracking-widest text-rose-300 uppercase flex items-center justify-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5" />
                  RANK DEMOTION
                </span>
                <div className="text-lg font-display font-black text-white flex items-center justify-center gap-2 mt-0.5 uppercase">
                  <span className="text-xs font-num rounded bg-rose-500/20 px-1.5 py-0.5 border border-rose-400/40 text-rose-200">
                    {currentRank.icon}
                  </span>
                  <span style={{ color: currentRank.color }}>{currentRank.name}</span>
                </div>
              </div>
            )}

            {/* Animated Rolling Rewards Grid */}
            <div className="grid grid-cols-2 gap-2.5 my-2.5">
              <div className={`${isLegoLive ? 'lego-brick-dark rounded-lg' : 'bg-[#041d30]/90 border border-cyan-300/30 rounded-xl'} p-2.5 text-center`}>
                <div className={`text-[10px] font-num uppercase tracking-wider flex items-center justify-center gap-1 ${isLegoLive ? 'text-slate-200' : 'text-cyan-200/80'}`}>
                  <Zap className="w-3 h-3 text-sky-300" />
                  <span>{rewards.xpEarned >= 0 ? 'XP Earned' : 'XP Loss'}</span>
                </div>
                <div
                  className={`text-2xl font-num font-black mt-0.5 ${
                    rewards.xpEarned >= 0 ? 'text-sky-300' : 'text-rose-300'
                  }`}
                >
                  {animatedXp >= 0 ? `+${animatedXp}` : animatedXp}{' '}
                  <span className="text-xs text-sky-200/80">XP</span>
                </div>
              </div>

              <div className={`${isLegoLive ? 'lego-brick-dark rounded-lg border-[#F5CD2F]' : 'bg-[#041d30]/90 border border-amber-300/40 rounded-xl'} p-2.5 text-center`}>
                <div className={`text-[10px] font-num uppercase tracking-wider flex items-center justify-center gap-1 ${isLegoLive ? 'text-amber-100' : 'text-cyan-200/80'}`}>
                  <Coins className="w-3 h-3 text-[#F5CD2F]" />
                  <span>Coins Earned</span>
                </div>
                <div className="text-2xl font-num font-black text-[#F5CD2F] mt-0.5 tabular-nums">
                  +{animatedCoins.toLocaleString()} <span className="text-xs text-amber-200">C</span>
                </div>
              </div>
            </div>

            {(purpleShardsEarned > 0 || diamondShardsEarned > 0 || blueprintDroppedId) && (
              <div
                data-testid="postmatch-shards-earned"
                className="mb-2.5 p-2.5 rounded-xl bg-gradient-to-r from-purple-950/75 via-[#041d30] to-sky-950/75 border border-purple-300/55 flex items-center justify-between gap-2 text-[11px] font-num"
              >
                <div className="flex items-center gap-3 flex-wrap">
                  {purpleShardsEarned > 0 && (
                    <span className="font-black text-purple-200 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                      +{purpleShardsEarned} PURPLE ({totalPurpleShards}
                      {!builderUnlocked ? `/${BUILDER_UNLOCK_PURPLE_SHARDS}` : ''})
                    </span>
                  )}
                  {diamondShardsEarned > 0 && (
                    <span className="font-black text-sky-200 flex items-center gap-1">
                      <Gem className="w-3.5 h-3.5 text-sky-300" />
                      +{diamondShardsEarned} DIAMOND ({totalDiamondShards})
                    </span>
                  )}
                  {blueprintDroppedId && (
                    <span
                      data-testid="postmatch-blueprint-drop"
                      className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/60 text-amber-200 font-black text-[10px] uppercase flex items-center gap-1"
                      title={BUILDER_CHAPTER_BADGE}
                    >
                      <Unlock className="w-3 h-3 text-amber-300" />
                      +PIECE: {PLAYABLE_CHARACTERS[blueprintDroppedId]?.name ?? blueprintDroppedId}
                    </span>
                  )}
                </div>
                {onOpenBuilder && (!builderUnlocked ? totalPurpleShards >= BUILDER_UNLOCK_PURPLE_SHARDS : true) && (
                  <button
                    type="button"
                    onClick={onOpenBuilder}
                    className="px-2.5 py-1 rounded-lg bg-purple-300 hover:bg-purple-200 text-slate-950 font-black uppercase text-[10px] cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>{builderUnlocked ? 'BUILDER (CH.1)' : 'UNLOCK FORGE'}</span>
                  </button>
                )}
              </div>
            )}

            {(piggyCoinsAdded > 0 || scratchTicketsEarned > 0 || orbsCollectedInMatch > 0 || newlyReadyBounties.length > 0) && (
              <div
                data-testid="postmatch-arcade-vault"
                className="mb-2.5 p-2.5 rounded-xl bg-gradient-to-r from-amber-950/75 via-[#041d30] to-orange-950/75 border border-amber-300/65 flex items-center justify-between gap-2 text-[11px] font-num"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  {piggyCoinsAdded > 0 && (
                    <span className="font-black text-amber-300 tabular-nums">
                      VAULT +{piggyCoinsAdded.toLocaleString()} C{piggyShardsAdded > 0 ? ` · +${piggyShardsAdded}P` : ''}
                    </span>
                  )}
                  {scratchTicketsEarned > 0 && (
                    <span className="font-black text-yellow-200">+{scratchTicketsEarned} SCRATCH TICKET!</span>
                  )}
                  {orbsCollectedInMatch > 0 && (
                    <span className="font-bold text-cyan-200">{orbsCollectedInMatch} ORB{orbsCollectedInMatch > 1 ? 'S' : ''} POPPED</span>
                  )}
                  {newlyReadyBounties.length > 0 && (
                    <span className="font-black text-emerald-300">{newlyReadyBounties.length} BOUNTY READY!</span>
                  )}
                </div>
                {onOpenArcade && (
                  <button
                    type="button"
                    data-testid="btn-postmatch-open-arcade"
                    onClick={onOpenArcade}
                    className="px-2.5 py-1 rounded-lg bg-amber-300 hover:bg-amber-200 text-slate-950 font-black uppercase text-[10px] cursor-pointer shrink-0"
                  >
                    OPEN ARCADE
                  </button>
                )}
              </div>
            )}

            {/* Animated Booster Overdrive Surge Breakdown */}
            {boosterPayout && boosterExtraCoins > 0 && (
              <motion.div
                data-testid="postmatch-booster-surge"
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25, delay: 0.1 }}
                className="relative overflow-hidden mb-2.5 p-3 rounded-xl bg-gradient-to-br from-cyan-900/75 via-[#062d48] to-amber-900/60 border border-amber-300/70 shadow-lg"
              >
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <div className="w-28 h-full bg-gradient-to-r from-transparent via-white/15 to-transparent sw-gleam" />
                </div>
                <div className="relative flex items-center justify-between gap-2 pb-1.5 border-b border-cyan-300/25">
                  <span className="text-[11px] font-display font-black italic uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-300" />
                    <span>BOOSTER OVERDRIVE SURGE</span>
                  </span>
                  <span className="text-xs font-num font-black text-amber-300 tabular-nums">
                    {boosterPayout.totalMultiplier}X · +{boosterExtraCoins.toLocaleString()} C
                  </span>
                </div>
                <div className="relative mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-num font-black uppercase">
                  {boosterPayout.activeBoosterIds.map((bid, idx) => {
                    const def = BOOSTER_MAP[bid];
                    return (
                      <React.Fragment key={bid}>
                        {idx > 0 && <span className="text-cyan-400/50">·</span>}
                        <span style={{ color: def.color }}>{def.shortName}</span>
                      </React.Fragment>
                    );
                  })}
                </div>
                <div className="relative mt-2 space-y-0.5 text-[10px] font-num tabular-nums">
                  {boosterPayout.multiplierCoins > 0 && (
                    <div className="flex justify-between text-cyan-100">
                      <span>Multiplier Surge ({boosterPayout.totalMultiplier}x)</span>
                      <span className="text-amber-300 font-bold">+{boosterPayout.multiplierCoins.toLocaleString()} C</span>
                    </div>
                  )}
                  {boosterPayout.flatBonusCoins > 0 && (
                    <div className="flex justify-between text-cyan-100">
                      <span>{won ? 'Victory Surge Bonus' : 'Salvage Surge Bonus'}</span>
                      <span className="text-emerald-300 font-bold">+{boosterPayout.flatBonusCoins.toLocaleString()} C</span>
                    </div>
                  )}
                  {boosterPayout.comboHitCoins > 0 && (
                    <div className="flex justify-between text-cyan-100">
                      <span>Combo Jackpot ({maxCombo} Hits)</span>
                      <span className="text-cyan-300 font-bold">+{boosterPayout.comboHitCoins.toLocaleString()} C</span>
                    </div>
                  )}
                  {boosterPayout.crateChargeMultiplier > 1 && (
                    <div className="flex justify-between text-emerald-300 font-bold">
                      <span>Crate Magnet Boost</span>
                      <span>x{boosterPayout.crateChargeMultiplier} CHARGE</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Free Match Booster Drop Banner */}
            {earnedBooster && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-2.5 px-3 py-2 rounded-xl bg-emerald-950/65 border border-emerald-300/75 flex items-center justify-between gap-2 text-[11px] font-num"
              >
                <span className="font-black text-emerald-100 flex items-center gap-1.5 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">
                    +{earnedBooster.count} FREE {BOOSTER_MAP[earnedBooster.id].shortName} DROPPED!
                  </span>
                </span>
                {onOpenBoosterShop && (
                  <button
                    type="button"
                    onClick={onOpenBoosterShop}
                    className="px-2 py-0.5 rounded-lg bg-amber-300 hover:bg-amber-200 text-slate-950 font-black uppercase text-[10px] shrink-0 cursor-pointer"
                  >
                    BOOST SHOP
                  </button>
                )}
              </motion.div>
            )}

            {/* Double-or-Nothing Gamble */}
            {won && baseCoinsAwarded > 0 && onDoubleOrNothing && (
              <div className="mb-2.5 p-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-rose-500/15 to-cyan-500/20 border border-amber-300/65 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-num font-black text-amber-200 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>
                      {gambleOutcome === null
                        ? 'DOUBLE-OR-NOTHING RISK FLIP (55% ODDS)'
                        : gambleOutcome.won
                        ? 'FLIP WON — MATCH COINS DOUBLED!'
                        : 'FLIP LOST — REMATCH TO WIN IT BACK!'}
                    </span>
                  </div>
                  <div className="text-[11px] font-num text-cyan-100/90 truncate">
                    {gambleOutcome === null
                      ? `Risk +${baseCoinsAwarded.toLocaleString()} C to win +${(baseCoinsAwarded * 2).toLocaleString()} C!`
                      : gambleOutcome.won
                      ? `+${gambleOutcome.deltaCoins.toLocaleString()} Extra Bonus Coins Credited!`
                      : 'Banked wallet remains untouched.'}
                  </div>
                </div>
                {gambleOutcome === null ? (
                  <button
                    type="button"
                    data-testid="btn-double-or-nothing"
                    onClick={() => {
                      const out = onDoubleOrNothing(baseCoinsAwarded);
                      if (out) {
                        setGambleOutcome(out);
                        if (out.won) {
                          setBurstKey((k) => k + 1);
                          soundFx.playDoubleWin();
                        } else {
                          soundFx.playDoubleFail();
                        }
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl sw-wave-cta font-display font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer"
                  >
                    <span>2X FLIP!</span>
                  </button>
                ) : (
                  <span
                    className={`px-2 py-1 rounded-lg font-num font-black text-[10px] uppercase shrink-0 border ${
                      gambleOutcome.won
                        ? 'bg-emerald-500/25 border-emerald-300 text-emerald-200'
                        : 'bg-rose-500/25 border-rose-400/60 text-rose-200'
                    }`}
                  >
                    {gambleOutcome.won ? 'DOUBLED!' : 'BUSTED'}
                  </span>
                )}
              </div>
            )}

            {(rewards.grinderBonusApplied || characterId === 'legoman2') && (
              <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-950/90 via-blue-950/90 to-cyan-950/90 border border-cyan-300/60 text-center text-[11px] font-num font-bold text-cyan-100 tracking-wide">
                SPIDER-LEGO GRINDER: +35% RANK XP · +50% COINS
              </div>
            )}

            {/* Style Grade + Combo + Streak Strip */}
            <div className="bg-[#041d30]/90 rounded-xl p-2.5 border border-cyan-300/25 flex items-center justify-between text-xs font-num text-cyan-200/80 mb-2.5 gap-2">
              <div className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                <span>Combo:</span>
                <span className="text-amber-200 font-bold">{maxCombo}</span>
              </div>
              {styleInfo && (
                <div className="flex items-center gap-1.5">
                  <span className="text-cyan-200/80">Style:</span>
                  <span className="font-display font-black italic text-base leading-none" style={{ color: styleInfo.color }}>
                    {styleInfo.grade}
                  </span>
                  {styleBonusCoins > 0 && (
                    <span className="text-[10px] text-amber-300 font-bold">+{styleBonusCoins}C</span>
                  )}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-cyan-300" />
                <span>Streak:</span>
                <span className="text-cyan-200 font-bold">{rewards.updatedProfile.winStreak}</span>
              </div>
            </div>

            {/* Mystery Crate Drop / Charge Progress */}
            <div className="mb-2.5 p-2.5 rounded-xl bg-[#041d30]/90 border border-cyan-300/40">
              <div className="flex items-center justify-between gap-2 text-[11px] font-num">
                <span className="flex items-center gap-1.5 font-bold text-cyan-100">
                  <Box className="w-3.5 h-3.5 text-cyan-300" />
                  {pendingCratesCount > 0 ? (
                    <strong className="text-amber-300">
                      {earnedCrate ? `${earnedCrate.toUpperCase()} CRATE DROPPED! ` : ''}
                      ({pendingCratesCount} READY)
                    </strong>
                  ) : (
                    <span>
                      Mystery Crate Charge: <strong className="text-cyan-200">{crateCharge}%</strong>
                      {crateChargeGain > 0 && <span className="text-emerald-300 ml-1">(+{crateChargeGain}%)</span>}
                    </span>
                  )}
                </span>
                {pendingCratesCount > 0 && onOpenCrates && (
                  <button
                    type="button"
                    data-testid="btn-postmatch-open-crate"
                    onClick={onOpenCrates}
                    className="px-2.5 py-1 rounded-lg bg-cyan-300 hover:bg-cyan-200 text-slate-950 font-black uppercase text-[10px] cursor-pointer"
                  >
                    OPEN CRATE
                  </button>
                )}
              </div>
              {pendingCratesCount === 0 && (
                <div className="w-full h-1.5 rounded-full bg-[#02121f] border border-cyan-300/20 mt-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-300"
                    style={{ width: `${crateCharge}%` }}
                  />
                </div>
              )}
            </div>

            {/* Next Fighter Unlock Progress / Instant Unlock CTA */}
            {nextFighterGoal && (
              <div
                className={`mb-2.5 p-2.5 rounded-xl border ${
                  unlockedFighterId === nextFighterGoal.id
                    ? 'bg-emerald-950/60 border-emerald-300'
                    : nextFighterGoal.canAfford
                    ? 'bg-emerald-950/40 border-emerald-300/75'
                    : 'bg-[#041d30]/90 border-cyan-300/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-num">
                  <span className="font-bold text-cyan-50 truncate flex items-center gap-1.5">
                    {unlockedFighterId === nextFighterGoal.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    )}
                    <span className="truncate">
                      {unlockedFighterId === nextFighterGoal.id
                        ? `${nextFighterGoal.name.toUpperCase()} UNLOCKED!`
                        : nextFighterGoal.canAfford
                        ? `READY TO UNLOCK: ${nextFighterGoal.name.toUpperCase()}`
                        : `NEXT UNLOCK: ${nextFighterGoal.name.toUpperCase()} (${nextFighterGoal.progressPercent}%)`}
                    </span>
                  </span>
                  {unlockedFighterId !== nextFighterGoal.id && nextFighterGoal.canAfford && onUnlockNextFighter ? (
                    <button
                      type="button"
                      data-testid="btn-postmatch-unlock-fighter"
                      onClick={() => {
                        if (onUnlockNextFighter(nextFighterGoal.id)) {
                          setUnlockedFighterId(nextFighterGoal.id);
                          setBurstKey((k) => k + 1);
                          soundFx.playCharacterUnlock();
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-300 hover:bg-emerald-200 text-slate-950 font-black uppercase text-[10px] cursor-pointer shrink-0"
                    >
                      UNLOCK · {nextFighterGoal.price.toLocaleString()}C
                    </button>
                  ) : (
                    <span className="text-[10px] text-amber-300 font-bold shrink-0">
                      {nextFighterGoal.coinsRemaining.toLocaleString()} C LEFT
                    </span>
                  )}
                </div>
                {!nextFighterGoal.canAfford && (
                  <div className="w-full h-1.5 rounded-full bg-[#02121f] border border-cyan-300/20 mt-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300"
                      style={{ width: `${nextFighterGoal.progressPercent}%` }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Skill Micro-Bonuses Breakdown */}
            {microBonuses.length > 0 && (
              <div className="mb-2.5 bg-[#041d30]/90 border border-amber-300/35 rounded-xl p-2.5 space-y-1">
                <div className="text-[10px] font-num font-bold text-amber-300 uppercase tracking-wider">
                  SKILL &amp; MATCH BONUSES
                </div>
                {microBonuses.map((b) => (
                  <div key={b.id} className="flex items-center justify-between text-[11px] font-num">
                    <span className="text-cyan-50 font-bold">{b.label}</span>
                    <span className="text-amber-300 font-black">+{b.coins.toLocaleString()} C</span>
                  </div>
                ))}
              </div>
            )}

            {/* Fighter Mastery Gain / Level-Up */}
            {masteryXpEarned > 0 && (
              <div
                className={`mb-2.5 px-3 py-1.5 rounded-xl border text-[11px] font-num flex items-center justify-between gap-2 ${
                  newMasteryLevel > oldMasteryLevel
                    ? 'bg-cyan-950/75 border-cyan-300 text-cyan-100'
                    : 'bg-[#041d30]/90 border-cyan-300/25 text-cyan-100'
                }`}
              >
                <span className="font-bold">
                  {newMasteryLevel > oldMasteryLevel
                    ? `MASTERY LEVEL UP! LV.${oldMasteryLevel} -> LV.${newMasteryLevel}`
                    : `FIGHTER MASTERY · LV.${newMasteryLevel}`}
                </span>
                <span className="text-cyan-200 font-black">+{masteryXpEarned} MXP</span>
              </div>
            )}

            {/* Newly Completed Quests / Trophies / Titles / Spin Token Strip */}
            {(newlyCompletedQuests.length > 0 ||
              newlyUnlockedTitles.length > 0 ||
              newlyUnlockedAchievements.length > 0 ||
              spinTokens > 0 ||
              winsTowardNextSpin > 0) && (
              <div className="mb-2.5 space-y-1.5">
                {newlyCompletedQuests.map((q) => (
                  <div
                    key={q.id}
                    className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-300/60 text-[11px] font-num font-bold text-emerald-100 flex items-center justify-between gap-2"
                  >
                    <span>MISSION READY: {q.title}</span>
                    <span className="text-amber-300">+{q.rewardCoins.toLocaleString()} C</span>
                  </div>
                ))}
                {newlyUnlockedAchievements.map((a) => (
                  <div
                    key={a.id}
                    className="px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-300/60 text-[11px] font-num font-bold text-amber-100 flex items-center justify-between gap-2"
                  >
                    <span>TROPHY READY: {a.title}</span>
                    <span className="text-amber-300">+{a.rewardCoins.toLocaleString()} C</span>
                  </div>
                ))}
                {newlyUnlockedTitles.map((t) => (
                  <div
                    key={t.id}
                    className="px-3 py-1.5 rounded-xl bg-cyan-950/70 border border-cyan-300/60 text-[11px] font-num font-bold text-cyan-100 flex items-center justify-between gap-2"
                  >
                    <span>TITLE UNLOCKED: {t.name}</span>
                    <span className="text-amber-300">CAREER</span>
                  </div>
                ))}
                <div className="px-3 py-1.5 rounded-xl bg-[#041d30]/90 border border-rose-400/45 text-[11px] font-num flex items-center justify-between gap-2">
                  <span className="text-rose-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-300" />
                    {spinTokens > 0 ? (
                      <strong>{spinTokens} SUPPLY SPIN{spinTokens > 1 ? 'S' : ''} READY!</strong>
                    ) : (
                      <span>Next Free Spin: {winsTowardNextSpin}/3 Wins</span>
                    )}
                  </span>
                  {spinTokens > 0 && onOpenWheel && (
                    <button
                      type="button"
                      onClick={onOpenWheel}
                      className="px-2 py-0.5 rounded-lg bg-rose-400 hover:bg-rose-300 text-slate-950 font-black uppercase text-[10px] cursor-pointer"
                    >
                      SPIN NOW
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Near-Miss "Almost There" Pull Strip */}
            {nearMissHooks.length > 0 && (
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {nearMissHooks.slice(0, 2).map((h) => (
                  <div
                    key={h.id}
                    className="flex-1 min-w-[160px] px-2.5 py-1 rounded-lg bg-[#041d30]/90 border border-cyan-300/25 text-[10px] font-num font-bold text-center truncate"
                    style={{ color: h.accentColor }}
                  >
                    {h.label}
                  </div>
                ))}
              </div>
            )}

            {/* Rank Progress Bar */}
            <div className="bg-[#041d30]/90 rounded-xl p-3 border border-cyan-300/25 mb-3.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-1.5 font-display font-bold uppercase text-sm">
                  <span className="text-[10px] font-num rounded bg-[#02121f] px-1.5 py-0.5 text-cyan-100 border border-cyan-300/30">
                    {currentRank.icon}
                  </span>
                  <span style={{ color: currentRank.color }}>{currentRank.name}</span>
                </div>
                {nextRank ? (
                  <span className="text-[11px] font-num text-cyan-200/80">
                    Next: <span className="text-white font-bold">{nextRank.name}</span>
                  </span>
                ) : (
                  <span className="text-[11px] font-num text-amber-300 font-bold">MAX RANK</span>
                )}
              </div>

              <div className="w-full h-2.5 rounded-full bg-[#02121f] overflow-hidden p-0.5 border border-cyan-300/25">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-300 to-rose-400"
                />
              </div>

              <div className="flex justify-between items-center text-[10px] font-num text-cyan-200/80 mt-1.5">
                <span>{rewards.updatedProfile.xp.toLocaleString()} XP</span>
                <span>{nextRank ? `${nextRank.requiredXp.toLocaleString()} XP` : 'Apex Level'}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-testid="btn-postmatch-play-again"
                onClick={onPlayAgain}
                className={`flex-1 py-3 px-4 font-display font-black text-base tracking-wider uppercase cursor-pointer flex items-center justify-center gap-2 ${
                  isLegoLive ? 'rounded-lg lego-cta-brick' : 'rounded-xl sw-wave-cta'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Next Match</span>
              </button>
              <button
                type="button"
                data-testid="btn-postmatch-main-menu"
                onClick={onReturnToMenu}
                className={`py-3 px-5 font-display font-bold text-sm uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  isLegoLive
                    ? 'rounded-lg lego-brick-dark text-white hover:border-[#F5CD2F]'
                    : 'rounded-xl bg-[#041d30] hover:bg-[#062d48] text-cyan-100 border border-cyan-300/35 hover:border-cyan-200'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
