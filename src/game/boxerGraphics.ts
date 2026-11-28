/**
 * Procedural Canvas2D graphics & pure VFX steppers for Boxer
 * Heavyweight boxer with anatomical crimson-gold boxing gloves, crisp punch cones,
 * leg-swing wall-throw Boxing Combo (Ult 1), Championship Slugger Bat Beatdown (Ult 2),
 * and Boxing Madness Golden-Crimson Champion Transformation (Ult 3).
 */

export const BOXER_SCALE = 1.18;
export const BOXER_MADNESS_SCALE = 1.28;
export const BOXER_MADNESS_DURATION_FRAMES = 480; // 8 seconds at 60fps

export interface BoxerShockwave {
  id: number;
  owner: 'p1' | 'p2';
  x: number;
  y: number;
  vx: number;
  dir: number;
  life: number;
  maxLife: number;
  radius: number;
  hit: boolean;
  isMadness: boolean;
  damageType: 'boxer_air_cannon' | 'boxer_madness_wave';
}

export interface BoxerBatSwingArc {
  x: number;
  y: number;
  dir: number;
  angle: number;
  life: number;
  maxLife: number;
  radius: number;
  isHomerun: boolean;
}

export interface BoxerRingBurst {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export function stepBoxerShockwaveState(
  wave: BoxerShockwave,
  ts: number,
  arenaWidth: number
): BoxerShockwave & { active: boolean } {
  const nextX = wave.x + wave.vx * ts;
  const nextLife = wave.life - 0.028 * ts;
  const inBounds = nextX > 36 && nextX < arenaWidth - 36;
  return {
    ...wave,
    x: nextX,
    life: nextLife,
    active: !wave.hit && nextLife > 0 && inBounds,
  };
}

export function computeBoxerLegSwingPoint(
  centerX: number,
  centerY: number,
  angle: number,
  radiusX = 76,
  radiusY = 24
): { x: number; y: number } {
  return {
    x: centerX + Math.cos(angle) * radiusX,
    y: centerY - 34 + Math.sin(angle) * radiusY,
  };
}

export interface BoxerGearOptions {
  headX: number;
  headY: number;
  hipX: number;
  hipY: number;
  shoulderX: number;
  shoulderY: number;
  lHandX: number;
  lHandY: number;
  lElbowX: number;
  lElbowY: number;
  rHandX: number;
  rHandY: number;
  rElbowX: number;
  rElbowY: number;
  dir: number;
  animFrame: number;
  state: string;
  isMadness: boolean;
  isBatActive: boolean;
  batSwingAngle?: number;
  isLowQuality?: boolean;
}

function drawBoxingGlove(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  forearmAngle: number,
  radius: number,
  isMadness: boolean,
  isFront: boolean,
  isPunchExtending: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  // forearmAngle points from elbow -> hand (so +X in rotated frame is punch/knuckle direction!)
  ctx.rotate(forearmAngle);

  // If punch is extending forward, draw crisp speed-streak cone behind knuckles
  if (isPunchExtending) {
    ctx.save();
    const streakGrad = ctx.createLinearGradient(-radius * 2.8, 0, radius * 0.8, 0);
    streakGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    streakGrad.addColorStop(0.55, isMadness ? 'rgba(253, 224, 71, 0.48)' : 'rgba(249, 115, 22, 0.42)');
    streakGrad.addColorStop(1, 'rgba(255, 255, 255, 0.65)');
    ctx.fillStyle = streakGrad;
    ctx.beginPath();
    ctx.moveTo(-radius * 2.8, -radius * 0.45);
    ctx.lineTo(radius * 0.6, -radius * 0.88);
    ctx.lineTo(radius * 0.6, radius * 0.88);
    ctx.lineTo(-radius * 2.8, radius * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 1. White taped wrist wrap cuff sitting BACK on the forearm (-X toward elbow)
  ctx.fillStyle = isMadness ? '#fef08a' : '#f8fafc';
  ctx.strokeStyle = isMadness ? '#f97316' : '#64748b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-radius * 1.15, -radius * 0.5, radius * 0.58, radius * 1.0, 3);
  ctx.fill();
  ctx.stroke();

  // Wrist Velcro strap accent band
  ctx.fillStyle = isMadness ? '#ef4444' : '#fbbf24';
  ctx.fillRect(-radius * 0.96, -radius * 0.44, radius * 0.24, radius * 0.88);

  // 2. Main Heavy Padded Leather Glove Dome protruding FORWARD (+X away from elbow)
  const grad = ctx.createRadialGradient(
    radius * 0.35,
    -radius * 0.24,
    radius * 0.14,
    radius * 0.12,
    0,
    radius * 1.18
  );
  if (isMadness) {
    grad.addColorStop(0, '#fef9c3');
    grad.addColorStop(0.45, '#f97316');
    grad.addColorStop(1, '#991b1b');
  } else if (isFront) {
    grad.addColorStop(0, '#fb7185');
    grad.addColorStop(0.42, '#dc2626');
    grad.addColorStop(1, '#7f1d1d');
  } else {
    grad.addColorStop(0, '#ef4444');
    grad.addColorStop(0.45, '#b91c1c');
    grad.addColorStop(1, '#450a0a');
  }

  ctx.fillStyle = grad;
  ctx.strokeStyle = isMadness ? '#fde047' : '#fca5a5';
  ctx.lineWidth = isMadness ? 2.4 : 1.8;
  ctx.beginPath();
  // Glove base connects at -0.58*radius and swells into a heavy rounded knuckle dome at +1.15*radius
  ctx.ellipse(radius * 0.24, 0, radius * 0.94, radius * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3. Thumb tuck tucked on the INNER/UPPER side near the cuff (never sticking backwards)
  ctx.fillStyle = isMadness ? '#ea580c' : '#991b1b';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.12, -radius * 0.58, radius * 0.42, radius * 0.25, 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4. Knuckle crease & leather gloss highlight on the striking face (+X)
  ctx.strokeStyle = isMadness ? 'rgba(255,255,255,0.65)' : 'rgba(127, 29, 29, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(radius * 0.56, 0, radius * 0.52, -0.75, 0.75);
  ctx.stroke();

  ctx.fillStyle = isMadness ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.48)';
  ctx.beginPath();
  ctx.ellipse(radius * 0.54, -radius * 0.22, radius * 0.34, radius * 0.16, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSluggerBat(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  swingAngle: number,
  isMadness: boolean
) {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(swingAngle);

  // Knob + Black taped handle grip
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-4.5, 4, 9, 5, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-3, -12, 6, 18);

  // Heavy Louisville-style Slugger Bat barrel
  const batGrad = ctx.createLinearGradient(-8, -72, 8, -4);
  if (isMadness) {
    batGrad.addColorStop(0, '#fef08a');
    batGrad.addColorStop(0.5, '#f97316');
    batGrad.addColorStop(1, '#dc2626');
  } else {
    batGrad.addColorStop(0, '#fbbf24');
    batGrad.addColorStop(0.32, '#d97706');
    batGrad.addColorStop(0.85, '#78350f');
    batGrad.addColorStop(1, '#451a03');
  }

  ctx.fillStyle = batGrad;
  ctx.strokeStyle = isMadness ? '#ffffff' : '#fef08a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2.8, -8);
  ctx.lineTo(-8.5, -64);
  ctx.quadraticCurveTo(0, -75, 8.5, -64);
  ctx.lineTo(2.8, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy golden championship rings on barrel
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-7.2, -52);
  ctx.lineTo(7.2, -52);
  ctx.moveTo(-6.2, -40);
  ctx.lineTo(6.2, -40);
  ctx.stroke();

  // Impact glint at barrel crown
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.arc(0, -61, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawBoxerGear(ctx: CanvasRenderingContext2D, opts: BoxerGearOptions) {
  const {
    headX,
    headY,
    hipX,
    hipY,
    shoulderX,
    shoulderY,
    lHandX,
    lHandY,
    lElbowX,
    lElbowY,
    rHandX,
    rHandY,
    rElbowX,
    rElbowY,
    dir,
    animFrame,
    state,
    isMadness,
    isBatActive,
    batSwingAngle = 0,
    isLowQuality = false,
  } = opts;

  ctx.save();

  // 1. Boxing Madness Transformation Aura Flames & Rising Champion Energy
  if (isMadness) {
    if (!isLowQuality) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 24;
    }
    const pulse = 1 + Math.sin(animFrame * 0.25) * 0.08;
    const auraGrad = ctx.createRadialGradient(
      shoulderX,
      shoulderY + 12,
      8,
      shoulderX,
      shoulderY + 12,
      58 * pulse
    );
    auraGrad.addColorStop(0, 'rgba(254, 240, 138, 0.44)');
    auraGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.28)');
    auraGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(shoulderX, shoulderY + 12, 58 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Jagged rising golden-crimson champion aura arcs around torso
    ctx.strokeStyle = animFrame % 4 < 2 ? '#fde047' : '#ef4444';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const offsetY = (animFrame * 2.4 + i * 18) % 62;
      const ax = hipX + side * (16 + Math.sin(animFrame * 0.2 + i) * 7);
      const ay = hipY - offsetY;
      ctx.beginPath();
      ctx.moveTo(ax, ay + 12);
      ctx.lineTo(ax + side * 6, ay + 4);
      ctx.lineTo(ax - side * 3, ay - 6);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // 2. Championship Trunks Belt & Gold Buckle
  ctx.save();
  ctx.translate(hipX, hipY - 2);
  ctx.fillStyle = isMadness ? '#991b1b' : '#dc2626';
  ctx.strokeStyle = isMadness ? '#fef08a' : '#facc15';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-14, -5, 28, 11, 3);
  ctx.fill();
  ctx.stroke();

  // Center championship belt plate
  ctx.fillStyle = isMadness ? '#fef08a' : '#facc15';
  ctx.beginPath();
  ctx.ellipse(dir * 2, 0.5, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Headband + Trailing Crimson Ribbons + Focused Eyes
  ctx.save();
  ctx.translate(headX, headY);
  const wave1 = Math.sin(animFrame * 0.22) * 4;
  const wave2 = Math.cos(animFrame * 0.18) * 5;
  ctx.strokeStyle = isMadness ? '#fde047' : '#ef4444';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-dir * 10, -4);
  ctx.quadraticCurveTo(-dir * 21, -5 + wave1, -dir * 30, 1 + wave2);
  ctx.stroke();

  // Forehead band
  ctx.fillStyle = isMadness ? '#f97316' : '#dc2626';
  ctx.strokeStyle = isMadness ? '#fef08a' : '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-12, -8, 24, 5.5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Fierce eyes (blazing gold in Boxing Madness!)
  ctx.fillStyle = isMadness ? '#fef08a' : '#ffffff';
  if (isMadness && !isLowQuality) {
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 10;
  }
  ctx.beginPath();
  ctx.moveTo(dir * 2, -2);
  ctx.lineTo(dir * 10, -4.5);
  ctx.lineTo(dir * 9, 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();

  // 4. Championship Slugger Bat (if Ult 2 Beatdown active)
  if (isBatActive) {
    drawSluggerBat(ctx, rHandX, rHandY, batSwingAngle, isMadness);
  }

  // 5. Heavy Padded Boxing Gloves on BOTH Hands (aligned strictly elbow -> hand!)
  const lAngle = Math.atan2(lHandY - lElbowY, lHandX - lElbowX);
  const rAngle = Math.atan2(rHandY - rElbowY, rHandX - rElbowX);
  const isPowerSwing =
    state.startsWith('punch') ||
    state === 'uppercut' ||
    state === 'far_m1_boxer' ||
    state.startsWith('boxer_ult');
  const gloveRadius = isMadness ? 15 : isPowerSwing ? 13.5 : 12;

  // Detect active extension of lead (left) or rear (right) punching glove for punch trail streaks
  const lPunchExtending =
    (state === 'punch_1' || state === 'punch_2' || state === 'boxer_ult1_combo') &&
    lHandX > shoulderX + 24;
  const rPunchExtending =
    (state === 'punch_3' ||
      state === 'punch_4' ||
      state === 'uppercut' ||
      state === 'far_m1_boxer' ||
      state === 'boxer_ult1_combo') &&
    (rHandX > shoulderX + 24 || (state === 'uppercut' && rHandY < shoulderY - 12));

  drawBoxingGlove(ctx, lHandX, lHandY, lAngle, gloveRadius, isMadness, false, lPunchExtending);
  drawBoxingGlove(ctx, rHandX, rHandY, rAngle, gloveRadius + 0.8, isMadness, true, rPunchExtending);

  ctx.restore();
}

export function drawBoxerShockwaves(
  ctx: CanvasRenderingContext2D,
  waves: BoxerShockwave[],
  animFrame: number,
  isLowQuality = false
) {
  for (const w of waves) {
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.scale(w.dir, 1);

    if (!isLowQuality) {
      ctx.shadowColor = w.isMadness ? '#fde047' : '#ef4444';
      ctx.shadowBlur = w.isMadness ? 24 : 16;
    }

    // Sonic pressure rings trailing behind shockwave fist
    for (let r = 0; r < 2; r++) {
      ctx.strokeStyle = r === 0 ? (w.isMadness ? '#fef08a' : '#fbbf24') : '#ef4444';
      ctx.lineWidth = 3 - r;
      ctx.beginPath();
      ctx.ellipse(-10 - r * 12, 0, 8, w.radius * (0.95 - r * 0.2), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Blazing flying boxing-glove shockwave fist
    const gloveGrad = ctx.createRadialGradient(4, -4, 3, 0, 0, w.radius * 0.9);
    gloveGrad.addColorStop(0, '#ffffff');
    gloveGrad.addColorStop(0.4, w.isMadness ? '#fde047' : '#f97316');
    gloveGrad.addColorStop(1, '#dc2626');
    ctx.fillStyle = gloveGrad;
    ctx.beginPath();
    ctx.ellipse(2, 0, w.radius * 0.9, w.radius * 0.72, Math.sin(animFrame * 0.3) * 0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export function drawBoxerBatArcs(
  ctx: CanvasRenderingContext2D,
  arcs: BoxerBatSwingArc[],
  isLowQuality = false
) {
  for (const arc of arcs) {
    const t = Math.max(0, arc.life / arc.maxLife);
    ctx.save();
    ctx.translate(arc.x, arc.y);
    ctx.scale(arc.dir, 1);
    ctx.globalAlpha = t;

    if (!isLowQuality) {
      ctx.shadowColor = arc.isHomerun ? '#fde047' : '#ef4444';
      ctx.shadowBlur = arc.isHomerun ? 26 : 16;
    }

    ctx.strokeStyle = arc.isHomerun ? '#fef08a' : '#f97316';
    ctx.lineWidth = (arc.isHomerun ? 16 : 10) * t;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius, arc.angle - 1.1, arc.angle + 1.0);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = (arc.isHomerun ? 6 : 3.5) * t;
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius * 0.94, arc.angle - 0.85, arc.angle + 0.8);
    ctx.stroke();

    ctx.restore();
  }
}

export function drawBoxerRingBursts(
  ctx: CanvasRenderingContext2D,
  rings: BoxerRingBurst[],
  isLowQuality = false
) {
  for (const r of rings) {
    const t = Math.max(0, r.life / r.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 4 * t + 1.5;
    if (!isLowQuality) {
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
