import React from 'react';
import { isSummerWindActive, SUMMER_WIND_EVENT } from '../game/summerWindEvent';
import { isLegoUniverseLive, LEGO_EVENT_SEASON_LABEL } from '../game/legoUniverseEvent';

interface BrandEmblemSvgProps {
  compact?: boolean;
  className?: string;
}

/**
 * Custom fighting-game crest & wordmark lockup for Stickman Pro Combat.
 */
export const BrandEmblemSvg: React.FC<BrandEmblemSvgProps> = ({
  compact = false,
  className = '',
}) => {
  if (isLegoUniverseLive()) {
    return (
      <div className={`flex items-center gap-2.5 select-none shrink-0 ${className}`}>
        <svg
          viewBox="0 0 48 48"
          className={compact ? 'w-9 h-9 shrink-0' : 'w-11 h-11 shrink-0'}
          role="img"
          aria-label="Stickman Pro Combat LEGO Universe crest"
        >
          {/* Brick studs on top */}
          <rect x="8" y="2" width="12" height="5" rx="1.5" fill="#FFE14D" stroke="#09111F" strokeWidth="2" />
          <rect x="28" y="2" width="12" height="5" rx="1.5" fill="#FFE14D" stroke="#09111F" strokeWidth="2" />
          {/* Main Red & Blue interlocking LEGO brick shield */}
          <rect x="4" y="6" width="40" height="38" rx="4" fill="#D01012" stroke="#09111F" strokeWidth="2.5" />
          <rect x="4" y="25" width="40" height="19" rx="3" fill="#0055BF" stroke="#09111F" strokeWidth="2.5" />
          {/* Top gloss highlight */}
          <rect x="7" y="9" width="34" height="3" rx="1" fill="rgba(255,255,255,0.28)" />
          {/* Yellow Speed-Brick Lightning Bolt */}
          <polygon
            points="27,10 15,26 23,26 20,40 33,22 25,22"
            fill="#F5CD2F"
            stroke="#09111F"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>

        <div className="min-w-0 leading-none">
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span
              className={`font-display font-black italic uppercase tracking-wider text-white drop-shadow-[0_2px_0_#09111F] ${
                compact ? 'text-lg' : 'text-xl sm:text-2xl'
              }`}
            >
              Stickman
            </span>
            <span
              className={`font-display font-black italic uppercase tracking-wider text-[#F5CD2F] drop-shadow-[0_2px_0_#09111F] ${
                compact ? 'text-lg' : 'text-xl sm:text-2xl'
              }`}
            >
              Pro Combat
            </span>
          </div>
          {!compact && (
            <div className="text-[11px] font-num font-black tracking-wider uppercase text-amber-200 mt-0.5 whitespace-nowrap flex items-center gap-1.5">
              <span className="bg-[#D01012] border border-[#F5CD2F] text-white px-1.5 py-0.5 rounded text-[9px] leading-none">
                {LEGO_EVENT_SEASON_LABEL}
              </span>
              <span className="text-[#F5CD2F]">LEGO UNIVERSE</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!isSummerWindActive()) {
    return (
      <div className={`flex items-center gap-2.5 select-none shrink-0 ${className}`}>
        <svg
          viewBox="0 0 44 44"
          className={compact ? 'w-8 h-8 shrink-0' : 'w-10 h-10 shrink-0'}
          role="img"
          aria-label="Stickman Pro Combat crest"
        >
          <defs>
            <linearGradient id="spcCrestGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
            <linearGradient id="spcCrestBlade" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#f8fafc" />
            </linearGradient>
          </defs>
          {/* Chamfered octagon shield */}
          <polygon
            points="13,2 31,2 42,13 42,31 31,42 13,42 2,31 2,13"
            fill="#0b0e17"
            stroke="url(#spcCrestGold)"
            strokeWidth="2.4"
          />
          <polygon
            points="14.5,5.5 29.5,5.5 38.5,14.5 38.5,29.5 29.5,38.5 14.5,38.5 5.5,29.5 5.5,14.5"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
          {/* Dynamic action slash */}
          <path
            d="M 10 31 L 25 11 L 29 14 L 14 34 Z"
            fill="url(#spcCrestBlade)"
            opacity="0.92"
          />
          {/* Stylized stickman strike silhouette */}
          <circle cx="25" cy="14" r="3.4" fill="url(#spcCrestGold)" />
          <path
            d="M 23.5 18 L 20.5 26 M 22.5 20.5 L 31.5 18 M 22.5 20.5 L 14 23 M 20.5 26 L 26.5 34 M 20.5 26 L 13 33"
            stroke="url(#spcCrestGold)"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>

        <div className="min-w-0 leading-none">
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span
              className={`font-display font-black italic uppercase tracking-wider text-white ${
                compact ? 'text-lg' : 'text-xl sm:text-2xl'
              }`}
            >
              Stickman
            </span>
            <span
              className={`font-display font-black italic uppercase tracking-wider text-amber-400 ${
                compact ? 'text-lg' : 'text-xl sm:text-2xl'
              }`}
            >
              Pro Combat
            </span>
          </div>
          {!compact && (
            <div className="text-[11px] text-slate-400 font-medium tracking-wide mt-0.5 whitespace-nowrap">
              38 Fighters · Multi-Ultimates
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 select-none shrink-0 ${className}`}>
      <svg
        viewBox="0 0 48 48"
        className={compact ? 'w-9 h-9 shrink-0' : 'w-11 h-11 shrink-0'}
        role="img"
        aria-label="Stickman Pro Combat Summer Wind crest"
      >
        <defs>
          <linearGradient id="swCrestSun" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ff5e5b" />
          </linearGradient>
          <linearGradient id="swCrestWave" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="55%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>
        {/* Sunlit coastal shield */}
        <circle
          cx="24"
          cy="24"
          r="21"
          fill="#06263d"
          stroke="url(#swCrestWave)"
          strokeWidth="2.5"
        />
        {/* Golden sun disc behind wave */}
        <circle cx="29" cy="15" r="7.5" fill="url(#swCrestSun)" opacity="0.92" />
        {/* Curling ocean wave arc */}
        <path
          d="M 6 29 C 11 21, 18 19, 25 22 C 21 15, 29 10, 35 15 C 32 15, 29 18, 32 23 C 36 27, 40 28, 42 27 L 42 35 C 34 42, 14 42, 6 35 Z"
          fill="url(#swCrestWave)"
        />
        {/* Surfboard slash */}
        <path
          d="M 14 35 L 33 13 L 36 16 L 17 38 Z"
          fill="#fef3c7"
          stroke="#fbbf24"
          strokeWidth="0.9"
        />
        {/* Foam crest line */}
        <path
          d="M 8 30 C 15 24, 23 26, 31 24"
          fill="none"
          stroke="#f8fafc"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <div className="min-w-0 leading-none">
        <div className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span
            className={`font-display font-black italic uppercase tracking-wider text-white drop-shadow-[0_2px_6px_rgba(4,24,42,0.8)] ${
              compact ? 'text-lg' : 'text-xl sm:text-2xl'
            }`}
          >
            Stickman
          </span>
          <span
            className={`font-display font-black italic uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-300 to-cyan-300 ${
              compact ? 'text-lg' : 'text-xl sm:text-2xl'
            }`}
          >
            Pro Combat
          </span>
        </div>
        {!compact && (
          <div className="text-[11px] font-num font-bold tracking-wider uppercase text-cyan-200 mt-0.5 whitespace-nowrap flex items-center gap-1.5">
            <span className="text-amber-300">{SUMMER_WIND_EVENT.seasonLabel}</span>
            <span className="text-cyan-400/60">·</span>
            <span>Beach Wave Edition</span>
          </div>
        )}
      </div>
    </div>
  );
};
