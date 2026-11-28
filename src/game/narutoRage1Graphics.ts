/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const NARUTO_RAGE1_SCALE = 1.15;
export const NARUTO_RAGE1_MAX_HP = 1400;
export const NARUTO_RAGE1_COMBO_MAX_HITS = 5;
export const NARUTO_RAGE1_COMBO_WINDOW_FRAMES = 85;
export const NARUTO_RAGE1_FAR_M1_COOLDOWN_FRAMES = 60; // 1.0s at 60fps
export const NARUTO_RAGE1_ROAR_COOLDOWN_FRAMES = 210; // 3.5s at 60fps

export interface NarutoRage1Angles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface NarutoRage1Pose {
  isCrawling: boolean;
  hipDrop: number;
  bodyLean: number;
  headTilt: number;
  feralBob: number;
  fArmRaise: number;
  fArmExtend: number;
  bArmRaise: number;
  bArmExtend: number;
  fLegAngle: number;
  bLegAngle: number;
  tailWave: number;
  cloakIntensity: number;
  holdingVermilionRasengan: boolean;
  roaring: boolean;
  smearKind: 'none' | 'claw' | 'arm_stretch' | 'kick' | 'rasengan' | 'roar' | 'frenzy';
}

export interface NarutoRage1ChakraArm {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  dir: number;
  reach: number;
  maxReach: number;
  speed: number;
  phase: 'extend' | 'grab' | 'retract';
  life: number;
  maxLife: number;
  hit: boolean;
  pullTarget: boolean;
  thickness: number;
}

export interface NarutoRage1SlashArc {
  id: number;
  x: number;
  y: number;
  dir: number;
  radius: number;
  angle: number;
  spread: number;
  life: number;
  maxLife: number;
  style: 'claw' | 'cross' | 'frenzy' | 'slam';
}

export interface NarutoRage1RoarWave {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  dir: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  kind: 'roar' | 'rasengan_blast' | 'rampage_dome';
}

export interface NarutoRage1BeamWave {
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  dir: number;
  coreRadius: number;
  length: number;
  width: number;
  phase: 'charge' | 'fire';
  life: number;
  maxLife: number;
}

export function computeNarutoRage1Pose(
  frame: number,
  state: string,
  angles: NarutoRage1Angles
): NarutoRage1Pose {
  const feralBob = Math.sin(frame * 0.2) * 2.2;
  let isCrawling = false;
  let hipDrop = 8;
  let bodyLean = (angles.body || 0) * 0.013;
  let headTilt = (angles.head || 0) * 0.013;
  let fArmRaise = -0.35;
  let fArmExtend = 0.65;
  let bArmRaise = 0.42;
  let bArmExtend = 0.58;
  let fLegAngle = 0.34;
  let bLegAngle = -0.34;
  let tailWave = Math.sin(frame * 0.22) * 0.35;
  let cloakIntensity = 1.0;
  let holdingVermilionRasengan = false;
  let roaring = false;
  let smearKind: NarutoRage1Pose['smearKind'] = 'none';

  if (state === 'idle') {
    // Low crouched predator stance with claws ready near ground
    hipDrop = 16;
    bodyLean = 0.48 + Math.sin(frame * 0.1) * 0.04;
    headTilt = -0.34;
    fArmRaise = 0.55 + Math.sin(frame * 0.14) * 0.08;
    bArmRaise = 0.78 - Math.sin(frame * 0.14) * 0.08;
    fArmExtend = 0.88;
    bArmExtend = 0.84;
    fLegAngle = 0.54;
    bLegAngle = -0.58;
    tailWave = Math.sin(frame * 0.18) * 0.45;
  } else if (state === 'run' || state === 'dash' || state === 'narutorage1_ult3_frenzy') {
    isCrawling = true;
    const isDash = state === 'dash' || state === 'narutorage1_ult3_frenzy';
    const crawlSpeed = isDash ? 0.52 : 0.36;
    const stride = Math.sin(frame * crawlSpeed);
    const counterStride = Math.sin(frame * crawlSpeed + Math.PI);
    hipDrop = 22 + Math.abs(stride) * 2.5;
    bodyLean = 1.26 + stride * 0.06; // Horizontal quadruped beast spine
    headTilt = -0.82; // Looking fiercely forward at enemy
    fArmRaise = 0.44 + stride * 0.58;
    bArmRaise = 0.44 + counterStride * 0.58;
    fArmExtend = 0.96;
    bArmExtend = 0.94;
    fLegAngle = -0.36 + counterStride * 0.55;
    bLegAngle = -0.36 + stride * 0.55;
    tailWave = Math.sin(frame * (isDash ? 0.44 : 0.28)) * 0.55;
    cloakIntensity = isDash ? 1.35 : 1.1;
    if (state === 'narutorage1_ult3_frenzy') {
      smearKind = 'frenzy';
    }
  } else if (state === 'punch_1') {
    const t = Math.min(1, frame / 5);
    hipDrop = 18;
    bodyLean = 0.22 + t * 0.52;
    headTilt = -0.25;
    fArmRaise = -0.95 + t * 0.9;
    fArmExtend = 0.65 + t * 0.5;
    bArmRaise = 0.8;
    fLegAngle = 0.58;
    bLegAngle = -0.62;
    smearKind = 'claw';
  } else if (state === 'punch_2') {
    const t = Math.min(1, frame / 5);
    hipDrop = 16;
    bodyLean = 0.25 + t * 0.45;
    headTilt = -0.25;
    fArmRaise = 0.45 - t * 0.95;
    bArmRaise = -0.85 + t * 0.7;
    fArmExtend = 0.95;
    bArmExtend = 0.85 + t * 0.35;
    smearKind = 'claw';
  } else if (state === 'punch_3' || state === 'far_m1_narutorage1') {
    // Extendable Chakra Arm stretch stance
    const t = Math.min(1, frame / 6);
    hipDrop = 22;
    bodyLean = 0.45 + t * 0.22;
    headTilt = -0.32;
    fArmRaise = -0.15;
    fArmExtend = 1.25;
    bArmRaise = 1.1;
    fLegAngle = 0.62;
    bLegAngle = -0.66;
    smearKind = 'arm_stretch';
  } else if (state === 'punch_4') {
    const t = Math.min(1, frame / 7);
    hipDrop = 10;
    bodyLean = -0.12 + t * 0.25;
    headTilt = -0.1;
    fArmRaise = -1.2;
    bArmRaise = 1.1;
    fLegAngle = 1.18 - t * 0.4;
    bLegAngle = -0.38;
    tailWave = Math.sin(frame * 0.45) * 0.7;
    smearKind = 'kick';
  } else if (state === 'punch_5' || state === 'uppercut') {
    const t = Math.min(1, frame / 7);
    hipDrop = state === 'uppercut' ? 6 : 24;
    bodyLean = state === 'uppercut' ? -0.2 + t * 0.35 : 0.3 + t * 0.55;
    headTilt = state === 'uppercut' ? -0.35 : -0.25;
    fArmRaise = state === 'uppercut' ? -1.45 + t * 0.35 : -1.1 + t * 1.35;
    bArmRaise = state === 'uppercut' ? -0.9 : -0.95 + t * 1.25;
    fArmExtend = 1.12;
    bArmExtend = 1.05;
    smearKind = 'claw';
  } else if (state === 'narutorage1_roar' || state === 'narutorage1_ult4_rampage') {
    hipDrop = 18;
    bodyLean = -0.26 + Math.sin(frame * 0.6) * 0.05;
    headTilt = -0.45;
    fArmRaise = 0.95;
    bArmRaise = 1.15;
    fArmExtend = 0.95;
    bArmExtend = 0.95;
    fLegAngle = 0.65;
    bLegAngle = -0.68;
    roaring = true;
    cloakIntensity = state === 'narutorage1_ult4_rampage' ? 1.55 : 1.3;
    smearKind = 'roar';
  } else if (state === 'narutorage1_ult1_vermilion') {
    hipDrop = 20;
    bodyLean = 0.56;
    headTilt = -0.34;
    fArmRaise = -0.2;
    fArmExtend = 1.1;
    bArmRaise = 1.15;
    fLegAngle = 0.65;
    bLegAngle = -0.65;
    holdingVermilionRasengan = true;
    cloakIntensity = 1.45;
    smearKind = 'rasengan';
  } else if (state === 'narutorage1_ult2_armslam') {
    hipDrop = 20;
    bodyLean = 0.38;
    headTilt = -0.28;
    fArmRaise = -0.45 + Math.sin(frame * 0.45) * 0.45;
    bArmRaise = 0.45 - Math.sin(frame * 0.45) * 0.45;
    fArmExtend = 1.18;
    bArmExtend = 1.18;
    cloakIntensity = 1.4;
    smearKind = 'arm_stretch';
  } else if (state.startsWith('hit') || state === 'stunned' || state === 'wall_slam') {
    hipDrop = 10;
    bodyLean = -0.35;
    headTilt = -0.3;
    fArmRaise = -0.7;
    bArmRaise = 0.7;
    cloakIntensity = 0.85;
  }

  return {
    isCrawling,
    hipDrop,
    bodyLean,
    headTilt,
    feralBob,
    fArmRaise,
    fArmExtend,
    bArmRaise,
    bArmExtend,
    fLegAngle,
    bLegAngle,
    tailWave,
    cloakIntensity,
    holdingVermilionRasengan,
    roaring,
    smearKind,
  };
}

export function stepNarutoRage1ChakraArms(
  arms: NarutoRage1ChakraArm[],
  ts: number
): NarutoRage1ChakraArm[] {
  const next: NarutoRage1ChakraArm[] = [];
  for (let i = 0; i < arms.length; i++) {
    const a = { ...arms[i] };
    a.life -= ts;
    if (a.phase === 'extend') {
      a.reach += a.speed * ts;
      if (a.reach >= a.maxReach) {
        a.reach = a.maxReach;
        a.phase = 'retract';
      }
    } else if (a.phase === 'grab') {
      if (a.life < a.maxLife * 0.48) {
        a.phase = 'retract';
      }
    } else {
      a.reach = Math.max(0, a.reach - a.speed * 1.18 * ts);
    }
    if (a.life > 0 && (a.phase !== 'retract' || a.reach > 6)) {
      next.push(a);
    }
  }
  return next;
}

export function stepNarutoRage1SlashArcs(
  arcs: NarutoRage1SlashArc[],
  ts: number
): NarutoRage1SlashArc[] {
  const next: NarutoRage1SlashArc[] = [];
  for (let i = 0; i < arcs.length; i++) {
    const a = { ...arcs[i] };
    a.life -= 0.065 * ts;
    a.radius += 1.9 * ts;
    if (a.life > 0) next.push(a);
  }
  return next;
}

export function stepNarutoRage1RoarWaves(
  waves: NarutoRage1RoarWave[],
  ts: number
): NarutoRage1RoarWave[] {
  const next: NarutoRage1RoarWave[] = [];
  for (let i = 0; i < waves.length; i++) {
    const w = { ...waves[i] };
    w.life -= 0.045 * ts;
    const progress = 1 - Math.max(0, w.life / w.maxLife);
    w.radius = 22 + (w.maxRadius - 22) * Math.min(1, progress * 1.15);
    if (w.life > 0) next.push(w);
  }
  return next;
}

export function stepNarutoRage1BeamWave(
  beam: NarutoRage1BeamWave | null,
  ts: number
): NarutoRage1BeamWave | null {
  if (!beam) return null;
  const next = { ...beam };
  next.life -= ts;
  if (next.phase === 'charge') {
    next.coreRadius = Math.min(54, next.coreRadius + 0.7 * ts);
  } else {
    next.length = Math.min(1250, next.length + 72 * ts);
  }
  return next.life > 0 ? next : null;
}

function drawBubbleBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawVermilionRasenganOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  frame: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Outer crimson-violet glow
  const glow = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius * 2.1);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  glow.addColorStop(0.32, 'rgba(239, 68, 68, 0.92)');
  glow.addColorStop(0.68, 'rgba(147, 51, 234, 0.65)');
  glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Dense dark-vermilion core
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Swirling Ninja Storm chakra spirals
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 4; i++) {
    const a = frame * 0.42 + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, a, a + 1.9);
    ctx.stroke();
  }

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const a = -frame * 0.55 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.5, a, a + 1.4);
    ctx.stroke();
  }

  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawFullNarutoRage1Canvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: NarutoRage1Angles,
  lowQ: boolean
) {
  const pose = computeNarutoRage1Pose(frame, state, angles);

  ctx.save();
  if (!lowQ) {
    ctx.shadowColor = 'rgba(239, 68, 68, 0.55)';
    ctx.shadowBlur = 14 * pose.cloakIntensity;
  }

  // Root hip placement (drops deeply during beast crawl!)
  const hipX = 0;
  const hipY = -54 + pose.hipDrop + (pose.isCrawling ? 0 : pose.feralBob * 0.45);

  const spineLen = 40;
  const shoulderX = hipX + Math.sin(pose.bodyLean) * spineLen;
  const shoulderY = hipY - Math.cos(pose.bodyLean) * spineLen;
  const headX = shoulderX + Math.sin(pose.bodyLean + pose.headTilt * 0.65) * 20;
  const headY = shoulderY - Math.cos(pose.bodyLean + pose.headTilt * 0.65) * 20;

  // 1. SINGLE BUBBLY NINE-TAILS CHAKRA TAIL (One-Tail!)
  ctx.save();
  const tailSegments = 7;
  const tailPts: { x: number; y: number }[] = [];
  for (let i = 0; i <= tailSegments; i++) {
    const t = i / tailSegments;
    const baseAngle = pose.isCrawling ? 2.75 : 2.35;
    const ang = baseAngle + pose.tailWave * (0.4 + t * 1.1) + Math.sin(frame * 0.24 - t * 2.2) * 0.25;
    const reach = 12 * i;
    tailPts.push({
      x: hipX - Math.cos(ang - 1.57) * reach - t * (pose.isCrawling ? 48 : 34),
      y: hipY + Math.sin(ang - 1.57) * reach * 0.45 - Math.sin(t * Math.PI * 0.8) * 18 - t * 16,
    });
  }
  // Bubbly crimson-orange overlapping spheres along the tail (simple bubbly aesthetic)
  for (let i = 0; i <= tailSegments; i++) {
    const p = tailPts[i];
    const t = i / tailSegments;
    const r = (9 + Math.sin(t * Math.PI) * 7.5) * (1 - t * 0.25);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(220, 38, 38, 0.82)' : 'rgba(249, 115, 22, 0.78)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    // Bright inner bubble highlight
    ctx.fillStyle = 'rgba(253, 186, 116, 0.42)';
    ctx.beginPath();
    ctx.arc(p.x - r * 0.2, p.y - r * 0.25, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Helper to draw clean limb with simple bubbly crimson-orange cloak wrap
  const drawLimb = (
    sx: number,
    sy: number,
    ang: number,
    upperLen: number,
    lowerLen: number,
    bendOffset: number,
    isClawArm: boolean
  ) => {
    const ex = sx + Math.sin(ang) * upperLen;
    const ey = sy + Math.cos(ang) * upperLen;
    const fx = ex + Math.sin(ang + bendOffset) * lowerLen;
    const fy = ey + Math.cos(ang + bendOffset) * lowerLen;

    // Clean Naruto inner silhouette (dark charcoal / orange)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isClawArm ? '#1f2937' : '#c2410c';
    ctx.lineWidth = isClawArm ? 7.5 : 8.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Simple bubbly mixed crimson-orange cloak coating over limb
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.68)';
    ctx.lineWidth = isClawArm ? 12.5 : 13.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Bubbly highlight spheres at mid & end
    ctx.fillStyle = 'rgba(251, 146, 60, 0.5)';
    ctx.beginPath();
    ctx.arc((sx + ex) * 0.5, (sy + ey) * 0.5, 6.2, 0, Math.PI * 2);
    ctx.arc(fx, fy, isClawArm ? 6.8 : 6.0, 0, Math.PI * 2);
    ctx.fill();

    // Sharp crimson claws on hands
    if (isClawArm) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      for (let c = -1; c <= 1; c++) {
        const ca = ang + bendOffset + c * 0.25;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + Math.sin(ca) * 7.5, fy + Math.cos(ca) * 7.5);
        ctx.stroke();
      }
    }
    return { fx, fy };
  };

  // Back arm & Back leg
  const bLegBend = pose.isCrawling ? -0.45 : 0.35;
  drawLimb(hipX - 2, hipY, pose.bLegAngle, 22, 21, bLegBend, false);
  drawLimb(shoulderX - 2, shoulderY + 2, pose.bArmRaise, 20 * pose.bArmExtend, 19 * pose.bArmExtend, -0.35, true);

  // Clean Torso (simplified orange-black jumpsuit wrapped in bubbly crimson chakra)
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(pose.bodyLean);
  // Inner simple Naruto jacket
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.roundRect(-9, -spineLen - 2, 18, spineLen + 5, 8);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-9, -spineLen - 2, 18, 12);

  // Bubbly mixed crimson-orange cloak layer on torso
  const torsoGrad = ctx.createLinearGradient(0, -spineLen - 6, 0, 6);
  torsoGrad.addColorStop(0, 'rgba(239, 68, 68, 0.76)');
  torsoGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.66)');
  torsoGrad.addColorStop(1, 'rgba(185, 28, 28, 0.78)');
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.roundRect(-12, -spineLen - 5, 24, spineLen + 10, 12);
  ctx.fill();
  ctx.restore();

  // Front leg
  const fLegBend = pose.isCrawling ? -0.45 : 0.28;
  drawLimb(hipX + 2, hipY, pose.fLegAngle, 22, 21, fLegBend, false);

  // Head (Simple Naruto face + glowing Kyuubi fox ears + whiskers + red slit eyes)
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(pose.bodyLean * 0.45 + pose.headTilt);

  // Bubbly crimson aura halo behind head
  ctx.fillStyle = 'rgba(220, 38, 38, 0.56)';
  ctx.beginPath();
  ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
  ctx.fill();

  // Simple fox chakra ears (Version-1 rounded beast ears!)
  ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.quadraticCurveTo(-15, -26, -4, -18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -11);
  ctx.quadraticCurveTo(16, -26, 13, -10);
  ctx.closePath();
  ctx.fill();

  // Face skin (simple clean tone slightly tinted warm by crimson aura)
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
  ctx.fill();

  // Spiky blond hair (simple recognizable Naruto silhouette)
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(-13, -5);
  ctx.lineTo(-16, -15);
  ctx.lineTo(-8, -14);
  ctx.lineTo(-4, -22);
  ctx.lineTo(3, -15);
  ctx.lineTo(11, -21);
  ctx.lineTo(13, -12);
  ctx.lineTo(16, -8);
  ctx.lineTo(11, -3);
  ctx.lineTo(-11, -3);
  ctx.closePath();
  ctx.fill();

  // Headband (dark slate band + metallic plate)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-13.5, -8, 27, 5);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(1, -7.5, 9, 4);

  // Glowing crimson Kyuubi eye + slit pupil
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(6.5, -0.5, 3.6, 2.3, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(6.2, -2.5, 1.3, 4.2);

  // Thick feral Kyuubi whiskers
  ctx.strokeStyle = '#450a0a';
  ctx.lineWidth = 1.6;
  for (let w = -1; w <= 1; w++) {
    ctx.beginPath();
    ctx.moveTo(1, 3 + w * 2.4);
    ctx.lineTo(-7, 2.5 + w * 2.8);
    ctx.stroke();
  }

  // Roaring fangs mouth when roaring / frenzy
  if (pose.roaring || pose.isCrawling) {
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(7.5, 6.2, 4.5, pose.roaring ? 3.5 : 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8.5, 4.2, 1.6, 2);
  }
  ctx.restore();

  // Front arm (draws over torso)
  const frontHand = drawLimb(
    shoulderX + 2,
    shoulderY + 2,
    pose.fArmRaise,
    20 * pose.fArmExtend,
    19 * pose.fArmExtend,
    -0.28,
    true
  );

  // Floating bubbly mixed crimson-orange chakra bubbles rising smoothly around the cloak!
  const bubbleCount = lowQ ? 5 : 9;
  for (let i = 0; i < bubbleCount; i++) {
    const phase = ((frame * 0.045 + i * 0.73) % 1);
    const bx =
      hipX +
      Math.sin(i * 2.4 + frame * 0.08) * (pose.isCrawling ? 34 : 22) +
      (pose.isCrawling ? (i - bubbleCount / 2) * 5 : 0);
    const by = hipY + 12 - phase * 68;
    const br = (4.2 + (i % 3) * 2.2) * (1 - phase * 0.55) * Math.min(1.25, pose.cloakIntensity);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(239, 68, 68, 0.65)' : 'rgba(251, 146, 60, 0.62)';
    drawBubbleBlob(ctx, bx, by, br, br * 0.92, i * 0.6, (1 - phase) * 0.78);
  }

  // Vermilion Rasengan held in hand during Ult 1!
  if (pose.holdingVermilionRasengan) {
    drawVermilionRasenganOrb(ctx, frontHand.fx + 8, frontHand.fy - 2, 16, frame);
  }

  // Subtle melee claw smear
  if (pose.smearKind === 'claw') {
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(frontHand.fx, frontHand.fy, 24, -1.0, 0.8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawNarutoRage1WorldVfx(
  ctx: CanvasRenderingContext2D,
  opts: {
    chakraArms: NarutoRage1ChakraArm[];
    slashArcs: NarutoRage1SlashArc[];
    roarWaves: NarutoRage1RoarWave[];
    beamWave: NarutoRage1BeamWave | null;
    animFrame: number;
    isLowQuality: boolean;
  }
) {
  const { chakraArms, slashArcs, roarWaves, beamWave, animFrame, isLowQuality } = opts;

  // 1. Detailed Ninja Storm Extendable Demon Fox Chakra Arms
  for (let i = 0; i < chakraArms.length; i++) {
    const a = chakraArms[i];
    const alpha = Math.min(1, a.life / Math.max(1, a.maxLife * 0.3));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 18;
    }

    const tipX = a.x + a.dir * a.reach;
    const tipY = a.y + Math.sin(animFrame * 0.35 + i) * 10;
    const ctrlX = a.x + a.dir * a.reach * 0.5;
    const ctrlY = a.y - 26 + Math.cos(animFrame * 0.25 + i) * 18;

    // Outer jagged crimson spectral arm sheath
    ctx.strokeStyle = 'rgba(185, 28, 28, 0.85)';
    ctx.lineWidth = a.thickness + 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Inner bright orange-gold chakra core tendril
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = a.thickness;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(2.5, a.thickness * 0.35);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Bubbly chakra joints along the stretching arm
    const joints = 5;
    for (let j = 1; j < joints; j++) {
      const t = j / joints;
      const omt = 1 - t;
      const jx = omt * omt * a.x + 2 * omt * t * ctrlX + t * t * tipX;
      const jy = omt * omt * a.y + 2 * omt * t * ctrlY + t * t * tipY;
      ctx.fillStyle = j % 2 === 0 ? 'rgba(239, 68, 68, 0.78)' : 'rgba(251, 146, 60, 0.78)';
      ctx.beginPath();
      ctx.arc(jx, jy, a.thickness * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    // Detailed spectral Clawed Hand at the tip
    ctx.translate(tipX, tipY);
    ctx.scale(a.dir, 1);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 0, a.thickness * 0.9, 0, Math.PI * 2);
    ctx.fill();
    for (let c = -2; c <= 2; c++) {
      const ca = c * 0.32;
      ctx.strokeStyle = c === 0 ? '#fef08a' : '#f97316';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(4, c * 4);
      ctx.quadraticCurveTo(22, c * 11, 34 * Math.cos(ca), 30 * Math.sin(ca));
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Detailed Punchy Ninja Storm Claw Slash Arcs
  for (let i = 0; i < slashArcs.length; i++) {
    const s = slashArcs[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, s.life / s.maxLife));
    ctx.translate(s.x, s.y);
    ctx.scale(s.dir, 1);
    ctx.rotate(s.angle);
    if (!isLowQuality) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 16;
    }

    const clawLines = s.style === 'cross' ? 4 : 3;
    for (let k = -1; k < clawLines - 1; k++) {
      const r = s.radius + k * 9;
      ctx.strokeStyle = k === 0 ? '#fef08a' : '#dc2626';
      ctx.lineWidth = k === 0 ? 4.5 : 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(10, r), -s.spread * 0.5, s.spread * 0.5);
      ctx.stroke();
    }
    if (s.style === 'cross' || s.style === 'frenzy') {
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-s.radius * 0.7, -s.radius * 0.45);
      ctx.lineTo(s.radius * 0.8, s.radius * 0.45);
      ctx.moveTo(-s.radius * 0.7, s.radius * 0.45);
      ctx.lineTo(s.radius * 0.8, -s.radius * 0.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Detailed Roar Waves / Vermilion Rasengan Blasts / Rampage Domes
  for (let i = 0; i < roarWaves.length; i++) {
    const w = roarWaves[i];
    const alpha = Math.max(0, Math.min(1, w.life / w.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = w.kind === 'rasengan_blast' ? '#c026d3' : '#ef4444';
      ctx.shadowBlur = 24;
    }

    const grad = ctx.createRadialGradient(w.x, w.y, w.radius * 0.15, w.x, w.y, w.radius);
    if (w.kind === 'rasengan_blast') {
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      grad.addColorStop(0.45, 'rgba(220, 38, 38, 0.72)');
      grad.addColorStop(0.78, 'rgba(147, 51, 234, 0.45)');
      grad.addColorStop(1, 'rgba(147, 51, 234, 0)');
    } else {
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.6)');
      grad.addColorStop(0.5, 'rgba(239, 68, 68, 0.52)');
      grad.addColorStop(0.85, 'rgba(185, 28, 28, 0.35)');
      grad.addColorStop(1, 'rgba(185, 28, 28, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
    ctx.fill();

    // Jagged shockwave ring
    ctx.strokeStyle = w.kind === 'rasengan_blast' ? '#f0abfc' : '#fb923c';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius * 0.88, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // 4. Ult 4: Tailed Beast Rampage Roar Beam Wave
  if (beamWave) {
    const alpha = Math.min(1, beamWave.life / Math.max(1, beamWave.maxLife * 0.25));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 32;
    }

    // Swirling dark crimson pillar behind Naruto Rage One
    const pillarGrad = ctx.createLinearGradient(beamWave.x, beamWave.y + 80, beamWave.x, beamWave.y - 260);
    pillarGrad.addColorStop(0, 'rgba(220, 38, 38, 0.85)');
    pillarGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
    pillarGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = pillarGrad;
    ctx.fillRect(beamWave.x - 52, beamWave.y - 260, 104, 340);

    drawVermilionRasenganOrb(ctx, beamWave.x, beamWave.y, beamWave.coreRadius, animFrame);

    if (beamWave.phase === 'fire' && beamWave.length > 0) {
      const endX = beamWave.x + beamWave.dir * beamWave.length;
      const beamGrad = ctx.createLinearGradient(beamWave.x, beamWave.y - beamWave.width * 0.5, beamWave.x, beamWave.y + beamWave.width * 0.5);
      beamGrad.addColorStop(0, 'rgba(185, 28, 28, 0)');
      beamGrad.addColorStop(0.25, 'rgba(239, 68, 68, 0.88)');
      beamGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.96)');
      beamGrad.addColorStop(0.75, 'rgba(239, 68, 68, 0.88)');
      beamGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(beamWave.x, beamWave.y - beamWave.width * 0.5);
      ctx.lineTo(endX, beamWave.y - beamWave.width * 0.68);
      ctx.lineTo(endX, beamWave.y + beamWave.width * 0.68);
      ctx.lineTo(beamWave.x, beamWave.y + beamWave.width * 0.5);
      ctx.closePath();
      ctx.fill();

      // Roaring crescent shock rings traveling along the blast wave
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.2;
      for (let r = 1; r <= 4; r++) {
        const rx = beamWave.x + beamWave.dir * ((beamWave.length * r) / 5);
        ctx.beginPath();
        ctx.ellipse(rx, beamWave.y, 14, beamWave.width * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
