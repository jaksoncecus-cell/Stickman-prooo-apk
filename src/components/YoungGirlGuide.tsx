/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  TutorialStep,
  YOUNG_GIRL_TUTORIAL_STEPS,
  YoungGirlPose,
} from '../game/customCharacters';

interface YoungGirlPortraitProps {
  pose: YoungGirlPose;
  compact?: boolean;
}

export const YoungGirlPortrait: React.FC<YoungGirlPortraitProps> = ({
  pose,
  compact = false,
}) => {
  // Dynamic arm, hand, brow, mouth, and floating props per pose
  const isWave = pose === 'wave';
  const isPoint = pose === 'point';
  const isThink = pose === 'think';
  const isCheer = pose === 'cheer';
  const isProud = pose === 'proud';

  return (
    <motion.div
      key={pose}
      initial={{ y: 6, scale: 0.96, opacity: 0.85 }}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className={`relative flex items-center justify-center shrink-0 ${
        compact ? 'w-28 h-32' : 'w-36 h-44 sm:w-40 sm:h-48'
      }`}
    >
      {/* Subtle aura halo behind Young Girl */}
      <div
        className="absolute inset-2 rounded-full pointer-events-none opacity-45"
        style={{
          background: isCheer
            ? 'radial-gradient(circle, rgba(250,204,21,0.45) 0%, rgba(168,85,247,0.18) 55%, transparent 75%)'
            : isProud
            ? 'radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(168,85,247,0.2) 55%, transparent 75%)'
            : 'radial-gradient(circle, rgba(168,85,247,0.45) 0%, rgba(236,72,153,0.16) 55%, transparent 75%)',
        }}
      />

      <motion.svg
        viewBox="0 0 180 210"
        className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]"
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
        aria-label={`Young Girl character coach (${pose} pose)`}
      >
        <defs>
          <linearGradient id="ygHairGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="55%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#581c87" />
          </linearGradient>
          <linearGradient id="ygJacketGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="ygSkirtGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#be185d" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="90" cy="197" rx="34" ry="7" fill="rgba(2,6,23,0.65)" />

        {/* Back hair / twin ponytails */}
        <path
          d="M54 58 C34 66, 28 96, 40 120 C46 106, 52 94, 58 82 Z"
          fill="url(#ygHairGrad)"
          stroke="#1e1b4b"
          strokeWidth="2.5"
        />
        <path
          d="M126 58 C146 66, 152 96, 140 120 C134 106, 128 94, 122 82 Z"
          fill="url(#ygHairGrad)"
          stroke="#1e1b4b"
          strokeWidth="2.5"
        />
        {/* Hair scrunchie ribbons */}
        <circle cx="55" cy="60" r="5" fill="#facc15" stroke="#1e1b4b" strokeWidth="2" />
        <circle cx="125" cy="60" r="5" fill="#facc15" stroke="#1e1b4b" strokeWidth="2" />

        {/* Legs & sporty sneakers */}
        <path d="M77 152 L74 185" stroke="#fde6d8" strokeWidth="9" strokeLinecap="round" />
        <path d="M103 152 L106 185" stroke="#fde6d8" strokeWidth="9" strokeLinecap="round" />
        {/* Knee socks */}
        <path d="M75 167 L74 184" stroke="#f8fafc" strokeWidth="9.5" strokeLinecap="round" />
        <path d="M105 167 L106 184" stroke="#f8fafc" strokeWidth="9.5" strokeLinecap="round" />
        {/* Sneakers */}
        <ellipse cx="71" cy="189" rx="11" ry="6" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.2" />
        <ellipse cx="109" cy="189" rx="11" ry="6" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.2" />
        <path d="M63 192 H79 M101 192 H117" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />

        {/* Pleated Fighter Skirt */}
        <path
          d="M66 128 H114 L123 156 H57 Z"
          fill="url(#ygSkirtGrad)"
          stroke="#1e1b4b"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M78 130 L74 155 M90 130 V155 M102 130 L106 155" stroke="#9d174d" strokeWidth="1.8" />

        {/* Torso / Cropped Combat Hoodie Jacket */}
        <path
          d="M66 88 C66 84, 114 84, 114 88 L118 130 H62 Z"
          fill="url(#ygJacketGrad)"
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Inner white tee & star emblem */}
        <path d="M81 87 H99 L96 128 H84 Z" fill="#f8fafc" />
        <polygon
          points="90,99 92.5,104.5 98.5,105 94,109 95.3,115 90,111.8 84.7,115 86,109 81.5,105 87.5,104.5"
          fill="#facc15"
          stroke="#0f172a"
          strokeWidth="1.3"
        />
        {/* Neck */}
        <rect x="84" y="76" width="12" height="13" rx="5" fill="#fde6d8" />

        {/* Left Arm (viewer left) */}
        {isWave ? (
          <motion.g
            animate={{ rotate: [-6, 12, -6] }}
            transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
            style={{ transformOrigin: '66px 94px' }}
          >
            <path d="M66 94 L42 74 L34 52" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M66 94 L42 74 L34 52" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
            <circle cx="33" cy="48" r="6.5" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
          </motion.g>
        ) : isCheer ? (
          <g>
            <path d="M66 94 L45 68 L42 46" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="42" cy="43" r="6.5" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
            <circle cx="42" cy="43" r="9.5" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="3 3" />
          </g>
        ) : isProud ? (
          <g>
            <path d="M66 94 L48 112 L63 126" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="64" cy="126" r="5.5" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
          </g>
        ) : isThink ? (
          <g>
            <path d="M66 94 L50 118 L68 128" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="68" cy="128" r="5.5" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
          </g>
        ) : (
          <g>
            <path d="M66 94 L50 116 L60 128" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="61" cy="129" r="5.5" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
          </g>
        )}

        {/* Right Arm (viewer right) */}
        {isPoint ? (
          <motion.g
            animate={{ x: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
          >
            <path d="M114 94 L142 88 L162 84" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="163" cy="84" r="6" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
            <path d="M167 83 L175 81" stroke="#fde6d8" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        ) : isThink ? (
          <g>
            <path d="M114 94 L126 112 L103 82" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="101" cy="80" r="6" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
          </g>
        ) : isCheer ? (
          <g>
            <path d="M114 94 L135 68 L138 46" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="138" cy="43" r="6.5" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
            <circle cx="138" cy="43" r="9.5" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="3 3" />
          </g>
        ) : isProud ? (
          <g>
            <path d="M114 94 L132 112 L117 126" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="116" cy="126" r="5.5" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
          </g>
        ) : (
          <g>
            <path d="M114 94 L128 115 L118 128" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="117" cy="129" r="5.5" fill="#fde6d8" stroke="#0f172a" strokeWidth="2" />
          </g>
        )}

        {/* Head & Hair Crown */}
        <circle cx="90" cy="56" r="28" fill="#fde6d8" stroke="#0f172a" strokeWidth="2.4" />
        {/* Hair bangs */}
        <path
          d="M60 56 C59 30, 76 20, 90 20 C104 20, 121 30, 120 56 C115 44, 108 39, 99 45 C95 36, 86 35, 81 45 C73 39, 65 44, 60 56 Z"
          fill="url(#ygHairGrad)"
          stroke="#1e1b4b"
          strokeWidth="2.3"
        />
        {/* Pro Headband / Visor Clip */}
        <path d="M65 38 Q90 31 115 38" fill="none" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="109" cy="36" r="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.5" />

        {/* Expressive Eyes & Brows */}
        {isCheer ? (
          <>
            <path d="M74 56 Q79 50 84 56" fill="none" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M96 56 Q101 50 106 56" fill="none" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : isThink ? (
          <>
            <circle cx="79" cy="56" r="4" fill="#1e1b4b" />
            <circle cx="78" cy="54.5" r="1.4" fill="#ffffff" />
            <circle cx="101" cy="55" r="4" fill="#1e1b4b" />
            <circle cx="100" cy="53.5" r="1.4" fill="#ffffff" />
            <path d="M73 48 Q79 46 84 48" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
            <path d="M96 45 Q102 42 108 46" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="79" cy="56" rx="4.2" ry="5" fill="#1e1b4b" />
            <circle cx="77.5" cy="54" r="1.7" fill="#ffffff" />
            <ellipse cx="101" cy="56" rx="4.2" ry="5" fill="#1e1b4b" />
            <circle cx="99.5" cy="54" r="1.7" fill="#ffffff" />
            <path d="M73 48 Q79 45 85 48" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
            <path d="M95 48 Q101 45 107 48" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {/* Rosy cheeks */}
        <ellipse cx="71" cy="63" rx="4" ry="2.2" fill="#f472b6" opacity="0.45" />
        <ellipse cx="109" cy="63" rx="4" ry="2.2" fill="#f472b6" opacity="0.45" />

        {/* Mouth expression per pose */}
        {isThink ? (
          <path d="M86 68 Q90 66 95 68" fill="none" stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" />
        ) : isCheer || isWave ? (
          <path d="M82 65 Q90 76 98 65 Z" fill="#f43f5e" stroke="#1e1b4b" strokeWidth="2" />
        ) : (
          <path d="M83 66 Q90 73 97 66" fill="none" stroke="#1e1b4b" strokeWidth="2.4" strokeLinecap="round" />
        )}

        {/* Floating pose accent sparks / thought icon */}
        {isThink && (
          <g>
            <circle cx="136" cy="40" r="3" fill="#e2e8f0" />
            <circle cx="144" cy="31" r="4.5" fill="#e2e8f0" />
            <circle cx="156" cy="20" r="11" fill="#a855f7" stroke="#facc15" strokeWidth="2" />
            <text x="156" y="25" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900">
              ?
            </text>
          </g>
        )}
        {(isCheer || isProud) && (
          <g>
            <polygon points="24,32 27,39 34,42 27,45 24,52 21,45 14,42 21,39" fill="#facc15" />
            <polygon points="154,38 156,43 161,45 156,47 154,52 152,47 147,45 152,43" fill="#38bdf8" />
          </g>
        )}
      </motion.svg>
    </motion.div>
  );
};

interface YoungGirlGuideProps {
  stepIndex: number;
  tutorialCompleted: boolean;
  customReaction?: { pose: YoungGirlPose; headline: string; line: string } | null;
  onStepChange: (nextIndex: number) => void;
  onJumpTab?: (tab: 'identity' | 'parts' | 'm1' | 'attacks' | 'vault') => void;
  onCompleteTutorial: () => void;
  onReplayTutorial: () => void;
}

export const YoungGirlGuide: React.FC<YoungGirlGuideProps> = ({
  stepIndex,
  tutorialCompleted,
  customReaction,
  onStepChange,
  onJumpTab,
  onCompleteTutorial,
  onReplayTutorial,
}) => {
  const safeIdx = Math.max(0, Math.min(YOUNG_GIRL_TUTORIAL_STEPS.length - 1, stepIndex));
  const step: TutorialStep = YOUNG_GIRL_TUTORIAL_STEPS[safeIdx];
  const isLastStep = safeIdx === YOUNG_GIRL_TUTORIAL_STEPS.length - 1;

  const activePose: YoungGirlPose =
    tutorialCompleted && customReaction ? customReaction.pose : step.pose;
  const activeHeadline =
    tutorialCompleted && customReaction ? customReaction.headline : step.title;
  const activeLine =
    tutorialCompleted && customReaction ? customReaction.line : step.dialogue;

  const handleNext = () => {
    if (isLastStep) {
      onCompleteTutorial();
      return;
    }
    const nextIdx = safeIdx + 1;
    onStepChange(nextIdx);
    const nextTab = YOUNG_GIRL_TUTORIAL_STEPS[nextIdx]?.targetTab;
    if (nextTab && onJumpTab) {
      onJumpTab(nextTab);
    }
  };

  const handlePrev = () => {
    if (safeIdx <= 0) return;
    const prevIdx = safeIdx - 1;
    onStepChange(prevIdx);
    const prevTab = YOUNG_GIRL_TUTORIAL_STEPS[prevIdx]?.targetTab;
    if (prevTab && onJumpTab) {
      onJumpTab(prevTab);
    }
  };

  return (
    <div
      data-testid="young-girl-guide"
      className="relative shrink-0 rounded-2xl border border-purple-400/55 bg-gradient-to-br from-[#190d2e]/95 via-[#0d1630]/95 to-[#062036]/95 p-2.5 sm:p-3 shadow-xl overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-2.5">
        {/* Side Portrait of Young Girl with Poses */}
        <div className="flex flex-col items-center justify-center rounded-xl bg-[#0b0719]/80 border border-purple-400/35 px-2 py-1.5 shrink-0">
          <YoungGirlPortrait pose={activePose} compact />
          <div className="mt-1 px-2 py-0.5 rounded-md bg-purple-500/25 border border-purple-300/45 text-[9px] font-num font-black uppercase tracking-wider text-purple-200">
            POSE: {activePose.toUpperCase()}
          </div>
        </div>

        {/* Speech Dialogue Bubble & Tutorial Controls */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
          <div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-amber-300">
                <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                <span>YOUNG GIRL · FIGHTER COACH</span>
              </div>
              {!tutorialCompleted ? (
                <span className="text-[10px] font-num font-bold text-purple-200 bg-purple-950/80 border border-purple-400/35 px-2 py-0.5 rounded">
                  STEP {safeIdx + 1}/{YOUNG_GIRL_TUTORIAL_STEPS.length}
                </span>
              ) : (
                <button
                  type="button"
                  data-testid="btn-replay-tutorial"
                  onClick={onReplayTutorial}
                  className="text-[10px] font-num font-bold text-cyan-200 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>REPLAY TUTORIAL</span>
                </button>
              )}
            </div>

            <h3 className="font-display font-black italic text-sm sm:text-base text-white uppercase tracking-wide mt-0.5 leading-tight">
              {activeHeadline}
            </h3>

            <div className="mt-1 rounded-xl bg-[#070b18]/90 border border-purple-300/30 p-2 text-[11.5px] font-body text-slate-100 leading-snug">
              &ldquo;{activeLine}&rdquo;
            </div>

            {!tutorialCompleted && (
              <div className="mt-1 text-[10px] font-num text-cyan-200/85">
                TIP: {step.hint}
              </div>
            )}
          </div>

          {!tutorialCompleted && (
            <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
              <div className="flex items-center gap-1">
                {YOUNG_GIRL_TUTORIAL_STEPS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Tutorial step ${idx + 1}`}
                    onClick={() => {
                      onStepChange(idx);
                      if (s.targetTab && onJumpTab) onJumpTab(s.targetTab);
                    }}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === safeIdx
                        ? 'w-5 bg-purple-400'
                        : idx < safeIdx
                        ? 'w-2 bg-emerald-400'
                        : 'w-2 bg-slate-700 hover:bg-slate-500'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {safeIdx > 0 && (
                  <button
                    type="button"
                    data-testid="btn-tutorial-prev"
                    onClick={handlePrev}
                    className="px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-slate-200 text-[11px] font-num font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>BACK</span>
                  </button>
                )}
                <button
                  type="button"
                  data-testid="btn-tutorial-next"
                  onClick={handleNext}
                  className="px-3 py-1 rounded-lg bg-gradient-to-r from-purple-400 via-fuchsia-400 to-amber-300 hover:brightness-110 text-slate-950 text-[11px] font-display font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer shadow-md"
                >
                  {isLastStep ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>FINISH GUIDE</span>
                    </>
                  ) : (
                    <>
                      <span>NEXT</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
