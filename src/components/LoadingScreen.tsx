/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Blocks, Swords, Waves, Zap } from 'lucide-react';
import { CHARACTER_LIST, CharacterId, PLAYABLE_CHARACTERS } from '../game/characters';
import { getFighterPresentation } from '../game/uiPresentation';
import { isSummerWindActive, SUMMER_WIND_EVENT } from '../game/summerWindEvent';
import { isLegoUniverseLive, LEGO_EVENT_SEASON_LABEL } from '../game/legoUniverseEvent';
import { BrandEmblemSvg } from './BrandEmblemSvg';
import summerBeachArenaArt from '../assets/images/summer_wind_beach_arena_1795811318003.jpg';
import beachDudeCrestArt from '../assets/images/beach_dude_crest_1795811318172.jpg';

import duelNarutoImg from '../assets/images/duel_naruto_kurama_1795755222448.jpg';
import duelWhite2TitanImg from '../assets/images/duel_white2_titan_1795755661242.jpg';
import duelFlashImg from '../assets/images/duel_flash_lightning_1795755223599.jpg';
import duelCragElementalImg from '../assets/images/duel_crag_elemental_1795755663402.jpg';
import duelWarriorBoxerImg from '../assets/images/duel_warrior_boxer_1795755223817.jpg';
import duelKuramaGalaxyImg from '../assets/images/duel_narutokurama_galaxyman_1795755662415.jpg';
import duelQattaraMasterImg from '../assets/images/duel_qattara_master_1795755225145.jpg';
import duelKuramaMonkeyImg from '../assets/images/fight_kurama_vs_monkeyking_1795754951534.jpg';
import duelSpidermanTentacleImg from '../assets/images/duel_spiderman_tentacle_1795755226172.jpg';
import duelMechMeccaImg from '../assets/images/duel_mech_mecca_1795755665487.jpg';
import duelMonkeyKingDragonImg from '../assets/images/duel_monkeyking_dragon_1795755226261.jpg';
import duelLightAimbotImg from '../assets/images/duel_light_aimbot_1795755665646.jpg';
import duelSupermanNovaImg from '../assets/images/duel_superman_nova_1795755227299.jpg';
import duelGangsterGunGirlImg from '../assets/images/duel_gangster_gungirl_1795755228287.jpg';

export interface LoadingDuelScene {
  id: string;
  image: string;
  leftId: CharacterId;
  rightId: CharacterId;
  shortPair: string;
  arena: string;
  tip: string;
}

export const LOADING_DURATION_MS = 10500;

export const LOADING_DUELS: LoadingDuelScene[] = [
  {
    id: 'naruto-rage',
    image: duelNarutoImg,
    leftId: 'naruto',
    rightId: 'narutorage1',
    shortPair: 'Naruto vs Rage',
    arena: 'Classic Dojo',
    tip: 'Press Down + Up during close strings to trigger a Ground-Bounce extender.',
  },
  {
    id: 'white2-titan',
    image: duelWhite2TitanImg,
    leftId: 'white2',
    rightId: 'titan',
    shortPair: 'Pro V2 vs Titan',
    arena: 'Colosseum Ruins',
    tip: 'Stickman Pro V2 links free Flow Steps to extend close-range combo strings.',
  },
  {
    id: 'flash-lightning',
    image: duelFlashImg,
    leftId: 'lightning',
    rightId: 'lightning2',
    shortPair: 'Flash vs Storm',
    arena: 'Storm Colosseum',
    tip: 'Save Burst Dash (Shift) for multi-hit combos instead of burning evades early.',
  },
  {
    id: 'crag-elemental',
    image: duelCragElementalImg,
    leftId: 'crag',
    rightId: 'elemental',
    shortPair: 'Crag vs Earth',
    arena: 'Tectonic Canyon',
    tip: 'Colossal brawlers trade speed for devastating armor-breaking heavy strikes.',
  },
  {
    id: 'warrior-boxer',
    image: duelWarriorBoxerImg,
    leftId: 'warrior',
    rightId: 'boxer',
    shortPair: 'Warrior vs Boxer',
    arena: 'Underground Pit',
    tip: 'Heavy finishers launch rivals into arena walls for bonus rebound damage.',
  },
  {
    id: 'kurama-galaxy',
    image: duelKuramaGalaxyImg,
    leftId: 'narutokurama',
    rightId: 'galaxyman',
    shortPair: 'Kurama vs Galaxy',
    arena: 'Astral Shrine',
    tip: 'Watch out for cinematic Ultimate locks — evades cannot interrupt cutscene finishers.',
  },
  {
    id: 'qattara-master',
    image: duelQattaraMasterImg,
    leftId: 'qattara',
    rightId: 'master',
    shortPair: 'Swords vs Shadow',
    arena: 'Frozen Temple',
    tip: 'Attack from beyond 130px to unleash character-specific Far M1 strikes.',
  },
  {
    id: 'kurama-monkeyking',
    image: duelKuramaMonkeyImg,
    leftId: 'narutokurama',
    rightId: 'monkeyking',
    shortPair: 'Kurama vs Sage',
    arena: 'Mountain Shrine',
    tip: 'Powerhouse fighters like Naruto Kurama and Monkey King chain high-damage combos to dominate the arena.',
  },
  {
    id: 'spiderman-tentacle',
    image: duelSpidermanTentacleImg,
    leftId: 'spiderman',
    rightId: 'tentacle2',
    shortPair: 'Spider vs Iron',
    arena: 'Rooftop Dusk',
    tip: 'Fill your Ultimate Meter to 100% to unlock C, V, B, and N finishers.',
  },
  {
    id: 'mech-mecca',
    image: duelMechMeccaImg,
    leftId: 'mech',
    rightId: 'mecca',
    shortPair: 'Mech vs Mecca',
    arena: 'Cyber Foundry',
    tip: 'Drop tactical floor traps with Down + Attack to catch rushing opponents.',
  },
  {
    id: 'monkeyking-dragon',
    image: duelMonkeyKingDragonImg,
    leftId: 'monkeyking',
    rightId: 'dragon',
    shortPair: 'Sage vs Drag On',
    arena: 'Mountain Dojo',
    tip: 'Time an Uppercut (Up) after Hit 2 to carry grounded foes into aerial juggles.',
  },
  {
    id: 'light-aimbot',
    image: duelLightAimbotImg,
    leftId: 'light',
    rightId: 'aimbot',
    shortPair: 'Light vs Aimbot',
    arena: 'Neon Grid',
    tip: 'Cross-up dash toward the arena center when cornered against a wall.',
  },
  {
    id: 'superman-nova',
    image: duelSupermanNovaImg,
    leftId: 'superman',
    rightId: 'nova',
    shortPair: 'Steel vs Nova',
    arena: 'Skyline Arena',
    tip: 'Ranked victories charge Victory Crates, Supply Spins, and Win Streaks.',
  },
  {
    id: 'gangster-gungirl',
    image: duelGangsterGunGirlImg,
    leftId: 'gangster',
    rightId: 'gungirl',
    shortPair: 'Mob vs Guns',
    arena: 'Midnight Alley',
    tip: 'Test any locked fighter inside the Training Dojo before unlocking them.',
  },
];

export function getLoadingPhaseLabel(progress: number): string {
  if (progress < 22) return `Loading ${CHARACTER_LIST.length} Fighter Movesets`;
  if (progress < 46) return 'Preparing Battle Arenas';
  if (progress < 70) return 'Initializing Combat Physics';
  if (progress < 92) return 'Calibrating AI Difficulty Tiers';
  return 'Entering Arena';
}

interface LoadingScreenProps {
  onComplete: () => void;
  rightDeadZonePx?: number;
  isNarrowSafeArea?: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onComplete,
  rightDeadZonePx = 0,
  isNarrowSafeArea = false,
}) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Preload all 14 duel artworks immediately for flicker-free crossfades
  useEffect(() => {
    LOADING_DUELS.forEach((duel) => {
      const img = new Image();
      img.src = duel.image;
    });
  }, []);

  // Hardcoded deterministic progress ramp (no skip control)
  useEffect(() => {
    const start = performance.now();
    let rafId = 0;
    let exitTimer: number | undefined;

    const tick = (now: number) => {
      const elapsed = now - start;
      const linear = Math.min(1, elapsed / LOADING_DURATION_MS);
      // Slight realistic easing so early assets ramp briskly and final stage settles cleanly
      const eased =
        linear < 0.85
          ? (linear / 0.85) * 90
          : 90 + ((linear - 0.85) / 0.15) * 10;
      const clamped = Math.min(100, Math.max(0, eased));
      setProgress(clamped);

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (!completedRef.current) {
        completedRef.current = true;
        setProgress(100);
        setExiting(true);
        exitTimer = window.setTimeout(() => {
          onCompleteRef.current();
        }, 360);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (exitTimer) window.clearTimeout(exitTimer);
    };
  }, []);

  const activeIndex = Math.min(
    LOADING_DUELS.length - 1,
    Math.floor((progress / 100) * LOADING_DUELS.length)
  );
  const activeDuel = LOADING_DUELS[activeIndex];
  const leftChar = PLAYABLE_CHARACTERS[activeDuel.leftId] || PLAYABLE_CHARACTERS.white;
  const rightChar = PLAYABLE_CHARACTERS[activeDuel.rightId] || PLAYABLE_CHARACTERS.dragon;
  const leftPres = getFighterPresentation(leftChar.id);
  const rightPres = getFighterPresentation(rightChar.id);
  const roundedPercent = Math.round(progress);
  const phaseLabel = getLoadingPhaseLabel(progress);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  if (isLegoUniverseLive()) {
    return (
      <div
        data-testid="loading-screen"
        aria-busy={progress < 100}
        aria-label="Loading Stickman Pro Combat LEGO Universe Season 2 Chapter 1"
        className={`fixed inset-0 z-[100] lego-baseplate text-slate-100 select-none overflow-hidden transition-opacity duration-350 ${
          exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {rightDeadZonePx > 0 && (
          <div
            aria-hidden="true"
            className="fixed top-0 right-0 bottom-0 bg-[#020204] pointer-events-none z-30 border-l-2 border-[#09111F]"
            style={{ width: `${rightDeadZonePx}px` }}
          />
        )}

        <div
          className="relative h-full flex flex-col justify-between overflow-hidden"
          style={{
            width: rightDeadZonePx > 0 ? `calc(100% - ${rightDeadZonePx}px)` : '100%',
          }}
        >
          {/* Full-Bleed Duel Artwork with Deep Studded Navy Scrim */}
          <div className="absolute inset-0 z-0 overflow-hidden bg-[#0B1628]">
            {LOADING_DUELS.map((duel, idx) => {
              const isActive = idx === activeIndex;
              const hasFailed = Boolean(failedImages[duel.id]);
              return (
                <div
                  key={duel.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                    isActive ? 'opacity-70' : 'opacity-0'
                  }`}
                >
                  {hasFailed ? (
                    <div className="w-full h-full bg-[#0B1628] flex items-center justify-center">
                      <Blocks className="w-16 h-16 text-[#F5CD2F]/35" />
                    </div>
                  ) : (
                    <img
                      src={duel.image}
                      alt={`${PLAYABLE_CHARACTERS[duel.leftId]?.name ?? duel.leftId} fighting ${
                        PLAYABLE_CHARACTERS[duel.rightId]?.name ?? duel.rightId
                      }`}
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(duel.id)}
                      className={`w-full h-full object-cover object-center ${
                        prefersReducedMotion ? '' : 'transition-transform duration-[1400ms] ease-out'
                      }`}
                      style={{
                        transform: prefersReducedMotion || !isActive ? 'scale(1)' : 'scale(1.045)',
                      }}
                    />
                  )}
                </div>
              );
            })}

            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(11,22,40,0.88) 0%, rgba(11,22,40,0.48) 42%, rgba(11,22,40,0.98) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-30 lego-stud-strip"
            />
          </div>

          {/* Top LEGO Studded Header Strip */}
          <header
            className={`relative z-10 shrink-0 flex items-center justify-between gap-4 border-b-2 border-[#09111F] bg-[#0B1628]/95 ${
              isNarrowSafeArea ? 'px-4 py-2.5' : 'px-5 sm:px-8 py-3 sm:py-4'
            }`}
          >
            <BrandEmblemSvg compact={isNarrowSafeArea} />

            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-100 tracking-wide whitespace-nowrap">
              <div className="hidden md:flex items-center gap-2 rounded-md border-2 border-[#09111F] bg-[#F5CD2F] text-slate-950 px-3 py-1 shadow-[0_3px_0_#9a6b00]">
                <Zap className="w-3.5 h-3.5 text-[#D01012] fill-[#D01012]" />
                <span className="font-num text-[11px] font-black uppercase tracking-wider">
                  {LEGO_EVENT_SEASON_LABEL} · NEW: LEGO MAN SPEED &amp; LEGO MAN WORLD
                </span>
              </div>
              <span className="font-num font-black tabular-nums text-[#F5CD2F] bg-[#0055BF] border-2 border-[#09111F] px-2.5 py-1 rounded">
                {String(activeIndex + 1).padStart(2, '0')} / {String(LOADING_DUELS.length).padStart(2, '0')}
              </span>
              <span className="hidden sm:inline font-display font-bold uppercase text-white">
                {activeDuel.arena}
              </span>
            </div>
          </header>

          {/* Bottom-Aligned VS Spotlight + Studded Matchup Bricks + LEGO Progress Bar */}
          <div
            className={`relative z-10 flex-1 min-h-0 flex flex-col justify-end ${
              isNarrowSafeArea ? 'px-4 pb-3 gap-2.5' : 'px-5 sm:px-8 pb-4 sm:pb-6 gap-3 sm:gap-4'
            }`}
          >
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#D01012] border-2 border-[#09111F] text-[10px] font-num font-black uppercase tracking-widest text-white mb-1.5 shadow-[0_3px_0_#66070a]">
                <Blocks className="w-3.5 h-3.5 text-[#F5CD2F]" />
                <span>LEGO UNIVERSE · FLASH-FORGED SPEED UPDATE</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span
                  className="font-display font-black italic uppercase tracking-wide text-2xl sm:text-4xl leading-none whitespace-nowrap drop-shadow-[0_3px_0_#09111F]"
                  style={{ color: leftPres.accentHex }}
                >
                  {leftChar.name}
                </span>

                <span className="font-display font-black italic text-lg sm:text-2xl text-[#F5CD2F] tracking-widest whitespace-nowrap drop-shadow-[0_2px_0_#09111F]">
                  VS
                </span>

                <span
                  className="font-display font-black italic uppercase tracking-wide text-2xl sm:text-4xl leading-none whitespace-nowrap drop-shadow-[0_3px_0_#09111F]"
                  style={{ color: rightPres.accentHex }}
                >
                  {rightChar.name}
                </span>
              </div>

              <div className="hidden lg:flex items-center gap-2 mt-1 text-xs font-semibold text-amber-200">
                <span>{leftPres.combatBrief}</span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span>{rightPres.combatBrief}</span>
              </div>

              <p className="mt-1 text-xs sm:text-sm text-white font-medium max-w-2xl leading-snug drop-shadow-[0_2px_0_#09111F]">
                {activeDuel.tip}
              </p>
            </div>

            {/* Featured Matchup Bricks */}
            <div
              aria-label="Featured fighting matchups"
              className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2"
            >
              {LOADING_DUELS.map((duel, idx) => {
                const isActive = idx === activeIndex;
                const isPassed = idx < activeIndex;
                const hasFailed = Boolean(failedImages[duel.id]);
                return (
                  <div
                    key={duel.id}
                    className={`relative aspect-video overflow-hidden rounded border-2 transition-all duration-300 ${
                      isActive
                        ? 'border-[#F5CD2F] ring-2 ring-[#D01012] shadow-[0_4px_0_#9a6b00] scale-[1.04] z-10'
                        : isPassed
                        ? 'border-[#0055BF] opacity-90'
                        : 'border-[#1e3a6d] opacity-65'
                    }`}
                  >
                    {hasFailed ? (
                      <div className="w-full h-full bg-[#0B1628] flex items-center justify-center">
                        <Blocks className="w-4 h-4 text-[#F5CD2F]/60" />
                      </div>
                    ) : (
                      <img
                        src={duel.image}
                        alt={duel.shortPair}
                        referrerPolicy="no-referrer"
                        onError={() => handleImageError(duel.id)}
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#09111F]/95 via-[#09111F]/20 to-transparent"
                    />
                    <div className="absolute inset-x-1.5 bottom-1 flex items-center justify-between gap-1">
                      <span
                        className={`text-[9px] sm:text-[10.5px] font-display font-black tracking-wide truncate leading-none ${
                          isActive ? 'text-[#F5CD2F]' : 'text-white'
                        }`}
                      >
                        {duel.shortPair}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Studded Red & Yellow Blocky LEGO Progress Bar */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-display font-bold uppercase tracking-wider text-white truncate">
                  {phaseLabel}
                </span>
                <span
                  data-testid="loading-percent"
                  className="font-num font-black tabular-nums text-[#F5CD2F] shrink-0"
                >
                  {roundedPercent}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={roundedPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Loading progress"
                className="relative w-full h-4 sm:h-4.5 bg-[#09111F] border-2 border-[#0055BF] rounded overflow-hidden p-[2px] shadow-[0_4px_0_#050a14]"
              >
                <div
                  className="h-full w-full origin-left rounded-sm bg-gradient-to-r from-[#D01012] via-[#F5CD2F] to-[#16A34A] relative overflow-hidden lego-stud-strip"
                  style={{
                    transform: `scaleX(${Math.max(0.015, progress / 100)})`,
                    willChange: 'transform',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isSummerWindActive()) {
    return (
      <div
        data-testid="loading-screen"
        aria-busy={progress < 100}
        aria-label="Loading Stickman Pro Combat"
        className={`fixed inset-0 z-[100] bg-[#050508] text-slate-100 select-none overflow-hidden transition-opacity duration-350 ${
          exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Right Crack Blackout Barrier when active */}
        {rightDeadZonePx > 0 && (
          <div
            aria-hidden="true"
            className="fixed top-0 right-0 bottom-0 bg-[#020204] pointer-events-none z-30 border-l border-slate-800/40"
            style={{ width: `${rightDeadZonePx}px` }}
          />
        )}

        <div
          className="relative h-full flex flex-col justify-between overflow-hidden"
          style={{
            width: rightDeadZonePx > 0 ? `calc(100% - ${rightDeadZonePx}px)` : '100%',
          }}
        >
          {/* Full-Bleed Crossfading Duel Artwork Stage */}
          <div className="absolute inset-0 z-0 overflow-hidden bg-[#050508]">
            {LOADING_DUELS.map((duel, idx) => {
              const isActive = idx === activeIndex;
              const hasFailed = Boolean(failedImages[duel.id]);
              return (
                <div
                  key={duel.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {hasFailed ? (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#0a0d16] to-slate-950 flex items-center justify-center">
                      <Swords className="w-16 h-16 text-amber-400/30" />
                    </div>
                  ) : (
                    <img
                      src={duel.image}
                      alt={`${PLAYABLE_CHARACTERS[duel.leftId]?.name ?? duel.leftId} fighting ${
                        PLAYABLE_CHARACTERS[duel.rightId]?.name ?? duel.rightId
                      }`}
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(duel.id)}
                      className={`w-full h-full object-cover object-center ${
                        prefersReducedMotion
                          ? ''
                          : 'transition-transform duration-[1400ms] ease-out'
                      }`}
                      style={{
                        transform:
                          prefersReducedMotion || !isActive
                            ? 'scale(1)'
                            : 'scale(1.045)',
                      }}
                    />
                  )}
                </div>
              );
            })}

            {/* Measured contrast scrims so artwork pops cleanly in center while HUD text stays ultra-legible */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#050508]/85 via-transparent to-[#050508]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#050508] via-[#050508]/82 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-[#050508]/75 via-[#050508]/25 to-transparent"
            />
          </div>

          {/* Top Header Strip */}
          <header
            className={`relative z-10 shrink-0 flex items-center justify-between gap-4 ${
              isNarrowSafeArea ? 'px-4 pt-3' : 'px-5 sm:px-8 pt-4 sm:pt-5'
            }`}
          >
            <BrandEmblemSvg compact={isNarrowSafeArea} />

            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300 tracking-wide whitespace-nowrap">
              <span className="font-num font-bold tabular-nums text-amber-300">
                Matchup {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(LOADING_DUELS.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className="hidden sm:inline text-slate-200">{activeDuel.arena}</span>
            </div>
          </header>

          {/* Bottom-Aligned VS Spotlight + 8-Image Fighting Stance Reel + Progress Bar */}
          <div
            className={`relative z-10 flex-1 min-h-0 flex flex-col justify-end ${
              isNarrowSafeArea
                ? 'px-4 pb-3 gap-2.5'
                : 'px-5 sm:px-8 pb-4 sm:pb-6 gap-3 sm:gap-4'
            }`}
          >
            {/* Active Fighter VS Callout */}
            <div className="max-w-4xl">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span
                  className="font-display font-black italic uppercase tracking-wide text-2xl sm:text-4xl leading-none whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                  style={{ color: leftPres.accentHex }}
                >
                  {leftChar.name}
                </span>

                <span className="font-display font-black italic text-lg sm:text-2xl text-white/90 tracking-widest whitespace-nowrap">
                  VS
                </span>

                <span
                  className="font-display font-black italic uppercase tracking-wide text-2xl sm:text-4xl leading-none whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                  style={{ color: rightPres.accentHex }}
                >
                  {rightChar.name}
                </span>
              </div>

              <div className="hidden lg:flex items-center gap-2 mt-1 text-xs font-medium text-slate-300">
                <span>{leftPres.combatBrief}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>{rightPres.combatBrief}</span>
              </div>

              <p className="mt-1 text-xs sm:text-sm text-slate-200/95 font-normal max-w-2xl leading-snug drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                {activeDuel.tip}
              </p>
            </div>

            {/* Multi-Image Fighting Stance Gallery Strip (All 14 Duel Images Visible) */}
            <div
              aria-label="Featured fighting matchups"
              className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2"
            >
              {LOADING_DUELS.map((duel, idx) => {
                const isActive = idx === activeIndex;
                const isPassed = idx < activeIndex;
                const hasFailed = Boolean(failedImages[duel.id]);
                return (
                  <div
                    key={duel.id}
                    className={`relative aspect-video overflow-hidden rounded-md border transition-all duration-300 ${
                      isActive
                        ? 'border-amber-400 ring-1 ring-amber-300/70 shadow-[0_0_16px_rgba(251,191,36,0.35)] scale-[1.03] z-10'
                        : isPassed
                        ? 'border-slate-600/80 opacity-85'
                        : 'border-slate-800/90 opacity-65'
                    }`}
                  >
                    {hasFailed ? (
                      <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                        <Swords className="w-4 h-4 text-slate-500" />
                      </div>
                    ) : (
                      <img
                        src={duel.image}
                        alt={duel.shortPair}
                        referrerPolicy="no-referrer"
                        onError={() => handleImageError(duel.id)}
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                    />
                    <div className="absolute inset-x-1.5 bottom-1 flex items-center justify-between gap-1">
                      <span
                        className={`text-[9px] sm:text-[10.5px] font-display font-bold tracking-wide truncate leading-none ${
                          isActive ? 'text-amber-300' : 'text-slate-200'
                        }`}
                      >
                        {duel.shortPair}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Hardcoded Loading Progress Bar (No Skip Control) */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-medium text-slate-200 tracking-wide truncate">
                  {phaseLabel}
                </span>
                <span
                  data-testid="loading-percent"
                  className="font-num font-bold tabular-nums text-amber-300 shrink-0"
                >
                  {roundedPercent}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={roundedPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Loading progress"
                className="w-full h-2.5 sm:h-3 bg-slate-900/95 border border-slate-700/80 arcade-chamfer-sm overflow-hidden p-[2px]"
              >
                <div
                  className="h-full w-full origin-left bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500"
                  style={{
                    transform: `scaleX(${Math.max(0.015, progress / 100)})`,
                    willChange: 'transform',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="loading-screen"
      aria-busy={progress < 100}
      aria-label="Loading Stickman Pro Combat Summer Wind Chapter 1"
      className={`fixed inset-0 z-[100] bg-[#041c2e] text-slate-100 select-none overflow-hidden transition-opacity duration-350 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Right Crack Blackout Barrier when active */}
      {rightDeadZonePx > 0 && (
        <div
          aria-hidden="true"
          className="fixed top-0 right-0 bottom-0 bg-[#020204] pointer-events-none z-30 border-l border-cyan-800/40"
          style={{ width: `${rightDeadZonePx}px` }}
        />
      )}

      <div
        className="relative h-full flex flex-col justify-between overflow-hidden"
        style={{
          width: rightDeadZonePx > 0 ? `calc(100% - ${rightDeadZonePx}px)` : '100%',
        }}
      >
        {/* Beach Backdrop + Crossfading Duel Artwork Stage */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#041c2e]">
          <img
            src={summerBeachArenaArt}
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
          />
          {LOADING_DUELS.map((duel, idx) => {
            const isActive = idx === activeIndex;
            const hasFailed = Boolean(failedImages[duel.id]);
            return (
              <div
                key={duel.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                  isActive ? 'opacity-90' : 'opacity-0'
                }`}
              >
                {hasFailed ? (
                  <div className="w-full h-full bg-gradient-to-br from-[#06263d] via-[#041c2e] to-[#02121f] flex items-center justify-center">
                    <Waves className="w-16 h-16 text-cyan-300/35" />
                  </div>
                ) : (
                  <img
                    src={duel.image}
                    alt={`${PLAYABLE_CHARACTERS[duel.leftId]?.name ?? duel.leftId} fighting ${
                      PLAYABLE_CHARACTERS[duel.rightId]?.name ?? duel.rightId
                    }`}
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError(duel.id)}
                    className={`w-full h-full object-cover object-center opacity-75 ${
                      prefersReducedMotion
                        ? ''
                        : 'transition-transform duration-[1400ms] ease-out'
                    }`}
                    style={{
                      transform:
                        prefersReducedMotion || !isActive
                          ? 'scale(1)'
                          : 'scale(1.045)',
                    }}
                  />
                )}
              </div>
            );
          })}

          {/* Warm coastal horizon glow + contrast scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 82% 14%, rgba(251,191,36,0.34), transparent 48%), linear-gradient(180deg, rgba(4,28,46,0.82) 0%, rgba(6,44,69,0.38) 44%, rgba(4,24,42,0.96) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-[#04182a] via-[#05233a]/88 to-transparent"
          />
        </div>

        {/* Top Header Strip */}
        <header
          className={`relative z-10 shrink-0 flex items-center justify-between gap-4 ${
            isNarrowSafeArea ? 'px-4 pt-3' : 'px-5 sm:px-8 pt-4 sm:pt-5'
          }`}
        >
          <BrandEmblemSvg compact={isNarrowSafeArea} />

          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-cyan-100 tracking-wide whitespace-nowrap">
            <div className="hidden md:flex items-center gap-2 rounded-lg border border-cyan-300/35 bg-[#06263d]/85 px-2.5 py-1">
              <img
                src={beachDudeCrestArt}
                alt="Beach Dude"
                className="w-5 h-5 rounded object-cover"
              />
              <span className="font-num text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {SUMMER_WIND_EVENT.seasonLabel} · New Fighter: Beach Dude
              </span>
            </div>
            <span className="font-num font-bold tabular-nums text-amber-300">
              Matchup {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(LOADING_DUELS.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-cyan-400/60">
              ·
            </span>
            <span className="hidden sm:inline text-cyan-100">{activeDuel.arena}</span>
          </div>
        </header>

        {/* Bottom-Aligned VS Spotlight + Duel Strip + Beach Wave Progress Bar */}
        <div
          className={`relative z-10 flex-1 min-h-0 flex flex-col justify-end ${
            isNarrowSafeArea
              ? 'px-4 pb-3 gap-2.5'
              : 'px-5 sm:px-8 pb-4 sm:pb-6 gap-3 sm:gap-4'
          }`}
        >
          {/* Active Fighter VS Callout */}
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-cyan-300 mb-1">
              <Waves className="w-3.5 h-3.5 text-amber-300" />
              <span>{SUMMER_WIND_EVENT.subtitle} · Tide Rising</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span
                className="font-display font-black italic uppercase tracking-wide text-2xl sm:text-4xl leading-none whitespace-nowrap drop-shadow-[0_2px_10px_rgba(2,18,31,0.9)]"
                style={{ color: leftPres.accentHex }}
              >
                {leftChar.name}
              </span>

              <span className="font-display font-black italic text-lg sm:text-2xl text-amber-200 tracking-widest whitespace-nowrap">
                VS
              </span>

              <span
                className="font-display font-black italic uppercase tracking-wide text-2xl sm:text-4xl leading-none whitespace-nowrap drop-shadow-[0_2px_10px_rgba(2,18,31,0.9)]"
                style={{ color: rightPres.accentHex }}
              >
                {rightChar.name}
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-2 mt-1 text-xs font-medium text-cyan-100/90">
              <span>{leftPres.combatBrief}</span>
              <span aria-hidden="true" className="text-cyan-400/70">·</span>
              <span>{rightPres.combatBrief}</span>
            </div>

            <p className="mt-1 text-xs sm:text-sm text-amber-50/95 font-normal max-w-2xl leading-snug drop-shadow-[0_1px_6px_rgba(2,18,31,0.95)]">
              {activeDuel.tip}
            </p>
          </div>

          {/* Featured Matchup Gallery Strip */}
          <div
            aria-label="Featured fighting matchups"
            className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2"
          >
            {LOADING_DUELS.map((duel, idx) => {
              const isActive = idx === activeIndex;
              const isPassed = idx < activeIndex;
              const hasFailed = Boolean(failedImages[duel.id]);
              return (
                <div
                  key={duel.id}
                  className={`relative aspect-video overflow-hidden rounded-lg border transition-all duration-300 ${
                    isActive
                      ? 'border-cyan-300 ring-2 ring-amber-300/80 shadow-[0_0_20px_rgba(34,211,238,0.45)] scale-[1.04] z-10'
                      : isPassed
                      ? 'border-cyan-500/45 opacity-85'
                      : 'border-cyan-900/70 opacity-65'
                  }`}
                >
                  {hasFailed ? (
                    <div className="w-full h-full bg-[#06263d] flex items-center justify-center">
                      <Waves className="w-4 h-4 text-cyan-400/60" />
                    </div>
                  ) : (
                    <img
                      src={duel.image}
                      alt={duel.shortPair}
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(duel.id)}
                      className="w-full h-full object-cover object-center"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#04182a]/90 via-[#04182a]/15 to-transparent"
                  />
                  <div className="absolute inset-x-1.5 bottom-1 flex items-center justify-between gap-1">
                    <span
                      className={`text-[9px] sm:text-[10.5px] font-display font-bold tracking-wide truncate leading-none ${
                        isActive ? 'text-amber-300' : 'text-cyan-100'
                      }`}
                    >
                      {duel.shortPair}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tropical Ocean-Wave Progress Bar */}
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="font-medium text-cyan-100 tracking-wide truncate">
                {phaseLabel}
              </span>
              <span
                data-testid="loading-percent"
                className="font-num font-black tabular-nums text-amber-300 shrink-0 drop-shadow-[0_1px_6px_rgba(251,191,36,0.45)]"
              >
                {roundedPercent}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={roundedPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Loading progress"
              className="relative w-full h-3 sm:h-3.5 bg-[#06263d]/95 border border-cyan-300/45 rounded-lg overflow-hidden p-[2px] shadow-[0_0_24px_rgba(6,182,212,0.3)]"
            >
              <div
                className="h-full w-full origin-left rounded-md bg-gradient-to-r from-cyan-400 via-amber-300 to-rose-400 relative overflow-hidden"
                style={{
                  transform: `scaleX(${Math.max(0.015, progress / 100)})`,
                  willChange: 'transform',
                }}
              >
                <div className="sw-gleam absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
