/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  Blocks,
  Check,
  Coins,
  Crown,
  Flame,
  Gift,
  Lock,
  Sparkles,
  Sun,
  Swords,
  Target,
  Trophy,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  AchievementDefinition,
  COMBAT_TITLES,
  DAILY_LOGIN_REWARDS,
  DailyLoginDayReward,
  DailyQuest,
  RetentionState,
  canClaimDailyLogin,
  getEquippedTitle,
  getFighterMasteryProgress,
  getLocalDateKey,
  getNextLoginDayIndex,
} from '../game/retention';
import { PLAYABLE_CHARACTERS, CharacterId } from '../game/characters';
import { isSummerWindActive } from '../game/summerWindEvent';
import { isLegoUniverseLive, LEGO_EVENT_SEASON_LABEL } from '../game/legoUniverseEvent';
import { DopamineBurst } from './DopamineBurst';

interface DailyRewardsHubModalProps {
  isOpen: boolean;
  initialTab?: 'missions' | 'career' | 'achievements';
  retention: RetentionState;
  winStreak: number;
  rightDeadZonePx?: number;
  onClose: () => void;
  onClaimDailyLogin: () => DailyLoginDayReward | null;
  onClaimQuest: (questId: string) => DailyQuest | null;
  onClaimAchievement?: (achievementId: string) => AchievementDefinition | null;
  onEquipTitle: (titleId: string) => void;
  onToggleMasteryAura?: () => void;
  onOpenWheel?: () => void;
}

export const DailyRewardsHubModal: React.FC<DailyRewardsHubModalProps> = ({
  isOpen,
  initialTab = 'missions',
  retention,
  winStreak,
  rightDeadZonePx = 0,
  onClose,
  onClaimDailyLogin,
  onClaimQuest,
  onClaimAchievement,
  onEquipTitle,
  onToggleMasteryAura,
  onOpenWheel,
}) => {
  const [tab, setTab] = useState<'missions' | 'career' | 'achievements'>(initialTab);
  const [claimBanner, setClaimBanner] = useState<string | null>(null);
  const [claimBurstKey, setClaimBurstKey] = useState(0);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setClaimBanner(null);
      setClaimBurstKey(0);
    }
  }, [isOpen, initialTab]);

  const dateKey = getLocalDateKey();
  const canClaimLogin = canClaimDailyLogin(retention, dateKey);
  const nextLoginDay = getNextLoginDayIndex(retention);
  const tomorrowDay = (nextLoginDay % 7) + 1;
  const tomorrowReward = DAILY_LOGIN_REWARDS[tomorrowDay - 1] || DAILY_LOGIN_REWARDS[0];
  const equippedTitle = getEquippedTitle(retention);

  const claimableAchievementsCount = ACHIEVEMENTS.filter(
    (a) => !retention.claimedAchievements.includes(a.id) && a.getValue(retention) >= a.target
  ).length;

  const topMasteryEntries = Object.entries(retention.fighterMasteryXp || {})
    .filter(([, xp]) => xp > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const favCharEntry = Object.entries(retention.career.charPlays).sort((a, b) => b[1] - a[1])[0];
  const favCharName = favCharEntry
    ? PLAYABLE_CHARACTERS[favCharEntry[0] as CharacterId]?.name || favCharEntry[0]
    : 'None Yet';
  const winRate =
    retention.career.totalMatches > 0
      ? Math.round((retention.career.totalWins / retention.career.totalMatches) * 100)
      : 0;

  if (!isSummerWindActive()) {
    return (
      <AnimatePresence>
        {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/88 select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rewards-hub-title"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative w-full max-w-2xl bg-[#0a0d16] border-2 border-amber-400/65 arcade-chamfer p-4 sm:p-6 shadow-2xl text-white max-h-[88dvh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Missions and Career Hub"
              className="absolute top-4 right-4 w-8 h-8 arcade-chamfer-sm bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center justify-between gap-3 pr-10 pb-3.5 border-b border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 arcade-chamfer-sm bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center text-slate-950 shrink-0 shadow-lg shadow-amber-500/20">
                  {tab === 'missions' ? (
                    <Target className="w-5 h-5" />
                  ) : tab === 'achievements' ? (
                    <Award className="w-5 h-5" />
                  ) : (
                    <Crown className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2
                    id="rewards-hub-title"
                    className="font-display font-black italic text-xl sm:text-2xl uppercase tracking-wide text-white leading-none truncate"
                  >
                    {tab === 'missions'
                      ? 'DAILY MISSIONS & LOGIN STREAK'
                      : tab === 'achievements'
                      ? 'MILESTONE TROPHIES & BOUNTIES'
                      : 'COMBAT CAREER & FIGHTER MASTERY'}
                  </h2>
                  <p className="text-[11px] font-num text-slate-400 mt-1 truncate">
                    TITLE:{' '}
                    <span className="font-bold" style={{ color: equippedTitle.color }}>
                      {equippedTitle.name}
                    </span>{' '}
                    · SPIN TOKENS:{' '}
                    <span className="text-amber-300 font-bold">{retention.spinTokens}</span>
                    {retention.activeNemesis ? (
                      <>
                        {' · '}
                        <span className="text-rose-400 font-bold">
                          NEMESIS: {retention.activeNemesis.name}
                        </span>
                      </>
                    ) : null}
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1.5 sm:gap-2 my-3.5 flex-wrap">
              <button
                type="button"
                onClick={() => setTab('missions')}
                className={`px-3 sm:px-4 py-2 arcade-chamfer-sm font-display font-black text-xs sm:text-sm uppercase tracking-wider border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  tab === 'missions'
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Missions</span>
              </button>
              <button
                type="button"
                data-testid="tab-achievements"
                onClick={() => setTab('achievements')}
                className={`px-3 sm:px-4 py-2 arcade-chamfer-sm font-display font-black text-xs sm:text-sm uppercase tracking-wider border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  tab === 'achievements'
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Trophies</span>
                {claimableAchievementsCount > 0 && (
                  <span className="px-1 py-0.5 bg-emerald-400 text-slate-950 font-num font-black text-[9px] leading-none">
                    {claimableAchievementsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('career')}
                className={`px-3 sm:px-4 py-2 arcade-chamfer-sm font-display font-black text-xs sm:text-sm uppercase tracking-wider border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  tab === 'career'
                    ? 'bg-sky-400 text-slate-950 border-sky-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Career &amp; Mastery</span>
              </button>
              {onOpenWheel && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWheel();
                  }}
                  className="ml-auto px-3 py-2 arcade-skew-cta bg-gradient-to-r from-fuchsia-500 to-amber-400 text-slate-950 font-display font-black text-xs sm:text-sm uppercase tracking-wider cursor-pointer hover:brightness-110 transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Supply Spin ({retention.spinTokens})</span>
                </button>
              )}
            </div>

            {/* Instant Reward Feedback Banner */}
            <AnimatePresence>
              {claimBanner && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="mb-3 px-3.5 py-2 arcade-chamfer-sm bg-emerald-500/20 border border-emerald-400/70 text-emerald-200 font-num text-xs font-bold flex items-center gap-2"
                >
                  <Coins className="w-4 h-4 text-yellow-300 shrink-0" />
                  <span>{claimBanner}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {tab === 'missions' ? (
              <div className="space-y-4">
                {/* 7-Day Daily Supply Streak */}
                <section className="bg-[#070a12] border border-slate-800 arcade-chamfer-sm p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                      <div>
                        <div className="text-[10px] font-num font-bold text-amber-300 uppercase tracking-widest flex items-center gap-1.5">
                          <Flame className="w-3.5 h-3.5 text-orange-400" />
                          <span>7-DAY LOGIN SUPPLY TRACK</span>
                        </div>
                        <p className="text-[11px] font-body text-slate-400 mt-0.5">
                          {canClaimLogin
                            ? 'Claim today’s supply drop & come back daily to reach Day 7 Mega Drop.'
                            : `Tomorrow (Day ${tomorrowDay}): +${tomorrowReward.label} ready at midnight!`}
                        </p>
                      </div>
                    {canClaimLogin ? (
                      <button
                        type="button"
                        data-testid="btn-claim-daily-login"
                        onClick={() => {
                          const reward = onClaimDailyLogin();
                          if (reward) {
                            setClaimBanner(`DAY ${reward.day} CLAIMED: +${reward.coins.toLocaleString()} COINS${reward.spinTokens > 0 ? ` + ${reward.spinTokens} SPIN` : ''}!`);
                          }
                        }}
                        className="px-4 py-2 arcade-skew-cta bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-500 text-slate-950 font-display font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-amber-500/25 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                      >
                        <span>Claim Day {nextLoginDay}</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 arcade-chamfer-sm bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-num text-[11px] font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> TODAY CLAIMED
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {DAILY_LOGIN_REWARDS.map((d) => {
                      const claimedCount = retention.loginStreak;
                      const isClaimed = d.day <= claimedCount && (!canClaimLogin || d.day < nextLoginDay);
                      const isReadyToday = canClaimLogin && d.day === nextLoginDay;
                      return (
                        <div
                          key={d.day}
                          className={`p-2 arcade-chamfer-sm border text-center transition-colors ${
                            isReadyToday
                              ? 'bg-amber-500/20 border-amber-400 shadow-md shadow-amber-500/20'
                              : isClaimed
                              ? 'bg-emerald-950/45 border-emerald-500/45 opacity-85'
                              : 'bg-slate-900/70 border-slate-800'
                          }`}
                        >
                          <div className="text-[9px] font-num font-bold text-slate-400 uppercase">
                            DAY {d.day}
                          </div>
                          <div
                            className={`text-[11px] font-num font-black mt-1 leading-tight ${
                              isReadyToday
                                ? 'text-amber-300'
                                : isClaimed
                                ? 'text-emerald-300'
                                : 'text-slate-200'
                            }`}
                          >
                            {d.coins.toLocaleString()} C
                          </div>
                          {d.spinTokens > 0 && (
                            <div className="text-[9px] font-num font-bold text-fuchsia-300 mt-0.5">
                              +{d.spinTokens} SPIN
                            </div>
                          )}
                          {isClaimed && (
                            <div className="text-[9px] font-num text-emerald-400 font-bold mt-0.5">
                              DONE
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Rotating Daily Missions */}
                <section className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-num text-slate-400">
                    <span className="uppercase tracking-widest font-bold text-sky-300">
                      TODAY&apos;S COMBAT MISSIONS ({retention.quests.filter((q) => q.claimed).length}/{retention.quests.length})
                    </span>
                    <span>RESETS DAILY</span>
                  </div>

                  {retention.quests.map((q) => {
                    const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
                    const isComplete = q.progress >= q.target;
                    return (
                      <div
                        key={q.id}
                        className={`p-3 arcade-chamfer-sm border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          q.claimed
                            ? 'bg-slate-950/60 border-slate-800/70 opacity-65'
                            : isComplete
                            ? 'bg-emerald-950/25 border-emerald-400/70'
                            : 'bg-[#070a12] border-slate-800'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-black text-base uppercase tracking-wide text-white">
                              {q.title}
                            </span>
                            <span className="text-[10px] font-num font-bold text-yellow-300">
                              +{q.rewardCoins.toLocaleString()} C
                            </span>
                            {q.rewardXp > 0 && (
                              <span className="text-[10px] font-num font-bold text-sky-300">
                                +{q.rewardXp} XP
                              </span>
                            )}
                            {q.rewardSpins > 0 && (
                              <span className="text-[10px] font-num font-bold text-fuchsia-300">
                                +{q.rewardSpins} SPIN
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-body text-slate-400 mt-0.5">{q.description}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <div className="flex-1 h-2 bg-slate-900 border border-slate-800 overflow-hidden">
                              <div
                                className={`h-full transition-[width] duration-300 ${
                                  isComplete ? 'bg-emerald-400' : 'bg-amber-400'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-num font-bold text-slate-300 shrink-0">
                              {q.progress.toLocaleString()} / {q.target.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {q.claimed ? (
                            <span className="px-3 py-1.5 arcade-chamfer-sm bg-slate-900 border border-slate-700 text-slate-400 font-num text-[11px] font-bold inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> CLAIMED
                            </span>
                          ) : isComplete ? (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onClaimQuest(q.id);
                                if (res) {
                                  setClaimBanner(`MISSION COMPLETE: +${res.rewardCoins.toLocaleString()} COINS${res.rewardXp > 0 ? ` + ${res.rewardXp} XP` : ''}!`);
                                }
                              }}
                              className="px-4 py-2 arcade-skew-cta bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 font-display font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                            >
                              <span>Claim Reward</span>
                            </button>
                          ) : (
                            <span className="px-3 py-1.5 arcade-chamfer-sm bg-slate-900/90 border border-slate-800 text-slate-400 font-num text-[11px] font-bold inline-block">
                              IN PROGRESS
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </section>
              </div>
            ) : tab === 'achievements' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-num text-slate-400 mb-1">
                  <span className="uppercase tracking-widest font-bold text-emerald-300">
                    LIFETIME MILESTONE TROPHIES ({retention.claimedAchievements.length}/{ACHIEVEMENTS.length} CLAIMED)
                  </span>
                  <span>PERSISTENT</span>
                </div>
                {ACHIEVEMENTS.map((a) => {
                  const val = Math.min(a.target, a.getValue(retention));
                  const pct = Math.min(100, Math.round((val / Math.max(1, a.target)) * 100));
                  const isUnlocked = val >= a.target;
                  const isClaimed = retention.claimedAchievements.includes(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`p-3 arcade-chamfer-sm border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                        isClaimed
                          ? 'bg-slate-950/60 border-slate-800/70 opacity-65'
                          : isUnlocked
                          ? 'bg-emerald-950/25 border-emerald-400/70'
                          : 'bg-[#070a12] border-slate-800'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-black text-base uppercase tracking-wide text-white">
                            {a.title}
                          </span>
                          <span className="text-[10px] font-num font-bold text-yellow-300">
                            +{a.rewardCoins.toLocaleString()} C
                          </span>
                          {a.rewardSpins > 0 && (
                            <span className="text-[10px] font-num font-bold text-fuchsia-300">
                              +{a.rewardSpins} SPIN
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-body text-slate-400 mt-0.5">{a.description}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-900 border border-slate-800 overflow-hidden">
                            <div
                              className={`h-full transition-[width] duration-300 ${
                                isUnlocked ? 'bg-emerald-400' : 'bg-sky-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-num font-bold text-slate-300 shrink-0">
                            {val.toLocaleString()} / {a.target.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {isClaimed ? (
                          <span className="px-3 py-1.5 arcade-chamfer-sm bg-slate-900 border border-slate-700 text-slate-400 font-num text-[11px] font-bold inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> CLAIMED
                          </span>
                        ) : isUnlocked && onClaimAchievement ? (
                          <button
                            type="button"
                            data-testid={`btn-claim-ach-${a.id}`}
                            onClick={() => {
                              const res = onClaimAchievement(a.id);
                              if (res) {
                                setClaimBanner(
                                  `TROPHY CLAIMED: +${res.rewardCoins.toLocaleString()} COINS${
                                    res.rewardSpins > 0 ? ` + ${res.rewardSpins} SPIN` : ''
                                  }!`
                                );
                              }
                            }}
                            className="px-4 py-2 arcade-skew-cta bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 font-display font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                          >
                            <span>Claim Trophy</span>
                          </button>
                        ) : (
                          <span className="px-3 py-1.5 arcade-chamfer-sm bg-slate-900/90 border border-slate-800 text-slate-400 font-num text-[11px] font-bold inline-block">
                            {pct}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Lifetime Records Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="bg-[#070a12] border border-slate-800 arcade-chamfer-sm p-3 text-center">
                    <div className="text-[9px] font-num text-slate-400 uppercase">CAREER WINS</div>
                    <div className="text-xl font-num font-black text-emerald-400 mt-0.5">
                      {retention.career.totalWins}
                    </div>
                    <div className="text-[10px] font-num text-slate-500">{winRate}% Win Rate</div>
                  </div>
                  <div className="bg-[#070a12] border border-slate-800 arcade-chamfer-sm p-3 text-center">
                    <div className="text-[9px] font-num text-slate-400 uppercase">BEST COMBO</div>
                    <div className="text-xl font-num font-black text-amber-300 mt-0.5">
                      {retention.career.bestComboEver} HITS
                    </div>
                    <div className="text-[10px] font-num text-amber-400/80">
                      Grade {retention.career.bestStyleGrade}
                    </div>
                  </div>
                  <div className="bg-[#070a12] border border-slate-800 arcade-chamfer-sm p-3 text-center">
                    <div className="text-[9px] font-num text-slate-400 uppercase">TOTAL DAMAGE</div>
                    <div className="text-xl font-num font-black text-rose-400 mt-0.5">
                      {retention.career.totalDamageDealt.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-num text-slate-500">
                      {retention.career.totalUltimatesUsed} Ults Cast
                    </div>
                  </div>
                  <div className="bg-[#070a12] border border-slate-800 arcade-chamfer-sm p-3 text-center">
                    <div className="text-[9px] font-num text-slate-400 uppercase">FASTEST WIN</div>
                    <div className="text-xl font-num font-black text-sky-300 mt-0.5">
                      {retention.career.fastestWinSeconds !== null
                        ? `${retention.career.fastestWinSeconds}s`
                        : '--'}
                    </div>
                    <div className="text-[10px] font-num text-slate-500 truncate">
                      Main: {favCharName}
                    </div>
                  </div>
                </div>

                {/* Top Fighter Mastery Levels + Aura Toggle */}
                <section className="bg-[#070a12] border border-slate-800 arcade-chamfer-sm p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                    <span className="text-xs font-num font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="w-4 h-4" />
                      <span>FIGHTER MASTERY LEVELS &amp; PRESTIGE AURAS</span>
                    </span>
                    {onToggleMasteryAura && (
                      <button
                        type="button"
                        data-testid="btn-toggle-mastery-aura"
                        onClick={onToggleMasteryAura}
                        className={`px-2.5 py-1 arcade-chamfer-sm border text-[10px] font-num font-bold uppercase cursor-pointer transition-colors ${
                          retention.masteryAuraEnabled
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                            : 'bg-slate-900 border-slate-700 text-slate-400'
                        }`}
                      >
                        AURAS: {retention.masteryAuraEnabled ? 'ON (LV.2+)' : 'OFF'}
                      </button>
                    )}
                  </div>
                  {topMasteryEntries.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {topMasteryEntries.map(([charId, xp]) => {
                        const info = getFighterMasteryProgress(xp);
                        const charCfg = PLAYABLE_CHARACTERS[charId as CharacterId];
                        return (
                          <div
                            key={charId}
                            className="p-2.5 bg-slate-900/75 border border-slate-800 arcade-chamfer-sm"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-display font-black uppercase text-white truncate">
                                {charCfg?.name || charId}
                              </span>
                              <span className="font-num font-black text-cyan-300 shrink-0">
                                LV.{info.level}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-950 border border-slate-800 overflow-hidden mt-1.5">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-400 to-amber-300"
                                style={{ width: `${info.progressPercent}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[9px] font-num text-slate-400 mt-1">
                              <span>{info.tierLabel}</span>
                              <span>
                                {info.nextThreshold ? `${xp}/${info.nextThreshold} MXP` : 'MAX MASTERY'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] font-body text-slate-400">
                      Play matches or practice in the Dojo to level up your favorite fighters and unlock Lv.2+ battle aura rings.
                    </p>
                  )}
                </section>

                {/* Equippable Combat Titles */}
                <section className="bg-[#070a12] border border-slate-800 arcade-chamfer-sm p-3.5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-num font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4" />
                      <span>UNLOCKABLE COMBAT TITLES ({retention.unlockedTitles.length}/{COMBAT_TITLES.length})</span>
                    </span>
                    <span className="text-[10px] font-num text-slate-400">
                      ACTIVE STREAK: <strong className="text-sky-300">{winStreak}</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {COMBAT_TITLES.map((t) => {
                      const unlocked = retention.unlockedTitles.includes(t.id);
                      const equipped = retention.equippedTitleId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => unlocked && onEquipTitle(t.id)}
                          className={`p-2.5 arcade-chamfer-sm border text-left transition-colors flex items-center justify-between gap-2 ${
                            equipped
                              ? 'bg-amber-500/18 border-amber-400 cursor-pointer'
                              : unlocked
                              ? 'bg-slate-900/80 border-slate-700 hover:border-amber-400/60 cursor-pointer'
                              : 'bg-slate-950/60 border-slate-900 opacity-55 cursor-not-allowed'
                          }`}
                        >
                          <div className="min-w-0">
                            <div
                              className="font-display font-black text-sm uppercase tracking-wide truncate"
                              style={{ color: unlocked ? t.color : '#64748b' }}
                            >
                              {t.name}
                            </div>
                            <div className="text-[10px] font-num text-slate-400 truncate">
                              {t.requirementText}
                            </div>
                          </div>
                          {equipped ? (
                            <span className="text-[10px] font-num font-black text-amber-300 shrink-0">
                              EQUIPPED
                            </span>
                          ) : unlocked ? (
                            <span className="text-[10px] font-num font-bold text-slate-300 shrink-0">
                              EQUIP
                            </span>
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    );
  }

  const isLegoLive = isLegoUniverseLive();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#060d1a]/86 backdrop-blur-sm select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rewards-hub-title"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className={`relative w-full max-w-2xl p-4 sm:p-6 shadow-2xl text-white max-h-[88dvh] overflow-y-auto overflow-x-hidden ${
              isLegoLive ? 'lego-brick-card rounded-xl' : 'sw-ocean-glass rounded-2xl'
            }`}
          >
            {isLegoLive && (
              <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F] -mx-4 -mt-4 sm:-mx-6 sm:-mt-6 mb-3" />
            )}

            <DopamineBurst
              triggerKey={claimBurstKey}
              label="SUPPLY CLAIMED!"
              sublabel={claimBanner || undefined}
              accent="gold"
              particleCount={26}
              radius={145}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Missions and Career Hub"
              className={`absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer z-10 ${
                isLegoLive
                  ? 'lego-brick-dark text-white hover:bg-[#F5CD2F] hover:text-slate-950'
                  : 'bg-cyan-950/90 border border-cyan-300/30 hover:bg-amber-300 hover:text-slate-950 text-cyan-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className={`flex items-center justify-between gap-3 pr-10 pb-3.5 border-b ${isLegoLive ? 'border-[#1e3a6d]' : 'border-cyan-300/20'}`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-11 h-11 flex items-center justify-center shrink-0 ${isLegoLive ? 'lego-brick-red rounded-lg text-[#F5CD2F]' : 'rounded-xl bg-gradient-to-br from-amber-300 via-coral-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-400/25'}`}>
                  {tab === 'missions' ? (
                    isLegoLive ? <Blocks className="w-5 h-5" /> : <Sun className="w-5 h-5" />
                  ) : tab === 'achievements' ? (
                    <Award className="w-5 h-5" />
                  ) : (
                    <Crown className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-num font-bold text-[#F5CD2F] uppercase tracking-widest">
                    {isLegoLive ? <Blocks className="w-3 h-3 text-[#F5CD2F]" /> : <Waves className="w-3 h-3 text-amber-300" />}
                    <span>{isLegoLive ? LEGO_EVENT_SEASON_LABEL : 'SUMMER WIND · CHAPTER 1'}</span>
                  </div>
                  <h2
                    id="rewards-hub-title"
                    className="font-display font-black italic text-xl sm:text-2xl uppercase tracking-wide text-white leading-none truncate mt-0.5"
                  >
                    {tab === 'missions'
                      ? isLegoLive
                        ? 'BRICK MISSIONS & LOGIN STREAK'
                        : 'BEACH MISSIONS & LOGIN STREAK'
                      : tab === 'achievements'
                      ? 'MILESTONE TROPHIES & BOUNTIES'
                      : 'COMBAT CAREER & FIGHTER MASTERY'}
                  </h2>
                  <p className="text-[11px] font-num text-slate-200 mt-1 truncate">
                    TITLE:{' '}
                    <span className="font-bold" style={{ color: equippedTitle.color }}>
                      {equippedTitle.name}
                    </span>{' '}
                    · SPIN TOKENS:{' '}
                    <span className="text-[#F5CD2F] font-bold">{retention.spinTokens}</span>
                    {retention.activeNemesis ? (
                      <>
                        {' · '}
                        <span className="text-rose-300 font-bold">
                          NEMESIS: {retention.activeNemesis.name}
                        </span>
                      </>
                    ) : null}
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1.5 sm:gap-2 my-3.5 flex-wrap">
              <button
                type="button"
                onClick={() => setTab('missions')}
                className={`px-3 sm:px-4 py-2 font-display font-black text-xs sm:text-sm uppercase tracking-wider border-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  isLegoLive ? 'rounded-lg' : 'rounded-xl'
                } ${
                  tab === 'missions'
                    ? isLegoLive
                      ? 'lego-brick-yellow text-slate-950'
                      : 'bg-gradient-to-r from-amber-300 to-orange-400 text-slate-950 border-amber-200 shadow-lg shadow-amber-400/25'
                    : isLegoLive
                    ? 'lego-brick-dark text-slate-100'
                    : 'bg-[#052942]/80 text-cyan-100 border-cyan-300/25 hover:border-cyan-300/50'
                }`}
              >
                <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Missions</span>
              </button>
              <button
                type="button"
                data-testid="tab-achievements"
                onClick={() => setTab('achievements')}
                className={`px-3 sm:px-4 py-2 font-display font-black text-xs sm:text-sm uppercase tracking-wider border-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  isLegoLive ? 'rounded-lg' : 'rounded-xl'
                } ${
                  tab === 'achievements'
                    ? isLegoLive
                      ? 'lego-brick-green text-white'
                      : 'bg-gradient-to-r from-emerald-300 to-teal-400 text-slate-950 border-emerald-200 shadow-lg shadow-emerald-400/25'
                    : isLegoLive
                    ? 'lego-brick-dark text-slate-100'
                    : 'bg-[#052942]/80 text-cyan-100 border-cyan-300/25 hover:border-cyan-300/50'
                }`}
              >
                <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Trophies</span>
                {claimableAchievementsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-300 text-slate-950 font-num font-black text-[9px] leading-none">
                    {claimableAchievementsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('career')}
                className={`px-3 sm:px-4 py-2 font-display font-black text-xs sm:text-sm uppercase tracking-wider border-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  isLegoLive ? 'rounded-lg' : 'rounded-xl'
                } ${
                  tab === 'career'
                    ? isLegoLive
                      ? 'lego-brick-blue text-white'
                      : 'bg-gradient-to-r from-cyan-300 to-sky-400 text-slate-950 border-cyan-200 shadow-lg shadow-cyan-400/25'
                    : isLegoLive
                    ? 'lego-brick-dark text-slate-100'
                    : 'bg-[#052942]/80 text-cyan-100 border-cyan-300/25 hover:border-cyan-300/50'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Career &amp; Mastery</span>
              </button>
              {onOpenWheel && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWheel();
                  }}
                  className={`ml-auto relative overflow-hidden px-3.5 py-2 font-display font-black text-xs sm:text-sm uppercase tracking-wider cursor-pointer flex items-center gap-1.5 ${
                    isLegoLive ? 'rounded-lg lego-cta-brick' : 'rounded-xl sw-wave-cta'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Supply Spin ({retention.spinTokens})</span>
                </button>
              )}
            </div>

            {/* Instant Reward Feedback Banner */}
            <AnimatePresence>
              {claimBanner && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="mb-3 px-3.5 py-2 rounded-lg bg-emerald-500/20 border-2 border-emerald-300 text-emerald-100 font-num text-xs font-bold flex items-center gap-2"
                >
                  <Coins className="w-4 h-4 text-[#F5CD2F] shrink-0" />
                  <span>{claimBanner}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {tab === 'missions' ? (
              <div className="space-y-4">
                {/* 7-Day Daily Supply Streak */}
                <section className={`${isLegoLive ? 'lego-brick-dark rounded-lg' : 'sw-sun-card rounded-xl'} p-3.5`}>
                  <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                    <div>
                      <div className="text-[10px] font-num font-bold text-[#F5CD2F] uppercase tracking-widest flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-orange-400" />
                        <span>{isLegoLive ? '7-DAY BRICK LOGIN TRACK' : '7-DAY BEACH LOGIN TRACK'}</span>
                      </div>
                      <p className="text-[11px] font-body text-slate-200 mt-0.5">
                        {canClaimLogin
                          ? isLegoLive
                            ? 'Claim today’s LEGO drop & build your streak toward Day 7 Mega Brick Crate.'
                            : 'Claim today’s coastal drop & build your streak toward Day 7 Mega Tide.'
                          : `Tomorrow (Day ${tomorrowDay}): +${tomorrowReward.label} ready at midnight!`}
                      </p>
                    </div>
                    {canClaimLogin ? (
                      <button
                        type="button"
                        data-testid="btn-claim-daily-login"
                        onClick={() => {
                          const reward = onClaimDailyLogin();
                          if (reward) {
                            setClaimBanner(`DAY ${reward.day} CLAIMED: +${reward.coins.toLocaleString()} COINS${reward.spinTokens > 0 ? ` + ${reward.spinTokens} SPIN` : ''}!`);
                            setClaimBurstKey((k) => k + 1);
                          }
                        }}
                        className={`relative overflow-hidden px-4 py-2 font-display font-black text-xs sm:text-sm uppercase tracking-wider cursor-pointer ${
                          isLegoLive ? 'rounded-lg lego-cta-brick' : 'rounded-xl sw-wave-cta'
                        }`}
                      >
                        <span className="relative">Claim Day {nextLoginDay}</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-lg bg-emerald-950/75 border-2 border-emerald-400/60 text-emerald-300 font-num text-[11px] font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> TODAY CLAIMED
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {DAILY_LOGIN_REWARDS.map((d) => {
                      const claimedCount = retention.loginStreak;
                      const isClaimed = d.day <= claimedCount && (!canClaimLogin || d.day < nextLoginDay);
                      const isReadyToday = canClaimLogin && d.day === nextLoginDay;
                      return (
                        <div
                          key={d.day}
                          className={`p-2 rounded-xl border text-center transition-colors ${
                            isReadyToday
                              ? 'bg-amber-400/20 border-amber-300 shadow-md shadow-amber-400/25'
                              : isClaimed
                              ? 'bg-emerald-950/50 border-emerald-400/45 opacity-85'
                              : 'bg-[#041f33]/80 border-cyan-300/20'
                          }`}
                        >
                          <div className="text-[9px] font-num font-bold text-cyan-200/75 uppercase">
                            DAY {d.day}
                          </div>
                          <div
                            className={`text-[11px] font-num font-black mt-1 leading-tight ${
                              isReadyToday
                                ? 'text-amber-300'
                                : isClaimed
                                ? 'text-emerald-300'
                                : 'text-white'
                            }`}
                          >
                            {d.coins.toLocaleString()} C
                          </div>
                          {d.spinTokens > 0 && (
                            <div className="text-[9px] font-num font-bold text-cyan-300 mt-0.5">
                              +{d.spinTokens} SPIN
                            </div>
                          )}
                          {isClaimed && (
                            <div className="text-[9px] font-num text-emerald-300 font-bold mt-0.5">
                              DONE
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Rotating Daily Missions */}
                <section className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-num text-cyan-200/80">
                    <span className="uppercase tracking-widest font-bold text-cyan-300">
                      TODAY&apos;S COMBAT MISSIONS ({retention.quests.filter((q) => q.claimed).length}/{retention.quests.length})
                    </span>
                    <span>RESETS DAILY</span>
                  </div>

                  {retention.quests.map((q) => {
                    const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
                    const isComplete = q.progress >= q.target;
                    return (
                      <div
                        key={q.id}
                        className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          q.claimed
                            ? 'bg-[#03192b]/65 border-cyan-300/15 opacity-65'
                            : isComplete
                            ? 'bg-emerald-950/35 border-emerald-300/75 shadow-lg shadow-emerald-500/15'
                            : 'bg-[#052942]/80 border-cyan-300/20'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-black text-base uppercase tracking-wide text-white">
                              {q.title}
                            </span>
                            <span className="text-[10px] font-num font-bold text-amber-300">
                              +{q.rewardCoins.toLocaleString()} C
                            </span>
                            {q.rewardXp > 0 && (
                              <span className="text-[10px] font-num font-bold text-cyan-300">
                                +{q.rewardXp} XP
                              </span>
                            )}
                            {q.rewardSpins > 0 && (
                              <span className="text-[10px] font-num font-bold text-fuchsia-300">
                                +{q.rewardSpins} SPIN
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-body text-cyan-100/80 mt-0.5">{q.description}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full bg-[#021424] border border-cyan-300/25 overflow-hidden">
                              <div
                                className={`h-full transition-[width] duration-300 ${
                                  isComplete ? 'bg-gradient-to-r from-emerald-400 to-cyan-300' : 'bg-gradient-to-r from-amber-300 to-orange-400'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-num font-bold text-cyan-100 shrink-0">
                              {q.progress.toLocaleString()} / {q.target.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {q.claimed ? (
                            <span className="px-3 py-1.5 rounded-lg bg-[#041f33] border border-cyan-300/20 text-cyan-200/60 font-num text-[11px] font-bold inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> CLAIMED
                            </span>
                          ) : isComplete ? (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onClaimQuest(q.id);
                                if (res) {
                                  setClaimBanner(`MISSION COMPLETE: +${res.rewardCoins.toLocaleString()} COINS${res.rewardXp > 0 ? ` + ${res.rewardXp} XP` : ''}!`);
                                  setClaimBurstKey((k) => k + 1);
                                }
                              }}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 font-display font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer shadow-lg shadow-emerald-400/25"
                            >
                              <span>Claim Reward</span>
                            </button>
                          ) : (
                            <span className="px-3 py-1.5 rounded-lg bg-[#041f33] border border-cyan-300/20 text-cyan-200/75 font-num text-[11px] font-bold inline-block">
                              IN PROGRESS
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </section>
              </div>
            ) : tab === 'achievements' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-num text-cyan-200/80 mb-1">
                  <span className="uppercase tracking-widest font-bold text-emerald-300">
                    LIFETIME MILESTONE TROPHIES ({retention.claimedAchievements.length}/{ACHIEVEMENTS.length} CLAIMED)
                  </span>
                  <span>PERSISTENT</span>
                </div>
                {ACHIEVEMENTS.map((a) => {
                  const val = Math.min(a.target, a.getValue(retention));
                  const pct = Math.min(100, Math.round((val / Math.max(1, a.target)) * 100));
                  const isUnlocked = val >= a.target;
                  const isClaimed = retention.claimedAchievements.includes(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                        isClaimed
                          ? 'bg-[#03192b]/65 border-cyan-300/15 opacity-65'
                          : isUnlocked
                          ? 'bg-emerald-950/35 border-emerald-300/75 shadow-lg shadow-emerald-500/15'
                          : 'bg-[#052942]/80 border-cyan-300/20'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-black text-base uppercase tracking-wide text-white">
                            {a.title}
                          </span>
                          <span className="text-[10px] font-num font-bold text-amber-300">
                            +{a.rewardCoins.toLocaleString()} C
                          </span>
                          {a.rewardSpins > 0 && (
                            <span className="text-[10px] font-num font-bold text-fuchsia-300">
                              +{a.rewardSpins} SPIN
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-body text-cyan-100/80 mt-0.5">{a.description}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-[#021424] border border-cyan-300/25 overflow-hidden">
                            <div
                              className={`h-full transition-[width] duration-300 ${
                                isUnlocked ? 'bg-gradient-to-r from-emerald-400 to-cyan-300' : 'bg-gradient-to-r from-cyan-400 to-sky-300'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-num font-bold text-cyan-100 shrink-0">
                            {val.toLocaleString()} / {a.target.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {isClaimed ? (
                          <span className="px-3 py-1.5 rounded-lg bg-[#041f33] border border-cyan-300/20 text-cyan-200/60 font-num text-[11px] font-bold inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> CLAIMED
                          </span>
                        ) : isUnlocked && onClaimAchievement ? (
                          <button
                            type="button"
                            data-testid={`btn-claim-ach-${a.id}`}
                            onClick={() => {
                              const res = onClaimAchievement(a.id);
                              if (res) {
                                setClaimBanner(
                                  `TROPHY CLAIMED: +${res.rewardCoins.toLocaleString()} COINS${
                                    res.rewardSpins > 0 ? ` + ${res.rewardSpins} SPIN` : ''
                                  }!`
                                );
                                setClaimBurstKey((k) => k + 1);
                              }
                            }}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 font-display font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer shadow-lg shadow-emerald-400/25"
                          >
                            <span>Claim Trophy</span>
                          </button>
                        ) : (
                          <span className="px-3 py-1.5 rounded-lg bg-[#041f33] border border-cyan-300/20 text-cyan-200/75 font-num text-[11px] font-bold inline-block">
                            {pct}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Lifetime Records Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="sw-sun-card rounded-xl p-3 text-center">
                    <div className="text-[9px] font-num text-cyan-200/75 uppercase">CAREER WINS</div>
                    <div className="text-xl font-num font-black text-emerald-300 mt-0.5">
                      {retention.career.totalWins}
                    </div>
                    <div className="text-[10px] font-num text-cyan-200/70">{winRate}% Win Rate</div>
                  </div>
                  <div className="sw-sun-card rounded-xl p-3 text-center">
                    <div className="text-[9px] font-num text-cyan-200/75 uppercase">BEST COMBO</div>
                    <div className="text-xl font-num font-black text-amber-300 mt-0.5">
                      {retention.career.bestComboEver} HITS
                    </div>
                    <div className="text-[10px] font-num text-amber-300/85">
                      Grade {retention.career.bestStyleGrade}
                    </div>
                  </div>
                  <div className="sw-sun-card rounded-xl p-3 text-center">
                    <div className="text-[9px] font-num text-cyan-200/75 uppercase">TOTAL DAMAGE</div>
                    <div className="text-xl font-num font-black text-rose-300 mt-0.5">
                      {retention.career.totalDamageDealt.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-num text-cyan-200/70">
                      {retention.career.totalUltimatesUsed} Ults Cast
                    </div>
                  </div>
                  <div className="sw-sun-card rounded-xl p-3 text-center">
                    <div className="text-[9px] font-num text-cyan-200/75 uppercase">FASTEST WIN</div>
                    <div className="text-xl font-num font-black text-cyan-300 mt-0.5">
                      {retention.career.fastestWinSeconds !== null
                        ? `${retention.career.fastestWinSeconds}s`
                        : '--'}
                    </div>
                    <div className="text-[10px] font-num text-cyan-200/70 truncate">
                      Main: {favCharName}
                    </div>
                  </div>
                </div>

                {/* Top Fighter Mastery Levels + Aura Toggle */}
                <section className="sw-sun-card rounded-xl p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                    <span className="text-xs font-num font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="w-4 h-4" />
                      <span>FIGHTER MASTERY LEVELS &amp; PRESTIGE AURAS</span>
                    </span>
                    {onToggleMasteryAura && (
                      <button
                        type="button"
                        data-testid="btn-toggle-mastery-aura"
                        onClick={onToggleMasteryAura}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-num font-bold uppercase cursor-pointer transition-colors ${
                          retention.masteryAuraEnabled
                            ? 'bg-cyan-400/25 border-cyan-300 text-cyan-100'
                            : 'bg-[#041f33] border-cyan-300/25 text-cyan-200/70'
                        }`}
                      >
                        AURAS: {retention.masteryAuraEnabled ? 'ON (LV.2+)' : 'OFF'}
                      </button>
                    )}
                  </div>
                  {topMasteryEntries.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {topMasteryEntries.map(([charId, xp]) => {
                        const info = getFighterMasteryProgress(xp);
                        const charCfg = PLAYABLE_CHARACTERS[charId as CharacterId];
                        return (
                          <div
                            key={charId}
                            className="p-2.5 bg-[#041f33]/85 border border-cyan-300/20 rounded-xl"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-display font-black uppercase text-white truncate">
                                {charCfg?.name || charId}
                              </span>
                              <span className="font-num font-black text-cyan-300 shrink-0">
                                LV.{info.level}
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-[#021424] border border-cyan-300/25 overflow-hidden mt-1.5">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-400 to-amber-300"
                                style={{ width: `${info.progressPercent}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[9px] font-num text-cyan-200/75 mt-1">
                              <span>{info.tierLabel}</span>
                              <span>
                                {info.nextThreshold ? `${xp}/${info.nextThreshold} MXP` : 'MAX MASTERY'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] font-body text-cyan-100/80">
                      Play matches or practice in the Dojo to level up your favorite fighters and unlock Lv.2+ battle aura rings.
                    </p>
                  )}
                </section>

                {/* Equippable Combat Titles */}
                <section className="sw-sun-card rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-num font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4" />
                      <span>UNLOCKABLE COMBAT TITLES ({retention.unlockedTitles.length}/{COMBAT_TITLES.length})</span>
                    </span>
                    <span className="text-[10px] font-num text-cyan-200/80">
                      ACTIVE STREAK: <strong className="text-cyan-300">{winStreak}</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {COMBAT_TITLES.map((t) => {
                      const unlocked = retention.unlockedTitles.includes(t.id);
                      const equipped = retention.equippedTitleId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => unlocked && onEquipTitle(t.id)}
                          className={`p-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${
                            equipped
                              ? 'bg-amber-400/20 border-amber-300 cursor-pointer'
                              : unlocked
                              ? 'bg-[#041f33]/85 border-cyan-300/25 hover:border-amber-300/70 cursor-pointer'
                              : 'bg-[#031624]/60 border-cyan-300/10 opacity-55 cursor-not-allowed'
                          }`}
                        >
                          <div className="min-w-0">
                            <div
                              className="font-display font-black text-sm uppercase tracking-wide truncate"
                              style={{ color: unlocked ? t.color : '#64748b' }}
                            >
                              {t.name}
                            </div>
                            <div className="text-[10px] font-num text-cyan-200/75 truncate">
                              {t.requirementText}
                            </div>
                          </div>
                          {equipped ? (
                            <span className="text-[10px] font-num font-black text-amber-300 shrink-0">
                              EQUIPPED
                            </span>
                          ) : unlocked ? (
                            <span className="text-[10px] font-num font-bold text-cyan-100 shrink-0">
                              EQUIP
                            </span>
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-cyan-200/40 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
