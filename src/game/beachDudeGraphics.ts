/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const BEACHDUDE_SCALE = 1.15;
export const BEACHDUDE_MAX_HP = 1280;
export const BEACHDUDE_COMBO_MAX_HITS = 5;
export const BEACHDUDE_COMBO_WINDOW_FRAMES = 82;
export const BEACHDUDE_FAR_M1_COOLDOWN_FRAMES = 68; // 1.13s crisp barrel wave toss

export interface BeachDudeAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface BeachDudePose {
  bodyLean: number;
  headTilt: number;
  surfBob: number;
  fArmRaise: number;
  fArmExtend: number;
  bArmRaise: number;
  bArmExtend: number;
  legSpread: number;
  headbandWave: number;
  boardMode: 'back' | 'feet' | 'swing' | 'overhead';
  boardAngle: number;
  smearKind: 'none' | 'slash' | 'barrel' | 'slam' | 'geyser' | 'meteor';
}

export interface BeachDudeWaveShot {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  radius: number;
  life: number;
  maxLife: number;
  hit: boolean;
  frame: number;
}

export interface BeachDudeSplashBurst {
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

export interface BeachDudeReefGeyser {
  id: number;
  x: number;
  groundY: number;
  width: number;
  maxHeight: number;
  riseProgress: number;
  life: number;
  maxLife: number;
}

export interface BeachDudeBarrelWave {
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

export interface BeachDudeCycloneVortex {
  ownerIsPlayer: boolean;
  x: number;
  groundY: number;
  radius: number;
  height: number;
  life: number;
  maxLife: number;
  spin: number;
}

export interface BeachDudeSolarBoardMeteor {
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  targetY: number;
  vy: number;
  dir: number;
  life: number;
  maxLife: number;
  impacted: boolean;
}

export function computeBeachDudePose(
  frame: number,
  state: string,
  angles: BeachDudeAngles
): BeachDudePose {
  const surfBob = Math.sin(frame * 0.14) * 3.0;
  let bodyLean = (angles.body || 0) * 0.013;
  let headTilt = (angles.head || 0) * 0.013;
  let fArmRaise = -0.35;
  let fArmExtend = 0.56;
  let bArmRaise = 0.38;
  let bArmExtend = 0.5;
  let legSpread = 0.3;
  let headbandWave = 1.0 + Math.sin(frame * 0.18) * 0.25;
  let boardMode: BeachDudePose['boardMode'] = 'back';
  let boardAngle = -0.45;
  let smearKind: BeachDudePose['smearKind'] = 'none';

  if (state === 'idle') {
    bodyLean = 0.06 + Math.sin(frame * 0.08) * 0.03;
    fArmRaise = -0.46 + Math.sin(frame * 0.11) * 0.09;
    bArmRaise = 0.42 + Math.cos(frame * 0.11) * 0.09;
    legSpread = 0.32;
    boardMode = 'back';
    boardAngle = -0.42 + Math.sin(frame * 0.08) * 0.04;
  } else if (state === 'run') {
    // Smooth surfer carve on floating ocean board!
    bodyLean = 0.22 + Math.sin(frame * 0.18) * 0.06;
    headTilt = -0.1;
    fArmRaise = -0.82 + Math.sin(frame * 0.2) * 0.18;
    bArmRaise = 0.72 - Math.sin(frame * 0.2) * 0.16;
    fArmExtend = 0.85;
    bArmExtend = 0.82;
    legSpread = 0.52;
    headbandWave = 1.6;
    boardMode = 'feet';
    boardAngle = Math.sin(frame * 0.16) * 0.08;
  } else if (state === 'dash') {
    bodyLean = 0.62;
    headTilt = -0.2;
    fArmRaise = -1.2;
    bArmRaise = 1.05;
    fArmExtend = 0.96;
    bArmExtend = 0.92;
    legSpread = 0.58;
    headbandWave = 2.0;
    boardMode = 'feet';
    boardAngle = -0.14;
    smearKind = 'barrel';
  } else if (state === 'punch_1') {
    const t = Math.min(1, frame / 7);
    bodyLean = -0.1 + t * 0.46;
    fArmRaise = -0.92 + t * 0.28;
    fArmExtend = 0.5 + t * 0.58;
    boardMode = 'back';
    smearKind = 'slash';
  } else if (state === 'punch_2') {
    const t = Math.min(1, frame / 8);
    bodyLean = -0.16 + t * 0.52;
    bArmRaise = -1.05 + t * 0.4;
    bArmExtend = 0.44 + t * 0.65;
    boardMode = 'back';
    smearKind = 'barrel';
  } else if (state === 'punch_3') {
    bodyLean = 0.34;
    fArmRaise = -0.4;
    bArmRaise = 0.82;
    legSpread = 0.76;
    boardMode = 'swing';
    boardAngle = 0.25;
    smearKind = 'slash';
  } else if (state === 'punch_4') {
    const slam = frame >= 6;
    bodyLean = slam ? 0.62 : -0.32;
    fArmRaise = slam ? 0.58 : -1.85;
    bArmRaise = slam ? 0.58 : -1.75;
    fArmExtend = 0.96;
    bArmExtend = 0.94;
    headbandWave = 1.65;
    boardMode = 'swing';
    boardAngle = slam ? 0.85 : -1.1;
    smearKind = 'slam';
  } else if (state === 'punch_5') {
    const crash = frame >= 6;
    bodyLean = crash ? 0.55 : -0.26;
    fArmRaise = crash ? -0.78 : -1.95;
    bArmRaise = crash ? -0.75 : -1.9;
    fArmExtend = 1.0;
    bArmExtend = 1.0;
    headbandWave = 1.9;
    boardMode = 'swing';
    boardAngle = crash ? 0.42 : -1.2;
    smearKind = 'barrel';
  } else if (state === 'uppercut') {
    const lift = frame >= 4;
    bodyLean = lift ? -0.22 : 0.28;
    headTilt = lift ? -0.24 : 0.1;
    fArmRaise = lift ? -2.25 : 0.45;
    fArmExtend = 0.96;
    headbandWave = 1.75;
    boardMode = 'swing';
    boardAngle = lift ? -0.95 : 0.35;
    smearKind = 'geyser';
  } else if (state === 'far_m1_beachdude') {
    bodyLean = 0.38;
    fArmRaise = -1.0;
    bArmRaise = 0.54;
    fArmExtend = 1.0;
    boardMode = 'feet';
    boardAngle = -0.18;
    smearKind = 'barrel';
  } else if (state === 'beachdude_ult1_surf') {
    bodyLean = 0.36;
    headTilt = -0.15;
    fArmRaise = -1.1;
    bArmRaise = 0.82;
    fArmExtend = 0.98;
    bArmExtend = 0.94;
    legSpread = 0.58;
    headbandWave = 2.15;
    boardMode = 'feet';
    boardAngle = -0.15;
    smearKind = 'barrel';
  } else if (state === 'beachdude_ult2_vortex') {
    bodyLean = -0.08;
    headTilt = -0.12;
    fArmRaise = -1.72 + Math.sin(frame * 0.42) * 0.26;
    bArmRaise = -1.62 - Math.sin(frame * 0.42) * 0.26;
    fArmExtend = 0.94;
    bArmExtend = 0.94;
    headbandWave = 2.2;
    boardMode = 'overhead';
    boardAngle = frame * 0.32;
    smearKind = 'barrel';
  } else if (state === 'beachdude_ult3_tsunami') {
    bodyLean = -0.16;
    headTilt = -0.22;
    fArmRaise = -2.0;
    bArmRaise = -1.92;
    fArmExtend = 0.96;
    bArmExtend = 0.96;
    headbandWave = 2.3;
    boardMode = 'overhead';
    boardAngle = -0.2;
    smearKind = 'geyser';
  } else if (state === 'beachdude_ult4_meteor') {
    bodyLean = 0.72;
    headTilt = -0.26;
    fArmRaise = -1.45;
    bArmRaise = 0.85;
    fArmExtend = 1.0;
    bArmExtend = 0.92;
    headbandWave = 2.4;
    boardMode = 'feet';
    boardAngle = 0.32;
    smearKind = 'meteor';
  } else if (state === 'KO') {
    bodyLean = -1.25;
    fArmRaise = 1.1;
    bArmRaise = 1.15;
    boardMode = 'back';
  }

  return {
    bodyLean,
    headTilt,
    surfBob,
    fArmRaise,
    fArmExtend,
    bArmRaise,
    bArmExtend,
    legSpread,
    headbandWave,
    boardMode,
    boardAngle,
    smearKind,
  };
}

export function stepBeachDudeWaveShots(
  shots: BeachDudeWaveShot[],
  ts: number,
  arenaWidth: number
): BeachDudeWaveShot[] {
  const next: BeachDudeWaveShot[] = [];
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    const life = s.life - 0.018 * ts;
    const x = s.x + s.vx * ts;
    const y = s.y + s.vy * ts;
    if (life > 0 && !s.hit && x > -110 && x < arenaWidth + 110) {
      next.push({ ...s, x, y, life, frame: s.frame + 1 });
    }
  }
  return next;
}

export function stepBeachDudeSplashBursts(
  bursts: BeachDudeSplashBurst[],
  ts: number
): BeachDudeSplashBurst[] {
  const next: BeachDudeSplashBurst[] = [];
  for (let i = 0; i < bursts.length; i++) {
    const b = bursts[i];
    const life = b.life - 0.052 * ts;
    if (life > 0) {
      const progress = 1 - life / b.maxLife;
      next.push({
        ...b,
        life,
        radius: b.maxRadius * (0.22 + 0.78 * progress),
        rotation: b.rotation + 0.065 * ts,
      });
    }
  }
  return next;
}

export function stepBeachDudeReefGeysers(
  geysers: BeachDudeReefGeyser[],
  ts: number
): BeachDudeReefGeyser[] {
  const next: BeachDudeReefGeyser[] = [];
  for (let i = 0; i < geysers.length; i++) {
    const g = geysers[i];
    const life = g.life - 0.032 * ts;
    if (life > 0) {
      next.push({
        ...g,
        life,
        riseProgress: Math.min(1, g.riseProgress + 0.19 * ts),
      });
    }
  }
  return next;
}

export function stepBeachDudeBarrelWave(
  wave: BeachDudeBarrelWave | null,
  ts: number,
  arenaWidth: number
): BeachDudeBarrelWave | null {
  if (!wave) return null;
  const life = wave.life - 1 * ts;
  const x = wave.x + wave.vx * ts;
  if (life <= 0 || x < -280 || x > arenaWidth + 280) {
    return null;
  }
  return {
    ...wave,
    x,
    life,
    frame: wave.frame + 1,
  };
}

export function stepBeachDudeCycloneVortex(
  vortex: BeachDudeCycloneVortex | null,
  ts: number
): BeachDudeCycloneVortex | null {
  if (!vortex) return null;
  const life = vortex.life - 1 * ts;
  if (life <= 0) return null;
  return {
    ...vortex,
    life,
    spin: vortex.spin + 0.25 * ts,
  };
}

export function stepBeachDudeSolarMeteor(
  meteor: BeachDudeSolarBoardMeteor | null,
  ts: number
): BeachDudeSolarBoardMeteor | null {
  if (!meteor) return null;
  const life = meteor.life - 1 * ts;
  if (life <= 0) return null;
  const nextY = meteor.impacted ? meteor.targetY : Math.min(meteor.targetY, meteor.y + meteor.vy * ts);
  return {
    ...meteor,
    y: nextY,
    life,
  };
}

function drawSurfboard(
  ctx: CanvasRenderingContext2D,
  length: number,
  width: number,
  accentColor: string = '#ff5e5b',
  isLowQuality = false
) {
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 10;
  }
  const halfLen = length * 0.5;
  const grad = ctx.createLinearGradient(-halfLen, 0, halfLen, 0);
  grad.addColorStop(0, '#06b6d4');
  grad.addColorStop(0.45, '#fde047');
  grad.addColorStop(1, accentColor);

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-halfLen, 0);
  ctx.quadraticCurveTo(-halfLen * 0.3, -width, halfLen * 0.55, -width * 0.72);
  ctx.quadraticCurveTo(halfLen * 1.05, 0, halfLen * 0.55, width * 0.72);
  ctx.quadraticCurveTo(-halfLen * 0.3, width, -halfLen, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp center racing stripe
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-halfLen * 0.75, 0);
  ctx.lineTo(halfLen * 0.78, 0);
  ctx.stroke();

  // Skeg fin underneath
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-halfLen * 0.55, width * 0.45);
  ctx.lineTo(-halfLen * 0.75, width * 1.45);
  ctx.lineTo(-halfLen * 0.35, width * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFullBeachDudeCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: BeachDudeAngles,
  isLowQuality = false
) {
  const pose = computeBeachDudePose(frame, state, angles);
  const hipX = 0;
  const hipY = pose.boardMode === 'feet' ? -50 + pose.surfBob : -44;

  ctx.save();
  ctx.translate(hipX, hipY);

  // Subtle sunlit turquoise surf halo
  if (!isLowQuality) {
    ctx.save();
    const auraAlpha = state.startsWith('beachdude_ult') ? 0.36 : 0.16;
    const auraGrad = ctx.createRadialGradient(0, -34, 8, 0, -34, 72);
    auraGrad.addColorStop(0, `rgba(253, 224, 71, ${auraAlpha * 0.8})`);
    auraGrad.addColorStop(0.55, `rgba(6, 182, 212, ${auraAlpha})`);
    auraGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -34, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // If riding surfboard on feet, draw cresting foam wake + board beneath feet
  if (pose.boardMode === 'feet') {
    ctx.save();
    ctx.translate(0, 44);
    ctx.rotate(pose.boardAngle);
    ctx.fillStyle = 'rgba(207, 250, 254, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-12, 6, 44, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSurfboard(ctx, 88, 10, '#ff5e5b', isLowQuality);
    ctx.restore();
  }

  ctx.rotate(pose.bodyLean);

  // Slung surfboard behind back when idle or punching close
  if (pose.boardMode === 'back') {
    ctx.save();
    ctx.translate(-8, -36);
    ctx.rotate(pose.boardAngle);
    drawSurfboard(ctx, 84, 10, '#ff5e5b', isLowQuality);
    ctx.restore();
  }

  // Flowing turquoise summer wind bandana tails
  {
    const w1 = Math.sin(frame * 0.24) * 9 * pose.headbandWave;
    const w2 = Math.cos(frame * 0.2) * 11 * pose.headbandWave;
    ctx.save();
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -82);
    ctx.quadraticCurveTo(-22 * pose.headbandWave, -80 + w1 * 0.5, -36 * pose.headbandWave, -72 + w2);
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-6, -79);
    ctx.quadraticCurveTo(-18 * pose.headbandWave, -74 + w2 * 0.4, -30 * pose.headbandWave, -65 + w1);
    ctx.stroke();
    ctx.restore();
  }

  // Back Arm (sun-tanned athletic arm + cyan surf wristband)
  {
    const bx1 = -4 + Math.sin(pose.bArmRaise) * 24 * pose.bArmExtend;
    const by1 = -54 + Math.cos(pose.bArmRaise) * 24 * pose.bArmExtend;
    const bx2 = bx1 + Math.sin(pose.bArmRaise + 0.3) * 22 * pose.bArmExtend;
    const by2 = by1 + Math.cos(pose.bArmRaise + 0.3) * 22 * pose.bArmExtend;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d97742';
    ctx.lineWidth = 9.2;
    ctx.beginPath();
    ctx.moveTo(-4, -54);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.stroke();

    // Cyan wristband
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx2 - (bx2 - bx1) * 0.22, by2 - (by2 - by1) * 0.22);
    ctx.lineTo(bx2, by2);
    ctx.stroke();

    ctx.fillStyle = '#e58e54';
    ctx.beginPath();
    ctx.arc(bx2, by2, 5.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Athletic Legs + Coral Hibiscus Boardshorts
  const drawLeg = (side: -1 | 1, spread: number) => {
    const legAngle = side * spread + (state === 'punch_3' && side === 1 ? -1.15 : 0);
    const kx = side * 5 + Math.sin(legAngle) * 22;
    const ky = 2 + Math.cos(legAngle) * 22;
    const fx = kx + Math.sin(legAngle - 0.14) * 22;
    const fy = ky + Math.cos(legAngle - 0.14) * 22;

    ctx.save();
    ctx.lineCap = 'round';
    // Lower sun-tanned leg
    ctx.strokeStyle = '#d97742';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Boardshorts thigh
    ctx.strokeStyle = side === 1 ? '#ff5e5b' : '#e11d48';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(side * 5, -4);
    ctx.lineTo(kx, ky);
    ctx.stroke();

    // Turquoise wave stripe on shorts
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(kx - 4, ky - 2);
    ctx.lineTo(kx + 4, ky - 2);
    ctx.stroke();

    // Ankle surf leash cuff on trailing foot
    if (side === -1) {
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fx - 2, fy - 4);
      ctx.lineTo(fx + 2, fy - 4);
      ctx.stroke();
    }

    // Bare foot / flip-flop sole
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(fx + 3, fy + 2, 7.2, 3.8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLeg(-1, pose.legSpread * 0.9);
  drawLeg(1, pose.legSpread * 1.15);

  // Sun-tanned Torso + Open Turquoise Beach Shirt Vest + Shell Necklace
  ctx.save();
  // Tanned chest
  ctx.fillStyle = '#e58e54';
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-13, -58);
  ctx.lineTo(13, -58);
  ctx.lineTo(9.5, -10);
  ctx.lineTo(-9.5, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Open tropical teal-turquoise surf vest flaps
  const vestGrad = ctx.createLinearGradient(-15, -60, 15, -10);
  vestGrad.addColorStop(0, '#06b6d4');
  vestGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = vestGrad;
  ctx.strokeStyle = '#cffafe';
  ctx.lineWidth = 1.8;

  // Left flap
  ctx.beginPath();
  ctx.moveTo(-14, -59);
  ctx.lineTo(-3, -59);
  ctx.lineTo(-5, -12);
  ctx.lineTo(-11, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right flap
  ctx.beginPath();
  ctx.moveTo(4, -59);
  ctx.lineTo(14, -59);
  ctx.lineTo(11, -12);
  ctx.lineTo(5, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing coral shell necklace
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(1, -55, 7, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(1, -48);
  ctx.lineTo(4, -43);
  ctx.lineTo(-2, -43);
  ctx.closePath();
  ctx.fill();

  // Boardshorts waistband
  ctx.fillStyle = '#ff5e5b';
  ctx.fillRect(-11, -14, 22, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-2, -13, 4, 4);
  ctx.restore();

  // Head + Spiky Sun-Bleached Blonde Hair + Neon Coral/Cyan Mirror Shades
  ctx.save();
  ctx.translate(2, -76);
  ctx.rotate(pose.headTilt);

  // Tanned head
  ctx.fillStyle = '#e58e54';
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Turquoise headband
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(-13.5, -8, 27, 4.5);

  // Spiky sun-bleached blonde surfer hair
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-13, -7);
  ctx.lineTo(-16, -16);
  ctx.lineTo(-7, -13);
  ctx.lineTo(-4, -24);
  ctx.lineTo(3, -15);
  ctx.lineTo(11, -23);
  ctx.lineTo(10, -12);
  ctx.lineTo(17, -14);
  ctx.lineTo(12, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mirror Sunglasses (neon coral frame + bright cyan reflection)
  ctx.fillStyle = '#ff5e5b';
  ctx.fillRect(-4, -3.5, 17, 6.2);
  const lensGrad = ctx.createLinearGradient(-3, -3, 12, 2);
  lensGrad.addColorStop(0, '#082f49');
  lensGrad.addColorStop(0.5, '#22d3ee');
  lensGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = lensGrad;
  ctx.fillRect(-2, -2.5, 6.5, 4.2);
  ctx.fillRect(5.8, -2.5, 6.5, 4.2);

  // Confident surfer grin
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(4, 4.5, 4.2, 0.15, Math.PI * 0.72);
  ctx.stroke();
  ctx.restore();

  // Surfboard swing / overhead mode
  if (pose.boardMode === 'swing' || pose.boardMode === 'overhead') {
    ctx.save();
    const bx = pose.boardMode === 'overhead' ? 0 : 28;
    const by = pose.boardMode === 'overhead' ? -104 : -48;
    ctx.translate(bx, by);
    ctx.rotate(pose.boardAngle);
    drawSurfboard(ctx, 88, 10.5, '#ff5e5b', isLowQuality);
    ctx.restore();
  }

  // Front Arm
  {
    const fx1 = 5 + Math.sin(pose.fArmRaise) * 24 * pose.fArmExtend;
    const fy1 = -54 + Math.cos(pose.fArmRaise) * 24 * pose.fArmExtend;
    const fx2 = fx1 + Math.sin(pose.fArmRaise + 0.25) * 23 * pose.fArmExtend;
    const fy2 = fy1 + Math.cos(pose.fArmRaise + 0.25) * 23 * pose.fArmExtend;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#e58e54';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(5, -54);
    ctx.lineTo(fx1, fy1);
    ctx.lineTo(fx2, fy2);
    ctx.stroke();

    // Coral + cyan surf cuff
    ctx.strokeStyle = '#ff5e5b';
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(fx2 - (fx2 - fx1) * 0.24, fy2 - (fy2 - fy1) * 0.24);
    ctx.lineTo(fx2, fy2);
    ctx.stroke();

    ctx.fillStyle = '#f4a261';
    ctx.beginPath();
    ctx.arc(fx2, fy2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Motion smear wave arc on swings
  if (pose.smearKind !== 'none' && !isLowQuality) {
    ctx.save();
    ctx.strokeStyle = pose.smearKind === 'meteor' ? '#fde047' : '#67e8f9';
    ctx.lineWidth = pose.smearKind === 'slam' ? 7 : 4.5;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(22, -46, 44, -1.1, 0.9);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(26, -46, 48, -0.8, 0.7);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawBeachDudeWorldVfx(
  ctx: CanvasRenderingContext2D,
  params: {
    waveShots: BeachDudeWaveShot[];
    splashBursts: BeachDudeSplashBurst[];
    geysers: BeachDudeReefGeyser[];
    barrelWave: BeachDudeBarrelWave | null;
    cycloneVortex: BeachDudeCycloneVortex | null;
    solarMeteor: BeachDudeSolarBoardMeteor | null;
    animFrame: number;
    isLowQuality?: boolean;
  }
) {
  const {
    waveShots,
    splashBursts,
    geysers,
    barrelWave,
    cycloneVortex,
    solarMeteor,
    isLowQuality = false,
  } = params;

  // 1. Far M1 Barrel Wave Projectiles
  for (let i = 0; i < waveShots.length; i++) {
    const s = waveShots[i];
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.scale(s.dir, 1);
    const alpha = Math.max(0.25, Math.min(1, s.life));
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 14;
    }

    // Curling turquoise wave crescent
    const grad = ctx.createLinearGradient(-22, -24, 24, 24);
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(0.55, '#06b6d4');
    grad.addColorStop(1, '#cffafe');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-18, 22);
    ctx.quadraticCurveTo(6, 26, 22, 4);
    ctx.quadraticCurveTo(28, -22, 2, -26);
    ctx.quadraticCurveTo(-8, -24, -4, -12);
    ctx.quadraticCurveTo(8, -10, 4, 8);
    ctx.closePath();
    ctx.fill();

    // Seafoam highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(10, -18, 5, 0, Math.PI * 2);
    ctx.arc(2, -22, 3.5, 0, Math.PI * 2);
    ctx.arc(18, -8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Reef Geysers (Uppercut & Tsunami pillars)
  for (let i = 0; i < geysers.length; i++) {
    const g = geysers[i];
    const h = g.maxHeight * g.riseProgress;
    const alpha = Math.max(0, Math.min(1, g.life / g.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 18;
    }
    const grad = ctx.createLinearGradient(g.x, g.groundY - h, g.x, g.groundY);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, '#67e8f9');
    grad.addColorStop(0.75, '#06b6d4');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(g.x - g.width * 0.55, g.groundY);
    ctx.quadraticCurveTo(g.x - g.width * 0.3, g.groundY - h * 0.55, g.x, g.groundY - h);
    ctx.quadraticCurveTo(g.x + g.width * 0.3, g.groundY - h * 0.55, g.x + g.width * 0.55, g.groundY);
    ctx.closePath();
    ctx.fill();

    // Foam crown at geyser crest
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(g.x, g.groundY - h + 6, g.width * 0.38, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Ult 1 Hang-Ten Barrel Wave
  if (barrelWave) {
    const alpha = Math.max(0, Math.min(1, barrelWave.life / barrelWave.maxLife + 0.25));
    ctx.save();
    ctx.translate(barrelWave.x, barrelWave.groundY);
    ctx.scale(barrelWave.dir, 1);
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 22;
    }
    const w = barrelWave.width;
    const h = barrelWave.height;
    const waveGrad = ctx.createLinearGradient(-w * 0.5, -h, w * 0.5, 0);
    waveGrad.addColorStop(0, '#0369a1');
    waveGrad.addColorStop(0.55, '#06b6d4');
    waveGrad.addColorStop(0.85, '#67e8f9');
    waveGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = waveGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.6, 0);
    ctx.quadraticCurveTo(-w * 0.35, -h * 0.85, w * 0.22, -h);
    ctx.bezierCurveTo(w * 0.58, -h, w * 0.65, -h * 0.32, w * 0.16, -h * 0.42);
    ctx.bezierCurveTo(w * 0.34, -h * 0.18, w * 0.22, 0, w * 0.5, 0);
    ctx.closePath();
    ctx.fill();

    // Seafoam crest dots
    ctx.fillStyle = '#ffffff';
    for (let d = 0; d < 6; d++) {
      const ang = barrelWave.frame * 0.15 + d * 0.6;
      ctx.beginPath();
      ctx.arc(w * 0.2 + Math.cos(ang) * 18, -h * 0.72 + Math.sin(ang) * 12, 5 + (d % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Ult 2 Tropical Cyclone Whirlpool
  if (cycloneVortex) {
    const alpha = Math.max(0, Math.min(1, cycloneVortex.life / cycloneVortex.maxLife + 0.2));
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let ring = 0; ring < 5; ring++) {
      const yOff = (ring / 4) * cycloneVortex.height;
      const r = cycloneVortex.radius * (0.45 + ring * 0.2);
      ctx.strokeStyle = ring % 2 === 0 ? '#67e8f9' : '#fde047';
      ctx.lineWidth = 4 - ring * 0.4;
      ctx.beginPath();
      ctx.ellipse(
        cycloneVortex.x + Math.sin(cycloneVortex.spin + ring) * 8,
        cycloneVortex.groundY - 24 - yOff,
        r,
        r * 0.28,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Ult 4 Solar Surfboard Meteor
  if (solarMeteor) {
    ctx.save();
    ctx.translate(solarMeteor.x, solarMeteor.y);
    ctx.scale(solarMeteor.dir, 1);
    ctx.rotate(solarMeteor.impacted ? 0.15 : 0.72);
    if (!isLowQuality) {
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 28;
    }
    // Blazing solar wave aura around giant surfboard
    const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 90);
    aura.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    aura.addColorStop(0.4, 'rgba(253, 224, 71, 0.65)');
    aura.addColorStop(0.75, 'rgba(255, 94, 91, 0.4)');
    aura.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 90, 0, Math.PI * 2);
    ctx.fill();

    drawSurfboard(ctx, 150, 20, '#fbbf24', isLowQuality);
    ctx.restore();
  }

  // 6. Splash Droplet Bursts
  for (let i = 0; i < splashBursts.length; i++) {
    const b = splashBursts[i];
    const alpha = Math.max(0, b.life / b.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = b.primaryColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let d = 0; d < b.droplets; d++) {
      const ang = b.rotation + (d / Math.max(1, b.droplets)) * Math.PI * 2;
      const dx = b.x + Math.cos(ang) * b.radius;
      const dy = b.y + Math.sin(ang) * b.radius;
      ctx.fillStyle = d % 2 === 0 ? '#ffffff' : b.secondaryColor;
      ctx.beginPath();
      ctx.arc(dx, dy, 4.2 * alpha + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
