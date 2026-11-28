/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const WATERBOY_SCALE = 1.12;
export const WATERBOY_MAX_HP = 1200;
export const WATERBOY_COMBO_MAX_HITS = 5;
export const WATERBOY_COMBO_WINDOW_FRAMES = 78;
export const WATERBOY_FAR_M1_COOLDOWN_FRAMES = 72; // 1.2s at 60fps

export interface WaterBoyAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface WaterBoyPose {
  bodyLean: number;
  headTilt: number;
  rippleBob: number;
  fArmRaise: number;
  fArmExtend: number;
  bArmRaise: number;
  bArmExtend: number;
  legSpread: number;
  capeWave: number;
  hydroCharge: number;
  smearKind: 'none' | 'whip' | 'surge' | 'slam' | 'geyser' | 'bolt' | 'tsunami';
}

export interface WaterBoyBolt {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  radius: number;
  life: number;
  hit: boolean;
}

export interface WaterBoySplashBurst {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  primaryColor: string;
  secondaryColor: string;
  droplets: number;
  rotation: number;
}

export interface WaterBoyGeyser {
  id: number;
  x: number;
  groundY: number;
  width: number;
  maxHeight: number;
  riseProgress: number;
  life: number;
  maxLife: number;
}

export interface WaterBoyWave {
  ownerIsPlayer: boolean;
  x: number;
  groundY: number;
  vx: number;
  dir: number;
  width: number;
  height: number;
  life: number;
  maxLife: number;
  frame: number;
}

export interface WaterBoyWhirlpool {
  ownerIsPlayer: boolean;
  x: number;
  groundY: number;
  radius: number;
  height: number;
  life: number;
  maxLife: number;
  spin: number;
}

export function computeWaterBoyPose(
  frame: number,
  state: string,
  angles: WaterBoyAngles
): WaterBoyPose {
  const rippleBob = Math.sin(frame * 0.14) * 2.8;
  let bodyLean = (angles.body || 0) * 0.013;
  let headTilt = (angles.head || 0) * 0.013;
  let fArmRaise = -0.35;
  let fArmExtend = 0.56;
  let bArmRaise = 0.35;
  let bArmExtend = 0.48;
  let legSpread = 0.24;
  let capeWave = 1.0 + Math.sin(frame * 0.18) * 0.2;
  let hydroCharge = 0.8 + 0.2 * Math.sin(frame * 0.16);
  let smearKind: WaterBoyPose['smearKind'] = 'none';

  if (state === 'idle') {
    bodyLean = 0.08 + Math.sin(frame * 0.08) * 0.03;
    fArmRaise = -0.5 + Math.sin(frame * 0.12) * 0.1;
    bArmRaise = 0.4 + Math.cos(frame * 0.12) * 0.08;
    legSpread = 0.28;
  } else if (state === 'run') {
    // Low ocean-surf hydro glide
    bodyLean = 0.38;
    headTilt = -0.14;
    fArmRaise = -0.9 + Math.sin(frame * 0.28) * 0.22;
    bArmRaise = 0.65 - Math.sin(frame * 0.28) * 0.2;
    fArmExtend = 0.78;
    bArmExtend = 0.72;
    legSpread = 0.44 + Math.sin(frame * 0.3) * 0.16;
    capeWave = 1.5;
    hydroCharge = 1.15;
  } else if (state === 'dash') {
    bodyLean = 0.74;
    headTilt = -0.25;
    fArmRaise = -1.42;
    bArmRaise = -1.3;
    fArmExtend = 0.98;
    bArmExtend = 0.92;
    capeWave = 1.9;
    hydroCharge = 1.45;
  } else if (state === 'punch_1') {
    const t = Math.min(1, frame / 7);
    bodyLean = -0.14 + t * 0.48;
    fArmRaise = -0.95 + t * 0.28;
    fArmExtend = 0.45 + t * 0.62;
    hydroCharge = 1.25;
    smearKind = 'whip';
  } else if (state === 'punch_2') {
    const t = Math.min(1, frame / 8);
    bodyLean = -0.2 + t * 0.56;
    bArmRaise = -1.05 + t * 0.42;
    bArmExtend = 0.4 + t * 0.68;
    hydroCharge = 1.35;
    smearKind = 'surge';
  } else if (state === 'punch_3') {
    bodyLean = 0.34;
    fArmRaise = -0.35;
    bArmRaise = 0.72;
    legSpread = 0.74;
    hydroCharge = 1.45;
    smearKind = 'whip';
  } else if (state === 'punch_4') {
    const slam = frame >= 6;
    bodyLean = slam ? 0.66 : -0.32;
    fArmRaise = slam ? 0.62 : -1.78;
    bArmRaise = slam ? 0.62 : -1.72;
    fArmExtend = 0.95;
    bArmExtend = 0.95;
    capeWave = 1.55;
    hydroCharge = 1.6;
    smearKind = 'slam';
  } else if (state === 'punch_5') {
    const burst = frame >= 6;
    bodyLean = burst ? 0.52 : -0.28;
    fArmRaise = burst ? -0.88 : 0.36;
    bArmRaise = burst ? -0.88 : 0.36;
    fArmExtend = 1.0;
    bArmExtend = 1.0;
    capeWave = 1.85;
    hydroCharge = 1.85;
    smearKind = 'tsunami';
  } else if (state === 'uppercut') {
    const lift = frame >= 4;
    bodyLean = lift ? -0.22 : 0.3;
    headTilt = lift ? -0.24 : 0.1;
    fArmRaise = lift ? -2.2 : 0.45;
    fArmExtend = 0.96;
    capeWave = 1.6;
    hydroCharge = 1.6;
    smearKind = 'geyser';
  } else if (state === 'far_m1_waterboy') {
    bodyLean = 0.34;
    fArmRaise = -1.05;
    bArmRaise = 0.48;
    fArmExtend = 1.0;
    hydroCharge = 1.6;
    smearKind = 'bolt';
  } else if (state === 'waterboy_ult1_wave') {
    bodyLean = 0.48;
    headTilt = -0.16;
    fArmRaise = -1.15;
    bArmRaise = -0.85;
    fArmExtend = 1.0;
    bArmExtend = 0.9;
    capeWave = 2.0;
    hydroCharge = 2.1;
    smearKind = 'surge';
  } else if (state === 'waterboy_ult2_vortex') {
    bodyLean = -0.1;
    headTilt = -0.1;
    fArmRaise = -1.7 + Math.sin(frame * 0.45) * 0.25;
    bArmRaise = -1.6 - Math.sin(frame * 0.45) * 0.25;
    fArmExtend = 0.92;
    bArmExtend = 0.92;
    capeWave = 2.05;
    hydroCharge = 2.25;
    smearKind = 'tsunami';
  } else if (state === 'waterboy_ult3_rain') {
    bodyLean = -0.18;
    headTilt = -0.22;
    fArmRaise = -2.05;
    bArmRaise = -1.95;
    fArmExtend = 0.9;
    bArmExtend = 0.9;
    capeWave = 2.1;
    hydroCharge = 2.35;
    smearKind = 'geyser';
  } else if (state === 'waterboy_ult3_crash') {
    bodyLean = 0.88;
    headTilt = -0.28;
    fArmRaise = 0.65;
    bArmRaise = 0.65;
    fArmExtend = 1.0;
    bArmExtend = 1.0;
    capeWave = 2.2;
    hydroCharge = 2.4;
    smearKind = 'tsunami';
  } else if (state === 'KO') {
    bodyLean = -1.25;
    fArmRaise = 1.1;
    bArmRaise = 1.15;
    hydroCharge = 0.2;
  }

  return {
    bodyLean,
    headTilt,
    rippleBob,
    fArmRaise,
    fArmExtend,
    bArmRaise,
    bArmExtend,
    legSpread,
    capeWave,
    hydroCharge,
    smearKind,
  };
}

export function stepWaterBoyBolts(
  bolts: WaterBoyBolt[],
  ts: number,
  arenaWidth: number
): WaterBoyBolt[] {
  const next: WaterBoyBolt[] = [];
  for (let i = 0; i < bolts.length; i++) {
    const b = bolts[i];
    const life = b.life - 0.02 * ts;
    const x = b.x + b.vx * ts;
    const y = b.y + b.vy * ts;
    if (life > 0 && !b.hit && x > -90 && x < arenaWidth + 90) {
      next.push({ ...b, x, y, life });
    }
  }
  return next;
}

export function stepWaterBoySplashBursts(
  bursts: WaterBoySplashBurst[],
  ts: number
): WaterBoySplashBurst[] {
  const next: WaterBoySplashBurst[] = [];
  for (let i = 0; i < bursts.length; i++) {
    const b = bursts[i];
    const life = b.life - 0.055 * ts;
    if (life > 0) {
      const progress = 1 - life / b.maxLife;
      next.push({
        ...b,
        life,
        radius: b.maxRadius * (0.22 + 0.78 * progress),
        rotation: b.rotation + 0.06 * ts,
      });
    }
  }
  return next;
}

export function stepWaterBoyGeysers(
  geysers: WaterBoyGeyser[],
  ts: number
): WaterBoyGeyser[] {
  const next: WaterBoyGeyser[] = [];
  for (let i = 0; i < geysers.length; i++) {
    const g = geysers[i];
    const life = g.life - 0.035 * ts;
    if (life > 0) {
      next.push({
        ...g,
        life,
        riseProgress: Math.min(1, g.riseProgress + 0.18 * ts),
      });
    }
  }
  return next;
}

export function stepWaterBoyWave(
  wave: WaterBoyWave | null,
  ts: number,
  arenaWidth: number
): WaterBoyWave | null {
  if (!wave) return null;
  const life = wave.life - 1 * ts;
  const x = wave.x + wave.vx * ts;
  if (life <= 0 || x < -260 || x > arenaWidth + 260) {
    return null;
  }
  return {
    ...wave,
    x,
    life,
    frame: wave.frame + 1,
  };
}

export function stepWaterBoyWhirlpool(
  whirlpool: WaterBoyWhirlpool | null,
  ts: number
): WaterBoyWhirlpool | null {
  if (!whirlpool) return null;
  const life = whirlpool.life - 1 * ts;
  if (life <= 0) return null;
  return {
    ...whirlpool,
    life,
    spin: whirlpool.spin + 0.24 * ts,
  };
}

function drawDropletShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius * 1.45);
  ctx.bezierCurveTo(
    cx + radius * 1.1,
    cy - radius * 0.2,
    cx + radius,
    cy + radius * 0.95,
    cx,
    cy + radius
  );
  ctx.bezierCurveTo(
    cx - radius,
    cy + radius * 0.95,
    cx - radius * 1.1,
    cy - radius * 0.2,
    cx,
    cy - radius * 1.45
  );
  ctx.closePath();
}

export function drawFullWaterBoyCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: WaterBoyAngles,
  isLowQuality = false
) {
  const pose = computeWaterBoyPose(frame, state, angles);
  const hipX = 0;
  const hipY = -44 + (state === 'run' ? pose.rippleBob * 0.5 : 0);

  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(pose.bodyLean);

  // Subtle living ocean aura
  if (!isLowQuality) {
    ctx.save();
    const auraAlpha = state.startsWith('waterboy_ult') ? 0.34 : 0.16;
    const auraGrad = ctx.createRadialGradient(0, -34, 8, 0, -34, 70);
    auraGrad.addColorStop(0, `rgba(103, 232, 249, ${auraAlpha})`);
    auraGrad.addColorStop(0.55, `rgba(14, 165, 233, ${auraAlpha * 0.72})`);
    auraGrad.addColorStop(1, 'rgba(3, 105, 161, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -34, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ground surf wake ring during run/dash/ults
  if (state === 'run' || state === 'dash' || state.startsWith('waterboy_ult')) {
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.strokeStyle = '#cffafe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-6, 44, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 1. Flowing Liquid Water-Ribbon Cape
  {
    const w1 = Math.sin(frame * 0.22) * 9 * pose.capeWave;
    const w2 = Math.cos(frame * 0.18) * 12 * pose.capeWave;
    const capeLen = 66 + pose.capeWave * 12;
    const capeSpread = 32 + pose.capeWave * 15;

    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 13;
    }
    const capeGrad = ctx.createLinearGradient(-8, -64, -capeSpread - 16, 20);
    capeGrad.addColorStop(0, '#67e8f9');
    capeGrad.addColorStop(0.5, '#0ea5e9');
    capeGrad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = capeGrad;
    ctx.strokeStyle = '#cffafe';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-6, -62);
    ctx.bezierCurveTo(
      -24 * pose.capeWave,
      -40 + w1 * 0.4,
      -capeSpread - 10,
      -10 + w2,
      -capeSpread - 16,
      capeLen - 46 + w1
    );
    ctx.quadraticCurveTo(
      -capeSpread * 0.55,
      capeLen - 32 + w2,
      -6,
      capeLen - 42 + w1 * 0.5
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -54);
    ctx.quadraticCurveTo(-capeSpread * 0.6, -15 + w1 * 0.5, -capeSpread - 8, capeLen - 50 + w1);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Back Arm (Aqua-armored hydro sleeve + pressurized gauntlet)
  {
    const bx1 = -4 + Math.sin(pose.bArmRaise) * 24 * pose.bArmExtend;
    const by1 = -54 + Math.cos(pose.bArmRaise) * 24 * pose.bArmExtend;
    const bx2 = bx1 + Math.sin(pose.bArmRaise + 0.3) * 22 * pose.bArmExtend;
    const by2 = by1 + Math.cos(pose.bArmRaise + 0.3) * 22 * pose.bArmExtend;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(-4, -54);
    ctx.lineTo(bx1, by1);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.stroke();

    ctx.fillStyle = '#cffafe';
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx2, by2, 6.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 3. Athletic Hydro Suit Legs & Finned Ocean Greaves
  const drawLeg = (side: -1 | 1, spread: number) => {
    const legAngle = side * spread + (state === 'punch_3' && side === 1 ? -1.15 : 0);
    const kx = side * 5 + Math.sin(legAngle) * 23;
    const ky = 2 + Math.cos(legAngle) * 23;
    const fx = kx + Math.sin(legAngle - 0.16) * 23;
    const fy = ky + Math.cos(legAngle - 0.16) * 23;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(side * 5, 0);
    ctx.lineTo(kx, ky);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Aqua fin trim on shin
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.moveTo(kx - 4, ky + 3);
    ctx.lineTo(kx - 11, ky + 9);
    ctx.lineTo(kx - 2, ky + 13);
    ctx.closePath();
    ctx.fill();

    // Hydro boot
    ctx.fillStyle = '#cffafe';
    ctx.beginPath();
    ctx.ellipse(fx + 3, fy + 2, 7.6, 4.4, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLeg(-1, pose.legSpread * 0.9);
  drawLeg(1, pose.legSpread * 1.15);

  // 4. Torso (Cobalt-Aqua Hydro Wetsuit + Glowing Water Droplet Core)
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
  }
  const torsoGrad = ctx.createLinearGradient(-14, -62, 14, 4);
  torsoGrad.addColorStop(0, '#0284c7');
  torsoGrad.addColorStop(0.55, '#0369a1');
  torsoGrad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2.4;

  ctx.beginPath();
  ctx.moveTo(-14, -60);
  ctx.lineTo(14, -60);
  ctx.lineTo(10, -12);
  ctx.lineTo(-10, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing cyan shoulder wave trim
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-14, -60);
  ctx.lineTo(14, -60);
  ctx.lineTo(11, -50);
  ctx.lineTo(-11, -50);
  ctx.closePath();
  ctx.fill();

  // Hydro pressure waist belt
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(-11, -16, 22, 5);
  ctx.fillStyle = '#cffafe';
  ctx.beginPath();
  ctx.arc(1, -13.5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Chest Water-Droplet Core Emblem
  ctx.fillStyle = '#cffafe';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.6;
  drawDropletShape(ctx, 2, -39, 7.2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Head, Wave-Crest Aqua Hair & Fierce Ocean Eyes
  ctx.save();
  ctx.translate(2, -77);
  ctx.rotate(pose.headTilt);

  // Flowing liquid wave hair spikes behind head
  ctx.save();
  const hairWave = Math.sin(frame * 0.2) * 4.5;
  const hairGrad = ctx.createLinearGradient(-22, -20, 8, 12);
  hairGrad.addColorStop(0, '#cffafe');
  hairGrad.addColorStop(0.55, '#22d3ee');
  hairGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.quadraticCurveTo(-24, -22 + hairWave * 0.4, -30, -6 + hairWave);
  ctx.quadraticCurveTo(-18, 2 + hairWave * 0.5, -24, 12 - hairWave * 0.4);
  ctx.quadraticCurveTo(-8, 10, -2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Head
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10 * pose.hydroCharge;
  }
  ctx.fillStyle = '#e0f2fe';
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 14.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Top wave-crest hair fin
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.moveTo(-12, -7);
  ctx.quadraticCurveTo(-2, -23, 14, -10);
  ctx.quadraticCurveTo(2, -12, -12, -7);
  ctx.fill();

  // Intense Cyan Hydro Eyes
  if (!isLowQuality) {
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 10 * pose.hydroCharge;
  }
  ctx.fillStyle = pose.hydroCharge > 1.5 ? '#ffffff' : '#06b6d4';
  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(12, -6.5);
  ctx.lineTo(10, -1);
  ctx.lineTo(3, -1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(8.5, -3.6, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Determined brow + smirk/battle shout
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#0c4a6e';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1, -9.2);
  ctx.lineTo(12, -5.8);
  ctx.stroke();

  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (pose.hydroCharge >= 1.35) {
    ctx.fillStyle = '#082f49';
    ctx.moveTo(3, 5.5);
    ctx.lineTo(11, 4.2);
    ctx.lineTo(10, 8.2);
    ctx.lineTo(3.5, 7.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.moveTo(3.5, 6.2);
    ctx.lineTo(10.5, 5.4);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // 6. Front Arm (Water-Surrounded Gauntlet & Liquid Attack Smear)
  {
    const fx1 = 5 + Math.sin(pose.fArmRaise) * 25 * pose.fArmExtend;
    const fy1 = -54 + Math.cos(pose.fArmRaise) * 25 * pose.fArmExtend;
    const fx2 = fx1 + Math.sin(pose.fArmRaise + 0.24) * 23 * pose.fArmExtend;
    const fy2 = fy1 + Math.cos(pose.fArmRaise + 0.24) * 23 * pose.fArmExtend;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(5, -54);
    ctx.lineTo(fx1, fy1);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(fx1, fy1);
    ctx.lineTo(fx2, fy2);
    ctx.stroke();

    if (!isLowQuality) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = state.startsWith('punch') || state.startsWith('waterboy_') ? 18 : 9;
    }
    ctx.fillStyle = '#cffafe';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(fx2, fy2, state.startsWith('punch') ? 8.4 : 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Liquid water whip / tidal arc smear on attacks
    if (pose.smearKind !== 'none' && !isLowQuality) {
      ctx.strokeStyle = pose.smearKind === 'tsunami' || pose.smearKind === 'geyser' ? '#67e8f9' : '#38bdf8';
      ctx.lineWidth = 4.2;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      if (pose.smearKind === 'geyser') {
        ctx.arc(fx2 - 6, fy2 + 12, 26, -Math.PI * 0.85, Math.PI * 0.15);
      } else {
        ctx.arc(fx2 - 12, fy2, 24, -0.95, 0.95);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Orbiting water droplets around torso
  if (!isLowQuality) {
    ctx.save();
    for (let d = 0; d < 3; d++) {
      const da = frame * 0.11 + (d * Math.PI * 2) / 3;
      const dx = Math.cos(da) * 28;
      const dy = -40 + Math.sin(da * 1.2) * 24;
      ctx.fillStyle = d % 2 === 0 ? '#67e8f9' : '#38bdf8';
      drawDropletShape(ctx, dx, dy, 3.8);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawWaterBoyWorldVfx(
  ctx: CanvasRenderingContext2D,
  params: {
    bolts: WaterBoyBolt[];
    splashBursts: WaterBoySplashBurst[];
    geysers: WaterBoyGeyser[];
    wave: WaterBoyWave | null;
    whirlpool: WaterBoyWhirlpool | null;
    animFrame: number;
    isLowQuality: boolean;
  }
) {
  const { bolts, splashBursts, geysers, wave, whirlpool, animFrame, isLowQuality } = params;

  // 1. Rising Water Geysers (Uppercut & Ult 3)
  for (let i = 0; i < geysers.length; i++) {
    const g = geysers[i];
    const alpha = Math.max(0, Math.min(1, g.life / g.maxLife));
    const curH = g.maxHeight * g.riseProgress;
    const topY = g.groundY - curH;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 22;
    }

    const colGrad = ctx.createLinearGradient(g.x - g.width / 2, 0, g.x + g.width / 2, 0);
    colGrad.addColorStop(0, 'rgba(14, 165, 233, 0)');
    colGrad.addColorStop(0.22, '#0284c7');
    colGrad.addColorStop(0.5, '#cffafe');
    colGrad.addColorStop(0.78, '#38bdf8');
    colGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = colGrad;
    ctx.fillRect(g.x - g.width / 2, topY, g.width, curH);

    // Spiraling pressure rings inside geyser
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      const ry = g.groundY - (curH * (r + 0.5)) / 4;
      ctx.beginPath();
      ctx.ellipse(g.x, ry, g.width * 0.42, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Foam crown at geyser crest
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(g.x, topY, g.width * 0.78, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Abyssal Whirlpool Vortex (Ult 2)
  if (whirlpool) {
    const alpha = Math.max(0, Math.min(1, whirlpool.life / whirlpool.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 24;
    }

    // Funnel rings rising from ground
    const layers = 7;
    for (let l = 0; l < layers; l++) {
      const t = l / (layers - 1);
      const layerY = whirlpool.groundY - t * whirlpool.height;
      const rx = whirlpool.radius * (0.35 + t * 0.72);
      const ry = 10 + t * 14;
      const sway = Math.sin(whirlpool.spin + l * 0.9) * 8;

      ctx.strokeStyle = l % 2 === 0 ? '#67e8f9' : '#0284c7';
      ctx.lineWidth = 5.5 - t * 1.5;
      ctx.beginPath();
      ctx.ellipse(whirlpool.x + sway, layerY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Orbiting foam droplets in vortex
    ctx.fillStyle = '#ffffff';
    for (let d = 0; d < 8; d++) {
      const ang = whirlpool.spin * 1.4 + (d * Math.PI * 2) / 8;
      const dt = (d % 4) / 3;
      const dx = whirlpool.x + Math.cos(ang) * whirlpool.radius * (0.5 + dt * 0.5);
      const dy = whirlpool.groundY - 24 - dt * whirlpool.height * 0.85;
      drawDropletShape(ctx, dx, dy, 4.5);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Surging Tidal Wave (Ult 1)
  if (wave) {
    const alpha = Math.max(0, Math.min(1, wave.life / Math.min(18, wave.maxLife)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(wave.x, wave.groundY);
    ctx.scale(wave.dir, 1);

    if (!isLowQuality) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 24;
    }

    const waveGrad = ctx.createLinearGradient(-wave.width * 0.6, -wave.height, wave.width * 0.5, 0);
    waveGrad.addColorStop(0, '#1e3a8a');
    waveGrad.addColorStop(0.55, '#0284c7');
    waveGrad.addColorStop(0.88, '#38bdf8');
    waveGrad.addColorStop(1, '#cffafe');

    ctx.fillStyle = waveGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-wave.width * 0.65, 0);
    ctx.quadraticCurveTo(-wave.width * 0.25, -wave.height * 0.95, wave.width * 0.35, -wave.height);
    ctx.bezierCurveTo(
      wave.width * 0.72,
      -wave.height * 0.85,
      wave.width * 0.6,
      -wave.height * 0.28,
      wave.width * 0.42,
      0
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Foaming curling wave crest curls
    ctx.fillStyle = '#e0f2fe';
    for (let c = 0; c < 4; c++) {
      const cx = wave.width * (0.28 + c * 0.08);
      const cy = -wave.height * (0.92 - c * 0.07) + Math.sin(animFrame * 0.35 + c) * 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 11 - c * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Far M1 Hydro Pressure Bolts
  for (let i = 0; i < bolts.length; i++) {
    const b = bolts[i];
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 16;
    }

    // Pressurized water jet wake
    const wakeGrad = ctx.createLinearGradient(b.x, b.y, b.x - b.dir * 68, b.y);
    wakeGrad.addColorStop(0, '#cffafe');
    wakeGrad.addColorStop(0.45, '#38bdf8');
    wakeGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
    ctx.strokeStyle = wakeGrad;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - b.dir * 68, b.y);
    ctx.stroke();

    // Rotating spear-head water orb
    ctx.translate(b.x, b.y);
    ctx.rotate(b.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.4;
    drawDropletShape(ctx, 0, 0, b.radius * 0.85);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 5. Radial Splash Bursts & Droplet Rings
  for (let i = 0; i < splashBursts.length; i++) {
    const b = splashBursts[i];
    const alpha = Math.max(0, b.life / b.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = b.secondaryColor;
      ctx.shadowBlur = 20;
    }

    ctx.strokeStyle = b.primaryColor;
    ctx.lineWidth = 5 * alpha + 1.2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4 * alpha + 0.8;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius * 0.68, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = b.secondaryColor;
    for (let d = 0; d < b.droplets; d++) {
      const a = b.rotation + (d * Math.PI * 2) / b.droplets;
      const dx = b.x + Math.cos(a) * b.radius * 0.96;
      const dy = b.y + Math.sin(a) * b.radius * 0.96;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(a + Math.PI / 2);
      drawDropletShape(ctx, 0, 0, 4.2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
