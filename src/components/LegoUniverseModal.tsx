/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Blocks, Clock, Eye, Gift, Layers, Sparkles, X, Zap } from 'lucide-react';
import {
  LEGO_EVENT_SEASON_LABEL,
  LEGO_EVENT_TITLE,
  LegoCountdownSnapshot,
  LegoUniverseEventState,
  isLegoUniverseLive,
} from '../game/legoUniverseEvent';
import { soundFx } from '../game/soundEffects';
import { DopamineBurst } from './DopamineBurst';

interface LegoUniverseModalProps {
  isOpen: boolean;
  legoEvent: LegoUniverseEventState;
  snapshot: LegoCountdownSnapshot;
  rightDeadZonePx?: number;
  onClose: () => void;
  onStackBrick: () => void;
  onClaimPrelaunchGift: () => {
    claimed: boolean;
    coinsAwarded: number;
    purpleShardsAwarded: number;
    scratchTicketsAwarded: number;
  };
  onToggleLegoPreview: () => void;
  onDeployLegoNow: () => void;
}

const BRICK_PALETTE = ['#D01012', '#F5CD2F', '#0055BF', '#16A34A', '#F97316'];

export const LegoUniverseModal: React.FC<LegoUniverseModalProps> = ({
  isOpen,
  legoEvent,
  snapshot,
  rightDeadZonePx = 0,
  onClose,
  onStackBrick,
  onClaimPrelaunchGift,
  onToggleLegoPreview,
  onDeployLegoNow,
}) => {
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [burstLabel, setBurstLabel] = useState<string | undefined>(undefined);
  const [burstSublabel, setBurstSublabel] = useState<string | undefined>(undefined);
  const bricksStackedRef = useRef(legoEvent.bricksStacked);
  bricksStackedRef.current = legoEvent.bricksStacked;
  const lastSnapTickRef = useRef(0);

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

  useEffect(() => {
    if (!isOpen) return;
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    let rafId = 0;

    const drawLegoBrick = (
      x: number,
      y: number,
      w: number,
      h: number,
      color: string,
      studCount: number
    ) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = '#09111f';
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      // Top plastic shine
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(x + 2, y + 2, w - 4, 3);

      // Studs
      const studW = Math.min(14, (w - 10) / Math.max(1, studCount));
      const gap = (w - studCount * studW) / (studCount + 1);
      for (let i = 0; i < studCount; i++) {
        const sx = x + gap + i * (studW + gap);
        ctx.fillStyle = color;
        ctx.fillRect(sx, y - 5, studW, 5);
        ctx.strokeRect(sx, y - 5, studW, 5);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(sx + 1, y - 4, studW - 2, 1.5);
      }
      ctx.restore();
    };

    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Night baseplate skyline
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#07142b');
      bg.addColorStop(0.65, '#0c2347');
      bg.addColorStop(1, '#123161');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Studded baseplate floor
      const floorY = h - 28;
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, floorY, w, 28);
      ctx.fillStyle = '#22c55e';
      for (let sx = 10; sx < w - 8; sx += 24) {
        ctx.fillRect(sx, floorY - 4, 12, 4);
      }

      // Floating brick dust
      for (let i = 0; i < 8; i++) {
        const px = ((i * 57 + frame * 0.7) % (w + 20)) - 10;
        const py = 18 + Math.sin(frame * 0.04 + i) * 12 + (i % 3) * 26;
        ctx.fillStyle = BRICK_PALETTE[i % BRICK_PALETTE.length];
        ctx.globalAlpha = 0.35;
        ctx.fillRect(px, py, 8, 5);
      }
      ctx.globalAlpha = 1;

      // Stack of player-clicked bricks on left side
      const visibleStacks = Math.min(7, 2 + bricksStackedRef.current);
      for (let b = 0; b < visibleStacks; b++) {
        const bw = 72 - (b % 2) * 8;
        const bx = 26 + (b % 2) * 4;
        const by = floorY - (b + 1) * 16;
        const bounce = b === visibleStacks - 1 && Date.now() - lastSnapTickRef.current < 260
          ? -Math.sin(((Date.now() - lastSnapTickRef.current) / 260) * Math.PI) * 8
          : 0;
        drawLegoBrick(bx, by + bounce, bw, 16, BRICK_PALETTE[b % BRICK_PALETTE.length], 3);
      }

      // Center-right Animated LEGO Minifig Warrior Preview
      const mx = w * 0.68;
      const bob = Math.sin(frame * 0.08) * 3;
      const my = floorY - 76 + bob;

      // Legs
      ctx.fillStyle = '#0055BF';
      ctx.strokeStyle = '#09111f';
      ctx.lineWidth = 2;
      ctx.fillRect(mx - 15, my + 44, 13, 28);
      ctx.strokeRect(mx - 15, my + 44, 13, 28);
      ctx.fillRect(mx + 2, my + 44, 13, 28);
      ctx.strokeRect(mx + 2, my + 44, 13, 28);

      // Torso (Red brick armor)
      ctx.fillStyle = '#D01012';
      ctx.beginPath();
      ctx.moveTo(mx - 18, my + 12);
      ctx.lineTo(mx + 18, my + 12);
      ctx.lineTo(mx + 21, my + 44);
      ctx.lineTo(mx - 21, my + 44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold S2 emblem on chest
      ctx.fillStyle = '#F5CD2F';
      ctx.fillRect(mx - 8, my + 20, 16, 14);
      ctx.strokeRect(mx - 8, my + 20, 16, 14);

      // Arms + C-clamp hands
      const waveArm = Math.sin(frame * 0.1) * 0.25;
      ctx.save();
      ctx.translate(mx + 20, my + 16);
      ctx.rotate(-0.4 + waveArm);
      ctx.fillStyle = '#D01012';
      ctx.fillRect(0, 0, 10, 22);
      ctx.strokeRect(0, 0, 10, 22);
      ctx.fillStyle = '#F5CD2F';
      ctx.beginPath();
      ctx.arc(5, 25, 6, 0.3, Math.PI * 1.7);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#F5CD2F';
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(mx - 20, my + 16);
      ctx.rotate(0.25 - waveArm * 0.5);
      ctx.fillStyle = '#D01012';
      ctx.fillRect(-10, 0, 10, 22);
      ctx.strokeRect(-10, 0, 10, 22);
      ctx.restore();

      // Classic Yellow Minifig Head + Stud
      ctx.fillStyle = '#F5CD2F';
      ctx.strokeStyle = '#09111f';
      ctx.lineWidth = 2;
      ctx.fillRect(mx - 7, my - 19, 14, 6);
      ctx.strokeRect(mx - 7, my - 19, 14, 6);
      ctx.beginPath();
      ctx.roundRect(mx - 14, my - 13, 28, 25, 6);
      ctx.fill();
      ctx.stroke();

      // Classic Eyes & Determined Smirk
      ctx.fillStyle = '#111827';
      ctx.fillRect(mx - 7, my - 5, 4, 5);
      ctx.fillRect(mx + 3, my - 5, 4, 5);
      ctx.beginPath();
      ctx.arc(mx, my + 4, 6, 0.15, Math.PI - 0.15);
      ctx.lineWidth = 2;
      ctx.stroke();

      // Floating Tag
      ctx.fillStyle = '#fde047';
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`BRICKS STACKED: ${bricksStackedRef.current}`, w * 0.25, 22);

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [isOpen]);

  const handleBrickStageClick = () => {
    lastSnapTickRef.current = Date.now();
    soundFx.playBrickSnap();
    onStackBrick();
  };

  const handleGiftClaim = () => {
    const res = onClaimPrelaunchGift();
    if (res.claimed) {
      soundFx.playVictory();
      setBurstLabel('+1,500 C + 6P + TICKET!');
      setBurstSublabel('LEGO UNIVERSE PRE-LAUNCH KIT');
      setBurstKey((k) => k + 1);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#030916]/88 backdrop-blur-sm select-none box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            data-testid="lego-universe-modal"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="relative w-full max-w-2xl lego-brick-card rounded-2xl overflow-hidden text-white max-h-[92dvh] overflow-y-auto"
          >
            <DopamineBurst triggerKey={burstKey} label={burstLabel} sublabel={burstSublabel} accent="gold" />

            {/* Top Plastic LEGO Stud Strip */}
            <div className="lego-stud-bar bg-[#D01012] border-b border-yellow-300/60" />

            <div className="p-4 sm:p-5 space-y-4">
              <button
                type="button"
                data-testid="btn-close-lego-modal"
                onClick={() => {
                  soundFx.playUiClick();
                  onClose();
                }}
                aria-label="Close Lego Universe Teaser"
                className="absolute top-5 right-4 w-8 h-8 rounded-lg bg-[#D01012] hover:bg-[#ef4444] border border-yellow-300 text-white font-bold flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="flex items-start gap-3 pr-10">
                <div className="w-12 h-12 rounded-xl lego-cta-brick flex items-center justify-center shrink-0">
                  <Blocks className="w-6 h-6 text-slate-950" />
                </div>
                <div>
                  <div className="text-[10px] font-num font-black uppercase tracking-widest text-yellow-300">
                    {LEGO_EVENT_SEASON_LABEL} · {isLegoUniverseLive() ? 'LIVE NOW' : 'NEXT UPDATE TEASER'}
                  </div>
                  <h2 className="font-display font-black italic text-2xl sm:text-3xl uppercase tracking-wide leading-none text-white mt-0.5">
                    {LEGO_EVENT_TITLE}
                  </h2>
                  <p className="text-xs font-body text-sky-100/90 mt-1">
                    {isLegoUniverseLive()
                      ? 'LEGO Universe is live! Play as Lego Man Speed and battle inside Lego Man World.'
                      : 'Full studded LEGO brick UI takeover launches tomorrow at 3:00 PM — countdown keeps ticking in the background.'}
                  </p>
                </div>
              </div>

              {/* Live Studded Countdown Block */}
              <div className="rounded-xl lego-brick-red p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-num font-black uppercase tracking-widest text-yellow-200 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {isLegoUniverseLive() || snapshot.phase === 'LIVE_LEGO'
                          ? 'LIVE NOW · LEGO MAN SPEED & LEGO MAN WORLD DEPLOYED'
                          : snapshot.phase === 'OVERTIME'
                          ? 'MISSED 3:00 PM WINDOW — OVERTIME ROLLING DROP'
                          : `LAUNCHES ${snapshot.targetTimeLabel.toUpperCase()}`}
                      </span>
                    </div>
                    <div
                      data-testid="lego-modal-main-clock"
                      className="font-display font-black text-4xl sm:text-5xl tracking-wider text-yellow-300 tabular-nums leading-none mt-1"
                    >
                      {isLegoUniverseLive() ? 'LIVE NOW' : snapshot.formattedMainClock}
                    </div>
                  </div>

                  {snapshot.phase === 'OVERTIME' && (
                    <div
                      data-testid="lego-overtime-readout"
                      className="rounded-xl bg-[#091529]/90 border border-yellow-300/70 px-3 py-2 text-right font-num tabular-nums"
                    >
                      <div className="text-[9px] font-bold uppercase text-rose-300">OVERTIME (+UP)</div>
                      <div className="text-sm font-black text-white">{snapshot.formattedOvertimeClock}</div>
                      <div className="text-[9px] font-bold uppercase text-yellow-300 mt-1">DROP WAVE (DOWN)</div>
                      <div className="text-sm font-black text-yellow-300">{snapshot.formattedRollingClock}</div>
                    </div>
                  )}

                  {snapshot.phase === 'COUNTDOWN' && (
                    <div className="rounded-xl bg-[#091529]/85 border border-yellow-300/50 px-3 py-2 text-right font-num">
                      <div className="text-[9px] font-bold uppercase text-sky-200">IF MISSED AT 3 PM</div>
                      <div className="text-[11px] font-black text-yellow-200 mt-0.5">
                        Time climbs up &amp; rolls down until deployed
                      </div>
                    </div>
                  )}
                </div>

                {/* Studded Progress Bar */}
                <div className="mt-3 w-full h-3 rounded-md bg-[#091426] border border-yellow-200/40 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-sm bg-gradient-to-r from-yellow-300 via-amber-400 to-lime-400 transition-all duration-500"
                    style={{ width: `${snapshot.progressPct}%` }}
                  />
                </div>
              </div>

              {/* Interactive Brick-Stacking & Minifig Stage */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
                <div className="sm:col-span-7 rounded-xl overflow-hidden border-2 border-sky-400/70 bg-[#07142b] flex flex-col">
                  <canvas
                    ref={stageCanvasRef}
                    width={360}
                    height={160}
                    onClick={handleBrickStageClick}
                    className="w-full h-[160px] block cursor-pointer"
                    aria-label="Interactive Lego Brick Builder Stage"
                  />
                  <button
                    type="button"
                    data-testid="btn-stack-lego-brick"
                    onClick={handleBrickStageClick}
                    className="w-full py-2 bg-[#0055BF] hover:bg-[#0066db] text-white font-num font-black text-xs uppercase tracking-wider border-t border-sky-300/50 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5 text-yellow-300" />
                    <span>SNAP BRICK TO TOWER ({legoEvent.bricksStacked})</span>
                  </button>
                </div>

                {/* Patch Highlights + Pre-Launch Gift */}
                <div className="sm:col-span-5 flex flex-col justify-between gap-2.5">
                  <div className="rounded-xl lego-brick-blue p-3 space-y-1.5 text-xs font-num">
                    <div className="text-[10px] font-black uppercase tracking-wider text-yellow-300">
                      SEASON 2 UPDATE INCLUDES
                    </div>
                    <div className="text-white font-bold">· New Fighter: Lego Man Speed (LEGO + Flash)</div>
                    <div className="text-sky-100 font-bold">· New Map: Lego Man World (Brick Arena)</div>
                    <div className="text-sky-100 font-bold">· Full Studded LEGO Brick UI Overhaul</div>
                  </div>

                  <button
                    type="button"
                    data-testid="btn-claim-lego-prelaunch"
                    disabled={legoEvent.prelaunchClaimed}
                    onClick={handleGiftClaim}
                    className={`w-full py-2.5 px-3 rounded-xl font-display font-black text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
                      legoEvent.prelaunchClaimed
                        ? 'bg-emerald-950/75 border-2 border-emerald-400/70 text-emerald-200 cursor-default'
                        : 'lego-cta-brick'
                    }`}
                  >
                    <Gift className="w-4 h-4" />
                    <span>
                      {legoEvent.prelaunchClaimed
                        ? 'PRE-LAUNCH KIT CLAIMED'
                        : 'CLAIM FREE KIT (+1,500C + 6P + TICKET)'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Action Footer: Preview LEGO UI / Deploy Now */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-sky-400/30">
                <button
                  type="button"
                  data-testid="btn-toggle-lego-preview"
                  onClick={() => {
                    soundFx.playBrickSnap();
                    onToggleLegoPreview();
                  }}
                  className={`px-4 py-2.5 rounded-xl font-display font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 cursor-pointer border-2 transition-colors ${
                    snapshot.isLegoThemeActive
                      ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                      : 'bg-[#0055BF] hover:bg-[#0066db] text-white border-yellow-300'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  <span>
                    {legoEvent.legoUiActivated
                      ? 'LEGO UNIVERSE UI ACTIVE'
                      : legoEvent.legoPreviewMode
                      ? 'EXIT LEGO UI PREVIEW'
                      : 'PREVIEW LEGO UNIVERSE UI NOW'}
                  </span>
                </button>

                {snapshot.phase === 'OVERTIME' && !legoEvent.legoUiActivated && (
                  <button
                    type="button"
                    data-testid="btn-deploy-lego-now"
                    onClick={() => {
                      soundFx.playVictory();
                      onDeployLegoNow();
                    }}
                    className="px-4 py-2.5 rounded-xl lego-cta-brick font-display font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>ACTIVATE LEGO UPDATE NOW</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playUiClick();
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-600 text-slate-100 font-num font-bold text-xs uppercase cursor-pointer ml-auto"
                >
                  BACK TO LOBBY
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
