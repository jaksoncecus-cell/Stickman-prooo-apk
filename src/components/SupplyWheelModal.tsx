/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Blocks, Coins, Flame, Sparkles, Sun, Trophy, Waves, X, Zap } from 'lucide-react';
import {
  RetentionState,
  SPIN_FEVER_MAX,
  SUPPLY_WHEEL_WEDGES,
  WheelWedge,
} from '../game/retention';
import { soundFx } from '../game/soundEffects';
import { isSummerWindActive } from '../game/summerWindEvent';
import { isLegoUniverseLive } from '../game/legoUniverseEvent';
import { DopamineBurst } from './DopamineBurst';

interface SupplyWheelModalProps {
  isOpen: boolean;
  retention: RetentionState;
  rightDeadZonePx?: number;
  onClose: () => void;
  onExecuteSpin: () => { nextState: RetentionState; wedge: WheelWedge; wedgeIndex: number; wasFeverSpin?: boolean } | null;
}

export const SupplyWheelModal: React.FC<SupplyWheelModalProps> = ({
  isOpen,
  retention,
  rightDeadZonePx = 0,
  onClose,
  onExecuteSpin,
}) => {
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<{ wedge: WheelWedge; wasFeverSpin?: boolean } | null>(null);
  const [wheelBurstKey, setWheelBurstKey] = useState(0);
  const rafRef = useRef<number>(0);

  const spinFever = retention.spinFever ?? 0;
  const isFeverReady = spinFever >= SPIN_FEVER_MAX;

  useEffect(() => {
    if (!isOpen) {
      setIsSpinning(false);
      setLastResult(null);
      setWheelBurstKey(0);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSpinning) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSpinning, onClose]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const wedgeCount = SUPPLY_WHEEL_WEDGES.length;
  const sliceDeg = 360 / wedgeCount;

  const handleSpinClick = () => {
    if (isSpinning || retention.spinTokens <= 0) return;
    const outcome = onExecuteSpin();
    if (!outcome) return;

    setLastResult(null);
    setIsSpinning(true);
    if (outcome.wasFeverSpin) {
      soundFx.playFeverTrigger();
    }

    // Compute exact final angle so the chosen wedge aligns under top pointer (-90deg / 0deg top)
    const wedgeCenterDeg = outcome.wedgeIndex * sliceDeg + sliceDeg / 2;
    const desiredMod = (360 - wedgeCenterDeg) % 360;
    const currentMod = ((rotationDeg % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const totalSpin = 360 * 5 + deltaMod;
    const startDeg = rotationDeg;
    const targetDeg = startDeg + totalSpin;

    const durationMs = 2600;
    const startAt = performance.now();
    let lastTickWedge = -1;

    const animateWheel = (now: number) => {
      const elapsed = now - startAt;
      const t = Math.min(1, elapsed / durationMs);
      // Quintic ease-out for thrilling arcade deceleration
      const eased = 1 - Math.pow(1 - t, 4.2);
      const currentDeg = startDeg + (targetDeg - startDeg) * eased;
      setRotationDeg(currentDeg);

      const tickBucket = Math.floor(currentDeg / sliceDeg);
      if (tickBucket !== lastTickWedge) {
        lastTickWedge = tickBucket;
        soundFx.playWheelTick();
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animateWheel);
      } else {
        setIsSpinning(false);
        setLastResult({ wedge: outcome.wedge, wasFeverSpin: outcome.wasFeverSpin });
        setWheelBurstKey((k) => k + 1);
        if (outcome.wedge.isJackpot || outcome.wasFeverSpin) {
          soundFx.playWheelJackpot();
        } else {
          soundFx.playCoinClaim();
        }
      }
    };

    rafRef.current = requestAnimationFrame(animateWheel);
  };

  // Build crisp SVG pie paths
  const radius = 128;
  const center = 140;
  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const buildWedgePath = (index: number) => {
    const startAngle = index * sliceDeg;
    const endAngle = startAngle + sliceDeg;
    const start = polarToCartesian(center, center, radius, endAngle);
    const end = polarToCartesian(center, center, radius, startAngle);
    const largeArc = sliceDeg > 180 ? 1 : 0;
    return `M ${center} ${center} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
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
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/88 select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="supply-wheel-title"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className={`relative w-full max-w-md bg-gradient-to-b from-[#131728] via-[#0a0d16] to-[#06080f] border-2 ${
              isFeverReady ? 'border-fuchsia-400 shadow-fuchsia-500/30' : 'border-amber-400/75'
            } arcade-chamfer p-4 sm:p-6 shadow-2xl text-white max-h-[90dvh] overflow-y-auto`}
          >
            <button
              type="button"
              disabled={isSpinning}
              onClick={onClose}
              aria-label="Close Supply Spin Wheel"
              className="absolute top-4 right-4 w-8 h-8 arcade-chamfer-sm bg-slate-800 hover:bg-amber-400 hover:text-slate-950 disabled:opacity-40 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pr-6">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-num font-bold text-fuchsia-300 uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                <span>DAILY FREE SPIN + 1 SPIN EVERY 3 WINS</span>
              </div>
              <h2
                id="supply-wheel-title"
                className="font-display font-black italic text-2xl sm:text-3xl uppercase tracking-wide text-white leading-none mt-1"
              >
                ARENA SUPPLY WHEEL
              </h2>
              <p className="text-[11px] font-num text-slate-400 mt-1">
                TOKENS AVAILABLE:{' '}
                <strong className="text-amber-300">{retention.spinTokens}</strong> · WIN PROGRESS:{' '}
                <strong className="text-sky-300">{retention.winsTowardNextSpin}/3 WINS</strong>
              </p>
            </div>

            {/* Spin Fever Pity Meter */}
            <div
              className={`mt-3 px-3 py-2 arcade-chamfer-sm border ${
                isFeverReady
                  ? 'bg-fuchsia-500/18 border-fuchsia-400 text-fuchsia-200'
                  : 'bg-slate-900/75 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-num font-bold uppercase mb-1">
                <span className="flex items-center gap-1">
                  <Flame className={`w-3.5 h-3.5 ${isFeverReady ? 'text-fuchsia-300' : 'text-orange-400'}`} />
                  {isFeverReady ? 'FEVER SPIN ACTIVE — HIGH-TIER DROPS ONLY!' : `SPIN FEVER METER (${spinFever}/${SPIN_FEVER_MAX})`}
                </span>
                <span className="text-amber-300">{Math.round((spinFever / SPIN_FEVER_MAX) * 100)}%</span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {Array.from({ length: SPIN_FEVER_MAX }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 transition-colors ${
                      idx < spinFever
                        ? isFeverReady
                          ? 'bg-gradient-to-r from-fuchsia-400 to-amber-300'
                          : 'bg-amber-400'
                        : 'bg-slate-950 border border-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Rotating Wheel Stage */}
            <div className="relative my-4 flex items-center justify-center">
              {/* Top Pointer Pin */}
              <div
                aria-hidden="true"
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-amber-300 drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]"
              />

              <div className="relative w-[280px] h-[280px]">
                <svg
                  viewBox="0 0 280 280"
                  className="w-full h-full drop-shadow-[0_10px_28px_rgba(251,191,36,0.28)]"
                  style={{ transform: `rotate(${rotationDeg}deg)` }}
                >
                  <circle cx={center} cy={center} r={radius + 6} fill="#090c14" stroke={isFeverReady ? '#e879f9' : '#fbbf24'} strokeWidth="4" />
                  {SUPPLY_WHEEL_WEDGES.map((w, idx) => {
                    const midAngle = idx * sliceDeg + sliceDeg / 2;
                    const labelPos = polarToCartesian(center, center, radius * 0.65, midAngle);
                    const feverEligible = w.coins >= 4500 || w.xp >= 250 || w.bonusSpins > 0;
                    const dimmedByFever = isFeverReady && !feverEligible;
                    return (
                      <g key={w.id} opacity={dimmedByFever ? 0.35 : 1}>
                        <path
                          d={buildWedgePath(idx)}
                          fill={w.color}
                          stroke="#05060a"
                          strokeWidth="2"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={w.textColor}
                          fontSize="10.5"
                          fontWeight="900"
                          fontFamily="JetBrains Mono, monospace"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle - 90}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {w.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx={center} cy={center} r="24" fill="#090c14" stroke={isFeverReady ? '#e879f9' : '#facc15'} strokeWidth="3" />
                  <text
                    x={center}
                    y={center + 1}
                    fill={isFeverReady ? '#f0abfc' : '#fde047'}
                    fontSize="10"
                    fontWeight="900"
                    fontFamily="Barlow Condensed, sans-serif"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {isFeverReady ? 'FEVER' : 'PRO'}
                  </text>
                </svg>
              </div>
            </div>

            {/* Result Banner */}
            <AnimatePresence>
              {lastResult && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mb-4 p-3 arcade-chamfer-sm border text-center ${
                    lastResult.wedge.isJackpot || lastResult.wasFeverSpin
                      ? 'bg-amber-500/20 border-amber-300 text-amber-200'
                      : 'bg-emerald-500/18 border-emerald-400 text-emerald-200'
                  }`}
                >
                  <div className="text-[10px] font-num font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                    {lastResult.wedge.isJackpot || lastResult.wasFeverSpin ? (
                      <Trophy className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Coins className="w-3.5 h-3.5 text-yellow-300" />
                    )}
                    <span>
                      {lastResult.wasFeverSpin
                        ? 'FEVER JACKPOT DROP!'
                        : lastResult.wedge.isJackpot
                        ? 'JACKPOT DROP!'
                        : 'SUPPLY DROP AWARDED'}
                    </span>
                  </div>
                  <div className="font-display font-black italic text-2xl text-white mt-0.5 uppercase">
                    {lastResult.wedge.label}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Spin CTA */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                data-testid="btn-spin-wheel"
                disabled={isSpinning || retention.spinTokens <= 0}
                onClick={handleSpinClick}
                className={`w-full py-3 arcade-skew-cta ${
                  isFeverReady
                    ? 'bg-gradient-to-r from-fuchsia-400 via-pink-400 to-amber-300'
                    : 'bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-400'
                } hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-display font-black italic text-lg uppercase tracking-wider shadow-xl shadow-amber-500/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2`}
              >
                <Zap className="w-4 h-4 fill-slate-950" />
                <span>
                  {isSpinning
                    ? 'SPINNING...'
                    : retention.spinTokens > 0
                    ? isFeverReady
                      ? `LAUNCH FEVER SPIN (${retention.spinTokens})`
                      : `SPIN SUPPLY WHEEL (${retention.spinTokens})`
                    : 'WIN 3 MATCHES FOR NEXT SPIN'}
                </span>
              </button>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#060d1a]/86 backdrop-blur-sm select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="supply-wheel-title"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className={`relative w-full max-w-md p-4 sm:p-6 shadow-2xl text-white max-h-[90dvh] overflow-y-auto overflow-x-hidden ${
              isLegoLive
                ? 'lego-brick-card rounded-xl'
                : `sw-ocean-glass rounded-2xl border-2 ${
                    isFeverReady ? 'border-amber-300 shadow-[0_24px_60px_-10px_rgba(251,191,36,0.45)]' : 'border-cyan-300/45'
                  }`
            }`}
          >
            {isLegoLive && (
              <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F] -mx-4 -mt-4 sm:-mx-6 sm:-mt-6 mb-3" />
            )}

            <DopamineBurst
              triggerKey={wheelBurstKey}
              label={
                isLegoLive
                  ? lastResult?.wedge.isJackpot || lastResult?.wasFeverSpin
                    ? 'BRICK JACKPOT!'
                    : 'STUD DROP!'
                  : lastResult?.wedge.isJackpot || lastResult?.wasFeverSpin
                  ? 'TIDAL JACKPOT!'
                  : 'SPLASH DROP!'
              }
              sublabel={lastResult?.wedge.label}
              accent={lastResult?.wedge.isJackpot || lastResult?.wasFeverSpin || isLegoLive ? 'gold' : 'aqua'}
              particleCount={30}
              radius={150}
            />

            <button
              type="button"
              disabled={isSpinning}
              onClick={onClose}
              aria-label="Close Supply Spin Wheel"
              className={`absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer z-10 disabled:opacity-40 ${
                isLegoLive
                  ? 'lego-brick-dark text-white hover:bg-[#F5CD2F] hover:text-slate-950'
                  : 'bg-cyan-950/90 border border-cyan-300/30 hover:bg-amber-300 hover:text-slate-950 text-cyan-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pr-6">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-num font-bold text-[#F5CD2F] uppercase tracking-widest">
                {isLegoLive ? <Blocks className="w-3.5 h-3.5 text-[#F5CD2F]" /> : <Waves className="w-3.5 h-3.5 text-cyan-300" />}
                <span>DAILY FREE SPIN + 1 SPIN EVERY 3 WINS</span>
              </div>
              <h2
                id="supply-wheel-title"
                className="font-display font-black italic text-2xl sm:text-3xl uppercase tracking-wide text-white leading-none mt-1"
              >
                {isLegoLive ? 'LEGO UNIVERSE WHEEL' : 'COASTAL SUPPLY WHEEL'}
              </h2>
              <p className="text-[11px] font-num text-slate-200 mt-1">
                TOKENS AVAILABLE:{' '}
                <strong className="text-[#F5CD2F]">{retention.spinTokens}</strong> · WIN PROGRESS:{' '}
                <strong className="text-sky-300">{retention.winsTowardNextSpin}/3 WINS</strong>
              </p>
            </div>

            {/* Spin Fever Pity Meter */}
            <div
              className={`mt-3 px-3 py-2 ${isLegoLive ? 'rounded-lg border-2' : 'rounded-xl border'} ${
                isFeverReady
                  ? 'bg-amber-400/20 border-[#F5CD2F] text-amber-100'
                  : isLegoLive
                  ? 'lego-brick-dark text-slate-100'
                  : 'bg-[#041f33]/80 border-cyan-300/25 text-cyan-100'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-num font-bold uppercase mb-1">
                <span className="flex items-center gap-1">
                  <Flame className={`w-3.5 h-3.5 ${isFeverReady ? 'text-[#F5CD2F]' : 'text-orange-400'}`} />
                  {isFeverReady
                    ? isLegoLive
                      ? 'TURBO BRICK FEVER — TOP DROPS ONLY!'
                      : 'HIGH TIDE FEVER — TOP DROPS ONLY!'
                    : isLegoLive
                    ? `BRICK FEVER METER (${spinFever}/${SPIN_FEVER_MAX})`
                    : `WAVE FEVER METER (${spinFever}/${SPIN_FEVER_MAX})`}
                </span>
                <span className="text-[#F5CD2F]">{Math.round((spinFever / SPIN_FEVER_MAX) * 100)}%</span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {Array.from({ length: SPIN_FEVER_MAX }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-sm transition-colors ${
                      idx < spinFever
                        ? isFeverReady
                          ? 'bg-gradient-to-r from-[#D01012] to-[#F5CD2F]'
                          : 'bg-[#F5CD2F]'
                        : 'bg-[#09111F] border border-[#1e3a6d]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Rotating Wheel Stage */}
            <div className="relative my-4 flex items-center justify-center">
              {/* Top Pointer Pin */}
              <div
                aria-hidden="true"
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-amber-300 drop-shadow-[0_3px_8px_rgba(251,191,36,0.7)]"
              />

              <div className="relative w-[280px] h-[280px]">
                <svg
                  viewBox="0 0 280 280"
                  className="w-full h-full drop-shadow-[0_12px_32px_rgba(6,182,212,0.4)]"
                  style={{ transform: `rotate(${rotationDeg}deg)` }}
                >
                  <circle cx={center} cy={center} r={radius + 6} fill="#041f33" stroke={isFeverReady ? '#fde047' : '#22d3ee'} strokeWidth="4" />
                  {SUPPLY_WHEEL_WEDGES.map((w, idx) => {
                    const midAngle = idx * sliceDeg + sliceDeg / 2;
                    const labelPos = polarToCartesian(center, center, radius * 0.65, midAngle);
                    const feverEligible = w.coins >= 4500 || w.xp >= 250 || w.bonusSpins > 0;
                    const dimmedByFever = isFeverReady && !feverEligible;
                    return (
                      <g key={w.id} opacity={dimmedByFever ? 0.35 : 1}>
                        <path
                          d={buildWedgePath(idx)}
                          fill={w.color}
                          stroke="#041c2e"
                          strokeWidth="2"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={w.textColor}
                          fontSize="10.5"
                          fontWeight="900"
                          fontFamily="JetBrains Mono, monospace"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle - 90}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {w.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx={center} cy={center} r="24" fill="#041f33" stroke={isFeverReady ? '#fde047' : '#22d3ee'} strokeWidth="3" />
                  <text
                    x={center}
                    y={center + 1}
                    fill={isFeverReady ? '#fde047' : '#67e8f9'}
                    fontSize="10"
                    fontWeight="900"
                    fontFamily="Barlow Condensed, sans-serif"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {isFeverReady ? 'FEVER' : 'WAVE'}
                  </text>
                </svg>
              </div>
            </div>

            {/* Result Banner */}
            <AnimatePresence>
              {lastResult && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mb-4 p-3 rounded-xl border text-center ${
                    lastResult.wedge.isJackpot || lastResult.wasFeverSpin
                      ? 'bg-amber-400/20 border-amber-300 text-amber-100'
                      : 'bg-cyan-400/20 border-cyan-300 text-cyan-100'
                  }`}
                >
                  <div className="text-[10px] font-num font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                    {lastResult.wedge.isJackpot || lastResult.wasFeverSpin ? (
                      <Trophy className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Coins className="w-3.5 h-3.5 text-amber-300" />
                    )}
                    <span>
                      {lastResult.wasFeverSpin
                        ? 'FEVER JACKPOT DROP!'
                        : lastResult.wedge.isJackpot
                        ? 'JACKPOT DROP!'
                        : 'SUPPLY DROP AWARDED'}
                    </span>
                  </div>
                  <div className="font-display font-black italic text-2xl text-white mt-0.5 uppercase">
                    {lastResult.wedge.label}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Spin CTA */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                data-testid="btn-spin-wheel"
                disabled={isSpinning || retention.spinTokens <= 0}
                onClick={handleSpinClick}
                className={`relative overflow-hidden w-full py-3 disabled:opacity-45 disabled:cursor-not-allowed font-display font-black italic text-lg uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 ${
                  isLegoLive ? 'rounded-lg lego-cta-brick' : 'rounded-xl sw-wave-cta'
                }`}
              >
                {isFeverReady ? <Sun className="w-4 h-4 relative" /> : <Zap className="w-4 h-4 fill-slate-950 relative" />}
                <span className="relative">
                  {isSpinning
                    ? 'SPINNING...'
                    : retention.spinTokens > 0
                    ? isFeverReady
                      ? `LAUNCH FEVER SPIN (${retention.spinTokens})`
                      : isLegoLive
                      ? `SPIN LEGO WHEEL (${retention.spinTokens})`
                      : `SPIN COASTAL WHEEL (${retention.spinTokens})`
                    : 'WIN 3 MATCHES FOR NEXT SPIN'}
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
