/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Blocks, Flame, Heart, Shield, Swords, Waves, X, Zap } from 'lucide-react';
import { CHARACTER_LIST, CharacterId, PLAYABLE_CHARACTERS } from '../game/characters';
import { computeFighterMaxHp } from '../game/combatRules';
import { getFighterTheme } from './fighterTheme';
import { isSummerWindActive } from '../game/summerWindEvent';
import { isLegoUniverseLive } from '../game/legoUniverseEvent';
import {
  AnyFighterId,
  CustomCharacterBuild,
  computeCustomFighterMaxHp,
  isCustomCharacterId,
  resolveCustomCharacterConfig,
} from '../game/customCharacters';

interface CharacterInfoModalProps {
  isOpen: boolean;
  activeCharacterId?: AnyFighterId;
  customBuilds?: CustomCharacterBuild[];
  onClose: () => void;
  rightDeadZonePx?: number;
}

export const CharacterInfoModal: React.FC<CharacterInfoModalProps> = ({
  isOpen,
  activeCharacterId = 'white',
  customBuilds = [],
  onClose,
  rightDeadZonePx = 0,
}) => {
  const [selectedTab, setSelectedTab] = useState<AnyFighterId>(activeCharacterId);
  const tabListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedTab(activeCharacterId);
    }
  }, [activeCharacterId, isOpen]);

  useEffect(() => {
    if (!isOpen || !tabListRef.current) return;
    const activeBtn = tabListRef.current.querySelector<HTMLButtonElement>('[data-active-tab="true"]');
    if (activeBtn) {
      activeBtn.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
  }, [isOpen, selectedTab]);

  const activeCustom = isCustomCharacterId(selectedTab)
    ? customBuilds.find((b) => b.id === selectedTab)
    : undefined;
  const resolvedCustom = activeCustom ? resolveCustomCharacterConfig(activeCustom) : null;
  const char = resolvedCustom || PLAYABLE_CHARACTERS[selectedTab as CharacterId] || PLAYABLE_CHARACTERS.white;
  const theme = getFighterTheme(char as unknown as import('../game/characters').CharacterConfig);
  const isElemental = char.id === 'elemental';
  const isCrag = char.id === 'crag';
  const charMaxHp = activeCustom ? computeCustomFighterMaxHp(activeCustom) : computeFighterMaxHp(char.id);
  const evadeCount = resolvedCustom ? resolvedCustom.computedStats.evadeCharges : isCrag ? 2 : 3;

  const ultimates = [
    { key: 'C', num: 1, data: char.ultimates.ult1, color: '#fbbf24' },
    { key: 'V', num: 2, data: char.ultimates.ult2, color: '#38bdf8' },
    char.ultimates.ult3 && {
      key: isElemental ? 'B · 18S CD' : 'B',
      num: 3,
      data: char.ultimates.ult3,
      color: isElemental ? '#34d399' : '#fde047',
    },
    char.ultimates.ult4 && { key: 'N', num: 4, data: char.ultimates.ult4, color: '#c084fc' },
    char.ultimates.ult5 && { key: 'M', num: 5, data: char.ultimates.ult5, color: '#a3e635' },
    char.ultimates.ult6 && { key: 'G', num: 6, data: char.ultimates.ult6, color: '#fbbf24' },
    char.ultimates.ult7 && { key: 'H', num: 7, data: char.ultimates.ult7, color: '#fef08a' },
    char.ultimates.ult8 && { key: 'Y', num: 8, data: char.ultimates.ult8, color: '#facc15' },
  ].filter(Boolean) as {
    key: string;
    num: number;
    data: NonNullable<typeof char.ultimates.ult1>;
    color: string;
  }[];

  if (!isSummerWindActive()) {
    return (
      <AnimatePresence>
        {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/86 box-border"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative w-full max-w-xl bg-[#0a0d16] border-2 arcade-chamfer p-4 sm:p-6 shadow-2xl text-white select-none max-h-[90dvh] overflow-y-auto"
            style={{
              borderColor: `${theme.primary}aa`,
              boxShadow: `0 24px 60px -15px ${theme.glow}`,
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="char-info-title"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 arcade-chamfer-sm bg-slate-800/90 hover:bg-amber-400 hover:text-slate-950 border border-slate-700 text-slate-300 font-bold flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close character info"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Horizontal Fighter Tabs */}
            <div
              ref={tabListRef}
              className="flex items-center gap-1.5 mb-4 border-b border-slate-800 pb-3 mr-10 overflow-x-auto scrollbar-none"
            >
              {CHARACTER_LIST.map((c) => {
                const active = selectedTab === c.id;
                const t = getFighterTheme(c);
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-active-tab={active ? 'true' : 'false'}
                    onClick={() => setSelectedTab(c.id)}
                    className={`px-3 py-1.5 arcade-chamfer-sm text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap border ${
                      active
                        ? 'border-white/60 shadow-md scale-[1.02]'
                        : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-800'
                    }`}
                    style={
                      active
                        ? {
                            background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})`,
                            color: t.textOnPrimary,
                          }
                        : undefined
                    }
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>

            {/* Fighter Header */}
            <div className="flex items-center gap-3.5 border-b border-slate-800 pb-4">
              <div
                className="w-14 h-14 shrink-0 arcade-chamfer-sm flex items-center justify-center shadow-lg font-display font-black italic text-base border border-white/25"
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                  color: theme.textOnPrimary,
                  boxShadow: `0 6px 18px -4px ${theme.glow}`,
                }}
              >
                {theme.code}
              </div>
              <div className="min-w-0">
                <span
                  className="text-[10px] font-num uppercase tracking-widest font-bold"
                  style={{ color: theme.primary }}
                >
                  COMBAT DOSSIER · {char.difficulty.toUpperCase()} DIFFICULTY
                </span>
                <h2
                  id="char-info-title"
                  className="font-display font-black italic text-2xl sm:text-3xl tracking-wide text-white uppercase leading-none mt-0.5"
                >
                  {char.name}
                </h2>
                <p className="text-xs font-body text-slate-300 mt-1">{char.tagline}</p>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-2 my-4">
              <div className="bg-[#070910] arcade-chamfer-sm p-2.5 border border-slate-800 text-center">
                <div className="text-[10px] font-num text-slate-400 flex items-center justify-center gap-1">
                  <Heart className="w-3 h-3 text-emerald-400" /> HEALTH
                </div>
                <div className="text-sm font-num font-black text-emerald-300 mt-0.5">
                  {charMaxHp} HP
                </div>
              </div>
              <div className="bg-[#070910] arcade-chamfer-sm p-2.5 border border-slate-800 text-center">
                <div className="text-[10px] font-num text-slate-400 flex items-center justify-center gap-1">
                  <Flame className="w-3 h-3 text-amber-400" /> COMBO
                </div>
                <div className="text-sm font-num font-black text-amber-300 mt-0.5">
                  {char.comboCount}-Hit Chain
                </div>
              </div>
              <div className="bg-[#070910] arcade-chamfer-sm p-2.5 border border-slate-800 text-center">
                <div className="text-[10px] font-num text-slate-400 flex items-center justify-center gap-1">
                  <Shield className="w-3 h-3 text-sky-400" /> EVADES
                </div>
                <div className="text-sm font-num font-black text-sky-300 mt-0.5">
                  {evadeCount} Charges
                </div>
              </div>
            </div>

            {/* Moves Breakdown */}
            <div className="space-y-2.5 text-xs">
              <div className="text-[11px] font-num uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                <span>Combat Moves &amp; Breakout Dash</span>
              </div>

              {char.moves.map((move, idx) => (
                <div
                  key={idx}
                  className="bg-[#070910] p-2.5 arcade-chamfer-sm border border-slate-800/90 flex items-start gap-3"
                >
                  <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 text-amber-300 font-num font-bold shrink-0 text-[11px]">
                    {move.command}
                  </kbd>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-sm uppercase tracking-wide text-slate-100 flex items-center justify-between gap-2">
                      <span>{move.name}</span>
                      {move.damage > 0 && (
                        <span className="text-[10px] font-num font-bold text-amber-400 shrink-0">
                          {move.damage} DMG
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 font-body text-[11px] mt-0.5 leading-snug">
                      {move.description}
                    </p>
                  </div>
                </div>
              ))}

              {/* Ultimate Arts */}
              <div className="text-[11px] font-num uppercase tracking-wider text-yellow-300 font-bold pt-2 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                <span>
                  {isElemental
                    ? 'Dedicated Ultimate Arts (C/V: 100% Meter · B: 18s Cooldown)'
                    : char.ultimates.ult6
                    ? '8 Evolving Ultimate Arts (100% Meter)'
                    : 'Dedicated Ultimate Arts (100% Meter)'}
                </span>
              </div>

              <div className="space-y-2">
                {ultimates.map((ult) => (
                  <div
                    key={ult.num}
                    className="p-3 arcade-chamfer-sm border bg-[#0d1220]"
                    style={{
                      borderColor: `${ult.color}66`,
                    }}
                  >
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <span
                        className="font-display font-black text-base uppercase tracking-wide leading-none"
                        style={{ color: ult.color }}
                      >
                        Ultimate #{ult.num}: {ult.data.name}
                      </span>
                      <span
                        className="font-num text-[10px] font-bold px-2 py-0.5 border shrink-0"
                        style={{
                          color: ult.color,
                          borderColor: `${ult.color}66`,
                          backgroundColor: `${ult.color}18`,
                        }}
                      >
                        KEY {ult.key}
                      </span>
                    </div>
                    <p className="text-slate-300 font-body text-[11px] leading-relaxed">
                      {ult.data.description}
                    </p>
                    <div className="mt-1.5 text-[10px] font-num font-bold" style={{ color: ult.color }}>
                      {isElemental && ult.num === 3
                        ? `18s INDEPENDENT COOLDOWN · NO METER · ${ult.data.damage} Damage`
                        : `${ult.data.badge} · ${ult.data.damage} Damage`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 arcade-skew-cta font-display font-black text-sm tracking-wider uppercase transition-transform hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                  color: theme.textOnPrimary,
                }}
              >
                <span>Close Dossier</span>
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
          className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 ${
            isLegoLive ? 'bg-[#050a14]/90' : 'bg-[#021424]/82 backdrop-blur-sm'
          } box-border`}
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 12}px` } : undefined}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className={`relative w-full max-w-xl ${
              isLegoLive ? 'lego-brick-card rounded-xl border-2' : 'sw-ocean-glass rounded-2xl border-2'
            } p-4 sm:p-6 shadow-2xl text-white select-none max-h-[90dvh] overflow-y-auto`}
            style={{
              borderColor: isLegoLive ? '#F5CD2F' : `${theme.primary}aa`,
              boxShadow: isLegoLive ? undefined : `0 24px 60px -15px ${theme.glow}`,
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="char-info-title"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className={`absolute top-4 right-4 w-8 h-8 font-bold flex items-center justify-center transition-colors cursor-pointer ${
                isLegoLive
                  ? 'rounded-md bg-[#D01012] hover:brightness-110 border-2 border-[#09111F] text-white'
                  : 'rounded-lg bg-cyan-950/90 hover:bg-amber-300 hover:text-slate-950 border border-cyan-300/30 text-cyan-100'
              }`}
              aria-label="Close character info"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Horizontal Fighter Tabs */}
            <div
              ref={tabListRef}
              className={`flex items-center gap-1.5 mb-4 border-b pb-3 mr-10 overflow-x-auto scrollbar-none ${
                isLegoLive ? 'border-[#1e3a6d]' : 'border-cyan-300/20'
              }`}
            >
              {CHARACTER_LIST.map((c) => {
                const active = selectedTab === c.id;
                const t = getFighterTheme(c);
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-active-tab={active ? 'true' : 'false'}
                    onClick={() => setSelectedTab(c.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap border-2 ${
                      active
                        ? 'border-white shadow-md scale-[1.02]'
                        : isLegoLive
                        ? 'bg-[#0B1628] text-slate-200 hover:text-white border-[#1e3a6d]'
                        : 'bg-[#041f33]/90 text-cyan-100/75 hover:text-white border-cyan-300/20'
                    }`}
                    style={
                      active
                        ? {
                            background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})`,
                            color: t.textOnPrimary,
                          }
                        : undefined
                    }
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>

            {/* Fighter Header */}
            <div className={`flex items-center gap-3.5 border-b pb-4 ${isLegoLive ? 'border-[#1e3a6d]' : 'border-cyan-300/20'}`}>
              <div
                className="w-14 h-14 shrink-0 rounded-lg flex items-center justify-center shadow-lg font-display font-black italic text-base border-2 border-[#09111F]"
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                  color: theme.textOnPrimary,
                }}
              >
                {theme.code}
              </div>
              <div className="min-w-0">
                <span
                  className="text-[10px] font-num uppercase tracking-widest font-black inline-flex items-center gap-1.5"
                  style={{ color: theme.primary }}
                >
                  {char.id === 'legomanspeed' && <Blocks className="w-3.5 h-3.5 text-[#F5CD2F]" />}
                  {char.id === 'beachdude' && !isLegoLive && <Waves className="w-3 h-3 text-amber-300" />}
                  {char.id === 'legomanspeed'
                    ? 'LEGO UNIVERSE S2 · FLASH-FORGED FIGHTER'
                    : char.id === 'beachdude'
                    ? 'SUMMER WIND CH.1 EVENT FIGHTER'
                    : `COMBAT DOSSIER · ${char.difficulty.toUpperCase()} DIFFICULTY`}
                </span>
                <h2
                  id="char-info-title"
                  className="font-display font-black italic text-2xl sm:text-3xl tracking-wide text-white uppercase leading-none mt-0.5"
                >
                  {char.name}
                </h2>
                <p className="text-xs font-body text-slate-200 mt-1">{char.tagline}</p>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-2 my-4">
              <div className={`${isLegoLive ? 'lego-brick-dark' : 'sw-sun-card'} rounded-lg p-2.5 text-center`}>
                <div className="text-[10px] font-num text-slate-300 flex items-center justify-center gap-1">
                  <Heart className="w-3 h-3 text-emerald-300" /> HEALTH
                </div>
                <div className="text-sm font-num font-black text-emerald-300 mt-0.5">
                  {charMaxHp} HP
                </div>
              </div>
              <div className={`${isLegoLive ? 'lego-brick-dark' : 'sw-sun-card'} rounded-lg p-2.5 text-center`}>
                <div className="text-[10px] font-num text-slate-300 flex items-center justify-center gap-1">
                  <Flame className="w-3 h-3 text-amber-300" /> COMBO
                </div>
                <div className="text-sm font-num font-black text-amber-300 mt-0.5">
                  {char.comboCount}-Hit Chain
                </div>
              </div>
              <div className={`${isLegoLive ? 'lego-brick-dark' : 'sw-sun-card'} rounded-lg p-2.5 text-center`}>
                <div className="text-[10px] font-num text-slate-300 flex items-center justify-center gap-1">
                  <Shield className="w-3 h-3 text-sky-300" /> EVADES
                </div>
                <div className="text-sm font-num font-black text-sky-300 mt-0.5">
                  {evadeCount} Charges
                </div>
              </div>
            </div>

            {/* Moves Breakdown */}
            <div className="space-y-2.5 text-xs">
              <div className="text-[11px] font-num uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                <span>Combat Moves &amp; Breakout Dash</span>
              </div>

              {char.moves.map((move, idx) => (
                <div
                  key={idx}
                  className={`${isLegoLive ? 'lego-brick-dark rounded-lg' : 'bg-[#041f33]/85 rounded-xl border border-cyan-300/20'} p-2.5 flex items-start gap-3`}
                >
                  <kbd className={`px-2 py-1 rounded-md font-num font-bold shrink-0 text-[11px] ${isLegoLive ? 'bg-[#09111F] border border-[#F5CD2F]/50 text-[#F5CD2F]' : 'bg-cyan-950 border border-cyan-300/30 text-amber-300'}`}>
                    {move.command}
                  </kbd>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-sm uppercase tracking-wide text-white flex items-center justify-between gap-2">
                      <span>{move.name}</span>
                      {move.damage > 0 && (
                        <span className="text-[10px] font-num font-bold text-[#F5CD2F] shrink-0">
                          {move.damage} DMG
                        </span>
                      )}
                    </div>
                    <p className="text-slate-200 font-body text-[11px] mt-0.5 leading-snug">
                      {move.description}
                    </p>
                  </div>
                </div>
              ))}

              {/* Ultimate Arts */}
              <div className="text-[11px] font-num uppercase tracking-wider text-[#F5CD2F] font-bold pt-2 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                <span>
                  {isElemental
                    ? 'Dedicated Ultimate Arts (C/V: 100% Meter · B: 18s Cooldown)'
                    : char.ultimates.ult6
                    ? '8 Evolving Ultimate Arts (100% Meter)'
                    : 'Dedicated Ultimate Arts (100% Meter)'}
                </span>
              </div>

              <div className="space-y-2">
                {ultimates.map((ult) => (
                  <div
                    key={ult.num}
                    className={`p-3 ${isLegoLive ? 'rounded-lg bg-[#09111F]/95 border-2' : 'rounded-xl border bg-[#052942]/85'}`}
                    style={{
                      borderColor: `${ult.color}66`,
                    }}
                  >
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <span
                        className="font-display font-black text-base uppercase tracking-wide leading-none"
                        style={{ color: ult.color }}
                      >
                        Ultimate #{ult.num}: {ult.data.name}
                      </span>
                      <span
                        className="font-num text-[10px] font-bold px-2 py-0.5 rounded border shrink-0"
                        style={{
                          color: ult.color,
                          borderColor: `${ult.color}66`,
                          backgroundColor: `${ult.color}18`,
                        }}
                      >
                        KEY {ult.key}
                      </span>
                    </div>
                    <p className="text-slate-200 font-body text-[11px] leading-relaxed">
                      {ult.data.description}
                    </p>
                    <div className="mt-1.5 text-[10px] font-num font-bold" style={{ color: ult.color }}>
                      {isElemental && ult.num === 3
                        ? `18s INDEPENDENT COOLDOWN · NO METER · ${ult.data.damage} Damage`
                        : `${ult.data.badge} · ${ult.data.damage} Damage`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className={`mt-5 pt-3 border-t flex justify-end ${isLegoLive ? 'border-[#1e3a6d]' : 'border-cyan-300/20'}`}>
              <button
                type="button"
                onClick={onClose}
                className={`px-6 py-2.5 font-display font-black text-sm tracking-wider uppercase transition-transform hover:scale-[1.03] active:scale-[0.97] cursor-pointer shadow-lg ${
                  isLegoLive ? 'rounded-lg border-2 border-[#09111F]' : 'rounded-xl'
                }`}
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                  color: theme.textOnPrimary,
                }}
              >
                <span>Close Dossier</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
