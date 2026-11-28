/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const NARUTO_SCALE = 1.12;
export const NARUTO_MAX_HP = 1250;
export const NARUTO_COMBO_MAX_HITS = 5;
export const NARUTO_COMBO_WINDOW_FRAMES = 80;
export const NARUTO_FAR_M1_COOLDOWN_FRAMES = 72; // 1.2s at 60fps
export const NARUTO_CLONE_TRAP_COOLDOWN_FRAMES = 300; // 5.0s at 60fps

export interface NarutoAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface NarutoPose {
  bodyLean: number;
  headTilt: number;
  ninjaBob: number;
  fArmRaise: number;
  fArmExtend: number;
  bArmRaise: number;
  bArmExtend: number;
  legSpread: number;
  headbandWave: number;
  mode: 'base' | 'rasengan' | 'sage' | 'kurama';
  holdingRasengan: boolean;
  holdingRasenshuriken: boolean;
  holdingKunai: boolean;
  smearKind: 'none' | 'taijutsu' | 'kick' | 'rasengan' | 'shuriken' | 'bijuudama';
}

export interface NarutoKunaiProjectile {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  radius: number;
  rotation: number;
  isDemonShuriken: boolean;
  life: number;
  hit: boolean;
}

export interface NarutoShadowClone {
  id: number;
  ownerIsPlayer: boolean;
  kind: 'assist' | 'trap' | 'barrage';
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  life: number;
  maxLife: number;
  frame: number;
  poseState: string;
  hasStruck: boolean;
}

export interface NarutoSmokePuff {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface NarutoRasenshurikenVfx {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  dir: number;
  radius: number;
  domeRadius: number;
  maxDomeRadius: number;
  expanded: boolean;
  rotation: number;
  life: number;
  maxLife: number;
  ticksLeft: number;
  tickTimer: number;
}

export interface NarutoBijuudamaBeam {
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  dir: number;
  orbRadius: number;
  beamLength: number;
  beamWidth: number;
  phase: 'charge' | 'fire';
  life: number;
  maxLife: number;
}

export function computeNarutoPose(
  frame: number,
  state: string,
  angles: NarutoAngles
): NarutoPose {
  const ninjaBob = Math.sin(frame * 0.16) * 2.4;
  let bodyLean = (angles.body || 0) * 0.013;
  let headTilt = (angles.head || 0) * 0.013;
  let fArmRaise = -0.35;
  let fArmExtend = 0.58;
  let bArmRaise = 0.35;
  let bArmExtend = 0.5;
  let legSpread = 0.28;
  let headbandWave = 1.0 + Math.sin(frame * 0.2) * 0.2;
  let mode: NarutoPose['mode'] = 'base';
  let holdingRasengan = false;
  let holdingRasenshuriken = false;
  let holdingKunai = false;
  let smearKind: NarutoPose['smearKind'] = 'none';

  if (state === 'idle') {
    bodyLean = 0.12 + Math.sin(frame * 0.08) * 0.03;
    fArmRaise = -0.42 + Math.sin(frame * 0.12) * 0.08;
    bArmRaise = 0.48 - Math.cos(frame * 0.12) * 0.08;
    legSpread = 0.32;
  } else if (state === 'run') {
    // Classic Naruto forward-leaning ninja sprint with arms swept back!
    bodyLean = 0.62;
    headTilt = -0.24;
    fArmRaise = -1.68 + Math.sin(frame * 0.24) * 0.12;
    bArmRaise = -1.52 - Math.sin(frame * 0.24) * 0.12;
    fArmExtend = 0.96;
    bArmExtend = 0.92;
    legSpread = 0.56 + Math.sin(frame * 0.35) * 0.22;
    headbandWave = 1.75;
  } else if (state === 'dash') {
    bodyLean = 0.78;
    headTilt = -0.28;
    fArmRaise = -1.78;
    bArmRaise = -1.68;
    fArmExtend = 1.0;
    bArmExtend = 1.0;
    legSpread = 0.64;
    headbandWave = 2.05;
  } else if (state === 'punch_1') {
    const t = Math.min(1, frame / 6);
    bodyLean = -0.1 + t * 0.48;
    fArmRaise = -1.05 + t * 0.25;
    fArmExtend = 0.5 + t * 0.6;
    smearKind = 'taijutsu';
  } else if (state === 'punch_2') {
    const t = Math.min(1, frame / 7);
    bodyLean = -0.22 + t * 0.55;
    bArmRaise = -1.0 + t * 0.36;
    bArmExtend = 0.45 + t * 0.64;
    legSpread = 0.65;
    smearKind = 'kick';
  } else if (state === 'punch_3') {
    bodyLean = 0.42;
    fArmRaise = -0.95;
    bArmRaise = 0.65;
    holdingKunai = true;
    smearKind = 'taijutsu';
  } else if (state === 'punch_4') {
    const strike = frame >= 4;
    bodyLean = strike ? 0.58 : -0.24;
    fArmRaise = strike ? -0.92 : -1.65;
    fArmExtend = 0.98;
    holdingKunai = true;
    smearKind = 'taijutsu';
  } else if (state === 'punch_5') {
    const blast = frame >= 5;
    bodyLean = blast ? 0.56 : -0.22;
    fArmRaise = blast ? -0.98 : 0.42;
    fArmExtend = 1.0;
    mode = 'rasengan';
    holdingRasengan = true;
    smearKind = 'rasengan';
  } else if (state === 'uppercut') {
    const lift = frame >= 4;
    bodyLean = lift ? -0.28 : 0.32;
    headTilt = lift ? -0.22 : 0.08;
    fArmRaise = lift ? -2.22 : 0.45;
    fArmExtend = 0.96;
    legSpread = 0.72;
    smearKind = 'kick';
  } else if (state === 'far_m1_naruto') {
    bodyLean = 0.38;
    fArmRaise = -1.06;
    bArmRaise = 0.52;
    fArmExtend = 1.0;
    holdingKunai = true;
    smearKind = 'taijutsu';
  } else if (state === 'naruto_clone_trap') {
    // Shadow Clone hand-seal cross jutsu pose
    bodyLean = 0.06;
    fArmRaise = -0.78;
    bArmRaise = -0.78;
    fArmExtend = 0.52;
    bArmExtend = 0.52;
  } else if (state === 'naruto_ult1_rasengan') {
    bodyLean = frame < 14 ? 0.16 : 0.64;
    headTilt = -0.14;
    fArmRaise = frame < 14 ? 0.28 : -1.04;
    fArmExtend = 1.0;
    bArmRaise = -0.65;
    headbandWave = 1.95;
    mode = 'rasengan';
    holdingRasengan = true;
    smearKind = 'rasengan';
  } else if (state === 'naruto_ult2_barrage') {
    const dive = frame >= 36;
    bodyLean = dive ? 0.62 : 0.24;
    headTilt = dive ? -0.18 : -0.06;
    fArmRaise = dive ? 0.55 : -1.15;
    bArmRaise = dive ? -1.4 : 0.65;
    fArmExtend = 0.98;
    legSpread = dive ? 0.78 : 0.52;
    headbandWave = 2.0;
    smearKind = 'kick';
  } else if (state === 'naruto_ult3_rasenshuriken') {
    const thrown = frame >= 24;
    bodyLean = thrown ? 0.54 : -0.16;
    headTilt = -0.18;
    fArmRaise = thrown ? -1.02 : -2.24;
    bArmRaise = thrown ? 0.55 : -1.65;
    fArmExtend = 1.0;
    headbandWave = 2.1;
    mode = 'sage';
    holdingRasenshuriken = !thrown;
    smearKind = 'shuriken';
  } else if (state === 'naruto_ult4_kurama') {
    const firing = frame >= 28;
    bodyLean = firing ? 0.32 : -0.1;
    headTilt = -0.16;
    fArmRaise = firing ? -1.05 : -0.58;
    bArmRaise = firing ? -0.95 : -0.45;
    fArmExtend = 1.0;
    bArmExtend = 0.96;
    headbandWave = 2.2;
    mode = 'kurama';
    smearKind = 'bijuudama';
  } else if (state === 'KO') {
    bodyLean = -1.25;
    fArmRaise = 1.1;
    bArmRaise = 1.15;
  }

  return {
    bodyLean,
    headTilt,
    ninjaBob,
    fArmRaise,
    fArmExtend,
    bArmRaise,
    bArmExtend,
    legSpread,
    headbandWave,
    mode,
    holdingRasengan,
    holdingRasenshuriken,
    holdingKunai,
    smearKind,
  };
}

export function stepNarutoKunai(
  projectiles: NarutoKunaiProjectile[],
  ts: number,
  arenaWidth: number
): NarutoKunaiProjectile[] {
  const next: NarutoKunaiProjectile[] = [];
  for (let i = 0; i < projectiles.length; i++) {
    const p = projectiles[i];
    const life = p.life - 0.02 * ts;
    const x = p.x + p.vx * ts;
    const y = p.y + p.vy * ts;
    const rotation = p.rotation + (p.isDemonShuriken ? 0.42 : 0.16) * p.dir * ts;
    if (life > 0 && !p.hit && x > -110 && x < arenaWidth + 110) {
      next.push({ ...p, x, y, life, rotation });
    }
  }
  return next;
}

export function stepNarutoClones(
  clones: NarutoShadowClone[],
  ts: number,
  arenaWidth: number,
  targetX?: number,
  targetY?: number
): NarutoShadowClone[] {
  const next: NarutoShadowClone[] = [];
  for (let i = 0; i < clones.length; i++) {
    const c = clones[i];
    const life = c.life - 1 * ts;
    if (life <= 0) continue;
    let vx = c.vx;
    let dir = c.dir;
    let poseState = c.poseState;
    if (c.kind === 'trap' && !c.hasStruck && typeof targetX === 'number') {
      const dx = targetX - c.x;
      dir = dx >= 0 ? 1 : -1;
      const absDx = Math.abs(dx);
      if (absDx > 52) {
        vx = dir * 7.8;
        poseState = 'run';
      } else {
        vx = dir * 9.5;
        poseState = 'punch_5';
      }
    }
    const x = Math.max(55, Math.min(arenaWidth - 55, c.x + vx * ts));
    const y = typeof targetY === 'number' && c.kind === 'barrage' ? c.y + (targetY - c.y) * 0.25 : c.y;
    next.push({
      ...c,
      x,
      y,
      vx,
      dir,
      poseState,
      life,
      frame: c.frame + 1,
    });
  }
  return next;
}

export function stepNarutoSmokePuffs(
  puffs: NarutoSmokePuff[],
  ts: number
): NarutoSmokePuff[] {
  const next: NarutoSmokePuff[] = [];
  for (let i = 0; i < puffs.length; i++) {
    const p = puffs[i];
    const life = p.life - 0.055 * ts;
    if (life > 0) {
      const progress = 1 - life / p.maxLife;
      next.push({
        ...p,
        life,
        radius: p.maxRadius * (0.28 + 0.72 * progress),
      });
    }
  }
  return next;
}

export function stepNarutoRasenshurikens(
  shurikens: NarutoRasenshurikenVfx[],
  ts: number,
  arenaWidth: number
): NarutoRasenshurikenVfx[] {
  const next: NarutoRasenshurikenVfx[] = [];
  for (let i = 0; i < shurikens.length; i++) {
    const s = shurikens[i];
    const life = s.life - 1 * ts;
    if (life <= 0) continue;
    const x = s.expanded
      ? s.x
      : Math.max(70, Math.min(arenaWidth - 70, s.x + s.vx * ts));
    const domeRadius = s.expanded
      ? Math.min(s.maxDomeRadius, s.domeRadius + 16 * ts)
      : s.domeRadius;
    next.push({
      ...s,
      x,
      life,
      domeRadius,
      rotation: s.rotation + (s.expanded ? 0.56 : 0.44) * ts,
      tickTimer: Math.max(0, s.tickTimer - ts),
    });
  }
  return next;
}

export function stepNarutoBijuudamaBeam(
  beam: NarutoBijuudamaBeam | null,
  ts: number
): NarutoBijuudamaBeam | null {
  if (!beam) return null;
  const life = beam.life - 1 * ts;
  if (life <= 0) return null;
  const beamLength =
    beam.phase === 'fire'
      ? Math.min(1250, beam.beamLength + 125 * ts)
      : beam.beamLength;
  return {
    ...beam,
    life,
    beamLength,
  };
}

function drawRasenganOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  frame: number,
  isLowQuality: boolean
) {
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 18;
  }
  const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.45, '#bae6fd');
  grad.addColorStop(0.85, '#38bdf8');
  grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 3; i++) {
    const rot = frame * 0.45 + (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 0.85, radius * 0.34, rot, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRasenshurikenShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  if (!isLowQuality) {
    ctx.shadowColor = '#67e8f9';
    ctx.shadowBlur = 20;
  }

  // Four razor-wind chakra blades
  for (let b = 0; b < 4; b++) {
    ctx.save();
    ctx.rotate((b * Math.PI) / 2);
    const bladeGrad = ctx.createLinearGradient(0, 0, radius * 1.45, 0);
    bladeGrad.addColorStop(0, '#e0f2fe');
    bladeGrad.addColorStop(0.6, '#38bdf8');
    bladeGrad.addColorStop(1, 'rgba(56, 189, 248, 0.15)');
    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.24);
    ctx.quadraticCurveTo(radius * 0.9, -radius * 0.56, radius * 1.48, 0);
    ctx.quadraticCurveTo(radius * 0.8, radius * 0.34, 0, radius * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawRasenganOrb(ctx, 0, 0, radius * 0.48, rotation * 20, isLowQuality);
  ctx.restore();
}

export function drawFullNarutoCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: NarutoAngles,
  isLowQuality = false,
  isClone = false
) {
  const pose = computeNarutoPose(frame, state, angles);
  const hipX = 0;
  const hipY = -44 + (state === 'run' ? pose.ninjaBob * 0.55 : 0);
  const isKurama = pose.mode === 'kurama';
  const isSage = pose.mode === 'sage';

  ctx.save();
  if (isClone) {
    ctx.globalAlpha = 0.88;
  }
  ctx.translate(hipX, hipY);
  ctx.rotate(pose.bodyLean);

  // 0. Kurama Nine-Tails Chakra Cloak & 6 Glowing Tails (Ult 4)
  if (isKurama) {
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 22;
    }
    const cloakGrad = ctx.createRadialGradient(0, -34, 10, 0, -34, 82);
    cloakGrad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    cloakGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.35)');
    cloakGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.arc(0, -34, 82, 0, Math.PI * 2);
    ctx.fill();

    // 6 swirling golden Nine-Tails chakra tails fanning out behind
    for (let t = 0; t < 6; t++) {
      const baseAngle = -2.6 + t * 0.44;
      const sway = Math.sin(frame * 0.26 + t * 0.9) * 14;
      const tipX = Math.cos(baseAngle) * 76 - 14;
      const tipY = -28 + Math.sin(baseAngle) * 52 + sway;
      ctx.strokeStyle = t % 2 === 0 ? '#fde047' : '#fb923c';
      ctx.lineWidth = 7 - (t % 2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.quadraticCurveTo(tipX * 0.52, -32 + sway * 0.5, tipX, tipY);
      ctx.stroke();
    }
    ctx.restore();
  } else if (isSage && !isLowQuality) {
    ctx.save();
    const sageGrad = ctx.createRadialGradient(0, -36, 8, 0, -36, 68);
    sageGrad.addColorStop(0, 'rgba(251, 146, 60, 0.32)');
    sageGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = sageGrad;
    ctx.beginPath();
    ctx.arc(0, -36, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 1. Konoha Headband Tail Ribbons Fluttering Behind Neck
  {
    const w1 = Math.sin(frame * 0.25) * 7 * pose.headbandWave;
    const w2 = Math.cos(frame * 0.21) * 9 * pose.headbandWave;
    ctx.save();
    ctx.strokeStyle = isKurama ? '#fef08a' : '#1e3a8a';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -78);
    ctx.quadraticCurveTo(-24 * pose.headbandWave, -80 + w1 * 0.4, -36 * pose.headbandWave, -70 + w1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, -75);
    ctx.quadraticCurveTo(-22 * pose.headbandWave, -72 + w2 * 0.4, -33 * pose.headbandWave, -60 + w2);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Back Arm (Orange/Black Shippuden Sleeve)
  {
    const bx1 = -4 + Math.sin(pose.bArmRaise) * 23 * pose.bArmExtend;
    const by1 = -54 + Math.cos(pose.bArmRaise) * 23 * pose.bArmExtend;
    const bx2 = bx1 + Math.sin(pose.bArmRaise + 0.28) * 21 * pose.bArmExtend;
    const by2 = by1 + Math.cos(pose.bArmRaise + 0.28) * 21 * pose.bArmExtend;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = isKurama ? '#f59e0b' : '#111827';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(-4, -54);
    ctx.lineTo(bx1, by1);
    ctx.stroke();

    ctx.strokeStyle = isKurama ? '#fde047' : '#f97316';
    ctx.lineWidth = 9.8;
    ctx.beginPath();
    ctx.moveTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.stroke();

    ctx.fillStyle = isKurama ? '#fef08a' : '#fed7aa';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx2, by2, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 3. Shippuden Shinobi Trousers, White Bandage Thigh Wrap + Kunai Holster, Blue Sandals
  const drawLeg = (side: -1 | 1, spread: number) => {
    const legAngle =
      side * spread +
      ((state === 'punch_2' || state === 'uppercut' || state === 'naruto_ult2_barrage') && side === 1
        ? -1.1
        : 0);
    const kx = side * 5 + Math.sin(legAngle) * 23;
    const ky = 2 + Math.cos(legAngle) * 23;
    const fx = kx + Math.sin(legAngle - 0.16) * 23;
    const fy = ky + Math.cos(legAngle - 0.16) * 23;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = isKurama ? '#fbbf24' : '#ea580c';
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(side * 5, 0);
    ctx.lineTo(kx, ky);
    ctx.stroke();

    // Right thigh white shinobi wrap + black kunai pouch
    if (side === 1) {
      const wrapX = (5 + kx) * 0.52;
      const wrapY = ky * 0.52;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(wrapX - 5, wrapY - 3, 10, 6);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wrapX + 1, wrapY - 4, 6, 8);
    }

    ctx.strokeStyle = isKurama ? '#fde047' : '#f97316';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Shinobi sandals (navy blue)
    ctx.fillStyle = isKurama ? '#f59e0b' : '#1e3a8a';
    ctx.beginPath();
    ctx.ellipse(fx + 3, fy + 2, 7.4, 4.2, -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLeg(-1, pose.legSpread * 0.9);
  drawLeg(1, pose.legSpread * 1.18);

  // 4. Torso: Shippuden Orange & Black Tracksuit + Uzumaki Swirl Crest (+ Sage Coat trim in Ult 3)
  ctx.save();
  if (isKurama && !isLowQuality) {
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 14;
  }
  ctx.fillStyle = isKurama ? '#f59e0b' : '#f97316';
  ctx.strokeStyle = isKurama ? '#fef08a' : '#111827';
  ctx.lineWidth = 2.4;

  ctx.beginPath();
  ctx.moveTo(-14, -60);
  ctx.lineTo(14, -60);
  ctx.lineTo(10, -11);
  ctx.lineTo(-10, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iconic Shippuden black upper chest/shoulder panel
  ctx.fillStyle = isKurama ? '#7c2d12' : '#111827';
  ctx.beginPath();
  ctx.moveTo(-14, -60);
  ctx.lineTo(14, -60);
  ctx.lineTo(12.2, -40);
  ctx.lineTo(-12.2, -40);
  ctx.closePath();
  ctx.fill();

  // White zipper seam down front
  ctx.strokeStyle = isKurama ? '#fef08a' : '#f8fafc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, -59);
  ctx.lineTo(2, -13);
  ctx.stroke();

  // Red Uzumaki swirl crest on shoulder/chest
  ctx.strokeStyle = isKurama ? '#fef08a' : '#ef4444';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-4.5, -49, 4.2, 0, Math.PI * 1.65);
  ctx.stroke();

  // Sage Mode crimson/black coat hem in Ult 3
  if (isSage) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-12, -14);
    ctx.lineTo(12, -14);
    ctx.lineTo(17, 7);
    ctx.lineTo(-17, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(-15, 2);
    ctx.lineTo(-10, -6);
    ctx.lineTo(-5, 2);
    ctx.lineTo(0, -6);
    ctx.lineTo(5, 2);
    ctx.lineTo(10, -6);
    ctx.lineTo(15, 2);
    ctx.lineTo(17, 7);
    ctx.lineTo(-17, 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 5. Head, Spiky Blonde Hair, Konoha Headband, Whiskers & Intense Eyes
  ctx.save();
  ctx.translate(2, -77);
  ctx.rotate(pose.headTilt);

  // Head circle (warm skin or Kurama golden glow)
  ctx.fillStyle = isKurama ? '#fde047' : '#fed7aa';
  ctx.strokeStyle = isKurama ? '#f97316' : '#9a3412';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Spiky Golden-Blonde Hair Fan (iconic jagged silhouette)
  ctx.save();
  ctx.fillStyle = isKurama ? '#fef08a' : '#facc15';
  ctx.strokeStyle = isKurama ? '#f59e0b' : '#ca8a04';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(-22, -12);
  ctx.lineTo(-14, -14);
  ctx.lineTo(-20, -24);
  ctx.lineTo(-8, -19);
  ctx.lineTo(-5, -30);
  ctx.lineTo(2, -21);
  ctx.lineTo(10, -29);
  ctx.lineTo(11, -18);
  ctx.lineTo(19, -20);
  ctx.lineTo(13, -10);
  ctx.lineTo(-14, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Konoha Forehead Protector (navy cloth + brushed steel plate + swirl)
  ctx.fillStyle = isKurama ? '#92400e' : '#1e3a8a';
  ctx.fillRect(-13.5, -10.5, 27, 6.2);
  ctx.fillStyle = isKurama ? '#fef08a' : '#cbd5e1';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-1, -10.2, 13.5, 5.6);
  ctx.strokeRect(-1, -10.2, 13.5, 5.6);
  // Mini Konoha spiral on metal plate
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(6.2, -7.4, 1.8, 0, Math.PI * 1.7);
  ctx.stroke();

  // Kurama Chakra Fox-Ear Horns on crown in Ult 4
  if (isKurama) {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(-17, -33);
    ctx.lineTo(-2, -19);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -15);
    ctx.lineTo(14, -32);
    ctx.lineTo(12, -14);
    ctx.closePath();
    ctx.fill();
  }

  // Sage Mode Orange Eye-Shadow Pigment
  if (isSage) {
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(1, -5.8, 11.5, 5.5);
  }

  // Eyes (Cerulean Blue -> Sage Amber Horizontal Bar -> Kurama Crimson Slit)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(2.5, -4);
  ctx.lineTo(11.8, -5.6);
  ctx.lineTo(10.6, -0.6);
  ctx.lineTo(3.2, -0.6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isKurama ? '#dc2626' : isSage ? '#f59e0b' : '#0284c7';
  ctx.beginPath();
  ctx.arc(8.2, -3.1, 1.9, 0, Math.PI * 2);
  ctx.fill();
  if (isSage) {
    ctx.fillStyle = '#111827';
    ctx.fillRect(6.2, -3.6, 4.0, 1.1);
  } else if (isKurama) {
    ctx.fillStyle = '#111827';
    ctx.fillRect(7.7, -5.0, 1.1, 3.8);
  }

  // Signature 3 Whisker Marks on Cheek
  ctx.strokeStyle = isKurama ? '#7c2d12' : '#9a3412';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  for (let w = 0; w < 3; w++) {
    const wy = 1.2 + w * 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, wy);
    ctx.lineTo(3.8, wy - 0.6);
    ctx.stroke();
  }

  // Determined Battle Mouth
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (pose.mode !== 'base' || state.startsWith('punch') || state === 'uppercut') {
    ctx.fillStyle = '#7f1d1d';
    ctx.moveTo(4, 5.6);
    ctx.lineTo(11, 4.8);
    ctx.lineTo(10.2, 8.2);
    ctx.lineTo(4.2, 8);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.moveTo(4, 6.4);
    ctx.lineTo(10.5, 5.5);
    ctx.stroke();
  }
  ctx.restore();

  // 6. Front Arm + Kunai / Rasengan / Wind Style Rasenshuriken
  {
    const fx1 = 5 + Math.sin(pose.fArmRaise) * 24 * pose.fArmExtend;
    const fy1 = -54 + Math.cos(pose.fArmRaise) * 24 * pose.fArmExtend;
    const fx2 = fx1 + Math.sin(pose.fArmRaise + 0.24) * 22 * pose.fArmExtend;
    const fy2 = fy1 + Math.cos(pose.fArmRaise + 0.24) * 22 * pose.fArmExtend;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = isKurama ? '#f59e0b' : '#111827';
    ctx.lineWidth = 9.8;
    ctx.beginPath();
    ctx.moveTo(5, -54);
    ctx.lineTo(fx1, fy1);
    ctx.stroke();

    ctx.strokeStyle = isKurama ? '#fde047' : '#f97316';
    ctx.lineWidth = 10.2;
    ctx.beginPath();
    ctx.moveTo(fx1, fy1);
    ctx.lineTo(fx2, fy2);
    ctx.stroke();

    ctx.fillStyle = isKurama ? '#fef08a' : '#fed7aa';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(fx2, fy2, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Kunai blade in hand on punch_3/4/far_m1
    if (pose.holdingKunai) {
      ctx.save();
      ctx.translate(fx2 + 6, fy2);
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -3.5);
      ctx.lineTo(16, 0);
      ctx.lineTo(0, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Glowing Rasengan in palm
    if (pose.holdingRasengan) {
      drawRasenganOrb(
        ctx,
        fx2 + 12,
        fy2 - 2,
        state === 'naruto_ult1_rasengan' ? 18 : 13,
        frame,
        isLowQuality
      );
    }

    // Wind Style: Rasenshuriken held above palm during Ult 3 windup
    if (pose.holdingRasenshuriken) {
      drawRasenshurikenShape(ctx, fx2 + 4, fy2 - 24, 24, frame * 0.45, isLowQuality);
    }

    // Attack Smears
    if (pose.smearKind !== 'none' && !isLowQuality) {
      ctx.strokeStyle =
        pose.smearKind === 'rasengan' || pose.smearKind === 'shuriken'
          ? '#38bdf8'
          : pose.smearKind === 'bijuudama'
          ? '#f97316'
          : '#fb923c';
      ctx.lineWidth = 3.8;
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.arc(fx2 - 10, fy2, 23, -0.9, 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawNarutoWorldVfx(
  ctx: CanvasRenderingContext2D,
  params: {
    kunai: NarutoKunaiProjectile[];
    clones: NarutoShadowClone[];
    smokePuffs: NarutoSmokePuff[];
    rasenshurikens: NarutoRasenshurikenVfx[];
    bijuudama: NarutoBijuudamaBeam | null;
    animFrame: number;
    isLowQuality: boolean;
  }
) {
  const { kunai, clones, smokePuffs, rasenshurikens, bijuudama, animFrame, isLowQuality } = params;

  // 1. Active Shadow Clones (drawn scaled like Naruto)
  for (let i = 0; i < clones.length; i++) {
    const c = clones[i];
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.dir * NARUTO_SCALE, NARUTO_SCALE);
    drawFullNarutoCanvas(
      ctx,
      c.frame,
      c.poseState,
      { head: 0, body: 0, lArm: [0, 0], rArm: [0, 0], lLeg: [0, 0], rLeg: [0, 0] },
      isLowQuality,
      true
    );
    ctx.restore();
  }

  // 2. Kunai & Demon Wind Shuriken Projectiles
  for (let i = 0; i < kunai.length; i++) {
    const p = kunai[i];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    if (p.isDemonShuriken) {
      if (!isLowQuality) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      for (let b = 0; b < 4; b++) {
        ctx.save();
        ctx.rotate((b * Math.PI) / 2);
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(p.radius * 1.15, -2);
        ctx.lineTo(p.radius * 0.72, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, -4);
      ctx.lineTo(19, 0);
      ctx.lineTo(14, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ring pommel
      ctx.strokeStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(-16, 0, 3.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Wind Style: Rasenshuriken & Expanding Vortex Dome (Ult 3)
  for (let i = 0; i < rasenshurikens.length; i++) {
    const rs = rasenshurikens[i];
    const alpha = Math.max(0, Math.min(1, rs.life / Math.min(20, rs.maxLife)));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (rs.expanded) {
      if (!isLowQuality) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 26;
      }
      const domeGrad = ctx.createRadialGradient(rs.x, rs.y, 12, rs.x, rs.y, rs.domeRadius);
      domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      domeGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.58)');
      domeGrad.addColorStop(0.85, 'rgba(14, 165, 233, 0.35)');
      domeGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.arc(rs.x, rs.y, rs.domeRadius, 0, Math.PI * 2);
      ctx.fill();

      // Spiraling wind-needle rings inside vortex
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.6;
      for (let r = 0; r < 4; r++) {
        ctx.beginPath();
        ctx.ellipse(
          rs.x,
          rs.y,
          rs.domeRadius * 0.92,
          rs.domeRadius * 0.32,
          rs.rotation + (r * Math.PI) / 4,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    } else {
      drawRasenshurikenShape(ctx, rs.x, rs.y, rs.radius, rs.rotation, isLowQuality);
    }
    ctx.restore();
  }

  // 4. Kurama Tailed Beast Bomb (Bijuudama Orb + Arena Beam - Ult 4)
  if (bijuudama) {
    const alpha = Math.max(0, Math.min(1, bijuudama.life / Math.min(16, bijuudama.maxLife)));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#c026d3';
      ctx.shadowBlur = 28;
    }

    if (bijuudama.phase === 'fire') {
      const endX = bijuudama.x + bijuudama.dir * bijuudama.beamLength;
      const beamGrad = ctx.createLinearGradient(0, bijuudama.y - bijuudama.beamWidth, 0, bijuudama.y + bijuudama.beamWidth);
      beamGrad.addColorStop(0, 'rgba(147, 51, 234, 0)');
      beamGrad.addColorStop(0.25, '#9333ea');
      beamGrad.addColorStop(0.5, '#fef08a');
      beamGrad.addColorStop(0.75, '#dc2626');
      beamGrad.addColorStop(1, 'rgba(147, 51, 234, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(
        Math.min(bijuudama.x, endX),
        bijuudama.y - bijuudama.beamWidth * 0.65,
        Math.abs(endX - bijuudama.x),
        bijuudama.beamWidth * 1.3
      );
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(
        Math.min(bijuudama.x, endX),
        bijuudama.y - bijuudama.beamWidth * 0.22,
        Math.abs(endX - bijuudama.x),
        bijuudama.beamWidth * 0.44
      );
    }

    // Dense Tailed Beast Orb at emitter
    const orbGrad = ctx.createRadialGradient(
      bijuudama.x,
      bijuudama.y,
      4,
      bijuudama.x,
      bijuudama.y,
      bijuudama.orbRadius
    );
    orbGrad.addColorStop(0, '#1e1b4b');
    orbGrad.addColorStop(0.65, '#4c1d95');
    orbGrad.addColorStop(0.88, '#ef4444');
    orbGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(bijuudama.x, bijuudama.y, bijuudama.orbRadius, 0, Math.PI * 2);
    ctx.fill();

    // Chakra intake sparks
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    for (let s = 0; s < 5; s++) {
      const a = animFrame * 0.35 + (s * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(bijuudama.x + Math.cos(a) * (bijuudama.orbRadius + 18), bijuudama.y + Math.sin(a) * (bijuudama.orbRadius + 18));
      ctx.lineTo(bijuudama.x + Math.cos(a) * bijuudama.orbRadius, bijuudama.y + Math.sin(a) * bijuudama.orbRadius);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Ninja Smoke Puffs (Shadow Clone Summons & Body Flicker Dash)
  for (let i = 0; i < smokePuffs.length; i++) {
    const p = smokePuffs[i];
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha * 0.86;
    ctx.fillStyle = p.color;
    for (let c = 0; c < 5; c++) {
      const a = (c * Math.PI * 2) / 5 + p.life * 2;
      const cx = p.x + Math.cos(a) * p.radius * 0.45;
      const cy = p.y + Math.sin(a) * p.radius * 0.35;
      ctx.beginPath();
      ctx.arc(cx, cy, p.radius * 0.46, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
