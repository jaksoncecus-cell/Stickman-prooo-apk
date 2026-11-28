/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const NARUTOKURAMA_SCALE = 1.16;
export const NARUTOKURAMA_MAX_HP = 1550;
export const NARUTOKURAMA_COMBO_MAX_HITS = 6;
export const NARUTOKURAMA_COMBO_WINDOW_FRAMES = 92;
export const NARUTOKURAMA_FAR_M1_COOLDOWN_FRAMES = 60; // 1.0s at 60fps
export const NARUTOKURAMA_ROAR_COOLDOWN_FRAMES = 240; // 4.0s at 60fps

export type NarutoKuramaStage = 1 | 2 | 3 | 4;

export interface NarutoKuramaAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface NarutoKuramaPose {
  hipDrop: number;
  bodyLean: number;
  headTilt: number;
  hoverY: number;
  fArmRaise: number;
  fArmExtend: number;
  bArmRaise: number;
  bArmExtend: number;
  fLegAngle: number;
  bLegAngle: number;
  tailWave: number;
  auraIntensity: number;
  visibleTails: number;
  showTruthSeekers: boolean;
  holdingOrbKind: 'none' | 'rasengan' | 'bijuudama' | 'rasenshuriken' | 'ashura';
  smearKind: 'none' | 'claw' | 'tail' | 'arm_stretch' | 'bijuudama' | 'cosmic';
}

export interface NarutoKuramaChakraArm {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  dir: number;
  reach: number;
  maxReach: number;
  speed: number;
  phase: 'extend' | 'grab' | 'retract';
  life: number;
  maxLife: number;
  hit: boolean;
  thickness: number;
}

export interface NarutoKuramaOrb {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  kind: 'mini_bomb' | 'planetary' | 'bijuudama' | 'rasenshuriken' | 'truthseeker';
  rotation: number;
  life: number;
  maxLife: number;
  hitConfirmed: boolean;
}

export interface NarutoKuramaShockWave {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  kind: 'roar' | 'pillar' | 'cataclysm' | 'ashura_dome';
  primaryColor: string;
  secondaryColor: string;
}

export interface NarutoKuramaBeam {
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

export type NarutoKuramaCutsceneKind =
  | 'colossus_smash'
  | 'sage_rasenshuriken'
  | 'truthseeker_barrage'
  | 'twin_cataclysm'
  | 'ashura_six_paths';

export interface NarutoKuramaCutsceneEvent {
  type: 'hit_tick' | 'hit_finish';
  reactionType: string;
}

export interface NarutoKuramaCutsceneState {
  active: boolean;
  kind: NarutoKuramaCutsceneKind;
  stage: NarutoKuramaStage;
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  dir: number;
  elapsed: number;
  duration: number;
  tickFlags: boolean[];
  finishTriggered: boolean;
}

export function createNarutoKuramaCutscene(opts: {
  kind: NarutoKuramaCutsceneKind;
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  dir: number;
}): NarutoKuramaCutsceneState {
  const stage: NarutoKuramaStage =
    opts.kind === 'ashura_six_paths'
      ? 4
      : opts.kind === 'twin_cataclysm' || opts.kind === 'truthseeker_barrage'
      ? 4
      : 3;
  const duration = opts.kind === 'ashura_six_paths' ? 148 : opts.kind === 'twin_cataclysm' ? 132 : 114;
  return {
    active: true,
    kind: opts.kind,
    stage,
    casterIsPlayer: opts.casterIsPlayer,
    casterX: opts.casterX,
    casterY: opts.casterY,
    targetX: opts.targetX,
    floorY: opts.floorY,
    dir: opts.dir,
    elapsed: 0,
    duration,
    tickFlags: [false, false, false, false, false],
    finishTriggered: false,
  };
}

export function stepNarutoKuramaCutscene(
  state: NarutoKuramaCutsceneState,
  ts: number
): { state: NarutoKuramaCutsceneState; events: NarutoKuramaCutsceneEvent[]; active: boolean } {
  const next: NarutoKuramaCutsceneState = {
    ...state,
    elapsed: state.elapsed + ts,
    tickFlags: [...state.tickFlags],
  };
  const events: NarutoKuramaCutsceneEvent[] = [];
  const p = next.elapsed / next.duration;

  if (next.kind === 'colossus_smash') {
    const marks = [0.28, 0.48, 0.68];
    marks.forEach((m, idx) => {
      if (p >= m && !next.tickFlags[idx]) {
        next.tickFlags[idx] = true;
        events.push({ type: 'hit_tick', reactionType: 'narutokurama_colossus_tick' });
      }
    });
    if (p >= 0.84 && !next.finishTriggered) {
      next.finishTriggered = true;
      events.push({ type: 'hit_finish', reactionType: 'narutokurama_colossus_slam' });
    }
  } else if (next.kind === 'sage_rasenshuriken') {
    const marks = [0.30, 0.45, 0.60, 0.74];
    marks.forEach((m, idx) => {
      if (p >= m && !next.tickFlags[idx]) {
        next.tickFlags[idx] = true;
        events.push({ type: 'hit_tick', reactionType: 'narutokurama_shuriken_tick' });
      }
    });
    if (p >= 0.86 && !next.finishTriggered) {
      next.finishTriggered = true;
      events.push({ type: 'hit_finish', reactionType: 'narutokurama_shuriken_blast' });
    }
  } else if (next.kind === 'truthseeker_barrage') {
    const marks = [0.22, 0.36, 0.50, 0.64, 0.76];
    marks.forEach((m, idx) => {
      if (p >= m && !next.tickFlags[idx]) {
        next.tickFlags[idx] = true;
        events.push({ type: 'hit_tick', reactionType: 'narutokurama_truth_tick' });
      }
    });
    if (p >= 0.88 && !next.finishTriggered) {
      next.finishTriggered = true;
      events.push({ type: 'hit_finish', reactionType: 'narutokurama_truth_finish' });
    }
  } else if (next.kind === 'twin_cataclysm') {
    const marks = [0.28, 0.44, 0.60, 0.74];
    marks.forEach((m, idx) => {
      if (p >= m && !next.tickFlags[idx]) {
        next.tickFlags[idx] = true;
        events.push({ type: 'hit_tick', reactionType: 'narutokurama_cataclysm_tick' });
      }
    });
    if (p >= 0.87 && !next.finishTriggered) {
      next.finishTriggered = true;
      events.push({ type: 'hit_finish', reactionType: 'narutokurama_cataclysm_blast' });
    }
  } else if (next.kind === 'ashura_six_paths') {
    const marks = [0.24, 0.38, 0.52, 0.66, 0.78];
    marks.forEach((m, idx) => {
      if (p >= m && !next.tickFlags[idx]) {
        next.tickFlags[idx] = true;
        events.push({ type: 'hit_tick', reactionType: 'narutokurama_ashura_tick' });
      }
    });
    if (p >= 0.89 && !next.finishTriggered) {
      next.finishTriggered = true;
      events.push({ type: 'hit_finish', reactionType: 'narutokurama_ashura_apocalypse' });
    }
  }

  if (next.elapsed >= next.duration) {
    next.active = false;
  }

  return { state: next, events, active: next.active };
}

export function computeNarutoKuramaPose(
  frame: number,
  state: string,
  angles: NarutoKuramaAngles,
  stage: NarutoKuramaStage = 1
): NarutoKuramaPose {
  let hipDrop = 6;
  let bodyLean = (angles.body || 0) * 0.012;
  let headTilt = (angles.head || 0) * 0.012;
  let hoverY = Math.sin(frame * 0.14) * 3.2 - (stage >= 4 ? 7 : 0);
  let fArmRaise = -0.35;
  let fArmExtend = 0.85;
  let bArmRaise = 0.55;
  let bArmExtend = 0.75;
  let fLegAngle = 0.28;
  let bLegAngle = -0.32;
  let tailWave = Math.sin(frame * 0.2) * 0.35;
  let auraIntensity = 0.9 + stage * 0.18;
  const visibleTails = stage === 1 ? 3 : stage === 2 ? 6 : 9;
  const showTruthSeekers = stage >= 4 || state.includes('truthseeker') || state.includes('ashura');
  let holdingOrbKind: NarutoKuramaPose['holdingOrbKind'] = 'none';
  let smearKind: NarutoKuramaPose['smearKind'] = 'none';

  if (state === 'idle') {
    bodyLean = 0.08 + Math.sin(frame * 0.08) * 0.03;
    fArmRaise = -0.25 + Math.sin(frame * 0.1) * 0.08;
    bArmRaise = 0.65 - Math.sin(frame * 0.1) * 0.08;
    fLegAngle = 0.30;
    bLegAngle = -0.34;
  } else if (state === 'run' || state === 'dash' || state === 'narutokurama_ult1_fang') {
    const isDash = state === 'dash' || state === 'narutokurama_ult1_fang';
    const spd = isDash ? 0.5 : 0.34;
    const stride = Math.sin(frame * spd);
    hipDrop = isDash ? 14 : 9;
    bodyLean = isDash ? 0.92 : 0.62;
    headTilt = -0.38;
    fArmRaise = -1.25 - stride * 0.2;
    bArmRaise = -1.45 + stride * 0.2;
    fLegAngle = stride * 0.82;
    bLegAngle = -stride * 0.82;
    auraIntensity += isDash ? 0.35 : 0.12;
    if (state === 'narutokurama_ult1_fang') smearKind = 'claw';
  } else if (state === 'punch_1' || state === 'punch_2') {
    const t = Math.min(1, frame / 5);
    hipDrop = 8;
    bodyLean = 0.35 * t;
    fArmRaise = state === 'punch_1' ? -1.45 + t * 0.6 : 0.35 - t * 1.1;
    fArmExtend = 1.18;
    bArmRaise = 0.85;
    smearKind = 'claw';
  } else if (state === 'punch_3') {
    hipDrop = 10;
    bodyLean = -0.24;
    fArmRaise = -0.9;
    bArmRaise = 0.9;
    fLegAngle = 0.95;
    bLegAngle = -0.5;
    tailWave = Math.sin(frame * 0.45) * 0.85;
    smearKind = 'tail';
  } else if (state === 'punch_4' || state === 'far_m1_narutokurama') {
    hipDrop = 12;
    bodyLean = 0.42;
    fArmRaise = -0.05;
    fArmExtend = 1.32;
    bArmRaise = 1.15;
    smearKind = 'arm_stretch';
  } else if (state === 'punch_5') {
    hipDrop = 12;
    bodyLean = 0.5;
    fArmRaise = -0.35;
    fArmExtend = 1.25;
    holdingOrbKind = 'bijuudama';
    smearKind = 'bijuudama';
  } else if (state === 'punch_6' || state === 'uppercut') {
    hipDrop = state === 'uppercut' ? 4 : 16;
    bodyLean = state === 'uppercut' ? -0.22 : 0.6;
    fArmRaise = -1.55;
    bArmRaise = -1.25;
    fArmExtend = 1.3;
    smearKind = 'cosmic';
  } else if (state === 'narutokurama_roar') {
    hipDrop = 14;
    bodyLean = -0.28;
    headTilt = -0.35;
    fArmRaise = 0.95;
    bArmRaise = 1.15;
    auraIntensity = 1.65;
    smearKind = 'tail';
  } else if (state === 'narutokurama_ult2_planetary') {
    hoverY = -12;
    bodyLean = 0.35;
    fArmRaise = -0.4;
    bArmRaise = -0.7;
    holdingOrbKind = 'rasengan';
    auraIntensity = 1.55;
    smearKind = 'cosmic';
  } else if (state === 'narutokurama_ult3_bijuudama' || state === 'narutokurama_ult7_cataclysm') {
    hoverY = -10;
    bodyLean = 0.28;
    fArmRaise = -0.15;
    bArmRaise = -0.25;
    fArmExtend = 1.25;
    holdingOrbKind = 'bijuudama';
    auraIntensity = 1.85;
    smearKind = 'bijuudama';
  } else if (state === 'narutokurama_ult4_colossus') {
    hoverY = -20;
    bodyLean = 0.15;
    fArmRaise = -1.8;
    bArmRaise = -1.8;
    auraIntensity = 1.85;
    smearKind = 'cosmic';
  } else if (state === 'narutokurama_ult5_rasenshuriken') {
    hoverY = -16;
    bodyLean = 0.25;
    fArmRaise = -2.25;
    holdingOrbKind = 'rasenshuriken';
    auraIntensity = 1.85;
    smearKind = 'cosmic';
  } else if (state === 'narutokurama_ult6_truthseeker') {
    hoverY = -26;
    bodyLean = 0.1;
    fArmRaise = -1.1;
    bArmRaise = 1.1;
    auraIntensity = 2.0;
    smearKind = 'cosmic';
  } else if (state === 'narutokurama_ult8_ashura') {
    hoverY = -30;
    bodyLean = 0.05;
    fArmRaise = -1.65;
    bArmRaise = -1.65;
    holdingOrbKind = 'ashura';
    auraIntensity = 2.25;
    smearKind = 'cosmic';
  } else if (state.startsWith('hit') || state === 'stunned' || state === 'wall_slam') {
    bodyLean = -0.35;
    fArmRaise = -0.8;
    bArmRaise = 0.8;
  }

  return {
    hipDrop,
    bodyLean,
    headTilt,
    hoverY,
    fArmRaise,
    fArmExtend,
    bArmRaise,
    bArmExtend,
    fLegAngle,
    bLegAngle,
    tailWave,
    auraIntensity,
    visibleTails,
    showTruthSeekers,
    holdingOrbKind,
    smearKind,
  };
}

export function stepNarutoKuramaChakraArms(
  arms: NarutoKuramaChakraArm[],
  ts: number
): NarutoKuramaChakraArm[] {
  const next: NarutoKuramaChakraArm[] = [];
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
      if (a.life < a.maxLife * 0.45) a.phase = 'retract';
    } else {
      a.reach = Math.max(0, a.reach - a.speed * 1.2 * ts);
    }
    if (a.life > 0 && (a.phase !== 'retract' || a.reach > 8)) next.push(a);
  }
  return next;
}

export function stepNarutoKuramaOrbs(
  orbs: NarutoKuramaOrb[],
  ts: number
): NarutoKuramaOrb[] {
  const next: NarutoKuramaOrb[] = [];
  for (let i = 0; i < orbs.length; i++) {
    const o = { ...orbs[i] };
    o.x += o.vx * ts;
    o.y += o.vy * ts;
    o.rotation += (o.kind === 'rasenshuriken' ? 0.55 : 0.28) * ts;
    o.life -= ts;
    if (o.life > 0) next.push(o);
  }
  return next;
}

export function stepNarutoKuramaShockWaves(
  waves: NarutoKuramaShockWave[],
  ts: number
): NarutoKuramaShockWave[] {
  const next: NarutoKuramaShockWave[] = [];
  for (let i = 0; i < waves.length; i++) {
    const w = { ...waves[i] };
    w.life -= 0.04 * ts;
    const p = 1 - Math.max(0, w.life / w.maxLife);
    w.radius = 24 + (w.maxRadius - 24) * Math.min(1, p * 1.15);
    if (w.life > 0) next.push(w);
  }
  return next;
}

export function stepNarutoKuramaBeam(
  beam: NarutoKuramaBeam | null,
  ts: number
): NarutoKuramaBeam | null {
  if (!beam) return null;
  const next = { ...beam };
  next.life -= ts;
  if (next.phase === 'charge') {
    next.coreRadius = Math.min(62, next.coreRadius + 0.85 * ts);
  } else {
    next.length = Math.min(1380, next.length + 80 * ts);
  }
  return next.life > 0 ? next : null;
}

function drawChakraOrbHelper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  frame: number,
  kind: 'rasengan' | 'bijuudama' | 'rasenshuriken' | 'ashura'
) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'bijuudama') {
    const g = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.4);
    g.addColorStop(0, '#09090b');
    g.addColorStop(0.55, '#3b0764');
    g.addColorStop(0.85, '#c084fc');
    g.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'rasenshuriken' || kind === 'ashura') {
    ctx.rotate(frame * 0.42);
    ctx.fillStyle = kind === 'ashura' ? 'rgba(250, 204, 21, 0.38)' : 'rgba(249, 115, 22, 0.38)';
    for (let b = 0; b < 4; b++) {
      ctx.save();
      ctx.rotate((b * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.25);
      ctx.quadraticCurveTo(r * 1.35, -r * 0.7, r * 2.1, 0);
      ctx.quadraticCurveTo(r * 1.35, r * 0.7, 0, r * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.5, '#fde047');
    core.addColorStop(1, kind === 'ashura' ? '#a855f7' : '#f97316');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.25);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.5, '#fde047');
    core.addColorStop(0.85, '#f59e0b');
    core.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSpectralKuramaAvatar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  stage: NarutoKuramaStage,
  frame: number,
  scale = 1.0,
  alpha = 0.72
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.globalAlpha = alpha;

  const drawFoxHead = (hx: number, hy: number, hScale: number, tilt = 0) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(tilt);
    ctx.scale(hScale, hScale);

    // Swept fox ears & fierce angular fox skull + snout silhouette
    ctx.fillStyle = 'rgba(245, 158, 11, 0.36)';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3.0;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, -14);
    ctx.lineTo(-46, -68); // Back ear tip
    ctx.lineTo(-10, -34);
    ctx.lineTo(4, -36);
    ctx.lineTo(-14, -76); // Front inner ear tip
    ctx.lineTo(18, -32);
    ctx.lineTo(44, -8); // Upper snout bridge
    ctx.lineTo(54, 4);  // Snout tip
    ctx.lineTo(26, 12); // Upper jaw
    ctx.lineTo(44, 24); // Lower roaring jaw
    ctx.lineTo(14, 28);
    ctx.lineTo(-18, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ear & muzzle chakra markings
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-2, -26);
    ctx.lineTo(16, -24);
    ctx.moveTo(20, 4);
    ctx.lineTo(38, 14);
    ctx.stroke();

    // Glowing furious crimson-white Kurama eye nested under brow
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(6, -15);
    ctx.lineTo(28, -21);
    ctx.lineTo(23, -9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(16, -18, 2.8, 7.2);

    // Sharp glowing fangs inside roaring jaw
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(30, 11);
    ctx.lineTo(33, 18);
    ctx.lineTo(36, 11);
    ctx.moveTo(36, 20);
    ctx.lineTo(39, 13);
    ctx.lineTo(42, 21);
    ctx.fill();

    ctx.restore();
  };

  // Massive billowing golden Kurama tails sweeping up and behind the avatar
  const tailCount = stage === 2 ? 5 : 9;
  for (let i = 0; i < tailCount; i++) {
    const frac = i / Math.max(1, tailCount - 1);
    const wave = Math.sin(frame * 0.14 + i * 0.72) * 16;
    const baseAng = -2.65 + frac * 1.45;
    const tx = Math.cos(baseAng) * (178 + (i % 2) * 20);
    const ty = -62 + Math.sin(baseAng) * 145 + wave;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.36)' : 'rgba(249, 115, 22, 0.30)';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, -32);
    ctx.quadraticCurveTo(tx * 0.45 - 24, ty + 28, tx, ty);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.58)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-18, -32);
    ctx.quadraticCurveTo(tx * 0.45 - 24, ty + 28, tx, ty);
    ctx.stroke();
  }

  // Sculpted Spectral Kurama Upper Torso, Shoulders & Chakra Ribcage
  const bodyGrad = ctx.createRadialGradient(0, -108, 16, 0, -96, 138);
  bodyGrad.addColorStop(0, 'rgba(254, 240, 138, 0.62)');
  bodyGrad.addColorStop(0.55, 'rgba(245, 158, 11, 0.36)');
  bodyGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-62, -18);
  ctx.quadraticCurveTo(-76, -126, -34, -150);
  ctx.lineTo(38, -150);
  ctx.quadraticCurveTo(78, -124, 58, -18);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Six-Paths Magatama Chest Crest
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -96, 26, 0, Math.PI * 2);
  ctx.stroke();
  for (let m = 0; m < 6; m++) {
    const ma = (m / 6) * Math.PI * 2 + frame * 0.03;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(Math.cos(ma) * 26, -96 + Math.sin(ma) * 26, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (stage >= 4) {
    // Stage 4 Ashura Kurama: 3 Connected Fox Heads + 6 Spectral Clawed Arms!
    for (let a = 0; a < 3; a++) {
      const ay = -132 + a * 26;
      const reach = 108 + Math.sin(frame * 0.2 + a) * 14;
      const tipY = ay - 14 + a * 12;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      // Forward Ashura arms
      ctx.beginPath();
      ctx.moveTo(34, ay);
      ctx.quadraticCurveTo(76, ay - 28, reach, tipY);
      ctx.stroke();
      // Rear Ashura arms
      ctx.beginPath();
      ctx.moveTo(-34, ay);
      ctx.quadraticCurveTo(-76, ay - 28, -reach, tipY);
      ctx.stroke();

      // Glowing clawed tips
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(reach, tipY, 6, 0, Math.PI * 2);
      ctx.arc(-reach, tipY, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    drawFoxHead(-44, -158, 0.82, -0.18);
    drawFoxHead(46, -158, 0.82, 0.12);
    drawFoxHead(4, -182, 1.02, 0);
  } else {
    drawFoxHead(10, -162, 1.0, 0.04);
  }

  ctx.restore();
}

export function drawFullNarutoKuramaCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: NarutoKuramaAngles,
  lowQ: boolean,
  stage: NarutoKuramaStage = 1
) {
  const pose = computeNarutoKuramaPose(frame, state, angles, stage);

  ctx.save();
  if (!lowQ) {
    ctx.shadowColor = stage >= 4 ? '#fef08a' : '#f59e0b';
    ctx.shadowBlur = 16 * pose.auraIntensity;
  }

  const hipX = 0;
  const hipY = -52 + pose.hipDrop + pose.hoverY;
  const spineLen = 40;
  const shoulderX = hipX + Math.sin(pose.bodyLean) * spineLen;
  const shoulderY = hipY - Math.cos(pose.bodyLean) * spineLen;
  const headX = shoulderX + Math.sin(pose.bodyLean + pose.headTilt * 0.65) * 19;
  const headY = shoulderY - Math.cos(pose.bodyLean + pose.headTilt * 0.65) * 19;

  // Stage 2/3/4 Evolving Kurama faint aura silhouette behind Stickman when stage >= 2!
  const isFullCutsceneState =
    state === 'narutokurama_ult4_colossus' ||
    state === 'narutokurama_ult5_rasenshuriken' ||
    state === 'narutokurama_ult6_truthseeker' ||
    state === 'narutokurama_ult7_cataclysm' ||
    state === 'narutokurama_ult8_ashura';
  if (stage >= 2 && !lowQ && !isFullCutsceneState) {
    drawSpectralKuramaAvatar(
      ctx,
      hipX - 10,
      hipY + 56,
      1,
      stage,
      frame,
      stage >= 4 ? 0.56 : stage === 3 ? 0.46 : 0.36,
      state.startsWith('narutokurama_ult') ? 0.52 : 0.24
    );
  }

  // 1. Evolving Golden Nine-Tails Chakra Tails behind Naruto stickman (3 -> 6 -> 9 tails!)
  ctx.save();
  for (let tIdx = 0; tIdx < pose.visibleTails; tIdx++) {
    const spread = pose.visibleTails === 1 ? 0 : (tIdx / (pose.visibleTails - 1) - 0.5) * 1.5;
    const baseAng = 2.45 + spread * 0.72 + pose.tailWave + Math.sin(frame * 0.22 + tIdx * 0.85) * 0.22;
    const len = 54 + (tIdx % 3) * 10 + stage * 5;
    const ex = hipX - Math.cos(baseAng - 1.57) * len - 24;
    const ey = hipY + Math.sin(baseAng - 1.57) * len * 0.65 - 12 - spread * 24;

    ctx.strokeStyle = tIdx % 2 === 0 ? 'rgba(250, 204, 21, 0.78)' : 'rgba(249, 115, 22, 0.72)';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX - 2, hipY);
    ctx.quadraticCurveTo((hipX + ex) * 0.5 - 12, (hipY + ey) * 0.5 - 18, ex, ey);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hipX - 2, hipY);
    ctx.quadraticCurveTo((hipX + ex) * 0.5 - 12, (hipY + ey) * 0.5 - 18, ex, ey);
    ctx.stroke();
  }
  ctx.restore();

  // Flowing golden KCM2 coat-tails
  ctx.save();
  ctx.fillStyle = 'rgba(251, 191, 36, 0.75)';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  const flutter = Math.sin(frame * 0.3) * 7;
  ctx.beginPath();
  ctx.moveTo(hipX - 4, hipY - 4);
  ctx.lineTo(hipX - 30, hipY + 26 + flutter);
  ctx.lineTo(hipX - 10, hipY + 32 - flutter * 0.5);
  ctx.lineTo(hipX + 4, hipY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Crisp Stickman limb drawer coated in golden Kurama energy
  const drawLimb = (
    sx: number,
    sy: number,
    ang: number,
    uLen: number,
    lLen: number,
    bend: number
  ) => {
    const ex = sx + Math.sin(ang) * uLen;
    const ey = sy + Math.cos(ang) * uLen;
    const fx = ex + Math.sin(ang + bend) * lLen;
    const fy = ey + Math.cos(ang + bend) * lLen;

    // Outer radiant Kurama aura stroke
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.52)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Inner bright stickman gold limb
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Black Six-Paths chakra seal stripe along limb
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo((sx + ex) * 0.5, (sy + ey) * 0.5);
    ctx.stroke();

    return { fx, fy };
  };

  // Back leg & Back arm
  drawLimb(hipX - 2, hipY, pose.bLegAngle, 23, 23, 0.35);
  drawLimb(shoulderX - 2, shoulderY + 2, pose.bArmRaise, 20 * pose.bArmExtend, 19 * pose.bArmExtend, -0.35);

  // Stickman Spine & Kurama Chakra Coat + 6 Magatama Seals!
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(pose.bodyLean);
  // Outer radiant aura
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -spineLen);
  ctx.stroke();

  // Golden Stickman Torso Spine
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -spineLen);
  ctx.stroke();

  // Dark Six-Paths Chakra Cloak Trim & 6 Magatama Collar
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-5, -spineLen + 3, 10, 7);
  ctx.fillStyle = '#fde047';
  for (let m = -2; m <= 2; m++) {
    ctx.beginPath();
    ctx.arc(m * 3.0, -spineLen + 6.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Front leg
  drawLimb(hipX + 2, hipY, pose.fLegAngle, 23, 23, 0.28);

  // Stickman Head + Glowing Kurama Hair Crests & Horn-Ears
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(pose.bodyLean * 0.42 + pose.headTilt);

  // Golden chakra halo around stickman head
  ctx.fillStyle = 'rgba(250, 204, 21, 0.42)';
  ctx.beginPath();
  ctx.arc(0, 0, 19.5, 0, Math.PI * 2);
  ctx.fill();

  // Stickman head circle (glowing golden Kurama skin!)
  ctx.fillStyle = '#fef08a';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden Horned Chakra Hair Spikes (KCM signature silhouette!)
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.lineTo(-18, -22);
  ctx.lineTo(-7, -14);
  ctx.lineTo(-2, -23);
  ctx.lineTo(4, -14);
  ctx.lineTo(14, -22);
  ctx.lineTo(13, -10);
  ctx.lineTo(16, -5);
  ctx.lineTo(-10, -5);
  ctx.closePath();
  ctx.fill();

  // Dark Konoha headband with glowing golden metal plate
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-13.5, -8, 27, 4.8);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(1, -7.4, 9, 3.6);

  // Glowing golden-orange Kurama Sage Slit Eye
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(6.5, -0.5, 3.6, 2.2, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#09090b';
  ctx.fillRect(6.2, -2.5, 1.3, 4.0);

  // Bold Kurama Chakra Whiskers
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  for (let w = -1; w <= 1; w++) {
    ctx.beginPath();
    ctx.moveTo(0, 3 + w * 2.4);
    ctx.lineTo(6.8, 3.6 + w * 2.4);
    ctx.stroke();
  }
  ctx.restore();

  // Front arm
  const fHand = drawLimb(
    shoulderX + 2,
    shoulderY + 2,
    pose.fArmRaise,
    20 * pose.fArmExtend,
    19 * pose.fArmExtend,
    -0.28
  );

  // Stage 4 Truth-Seeking Orbs orbiting around Stickman's back halo!
  if (pose.showTruthSeekers) {
    const orbCount = 6;
    for (let i = 0; i < orbCount; i++) {
      const ang = -Math.PI * 0.95 + (i / (orbCount - 1)) * Math.PI * 0.95 + Math.sin(frame * 0.08 + i) * 0.1;
      const ox = shoulderX - 6 + Math.cos(ang) * 34;
      const oy = shoulderY - 8 + Math.sin(ang) * 34;
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ox, oy, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Held Ultimate Orb in hand
  if (pose.holdingOrbKind !== 'none') {
    const orbR = pose.holdingOrbKind === 'ashura' ? 22 : pose.holdingOrbKind === 'rasenshuriken' ? 18 : 14;
    drawChakraOrbHelper(ctx, fHand.fx + 8, fHand.fy - 2, orbR, frame, pose.holdingOrbKind);
  }

  // Subtle melee smear arc
  if (pose.smearKind !== 'none') {
    ctx.save();
    ctx.strokeStyle = pose.smearKind === 'bijuudama' ? '#c084fc' : '#fef08a';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(fHand.fx, fHand.fy, 24, -1.0, 0.85);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawNarutoKuramaCutsceneBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cut: NarutoKuramaCutsceneState,
  frame: number,
  lowQ: boolean
) {
  const p = Math.min(1, cut.elapsed / cut.duration);
  const fade = p > 0.88 ? (1 - p) / 0.12 : Math.min(1, p * 6);

  ctx.save();
  ctx.globalAlpha = fade * 0.9;
  const sky = ctx.createRadialGradient(w * 0.5, h * 0.35, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  if (cut.kind === 'ashura_six_paths') {
    sky.addColorStop(0, 'rgba(126, 34, 206, 0.42)');
    sky.addColorStop(0.55, 'rgba(180, 83, 9, 0.45)');
    sky.addColorStop(1, 'rgba(2, 6, 23, 0.92)');
  } else {
    sky.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
    sky.addColorStop(0.6, 'rgba(124, 45, 18, 0.48)');
    sky.addColorStop(1, 'rgba(2, 6, 23, 0.9)');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Towering Evolving Spectral Kurama Avatar rising behind the caster!
  if (!lowQ) {
    const avatarScale = 1.2 + Math.min(0.65, p * 0.9);
    drawSpectralKuramaAvatar(
      ctx,
      w * 0.5 + (cut.dir >= 0 ? -120 : 120),
      cut.floorY,
      cut.dir,
      cut.stage,
      frame,
      avatarScale,
      fade * 0.78
    );
  }
  ctx.restore();
}

export function drawNarutoKuramaAvatarCutsceneOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cut: NarutoKuramaCutsceneState,
  frame: number,
  lowQ: boolean
) {
  const p = Math.min(1, cut.elapsed / cut.duration);
  const fade = p > 0.9 ? (1 - p) / 0.1 : 1;
  ctx.save();
  ctx.globalAlpha = fade;

  if (cut.kind === 'colossus_smash' && p > 0.02) {
    const drop = Math.min(1, Math.max(0, p - 0.02) / 0.65);
    const fistY = cut.floorY - 250 + drop * 200;
    for (const side of [-1, 1]) {
      const fx = cut.targetX + side * (56 - drop * 18);
      ctx.save();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.42)';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(fx, fistY, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (drop > 0.52) {
        const pillarH = (drop - 0.52) * 420;
        const g = ctx.createLinearGradient(fx, cut.floorY, fx, cut.floorY - pillarH);
        g.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
        g.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(fx - 26, cut.floorY - pillarH, 52, pillarH);
      }
      ctx.restore();
    }
  } else if (cut.kind === 'sage_rasenshuriken' && p > 0.02) {
    const r = 40 + Math.max(0, p - 0.02) * 240;
    drawChakraOrbHelper(ctx, cut.targetX, cut.floorY - 78, Math.min(165, r), frame, 'rasenshuriken');
  } else if (cut.kind === 'truthseeker_barrage' && p > 0.02) {
    const converge = Math.min(0.88, p);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + frame * 0.09;
      const rx = cut.targetX + Math.cos(ang) * (155 * (1 - converge));
      const ry = cut.floorY - 82 + Math.sin(ang) * (110 * (1 - converge));
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(rx, ry, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (cut.kind === 'twin_cataclysm' && p > 0.02) {
    const surge = Math.min(1, Math.max(0, p - 0.02) / 0.78);
    const orbR = 28 + surge * 85;
    drawChakraOrbHelper(ctx, cut.targetX, cut.floorY - 74, orbR, frame, 'bijuudama');
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cut.targetX, cut.floorY - 12, 55 + surge * 170, 20 + surge * 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (cut.kind === 'ashura_six_paths' && p > 0.02) {
    const expand = Math.min(1, Math.max(0, p - 0.02) / 0.78);
    const orbR = 32 + expand * 116;
    const convergeX = Math.max(24, 90 * (1 - expand * 0.75));
    drawChakraOrbHelper(ctx, cut.targetX - convergeX, cut.floorY - 110, orbR, frame, 'bijuudama');
    drawChakraOrbHelper(ctx, cut.targetX + convergeX, cut.floorY - 110, orbR, frame, 'ashura');
    if (p > 0.72 && !lowQ) {
      const flashAlpha = Math.max(0, 1 - (p - 0.72) / 0.28) * 0.65;
      ctx.fillStyle = `rgba(254, 240, 138, ${flashAlpha})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  ctx.restore();
}

export function drawNarutoKuramaWorldVfx(
  ctx: CanvasRenderingContext2D,
  opts: {
    chakraArms: NarutoKuramaChakraArm[];
    orbs: NarutoKuramaOrb[];
    shockWaves: NarutoKuramaShockWave[];
    beam: NarutoKuramaBeam | null;
    animFrame: number;
    isLowQuality: boolean;
  }
) {
  const { chakraArms, orbs, shockWaves, beam, animFrame, isLowQuality } = opts;

  // 1. Giant Golden Kurama Chakra Arms
  for (let i = 0; i < chakraArms.length; i++) {
    const a = chakraArms[i];
    const alpha = Math.min(1, a.life / Math.max(1, a.maxLife * 0.28));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 18;
    }
    const tipX = a.x + a.dir * a.reach;
    const tipY = a.y + Math.sin(animFrame * 0.3 + i) * 9;
    const ctrlX = a.x + a.dir * a.reach * 0.5;
    const ctrlY = a.y - 24 + Math.cos(animFrame * 0.24 + i) * 14;

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.82)';
    ctx.lineWidth = a.thickness + 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = a.thickness * 0.45;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Clawed Spectral Paw Tip
    ctx.translate(tipX, tipY);
    ctx.scale(a.dir, 1);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, a.thickness * 0.85, 0, Math.PI * 2);
    ctx.fill();
    for (let c = -2; c <= 2; c++) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(4, c * 4);
      ctx.lineTo(30, c * 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Bijuudamas, Planetary Rasengans & Rasenshuriken Projectiles
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    const alpha = Math.min(1, o.life / Math.max(1, o.maxLife * 0.25));
    ctx.save();
    ctx.globalAlpha = alpha;
    const kind =
      o.kind === 'bijuudama' || o.kind === 'mini_bomb'
        ? 'bijuudama'
        : o.kind === 'rasenshuriken'
        ? 'rasenshuriken'
        : 'rasengan';
    drawChakraOrbHelper(ctx, o.x, o.y, o.radius, o.rotation * 10 + animFrame, kind);
    ctx.restore();
  }

  // 3. Roar & Cataclysm Shockwaves
  for (let i = 0; i < shockWaves.length; i++) {
    const w = shockWaves[i];
    const alpha = Math.max(0, Math.min(1, w.life / w.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = w.primaryColor;
      ctx.shadowBlur = 24;
    }
    const g = ctx.createRadialGradient(w.x, w.y, w.radius * 0.15, w.x, w.y, w.radius);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    g.addColorStop(0.5, w.primaryColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = w.secondaryColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Twin Bijuudama Cataclysm Continuous Beam
  if (beam) {
    const alpha = Math.min(1, beam.life / Math.max(1, beam.maxLife * 0.25));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 30;
    }
    drawChakraOrbHelper(ctx, beam.x, beam.y, beam.coreRadius, animFrame, 'bijuudama');
    if (beam.phase === 'fire' && beam.length > 0) {
      const endX = beam.x + beam.dir * beam.length;
      const g = ctx.createLinearGradient(beam.x, beam.y - beam.width * 0.55, beam.x, beam.y + beam.width * 0.55);
      g.addColorStop(0, 'rgba(168, 85, 247, 0)');
      g.addColorStop(0.25, 'rgba(192, 132, 252, 0.9)');
      g.addColorStop(0.5, 'rgba(254, 240, 138, 0.98)');
      g.addColorStop(0.75, 'rgba(192, 132, 252, 0.9)');
      g.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(beam.x, beam.y - beam.width * 0.45);
      ctx.lineTo(endX, beam.y - beam.width * 0.72);
      ctx.lineTo(endX, beam.y + beam.width * 0.72);
      ctx.lineTo(beam.x, beam.y + beam.width * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}
