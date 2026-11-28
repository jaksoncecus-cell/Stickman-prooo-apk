/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Blocks, Gauge, Waves } from 'lucide-react';
import { DifficultyMode, DIFFICULTIES } from '../game/ranks';
import { isSummerWindActive } from '../game/summerWindEvent';
import { isLegoUniverseLive } from '../game/legoUniverseEvent';

interface DifficultySliderProps {
  selectedDifficulty: DifficultyMode;
  onChange: (mode: DifficultyMode) => void;
  compact?: boolean;
}

const ALL_DIFFICULTIES: DifficultyMode[] = [
  'easy',
  'medium',
  'advanced',
  'hard',
  'expert',
  'elite',
  'nightmare',
  'god',
  'divine_god',
  'kratos_god',
  'absolute',
  'true_god',
];

export const DifficultySlider: React.FC<DifficultySliderProps> = ({
  selectedDifficulty,
  onChange,
  compact = false,
}) => {
  const currentCfg = DIFFICULTIES[selectedDifficulty] || DIFFICULTIES.medium;
  const currentStep = currentCfg.step || 2;
  const fillPercent = ((currentStep - 1) / (ALL_DIFFICULTIES.length - 1)) * 100;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const stepVal = parseInt(e.target.value, 10);
    const targetMode = ALL_DIFFICULTIES.find(
      (m) => DIFFICULTIES[m].step === stepVal
    );
    if (targetMode) {
      onChange(targetMode);
    }
  };

  if (!isSummerWindActive()) {
    return (
      <div
        className="w-full bg-[#090c14]/90 border border-slate-800/90 arcade-chamfer-sm p-3 sm:px-3.5 sm:py-2.5 shadow-xl relative overflow-hidden"
        style={{
          borderTopColor: `${currentCfg.color}55`,
        }}
      >
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 arcade-chamfer-sm flex items-center justify-center font-display font-black italic text-sm text-slate-950 shadow-md shrink-0"
            style={{ backgroundColor: currentCfg.color }}
          >
            {currentStep}
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h4
                className="font-display font-black italic text-base sm:text-lg uppercase tracking-wide leading-none"
                style={{ color: currentCfg.color }}
              >
                {currentCfg.label}
              </h4>
              <span className="text-[10px] font-num text-slate-400 font-bold tracking-wider uppercase">
                TIER {currentStep}/{ALL_DIFFICULTIES.length}
              </span>
            </div>
            <p className="text-[11px] font-body text-slate-300 mt-0.5 leading-snug">
              {currentCfg.description}
            </p>
          </div>
        </div>

        {/* Clean Unboxed Telemetry Metadata */}
        <div className="flex items-center gap-2 text-[10px] font-num font-bold shrink-0 text-slate-400">
          <Gauge className="w-3.5 h-3.5 text-slate-500 hidden sm:inline" />
          <span className="text-emerald-400">HP 100%</span>
          <span className="text-slate-600">·</span>
          <span className="text-sky-400">DMG 100%</span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400">0 XP / 0 C</span>
        </div>
      </div>

      {/* Tactile Power Rail Slider */}
      <div className="relative pt-1.5 pb-0.5 px-1">
        <div className="relative h-2 bg-slate-900 border border-slate-800 rounded-sm overflow-hidden">
          <motion.div
            className="h-full"
            initial={false}
            animate={{ width: `${fillPercent}%` }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            style={{
              background: `linear-gradient(90deg, #38bdf8, ${currentCfg.color})`,
            }}
          />
        </div>
        <input
          type="range"
          min={1}
          max={ALL_DIFFICULTIES.length}
          step={1}
          value={currentStep}
          onChange={handleSliderChange}
          aria-label="Difficulty level"
          className="arcade-range absolute inset-x-1 -top-0.5 w-[calc(100%-8px)] h-5 m-0 cursor-pointer"
        />

        {/* Snap Ticks Bar */}
        <div className="flex justify-between items-center mt-2 px-0.5">
          {ALL_DIFFICULTIES.map((mode, idx) => {
            const cfg = DIFFICULTIES[mode];
            const isSelected = mode === selectedDifficulty;
            const stepNum = idx + 1;

            return (
              <button
                key={mode}
                type="button"
                onClick={() => onChange(mode)}
                className={`group relative flex flex-col items-center cursor-pointer transition-transform ${
                  isSelected ? 'scale-110' : 'opacity-65 hover:opacity-100'
                }`}
                aria-label={`Select ${cfg.label}`}
                title={`${cfg.label}: ${cfg.description}`}
              >
                <span
                  className={`w-2.5 h-2.5 rotate-45 border transition-colors ${
                    isSelected
                      ? 'border-white shadow-md scale-125'
                      : 'border-slate-700 bg-slate-900 group-hover:border-slate-500'
                  }`}
                  style={{
                    backgroundColor: isSelected ? cfg.color : undefined,
                    boxShadow: isSelected ? `0 0 10px ${cfg.color}` : undefined,
                  }}
                />
                {!compact && (
                  <span
                    className={`text-[9px] font-num mt-1.5 font-bold ${
                      isSelected ? 'text-white' : 'text-slate-500'
                    }`}
                  >
                    {stepNum}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
    );
  }

  const isLegoLive = isLegoUniverseLive();

  return (
    <div
      className={`w-full ${
        isLegoLive ? 'lego-brick-dark rounded-lg' : 'sw-ocean-glass rounded-xl'
      } p-3 sm:px-3.5 sm:py-2.5 shadow-xl relative overflow-hidden`}
      style={{
        borderTopColor: isLegoLive ? '#F5CD2F' : `${currentCfg.color}88`,
      }}
    >
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-md border-2 border-[#09111F] flex items-center justify-center font-display font-black italic text-sm text-slate-950 shadow-md shrink-0"
            style={{ backgroundColor: currentCfg.color }}
          >
            {currentStep}
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h4
                className="font-display font-black italic text-base sm:text-lg uppercase tracking-wide leading-none"
                style={{ color: currentCfg.color }}
              >
                {currentCfg.label}
              </h4>
              <span className="text-[10px] font-num text-amber-200 font-bold tracking-wider uppercase flex items-center gap-1">
                {isLegoLive ? (
                  <Blocks className="w-3 h-3 text-[#F5CD2F]" />
                ) : (
                  <Waves className="w-3 h-3 text-cyan-300" />
                )}
                TIER {currentStep}/{ALL_DIFFICULTIES.length}
              </span>
            </div>
            <p className="text-[11px] font-body text-slate-200 mt-0.5 leading-snug">
              {currentCfg.description}
            </p>
          </div>
        </div>

        {/* Clean Unboxed Telemetry Metadata */}
        <div className="flex items-center gap-2 text-[10px] font-num font-bold shrink-0 text-slate-200">
          <Gauge className="w-3.5 h-3.5 text-[#F5CD2F] hidden sm:inline" />
          <span className="text-emerald-300">HP 100%</span>
          <span className="text-slate-500">·</span>
          <span className="text-sky-300">DMG 100%</span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-300">0 XP / 0 C</span>
        </div>
      </div>

      {/* Tactile Power Rail Slider */}
      <div className="relative pt-1.5 pb-0.5 px-1">
        <div
          className={`relative h-2 overflow-hidden ${
            isLegoLive
              ? 'bg-[#07101f] border-2 border-[#1e3a6d] rounded-sm'
              : 'bg-[#031929] border border-cyan-300/30 rounded-full'
          }`}
        >
          <motion.div
            className="h-full"
            initial={false}
            animate={{ width: `${fillPercent}%` }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            style={{
              background: isLegoLive
                ? `linear-gradient(90deg, #0055BF, ${currentCfg.color})`
                : `linear-gradient(90deg, #22d3ee, ${currentCfg.color})`,
            }}
          />
        </div>
        <input
          type="range"
          min={1}
          max={ALL_DIFFICULTIES.length}
          step={1}
          value={currentStep}
          onChange={handleSliderChange}
          aria-label="Difficulty level"
          className={`${isLegoLive ? 'lego-range' : 'sw-range'} absolute inset-x-1 -top-0.5 w-[calc(100%-8px)] h-5 m-0 cursor-pointer`}
        />

        {/* Snap Ticks Bar */}
        <div className="flex justify-between items-center mt-2 px-0.5">
          {ALL_DIFFICULTIES.map((mode, idx) => {
            const cfg = DIFFICULTIES[mode];
            const isSelected = mode === selectedDifficulty;
            const stepNum = idx + 1;

            return (
              <button
                key={mode}
                type="button"
                onClick={() => onChange(mode)}
                className={`group relative flex flex-col items-center cursor-pointer transition-transform ${
                  isSelected ? 'scale-110' : 'opacity-70 hover:opacity-100'
                }`}
                aria-label={`Select ${cfg.label}`}
                title={`${cfg.label}: ${cfg.description}`}
              >
                <span
                  className={`w-2.5 h-2.5 ${isLegoLive ? 'rounded-xs' : 'rotate-45'} border transition-colors ${
                    isSelected
                      ? 'border-white shadow-md scale-125'
                      : 'border-[#1e3a6d] bg-[#0B1628] group-hover:border-[#F5CD2F]'
                  }`}
                  style={{
                    backgroundColor: isSelected ? cfg.color : undefined,
                  }}
                />
                {!compact && (
                  <span
                    className={`text-[9px] font-num mt-1.5 font-bold ${
                      isSelected ? 'text-white' : 'text-slate-300'
                    }`}
                  >
                    {stepNum}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
