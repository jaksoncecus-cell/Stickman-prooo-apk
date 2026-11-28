/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { computeDopamineBurstParticles } from '../game/summerWindEvent';

interface DopamineBurstProps {
  triggerKey: number;
  label?: string;
  sublabel?: string;
  particleCount?: number;
  radius?: number;
  accent?: 'gold' | 'aqua' | 'coral';
  className?: string;
}

export const DopamineBurst: React.FC<DopamineBurstProps> = ({
  triggerKey,
  label,
  sublabel,
  particleCount = 24,
  radius = 135,
  accent = 'gold',
  className = '',
}) => {
  const particles = useMemo(
    () => (triggerKey > 0 ? computeDopamineBurstParticles(particleCount, triggerKey, radius) : []),
    [triggerKey, particleCount, radius]
  );

  if (triggerKey <= 0) return null;

  const badgePalette =
    accent === 'aqua'
      ? 'border-cyan-200/80 bg-cyan-950/90 text-cyan-100 shadow-[0_0_28px_rgba(34,211,238,0.55)]'
      : accent === 'coral'
      ? 'border-rose-200/80 bg-rose-950/90 text-rose-100 shadow-[0_0_28px_rgba(255,94,91,0.55)]'
      : 'border-amber-200/90 bg-slate-950/90 text-amber-200 shadow-[0_0_30px_rgba(251,191,36,0.6)]';

  return (
    <div
      key={triggerKey}
      className={`pointer-events-none absolute inset-0 z-50 flex items-center justify-center overflow-visible ${className}`}
      aria-hidden="true"
    >
      {/* Expanding Splash Ring */}
      <div className="relative flex items-center justify-center">
        {particles.map((p) => {
          const tx = Math.cos(p.angleRad) * p.distance;
          const ty = Math.sin(p.angleRad) * p.distance;
          return (
            <span
              key={p.id}
              className="sw-burst-particle absolute block"
              style={
                {
                  width: `${p.size}px`,
                  height: p.shape === 'spark' ? `${Math.round(p.size * 1.45)}px` : `${p.size}px`,
                  backgroundColor: p.color,
                  borderRadius: p.shape === 'circle' ? '9999px' : p.shape === 'spark' ? '2px' : '4px 1px',
                  boxShadow: `0 0 10px ${p.color}`,
                  animationDelay: `${p.delayMs}ms`,
                  '--sw-tx': `${tx.toFixed(1)}px`,
                  '--sw-ty': `${ty.toFixed(1)}px`,
                } as React.CSSProperties
              }
            />
          );
        })}

        {label && (
          <div
            className={`sw-burst-pop flex flex-col items-center rounded-xl border px-4 py-2 text-center ${badgePalette}`}
          >
            <span className="font-display text-lg font-black uppercase tracking-wider sm:text-2xl">
              {label}
            </span>
            {sublabel && (
              <span className="text-[11px] font-bold uppercase tracking-widest text-white/90">
                {sublabel}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
