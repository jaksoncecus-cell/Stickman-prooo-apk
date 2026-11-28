/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Blocks, Crown, Flame, Magnet, Plus, ShoppingBag, Sparkles, Zap } from 'lucide-react';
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

interface BoosterLoadoutBarProps {
  inventory: BoosterInventory;
  equippedIds: BoosterId[];
  onToggleBooster: (id: BoosterId) => void;
  onOpenShop: () => void;
  baseWinEstimate?: number;
}

function getBoosterIcon(id: BoosterId, className = 'w-3.5 h-3.5') {
  if (id === 'turbo_coin') return <Zap className={className} />;
  if (id === 'combo_jackpot') return <Sparkles className={className} />;
  if (id === 'bounty_magnet') return <Magnet className={className} />;
  if (id === 'titan_vault') return <Crown className={className} />;
  return <Flame className={className} />;
}

export const BoosterLoadoutBar: React.FC<BoosterLoadoutBarProps> = ({
  inventory,
  equippedIds,
  onToggleBooster,
  onOpenShop,
  baseWinEstimate = 1800,
}) => {
  const estimate = estimateBoosterWinPayout(equippedIds, baseWinEstimate, 10);
  const totalOwned = Object.values(inventory).reduce((a, b) => a + b, 0);

  if (!isSummerWindActive()) {
    return (
      <div
        data-testid="booster-loadout-bar"
        className="relative overflow-hidden bg-gradient-to-r from-[#0e1322] via-[#101629] to-[#0b101d] border border-fuchsia-400/40 arcade-chamfer p-2 shadow-xl"
      >
      {/* Subtle sheen when at least 1 booster is armed */}
      {equippedIds.length > 0 && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-amber-300/10 to-transparent animate-kinetic-sweep" />
        </div>
      )}

      {/* Top Row: Title + Live Multiplier & Payout Estimate + Shop Trigger */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <Zap className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="font-display font-black italic text-sm sm:text-base uppercase tracking-wide text-white leading-none">
            MATCH BOOSTERS
          </span>
          <span className="text-[10px] font-num font-bold text-slate-400 tabular-nums">
            {equippedIds.length}/{MAX_EQUIPPED_BOOSTERS} ARMED
          </span>
        </div>

        <div className="flex items-center gap-2">
          <motion.div
            key={`${estimate.totalMultiplier}-${estimate.estimatedTotalCoins}`}
            initial={{ scale: 0.92, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5 text-[11px] font-num font-black tabular-nums"
          >
            {equippedIds.length > 0 ? (
              <>
                <span className="text-fuchsia-300">{estimate.totalMultiplier}X SURGE</span>
                <span className="text-slate-600">·</span>
                <span className="text-amber-300">
                  ~{estimate.estimatedTotalCoins.toLocaleString()} C / WIN
                </span>
              </>
            ) : (
              <span className="text-slate-400">ARM UP TO 3 FOR ~100K+ C / WIN</span>
            )}
          </motion.div>

          <button
            type="button"
            data-testid="btn-open-booster-shop"
            onClick={() => {
              soundFx.playUiClick();
              onOpenShop();
            }}
            className="px-2.5 py-1 arcade-chamfer-sm bg-amber-400/15 hover:bg-amber-400 hover:text-slate-950 border border-amber-400/60 text-amber-200 font-num font-black text-[10px] uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3 h-3" />
            <span>SHOP ({totalOwned})</span>
          </button>
        </div>
      </div>

      {/* 6 Booster Quick-Equip Chips */}
      <div className="relative grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {BOOSTER_CATALOG.map((booster) => {
          const count = inventory[booster.id] ?? 0;
          const isEquipped = equippedIds.includes(booster.id);

          return (
            <motion.button
              key={booster.id}
              type="button"
              data-testid={`booster-chip-${booster.id}`}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.12 }}
              onClick={() => {
                if (count <= 0 && !isEquipped) {
                  soundFx.playUiClick();
                  onOpenShop();
                } else {
                  onToggleBooster(booster.id);
                }
              }}
              className={`relative overflow-hidden px-2 py-1.5 arcade-chamfer-sm border text-left transition-colors cursor-pointer flex flex-col justify-between gap-0.5 min-w-0 ${
                isEquipped
                  ? 'bg-[#171d33]'
                  : count > 0
                  ? 'bg-[#090d18] hover:bg-[#11172a] border-slate-800 hover:border-slate-600'
                  : 'bg-[#070910] border-slate-900 opacity-70 hover:opacity-100'
              }`}
              style={
                isEquipped
                  ? {
                      borderColor: booster.color,
                      boxShadow: `0 6px 18px -8px ${booster.color}88, inset 0 0 0 1px ${booster.color}44`,
                    }
                  : undefined
              }
            >
              <div className="flex items-center justify-between gap-1">
                <span className="flex items-center gap-1 min-w-0" style={{ color: booster.color }}>
                  {getBoosterIcon(booster.id, 'w-3.5 h-3.5 shrink-0')}
                  <span className="text-[10px] font-num font-black uppercase truncate">
                    {booster.shortName}
                  </span>
                </span>
                <span
                  className={`text-[9px] font-num font-black px-1 py-0.2 tabular-nums whitespace-nowrap shrink-0 ${
                    isEquipped
                      ? 'bg-white text-slate-950'
                      : count > 0
                      ? 'text-slate-300 bg-slate-800/90'
                      : 'text-amber-300 bg-amber-500/15'
                  }`}
                >
                  {isEquipped ? 'ON' : count > 0 ? `x${count}` : '+BUY'}
                </span>
              </div>

              <div className="flex items-center justify-between text-[9px] font-num text-slate-400">
                <span className="truncate">{booster.badge}</span>
                {count <= 0 && <Plus className="w-2.5 h-2.5 text-amber-300 shrink-0" />}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
    );
  }

  const isLegoLive = isLegoUniverseLive();

  return (
    <div
      data-testid="booster-loadout-bar"
      className={`relative overflow-hidden ${
        isLegoLive ? 'lego-brick-card rounded-xl p-2.5' : 'sw-ocean-glass rounded-2xl p-2.5 shadow-xl'
      }`}
    >
      {/* Subtle sunlit wave gleam when at least 1 booster is armed */}
      {!isLegoLive && equippedIds.length > 0 && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-cyan-200/18 to-transparent sw-gleam" />
        </div>
      )}

      {/* Top Row: Title + Live Multiplier & Payout Estimate + Shop Trigger */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          {isLegoLive ? (
            <Blocks className="w-4 h-4 text-[#F5CD2F] shrink-0" />
          ) : (
            <Zap className="w-4 h-4 text-amber-300 shrink-0" />
          )}
          <span className="font-display font-black italic text-sm sm:text-base uppercase tracking-wide text-white leading-none">
            {isLegoLive ? 'LEGO POWER BRICKS' : 'SUMMER BOOSTERS'}
          </span>
          <span className="text-[10px] font-num font-bold text-amber-200 tabular-nums">
            {equippedIds.length}/{MAX_EQUIPPED_BOOSTERS} ARMED
          </span>
        </div>

        <div className="flex items-center gap-2">
          <motion.div
            key={`${estimate.totalMultiplier}-${estimate.estimatedTotalCoins}`}
            initial={{ scale: 0.92, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5 text-[11px] font-num font-black tabular-nums"
          >
            {equippedIds.length > 0 ? (
              <>
                <span className="text-[#F5CD2F]">{estimate.totalMultiplier}X SURGE</span>
                <span className="text-slate-400">·</span>
                <span className="text-emerald-300">
                  ~{estimate.estimatedTotalCoins.toLocaleString()} C / WIN
                </span>
              </>
            ) : (
              <span className="text-slate-200">ARM UP TO 3 FOR ~100K+ C / WIN</span>
            )}
          </motion.div>

          <button
            type="button"
            data-testid="btn-open-booster-shop"
            onClick={() => {
              soundFx.playUiClick();
              onOpenShop();
            }}
            className={`px-2.5 py-1 font-num font-black text-[10px] uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
              isLegoLive
                ? 'rounded-md lego-cta-brick'
                : 'rounded-lg bg-amber-300/20 hover:bg-amber-300 hover:text-slate-950 border border-amber-300/65 text-amber-200'
            }`}
          >
            <ShoppingBag className="w-3 h-3" />
            <span>SHOP ({totalOwned})</span>
          </button>
        </div>
      </div>

      {/* 6 Booster Quick-Equip Chips */}
      <div className="relative grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {BOOSTER_CATALOG.map((booster) => {
          const count = inventory[booster.id] ?? 0;
          const isEquipped = equippedIds.includes(booster.id);

          return (
            <motion.button
              key={booster.id}
              type="button"
              data-testid={`booster-chip-${booster.id}`}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.12 }}
              onClick={() => {
                if (count <= 0 && !isEquipped) {
                  soundFx.playUiClick();
                  onOpenShop();
                } else {
                  onToggleBooster(booster.id);
                }
              }}
              className={`relative overflow-hidden px-2.5 py-1.5 border-2 text-left transition-colors cursor-pointer flex flex-col justify-between gap-0.5 min-w-0 ${
                isLegoLive
                  ? isEquipped
                    ? 'rounded-md bg-[#132a4f]'
                    : count > 0
                    ? 'rounded-md bg-[#0B1628] hover:bg-[#132544] border-[#1e3a6d] hover:border-[#F5CD2F]'
                    : 'rounded-md bg-[#07101f] border-[#132544] opacity-75 hover:opacity-100'
                  : isEquipped
                  ? 'rounded-xl bg-[#083857]/95'
                  : count > 0
                  ? 'rounded-xl bg-[#042136]/85 hover:bg-[#062d49] border-cyan-300/25 hover:border-cyan-300/60'
                  : 'rounded-xl bg-[#031929]/70 border-cyan-300/15 opacity-75 hover:opacity-100'
              }`}
              style={
                isEquipped
                  ? {
                      borderColor: booster.color,
                      boxShadow: `0 8px 20px -8px ${booster.color}88, inset 0 0 0 1px ${booster.color}44`,
                    }
                  : undefined
              }
            >
              <div className="flex items-center justify-between gap-1">
                <span className="flex items-center gap-1 min-w-0" style={{ color: booster.color }}>
                  {getBoosterIcon(booster.id, 'w-3.5 h-3.5 shrink-0')}
                  <span className="text-[10px] font-num font-black uppercase truncate">
                    {booster.shortName}
                  </span>
                </span>
                <span
                  className={`text-[9px] font-num font-black px-1.5 py-0.5 rounded tabular-nums whitespace-nowrap shrink-0 ${
                    isEquipped
                      ? 'bg-[#F5CD2F] text-slate-950'
                      : count > 0
                      ? 'text-white bg-[#0055BF] border border-[#09111F]'
                      : 'text-[#F5CD2F] bg-[#0B1628]'
                  }`}
                >
                  {isEquipped ? 'ON' : count > 0 ? `x${count}` : '+BUY'}
                </span>
              </div>

              <div className="flex items-center justify-between text-[9px] font-num text-slate-200">
                <span className="truncate">{booster.badge}</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
