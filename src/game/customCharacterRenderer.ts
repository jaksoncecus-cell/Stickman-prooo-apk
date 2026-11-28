/**
 * Modular Canvas2D Flesh & Appendage Renderer for Custom Characters.
 * Supports full Flesh / Armored / Stick body anatomy, per-part drag-and-place
 * transforms (offsetX, offsetY, scale, angleDeg), authentic iconic appendages
 * (e.g., Tentacle Man's 6 tentacles, Iron-Spider waldoes, Dragon wings, Kurama
 * claws, LEGO C-claws), and customizable M1 visual swing effects.
 */

import { CharacterId } from './characters';
import {
  CustomCharacterBuild,
  M1VisualStyleId,
  M1_VISUAL_STYLES,
  PartTransform,
  createDefaultPartPlacements,
} from './customCharacters';

export interface StickAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface PartAnchorPositions {
  head: { x: number; y: number };
  torso: { x: number; y: number };
  arms: { x: number; y: number };
  legs: { x: number; y: number };
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  angles: [number, number],
  len1: number,
  len2: number
) {
  const a1 = (angles[0] * Math.PI) / 180;
  const a2 = ((angles[0] + angles[1]) * Math.PI) / 180;
  const mx = sx + Math.sin(a1) * len1;
  const my = sy + Math.cos(a1) * len1;
  const ex = mx + Math.sin(a2) * len2;
  const ey = my + Math.cos(a2) * len2;

  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(mx, my);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  return { sx, sy, mx, my, ex, ey };
}

function drawTaperedSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r1: number,
  r2: number,
  fill: string,
  stroke?: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  ctx.beginPath();
  ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
  ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
  ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
  ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
  ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
}

function computeLimbCoords(sx: number, sy: number, angles: [number, number], len1: number, len2: number) {
  const a1 = (angles[0] * Math.PI) / 180;
  const a2 = ((angles[0] + angles[1]) * Math.PI) / 180;
  const mx = sx + Math.sin(a1) * len1;
  const my = sy + Math.cos(a1) * len1;
  const ex = mx + Math.sin(a2) * len2;
  const ey = my + Math.cos(a2) * len2;
  return { sx, sy, mx, my, ex, ey };
}

function drawFleshLimb(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  angles: [number, number],
  len1: number,
  len2: number,
  rShoulder: number,
  rElbow: number,
  rWrist: number,
  upperFill: string,
  lowerFill: string,
  outlineColor: string,
  drawFist: boolean
) {
  const c = computeLimbCoords(sx, sy, angles, len1, len2);
  drawTaperedSegment(ctx, sx, sy, c.mx, c.my, rShoulder, rElbow, upperFill, outlineColor);
  drawTaperedSegment(ctx, c.mx, c.my, c.ex, c.ey, rElbow * 0.96, rWrist, lowerFill, outlineColor);

  if (drawFist) {
    ctx.save();
    ctx.fillStyle = lowerFill;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(c.ex, c.ey, rWrist * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  return c;
}

function getPartPalette(id: CharacterId, fallbackPrimary: string, fallbackAccent: string): [string, string] {
  const map: Partial<Record<CharacterId, [string, string]>> = {
    white: ['#ffffff', '#f59e0b'],
    white2: ['#f8fafc', '#fbbf24'],
    lightning: ['#ef4444', '#facc15'],
    lightning2: ['#38bdf8', '#facc15'],
    dragon: ['#ef4444', '#f97316'],
    dragon2: ['#f97316', '#fde047'],
    bubblegum: ['#ec4899', '#f472b6'],
    bubblegum2: ['#f43f5e', '#38bdf8'],
    titan: ['#f59e0b', '#78350f'],
    crag: ['#64748b', '#22d3ee'],
    master: ['#8b5cf6', '#c084fc'],
    light: ['#fef08a', '#f59e0b'],
    superman: ['#2563eb', '#ef4444'],
    mech: ['#f97316', '#38bdf8'],
    mecca: ['#22d3ee', '#a855f7'],
    cloner: ['#10b981', '#22d3ee'],
    qattara: ['#e2e8f0', '#f43f5e'],
    spiderman: ['#ef4444', '#2563eb'],
    boxer: ['#ef4444', '#fbbf24'],
    tentacle: ['#10b981', '#c084fc'],
    tentacle2: ['#dc2626', '#fbbf24'],
    warrior: ['#cbd5e1', '#64748b'],
    warrior2: ['#475569', '#94a3b8'],
    aimbot: ['#22d3ee', '#0ea5e9'],
    gungirl: ['#cbd5e1', '#65a30d'],
    monkeyking: ['#ef4444', '#fbbf24'],
    monkeyking2: ['#facc15', '#dc2626'],
    legoman: ['#facc15', '#dc2626'],
    legoman2: ['#dc2626', '#2563eb'],
    legoman3: ['#fde047', '#22c55e'],
    legomanspeed: ['#D01012', '#F5CD2F'],
    gangster: ['#1e293b', '#f59e0b'],
    galaxyman: ['#38bdf8', '#a855f7'],
    elemental: ['#d97706', '#10b981'],
    nova: ['#fde047', '#f472b6'],
    waterboy: ['#0ea5e9', '#67e8f9'],
    beachdude: ['#06b6d4', '#fbbf24'],
    naruto: ['#f97316', '#38bdf8'],
    narutorage1: ['#ef4444', '#f97316'],
    narutokurama: ['#facc15', '#f97316'],
  };
  return map[id] ?? [fallbackPrimary, fallbackAccent];
}

function applyPartTransform(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  transform: PartTransform | undefined,
  fn: () => void
) {
  const ox = transform?.offsetX ?? 0;
  const oy = transform?.offsetY ?? 0;
  const sc = transform?.scale ?? 1.0;
  const ang = ((transform?.angleDeg ?? 0) * Math.PI) / 180;
  ctx.save();
  ctx.translate(anchorX + ox, anchorY + oy);
  if (ang !== 0) ctx.rotate(ang);
  if (sc !== 1) ctx.scale(sc, sc);
  ctx.translate(-anchorX, -anchorY);
  fn();
  ctx.restore();
}

export function getBuilderPartAnchors(build: CustomCharacterBuild, angles: StickAngles): PartAnchorPositions {
  const b = (angles.body * Math.PI) / 180;
  const h = ((angles.head + angles.body) * Math.PI) / 180;
  const torsoX = Math.sin(b) * 55;
  const torsoY = -Math.cos(b) * 55;
  const hX = torsoX + Math.sin(h) * 20;
  const hY = torsoY - Math.cos(h) * 20;
  const rHand = computeLimbCoords(torsoX, torsoY, angles.rArm, 28, 28);
  const pl = build.partPlacements ?? createDefaultPartPlacements();
  return {
    head: { x: hX + pl.head.offsetX, y: hY + pl.head.offsetY },
    torso: { x: torsoX * 0.55 + pl.torso.offsetX, y: torsoY * 0.55 + pl.torso.offsetY },
    arms: { x: (torsoX + rHand.ex) * 0.5 + pl.arms.offsetX, y: (torsoY + rHand.ey) * 0.5 + pl.arms.offsetY },
    legs: { x: pl.legs.offsetX, y: -12 + pl.legs.offsetY },
  };
}

function drawCustomLegsPart(
  ctx: CanvasRenderingContext2D,
  partId: CharacterId,
  lFoot: { ex: number; ey: number },
  rFoot: { ex: number; ey: number },
  animFrame: number,
  lowQ: boolean
) {
  const [c1, c2] = getPartPalette(partId, '#a855f7', '#38bdf8');
  ctx.save();

  if (partId === 'monkeyking' || partId === 'monkeyking2') {
    const bob = Math.sin(animFrame * 0.14) * 3;
    ctx.fillStyle = partId === 'monkeyking2' ? '#fde047' : '#fef3c7';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 6 + bob, 32, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(-16, 4 + bob, 14, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(16, 4 + bob, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (partId === 'waterboy' || partId === 'beachdude') {
    ctx.strokeStyle = c2;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-28, 4);
    ctx.quadraticCurveTo(0, -7 + Math.sin(animFrame * 0.18) * 5, 28, 4);
    ctx.stroke();
  } else if (partId === 'dragon' || partId === 'dragon2' || partId === 'narutorage1' || partId === 'narutokurama') {
    for (let i = 0; i < 5; i++) {
      const ang = animFrame * 0.15 + i * 1.25;
      ctx.fillStyle = i % 2 === 0 ? c1 : c2;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 22, -2 + Math.sin(ang) * 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (partId === 'narutorage1' || partId === 'narutokurama') {
      // Swaying fox tail
      const tailWave = Math.sin(animFrame * 0.14) * 10;
      ctx.strokeStyle = partId === 'narutokurama' ? '#facc15' : '#ef4444';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.quadraticCurveTo(-28, -14 + tailWave, -44, -26 - tailWave * 0.6);
      ctx.stroke();
    }
  } else if (partId === 'lightning' || partId === 'lightning2' || partId === 'legomanspeed') {
    ctx.strokeStyle = c2;
    ctx.lineWidth = 2.2;
    [lFoot, rFoot].forEach((f, idx) => {
      const wob = Math.sin(animFrame * 0.4 + idx * 2) * 6;
      ctx.beginPath();
      ctx.moveTo(f.ex - 6, f.ey - 12);
      ctx.lineTo(f.ex + wob, f.ey - 5);
      ctx.lineTo(f.ex + 6, f.ey);
      ctx.stroke();
    });
  } else if (partId === 'tentacle' || partId === 'tentacle2') {
    // Slithering lower tentacles / mechanical spider stabilizers
    for (let t = -1; t <= 1; t += 2) {
      ctx.strokeStyle = c1;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(
        t * 24,
        -16 + Math.sin(animFrame * 0.16 + t) * 9,
        t * 38,
        3
      );
      ctx.stroke();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(t * 24, -10 + Math.sin(animFrame * 0.16 + t) * 5, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const isBrick = partId === 'legoman' || partId === 'legoman2' || partId === 'legoman3' || partId === 'legomanspeed';
  const isHeavy = partId === 'crag' || partId === 'titan' || partId === 'warrior2' || partId === 'elemental';
  [lFoot, rFoot].forEach((foot) => {
    ctx.save();
    ctx.translate(foot.ex, foot.ey);
    if (isBrick) {
      ctx.fillStyle = c1;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-7, -5, 16, 9);
      ctx.strokeRect(-7, -5, 16, 9);
    } else if (isHeavy) {
      ctx.fillStyle = c1;
      ctx.strokeStyle = c2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-8, -7, 19, 10, 3);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = c1;
      ctx.strokeStyle = c2;
      ctx.lineWidth = lowQ ? 1 : 1.5;
      ctx.beginPath();
      ctx.ellipse(2, -1, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  });

  ctx.restore();
}

function drawCustomTorsoPart(
  ctx: CanvasRenderingContext2D,
  partId: CharacterId,
  torsoX: number,
  torsoY: number,
  angles: StickAngles,
  state: string,
  animFrame: number,
  lowQ: boolean
) {
  const [c1, c2] = getPartPalette(partId, '#a855f7', '#38bdf8');
  ctx.save();

  if (partId === 'superman' || partId === 'nova' || partId === 'waterboy' || partId === 'monkeyking2' || partId === 'galaxyman') {
    const wave = Math.sin(animFrame * 0.14) * 7;
    ctx.fillStyle = partId === 'waterboy' ? 'rgba(14,165,233,0.82)' : partId === 'nova' ? '#f472b6' : partId === 'galaxyman' ? '#312e81' : '#dc2626';
    ctx.strokeStyle = c2;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(torsoX - 4, torsoY + 3);
    ctx.quadraticCurveTo(-26, torsoY + 24 + wave, -36, 8 + wave);
    ctx.lineTo(-10, 12 + wave * 0.4);
    ctx.quadraticCurveTo(-8, torsoY + 24, torsoX + 2, torsoY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (partId === 'dragon2' || partId === 'galaxyman') {
    const flap = Math.sin(animFrame * 0.12) * 8;
    ctx.fillStyle = partId === 'dragon2' ? 'rgba(234,88,12,0.78)' : 'rgba(168,85,247,0.62)';
    ctx.strokeStyle = c2;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(torsoX - 2, torsoY + 6);
    ctx.lineTo(-36, torsoY - 24 + flap);
    ctx.lineTo(-44, torsoY + 12 + flap * 0.5);
    ctx.lineTo(-14, torsoY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (partId === 'qattara') {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(torsoX - 18, torsoY - 14);
    ctx.lineTo(torsoX + 18, torsoY + 32);
    ctx.moveTo(torsoX + 14, torsoY - 14);
    ctx.lineTo(torsoX - 18, torsoY + 28);
    ctx.stroke();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(torsoX - 18, torsoY - 14, 3, 0, Math.PI * 2);
    ctx.arc(torsoX + 14, torsoY - 14, 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (partId === 'tentacle' || partId === 'tentacle2') {
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(animFrame * 0.12 + i * 1.1) * 9;
      ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(torsoX - 2, torsoY + 12);
      ctx.quadraticCurveTo(-26 - i * 4, torsoY - 10 + sway, -42 - i * 4, torsoY - 26 + i * 14 + sway);
      ctx.stroke();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(-42 - i * 4, torsoY - 26 + i * 14 + sway, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (partId === 'narutokurama' || partId === 'lightning2' || partId === 'light') {
    const count = partId === 'light' ? 2 : 5;
    for (let i = 0; i < count; i++) {
      const ang = animFrame * 0.06 + (i * Math.PI * 2) / count;
      const ox = torsoX - 4 + Math.cos(ang) * 28;
      const oy = torsoY + 8 + Math.sin(ang) * 24;
      ctx.fillStyle = partId === 'narutokurama' ? '#0f172a' : c2;
      ctx.strokeStyle = c1;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ox, oy, partId === 'light' ? 6 : 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  const midX = torsoX * 0.55;
  const midY = torsoY * 0.55;
  const bodyAngleRad = (angles.body * Math.PI) / 180;
  ctx.save();
  ctx.translate(midX, midY);
  ctx.rotate(bodyAngleRad);

  if (partId === 'legoman' || partId === 'legoman2' || partId === 'legoman3' || partId === 'legomanspeed') {
    ctx.fillStyle = c1;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, -24);
    ctx.lineTo(13, -24);
    ctx.lineTo(16, 22);
    ctx.lineTo(-16, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.fillRect(-7, -10, 14, 14);
  } else if (partId === 'gangster') {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-12, -24, 24, 46, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(4, 4);
    ctx.lineTo(0, 12);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();
  } else if (partId === 'titan' || partId === 'crag' || partId === 'warrior2' || partId === 'elemental') {
    ctx.fillStyle = c1;
    ctx.strokeStyle = c2;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-15, -24, 30, 38, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(2, -8, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = c1;
    ctx.strokeStyle = c2;
    ctx.lineWidth = lowQ ? 1.2 : 1.8;
    ctx.beginPath();
    ctx.roundRect(-11, -22, 22, 38, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(6, -6);
    ctx.lineTo(0, 2);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.fill();
  }

  if (partId === 'boxer' || partId === 'white2' || partId === 'qattara' || partId === 'superman') {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-12, 14, 24, 5);
  }
  if (state === 'dash') {
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = c2;
    ctx.lineWidth = 3;
    ctx.strokeRect(-15, -26, 30, 48);
  }

  ctx.restore();
  ctx.restore();
}

function drawCustomArmsPart(
  ctx: CanvasRenderingContext2D,
  partId: CharacterId,
  lHand: { sx: number; sy: number; mx: number; my: number; ex: number; ey: number },
  rHand: { sx: number; sy: number; mx: number; my: number; ex: number; ey: number },
  animFrame: number
) {
  const [c1, c2] = getPartPalette(partId, '#a855f7', '#38bdf8');
  ctx.save();

  // Special full-arm replacements / extra tentacles & waldo arms!
  if (partId === 'tentacle' || partId === 'tentacle2') {
    const isIron = partId === 'tentacle2';
    [
      { hand: lHand, seed: 0, thick: 5.5 },
      { hand: rHand, seed: 1.9, thick: 6.2 },
    ].forEach(({ hand, seed, thick }) => {
      for (let k = -1; k <= 1; k++) {
        const wave1 = Math.sin(animFrame * 0.16 + seed + k) * 11;
        const wave2 = Math.cos(animFrame * 0.14 + seed + k * 1.4) * 13;
        const tipX = hand.ex + 16 + k * 9 + wave2 * 0.4;
        const tipY = hand.ey + k * 11 + wave1;

        ctx.strokeStyle = k === 0 ? c1 : c2;
        ctx.lineWidth = isIron ? thick * 0.85 : thick;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hand.sx, hand.sy);
        ctx.quadraticCurveTo(hand.mx + wave1 * 0.5, hand.my - k * 12, tipX, tipY);
        ctx.stroke();

        if (isIron) {
          // Articulated Iron-Spider claw pincer
          ctx.fillStyle = '#fbbf24';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(tipX + 9, tipY - 5);
          ctx.lineTo(tipX + 6, tipY + 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Bio-tentacle suction cups along curve
          ctx.fillStyle = '#e9d5ff';
          for (let s = 1; s <= 3; s++) {
            const t = s * 0.25;
            const px = hand.sx + (tipX - hand.sx) * t;
            const py = hand.sy + (tipY - hand.sy) * t;
            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    });
    ctx.restore();
    return;
  }

  const drawWeaponInHand = (
    hand: { sx: number; sy: number; mx: number; my: number; ex: number; ey: number },
    isFront: boolean
  ) => {
    const ang = Math.atan2(hand.ey - hand.my, hand.ex - hand.mx);
    ctx.save();
    ctx.translate(hand.ex, hand.ey);
    ctx.rotate(ang);

    if (partId === 'boxer') {
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(5, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (partId === 'qattara' || partId === 'master') {
      const len = partId === 'qattara' ? 40 : 24;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = c2;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -2.5);
      ctx.lineTo(len, -4.5);
      ctx.lineTo(len + 7, 0);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (partId === 'monkeyking' || partId === 'monkeyking2') {
      if (isFront) {
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.fillRect(-28, -3, 60, 6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-30, -4.5, 9, 9);
        ctx.fillRect(26, -4.5, 9, 9);
      }
    } else if (partId === 'gungirl' || partId === 'gangster') {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(0, -3.5, 19, 6);
      ctx.strokeRect(0, -3.5, 19, 6);
      ctx.fillRect(0, 1, 6, 9);
    } else if (partId === 'crag' || partId === 'titan' || partId === 'elemental') {
      ctx.fillStyle = c1;
      ctx.strokeStyle = c2;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-6, -10, 18, 20, 5);
      ctx.fill();
      ctx.stroke();
    } else if (partId === 'legoman' || partId === 'legoman2' || partId === 'legoman3' || partId === 'legomanspeed') {
      ctx.strokeStyle = partId === 'legoman2' ? '#dc2626' : '#facc15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(4, 0, 6.5, -Math.PI * 0.72, Math.PI * 0.72);
      ctx.stroke();
    } else if (partId === 'naruto' || partId === 'narutokurama' || partId === 'narutorage1') {
      if (partId === 'narutorage1' || partId === 'narutokurama') {
        // Serrated chakra claw blades
        ctx.fillStyle = partId === 'narutokurama' ? '#fde047' : '#ef4444';
        for (let cl = -1; cl <= 1; cl++) {
          ctx.beginPath();
          ctx.moveTo(2, cl * 4);
          ctx.lineTo(17, cl * 5);
          ctx.lineTo(4, cl * 4 + 2);
          ctx.closePath();
          ctx.fill();
        }
      }
      if (isFront) {
        const pulse = 7.5 + Math.sin(animFrame * 0.3) * 2;
        ctx.fillStyle = partId === 'narutokurama' ? '#fde047' : '#38bdf8';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(8, 0, pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (partId === 'bubblegum' || partId === 'bubblegum2') {
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(3, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = c1;
      ctx.strokeStyle = c2;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-4, -5.5, 13, 11, 3);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  };

  drawWeaponInHand(lHand, false);
  drawWeaponInHand(rHand, true);
  ctx.restore();
}

function drawCustomHeadPart(
  ctx: CanvasRenderingContext2D,
  partId: CharacterId,
  hX: number,
  hY: number,
  animFrame: number
) {
  const [c1, c2] = getPartPalette(partId, '#a855f7', '#38bdf8');
  ctx.save();
  ctx.translate(hX, hY);

  if (partId === 'legoman' || partId === 'legoman2' || partId === 'legoman3' || partId === 'legomanspeed') {
    ctx.fillStyle = partId === 'legoman2' || partId === 'legomanspeed' ? '#D01012' : '#facc15';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-13, -14, 26, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-6, -19, 12, 5);
    ctx.strokeRect(-6, -19, 12, 5);
    if (partId === 'legoman3') {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-13, -18, 26, 6);
      const bladeW = Math.cos(animFrame * 0.45) * 14;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-bladeW, -22);
      ctx.lineTo(bladeW, -22);
      ctx.stroke();
    }
    ctx.fillStyle = partId === 'legoman2' ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.ellipse(5, -3, 3.5, 2.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    if (
      partId === 'spiderman' ||
      partId === 'lightning' ||
      partId === 'tentacle2' ||
      partId === 'galaxyman' ||
      partId === 'crag' ||
      partId === 'warrior2' ||
      partId === 'mecca'
    ) {
      ctx.fillStyle = c1;
      ctx.strokeStyle = c2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (partId === 'lightning' || partId === 'lightning2') {
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(-19, -18);
      ctx.lineTo(-9, -11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(3, -5, 9, 4);
    } else if (partId === 'dragon' || partId === 'dragon2') {
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(-4, -12);
      ctx.lineTo(-18, -26);
      ctx.lineTo(2, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(6, -3, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (partId === 'naruto' || partId === 'narutorage1' || partId === 'narutokurama') {
      ctx.fillStyle = partId === 'narutorage1' ? '#ef4444' : '#facc15';
      for (let s = 0; s < 4; s++) {
        ctx.beginPath();
        ctx.moveTo(-12 + s * 6, -12);
        ctx.lineTo(-15 + s * 7, -25);
        ctx.lineTo(-5 + s * 6, -13);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-15, -11, 30, 6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-3, -10, 11, 4);
    } else if (partId === 'gangster') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-18, -14, 36, 4);
      ctx.beginPath();
      ctx.roundRect(-12, -26, 24, 13, 3);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-12, -16, 24, 3);
      ctx.fillStyle = '#020617';
      ctx.fillRect(1, -6, 13, 5);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(9, 5);
      ctx.lineTo(20, 9);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(20, 9, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (partId === 'spiderman' || partId === 'tentacle2') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(2, -1);
      ctx.lineTo(13, -7);
      ctx.lineTo(11, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (partId === 'bubblegum' || partId === 'bubblegum2') {
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(-11, -14, 7, 0, Math.PI * 2);
      ctx.arc(5, -15, 6, 0, Math.PI * 2);
      ctx.fill();
      const bSize = 4 + Math.abs(Math.sin(animFrame * 0.08)) * 5;
      ctx.fillStyle = 'rgba(244, 114, 182, 0.75)';
      ctx.strokeStyle = '#fce7f3';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(15 + bSize * 0.5, 4, bSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (partId === 'beachdude') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-12, -10);
      ctx.lineTo(-4, -24);
      ctx.lineTo(4, -18);
      ctx.lineTo(13, -22);
      ctx.lineTo(12, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(1, -6, 13, 5);
    } else if (partId === 'monkeyking' || partId === 'monkeyking2') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -4, 15, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(3, -18, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (partId === 'aimbot' || partId === 'mech' || partId === 'cloner' || partId === 'mecca') {
      ctx.fillStyle = c1;
      ctx.fillRect(1, -7, 14, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(9, -6, 4, 3);
    } else if (partId === 'light' || partId === 'nova') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -23, 14, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (partId === 'white2' || partId === 'boxer' || partId === 'qattara' || partId === 'master') {
      ctx.fillStyle = c2;
      ctx.fillRect(-15, -11, 30, 5);
      const wave = Math.sin(animFrame * 0.16) * 5;
      ctx.strokeStyle = c2;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -9);
      ctx.quadraticCurveTo(-24, -10 + wave, -32, -3 + wave);
      ctx.stroke();
    } else if (partId === 'superman') {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, -6, 14, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(7, -3, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawCustomM1VisualEffect(
  ctx: CanvasRenderingContext2D,
  styleId: M1VisualStyleId,
  handX: number,
  handY: number,
  animFrame: number,
  state: string,
  colorOverride?: string
) {
  const isAttacking =
    state.startsWith('punch') || state === 'kick_4' || state === 'uppercut';
  if (!isAttacking) return;
  const opt = M1_VISUAL_STYLES.find((s) => s.id === styleId) ?? M1_VISUAL_STYLES[0];
  const pCol = colorOverride || opt.primaryColor;
  const sCol = opt.secondaryColor;
  const progress = Math.min(1, animFrame / 14);
  const alpha = Math.max(0.15, 1 - progress * 0.75);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(handX + 8, handY);

  switch (opt.trailShape) {
    case 'arc': {
      ctx.strokeStyle = pCol;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-8, 0, 26 + progress * 12, -0.95, 0.95);
      ctx.stroke();
      ctx.strokeStyle = sCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-8, 0, 24 + progress * 12, -0.8, 0.8);
      ctx.stroke();
      break;
    }
    case 'flame': {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? pCol : sCol;
        ctx.beginPath();
        ctx.arc(i * 6, Math.sin(animFrame * 0.5 + i) * 6, 9 - i * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'bolt': {
      ctx.strokeStyle = pCol;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-16, -8);
      ctx.lineTo(-2, 4);
      ctx.lineTo(8, -6);
      ctx.lineTo(22, 3);
      ctx.stroke();
      ctx.strokeStyle = sCol;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      break;
    }
    case 'splash': {
      ctx.strokeStyle = pCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 14 + progress * 18, -1.1, 1.1);
      ctx.stroke();
      ctx.fillStyle = sCol;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(10 + i * 5, (i - 1.5) * 6, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'star': {
      ctx.fillStyle = pCol;
      ctx.strokeStyle = sCol;
      ctx.lineWidth = 1.5;
      const r = 16 + Math.sin(animFrame * 0.4) * 3;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.28, -r * 0.28);
      ctx.lineTo(r, 0);
      ctx.lineTo(r * 0.28, r * 0.28);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.28, r * 0.28);
      ctx.lineTo(-r, 0);
      ctx.lineTo(-r * 0.28, -r * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'bubble': {
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? pCol : sCol;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(i * 9, (i - 1) * 7, 7 - i, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case 'stud': {
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? pCol : sCol;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.fillRect(i * 7 - 4, (i - 1) * 8 - 4, 9, 9);
        ctx.strokeRect(i * 7 - 4, (i - 1) * 8 - 4, 9, 9);
      }
      break;
    }
    case 'tendril': {
      ctx.strokeStyle = pCol;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.bezierCurveTo(2, -16, 12, 16, 26, -2);
      ctx.stroke();
      break;
    }
    case 'shock':
    case 'ring':
    default: {
      ctx.strokeStyle = pCol;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(2, 0, 12 + progress * 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = sCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(2, 0, 7 + progress * 10, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function drawCustomFighterCanvas(
  ctx: CanvasRenderingContext2D,
  build: CustomCharacterBuild,
  animFrame: number,
  state: string,
  angles: StickAngles,
  lowQ: boolean = false
) {
  const b = (angles.body * Math.PI) / 180;
  const h = ((angles.head + angles.body) * Math.PI) / 180;
  const torsoX = Math.sin(b) * 55;
  const torsoY = -Math.cos(b) * 55;
  const hX = torsoX + Math.sin(h) * 20;
  const hY = torsoY - Math.cos(h) * 20;

  const bodyStyle = build.bodyStyle || 'flesh';
  const skinTone = build.skinTone || '#e0ac69';
  const primary = build.primaryColor || '#a855f7';
  const accent = build.accentColor || '#38bdf8';
  const bulk = Math.max(0.75, Math.min(1.45, build.limbBulk ?? 1.08));
  const placements = build.partPlacements ?? createDefaultPartPlacements();

  ctx.save();

  let lHand: { sx: number; sy: number; mx: number; my: number; ex: number; ey: number };
  let rHand: { sx: number; sy: number; mx: number; my: number; ex: number; ey: number };
  let lFoot: { sx: number; sy: number; mx: number; my: number; ex: number; ey: number };
  let rFoot: { sx: number; sy: number; mx: number; my: number; ex: number; ey: number };

  if (bodyStyle === 'stick') {
    ctx.strokeStyle = primary;
    ctx.lineWidth = 10 * bulk * Math.min(1.2, Math.max(0.9, build.scaleMultiplier));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.arc(hX, hY, 15, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(hX + 5, hY - 4);
    ctx.lineTo(hX + 11, hY - 4);
    ctx.stroke();

    ctx.lineWidth = 10 * bulk;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(torsoX, torsoY);
    ctx.stroke();

    lHand = drawLimb(ctx, torsoX, torsoY, angles.lArm, 28, 28);
    rHand = drawLimb(ctx, torsoX, torsoY, angles.rArm, 28, 28);
    lFoot = drawLimb(ctx, 0, 0, angles.lLeg, 35, 35);
    rFoot = drawLimb(ctx, 0, 0, angles.rLeg, 35, 35);
  } else {
    // Full Flesh / Armored Anatomical Character Body!
    const isArmored = bodyStyle === 'armored';
    const outline = isArmored ? accent : '#0f172a';
    const legUpperFill = primary;
    const legLowerFill = isArmored ? primary : skinTone;
    const armUpperFill = isArmored ? primary : skinTone;
    const armLowerFill = skinTone;

    // Back Legs & Back Arm
    lFoot = drawFleshLimb(
      ctx,
      -4,
      0,
      angles.lLeg,
      35,
      35,
      8.5 * bulk,
      6.5 * bulk,
      5 * bulk,
      legUpperFill,
      legLowerFill,
      outline,
      false
    );
    lHand = drawFleshLimb(
      ctx,
      torsoX - 3,
      torsoY + 2,
      angles.lArm,
      28,
      28,
      7.2 * bulk,
      5.8 * bulk,
      4.8 * bulk,
      armUpperFill,
      armLowerFill,
      outline,
      true
    );

    // Sculpted Neck + Muscular Torso
    drawTaperedSegment(ctx, torsoX, torsoY + 2, hX, hY + 6, 5.5 * bulk, 4.8 * bulk, skinTone, outline);
    drawTaperedSegment(
      ctx,
      0,
      0,
      torsoX,
      torsoY,
      9.5 * bulk,
      13.5 * bulk,
      primary,
      outline
    );

    // Flesh Head + Expressive Eyes/Jaw
    ctx.save();
    ctx.fillStyle = skinTone;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(hX, hY, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Brow + Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(hX + 6.5, hY - 3, 2.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hX + 3, hY - 6.5);
    ctx.lineTo(hX + 10.5, hY - 5);
    ctx.stroke();
    ctx.restore();

    // Front Leg & Front Arm
    rFoot = drawFleshLimb(
      ctx,
      4,
      0,
      angles.rLeg,
      35,
      35,
      8.8 * bulk,
      6.8 * bulk,
      5.2 * bulk,
      legUpperFill,
      legLowerFill,
      outline,
      false
    );
    rHand = drawFleshLimb(
      ctx,
      torsoX + 3,
      torsoY + 2,
      angles.rArm,
      28,
      28,
      7.6 * bulk,
      6.2 * bulk,
      5.0 * bulk,
      armUpperFill,
      armLowerFill,
      outline,
      true
    );
  }

  ctx.restore();

  // Layered mixed character parts with user-dragged PartTransform placements!
  applyPartTransform(ctx, 0, -12, placements.legs, () => {
    drawCustomLegsPart(ctx, build.legsPartId, lFoot, rFoot, animFrame, lowQ);
  });
  applyPartTransform(ctx, torsoX * 0.55, torsoY * 0.55, placements.torso, () => {
    drawCustomTorsoPart(ctx, build.torsoPartId, torsoX, torsoY, angles, state, animFrame, lowQ);
  });
  applyPartTransform(ctx, (torsoX + rHand.ex) * 0.5, (torsoY + rHand.ey) * 0.5, placements.arms, () => {
    drawCustomArmsPart(ctx, build.armsPartId, lHand, rHand, animFrame);
  });
  applyPartTransform(ctx, hX, hY, placements.head, () => {
    drawCustomHeadPart(ctx, build.headPartId, hX, hY, animFrame);
  });

  // M1 Visual Effect Look on active swings
  drawCustomM1VisualEffect(
    ctx,
    build.m1VisualStyle,
    rHand.ex,
    rHand.ey,
    animFrame,
    state,
    build.m1TrailColorOverride
  );

  // Stunned stars
  if (state === 'stunned') {
    ctx.save();
    ctx.fillStyle = accent;
    for (let i = 0; i < 3; i++) {
      const ang = animFrame * 0.2 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(hX + Math.cos(ang) * 20, hY - 22 + Math.sin(ang) * 6, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
