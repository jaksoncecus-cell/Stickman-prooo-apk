/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Coins,
  Flame,
  Gift,
  Hammer,
  Sparkles,
  Target,
  Ticket,
  X,
} from 'lucide-react';
import {
  AddictingHubState,
  PIGGY_VAULT_MAX_COINS,
  PIGGY_VAULT_MAX_SHARDS,
  PIGGY_VAULT_SMASH_MIN_COINS,
  SCRATCH_SYMBOLS,
  ScratchSymbolId,
  isHourlyDropReady,
} from '../game/addictingFeatures';
import { formatHms, isLegoUniverseLive } from '../game/legoUniverseEvent';
import { soundFx } from '../game/soundEffects';
import { DopamineBurst } from './DopamineBurst';

interface ArcadeGrindModalProps {
  isOpen: boolean;
  initialTab?: 'scratch' | 'piggy' | 'bounties';
  hubState: AddictingHubState;
  isLegoThemeActive?: boolean;
  rightDeadZonePx?: number;
  onClose: () => void;
  onStartScratchCard: () => { started: boolean; reason?: string };
  onScratchTile: (index: number) => {
    changed: boolean;
    justResolved: boolean;
    payoutCoins: number;
    payoutPurpleShards: number;
    payoutDiamondShards: number;
    payoutSpinTokens: number;
    matchedSymbol: ScratchSymbolId | null;
  };
  onSmashPiggy: () => {
    smashed: boolean;
    coinsAwarded: number;
    purpleShardsAwarded: number;
    reason?: string;
  };
  onClaimHourlyDrop: () => {
    claimed: boolean;
    coinsAwarded: number;
    purpleShardsAwarded: number;
    scratchTicketsAwarded: number;
  };
  onClaimBounty: (bountyId: string) => {
    claimed: boolean;
    coinsAwarded: number;
    purpleShardsAwarded: number;
    scratchTicketsAwarded: number;
  };
}

export const ArcadeGrindModal: React.FC<ArcadeGrindModalProps> = ({
  isOpen,
  initialTab = 'scratch',
  hubState,
  isLegoThemeActive = false,
  rightDeadZonePx = 0,
  onClose,
  onStartScratchCard,
  onScratchTile,
  onSmashPiggy,
  onClaimHourlyDrop,
  onClaimBounty,
}) => {
  const [activeTab, setActiveTab] = useState<'scratch' | 'piggy' | 'bounties'>(initialTab);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [burstLabel, setBurstLabel] = useState<string | undefined>(undefined);
  const [burstSublabel, setBurstSublabel] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setStatusNote(null);
      setNowMs(Date.now());
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const card = hubState.activeScratchCard;
  const hourlyReady = isHourlyDropReady(hubState, nowMs);
  const hourlyRemainingMs = Math.max(0, hubState.hourlyDropNextAt - nowMs);
  const piggyPct = Math.min(100, Math.round((hubState.piggyCoins / PIGGY_VAULT_MAX_COINS) * 100));
  const canSmashPiggy = hubState.piggyCoins >= PIGGY_VAULT_SMASH_MIN_COINS;

  const triggerBurst = (label: string, sublabel?: string) => {
    setBurstLabel(label);
    setBurstSublabel(sublabel);
    setBurstKey((k) => k + 1);
  };

  const handleNewCard = () => {
    const res = onStartScratchCard();
    if (!res.started) {
      setStatusNote(res.reason || 'No Scratch Tickets left!');
      return;
    }
    setStatusNote(null);
    soundFx.playUiClick();
  };

  const handleTileClick = (index: number) => {
    const res = onScratchTile(index);
    if (!res.changed) return;
    soundFx.playScratchFoil();
    if (res.justResolved) {
      soundFx.playVictory();
      const parts: string[] = [];
      if (res.payoutCoins > 0) parts.push(`+${res.payoutCoins.toLocaleString()} C`);
      if (res.payoutPurpleShards > 0) parts.push(`+${res.payoutPurpleShards}P`);
      if (res.payoutDiamondShards > 0) parts.push(`+${res.payoutDiamondShards}D`);
      if (res.payoutSpinTokens > 0) parts.push(`+${res.payoutSpinTokens} SPIN`);
      triggerBurst(
        res.matchedSymbol ? `${SCRATCH_SYMBOLS[res.matchedSymbol].label}!` : 'CONSOLATION WIN!',
        parts.join(' · ')
      );
    }
  };

  const handleSmash = () => {
    const res = onSmashPiggy();
    if (!res.smashed) {
      setStatusNote(res.reason || 'Charge vault higher first!');
      return;
    }
    setStatusNote(null);
    soundFx.playPiggySmash();
    triggerBurst(
      `+${res.coinsAwarded.toLocaleString()} C SMASHED!`,
      res.purpleShardsAwarded > 0 ? `+${res.purpleShardsAwarded} PURPLE SHARDS` : 'VAULT CRACKED OPEN'
    );
  };

  const handleHourlyClaim = () => {
    const res = onClaimHourlyDrop();
    if (!res.claimed) return;
    soundFx.playCoinClaim();
    triggerBurst(
      `+${res.coinsAwarded.toLocaleString()} C DROP!`,
      `+${res.purpleShardsAwarded}P · +${res.scratchTicketsAwarded} SCRATCH TICKET`
    );
  };

  const handleBountyClaim = (bountyId: string, title: string) => {
    const res = onClaimBounty(bountyId);
    if (!res.claimed) return;
    soundFx.playAchievementClaim();
    triggerBurst(
      `${title} CLAIMED!`,
      `+${res.coinsAwarded.toLocaleString()} C · +${res.purpleShardsAwarded}P · +${res.scratchTicketsAwarded} TICKET`
    );
  };

  const isLegoLive = isLegoThemeActive || isLegoUniverseLive();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#060d1a]/88 backdrop-blur-sm select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            data-testid="arcade-grind-modal"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className={`relative w-full max-w-2xl rounded-xl overflow-hidden text-white max-h-[92dvh] overflow-y-auto ${
              isLegoLive
                ? 'lego-brick-card'
                : 'bg-gradient-to-b from-[#0b172b] via-[#071020] to-[#040914] border-2 border-amber-400/75 shadow-2xl'
            }`}
          >
            <DopamineBurst triggerKey={burstKey} label={burstLabel} sublabel={burstSublabel} accent="gold" />

            {isLegoLive && <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F]" />}

            <div className="p-4 sm:p-5 space-y-4">
              <button
                type="button"
                data-testid="btn-close-arcade-modal"
                onClick={() => {
                  soundFx.playUiClick();
                  onClose();
                }}
                aria-label="Close Arcade Grind Hub"
                className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-slate-100 font-bold flex items-center justify-center cursor-pointer border border-slate-600"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="flex items-center justify-between gap-3 pr-10 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 flex items-center justify-center text-slate-950 shadow-lg shrink-0">
                    <Flame className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-[10px] font-num font-black uppercase tracking-widest text-amber-300">
                      HYPER GRIND ARCADE
                    </div>
                    <h2 className="font-display font-black italic text-2xl uppercase tracking-wide text-white leading-none">
                      SCRATCH CARDS, PIGGY VAULT &amp; BOUNTIES
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-num text-xs">
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-amber-400/50 flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-amber-300" />
                    <span className="font-black text-amber-200 tabular-nums">
                      {hubState.scratchTickets} TICKETS
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  data-testid="tab-arcade-scratch"
                  onClick={() => {
                    soundFx.playUiClick();
                    setActiveTab('scratch');
                  }}
                  className={`py-2 px-3 rounded-xl font-num font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer border transition-colors ${
                    activeTab === 'scratch'
                      ? 'bg-amber-400 text-slate-950 border-yellow-200'
                      : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-amber-400/60'
                  }`}
                >
                  <Ticket className="w-3.5 h-3.5" />
                  <span>SCRATCH ({hubState.scratchTickets})</span>
                </button>
                <button
                  type="button"
                  data-testid="tab-arcade-piggy"
                  onClick={() => {
                    soundFx.playUiClick();
                    setActiveTab('piggy');
                  }}
                  className={`py-2 px-3 rounded-xl font-num font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer border transition-colors ${
                    activeTab === 'piggy'
                      ? 'bg-amber-400 text-slate-950 border-yellow-200'
                      : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-amber-400/60'
                  }`}
                >
                  <Hammer className="w-3.5 h-3.5" />
                  <span>VAULT &amp; DROP</span>
                </button>
                <button
                  type="button"
                  data-testid="tab-arcade-bounties"
                  onClick={() => {
                    soundFx.playUiClick();
                    setActiveTab('bounties');
                  }}
                  className={`py-2 px-3 rounded-xl font-num font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer border transition-colors ${
                    activeTab === 'bounties'
                      ? 'bg-amber-400 text-slate-950 border-yellow-200'
                      : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-amber-400/60'
                  }`}
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>BOUNTIES</span>
                </button>
              </div>

              {statusNote && (
                <div className="px-3 py-2 rounded-lg bg-rose-950/75 border border-rose-400/60 text-rose-200 text-xs font-num font-bold">
                  {statusNote}
                </div>
              )}

              {/* TAB 1: GOLDEN SCRATCH-OFF FIGHT CARD */}
              {activeTab === 'scratch' && (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-7 rounded-xl bg-[#091426] border border-amber-400/45 p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-num font-black text-amber-300 uppercase">
                          MATCH 3 SYMBOLS TO WIN BIG
                        </div>
                        <div className="text-xs font-num text-slate-300">
                          Every board guarantees Coins + Shards even on near-misses!
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid="btn-new-scratch-card"
                        disabled={Boolean(card && !card.isResolved) || hubState.scratchTickets <= 0}
                        onClick={handleNewCard}
                        className={`px-3 py-1.5 rounded-lg font-display font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer ${
                          card && !card.isResolved
                            ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-default'
                            : hubState.scratchTickets > 0
                            ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 hover:brightness-110'
                            : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                        }`}
                      >
                        {card && !card.isResolved ? 'SCRATCHING...' : 'NEW CARD (-1)'}
                      </button>
                    </div>

                    {card ? (
                      <div className="grid grid-cols-3 gap-2">
                        {card.cells.map((symId, idx) => {
                          const isRev = card.revealed[idx];
                          const sym = SCRATCH_SYMBOLS[symId];
                          const isWinningSym = card.matchedSymbol === symId;
                          return (
                            <button
                              key={`${card.id}_${idx}`}
                              type="button"
                              data-testid={`scratch-tile-${idx}`}
                              disabled={isRev || card.isResolved}
                              onClick={() => handleTileClick(idx)}
                              className={`h-20 rounded-xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                                isRev
                                  ? isWinningSym
                                    ? 'bg-amber-950/75 border-yellow-300 shadow-[0_0_16px_rgba(253,224,71,0.35)]'
                                    : 'bg-slate-900 border-slate-600'
                                  : 'bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-600 border-yellow-200 hover:brightness-110 active:scale-95 text-slate-950 shadow-md'
                              }`}
                            >
                              {isRev ? (
                                <>
                                  <span
                                    className="font-display font-black text-xl tracking-wide leading-none"
                                    style={{ color: sym.color }}
                                  >
                                    {sym.badge}
                                  </span>
                                  <span className="text-[9px] font-num font-bold text-slate-200 mt-1 uppercase">
                                    {sym.label}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-5 h-5 text-slate-950" />
                                  <span className="text-[10px] font-num font-black uppercase mt-1">
                                    SCRATCH
                                  </span>
                                </>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="h-52 rounded-xl border border-dashed border-amber-400/40 bg-slate-950/60 flex flex-col items-center justify-center gap-2 text-center p-4">
                        <Ticket className="w-8 h-8 text-amber-300" />
                        <div className="font-display font-black text-lg uppercase text-white">
                          READY FOR A GOLDEN FIGHT CARD?
                        </div>
                        <p className="text-xs font-num text-slate-300">
                          Click NEW CARD above to reveal 9 foil tiles. Win Coins, Purple Shards, Diamond Shards &amp; Spin Tokens!
                        </p>
                      </div>
                    )}

                    {card?.isResolved && (
                      <div
                        data-testid="scratch-card-payout"
                        className="px-3 py-2 rounded-xl bg-emerald-950/70 border border-emerald-400/75 flex items-center justify-between gap-2 text-xs font-num"
                      >
                        <span className="font-black text-emerald-200">
                          {card.matchedSymbol
                            ? `3X ${SCRATCH_SYMBOLS[card.matchedSymbol].label} PAYOUT!`
                            : 'CONSOLATION BONUS CREDITED!'}
                        </span>
                        <span className="font-black text-yellow-300 tabular-nums">
                          +{card.payoutCoins.toLocaleString()} C
                          {card.payoutPurpleShards > 0 ? ` · +${card.payoutPurpleShards}P` : ''}
                          {card.payoutDiamondShards > 0 ? ` · +${card.payoutDiamondShards}D` : ''}
                          {card.payoutSpinTokens > 0 ? ` · +${card.payoutSpinTokens} SPIN` : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Prize Legend */}
                  <div className="sm:col-span-5 rounded-xl bg-slate-950/80 border border-slate-700/80 p-3.5 space-y-2">
                    <div className="text-[10px] font-num font-black uppercase tracking-wider text-amber-300">
                      3-OF-A-KIND PRIZE TABLE
                    </div>
                    <div className="space-y-1.5">
                      {(Object.keys(SCRATCH_SYMBOLS) as ScratchSymbolId[]).map((sid) => {
                        const s = SCRATCH_SYMBOLS[sid];
                        return (
                          <div
                            key={sid}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-num"
                          >
                            <span className="font-black" style={{ color: s.color }}>
                              {s.badge} · {s.label}
                            </span>
                            <span className="font-bold text-slate-200 tabular-nums">{s.rewardText}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SMASHABLE PIGGY VAULT & HOURLY SUPPLY DROP */}
              {activeTab === 'piggy' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-xl bg-[#091426] border border-amber-400/50 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-num font-black uppercase tracking-wider text-amber-300">
                        GOLDEN PIGGY VAULT
                      </div>
                      <div className="font-display font-black text-3xl text-white tabular-nums mt-1">
                        {hubState.piggyCoins.toLocaleString()}{' '}
                        <span className="text-sm text-amber-300">/ {PIGGY_VAULT_MAX_COINS.toLocaleString()} C</span>
                      </div>
                      <div className="text-xs font-num text-purple-200 font-bold mt-0.5 tabular-nums">
                        +{hubState.piggyPurpleShards} / {PIGGY_VAULT_MAX_SHARDS} PURPLE SHARDS STORED
                      </div>

                      <div className="w-full h-3 rounded-full bg-slate-950 border border-slate-700 mt-3 overflow-hidden p-0.5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all"
                          style={{ width: `${piggyPct}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-num text-slate-300 mt-2">
                        Every Ranked &amp; Quick battle automatically charges your Vault. Crack it open once you reach{' '}
                        <strong className="text-amber-300">{PIGGY_VAULT_SMASH_MIN_COINS.toLocaleString()} C</strong>!
                      </p>
                    </div>

                    <button
                      type="button"
                      data-testid="btn-smash-piggy-vault"
                      onClick={handleSmash}
                      className={`w-full py-2.5 px-4 rounded-xl font-display font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer ${
                        canSmashPiggy
                          ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-400 text-slate-950 hover:brightness-110 shadow-lg'
                          : 'bg-slate-900 text-slate-400 border border-slate-700 hover:border-amber-400/50'
                      }`}
                    >
                      <Hammer className="w-4 h-4" />
                      <span>
                        {canSmashPiggy
                          ? `SMASH VAULT (+${hubState.piggyCoins.toLocaleString()}C + ${hubState.piggyPurpleShards}P)`
                          : `NEED ${(PIGGY_VAULT_SMASH_MIN_COINS - hubState.piggyCoins).toLocaleString()} MORE C`}
                      </span>
                    </button>
                  </div>

                  {/* Hourly Free Supply Drop */}
                  <div className="rounded-xl bg-[#091426] border border-cyan-400/50 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-num font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>HOURLY FREE SUPPLY DROP</span>
                      </div>
                      <div
                        data-testid="hourly-drop-timer"
                        className="font-display font-black text-3xl text-white tabular-nums mt-1"
                      >
                        {hourlyReady ? 'READY TO CLAIM!' : formatHms(hourlyRemainingMs)}
                      </div>
                      <div className="mt-2 space-y-1 text-xs font-num">
                        <div className="text-yellow-300 font-bold flex items-center gap-1.5">
                          <Coins className="w-3.5 h-3.5" />
                          <span>+1,500 Coins</span>
                        </div>
                        <div className="text-purple-200 font-bold flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                          <span>+5 Purple Shards</span>
                        </div>
                        <div className="text-amber-200 font-bold flex items-center gap-1.5">
                          <Ticket className="w-3.5 h-3.5 text-amber-300" />
                          <span>+1 Golden Scratch Ticket</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid="btn-claim-hourly-drop"
                      disabled={!hourlyReady}
                      onClick={handleHourlyClaim}
                      className={`w-full py-2.5 px-4 rounded-xl font-display font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer ${
                        hourlyReady
                          ? 'bg-gradient-to-r from-cyan-300 to-emerald-300 text-slate-950 hover:brightness-110 shadow-lg'
                          : 'bg-slate-900 text-slate-400 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      <Gift className="w-4 h-4" />
                      <span>{hourlyReady ? 'CLAIM HOURLY DROP' : `NEXT DROP IN ${formatHms(hourlyRemainingMs)}`}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: DAILY GRIND BOUNTY CONTRACTS */}
              {activeTab === 'bounties' && (
                <div className="space-y-2.5">
                  {hubState.bounties.map((b) => {
                    const pct = Math.min(100, Math.round((b.progress / b.target) * 100));
                    const isReady = !b.claimed && b.progress >= b.target;
                    return (
                      <div
                        key={b.id}
                        data-testid={`bounty-row-${b.id}`}
                        className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          b.claimed
                            ? 'bg-slate-900/60 border-slate-800 opacity-70'
                            : isReady
                            ? 'bg-emerald-950/50 border-emerald-400/75'
                            : 'bg-[#091426] border-slate-700'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-black text-base uppercase text-white">
                              {b.title}
                            </span>
                            <span className="text-xs font-num font-black text-amber-300 tabular-nums">
                              {b.progress}/{b.target}
                            </span>
                          </div>
                          <p className="text-xs font-num text-slate-300 mt-0.5">{b.description}</p>
                          <div className="w-full h-1.5 rounded-full bg-slate-950 border border-slate-800 mt-2 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <div className="text-[11px] font-num font-bold text-yellow-300 tabular-nums">
                            +{b.rewardCoins.toLocaleString()} C · +{b.rewardPurpleShards}P · +{b.rewardScratchTickets} TICKET
                          </div>
                          {b.claimed ? (
                            <span className="px-3 py-1 rounded-lg bg-slate-800 text-emerald-300 font-num font-black text-[11px] uppercase flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>CLAIMED</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              data-testid={`btn-claim-bounty-${b.id}`}
                              disabled={!isReady}
                              onClick={() => handleBountyClaim(b.id, b.title)}
                              className={`px-3.5 py-1.5 rounded-lg font-display font-black text-xs uppercase tracking-wider cursor-pointer ${
                                isReady
                                  ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {isReady ? 'CLAIM REWARD' : 'IN PROGRESS'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
