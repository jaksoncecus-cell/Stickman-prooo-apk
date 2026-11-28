/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const NOVA_SCALE = 1.14;
export const NOVA_MAX_HP = 1250;
export const NOVA_COMBO_MAX_HITS = 5;
export const NOVA_COMBO_WINDOW_FRAMES = 75;
export const NOVA_FAR_M1_COOLDOWN_FRAMES = 78; // 1.3s at 60fps

export interface NovaAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface NovaPose {
  bodyLean: number;
  headTilt: number;
  floatBob: number;
  fArmRaise: number;
  fArmExtend: number;
  bArmRaise: number;
  bArmExtend: number;
  legSpread: number;
  capeBillow: number;
  eyeFlare: number;
  angerLevel: number;
  smearKind: 'none' | 'hook' | 'cleave' | 'slam' | 'uppercut' | 'beam' | 'supernova';
}

export interface NovaStarBolt {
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

export interface NovaStarEyeBeam {
  ownerIsPlayer: boolean;
  eyeX: number;
  eyeY: number;
  targetX: number;
  targetY: number;
  dir: number;
  life: number;
  maxLife: number;
  frame: number;
}

export interface NovaStarBurst {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  primaryColor: string;
  secondaryColor: string;
  points: number;
  rotation: number;
}

export interface NovaStarfallPillar {
  id: number;
  x: number;
  y: number;
  groundY: number;
  width: number;
  life: number;
  maxLife: number;
  fallProgress: number;
}

export function computeNovaHoverY(
  floorY: number,
  animFrame: number,
  state: string
): { hoverOffset: number; targetY: number } {
  const groundedStates = ['hit_launch', 'roll', 'getup', 'wall_slide', 'wall_slam', 'stunned', 'KO'];
  if (groundedStates.includes(state)) {
    return { hoverOffset: 0, targetY: floorY };
  }

  let hoverOffset = 34 + Math.sin(animFrame * 0.1) * 6;
  if (state === 'nova_ult2_laser' || state === 'nova_ult3_starfall') {
    hoverOffset = 155 + Math.sin(animFrame * 0.15) * 6;
  } else if (state === 'nova_ult1_blitz') {
    hoverOffset = 64 + Math.sin(animFrame * 0.25) * 8;
  } else if (state === 'nova_ult2_dive' || state === 'nova_ult3_crush') {
    hoverOffset = 22;
  } else if (state === 'run' || state === 'dash') {
    hoverOffset = 38 + Math.sin(animFrame * 0.18) * 4;
  } else if (state === 'uppercut') {
    hoverOffset = 74 + Math.sin(animFrame * 0.22) * 4;
  }

  return { hoverOffset, targetY: floorY - hoverOffset };
}

export function computeNovaPose(
  frame: number,
  state: string,
  angles: NovaAngles
): NovaPose {
  const floatBob = Math.sin(frame * 0.1) * 4;
  let bodyLean = (angles.body || 0) * 0.013;
  let headTilt = (angles.head || 0) * 0.013;
  let fArmRaise = -0.3;
  let fArmExtend = 0.55;
  let bArmRaise = 0.25;
  let bArmExtend = 0.45;
  let legSpread = 0.18;
  let capeBillow = 1.0 + Math.sin(frame * 0.16) * 0.18;
  let eyeFlare = 0.8 + 0.2 * Math.sin(frame * 0.2);
  let angerLevel = 1.0;
  let smearKind: NovaPose['smearKind'] = 'none';

  if (state === 'idle') {
    bodyLean = 0.14 + Math.sin(frame * 0.08) * 0.04;
    fArmRaise = -0.45 + Math.sin(frame * 0.1) * 0.08;
    bArmRaise = 0.42;
    fArmExtend = 0.52;
    bArmExtend = 0.42;
    legSpread = 0.22;
  } else if (state === 'run') {
    // Supergirl aerodynamic forward flight glide!
    bodyLean = 0.58;
    headTilt = -0.22;
    fArmRaise = -1.25;
    bArmRaise = 0.65;
    fArmExtend = 0.92;
    bArmExtend = 0.82;
    legSpread = 0.14;
    capeBillow = 1.55;
    eyeFlare = 1.15;
  } else if (state === 'dash') {
    bodyLean = 0.85;
    headTilt = -0.35;
    fArmRaise = -1.55;
    bArmRaise = -1.45;
    fArmExtend = 1.0;
    bArmExtend = 0.95;
    capeBillow = 1.95;
    eyeFlare = 1.35;
  } else if (state === 'punch_1') {
    const t = Math.min(1, frame / 7);
    bodyLean = -0.18 + t * 0.56;
    fArmRaise = -0.95 + t * 0.35;
    fArmExtend = 0.4 + t * 0.65;
    eyeFlare = 1.3;
    angerLevel = 1.25;
    smearKind = 'hook';
  } else if (state === 'punch_2') {
    const t = Math.min(1, frame / 8);
    bodyLean = -0.25 + t * 0.64;
    bArmRaise = -1.1 + t * 0.5;
    bArmExtend = 0.35 + t * 0.7;
    eyeFlare = 1.35;
    angerLevel = 1.3;
    smearKind = 'cleave';
  } else if (state === 'punch_3') {
    bodyLean = 0.42;
    fArmRaise = -0.4;
    bArmRaise = 0.7;
    legSpread = 0.65;
    eyeFlare = 1.4;
    angerLevel = 1.35;
    smearKind = 'hook';
  } else if (state === 'punch_4') {
    const slam = frame >= 6;
    bodyLean = slam ? 0.74 : -0.38;
    fArmRaise = slam ? 0.68 : -1.85;
    bArmRaise = slam ? 0.68 : -1.8;
    fArmExtend = 0.96;
    bArmExtend = 0.96;
    capeBillow = 1.5;
    eyeFlare = 1.5;
    angerLevel = 1.45;
    smearKind = 'slam';
  } else if (state === 'punch_5') {
    const burst = frame >= 6;
    bodyLean = burst ? 0.55 : -0.32;
    fArmRaise = burst ? -0.9 : 0.4;
    bArmRaise = burst ? -0.9 : 0.4;
    fArmExtend = 1.0;
    bArmExtend = 1.0;
    capeBillow = 1.85;
    eyeFlare = 1.85;
    angerLevel = 1.65;
    smearKind = 'supernova';
  } else if (state === 'uppercut') {
    const lift = frame >= 4;
    bodyLean = lift ? -0.26 : 0.32;
    headTilt = lift ? -0.3 : 0.1;
    fArmRaise = lift ? -2.25 : 0.5;
    fArmExtend = 0.98;
    capeBillow = 1.65;
    eyeFlare = 1.55;
    angerLevel = 1.45;
    smearKind = 'uppercut';
  } else if (state === 'far_m1_nova') {
    bodyLean = 0.36;
    fArmRaise = -1.05;
    bArmRaise = 0.5;
    fArmExtend = 1.0;
    eyeFlare = 1.65;
    angerLevel = 1.45;
    smearKind = 'beam';
  } else if (state === 'nova_ult1_blitz') {
    bodyLean = 0.76;
    headTilt = -0.28;
    fArmRaise = -1.55;
    bArmRaise = 0.55;
    fArmExtend = 1.0;
    capeBillow = 2.0;
    eyeFlare = 2.0;
    angerLevel = 1.8;
    smearKind = 'supernova';
  } else if (state === 'nova_ult2_laser' || state === 'nova_ult3_starfall') {
    bodyLean = -0.14;
    headTilt = 0.14;
    fArmRaise = -1.75;
    bArmRaise = -1.65;
    fArmExtend = 0.85;
    bArmExtend = 0.85;
    capeBillow = 1.9;
    eyeFlare = 2.3;
    angerLevel = 2.0;
    smearKind = 'beam';
  } else if (state === 'nova_ult2_dive' || state === 'nova_ult3_crush') {
    bodyLean = 1.02;
    headTilt = -0.35;
    fArmRaise = -1.8;
    bArmRaise = 0.45;
    fArmExtend = 1.0;
    capeBillow = 2.1;
    eyeFlare = 2.1;
    angerLevel = 2.0;
    smearKind = 'slam';
  } else if (state === 'KO') {
    bodyLean = -1.25;
    fArmRaise = 1.1;
    bArmRaise = 1.15;
    eyeFlare = 0.15;
  }

  return {
    bodyLean,
    headTilt,
    floatBob,
    fArmRaise,
    fArmExtend,
    bArmRaise,
    bArmExtend,
    legSpread,
    capeBillow,
    eyeFlare,
    angerLevel,
    smearKind,
  };
}

export function stepNovaStarBolts(
  bolts: NovaStarBolt[],
  ts: number,
  arenaWidth: number
): NovaStarBolt[] {
  const next: NovaStarBolt[] = [];
  for (let i = 0; i < bolts.length; i++) {
    const b = bolts[i];
    const life = b.life - 0.02 * ts;
    const x = b.x + b.vx * ts;
    const y = b.y + b.vy * ts;
    if (life > 0 && !b.hit && x > -80 && x < arenaWidth + 80) {
      next.push({ ...b, x, y, life });
    }
  }
  return next;
}

export function stepNovaStarBursts(bursts: NovaStarBurst[], ts: number): NovaStarBurst[] {
  const next: NovaStarBurst[] = [];
  for (let i = 0; i < bursts.length; i++) {
    const b = bursts[i];
    const life = b.life - 0.06 * ts;
    if (life > 0) {
      const progress = 1 - life / b.maxLife;
      next.push({
        ...b,
        life,
        radius: b.maxRadius * (0.25 + 0.75 * progress),
        rotation: b.rotation + 0.07 * ts,
      });
    }
  }
  return next;
}

export function stepNovaStarfallPillars(
  pillars: NovaStarfallPillar[],
  ts: number
): NovaStarfallPillar[] {
  const next: NovaStarfallPillar[] = [];
  for (let i = 0; i < pillars.length; i++) {
    const p = pillars[i];
    const life = p.life - 0.036 * ts;
    if (life > 0) {
      next.push({
        ...p,
        life,
        fallProgress: Math.min(1, p.fallProgress + 0.16 * ts),
      });
    }
  }
  return next;
}

export function drawNovaHoverShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  floorOffsetY: number,
  hoverHeight: number,
  animFrame: number,
  isBurstActive = false,
  isLowQuality = false
) {
  ctx.save();
  ctx.translate(x, floorOffsetY);
  const pulse = 0.85 + Math.sin(animFrame * 0.16) * 0.15;
  const radiusX = Math.max(18, 34 - hoverHeight * 0.07) * pulse;
  const radiusY = Math.max(5, 8.5 - hoverHeight * 0.016);

  if (!isLowQuality) {
    ctx.shadowColor = isBurstActive ? '#f472b6' : '#fde047';
    ctx.shadowBlur = isBurstActive ? 20 : 12;
  }

  ctx.fillStyle = isBurstActive
    ? 'rgba(253, 224, 71, 0.34)'
    : 'rgba(250, 204, 21, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isBurstActive
    ? 'rgba(244, 114, 182, 0.85)'
    : 'rgba(254, 240, 138, 0.65)';
  ctx.lineWidth = isBurstActive ? 2.4 : 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX * 1.12, radiusY * 1.12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFourOrEightPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 4,
  rotation = 0
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rotation + (i * Math.PI) / points;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawFullNovaCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: NovaAngles,
  isLowQuality = false
) {
  const pose = computeNovaPose(frame, state, angles);
  const hipX = 0;
  const hipY = -46 + pose.floatBob * 0.4;

  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(pose.bodyLean);

  // Subtle ambient starlight aura (skipped in low/potato mode)
  if (!isLowQuality) {
    ctx.save();
    const auraAlpha = state.startsWith('nova_ult') ? 0.34 : 0.16;
    const auraGrad = ctx.createRadialGradient(0, -34, 8, 0, -34, 72);
    auraGrad.addColorStop(0, `rgba(254, 249, 195, ${auraAlpha})`);
    auraGrad.addColorStop(0.55, `rgba(244, 114, 182, ${auraAlpha * 0.7})`);
    auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -34, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 1. Flowing Supergirl-style Radiant Starlight Cape (bright gold & hot rose trim)
  {
    const w1 = Math.sin(frame * 0.2) * 9 * pose.capeBillow;
    const w2 = Math.cos(frame * 0.16) * 12 * pose.capeBillow;
    const capeLen = 68 + pose.capeBillow * 14;
    const capeSpread = 34 + pose.capeBillow * 16;

    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#f472b6';
      ctx.shadowBlur = 14;
    }
    const capeGrad = ctx.createLinearGradient(-10, -66, -capeSpread - 18, 22);
    capeGrad.addColorStop(0, '#fef08a');
    capeGrad.addColorStop(0.55, '#fbbf24');
    capeGrad.addColorStop(1, '#ec4899');
    ctx.fillStyle = capeGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-6, -64);
    ctx.bezierCurveTo(
      -26 * pose.capeBillow,
      -42 + w1 * 0.4,
      -capeSpread - 12,
      -12 + w2,
      -capeSpread - 18,
      capeLen - 48 + w1
    );
    ctx.quadraticCurveTo(
      -capeSpread * 0.55,
      capeLen - 34 + w2,
      -6,
      capeLen - 44 + w1 * 0.5
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright starlight sheen stripe on cape
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -56);
    ctx.quadraticCurveTo(-capeSpread * 0.62, -16 + w1 * 0.5, -capeSpread - 10, capeLen - 52 + w1);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Back Arm (Golden gauntlet + white sleeve)
  {
    const bx1 = -4 + Math.sin(pose.bArmRaise) * 24 * pose.bArmExtend;
    const by1 = -56 + Math.cos(pose.bArmRaise) * 24 * pose.bArmExtend;
    const bx2 = bx1 + Math.sin(pose.bArmRaise + 0.32) * 22 * pose.bArmExtend;
    const by2 = by1 + Math.cos(pose.bArmRaise + 0.32) * 22 * pose.bArmExtend;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(-4, -56);
    ctx.lineTo(bx1, by1);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(bx2, by2, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 3. Floating Legs & Heroic Supergirl Skirt/Belt + Golden-White Boots
  const drawLeg = (side: -1 | 1, spread: number) => {
    const legAngle = side * spread + (state === 'punch_3' && side === 1 ? -1.15 : 0);
    const kx = side * 5 + Math.sin(legAngle) * 24;
    const ky = 2 + Math.cos(legAngle) * 24;
    const fx = kx + Math.sin(legAngle - 0.18) * 24;
    const fy = ky + Math.cos(legAngle - 0.18) * 24;

    ctx.save();
    ctx.lineCap = 'round';
    // Thigh (luminous pearl-white suit)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(side * 5, 0);
    ctx.lineTo(kx, ky);
    ctx.stroke();

    // Knee-high heroic golden-magenta boot
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Boot cuff trim
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(kx - 5, ky + 1);
    ctx.lineTo(kx + 5, ky + 1);
    ctx.stroke();

    // Boot tip
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(fx + 3, fy + 2, 7.5, 4.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLeg(-1, pose.legSpread * 0.9);
  drawLeg(1, pose.legSpread * 1.15);

  // 4. Sculpted Bright Heroic Suit Torso + Supergirl Waist Belt & Skirt Flare
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 12;
  }
  const torsoGrad = ctx.createLinearGradient(-14, -64, 14, 4);
  torsoGrad.addColorStop(0, '#ffffff');
  torsoGrad.addColorStop(0.55, '#fef9c3');
  torsoGrad.addColorStop(1, '#f8fafc');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.4;

  // Athletic tapered torso
  ctx.beginPath();
  ctx.moveTo(-14, -62);
  ctx.lineTo(14, -62);
  ctx.lineTo(10, -14);
  ctx.lineTo(-10, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Supergirl-inspired angled crimson-magenta heroic skirt flare at waist
  const skirtGrad = ctx.createLinearGradient(-14, -15, 16, 4);
  skirtGrad.addColorStop(0, '#ec4899');
  skirtGrad.addColorStop(1, '#fb7185');
  ctx.fillStyle = skirtGrad;
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-11, -15);
  ctx.lineTo(11, -15);
  ctx.lineTo(16, 2);
  ctx.lineTo(-15, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden starlight utility belt
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-11, -18, 22, 5.5);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(1, -15.2, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Blazing Starlight Chest Emblem (Diamond Shield + 8-point Star)
  ctx.fillStyle = '#ec4899';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(2, -56);
  ctx.lineTo(12, -46);
  ctx.lineTo(2, -33);
  ctx.lineTo(-8, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  drawFourOrEightPointStar(ctx, 2, -45, 7.5, 2.8, 4, frame * 0.04);
  ctx.fill();
  ctx.restore();

  // 5. Head, Flowing Anti-Gravity Blonde-White Hair & ANGRY BRUTAL Face!
  ctx.save();
  ctx.translate(2, -79);
  ctx.rotate(pose.headTilt);

  // Back flowing anti-gravity luminous hair strands
  ctx.save();
  const hairWave = Math.sin(frame * 0.18) * 5;
  const hairGrad = ctx.createLinearGradient(-22, -18, 6, 18);
  hairGrad.addColorStop(0, '#ffffff');
  hairGrad.addColorStop(0.55, '#fde047');
  hairGrad.addColorStop(1, '#f472b6');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.quadraticCurveTo(-24, -18 + hairWave * 0.4, -30, -2 + hairWave);
  ctx.quadraticCurveTo(-20, 6 + hairWave * 0.6, -24, 16 - hairWave * 0.4);
  ctx.quadraticCurveTo(-8, 12, -2, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Head circle (bright luminous pearl-white/pale gold skin-aura)
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 10 * pose.eyeFlare;
  }
  ctx.fillStyle = '#fffbeb';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bright radiant headband / swept top hair lock
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(-13, -6);
  ctx.quadraticCurveTo(-4, -20, 13, -10);
  ctx.quadraticCurveTo(2, -11, -13, -6);
  ctx.fill();

  // Cyan/Pink star tiara crest on forehead
  ctx.fillStyle = '#38bdf8';
  drawFourOrEightPointStar(ctx, 7, -11, 4.8, 1.8, 4, 0);
  ctx.fill();

  // ANGRY BRUTAL GLOWING EYES (intense golden-white + hot magenta fury!)
  if (!isLowQuality) {
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 12 * pose.eyeFlare;
  }
  // Sharp angular glowing eyes
  ctx.fillStyle = pose.eyeFlare > 1.5 ? '#ffffff' : '#fde047';
  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(12, -7);
  ctx.lineTo(10, -1);
  ctx.lineTo(3, -1);
  ctx.closePath();
  ctx.fill();

  // Hot pink/red iris core glow
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(8.5, -3.8, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Steeply furrowed ANGRY V-BROW!
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#9f1239';
  ctx.lineWidth = 3.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -10.5);
  ctx.lineTo(12.5, -5.8);
  ctx.stroke();

  // Brutal snarling mouth / clenched grit
  ctx.strokeStyle = '#881337';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  if (pose.angerLevel >= 1.3) {
    // Open brutal battle snarl
    ctx.fillStyle = '#4c0519';
    ctx.moveTo(3, 5.5);
    ctx.lineTo(11.5, 4);
    ctx.lineTo(10.5, 8.5);
    ctx.lineTo(3.5, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sharp clenched teeth line
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(4.2, 6.2);
    ctx.lineTo(10.8, 5.8);
    ctx.stroke();
  } else {
    // Fierce scowl grimace
    ctx.moveTo(3.5, 6.8);
    ctx.lineTo(8, 5.2);
    ctx.lineTo(11.5, 6.2);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();

  // 6. Front Arm (Radiant gauntlet + energized starlight fist)
  {
    const fx1 = 5 + Math.sin(pose.fArmRaise) * 25 * pose.fArmExtend;
    const fy1 = -56 + Math.cos(pose.fArmRaise) * 25 * pose.fArmExtend;
    const fx2 = fx1 + Math.sin(pose.fArmRaise + 0.24) * 23 * pose.fArmExtend;
    const fy2 = fy1 + Math.cos(pose.fArmRaise + 0.24) * 23 * pose.fArmExtend;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(5, -56);
    ctx.lineTo(fx1, fy1);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(fx1, fy1);
    ctx.lineTo(fx2, fy2);
    ctx.stroke();

    // Glowing starlight fist flare
    if (!isLowQuality) {
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = state.startsWith('punch') || state.startsWith('nova_') ? 18 : 9;
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(fx2, fy2, state.startsWith('punch') ? 8 : 6.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Attack motion smear arc
    if (pose.smearKind !== 'none' && !isLowQuality) {
      ctx.strokeStyle = pose.smearKind === 'beam' || pose.smearKind === 'supernova' ? '#f472b6' : '#fef08a';
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      if (pose.smearKind === 'uppercut') {
        ctx.arc(fx2 - 6, fy2 + 12, 26, -Math.PI * 0.85, Math.PI * 0.15);
      } else {
        ctx.arc(fx2 - 12, fy2, 24, -0.9, 0.9);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Orbiting miniature bright star-sparks when floating & not low quality
  if (!isLowQuality) {
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const sa = frame * 0.09 + (s * Math.PI * 2) / 3;
      const sx = Math.cos(sa) * 30;
      const sy = -42 + Math.sin(sa * 1.3) * 26;
      ctx.fillStyle = s % 2 === 0 ? '#fef08a' : '#f472b6';
      drawFourOrEightPointStar(ctx, sx, sy, 4.5, 1.6, 4, frame * 0.1);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawNovaWorldVfx(
  ctx: CanvasRenderingContext2D,
  params: {
    bolts: NovaStarBolt[];
    eyeBeam: NovaStarEyeBeam | null;
    bursts: NovaStarBurst[];
    starfallPillars: NovaStarfallPillar[];
    animFrame: number;
    isLowQuality: boolean;
  }
) {
  const { bolts, eyeBeam, bursts, starfallPillars, animFrame, isLowQuality } = params;

  // 1. Starfall Cataclysm Beams (Ult 3)
  for (let i = 0; i < starfallPillars.length; i++) {
    const p = starfallPillars[i];
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    const topY = p.groundY - 560;
    const beamBottom = topY + (p.groundY - topY) * p.fallProgress;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#f472b6';
      ctx.shadowBlur = 24;
    }

    const grad = ctx.createLinearGradient(p.x - p.width, 0, p.x + p.width, 0);
    grad.addColorStop(0, 'rgba(244, 114, 182, 0)');
    grad.addColorStop(0.25, '#f472b6');
    grad.addColorStop(0.5, '#ffffff');
    grad.addColorStop(0.75, '#fde047');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(p.x - p.width / 2, topY, p.width, beamBottom - topY);

    // Core beam
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(p.x - p.width * 0.16, topY, p.width * 0.32, beamBottom - topY);

    // Star head at impact tip
    ctx.fillStyle = '#fef08a';
    drawFourOrEightPointStar(ctx, p.x, beamBottom, p.width * 0.72, p.width * 0.25, 4, animFrame * 0.2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Supergirl Starlight Eye-Laser Beam (Ult 2)
  if (eyeBeam) {
    const alpha = Math.max(0, Math.min(1, eyeBeam.life / eyeBeam.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#f472b6';
      ctx.shadowBlur = 26;
    }

    // Dual golden-magenta beams from both angry eyes
    [-3, 3].forEach((offset, idx) => {
      ctx.strokeStyle = idx === 0 ? '#fde047' : '#f472b6';
      ctx.lineWidth = 14 + Math.sin(animFrame * 0.7) * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(eyeBeam.eyeX, eyeBeam.eyeY + offset);
      ctx.lineTo(eyeBeam.targetX, eyeBeam.targetY + offset);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(eyeBeam.eyeX, eyeBeam.eyeY + offset);
      ctx.lineTo(eyeBeam.targetX, eyeBeam.targetY + offset);
      ctx.stroke();
    });

    // Blazing impact star at target
    ctx.fillStyle = '#ffffff';
    drawFourOrEightPointStar(ctx, eyeBeam.targetX, eyeBeam.targetY, 32, 10, 8, animFrame * 0.25);
    ctx.fill();
    ctx.restore();
  }

  // 3. Far M1 Starlight Blinding Bolts
  for (let i = 0; i < bolts.length; i++) {
    const b = bolts[i];
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 18;
    }

    // Trailing bright lance tail
    const tailGrad = ctx.createLinearGradient(b.x, b.y, b.x - b.dir * 64, b.y);
    tailGrad.addColorStop(0, '#ffffff');
    tailGrad.addColorStop(0.45, '#fde047');
    tailGrad.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.strokeStyle = tailGrad;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - b.dir * 64, b.y);
    ctx.stroke();

    // Bright rotating 4-point star head
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2;
    drawFourOrEightPointStar(ctx, b.x, b.y, b.radius * 1.15, b.radius * 0.36, 4, animFrame * 0.22);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 4. Radial Starlight Nova Bursts
  for (let i = 0; i < bursts.length; i++) {
    const b = bursts[i];
    const alpha = Math.max(0, b.life / b.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = b.secondaryColor;
      ctx.shadowBlur = 22;
    }

    ctx.strokeStyle = b.primaryColor;
    ctx.lineWidth = 5 * alpha + 1;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = b.secondaryColor;
    ctx.globalAlpha = alpha * 0.55;
    drawFourOrEightPointStar(ctx, b.x, b.y, b.radius * 0.9, b.radius * 0.26, b.points, b.rotation);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = alpha * 0.8;
    drawFourOrEightPointStar(ctx, b.x, b.y, b.radius * 0.55, b.radius * 0.14, b.points, -b.rotation);
    ctx.fill();
    ctx.restore();
  }
}
