/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import summerBeachArenaArt from '../assets/images/summer_wind_beach_arena_1795811318003.jpg';
import { isLegoUniverseLive } from '../game/legoUniverseEvent';

interface SummerWindBackdropProps {
  variant?: 'lobby' | 'roster' | 'modal';
  intensity?: 'normal' | 'subtle';
}

export const SummerWindBackdrop: React.FC<SummerWindBackdropProps> = ({
  variant = 'lobby',
  intensity = 'normal',
}) => {
  if (isLegoUniverseLive()) {
    const dimOpacity = intensity === 'subtle' ? 'opacity-65' : variant === 'roster' ? 'opacity-85' : 'opacity-100';
    return (
      <div className={`pointer-events-none fixed inset-0 overflow-hidden contain-strict lego-baseplate ${dimOpacity}`} aria-hidden="true">
        {/* Crisp primary color LEGO brick corner blocks */}
        <div
          className="absolute -top-6 -right-12 w-72 h-24 rounded-md border-2 border-[#09111F] opacity-30 rotate-[-6deg] bg-[#D01012] lego-stud-strip"
        />
        <div
          className="absolute top-12 -left-10 w-64 h-20 rounded-md border-2 border-[#09111F] opacity-25 rotate-[4deg] bg-[#0055BF] lego-stud-strip"
        />
        <div
          className="absolute -bottom-6 left-[12%] w-80 h-20 rounded-md border-2 border-[#09111F] opacity-35 bg-[#16A34A] lego-stud-strip"
        />
        <div
          className="absolute -bottom-5 right-[8%] w-72 h-16 rounded-md border-2 border-[#09111F] opacity-35 bg-[#F5CD2F] lego-stud-strip"
        />
        {/* Bottom baseplate floor trim */}
        <div className="absolute inset-x-0 bottom-0 h-3 bg-[#16A34A] border-t-2 border-[#09111F] opacity-90 lego-stud-strip" />
        {/* Top subtle studded dark trim */}
        <div className="absolute inset-x-0 top-0 h-2 bg-[#0055BF] border-b-2 border-[#09111F] opacity-85" />
      </div>
    );
  }

  const artOpacity =
    intensity === 'subtle' ? 'opacity-20' : variant === 'roster' ? 'opacity-28' : 'opacity-36';

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden contain-strict" aria-hidden="true">
      {/* Golden-hour coastal base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 80% 10%, rgba(251, 191, 36, 0.38) 0%, rgba(14, 165, 233, 0.25) 38%, rgba(6, 38, 61, 0.96) 78%, #041c2e 100%)',
        }}
      />

      {/* Key Art Coastline Image Wash */}
      <img
        src={summerBeachArenaArt}
        alt=""
        className={`absolute inset-0 h-full w-full object-cover object-center ${artOpacity} select-none transform-gpu`}
        draggable={false}
      />

      {/* Deep Ocean Readability Scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 38, 61, 0.56) 0%, rgba(6, 38, 61, 0.34) 44%, rgba(4, 24, 42, 0.88) 100%)',
        }}
      />

      {/* Warm Sun Flare Bloom */}
      <div
        className="sw-sunbeam absolute -top-24 right-[-8%] h-[460px] w-[460px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(253, 224, 71, 0.42) 0%, rgba(251, 146, 60, 0.16) 42%, transparent 72%)',
        }}
      />

      {/* Animated Back Turquoise Wave Crest */}
      <div className="sw-wave-drift-slow absolute bottom-0 left-[-6%] w-[114%] opacity-55">
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="h-28 w-full sm:h-40"
        >
          <defs>
            <linearGradient id="swWaveBack" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <path
            d="M0,115 C180,45 340,175 560,110 C780,45 960,165 1180,95 C1310,55 1390,90 1440,115 L1440,220 L0,220 Z"
            fill="url(#swWaveBack)"
          />
        </svg>
      </div>

      {/* Animated Front Foam & Turquoise Wave Crest */}
      <div className="sw-wave-drift absolute bottom-0 left-[-6%] w-[114%] opacity-75">
        <svg
          viewBox="0 0 1440 180"
          preserveAspectRatio="none"
          className="h-20 w-full sm:h-28"
        >
          <defs>
            <linearGradient id="swWaveFront" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.58" />
              <stop offset="55%" stopColor="#0891b2" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#06263d" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <path
            d="M0,78 C210,132 410,20 690,82 C920,132 1150,26 1440,76 L1440,180 L0,180 Z"
            fill="url(#swWaveFront)"
          />
          <path
            d="M0,78 C210,132 410,20 690,82 C920,132 1150,26 1440,76"
            fill="none"
            stroke="rgba(224, 242, 254, 0.55)"
            strokeWidth="3"
          />
        </svg>
      </div>
    </div>
  );
};
