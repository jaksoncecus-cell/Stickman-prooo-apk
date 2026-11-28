import React, { useEffect, useRef } from 'react';
import { DRAGON2_SVG_PATHS, computeDragon2Pose } from '../game/dragon2Graphics';

interface Dragon2SvgPreviewProps {
  className?: string;
}

/**
 * True multi-layered animated <svg> showcase for Drag On 2.
 * Drives wing-beats, articulated roaring jaw, tail sway, and molten chest core
 * directly via SVG DOM transforms at 60fps with zero React state churn.
 */
export const Dragon2SvgPreview: React.FC<Dragon2SvgPreviewProps> = ({ className = '' }) => {
  const rootRef = useRef<SVGGElement | null>(null);
  const frontWingRef = useRef<SVGGElement | null>(null);
  const backWingRef = useRef<SVGGElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const jawRef = useRef<SVGGElement | null>(null);
  const forearmRef = useRef<SVGGElement | null>(null);
  const tailPathRef = useRef<SVGPathElement | null>(null);
  const tailSpadeRef = useRef<SVGGElement | null>(null);
  const flamePlumeRef = useRef<SVGGElement | null>(null);
  const coreRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    let frame = 0;
    let rafId = 0;

    const animate = () => {
      frame++;
      const pose = computeDragon2Pose(frame, 'idle');
      const hoverY = Math.sin(frame * 0.065) * 4.5;
      const deg = (rad: number) => ((rad * 180) / Math.PI).toFixed(2);

      if (rootRef.current) {
        rootRef.current.setAttribute(
          'transform',
          `translate(8, ${(-4 + hoverY).toFixed(2)}) rotate(${deg(pose.bodyPitch)})`
        );
      }
      if (frontWingRef.current) {
        frontWingRef.current.setAttribute(
          'transform',
          `translate(-14, -28) rotate(${deg(pose.wingAngle)}) scale(1.16)`
        );
      }
      if (backWingRef.current) {
        backWingRef.current.setAttribute(
          'transform',
          `translate(-10, -30) rotate(${deg(pose.backWingAngle)}) scale(1.05)`
        );
      }
      if (headRef.current) {
        headRef.current.setAttribute(
          'transform',
          `translate(14, -46) rotate(${deg(pose.headPitch)})`
        );
      }
      if (jawRef.current) {
        jawRef.current.setAttribute(
          'transform',
          `translate(2, 4) rotate(${deg(pose.jawOpen * 0.48)})`
        );
      }
      if (forearmRef.current) {
        const armDeg = (Math.sin(frame * 0.08) * 7).toFixed(2);
        forearmRef.current.setAttribute(
          'transform',
          `translate(10, -24) rotate(${armDeg})`
        );
      }
      if (coreRef.current) {
        coreRef.current.setAttribute(
          'opacity',
          (0.55 + pose.breathGlow * 0.45).toFixed(2)
        );
      }
      if (flamePlumeRef.current) {
        const roarBurst = Math.max(0, Math.sin(frame * 0.06));
        flamePlumeRef.current.setAttribute('opacity', (roarBurst * 0.92).toFixed(2));
        flamePlumeRef.current.setAttribute(
          'transform',
          `translate(44, 4) scale(${(0.75 + roarBurst * 0.55).toFixed(2)})`
        );
      }

      // Compute undulating SVG cubic/polyline tail curve + aligned spade tip
      if (tailPathRef.current && tailSpadeRef.current) {
        const pts: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8;
          const x = -14 - t * 88;
          const y = 16 + Math.sin(pose.tailPhase - t * 3.1) * (10 + t * 14) - t * 8;
          pts.push({ x, y });
        }
        const d = pts
          .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ');
        tailPathRef.current.setAttribute('d', d);

        const tip = pts[pts.length - 1];
        const prev = pts[pts.length - 2];
        const tipDeg = deg(Math.atan2(tip.y - prev.y, tip.x - prev.x));
        tailSpadeRef.current.setAttribute(
          'transform',
          `translate(${tip.x.toFixed(1)}, ${tip.y.toFixed(1)}) rotate(${tipDeg})`
        );
      }

      rafId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <svg
      viewBox="-145 -135 280 215"
      className={`w-full h-auto max-w-[185px] overflow-visible ${className}`}
      role="img"
      aria-label="Drag On 2 animated full-on SVG dragon"
    >
      <defs>
        <radialGradient id="d2Aura" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#f97316" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#dc2626" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="d2WingFront" x1="100%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#7f1d1d" />
          <stop offset="55%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        <linearGradient id="d2WingBack" x1="100%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#450a0a" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="d2Body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#991b1b" />
          <stop offset="55%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <radialGradient id="d2Flame" cx="35%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#fef08a" />
          <stop offset="75%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient Ground Shadow & Aura */}
      <ellipse cx="0" cy="56" rx="64" ry="14" fill="url(#d2Aura)" />
      <ellipse cx="0" cy="58" rx="46" ry="8" fill="rgba(0,0,0,0.5)" />

      {/* Root Animated Dragon Body */}
      <g ref={rootRef}>
        {/* Rear Wing */}
        <g ref={backWingRef} opacity="0.88">
          <path d={DRAGON2_SVG_PATHS.wingMembrane} fill="url(#d2WingBack)" />
          <path d={DRAGON2_SVG_PATHS.wingFinger1} stroke="#991b1b" strokeWidth="2" fill="none" />
          <path d={DRAGON2_SVG_PATHS.wingFinger2} stroke="#991b1b" strokeWidth="2" fill="none" />
          <path d={DRAGON2_SVG_PATHS.wingBone} fill="#991b1b" stroke="#fbbf24" strokeWidth="1.2" />
          <path d={DRAGON2_SVG_PATHS.wingClaw} fill="#fef3c7" />
        </g>

        {/* Animated Tail + Spade Tip */}
        <path
          ref={tailPathRef}
          d="M -14,16 L -102,8"
          stroke="#b91c1c"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <g ref={tailSpadeRef}>
          <path
            d={DRAGON2_SVG_PATHS.tailSpade}
            fill="#f97316"
            stroke="#fef08a"
            strokeWidth="1.5"
          />
        </g>

        {/* Rear Clawed Arm & Hind Leg */}
        <g transform="translate(4, -22) rotate(-14)">
          <path d={DRAGON2_SVG_PATHS.forearm} fill="#7f1d1d" />
          <path d={DRAGON2_SVG_PATHS.forearmClaws} fill="#fef3c7" />
        </g>
        <g transform="translate(-14, 10) rotate(-10)">
          <path d={DRAGON2_SVG_PATHS.hindLeg} fill="#7f1d1d" />
          <path d={DRAGON2_SVG_PATHS.hindClaws} fill="#fde68a" />
        </g>

        {/* Dorsal Spine Crest + Scaled Dragon Torso */}
        <path d={DRAGON2_SVG_PATHS.dorsalSpines} fill="#f59e0b" />
        <path d={DRAGON2_SVG_PATHS.torso} fill="url(#d2Body)" stroke="#fca5a5" strokeWidth="1.2" />
        <path d={DRAGON2_SVG_PATHS.bellyPlates} fill="#fbbf24" />
        <path ref={coreRef} d={DRAGON2_SVG_PATHS.chestCore} fill="#fef08a" />

        {/* Front Hind Leg */}
        <g transform="translate(-2, 12) rotate(8)">
          <path d={DRAGON2_SVG_PATHS.hindLeg} fill="#b91c1c" stroke="#fbbf24" strokeWidth="1" />
          <path d={DRAGON2_SVG_PATHS.hindClaws} fill="#fef3c7" />
        </g>

        {/* Front Sweeping Wing */}
        <g ref={frontWingRef}>
          <path d={DRAGON2_SVG_PATHS.wingMembrane} fill="url(#d2WingFront)" />
          <path d={DRAGON2_SVG_PATHS.wingFinger1} stroke="#fbbf24" strokeWidth="2" fill="none" />
          <path d={DRAGON2_SVG_PATHS.wingFinger2} stroke="#fbbf24" strokeWidth="2" fill="none" />
          <path d={DRAGON2_SVG_PATHS.wingFinger3} stroke="#fbbf24" strokeWidth="2" fill="none" />
          <path d={DRAGON2_SVG_PATHS.wingBone} fill="#ef4444" stroke="#fbbf24" strokeWidth="1.3" />
          <path d={DRAGON2_SVG_PATHS.wingClaw} fill="#fef3c7" />
        </g>

        {/* Front Clawed Forearm */}
        <g ref={forearmRef}>
          <path d={DRAGON2_SVG_PATHS.forearm} fill="#dc2626" stroke="#fbbf24" strokeWidth="1.1" />
          <path d={DRAGON2_SVG_PATHS.forearmClaws} fill="#ffffff" />
        </g>

        {/* Articulated Dragon Skull + Horns + Hinged Jaw + Breath Jet */}
        <g ref={headRef}>
          <g ref={flamePlumeRef} opacity="0">
            <circle cx="8" cy="0" r="18" fill="url(#d2Flame)" />
          </g>
          <g ref={jawRef}>
            <path d={DRAGON2_SVG_PATHS.lowerJaw} fill="#991b1b" stroke="#fbbf24" strokeWidth="1" />
            <path d={DRAGON2_SVG_PATHS.lowerFangs} fill="#ffffff" />
          </g>
          <path d={DRAGON2_SVG_PATHS.crownHorns} fill="#fbbf24" />
          <path d={DRAGON2_SVG_PATHS.browHorn} fill="#f59e0b" />
          <path d={DRAGON2_SVG_PATHS.skull} fill="url(#d2Body)" stroke="#fca5a5" strokeWidth="1.1" />
          <path d={DRAGON2_SVG_PATHS.upperFangs} fill="#ffffff" />
          <path d={DRAGON2_SVG_PATHS.eyeOuter} fill="#fef08a" />
          <ellipse cx="16" cy="-10" rx="1.8" ry="3.8" fill="#450a0a" />
        </g>
      </g>
    </svg>
  );
};
