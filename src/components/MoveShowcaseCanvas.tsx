import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Flame, Zap, Target, ShieldAlert } from 'lucide-react';
import { CharacterId } from '../game/characters';
import { CustomCharacterBuild } from '../game/customCharacters';
import { drawCustomFighterCanvas, StickAngles } from '../game/customCharacterRenderer';

export type ShowcaseMoveKind = 'ultimate' | 'farM1' | 'uppercut';

export interface ShowcaseMoveInfo {
  kind: ShowcaseMoveKind;
  charId: CharacterId;
  charName: string;
  slot?: number;
  name: string;
  badge?: string;
  damage: number;
  description: string;
  color: string;
}

type VisualArchetype =
  | 'beam'
  | 'giant_orb'
  | 'meteor'
  | 'dragon'
  | 'lightning'
  | 'water'
  | 'tentacle'
  | 'gun_nuke'
  | 'black_hole'
  | 'lego'
  | 'blade'
  | 'earth'
  | 'web'
  | 'clone'
  | 'bubble'
  | 'solar'
  | 'uppercut'
  | 'rush_combo';

function classifyMoveArchetype(move: ShowcaseMoveInfo): {
  archetype: VisualArchetype;
  categoryLabel: string;
  rangeLabel: string;
} {
  const hay = `${move.charId} ${move.name} ${move.description} ${move.badge || ''}`.toLowerCase();

  if (move.kind === 'uppercut') {
    return { archetype: 'uppercut', categoryLabel: 'Rising Launcher', rangeLabel: 'Close / Anti-Air' };
  }
  if (/black hole|quasar|supernova|galaxy|eclipse|nebula/.test(hay)) {
    return { archetype: 'black_hole', categoryLabel: 'Cosmic Singularity', rangeLabel: 'Full-Screen Pull' };
  }
  if (/space|outer earth|meteor|moon|saturn|planet/.test(hay)) {
    return { archetype: 'meteor', categoryLabel: 'Cutscene Meteor Drop', rangeLabel: 'Arena-Wide' };
  }
  if (/dragon|wyrm|gigan|breath/.test(hay)) {
    return { archetype: 'dragon', categoryLabel: 'Dragon Assault', rangeLabel: 'Mid / Long Range' };
  }
  if (/tsunami|wave|whirlpool|ocean|water|tidal|surf|hydro/.test(hay)) {
    return { archetype: 'water', categoryLabel: 'Hydro Wave Surge', rangeLabel: 'Full Lane Sweep' };
  }
  if (/tentacle|waldo|swarm|slime|abyss|spider/.test(hay) && /tentacle/.test(move.charId)) {
    return { archetype: 'tentacle', categoryLabel: 'Multi-Limb Grapple', rangeLabel: 'Long Reach' };
  }
  if (/web|spider/.test(hay)) {
    return { archetype: 'web', categoryLabel: 'Web Snare & Pull', rangeLabel: 'Long Range Snare' };
  }
  if (/nuke|rpg|ak-47|pistol|gun|tommy|gatling|bomb|missile|grenade|ordnance|bullet/.test(hay)) {
    return { archetype: 'gun_nuke', categoryLabel: 'Heavy Ordnance', rangeLabel: 'Long Projectile' };
  }
  if (/lego|brick|steamroller|hammer|propeller|stud/.test(hay)) {
    return { archetype: 'lego', categoryLabel: 'Brick Contraption', rangeLabel: 'Smash / AoE' };
  }
  if (/rasenshuriken|bijuudama|rasengan|ball|spirit|bomb|energy/.test(hay)) {
    return { archetype: 'giant_orb', categoryLabel: 'Chakra / Energy Orb', rangeLabel: 'Projectile Blast' };
  }
  if (/heat vision|beam|laser|cannon|kamehameha|bolt cannon/.test(hay)) {
    return { archetype: 'beam', categoryLabel: 'Piercing Energy Beam', rangeLabel: 'Full Screen' };
  }
  if (/vortex|speedforce|lightning|thunder|storm|volt|flash/.test(hay)) {
    return { archetype: 'lightning', categoryLabel: 'Speedforce Blitz', rangeLabel: 'Warp Dash' };
  }
  if (/blade|sword|slash|qattara|karambit|slice|kunai/.test(hay)) {
    return { archetype: 'blade', categoryLabel: 'Multi-Slash Barrage', rangeLabel: 'Mid-Range Slash' };
  }
  if (/boulder|earth|tectonic|crag|rock|stomp|quake|slam/.test(hay)) {
    return { archetype: 'earth', categoryLabel: 'Seismic Ground Slam', rangeLabel: 'Close / Shockwave' };
  }
  if (/clone|mirage|holo/.test(hay)) {
    return { archetype: 'clone', categoryLabel: 'Clone Ambush', rangeLabel: 'Multi-Angle' };
  }
  if (/bubble|gum|candy|taffy/.test(hay)) {
    return { archetype: 'bubble', categoryLabel: 'Sticky Bubble Trap', rangeLabel: 'Mid / Snare' };
  }
  if (/solar|nova|sun|starlight|light/.test(hay)) {
    return { archetype: 'solar', categoryLabel: 'Solar Burst', rangeLabel: 'Radial AoE' };
  }
  return {
    archetype: 'rush_combo',
    categoryLabel: move.kind === 'farM1' ? 'Gap-Closing Rush' : 'Brutal Melee Finisher',
    rangeLabel: move.kind === 'farM1' ? 'Long Lunge' : 'Close Brawl',
  };
}

export const MoveShowcaseCanvas: React.FC<{
  move: ShowcaseMoveInfo;
  build: CustomCharacterBuild;
  keyLabel?: string;
}> = ({ move, build, keyLabel }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [replaySeed, setReplaySeed] = useState(0);
  const meta = classifyMoveArchetype(move);

  useEffect(() => {
    setReplaySeed((s) => s + 1);
  }, [move.charId, move.slot, move.name, move.kind]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;
    const cycleLen = 115;

    const render = () => {
      frame++;
      const t = frame % cycleLen; // 0..114 loop
      const prog = t / cycleLen;
      const w = canvas.width;
      const h = canvas.height;
      const floorY = h - 22;

      ctx.clearRect(0, 0, w, h);

      // Arena Backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#070b18');
      bg.addColorStop(1, '#0d152a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle dojo grid
      ctx.strokeStyle = 'rgba(148,163,184,0.08)';
      ctx.lineWidth = 1;
      for (let gx = 24; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, floorY);
        ctx.stroke();
      }
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, floorY, w, h - floorY);
      ctx.strokeStyle = `${move.color}66`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(w, floorY);
      ctx.stroke();

      // Impact phase 0.35..0.85
      const inWindup = prog < 0.25;
      const inStrike = prog >= 0.25 && prog <= 0.78;
      const impactIntensity = inStrike ? Math.sin(((prog - 0.25) / 0.53) * Math.PI) : 0;

      const shakeX = impactIntensity > 0.25 ? (Math.random() - 0.5) * 4 * impactIntensity : 0;
      const shakeY = impactIntensity > 0.25 ? (Math.random() - 0.5) * 3 * impactIntensity : 0;

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Target Dummy on Right
      const dummyBaseX = w - 74;
      const dummyHitOffsetX = inStrike ? impactIntensity * 14 : 0;
      const dummyHitOffsetY =
        meta.archetype === 'uppercut' && inStrike ? -impactIntensity * 46 : 0;
      const dx = dummyBaseX + dummyHitOffsetX;
      const dy = floorY + dummyHitOffsetY;

      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(inStrike ? impactIntensity * 0.22 : 0);
      // Dummy stand & body
      ctx.strokeStyle = inStrike && impactIntensity > 0.3 ? '#fca5a5' : '#94a3b8';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -44);
      ctx.stroke();
      ctx.fillStyle = inStrike && impactIntensity > 0.3 ? '#ef4444' : '#475569';
      ctx.beginPath();
      ctx.roundRect(-10, -44, 20, 28, 5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -54, 10, 0, Math.PI * 2);
      ctx.fill();
      // Target bullseye
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -30, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Player Character on Left executing move
      let px = 70;
      let py = floorY - 46;
      let angles: StickAngles = {
        head: 5,
        body: 8,
        lArm: [-25, -40],
        rArm: [30, -50],
        lLeg: [-18, 12],
        rLeg: [20, 10],
      };

      if (meta.archetype === 'rush_combo' && inStrike) {
        px = 70 + Math.sin(((prog - 0.25) / 0.53) * Math.PI) * (w - 175);
        angles = {
          head: 12,
          body: 24,
          lArm: [-45, -70],
          rArm: [95 + Math.sin(frame * 0.8) * 30, -10],
          lLeg: [-36, 20],
          rLeg: [40, 16],
        };
      } else if (meta.archetype === 'uppercut') {
        if (inStrike) {
          py = floorY - 46 - impactIntensity * 44;
          angles = {
            head: -14,
            body: -12,
            lArm: [-40, -60],
            rArm: [155, -15],
            lLeg: [-14, 42],
            rLeg: [22, 18],
          };
        }
      } else if (inWindup) {
        angles = {
          head: -8,
          body: -10,
          lArm: [-45, -20],
          rArm: [-35, -75],
          lLeg: [-24, 14],
          rLeg: [22, 12],
        };
      } else if (inStrike) {
        angles = {
          head: 10,
          body: 16,
          lArm: [-20, -60],
          rArm: [90, -10],
          lLeg: [-28, 14],
          rLeg: [30, 12],
        };
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.scale(0.64, 0.64);
      drawCustomFighterCanvas(ctx, build, frame, inStrike ? 'punch_1' : 'idle', angles, true);
      ctx.restore();

      // ARCHETYPE-SPECIFIC ANIMATED MOVE DEMONSTRATION VFX
      const col = move.color || '#a855f7';
      const handX = px + 26;
      const handY = py - 10;

      if (inWindup) {
        // Charging aura around fighter
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py - 8, 22 + Math.sin(frame * 0.4) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (inStrike) {
        const sp = (prog - 0.25) / 0.53; // 0..1 during strike
        switch (meta.archetype) {
          case 'beam':
          case 'solar': {
            const beamLen = Math.min(w - handX - 24, (w - handX) * Math.min(1, sp * 2.2));
            const thick = meta.archetype === 'solar' ? 24 : 16;
            const grad = ctx.createLinearGradient(handX, handY, handX + beamLen, handY);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.5, col);
            grad.addColorStop(1, '#fde047');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(handX, handY - thick / 2, beamLen, thick, 8);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(handX, handY - 3, beamLen, 6);
            break;
          }
          case 'giant_orb':
          case 'bubble': {
            const ox = handX + sp * (dx - handX);
            const oy = handY + Math.sin(sp * Math.PI) * -12;
            const rad = meta.archetype === 'bubble' ? 18 : 22;
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(ox, oy, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            break;
          }
          case 'meteor': {
            const mx = dx - 25 + sp * 25;
            const my = -20 + sp * (floorY - 12);
            // Outer-earth / meteor sphere
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(mx, my, 24, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.arc(mx, my, 17, 0, Math.PI * 2);
            ctx.fill();
            // Flame tail
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(mx, my - 14);
            ctx.lineTo(mx - 14, my - 42);
            ctx.stroke();
            break;
          }
          case 'dragon': {
            // Sweeping dragon energy serpent
            ctx.strokeStyle = col;
            ctx.lineWidth = 10;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let s = 0; s <= 12; s++) {
              const sx = handX + (dx - handX) * (s / 12) * Math.min(1, sp * 1.4);
              const sy = handY + Math.sin(s * 0.9 + frame * 0.35) * 14;
              if (s === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.stroke();
            // Dragon head at front
            const headX = handX + (dx - handX) * Math.min(1, sp * 1.4);
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.moveTo(headX + 12, handY);
            ctx.lineTo(headX - 8, handY - 10);
            ctx.lineTo(headX - 4, handY + 10);
            ctx.closePath();
            ctx.fill();
            break;
          }
          case 'water': {
            const wx = px + 20 + sp * (w - 110);
            ctx.fillStyle = 'rgba(14,165,233,0.72)';
            ctx.strokeStyle = '#67e8f9';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(px, floorY);
            ctx.quadraticCurveTo(wx - 15, floorY - 68, wx + 10, floorY - 42);
            ctx.quadraticCurveTo(wx + 24, floorY - 22, wx + 18, floorY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          }
          case 'tentacle':
          case 'web': {
            for (let tLine = -1; tLine <= 1; tLine++) {
              ctx.strokeStyle = tLine === 0 ? col : '#c084fc';
              ctx.lineWidth = meta.archetype === 'web' ? 2.5 : 5;
              ctx.beginPath();
              ctx.moveTo(handX, handY);
              ctx.quadraticCurveTo(
                (handX + dx) / 2,
                handY + tLine * 28 + Math.sin(frame * 0.3 + tLine) * 10,
                dx,
                dy - 26 + tLine * 8
              );
              ctx.stroke();
            }
            break;
          }
          case 'black_hole': {
            ctx.fillStyle = '#020617';
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(dx - 24, dy - 38, 22 + Math.sin(frame * 0.3) * 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(dx - 24, dy - 38, 36, 10, frame * 0.12, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
          case 'lightning': {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(handX, handY);
            for (let seg = 1; seg <= 6; seg++) {
              ctx.lineTo(
                handX + ((dx - handX) * seg) / 6,
                handY + (seg % 2 === 0 ? -14 : 14) + (Math.random() - 0.5) * 10
              );
            }
            ctx.stroke();
            // Vortex ring around target
            ctx.strokeStyle = '#facc15';
            ctx.beginPath();
            ctx.ellipse(dx, dy - 26, 26, 40, 0, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
          case 'gun_nuke': {
            const bx = handX + sp * (dx - handX);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(bx - 10, handY - 3, 18, 6);
            if (sp > 0.7) {
              ctx.fillStyle = 'rgba(249,115,22,0.55)';
              ctx.beginPath();
              ctx.arc(dx, dy - 30, (sp - 0.7) * 120, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
          case 'lego': {
            const lx = handX + sp * (dx - handX);
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 2.5;
            ctx.fillRect(lx - 18, floorY - 34, 36, 34);
            ctx.strokeRect(lx - 18, floorY - 34, 36, 34);
            break;
          }
          case 'blade': {
            for (let s = 0; s < 4; s++) {
              ctx.strokeStyle = s % 2 === 0 ? '#f8fafc' : col;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(dx - 26 + s * 6, dy - 56 + s * 10);
              ctx.lineTo(dx + 22 - s * 4, dy - 16 - s * 6);
              ctx.stroke();
            }
            break;
          }
          case 'earth': {
            // Rising rock spikes under target
            for (let r = -1; r <= 1; r++) {
              ctx.fillStyle = '#64748b';
              ctx.strokeStyle = col;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(dx + r * 18 - 10, floorY);
              ctx.lineTo(dx + r * 18, floorY - 38 * impactIntensity);
              ctx.lineTo(dx + r * 18 + 10, floorY);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
            break;
          }
          case 'clone': {
            // Silhouette clones striking from both sides
            ctx.globalAlpha = 0.65;
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(dx - 28, dy - 38, 9, 0, Math.PI * 2);
            ctx.arc(dx + 28, dy - 38, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            break;
          }
          case 'uppercut': {
            ctx.strokeStyle = col;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(px + 20, py - 10, 32, -Math.PI * 0.7, Math.PI * 0.2);
            ctx.stroke();
            break;
          }
          default: {
            // Shockwaves on target
            ctx.strokeStyle = col;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(dx, dy - 30, 14 + sp * 22, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
        }

        // Floating Impact Damage Callout
        if (sp > 0.35) {
          ctx.fillStyle = '#fde047';
          ctx.font = '900 13px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`-${move.damage} DMG!`, dx, dy - 72 - (sp - 0.35) * 18);
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [move, build, meta.archetype, replaySeed]);

  return (
    <div
      data-testid="move-showcase-theater"
      className="rounded-xl border border-amber-400/45 bg-gradient-to-br from-[#0d1328] via-[#12122c] to-[#1a0e29] p-2.5 flex flex-col gap-2 shadow-lg"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[9.5px] font-num font-black uppercase tracking-widest text-amber-300">
            <Play className="w-3 h-3 fill-amber-300" />
            <span>LIVE {move.kind === 'ultimate' ? 'ULTIMATE' : move.kind === 'farM1' ? 'FAR M1' : 'UPPERCUT'} DEMO</span>
            {keyLabel && (
              <span className="px-1.5 py-0.2 rounded bg-purple-500/30 border border-purple-300/40 text-purple-100">
                KEY [{keyLabel}]
              </span>
            )}
          </div>
          <div className="font-display font-black italic text-sm text-white uppercase truncate">
            {move.name} <span className="text-slate-400 text-[11px] not-italic">· {move.charName}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setReplaySeed((s) => s + 1)}
          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-num font-bold text-slate-200 flex items-center gap-1 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>REPLAY</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
        <div className="sm:col-span-7 rounded-lg border border-slate-700/80 overflow-hidden bg-[#060914]">
          <canvas
            ref={canvasRef}
            width={340}
            height={138}
            className="w-full h-[132px] block"
          />
        </div>

        <div className="sm:col-span-5 flex flex-col gap-1.5 text-[10.5px] font-num">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" /> POWER
            </span>
            <span className="text-amber-300 font-black">{move.damage} DMG</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-cyan-400" /> TYPE
            </span>
            <span className="text-cyan-200 font-bold truncate max-w-[115px]">{meta.categoryLabel}</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Target className="w-3 h-3 text-purple-400" /> RANGE
            </span>
            <span className="text-purple-200 font-bold">{meta.rangeLabel}</span>
          </div>
          <div className="rounded-lg bg-slate-950/90 border border-slate-800/80 px-2 py-1.5 text-[10px] font-body text-slate-300 leading-snug line-clamp-2 flex items-start gap-1">
            <ShieldAlert className="w-3 h-3 text-emerald-300 shrink-0 mt-0.5" />
            <span>{move.description}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
