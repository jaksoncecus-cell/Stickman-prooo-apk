/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Blocks, Check, Coins, Crown, Flame, Magnet, ShoppingBag, Sparkles, Waves, X, Zap } from 'lucide-react';
import {
  BOOSTER_CATALOG,
  BoosterId,
  BoosterInventory,
  MAX_EQUIPPED_BOOSTERS,
  estimateBoosterWinPayout,
} from '../game/boosters';
import { soundFx } from '../game/soundEffects';
import { isSummerWindActive } from '../game/summerWindEvent';
import { isLegoUniverseLive } from '../game/legoUniverseEvent';
import { DopamineBurst } from './DopamineBurst';

interface BoosterShopModalProps {
  isOpen: boolean;
  coins: number;
  inventory: BoosterInventory;
  equippedIds: BoosterId[];
  rightDeadZonePx?: number;
  onClose: () => void;
  onBuyBooster: (id: BoosterId, mode: 'single' | 'pack') => {
    success: boolean;
    cost: number;
    quantityAdded: number;
  };
  onToggleBooster: (id: BoosterId) => void;
}

function getShopIcon(id: BoosterId, className = 'w-5 h-5') {
  if (id === 'turbo_coin') return <Zap className={className} />;
  if (id === 'combo_jackpot') return <Sparkles className={className} />;
  if (id === 'bounty_magnet') return <Magnet className={className} />;
  if (id === 'titan_vault') return <Crown className={className} />;
  return <Flame className={className} />;
}

export const BoosterShopModal: React.FC<BoosterShopModalProps> = ({
  isOpen,
  coins,
  inventory,
  equippedIds,
  rightDeadZonePx = 0,
  onClose,
  onBuyBooster,
  onToggleBooster,
}) => {
  const [flashMessage, setFlashMessage] = useState<string | null>(null);
  const [flashIsError, setFlashIsError] = useState(false);
  const [buyBurstKey, setBuyBurstKey] = useState(0);
  const [lastBoughtLabel, setLastBoughtLabel] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setFlashMessage(null);
      setFlashIsError(false);
      setBuyBurstKey(0);
      setLastBoughtLabel('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const estimate = estimateBoosterWinPayout(equippedIds, 1800, 10);

  const handleBuy = (id: BoosterId, name: string, mode: 'single' | 'pack') => {
    const res = onBuyBooster(id, mode);
    if (res.success) {
      soundFx.playBoosterBuy();
      setFlashIsError(false);
      setFlashMessage(`ADDED +${res.quantityAdded} ${name} TO YOUR LOADOUT!`);
      setLastBoughtLabel(`+${res.quantityAdded} ${name}`);
      setBuyBurstKey((k) => k + 1);
    } else {
      soundFx.playDoubleFail();
      setFlashIsError(true);
      setFlashMessage(`NEED ${res.cost.toLocaleString()} COINS FOR ${name}! WIN A MATCH OR CRACK A CRATE.`);
    }
  };

  if (!isSummerWindActive()) {
    return (
      <AnimatePresence>
        {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/88 select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booster-shop-title"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="relative w-full max-w-4xl bg-gradient-to-b from-[#13182a] via-[#0b0f1b] to-[#06080f] border-2 border-amber-400/75 arcade-chamfer p-4 sm:p-5 shadow-2xl text-white max-h-[92dvh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Match Booster Shop"
              className="absolute top-4 right-4 w-8 h-8 arcade-chamfer-sm bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5 pr-8">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-fuchsia-300">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>STACK UP TO {MAX_EQUIPPED_BOOSTERS} PER RANKED MATCH · ~30K–135K C WINS</span>
                </div>
                <h2
                  id="booster-shop-title"
                  className="font-display font-black italic text-2xl sm:text-3xl uppercase tracking-wide text-white leading-none mt-1"
                >
                  HYPER MATCH BOOSTERS
                </h2>
              </div>

              <div className="flex items-center gap-2 bg-slate-900 border border-yellow-500/40 arcade-chamfer-sm px-3 py-1.5 shrink-0">
                <Coins className="w-4 h-4 text-yellow-400" />
                <div className="font-num leading-none">
                  <div className="text-[9px] text-slate-400 uppercase">WALLET</div>
                  <div className="text-sm font-black text-yellow-300 tabular-nums">
                    {coins.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Active Synergy Telemetry Strip */}
            <div className="mt-3 p-3 arcade-chamfer-sm bg-slate-900/90 border border-fuchsia-400/35 flex flex-wrap items-center justify-between gap-2 text-xs font-num">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="text-slate-300">
                  ACTIVE LOADOUT:{' '}
                  <strong className="text-white">
                    {equippedIds.length}/{MAX_EQUIPPED_BOOSTERS} SLOTS
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2 tabular-nums">
                <span className="text-fuchsia-300 font-black">{estimate.totalMultiplier}X INCOME</span>
                <span className="text-slate-600">·</span>
                <span className="text-emerald-300 font-black">
                  EST. WIN PAYOUT: ~{estimate.estimatedTotalCoins.toLocaleString()} C
                </span>
              </div>
            </div>

            {flashMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-3 p-2.5 arcade-chamfer-sm border text-xs font-num font-black uppercase text-center ${
                  flashIsError
                    ? 'bg-rose-950/75 border-rose-400/60 text-rose-200'
                    : 'bg-emerald-950/75 border-emerald-400/60 text-emerald-200'
                }`}
              >
                {flashMessage}
              </motion.div>
            )}

            {/* Booster Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mt-3.5">
              {BOOSTER_CATALOG.map((booster) => {
                const count = inventory[booster.id] ?? 0;
                const isEquipped = equippedIds.includes(booster.id);
                const canBuySingle = coins >= booster.unitPrice;
                const canBuyPack = coins >= booster.packPrice;

                return (
                  <motion.div
                    key={booster.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.14 }}
                    className={`relative overflow-hidden p-3.5 arcade-chamfer-sm border flex flex-col justify-between gap-3 ${
                      isEquipped
                        ? 'bg-[#151c33]'
                        : 'bg-[#0b0f1b] border-slate-800'
                    }`}
                    style={
                      isEquipped
                        ? {
                            borderColor: booster.color,
                            boxShadow: `0 8px 24px -10px ${booster.color}88`,
                          }
                        : undefined
                    }
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-9 h-9 arcade-chamfer-sm border flex items-center justify-center shrink-0"
                            style={{
                              borderColor: booster.color,
                              backgroundColor: `${booster.color}20`,
                              color: booster.color,
                            }}
                          >
                            {getShopIcon(booster.id)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display font-black italic text-base uppercase text-white leading-none truncate">
                              {booster.name}
                            </h3>
                            <div className="text-[10px] font-num font-bold mt-1" style={{ color: booster.color }}>
                              {booster.badge} · OWNED: x{count}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={count <= 0 && !isEquipped}
                          onClick={() => onToggleBooster(booster.id)}
                          className={`px-2 py-1 arcade-chamfer-sm text-[10px] font-num font-black uppercase border transition-colors shrink-0 ${
                            isEquipped
                              ? 'bg-emerald-400 text-slate-950 border-emerald-300 cursor-pointer'
                              : count > 0
                              ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 cursor-pointer'
                              : 'bg-slate-950 text-slate-600 border-slate-900 cursor-not-allowed'
                          }`}
                        >
                          {isEquipped ? (
                            <span className="flex items-center gap-1">
                              <Check className="w-3 h-3" /> ARMED
                            </span>
                          ) : (
                            'ARM'
                          )}
                        </button>
                      </div>

                      <p className="text-[11px] font-body text-slate-300 mt-2 leading-snug">
                        {booster.description}
                      </p>

                      {/* Animated Energy Surge Meter */}
                      <div className="mt-2.5">
                        <div className="flex justify-between text-[9px] font-num text-slate-400 mb-1">
                          <span>INCOME SURGE RATING</span>
                          <span className="tabular-nums font-bold" style={{ color: booster.color }}>
                            {booster.powerMeter}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-950 border border-slate-800 overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: booster.powerMeter / 100 }}
                            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                            className="h-full origin-left"
                            style={{ backgroundColor: booster.color }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Purchase Buttons */}
                    <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-800/80">
                      <button
                        type="button"
                        data-testid={`buy-single-${booster.id}`}
                        onClick={() => handleBuy(booster.id, booster.shortName, 'single')}
                        className={`py-2 px-1.5 arcade-chamfer-sm font-num font-black text-[10px] uppercase border transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                          canBuySingle
                            ? 'bg-slate-900 hover:bg-amber-400 hover:text-slate-950 text-amber-300 border-amber-400/50 active:scale-[0.97]'
                            : 'bg-slate-950 text-slate-500 border-slate-800'
                        }`}
                      >
                        1X · {booster.unitPrice.toLocaleString()} C
                      </button>

                      <button
                        type="button"
                        data-testid={`buy-pack-${booster.id}`}
                        onClick={() => handleBuy(booster.id, booster.shortName, 'pack')}
                        className={`py-2 px-1.5 arcade-chamfer-sm font-num font-black text-[10px] uppercase border transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                          canBuyPack
                            ? 'bg-gradient-to-r from-amber-400/25 to-yellow-400/20 hover:from-amber-400 hover:to-yellow-300 hover:text-slate-950 text-yellow-200 border-yellow-400/70 active:scale-[0.97]'
                            : 'bg-slate-950 text-slate-500 border-slate-800'
                        }`}
                      >
                        3X · {booster.packPrice.toLocaleString()} C
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#060d1a]/86 backdrop-blur-sm select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booster-shop-title"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className={`relative w-full max-w-4xl p-4 sm:p-5 text-white max-h-[92dvh] overflow-y-auto overflow-x-hidden ${
              isLegoLive
                ? 'lego-brick-card rounded-xl'
                : 'sw-ocean-glass rounded-2xl border-2 border-cyan-300/45 shadow-2xl'
            }`}
          >
            {isLegoLive && (
              <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F] -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 mb-3" />
            )}

            <DopamineBurst
              triggerKey={buyBurstKey}
              label="BOOSTER ARMED!"
              sublabel={lastBoughtLabel}
              accent={isLegoLive ? 'gold' : 'aqua'}
              particleCount={24}
              radius={135}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Match Booster Shop"
              className={`absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer z-10 ${
                isLegoLive
                  ? 'lego-brick-dark text-white hover:bg-[#F5CD2F] hover:text-slate-950'
                  : 'bg-cyan-950/90 border border-cyan-300/30 hover:bg-amber-300 hover:text-slate-950 text-cyan-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3.5 pr-8 ${isLegoLive ? 'border-[#1e3a6d]' : 'border-cyan-300/20'}`}>
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-[#F5CD2F]">
                  {isLegoLive ? <Blocks className="w-3.5 h-3.5 text-[#F5CD2F]" /> : <Waves className="w-3.5 h-3.5 text-cyan-300" />}
                  <span>STACK UP TO {MAX_EQUIPPED_BOOSTERS} PER RANKED MATCH · ~30K–135K C WINS</span>
                </div>
                <h2
                  id="booster-shop-title"
                  className="font-display font-black italic text-2xl sm:text-3xl uppercase tracking-wide text-white leading-none mt-1"
                >
                  {isLegoLive ? 'LEGO POWER BRICK BOOSTERS' : 'SUMMER SURGE BOOSTERS'}
                </h2>
              </div>

              <div className={`flex items-center gap-2 px-3.5 py-1.5 shrink-0 ${isLegoLive ? 'lego-brick-yellow rounded-lg text-slate-950' : 'bg-[#041f33]/90 border border-amber-300/50 rounded-xl'}`}>
                <Coins className={`w-4 h-4 ${isLegoLive ? 'text-slate-950' : 'text-amber-300'}`} />
                <div className="font-num leading-none">
                  <div className={`text-[9px] uppercase ${isLegoLive ? 'text-slate-800 font-bold' : 'text-cyan-200/75'}`}>WALLET</div>
                  <div className={`text-sm font-black tabular-nums ${isLegoLive ? 'text-slate-950' : 'text-amber-300'}`}>
                    {coins.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Active Synergy Telemetry Strip */}
            <div className={`mt-3 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-num ${isLegoLive ? 'lego-brick-dark rounded-lg' : 'rounded-xl bg-[#052942]/90 border border-cyan-300/30'}`}>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#F5CD2F] shrink-0" />
                <span className="text-slate-100">
                  ACTIVE LOADOUT:{' '}
                  <strong className="text-white">
                    {equippedIds.length}/{MAX_EQUIPPED_BOOSTERS} SLOTS
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2 tabular-nums">
                <span className="text-[#F5CD2F] font-black">{estimate.totalMultiplier}X INCOME</span>
                <span className="opacity-45">·</span>
                <span className="text-emerald-300 font-black">
                  EST. WIN PAYOUT: ~{estimate.estimatedTotalCoins.toLocaleString()} C
                </span>
              </div>
            </div>

            {flashMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-3 p-2.5 rounded-lg border-2 text-xs font-num font-black uppercase text-center ${
                  flashIsError
                    ? 'bg-rose-950/85 border-rose-400 text-rose-100'
                    : 'bg-emerald-950/85 border-emerald-400 text-emerald-100'
                }`}
              >
                {flashMessage}
              </motion.div>
            )}

            {/* Booster Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mt-3.5">
              {BOOSTER_CATALOG.map((booster) => {
                const count = inventory[booster.id] ?? 0;
                const isEquipped = equippedIds.includes(booster.id);
                const canBuySingle = coins >= booster.unitPrice;
                const canBuyPack = coins >= booster.packPrice;

                return (
                  <motion.div
                    key={booster.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.14 }}
                    className={`relative overflow-hidden p-3.5 flex flex-col justify-between gap-3 ${
                      isLegoLive
                        ? `rounded-lg border-2 ${isEquipped ? 'bg-[#122647]' : 'lego-brick-dark'}`
                        : `rounded-xl border ${isEquipped ? 'bg-[#083857]/95' : 'sw-sun-card'}`
                    }`}
                    style={
                      isEquipped
                        ? {
                            borderColor: booster.color,
                            boxShadow: `0 10px 26px -10px ${booster.color}88`,
                          }
                        : undefined
                    }
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-9 h-9 rounded-lg border flex items-center justify-center shrink-0"
                            style={{
                              borderColor: booster.color,
                              backgroundColor: `${booster.color}22`,
                              color: booster.color,
                            }}
                          >
                            {getShopIcon(booster.id)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display font-black italic text-base uppercase text-white leading-none truncate">
                              {booster.name}
                            </h3>
                            <div className="text-[9.5px] font-num font-bold mt-1 whitespace-nowrap" style={{ color: booster.color }}>
                              {booster.badge} · OWNED: x{count}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={count <= 0 && !isEquipped}
                          onClick={() => onToggleBooster(booster.id)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-num font-black uppercase border transition-colors shrink-0 ${
                            isEquipped
                              ? 'bg-emerald-300 text-slate-950 border-emerald-200 cursor-pointer'
                              : count > 0
                              ? 'bg-[#041f33] hover:bg-cyan-900 text-cyan-100 border-cyan-300/30 cursor-pointer'
                              : 'bg-[#031726] text-cyan-200/35 border-cyan-300/10 cursor-not-allowed'
                          }`}
                        >
                          {isEquipped ? (
                            <span className="flex items-center gap-1">
                              <Check className="w-3 h-3" /> ARMED
                            </span>
                          ) : (
                            'ARM'
                          )}
                        </button>
                      </div>

                      <p className="text-[11px] font-body text-cyan-100/85 mt-2 leading-snug">
                        {booster.description}
                      </p>

                      {/* Animated Energy Surge Meter */}
                      <div className="mt-2.5">
                        <div className="flex justify-between text-[9px] font-num text-cyan-200/75 mb-1">
                          <span>INCOME SURGE RATING</span>
                          <span className="tabular-nums font-bold" style={{ color: booster.color }}>
                            {booster.powerMeter}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#021424] border border-cyan-300/20 overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: booster.powerMeter / 100 }}
                            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                            className="h-full origin-left rounded-full"
                            style={{ backgroundColor: booster.color }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Purchase Buttons */}
                    <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-cyan-300/15">
                      <button
                        type="button"
                        data-testid={`buy-single-${booster.id}`}
                        onClick={() => handleBuy(booster.id, booster.shortName, 'single')}
                        className={`py-2 px-1.5 rounded-lg font-num font-black text-[10px] uppercase border transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                          canBuySingle
                            ? 'bg-[#041f33] hover:bg-amber-300 hover:text-slate-950 text-amber-300 border-amber-300/50 active:scale-[0.97]'
                            : 'bg-[#031726] text-cyan-200/40 border-cyan-300/15'
                        }`}
                      >
                        1X · {booster.unitPrice.toLocaleString()} C
                      </button>

                      <button
                        type="button"
                        data-testid={`buy-pack-${booster.id}`}
                        onClick={() => handleBuy(booster.id, booster.shortName, 'pack')}
                        className={`py-2 px-1.5 rounded-lg font-num font-black text-[10px] uppercase border transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                          canBuyPack
                            ? 'bg-gradient-to-r from-amber-400/25 to-cyan-400/20 hover:from-amber-300 hover:to-cyan-300 hover:text-slate-950 text-amber-200 border-amber-300/70 active:scale-[0.97]'
                            : 'bg-[#031726] text-cyan-200/40 border-cyan-300/15'
                        }`}
                      >
                        3X · {booster.packPrice.toLocaleString()} C
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
