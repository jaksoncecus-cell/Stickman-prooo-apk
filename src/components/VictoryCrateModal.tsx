/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Blocks, Box, Coins, Flame, Shield, Sparkles, Trophy, Waves, X, Zap } from 'lucide-react';
import { CrateRarity, CrateRewardDrop, RetentionState } from '../game/retention';
import { BOOSTER_MAP } from '../game/boosters';
import { soundFx } from '../game/soundEffects';
import { isSummerWindActive } from '../game/summerWindEvent';
import { isLegoUniverseLive } from '../game/legoUniverseEvent';
import { DopamineBurst } from './DopamineBurst';

interface VictoryCrateModalProps {
  isOpen: boolean;
  retention: RetentionState;
  rightDeadZonePx?: number;
  onClose: () => void;
  onOpenCrate: () => { nextState: RetentionState; drop: CrateRewardDrop } | null;
}

const RARITY_STYLES: Record<
  CrateRarity,
  {
    name: string;
    border: string;
    glow: string;
    gradient: string;
    text: string;
    badgeBg: string;
  }
> = {
  bronze: {
    name: 'COMBAT SUPPLY CRATE',
    border: 'border-amber-500/75',
    glow: 'shadow-amber-500/25',
    gradient: 'from-amber-700 via-amber-500 to-orange-600',
    text: 'text-amber-300',
    badgeBg: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
  },
  gold: {
    name: 'GOLD CHAMPION VAULT',
    border: 'border-yellow-300',
    glow: 'shadow-yellow-400/35',
    gradient: 'from-yellow-200 via-amber-400 to-orange-500',
    text: 'text-yellow-300',
    badgeBg: 'bg-yellow-400/25 text-yellow-200 border-yellow-300/70',
  },
  mythic: {
    name: 'MYTHIC PRISMATIC CHEST',
    border: 'border-fuchsia-400',
    glow: 'shadow-fuchsia-500/40',
    gradient: 'from-cyan-300 via-fuchsia-400 to-amber-300',
    text: 'text-fuchsia-300',
    badgeBg: 'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-300/80',
  },
};

export const VictoryCrateModal: React.FC<VictoryCrateModalProps> = ({
  isOpen,
  retention,
  rightDeadZonePx = 0,
  onClose,
  onOpenCrate,
}) => {
  const [tapStep, setTapStep] = useState(0); // 0..2 shakes, 3 = exploded open
  const [openedDrop, setOpenedDrop] = useState<CrateRewardDrop | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const [crateBurstKey, setCrateBurstKey] = useState(0);

  const pendingList = retention.pendingCrates || [];
  const currentRarity: CrateRarity = pendingList[0] || 'bronze';
  const rarityStyle = RARITY_STYLES[openedDrop?.rarity || currentRarity];
  const pityMod = (retention.cratesEarnedTotal ?? 0) % 5;
  const cratesUntilMythic = pityMod === 0 ? 5 : 5 - pityMod;

  useEffect(() => {
    if (isOpen) {
      setTapStep(0);
      setOpenedDrop(null);
      setShakeTick(0);
      setCrateBurstKey(0);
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

  const triggerOpenNow = () => {
    if (pendingList.length === 0 || openedDrop) return;
    const res = onOpenCrate();
    if (res) {
      setTapStep(3);
      setOpenedDrop(res.drop);
      setCrateBurstKey((k) => k + 1);
      soundFx.playCrateOpen(res.drop.rarity);
    }
  };

  const handleChestTap = () => {
    if (pendingList.length === 0 || openedDrop) return;
    if (tapStep < 2) {
      const next = tapStep + 1;
      setTapStep(next);
      setShakeTick((k) => k + 1);
      soundFx.playCrateShake(next);
    } else {
      triggerOpenNow();
    }
  };

  const handleNextCrate = () => {
    setOpenedDrop(null);
    setTapStep(0);
    setShakeTick(0);
    soundFx.playUiClick();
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
            aria-labelledby="victory-crate-title"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className={`relative w-full max-w-md bg-gradient-to-b from-[#13182a] via-[#0b0e18] to-[#06080f] border-2 ${rarityStyle.border} ${rarityStyle.glow} arcade-chamfer p-4 sm:p-6 shadow-2xl text-white max-h-[90dvh] overflow-y-auto`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Mystery Crate Vault"
              className="absolute top-4 right-4 w-8 h-8 arcade-chamfer-sm bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="text-center pr-6">
              <div className={`inline-flex items-center gap-1.5 text-[10px] font-num font-bold uppercase tracking-widest ${rarityStyle.text}`}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>MYSTERY LOOT VAULT · {pendingList.length} READY</span>
              </div>
              <h2
                id="victory-crate-title"
                className="font-display font-black italic text-2xl sm:text-3xl uppercase tracking-wide text-white leading-none mt-1"
              >
                {openedDrop ? 'CRATE UNLOCKED!' : rarityStyle.name}
              </h2>
              <p className="text-[11px] font-num text-slate-400 mt-1">
                CHARGE: <strong className="text-sky-300">{retention.crateCharge ?? 0}%</strong> · NEXT MYTHIC GUARANTEED IN{' '}
                <strong className="text-fuchsia-300">{cratesUntilMythic}</strong> CRATE{cratesUntilMythic === 1 ? '' : 'S'}
              </p>
            </div>

            {/* Interactive Chest Stage */}
            <div className="my-5 flex flex-col items-center justify-center">
              {!openedDrop ? (
                pendingList.length > 0 ? (
                  <button
                    type="button"
                    data-testid="btn-tap-crate"
                    onClick={handleChestTap}
                    className="group relative flex flex-col items-center justify-center cursor-pointer focus:outline-none"
                  >
                    <motion.div
                      key={shakeTick}
                      animate={
                        tapStep > 0
                          ? {
                              rotate: [0, -8 - tapStep * 3, 8 + tapStep * 3, -5, 5, 0],
                              scale: [1, 1.07 + tapStep * 0.04, 1],
                            }
                          : { y: [0, -5, 0] }
                      }
                      transition={
                        tapStep > 0
                          ? { duration: 0.32 }
                          : { duration: 2.0, repeat: Infinity, ease: 'easeInOut' }
                      }
                      className={`w-32 h-28 arcade-chamfer bg-gradient-to-br ${rarityStyle.gradient} p-1 shadow-2xl`}
                    >
                      <div className="w-full h-full bg-[#0c111f] arcade-chamfer-sm flex flex-col items-center justify-center relative overflow-hidden">
                        {/* Energy crack lines as you tap */}
                        {tapStep >= 1 && (
                          <div className="absolute inset-0 bg-gradient-to-tr from-amber-400/20 via-transparent to-cyan-300/20 pointer-events-none" />
                        )}
                        {tapStep >= 2 && (
                          <div className="absolute inset-0 border-2 border-yellow-300/70 animate-pulse pointer-events-none" />
                        )}
                        <Box
                          className={`w-12 h-12 ${
                            currentRarity === 'mythic'
                              ? 'text-fuchsia-300'
                              : currentRarity === 'gold'
                              ? 'text-yellow-300'
                              : 'text-amber-400'
                          } drop-shadow-[0_0_12px_rgba(251,191,36,0.55)]`}
                        />
                        <span className="mt-1.5 text-[10px] font-num font-black tracking-widest uppercase text-white">
                          {tapStep === 0 ? 'TAP TO SHAKE (1/3)' : tapStep === 1 ? 'CRACKING! (2/3)' : 'FINAL STRIKE!'}
                        </span>
                      </div>
                    </motion.div>

                    <div className="flex items-center gap-1.5 mt-3">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className={`h-1.5 w-7 transition-colors ${
                            i < tapStep ? 'bg-amber-400' : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                ) : (
                  <div className="w-full p-5 arcade-chamfer-sm bg-slate-900/70 border border-slate-800 text-center">
                    <Box className="w-10 h-10 text-slate-500 mx-auto mb-2" />
                    <div className="font-display font-black text-lg uppercase text-slate-300">
                      NO CRATES QUEUED YET
                    </div>
                    <p className="text-xs font-num text-slate-400 mt-1">
                      Charge is at <strong className="text-sky-300">{retention.crateCharge ?? 0}%</strong>. Play 1 Ranked or Quick match to earn your next Victory Crate!
                    </p>
                    <div className="w-full h-2.5 bg-slate-950 border border-slate-800 mt-3 overflow-hidden p-0.5">
                      <div
                        className="h-full bg-gradient-to-r from-sky-400 to-amber-300"
                        style={{ width: `${retention.crateCharge ?? 0}%` }}
                      />
                    </div>
                  </div>
                )
              ) : (
                <motion.div
                  initial={{ scale: 0.72, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="w-full p-4 arcade-chamfer-sm bg-gradient-to-b from-slate-900/95 to-slate-950 border-2 border-amber-300/80 text-center shadow-xl"
                >
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-amber-300">
                    {openedDrop.isJackpot ? <Trophy className="w-3.5 h-3.5" /> : <Coins className="w-3.5 h-3.5" />}
                    <span>{openedDrop.rarity.toUpperCase()} DROP CLAIMED</span>
                  </div>
                  <div className="font-display font-black italic text-3xl text-white uppercase mt-1 leading-none">
                    {openedDrop.label}
                  </div>
                  <p className="text-xs font-body text-slate-300 mt-1.5">{openedDrop.subLabel}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3.5 text-xs font-num">
                    {openedDrop.coins > 0 && (
                      <div className="p-2 bg-yellow-500/12 border border-yellow-400/40 arcade-chamfer-sm">
                        <div className="text-[9px] text-slate-400">COINS</div>
                        <div className="font-black text-yellow-300">+{openedDrop.coins.toLocaleString()}</div>
                      </div>
                    )}
                    {openedDrop.xp > 0 && (
                      <div className="p-2 bg-sky-500/12 border border-sky-400/40 arcade-chamfer-sm">
                        <div className="text-[9px] text-slate-400">RANK XP</div>
                        <div className="font-black text-sky-300">+{openedDrop.xp}</div>
                      </div>
                    )}
                    {openedDrop.spinTokens > 0 && (
                      <div className="p-2 bg-fuchsia-500/12 border border-fuchsia-400/40 arcade-chamfer-sm">
                        <div className="text-[9px] text-slate-400">WHEEL SPINS</div>
                        <div className="font-black text-fuchsia-300">+{openedDrop.spinTokens}</div>
                      </div>
                    )}
                    {openedDrop.streakShields > 0 && (
                      <div className="p-2 bg-emerald-500/12 border border-emerald-400/40 arcade-chamfer-sm flex flex-col items-center">
                        <Shield className="w-3.5 h-3.5 text-emerald-300 mb-0.5" />
                        <div className="font-black text-emerald-300">+{openedDrop.streakShields} SHIELD</div>
                      </div>
                    )}
                    {openedDrop.coinFeverMatches > 0 && (
                      <div className="p-2 bg-orange-500/15 border border-orange-400/50 arcade-chamfer-sm flex flex-col items-center">
                        <Flame className="w-3.5 h-3.5 text-orange-300 mb-0.5" />
                        <div className="font-black text-orange-300">+{openedDrop.coinFeverMatches} 2X COIN</div>
                      </div>
                    )}
                    {openedDrop.boosterDrop && (
                      <div className="p-2 bg-fuchsia-500/15 border border-fuchsia-400/50 arcade-chamfer-sm flex flex-col items-center">
                        <Zap className="w-3.5 h-3.5 text-fuchsia-300 mb-0.5" />
                        <div className="font-black text-fuchsia-200">
                          +{openedDrop.boosterDrop.count} {BOOSTER_MAP[openedDrop.boosterDrop.id].shortName}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Footer CTAs */}
            <div className="flex flex-col gap-2">
              {!openedDrop && pendingList.length > 0 && (
                <button
                  type="button"
                  data-testid="btn-crack-crate-now"
                  onClick={triggerOpenNow}
                  className="w-full py-3 arcade-skew-cta bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-400 hover:brightness-110 text-slate-950 font-display font-black italic text-lg uppercase tracking-wider shadow-xl shadow-amber-500/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>CRACK OPEN NOW</span>
                </button>
              )}
              {openedDrop && pendingList.length > 0 && (
                <button
                  type="button"
                  data-testid="btn-open-next-crate"
                  onClick={handleNextCrate}
                  className="w-full py-3 arcade-skew-cta bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 hover:brightness-110 text-slate-950 font-display font-black italic text-lg uppercase tracking-wider shadow-xl active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Box className="w-4 h-4" />
                  <span>OPEN NEXT CRATE ({pendingList.length} LEFT)</span>
                </button>
              )}
              {(openedDrop || pendingList.length === 0) && (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 arcade-chamfer-sm bg-slate-800 hover:bg-slate-700 text-slate-100 font-display font-bold text-sm uppercase tracking-wider border border-slate-700 cursor-pointer transition-colors"
                >
                  <span>{openedDrop ? 'Collect & Continue' : 'Back to Arena'}</span>
                </button>
              )}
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
            aria-labelledby="victory-crate-title"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className={`relative w-full max-w-md ${
              isLegoLive
                ? 'lego-brick-card rounded-xl'
                : `sw-ocean-glass rounded-2xl border-2 ${rarityStyle.border} ${rarityStyle.glow}`
            } p-4 sm:p-6 shadow-2xl text-white max-h-[90dvh] overflow-y-auto overflow-x-hidden`}
          >
            {isLegoLive && (
              <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F] -mx-4 -mt-4 sm:-mx-6 sm:-mt-6 mb-3" />
            )}

            <DopamineBurst
              triggerKey={crateBurstKey}
              label={
                isLegoLive
                  ? openedDrop?.isJackpot
                    ? 'MYTHIC BRICK DROP!'
                    : 'LEGO VAULT CRACKED!'
                  : openedDrop?.isJackpot
                  ? 'MYTHIC TIDE!'
                  : 'VAULT CRACKED!'
              }
              sublabel={openedDrop?.label}
              accent={openedDrop?.rarity === 'mythic' ? 'coral' : 'gold'}
              particleCount={30}
              radius={155}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Mystery Crate Vault"
              className={`absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer z-10 ${
                isLegoLive
                  ? 'lego-brick-dark text-white hover:bg-[#F5CD2F] hover:text-slate-950'
                  : 'bg-cyan-950/90 border border-cyan-300/30 hover:bg-amber-300 hover:text-slate-950 text-cyan-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="text-center pr-6">
              <div className={`inline-flex items-center gap-1.5 text-[10px] font-num font-bold uppercase tracking-widest ${isLegoLive ? 'text-[#F5CD2F]' : rarityStyle.text}`}>
                {isLegoLive ? <Blocks className="w-3.5 h-3.5 text-[#F5CD2F]" /> : <Waves className="w-3.5 h-3.5 text-cyan-300" />}
                <span>{isLegoLive ? 'LEGO UNIVERSE VAULT' : 'SUMMER WIND VAULT'} · {pendingList.length} READY</span>
              </div>
              <h2
                id="victory-crate-title"
                className="font-display font-black italic text-2xl sm:text-3xl uppercase tracking-wide text-white leading-none mt-1"
              >
                {openedDrop ? 'CHEST UNLOCKED!' : rarityStyle.name}
              </h2>
              <p className="text-[11px] font-num text-slate-200 mt-1">
                CHARGE: <strong className="text-sky-300">{retention.crateCharge ?? 0}%</strong> · NEXT MYTHIC GUARANTEED IN{' '}
                <strong className="text-[#F5CD2F]">{cratesUntilMythic}</strong> CRATE{cratesUntilMythic === 1 ? '' : 'S'}
              </p>
            </div>

            {/* Interactive Chest Stage */}
            <div className="my-5 flex flex-col items-center justify-center">
              {!openedDrop ? (
                pendingList.length > 0 ? (
                  <button
                    type="button"
                    data-testid="btn-tap-crate"
                    onClick={handleChestTap}
                    className="group relative flex flex-col items-center justify-center cursor-pointer focus:outline-none"
                  >
                    <motion.div
                      key={shakeTick}
                      animate={
                        tapStep > 0
                          ? {
                              rotate: [0, -8 - tapStep * 3, 8 + tapStep * 3, -5, 5, 0],
                              scale: [1, 1.07 + tapStep * 0.04, 1],
                            }
                          : { y: [0, -6, 0] }
                      }
                      transition={
                        tapStep > 0
                          ? { duration: 0.32 }
                          : { duration: 2.0, repeat: Infinity, ease: 'easeInOut' }
                      }
                      className={`w-34 h-30 rounded-2xl bg-gradient-to-br ${rarityStyle.gradient} p-1 shadow-2xl`}
                    >
                      <div className="w-full h-full bg-[#05243b] rounded-xl flex flex-col items-center justify-center relative overflow-hidden">
                        {tapStep >= 1 && (
                          <div className="absolute inset-0 bg-gradient-to-tr from-amber-300/25 via-transparent to-cyan-300/25 pointer-events-none" />
                        )}
                        {tapStep >= 2 && (
                          <div className="absolute inset-0 border-2 border-amber-300/80 rounded-xl animate-pulse pointer-events-none" />
                        )}
                        <Box
                          className={`w-12 h-12 ${
                            currentRarity === 'mythic'
                              ? 'text-fuchsia-300'
                              : currentRarity === 'gold'
                              ? 'text-yellow-300'
                              : 'text-amber-300'
                          } drop-shadow-[0_0_14px_rgba(251,191,36,0.6)]`}
                        />
                        <span className="mt-1.5 text-[10px] font-num font-black tracking-widest uppercase text-white">
                          {tapStep === 0 ? 'TAP TO SHAKE (1/3)' : tapStep === 1 ? 'CRACKING! (2/3)' : 'FINAL STRIKE!'}
                        </span>
                      </div>
                    </motion.div>

                    <div className="flex items-center gap-1.5 mt-3">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className={`h-1.5 w-8 rounded-full transition-colors ${
                            i < tapStep ? 'bg-amber-300 shadow-[0_0_8px_#fbbf24]' : 'bg-cyan-950 border border-cyan-300/25'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                ) : (
                  <div className="w-full p-5 rounded-xl bg-[#05243b]/80 border border-cyan-300/25 text-center">
                    <Box className="w-10 h-10 text-cyan-300/65 mx-auto mb-2" />
                    <div className="font-display font-black text-lg uppercase text-white">
                      NO CRATES QUEUED YET
                    </div>
                    <p className="text-xs font-num text-cyan-100/80 mt-1">
                      Charge is at <strong className="text-cyan-300">{retention.crateCharge ?? 0}%</strong>. Play 1 Ranked or Quick match to earn your next Victory Crate!
                    </p>
                    <div className="w-full h-2.5 rounded-full bg-[#021424] border border-cyan-300/25 mt-3 overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-300"
                        style={{ width: `${retention.crateCharge ?? 0}%` }}
                      />
                    </div>
                  </div>
                )
              ) : (
                <motion.div
                  initial={{ scale: 0.72, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="w-full p-4 rounded-xl bg-gradient-to-b from-[#083857] to-[#041d31] border-2 border-amber-300/85 text-center shadow-xl"
                >
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-amber-300">
                    {openedDrop.isJackpot ? <Trophy className="w-3.5 h-3.5" /> : <Coins className="w-3.5 h-3.5" />}
                    <span>{openedDrop.rarity.toUpperCase()} DROP CLAIMED</span>
                  </div>
                  <div className="font-display font-black italic text-3xl text-white uppercase mt-1 leading-none">
                    {openedDrop.label}
                  </div>
                  <p className="text-xs font-body text-cyan-100/85 mt-1.5">{openedDrop.subLabel}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3.5 text-xs font-num">
                    {openedDrop.coins > 0 && (
                      <div className="p-2 bg-amber-400/15 border border-amber-300/50 rounded-xl">
                        <div className="text-[9px] text-cyan-100/75">COINS</div>
                        <div className="font-black text-amber-300">+{openedDrop.coins.toLocaleString()}</div>
                      </div>
                    )}
                    {openedDrop.xp > 0 && (
                      <div className="p-2 bg-cyan-400/15 border border-cyan-300/50 rounded-xl">
                        <div className="text-[9px] text-cyan-100/75">RANK XP</div>
                        <div className="font-black text-cyan-300">+{openedDrop.xp}</div>
                      </div>
                    )}
                    {openedDrop.spinTokens > 0 && (
                      <div className="p-2 bg-fuchsia-400/15 border border-fuchsia-300/50 rounded-xl">
                        <div className="text-[9px] text-cyan-100/75">WHEEL SPINS</div>
                        <div className="font-black text-fuchsia-300">+{openedDrop.spinTokens}</div>
                      </div>
                    )}
                    {openedDrop.streakShields > 0 && (
                      <div className="p-2 bg-emerald-400/15 border border-emerald-300/50 rounded-xl flex flex-col items-center">
                        <Shield className="w-3.5 h-3.5 text-emerald-300 mb-0.5" />
                        <div className="font-black text-emerald-300">+{openedDrop.streakShields} SHIELD</div>
                      </div>
                    )}
                    {openedDrop.coinFeverMatches > 0 && (
                      <div className="p-2 bg-orange-400/15 border border-orange-300/50 rounded-xl flex flex-col items-center">
                        <Flame className="w-3.5 h-3.5 text-orange-300 mb-0.5" />
                        <div className="font-black text-orange-300">+{openedDrop.coinFeverMatches} 2X COIN</div>
                      </div>
                    )}
                    {openedDrop.boosterDrop && (
                      <div className="p-2 bg-fuchsia-400/15 border border-fuchsia-300/50 rounded-xl flex flex-col items-center">
                        <Zap className="w-3.5 h-3.5 text-fuchsia-300 mb-0.5" />
                        <div className="font-black text-fuchsia-200">
                          +{openedDrop.boosterDrop.count} {BOOSTER_MAP[openedDrop.boosterDrop.id].shortName}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Footer CTAs */}
            <div className="flex flex-col gap-2">
              {!openedDrop && pendingList.length > 0 && (
                <button
                  type="button"
                  data-testid="btn-crack-crate-now"
                  onClick={triggerOpenNow}
                  className={`relative overflow-hidden w-full py-3 font-display font-black italic text-lg uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 ${
                    isLegoLive ? 'rounded-lg lego-cta-brick' : 'rounded-xl sw-wave-cta'
                  }`}
                >
                  <Zap className="w-4 h-4 fill-slate-950 relative" />
                  <span className="relative">CRACK OPEN NOW</span>
                </button>
              )}
              {openedDrop && pendingList.length > 0 && (
                <button
                  type="button"
                  data-testid="btn-open-next-crate"
                  onClick={handleNextCrate}
                  className={`relative overflow-hidden w-full py-3 font-display font-black italic text-lg uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 ${
                    isLegoLive ? 'rounded-lg lego-cta-brick' : 'rounded-xl sw-wave-cta'
                  }`}
                >
                  <Box className="w-4 h-4 relative" />
                  <span className="relative">OPEN NEXT CRATE ({pendingList.length} LEFT)</span>
                </button>
              )}
              {(openedDrop || pendingList.length === 0) && (
                <button
                  type="button"
                  onClick={onClose}
                  className={`w-full py-2.5 font-display font-bold text-sm uppercase tracking-wider cursor-pointer transition-colors ${
                    isLegoLive
                      ? 'rounded-lg lego-brick-dark text-white hover:border-[#F5CD2F]'
                      : 'rounded-xl bg-cyan-950/90 hover:bg-cyan-900 text-cyan-100 border border-cyan-300/30'
                  }`}
                >
                  <span>{openedDrop ? 'Collect & Continue' : 'Back to Arena'}</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
