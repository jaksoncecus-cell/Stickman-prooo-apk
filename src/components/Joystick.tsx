/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { computeJoystickState, JoystickState } from '../game/combatRules';
import { isSummerWindActive } from '../game/summerWindEvent';
import { isLegoUniverseLive } from '../game/legoUniverseEvent';

interface JoystickProps {
  onMove: (state: JoystickState) => void;
  maxRadius?: number;
  deadzone?: number;
  compact?: boolean;
  scale?: number;
  disableBlur?: boolean;
}

export const Joystick: React.FC<JoystickProps> = ({
  onMove,
  maxRadius: initialMaxRadius = 38,
  deadzone = 0.22,
  compact = false,
  scale: customScale,
  disableBlur = false,
}) => {
  const scale = customScale ?? (compact ? 0.75 : 1.0);
  const maxRadius = initialMaxRadius * scale;
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const activePointerIdRef = useRef<number | null>(null);
  const usingMouseFallbackRef = useRef<boolean>(false);

  const updatePosition = useCallback(
    (clientX: number, clientY: number) => {
      const base = baseRef.current;
      if (!base) return;

      const rect = base.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = clientX - centerX;
      const dy = clientY - centerY;

      const state = computeJoystickState(dx, dy, maxRadius, deadzone);
      setKnobPos({ x: state.knobX, y: state.knobY });
      onMove(state);
    },
    [maxRadius, deadzone, onMove]
  );

  const resetKnob = useCallback(() => {
    setIsDragging(false);
    activePointerIdRef.current = null;
    usingMouseFallbackRef.current = false;
    setKnobPos({ x: 0, y: 0 });
    onMove({ knobX: 0, knobY: 0, left: false, right: false, down: false, intensity: 0 });
  }, [onMove]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    usingMouseFallbackRef.current = false;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback cleanly to window listeners
    }
    setIsDragging(true);
    updatePosition(e.clientX, e.clientY);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || activePointerIdRef.current !== null) return;
    e.preventDefault();
    e.stopPropagation();
    usingMouseFallbackRef.current = true;
    setIsDragging(true);
    updatePosition(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updatePosition(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current === e.pointerId) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore pointer release error
      }
      resetKnob();
    }
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleWindowPointerMove = (e: PointerEvent) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      updatePosition(e.clientX, e.clientY);
    };

    const handleWindowPointerEnd = (e: PointerEvent) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      resetKnob();
    };

    const handleWindowMouseMove = (e: MouseEvent) => {
      if (!usingMouseFallbackRef.current) return;
      e.preventDefault();
      updatePosition(e.clientX, e.clientY);
    };

    const handleWindowMouseUp = () => {
      if (!usingMouseFallbackRef.current) return;
      resetKnob();
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: false });
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [isDragging, updatePosition, resetKnob]);

  useEffect(() => {
    const handleBlur = () => resetKnob();
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [resetKnob]);

  const isDownActive = knobPos.y > maxRadius * (deadzone * 0.75);
  const isLeftActive = knobPos.x < -maxRadius * deadzone;
  const isRightActive = knobPos.x > maxRadius * deadzone;
  const activeDirection = isDownActive ? 'down' : isLeftActive ? 'left' : isRightActive ? 'right' : 'center';

  if (!isSummerWindActive()) {
    return (
      <div
        ref={baseRef}
      role="slider"
      aria-label="Movement Joystick"
      aria-valuetext={activeDirection}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onMouseDown={handleMouseDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDragStart={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative rounded-full border-2 ${
        disableBlur ? 'bg-[#090d18]/85' : 'bg-[#090d18]/65 backdrop-blur-md'
      } flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none shadow-2xl transition-colors duration-150 ${
        isDownActive
          ? 'border-amber-400/90 shadow-amber-500/30'
          : isDragging
          ? 'border-sky-400/80 shadow-sky-500/25'
          : 'border-slate-500/35 hover:border-slate-400/60'
      }`}
      style={{
        width: 112 * scale,
        height: 112 * scale,
        touchAction: 'none',
      }}
    >
      {/* Tactical Inner Reticle Ring */}
      <div className="absolute inset-1.5 rounded-full border border-white/10 pointer-events-none" />

      {/* Axis crosshairs */}
      <div className="absolute w-[82%] h-[1px] bg-white/10 pointer-events-none" />
      <div className="absolute h-[82%] w-[1px] bg-white/10 pointer-events-none" />

      {/* Direction chevrons */}
      <div
        className={`absolute transition-transform pointer-events-none ${
          isLeftActive ? 'text-sky-300 opacity-100 scale-125' : 'text-slate-400/45 opacity-70'
        }`}
        style={{ left: 8 * scale }}
      >
        <ChevronLeft style={{ width: 14 * scale, height: 14 * scale }} />
      </div>
      <div
        className={`absolute transition-transform pointer-events-none ${
          isRightActive ? 'text-sky-300 opacity-100 scale-125' : 'text-slate-400/45 opacity-70'
        }`}
        style={{ right: 8 * scale }}
      >
        <ChevronRight style={{ width: 14 * scale, height: 14 * scale }} />
      </div>
      <div
        className={`absolute left-1/2 -translate-x-1/2 transition-transform pointer-events-none ${
          isDownActive ? 'text-amber-300 opacity-100 scale-125' : 'text-slate-400/45 opacity-70'
        }`}
        style={{ bottom: 7 * scale }}
      >
        <ChevronDown style={{ width: 14 * scale, height: 14 * scale }} />
      </div>

      {/* Inner boundary indicator */}
      <div
        className="absolute rounded-full border border-dashed border-white/15 pointer-events-none"
        style={{ width: 58 * scale, height: 58 * scale }}
      />

      {/* Draggable Knob */}
      <div
        className={`rounded-full shadow-xl border flex items-center justify-center pointer-events-none ${
          isDragging
            ? isDownActive
              ? 'bg-gradient-to-br from-amber-300 to-amber-500 border-white shadow-amber-500/45 scale-105'
              : 'bg-gradient-to-br from-sky-300 to-blue-600 border-sky-100 shadow-sky-500/45 scale-105'
            : 'bg-gradient-to-br from-slate-200 to-slate-400 border-white/70'
        }`}
        style={{
          width: 48 * scale,
          height: 48 * scale,
          transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          transition: isDragging ? 'none' : 'transform 0.16s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        }}
      >
        <div
          className={`rounded-full border transition-colors pointer-events-none ${
            isDragging ? 'border-white/70 bg-white/25' : 'border-slate-500/45 bg-slate-600/20'
          }`}
          style={{ width: 20 * scale, height: 20 * scale }}
        />
      </div>
    </div>
    );
  }

  const isLegoLive = isLegoUniverseLive();

  return (
    <div
      ref={baseRef}
      role="slider"
      aria-label="Movement Joystick"
      aria-valuetext={activeDirection}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onMouseDown={handleMouseDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDragStart={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative rounded-full border-2 ${
        isLegoLive
          ? 'bg-[#0B1628]/92'
          : disableBlur
          ? 'bg-[#042338]/88'
          : 'bg-[#042338]/72 backdrop-blur-md'
      } flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none shadow-2xl transition-colors duration-150 ${
        isLegoLive
          ? isDownActive
            ? 'border-[#D01012]'
            : isDragging
            ? 'border-[#F5CD2F]'
            : 'border-[#0055BF] hover:border-[#F5CD2F]'
          : isDownActive
          ? 'border-amber-300/95 shadow-amber-400/35'
          : isDragging
          ? 'border-cyan-300/90 shadow-cyan-400/35'
          : 'border-cyan-300/35 hover:border-cyan-200/65'
      }`}
      style={{
        width: 112 * scale,
        height: 112 * scale,
        touchAction: 'none',
      }}
    >
      {/* Inner Reticle Ring */}
      <div className={`absolute inset-1.5 rounded-full border pointer-events-none ${isLegoLive ? 'border-[#F5CD2F]/25' : 'border-cyan-200/15'}`} />

      {/* Axis crosshairs */}
      <div className={`absolute w-[82%] h-[1px] pointer-events-none ${isLegoLive ? 'bg-[#F5CD2F]/20' : 'bg-cyan-200/15'}`} />
      <div className={`absolute h-[82%] w-[1px] pointer-events-none ${isLegoLive ? 'bg-[#F5CD2F]/20' : 'bg-cyan-200/15'}`} />

      {/* Direction chevrons */}
      <div
        className={`absolute transition-transform pointer-events-none ${
          isLeftActive ? 'text-[#F5CD2F] opacity-100 scale-125' : 'text-slate-300/55 opacity-75'
        }`}
        style={{ left: 8 * scale }}
      >
        <ChevronLeft style={{ width: 14 * scale, height: 14 * scale }} />
      </div>
      <div
        className={`absolute transition-transform pointer-events-none ${
          isRightActive ? 'text-[#F5CD2F] opacity-100 scale-125' : 'text-slate-300/55 opacity-75'
        }`}
        style={{ right: 8 * scale }}
      >
        <ChevronRight style={{ width: 14 * scale, height: 14 * scale }} />
      </div>
      <div
        className={`absolute left-1/2 -translate-x-1/2 transition-transform pointer-events-none ${
          isDownActive ? 'text-[#D01012] opacity-100 scale-125' : 'text-slate-300/55 opacity-75'
        }`}
        style={{ bottom: 7 * scale }}
      >
        <ChevronDown style={{ width: 14 * scale, height: 14 * scale }} />
      </div>

      {/* Inner boundary indicator */}
      <div
        className={`absolute rounded-full border border-dashed pointer-events-none ${isLegoLive ? 'border-[#F5CD2F]/25' : 'border-cyan-200/20'}`}
        style={{ width: 58 * scale, height: 58 * scale }}
      />

      {/* Draggable Knob */}
      <div
        className={`rounded-full shadow-xl border-2 flex items-center justify-center pointer-events-none ${
          isLegoLive
            ? isDragging
              ? isDownActive
                ? 'bg-[#D01012] border-[#09111F] scale-105'
                : 'bg-[#F5CD2F] border-[#09111F] scale-105'
              : 'bg-[#F5CD2F] border-[#09111F]'
            : isDragging
            ? isDownActive
              ? 'bg-gradient-to-br from-amber-300 to-orange-400 border-white shadow-amber-400/50 scale-105'
              : 'bg-gradient-to-br from-cyan-300 to-teal-500 border-cyan-50 shadow-cyan-400/50 scale-105'
            : 'bg-gradient-to-br from-cyan-100 to-cyan-300 border-white/80'
        }`}
        style={{
          width: 48 * scale,
          height: 48 * scale,
          transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          transition: isDragging ? 'none' : 'transform 0.16s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        }}
      >
        <div
          className={`rounded-full border transition-colors pointer-events-none ${
            isLegoLive
              ? 'border-[#09111F]/40 bg-white/30'
              : isDragging
              ? 'border-white/80 bg-white/30'
              : 'border-cyan-700/45 bg-cyan-500/25'
          }`}
          style={{ width: 20 * scale, height: 20 * scale }}
        />
      </div>
    </div>
  );
};
