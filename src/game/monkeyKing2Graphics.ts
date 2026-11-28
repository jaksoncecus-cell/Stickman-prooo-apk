/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const MONKEYKING2_BASE_SCALE = 1.04;
export const MONKEYKING2_TRANSFORM_SCALE = 1.18;
export const MONKEYKING2_MAX_HP = 1480;
export const MONKEYKING2_COMBO_MAX_HITS = 6;
export const MONKEYKING2_TRANSFORM_DURATION_FRAMES = 840; // 14s at 60fps
export const MONKEYKING2_TRANSFORM_COOLDOWN_FRAMES = 180; // 3s cooldown after expiry
export const MONKEYKING2_FAR_M1_COOLDOWN_FRAMES = 66; // 1.1s at 60fps
export const MONKEYKING2_ACRO_SPECIAL_COOLDOWN_FRAMES = 120; // 2.0s at 60fps

export interface MonkeyKing2Angles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface MonkeyKing2Pose {
  hipDrop: number;
  hoverY: number;
  bodySpinRad: number;
  bodyLean: number;
  headTilt: number;
  fArmRaise: number;
  fArmExtend: number;
  bArmRaise: number;
  bArmExtend: number;
  fLegAngle: number;
  bLegAngle: number;
  tailWave: number;
  staffAngle: number;
  staffLength: number;
  staffOffsetX: number;
  staffOffsetY: number;
  showNimbusUnderFeet: boolean;
  smearKind: 'none' | 'flip_arc' | 'cyclone' | 'lance' | 'slam' | 'cosmic';
}

export interface MonkeyKing2StaffProjectile {
  id: number;
  ownerIsPlayer: boolean;
  kind: 'nimbus_disc' | 'heaven_pillar' | 'sky_rain_pillar';
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: 1 | -1;
  rotation: number;
  length: number;
  thickness: number;
  life: number;
  maxLife: number;
  hasHit: boolean;
  damageReaction: string;
  isTransformed: boolean;
}

export interface MonkeyKing2AcroClone {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: 1 | -1;
  spinAngle: number;
  life: number;
  maxLife: number;
  isTransformed: boolean;
}

export interface MonkeyKing2Shockwave {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  primaryColor: string;
  secondaryColor: string;
  kind: 'transform_burst' | 'nimbus_ring' | 'pillar_slam' | 'lotus_nova';
}

export interface MonkeyKing2Afterimage {
  x: number;
  y: number;
  dir: number;
  bodySpinRad: number;
  isTransformed: boolean;
  life: number;
  maxLife: number;
}

export interface MonkeyKing2CutsceneState {
  active: boolean;
  kind: 'cosmic_cataclysm';
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  dir: 1 | -1;
  elapsed: number;
  duration: number;
  tickFlags: boolean[];
  finishTriggered: boolean;
}

export function canActivateMonkeyKing2Transform(
  transformTimer: number,
  transformCooldown: number
): boolean {
  return transformTimer <= 0 && transformCooldown <= 0;
}

export function stepMonkeyKing2TransformTimers(
  transformTimer: number,
  transformCooldown: number,
  ts = 1
): { transformTimer: number; transformCooldown: number; justEnded: boolean } {
  let nextTimer = transformTimer;
  let nextCooldown = transformCooldown;
  let justEnded = false;

  if (nextTimer > 0) {
    nextTimer = Math.max(0, nextTimer - ts);
    if (nextTimer === 0) {
      justEnded = true;
      nextCooldown = MONKEYKING2_TRANSFORM_COOLDOWN_FRAMES;
    }
  } else if (nextCooldown > 0) {
    nextCooldown = Math.max(0, nextCooldown - ts);
  }

  return { transformTimer: nextTimer, transformCooldown: nextCooldown, justEnded };
}

export function getMonkeyKing2TransformDamageMultiplier(isTransformed: boolean): number {
  return isTransformed ? 1.25 : 1.0;
}

export function createMonkeyKing2CosmicCutscene(opts: {
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  dir: 1 | -1;
}): MonkeyKing2CutsceneState {
  return {
    active: true,
    kind: 'cosmic_cataclysm',
    casterIsPlayer: opts.casterIsPlayer,
    casterX: opts.casterX,
    casterY: opts.casterY,
    targetX: opts.targetX,
    floorY: opts.floorY,
    dir: opts.dir,
    elapsed: 0,
    duration: 142,
    tickFlags: [false, false, false, false, false],
    finishTriggered: false,
  };
}

export function stepMonkeyKing2CosmicCutscene(
  state: MonkeyKing2CutsceneState,
  ts: number
): {
  state: MonkeyKing2CutsceneState;
  events: Array<{ type: 'hit_tick' | 'hit_finish'; reactionType: string }>;
  active: boolean;
} {
  const next: MonkeyKing2CutsceneState = {
    ...state,
    elapsed: state.elapsed + ts,
    tickFlags: [...state.tickFlags],
  };
  const events: Array<{ type: 'hit_tick' | 'hit_finish'; reactionType: string }> = [];
  const p = next.elapsed / next.duration;
  const marks = [0.22, 0.36, 0.50, 0.64, 0.76];
  marks.forEach((m, idx) => {
    if (p >= m && !next.tickFlags[idx]) {
      next.tickFlags[idx] = true;
      events.push({ type: 'hit_tick', reactionType: 'monkeyking2_ult5_tick' });
    }
  });
  if (p >= 0.88 && !next.finishTriggered) {
    next.finishTriggered = true;
    events.push({ type: 'hit_finish', reactionType: 'monkeyking2_ult5_cataclysm' });
  }
  if (next.elapsed >= next.duration) {
    next.active = false;
  }
  return { state: next, events, active: next.active };
}

export function stepMonkeyKing2StaffProjectile(
  proj: MonkeyKing2StaffProjectile,
  oppX: number,
  oppY: number,
  arenaWidth: number,
  floorY: number,
  ts: number
): { proj: MonkeyKing2StaffProjectile; hitTriggered: boolean; active: boolean } {
  const next: MonkeyKing2StaffProjectile = { ...proj };
  let hitTriggered = false;

  if (next.kind === 'nimbus_disc') {
    next.x += next.vx * ts;
    next.y += next.vy * ts;
    next.rotation += 0.55 * next.dir * ts;
    next.life -= 0.025 * ts;
    if (
      !next.hasHit &&
      Math.abs(next.x - oppX) < 62 &&
      Math.abs(next.y - (oppY - 58)) < 85
    ) {
      next.hasHit = true;
      hitTriggered = true;
    }
    const inBounds = next.x > -80 && next.x < arenaWidth + 80;
    return { proj: next, hitTriggered, active: next.life > 0 && inBounds };
  }

  if (next.kind === 'heaven_pillar') {
    next.x += next.vx * ts;
    next.y += next.vy * ts;
    if (next.y < floorY - 26 && next.vy < 26) {
      next.vy += 1.45 * ts;
    } else if (next.y >= floorY - 26) {
      next.y = floorY - 26;
      next.vy = 0;
    }
    next.life -= 0.02 * ts;
    if (
      !next.hasHit &&
      Math.abs(next.x - oppX) < 95 &&
      Math.abs(next.y - (oppY - 55)) < 140
    ) {
      next.hasHit = true;
      hitTriggered = true;
    }
    return { proj: next, hitTriggered, active: next.life > 0 };
  }

  // sky_rain_pillar
  next.x += next.vx * ts;
  next.y += next.vy * ts;
  next.life -= 0.03 * ts;
  if (next.y >= floorY - 12) {
    next.y = floorY - 12;
    next.vy = 0;
  }
  return { proj: next, hitTriggered: false, active: next.life > 0 };
}

export function stepMonkeyKing2AcroClone(
  clone: MonkeyKing2AcroClone,
  ts: number
): { clone: MonkeyKing2AcroClone; active: boolean } {
  const next: MonkeyKing2AcroClone = {
    ...clone,
    x: clone.x + clone.vx * ts,
    y: clone.y + clone.vy * ts,
    spinAngle: clone.spinAngle + 0.48 * clone.dir * ts,
    life: clone.life - ts,
  };
  return { clone: next, active: next.life > 0 };
}

export function computeMonkeyKing2Pose(
  frame: number,
  state: string,
  angles: MonkeyKing2Angles,
  isTransformed = false
): MonkeyKing2Pose {
  const staffBonus = isTransformed ? 22 : 0;
  let hipDrop = 5;
  let hoverY = 0;
  let bodySpinRad = 0;
  let bodyLean = (angles.body || 0) * 0.011;
  let headTilt = (angles.head || 0) * 0.011;
  let fArmRaise = -0.35 + Math.sin(frame * 0.09) * 0.06;
  let fArmExtend = 0.65;
  let bArmRaise = 0.45 - Math.sin(frame * 0.09) * 0.06;
  let bArmExtend = 0.52;
  let fLegAngle = 0.32;
  let bLegAngle = -0.36;
  const tailWave = Math.sin(frame * 0.16) * 0.42;
  let staffAngle = -0.45 + Math.sin(frame * 0.08) * 0.08;
  let staffLength = 122 + staffBonus;
  let staffOffsetX = 12;
  let staffOffsetY = -58;
  let showNimbusUnderFeet = isTransformed;
  let smearKind: MonkeyKing2Pose['smearKind'] = 'none';

  if (isTransformed && state === 'idle') {
    hoverY = 10 + Math.sin(frame * 0.12) * 4;
    hipDrop = 3;
    staffAngle = -0.52 + Math.sin(frame * 0.12) * 0.12;
  }

  if (state === 'run') {
    const stride = Math.sin(frame * 0.34);
    hoverY = isTransformed ? 14 : 6;
    hipDrop = 8;
    bodyLean = 0.34;
    headTilt = -0.14;
    fArmRaise = -0.75 + stride * 0.35;
    bArmRaise = 0.85 - stride * 0.45;
    fLegAngle = stride * 0.72;
    bLegAngle = -stride * 0.72;
    staffAngle = 0.25 + stride * 0.12;
    staffOffsetX = 4;
    staffOffsetY = -52;
    showNimbusUnderFeet = true;
  } else if (state === 'dash') {
    hoverY = 20;
    hipDrop = 10;
    bodySpinRad = frame * 0.48; // Rapid forward aerobatic roll dash!
    bodyLean = 0.45;
    fLegAngle = 0.75;
    bLegAngle = -0.6;
    staffAngle = frame * 0.55;
    showNimbusUnderFeet = true;
    smearKind = 'flip_arc';
  } else if (state === 'punch_1') {
    // Cloud-Flip Somersault Palm & Tail Snap
    const p = Math.min(1, frame / 10);
    hoverY = Math.sin(p * Math.PI) * 28;
    bodySpinRad = p * Math.PI * 2;
    bodyLean = 0.28;
    fArmRaise = -1.15;
    fArmExtend = 1.0;
    bArmRaise = 0.65;
    fLegAngle = 0.85;
    bLegAngle = -0.45;
    staffAngle = 0.35 + p * 1.4;
    staffLength = 132 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'flip_arc';
  } else if (state === 'punch_2') {
    // Corkscrew Helicopter Staff Spin
    hoverY = 24 + Math.sin(frame * 0.4) * 8;
    bodyLean = 0.22;
    bodySpinRad = Math.sin(frame * 0.5) * 0.35;
    fArmRaise = -0.2;
    bArmRaise = 0.2;
    fLegAngle = 0.65;
    bLegAngle = -0.65;
    staffAngle = frame * 0.88;
    staffLength = 152 + staffBonus;
    staffOffsetX = 6;
    staffOffsetY = -62;
    showNimbusUnderFeet = true;
    smearKind = 'cyclone';
  } else if (state === 'punch_3') {
    // Vaulting Inverted Handstand Crescent Kick!
    const p = Math.min(1, frame / 12);
    hoverY = 22 + Math.sin(p * Math.PI) * 22;
    bodySpinRad = Math.PI + Math.sin(frame * 0.35) * 0.25; // Inverted handstand split!
    fArmRaise = -1.45;
    bArmRaise = -1.25;
    fLegAngle = 0.95;
    bLegAngle = -0.85;
    staffAngle = -0.25 + frame * 0.35;
    staffLength = 138 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'flip_arc';
  } else if (state === 'punch_4') {
    // Triple-Somersault Staff Flurry
    hoverY = 34;
    bodySpinRad = frame * 0.68;
    fArmRaise = -0.95;
    bArmRaise = 0.9;
    fLegAngle = 0.92;
    bLegAngle = 0.72;
    staffAngle = -frame * 0.92;
    staffLength = 148 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'cyclone';
  } else if (state === 'punch_5') {
    // Nimbus Backflip Overhead Cleave
    const p = Math.min(1, frame / 13);
    hoverY = Math.sin(p * Math.PI) * 52;
    bodySpinRad = -p * Math.PI * 2;
    bodyLean = -0.25;
    fArmRaise = -1.7;
    bArmRaise = -1.5;
    staffAngle = -1.4 + p * 2.7;
    staffLength = 165 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'flip_arc';
  } else if (state === 'punch_6') {
    // Extending Giant Jingu Bang Meteor Slam
    const slam = frame >= 6;
    hoverY = slam ? 4 : 46;
    bodyLean = slam ? 0.62 : -0.35;
    fArmRaise = slam ? 0.35 : -2.1;
    bArmRaise = slam ? 0.25 : -1.9;
    fLegAngle = 0.68;
    bLegAngle = -0.62;
    staffAngle = slam ? 0.12 : -1.25;
    staffLength = slam ? 210 + staffBonus : 145 + staffBonus;
    staffOffsetX = slam ? 48 : 8;
    staffOffsetY = slam ? -38 : -88;
    showNimbusUnderFeet = true;
    smearKind = 'slam';
  } else if (state === 'far_m1_monkeyking2') {
    // Somersault Jingu Staff Lance
    hoverY = 26;
    bodySpinRad = frame < 8 ? frame * 0.78 : 0;
    bodyLean = 0.48;
    fArmRaise = -0.1;
    fArmExtend = 1.15;
    bArmRaise = 0.5;
    staffAngle = 0.04;
    staffLength = 198 + staffBonus;
    staffOffsetX = 46;
    staffOffsetY = -62;
    showNimbusUnderFeet = true;
    smearKind = 'lance';
  } else if (state === 'uppercut') {
    // Sky-Corkscrew Nimbus Vault Uppercut
    hoverY = Math.min(82, frame * 6.5);
    bodySpinRad = frame * 0.58;
    bodyLean = -0.22;
    fArmRaise = -2.25;
    bArmRaise = 0.4;
    fLegAngle = 0.8;
    bLegAngle = -0.3;
    staffAngle = -1.45 + frame * 0.32;
    staffLength = 158 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'cyclone';
  } else if (state === 'monkeyking2_acro_dive') {
    // 72-Flip Nimbus Cyclone Dive (Down + Up)
    hoverY = Math.max(0, 62 - Math.abs(frame - 10) * 4.2);
    bodySpinRad = frame * 0.74;
    staffAngle = -frame * 0.85;
    staffLength = 164 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'cyclone';
  } else if (state === 'monkeyking2_transform') {
    hoverY = 18 + Math.sin(frame * 0.25) * 6;
    bodyLean = -0.22;
    headTilt = -0.18;
    fArmRaise = -1.45;
    bArmRaise = -1.35;
    staffAngle = -0.2;
    staffLength = 160 + staffBonus;
    staffOffsetX = 24;
    staffOffsetY = -64;
    showNimbusUnderFeet = true;
    smearKind = 'cosmic';
  } else if (state === 'monkeyking2_ult1_cyclone') {
    hoverY = 58 + Math.sin(frame * 0.3) * 18;
    bodySpinRad = frame * 0.62;
    staffAngle = frame * 0.92;
    staffLength = 166 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'cyclone';
  } else if (state === 'monkeyking2_ult2_clones') {
    hoverY = 38 + Math.sin(frame * 0.25) * 14;
    bodySpinRad = frame * 0.45;
    fArmRaise = -1.8;
    bArmRaise = 0.65;
    staffAngle = -0.6 + frame * 0.4;
    staffLength = 158 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'flip_arc';
  } else if (state === 'monkeyking2_ult3_pillar') {
    const descend = frame >= 24;
    hoverY = descend ? Math.max(8, 130 - (frame - 24) * 6) : 95;
    bodyLean = descend ? 0.55 : -0.28;
    fArmRaise = descend ? 0.25 : -2.1;
    bArmRaise = descend ? 0.25 : -2.0;
    staffAngle = descend ? 1.57 : -1.57;
    staffLength = 235 + staffBonus;
    staffOffsetX = descend ? 36 : 16;
    staffOffsetY = descend ? -36 : -92;
    showNimbusUnderFeet = true;
    smearKind = 'slam';
  } else if (state === 'monkeyking2_ult4_nirvana') {
    hoverY = 42;
    bodySpinRad = frame * 0.72;
    bodyLean = 0.48;
    staffAngle = frame * 0.98;
    staffLength = 185 + staffBonus;
    showNimbusUnderFeet = true;
    smearKind = 'cosmic';
  } else if (state === 'monkeyking2_ult5_cataclysm') {
    hoverY = 128 + Math.sin(frame * 0.18) * 10;
    bodyLean = frame > 95 ? 0.5 : -0.18;
    fArmRaise = frame > 95 ? 0.35 : -1.95;
    bArmRaise = frame > 95 ? 0.35 : -1.85;
    staffAngle = frame > 95 ? 1.52 : -0.25;
    staffLength = 240;
    staffOffsetX = 24;
    staffOffsetY = -66;
    showNimbusUnderFeet = true;
    smearKind = 'cosmic';
  } else if (state === 'hit_1' || state === 'hit_2' || state === 'hit_3' || state === 'stunned') {
    bodyLean = -0.35;
    headTilt = -0.25;
    fArmRaise = -0.5;
    bArmRaise = -0.3;
    staffAngle = 0.7;
  } else if (state === 'hit_launch' || state === 'roll') {
    bodySpinRad = frame * 0.3;
    bodyLean = -0.45;
  }

  return {
    hipDrop,
    hoverY,
    bodySpinRad,
    bodyLean,
    headTilt,
    fArmRaise,
    fArmExtend,
    bArmRaise,
    bArmExtend,
    fLegAngle,
    bLegAngle,
    tailWave,
    staffAngle,
    staffLength,
    staffOffsetX,
    staffOffsetY,
    showNimbusUnderFeet,
    smearKind,
  };
}

function drawNimbusCloudShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scaleX: number,
  scaleY: number,
  isTransformed: boolean,
  alpha = 0.92
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = alpha;
  const grad = ctx.createLinearGradient(0, -14, 0, 12);
  if (isTransformed) {
    grad.addColorStop(0, '#fffbeb');
    grad.addColorStop(0.55, '#fde047');
    grad.addColorStop(1, '#f59e0b');
  } else {
    grad.addColorStop(0, '#fef9c3');
    grad.addColorStop(0.6, '#fbbf24');
    grad.addColorStop(1, '#ea580c');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.bezierCurveTo(-42, -6, -24, -14, -14, -8);
  ctx.bezierCurveTo(-10, -20, 12, -20, 16, -8);
  ctx.bezierCurveTo(30, -15, 44, -4, 34, 6);
  ctx.bezierCurveTo(22, 13, -24, 13, -34, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isTransformed ? '#ffffff' : '#fef08a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

export function drawRuyiJinguStaff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  thickness: number,
  isTransformed: boolean,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const half = length * 0.5;
  if (!isLowQuality) {
    ctx.shadowColor = isTransformed ? '#fef08a' : '#f59e0b';
    ctx.shadowBlur = isTransformed ? 18 : 10;
  }

  // Crimson/Obsidian lacquer shaft (or blazing sun-gold shaft when transformed)
  const shaftGrad = ctx.createLinearGradient(-half, 0, half, 0);
  if (isTransformed) {
    shaftGrad.addColorStop(0, '#fef08a');
    shaftGrad.addColorStop(0.18, '#f59e0b');
    shaftGrad.addColorStop(0.5, '#dc2626');
    shaftGrad.addColorStop(0.82, '#f59e0b');
    shaftGrad.addColorStop(1, '#fef08a');
  } else {
    shaftGrad.addColorStop(0, '#fde047');
    shaftGrad.addColorStop(0.16, '#b91c1c');
    shaftGrad.addColorStop(0.5, '#7f1d1d');
    shaftGrad.addColorStop(0.84, '#b91c1c');
    shaftGrad.addColorStop(1, '#fde047');
  }
  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.roundRect(-half, -thickness * 0.5, length, thickness, thickness * 0.45);
  ctx.fill();

  // Ornate twin golden Ruyi end caps + center grip band
  const capW = Math.max(14, length * 0.14);
  ctx.fillStyle = isTransformed ? '#fffbeb' : '#facc15';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1.4;
  [-half, half - capW].forEach((cx) => {
    ctx.beginPath();
    ctx.roundRect(cx, -thickness * 0.72, capW, thickness * 1.44, 3);
    ctx.fill();
    ctx.stroke();
  });

  // Engraved golden trim bands
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-capW * 0.35, -thickness * 0.62, capW * 0.7, thickness * 1.24);
  ctx.restore();
}

export function drawFullMonkeyKing2Canvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: MonkeyKing2Angles,
  isLowQuality = false,
  isTransformed = false
) {
  const pose = computeMonkeyKing2Pose(frame, state, angles, isTransformed);
  const scale = isTransformed ? MONKEYKING2_TRANSFORM_SCALE : MONKEYKING2_BASE_SCALE;

  ctx.save();
  ctx.scale(scale, scale);

  // Subtle Nimbus Cloud under feet during aerial / run / transform states
  if (pose.showNimbusUnderFeet) {
    drawNimbusCloudShape(
      ctx,
      -4,
      -pose.hoverY + 4,
      isTransformed ? 0.92 : 0.75,
      isTransformed ? 0.78 : 0.65,
      isTransformed,
      isTransformed ? 0.9 : 0.78
    );
  }

  // Transformed Radiant Dharma Halo Wheel behind Monkey King 2!
  const centerPivotY = -62 - pose.hoverY;
  if (isTransformed) {
    ctx.save();
    ctx.translate(-4, centerPivotY - 6);
    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 22;
    }
    const haloR = 38;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.86)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, haloR - 7, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating 8 Dharma spokes / flame points
    const spokeCount = 8;
    for (let i = 0; i < spokeCount; i++) {
      const a = frame * 0.05 + (i * Math.PI * 2) / spokeCount;
      const sx = Math.cos(a) * haloR;
      const sy = Math.sin(a) * haloR;
      ctx.fillStyle = i % 2 === 0 ? '#fffbeb' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Aerobatic flip/spin around center of mass
  ctx.save();
  ctx.translate(0, centerPivotY);
  ctx.rotate(pose.bodySpinRad + pose.bodyLean);
  ctx.translate(0, -centerPivotY);

  const hipX = 0;
  const hipY = -44 - pose.hoverY + pose.hipDrop;
  const shoulderX = 2;
  const shoulderY = hipY - 34;
  const headX = shoulderX + Math.sin(pose.headTilt) * 8;
  const headY = shoulderY - 19;

  // Articulated Monkey Tail (Golden-Fur / Flame-Tipped when Transformed)
  ctx.save();
  ctx.strokeStyle = isTransformed ? '#fde047' : '#b45309';
  ctx.lineWidth = isTransformed ? 6.5 : 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hipX - 4, hipY - 2);
  ctx.bezierCurveTo(
    hipX - 28,
    hipY - 10 + pose.tailWave * 18,
    hipX - 44,
    hipY - 38 + pose.tailWave * 24,
    hipX - 30,
    hipY - 56 + pose.tailWave * 16
  );
  ctx.stroke();
  ctx.fillStyle = isTransformed ? '#fffbeb' : '#facc15';
  ctx.beginPath();
  ctx.arc(hipX - 30, hipY - 56 + pose.tailWave * 16, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Flowing Twin Imperial Silk Ribbons (Sovereign Back Streamers)
  ctx.save();
  const ribbonWave1 = Math.sin(frame * 0.18) * 11;
  const ribbonWave2 = Math.cos(frame * 0.16) * 11;
  ctx.strokeStyle = isTransformed ? '#fef08a' : '#dc2626';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 5, shoulderY + 3);
  ctx.quadraticCurveTo(shoulderX - 24, shoulderY + 12 + ribbonWave1, shoulderX - 42, shoulderY + 26 - ribbonWave1 * 0.5);
  ctx.stroke();
  ctx.strokeStyle = isTransformed ? '#f97316' : '#facc15';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 4, shoulderY + 6);
  ctx.quadraticCurveTo(shoulderX - 22, shoulderY + 20 + ribbonWave2, shoulderX - 38, shoulderY + 36 + ribbonWave2 * 0.5);
  ctx.stroke();
  ctx.restore();

  // Back Leg
  const drawLeg = (hipAngle: number, isFront: boolean) => {
    const thighLen = 22;
    const shinLen = 22;
    const kneeX = hipX + Math.sin(hipAngle) * thighLen;
    const kneeY = hipY + Math.cos(hipAngle) * thighLen;
    const footX = kneeX + Math.sin(hipAngle - 0.18) * shinLen;
    const footY = kneeY + Math.cos(hipAngle - 0.18) * shinLen;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isTransformed
      ? (isFront ? '#f59e0b' : '#d97706')
      : (isFront ? '#1e293b' : '#0f172a');
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();

    // Cloud-Step Armored Greaves & Golden Boots
    ctx.strokeStyle = isTransformed ? '#fffbeb' : '#facc15';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.fillStyle = isTransformed ? '#fef08a' : '#dc2626';
    ctx.beginPath();
    ctx.ellipse(footX + 3, footY, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLeg(pose.bLegAngle, false);

  // Back Arm
  const drawArm = (raiseAngle: number, extendFactor: number, isFront: boolean) => {
    const upperLen = 17;
    const foreLen = 17 * extendFactor;
    const elbowX = shoulderX + Math.cos(raiseAngle) * upperLen;
    const elbowY = shoulderY + Math.sin(raiseAngle) * upperLen;
    const handX = elbowX + Math.cos(raiseAngle + 0.18) * foreLen;
    const handY = elbowY + Math.sin(raiseAngle + 0.18) * foreLen;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isTransformed
      ? (isFront ? '#fde047' : '#f59e0b')
      : (isFront ? '#dc2626' : '#991b1b');
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Golden Gauntlet Bracer
    ctx.strokeStyle = isTransformed ? '#ffffff' : '#facc15';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.fillStyle = isTransformed ? '#fef08a' : '#fde68a';
    ctx.beginPath();
    ctx.arc(handX, handY, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawArm(pose.bArmRaise, pose.bArmExtend, false);

  // Torso: Golden Celestial Armor & Crimson Tunic
  ctx.save();
  if (!isLowQuality && isTransformed) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 14;
  }
  const torsoGrad = ctx.createLinearGradient(shoulderX - 12, shoulderY, hipX + 12, hipY);
  if (isTransformed) {
    torsoGrad.addColorStop(0, '#fffbeb');
    torsoGrad.addColorStop(0.5, '#facc15');
    torsoGrad.addColorStop(1, '#ea580c');
  } else {
    torsoGrad.addColorStop(0, '#f59e0b');
    torsoGrad.addColorStop(0.5, '#dc2626');
    torsoGrad.addColorStop(1, '#7f1d1d');
  }
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 11, shoulderY - 2);
  ctx.lineTo(shoulderX + 12, shoulderY - 2);
  ctx.lineTo(hipX + 9, hipY + 2);
  ctx.lineTo(hipX - 9, hipY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isTransformed ? '#ffffff' : '#fde047';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Golden Chest Plate & Tiger-Pelt Waist Skirt
  ctx.fillStyle = isTransformed ? '#fef08a' : '#fbbf24';
  ctx.beginPath();
  ctx.roundRect(shoulderX - 8, shoulderY + 3, 17, 13, 4);
  ctx.fill();
  ctx.fillStyle = isTransformed ? '#f97316' : '#d97706';
  ctx.beginPath();
  ctx.moveTo(hipX - 11, hipY - 3);
  ctx.lineTo(hipX + 11, hipY - 3);
  ctx.lineTo(hipX + 14, hipY + 11);
  ctx.lineTo(hipX - 14, hipY + 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Front Leg
  drawLeg(pose.fLegAngle, true);

  // Head + Celestial Monkey Mask Markings + Phoenix Crown & Twin Plumes
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(pose.headTilt);

  // Monkey ears
  ctx.fillStyle = isTransformed ? '#fef08a' : '#f59e0b';
  ctx.beginPath();
  ctx.arc(-13, 0, 4.5, 0, Math.PI * 2);
  ctx.arc(12, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Face / Head
  ctx.fillStyle = isTransformed ? '#fffbeb' : '#fde68a';
  ctx.strokeStyle = isTransformed ? '#facc15' : '#92400e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crimson Sage Brow Marking & Glowing Eyes
  ctx.fillStyle = isTransformed ? '#f97316' : '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-2, -5);
  ctx.lineTo(10, -7);
  ctx.lineTo(8, -1);
  ctx.lineTo(0, -1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isTransformed ? '#fef08a' : '#fbbf24';
  if (!isLowQuality) {
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = isTransformed ? 10 : 5;
  }
  ctx.beginPath();
  ctx.ellipse(5, -2.5, 3.4, 2, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Golden Phoenix-Feather Circlet Crown
  ctx.fillStyle = isTransformed ? '#ffffff' : '#facc15';
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-13, -6);
  ctx.lineTo(0, -16);
  ctx.lineTo(13, -6);
  ctx.lineTo(11, -11);
  ctx.lineTo(-11, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin Sweeping Phoenix Plumes (Longer & Fiery in Transformed Sage Mode!)
  const plumeWave = Math.sin(frame * 0.22) * 8;
  const plumeLen = isTransformed ? 68 : 52;
  [-1, 1].forEach((side) => {
    ctx.strokeStyle = isTransformed ? '#fde047' : '#ef4444';
    ctx.lineWidth = isTransformed ? 3.8 : 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(side * 4, -14);
    ctx.bezierCurveTo(
      -18 + side * 6,
      -34 + plumeWave,
      -plumeLen * 0.65,
      -42 - plumeWave * 0.6,
      -plumeLen,
      -26 + plumeWave
    );
    ctx.stroke();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });
  ctx.restore();

  // Ruyi Jingu Bang Staff in Hand
  drawRuyiJinguStaff(
    ctx,
    pose.staffOffsetX,
    pose.staffOffsetY - pose.hoverY,
    pose.staffAngle,
    pose.staffLength,
    isTransformed ? 9.5 : 8,
    isTransformed,
    isLowQuality
  );

  // Front Arm
  drawArm(pose.fArmRaise, pose.fArmExtend, true);

  // Aerobatic Motion Smear Arcs during attacks
  if (pose.smearKind !== 'none') {
    ctx.save();
    ctx.translate(4, centerPivotY);
    ctx.strokeStyle = isTransformed ? 'rgba(254, 240, 138, 0.85)' : 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = pose.smearKind === 'cosmic' ? 6 : 4.2;
    ctx.beginPath();
    if (pose.smearKind === 'cyclone') {
      ctx.arc(0, 0, 56, frame * 0.4, frame * 0.4 + Math.PI * 1.35);
    } else if (pose.smearKind === 'lance') {
      ctx.moveTo(16, -8);
      ctx.lineTo(132, 0);
      ctx.lineTo(16, 8);
    } else {
      ctx.arc(0, 0, 48, -0.8, 1.4);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end bodySpinRad
  ctx.restore(); // end scale
}

export function drawMonkeyKing2WorldVfx(
  ctx: CanvasRenderingContext2D,
  opts: {
    projectiles: MonkeyKing2StaffProjectile[];
    clones: MonkeyKing2AcroClone[];
    shockwaves: MonkeyKing2Shockwave[];
    afterimages: MonkeyKing2Afterimage[];
    cutscene: MonkeyKing2CutsceneState | null;
    animFrame: number;
    isLowQuality: boolean;
  }
) {
  const { projectiles, clones, shockwaves, afterimages, cutscene, animFrame, isLowQuality } = opts;

  // Afterimage trails
  afterimages.forEach((img) => {
    const alpha = Math.max(0, img.life / img.maxLife) * 0.42;
    ctx.save();
    ctx.translate(img.x, img.y - 54);
    ctx.scale(img.dir, 1);
    ctx.rotate(img.bodySpinRad);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = img.isTransformed ? '#fde047' : '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Shockwaves
  shockwaves.forEach((sw) => {
    const p = 1 - Math.max(0, sw.life / sw.maxLife);
    ctx.save();
    ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
    ctx.strokeStyle = sw.primaryColor;
    ctx.lineWidth = sw.kind === 'lotus_nova' || sw.kind === 'transform_burst' ? 7 : 5;
    if (!isLowQuality) {
      ctx.shadowColor = sw.secondaryColor;
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius + (sw.maxRadius - sw.radius) * p, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // 72-Clone Acrobatic Clones
  clones.forEach((clone) => {
    ctx.save();
    ctx.translate(clone.x, clone.y);
    ctx.scale(clone.dir * 0.86, 0.86);
    ctx.globalAlpha = Math.min(1, clone.life / 14);
    ctx.rotate(clone.spinAngle);

    const bodyCol = clone.isTransformed ? '#fef08a' : '#f59e0b';
    const legCol = '#1e293b';

    // Trailing martial-arts legs (tucked acrobatic kick)
    ctx.strokeStyle = legCol;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, 14);
    ctx.lineTo(-14, 24);
    ctx.lineTo(-24, 16);
    ctx.moveTo(2, 14);
    ctx.lineTo(14, 26);
    ctx.lineTo(24, 18);
    ctx.stroke();

    // Red-gold battle sash
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-4, 10);
    ctx.quadraticCurveTo(-22, 6, -34, 14);
    ctx.stroke();

    // Torso armor
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-8, -8, 16, 24, 5);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-6, -5, 12, 9);

    // Ruyi Jingu staff & gripping arm
    drawRuyiJinguStaff(ctx, 2, -2, 0.3, 114, 7, clone.isTransformed, isLowQuality);
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.lineTo(12, 2);
    ctx.moveTo(4, -5);
    ctx.lineTo(-10, -10);
    ctx.stroke();

    // Head + golden circlet + phoenix plume
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(0, -18, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-3, -29);
    ctx.quadraticCurveTo(-22, -40, -34, -26);
    ctx.stroke();
    ctx.restore();
  });

  // Staff Projectiles & Heaven Pillars
  projectiles.forEach((proj) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, proj.life * 1.4);
    drawRuyiJinguStaff(
      ctx,
      proj.x,
      proj.y,
      proj.rotation,
      proj.length,
      proj.thickness,
      proj.isTransformed,
      isLowQuality
    );
    if (proj.kind === 'nimbus_disc') {
      drawNimbusCloudShape(ctx, proj.x, proj.y + 8, 0.72, 0.55, proj.isTransformed, 0.7);
    }
    ctx.restore();
  });

  // Ult 5 Cosmic Cataclysm Cutscene Overlay (Golden Nimbus Lotus & Orbiting Heaven Pillars)
  if (cutscene && cutscene.active) {
    const p = Math.min(1, cutscene.elapsed / cutscene.duration);
    ctx.save();
    // Celestial Golden-Indigo Backdrop Dim
    ctx.fillStyle = `rgba(12, 8, 28, ${Math.sin(p * Math.PI) * 0.58})`;
    ctx.fillRect(0, 0, 4000, 2200);

    // Golden Nimbus Lotus Platform under target / sky
    const lotusX = cutscene.targetX;
    const lotusY = cutscene.floorY - 210;
    drawNimbusCloudShape(ctx, lotusX, lotusY, 2.2, 1.4, true, 0.9);

    // 5 Orbiting Giant Jingu Bang Heaven Pillars
    for (let i = 0; i < 5; i++) {
      const orbitA = animFrame * 0.08 + (i * Math.PI * 2) / 5;
      const px = lotusX + Math.cos(orbitA) * 145;
      const py = lotusY - 40 + Math.sin(orbitA) * 42;
      const angle = p > 0.72 ? Math.PI * 0.5 : orbitA + Math.PI * 0.5;
      drawRuyiJinguStaff(ctx, px, py, angle, 155, 11, true, isLowQuality);
    }

    // Colossal Final Descending Planetary Pillar
    if (p >= 0.74) {
      const dropP = Math.min(1, (p - 0.74) / 0.16);
      const pillarY = -120 + dropP * (cutscene.floorY + 20);
      drawRuyiJinguStaff(ctx, cutscene.targetX, pillarY - 140, Math.PI * 0.5, 420, 34, true, isLowQuality);
    }
    ctx.restore();
  }
}
