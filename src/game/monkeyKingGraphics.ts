/**
 * Visual graphics, airborne Ruyi Jingu Bang spinning/hand-catch physics,
 * Nimbus cloud puffs, Phoenix-Feather Crown, and staff trick choreography for Monkey King.
 */

export const MONKEYKING_SCALE = 1.04;
export const MONKEYKING_FAR_M1_COOLDOWN_FRAMES = 96; // 1.6s at 60fps

export interface MonkeyAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export type MonkeyAerialStaffPhase =
  | 'tossed_up'
  | 'spinning_orbit'
  | 'boomerang_far'
  | 'sky_pillar'
  | 'descending_catch';

export interface MonkeyAerialStaff {
  id: number;
  ownerIsPlayer: boolean;
  phase: MonkeyAerialStaffPhase;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spinSpeed: number;
  length: number;
  thickness: number;
  age: number;
  maxHoverAge: number;
  returnAge: number;
  dir: number;
  hasHit: boolean;
  damageReaction: string;
  isGiant: boolean;
  handReachProgress: number;
}

export interface MonkeyCatchRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  isCatchFlash?: boolean;
}

export interface MonkeyCloudPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  life: number;
  maxLife: number;
}

export interface StepAerialStaffResult {
  active: boolean;
  caught: boolean;
  hitTriggered: boolean;
  staff: MonkeyAerialStaff;
}

export function createMonkeyAerialStaff(params: {
  id: number;
  ownerIsPlayer: boolean;
  phase: MonkeyAerialStaffPhase;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle?: number;
  spinSpeed?: number;
  length?: number;
  thickness?: number;
  maxHoverAge?: number;
  returnAge?: number;
  dir: number;
  damageReaction?: string;
  isGiant?: boolean;
}): MonkeyAerialStaff {
  return {
    id: params.id,
    ownerIsPlayer: params.ownerIsPlayer,
    phase: params.phase,
    x: params.x,
    y: params.y,
    vx: params.vx,
    vy: params.vy,
    angle: params.angle ?? 0,
    spinSpeed: params.spinSpeed ?? 0.34,
    length: params.length ?? 116,
    thickness: params.thickness ?? 7,
    age: 0,
    maxHoverAge: params.maxHoverAge ?? 26,
    returnAge: params.returnAge ?? 22,
    dir: params.dir,
    hasHit: false,
    damageReaction: params.damageReaction ?? 'monkey_far_toss',
    isGiant: Boolean(params.isGiant),
    handReachProgress: 0,
  };
}

export function stepMonkeyAerialStaffState(
  staff: MonkeyAerialStaff,
  ownerHandX: number,
  ownerHandY: number,
  oppX: number,
  oppY: number,
  ts: number = 1
): StepAerialStaffResult {
  const next: MonkeyAerialStaff = { ...staff };
  next.age += ts;
  next.angle += next.spinSpeed * ts;

  let hitTriggered = false;

  if (next.phase === 'tossed_up') {
    next.x += next.vx * ts;
    next.y += next.vy * ts;
    next.vy += 0.38 * ts;
    next.handReachProgress = Math.min(0.65, next.age / Math.max(1, next.maxHoverAge));
    if (next.age >= next.maxHoverAge || next.vy >= 1.8) {
      next.phase = 'descending_catch';
    }
    return { active: true, caught: false, hitTriggered: false, staff: next };
  }

  if (next.phase === 'spinning_orbit') {
    // Hover & whirl above opponent before arcing back into Monkey King's hand
    const hoverX = oppX + Math.cos(next.age * 0.22) * 18;
    const hoverY = oppY - 92 + Math.sin(next.age * 0.28) * 14;
    next.x += (hoverX - next.x) * Math.min(1, 0.24 * ts);
    next.y += (hoverY - next.y) * Math.min(1, 0.24 * ts);
    if (!next.hasHit && next.age >= 6 && Math.hypot(oppX - next.x, oppY - 68 - next.y) < 110) {
      next.hasHit = true;
      hitTriggered = true;
    }
    next.handReachProgress = Math.min(0.75, next.age / Math.max(1, next.maxHoverAge));
    if (next.age >= next.maxHoverAge) {
      next.phase = 'descending_catch';
    }
    return { active: true, caught: false, hitTriggered, staff: next };
  }

  if (next.phase === 'boomerang_far') {
    next.x += next.vx * ts;
    next.y += next.vy * ts;
    next.vy += 0.14 * ts;
    const distToOpp = Math.hypot(oppX - next.x, (oppY - 66) - next.y);
    if (!next.hasHit && distToOpp < 86) {
      next.hasHit = true;
      hitTriggered = true;
    }
    next.handReachProgress = next.age > next.returnAge * 0.55 ? 0.5 : 0.15;
    if (next.age >= next.returnAge || (next.hasHit && next.age >= 10)) {
      next.phase = 'descending_catch';
    }
    return { active: true, caught: false, hitTriggered, staff: next };
  }

  if (next.phase === 'sky_pillar') {
    const hoverY = Math.min(ownerHandY - 145, oppY - 155);
    const targetX = ownerHandX * 0.55 + oppX * 0.45;
    next.x += (targetX - next.x) * Math.min(1, 0.16 * ts);
    next.y += (hoverY - next.y) * Math.min(1, 0.16 * ts);
    next.handReachProgress = Math.min(0.85, next.age / Math.max(1, next.maxHoverAge));
    if (next.age >= next.maxHoverAge) {
      next.phase = 'descending_catch';
    }
    return { active: true, caught: false, hitTriggered: false, staff: next };
  }

  // phase === 'descending_catch': arc down directly into Monkey King's raised catching hand!
  const dx = ownerHandX - next.x;
  const dy = ownerHandY - next.y;
  const dist = Math.hypot(dx, dy);
  next.handReachProgress = Math.min(1, Math.max(0.45, 1 - dist / 240));

  if (dist < 28 || next.age >= next.maxHoverAge + 95) {
    next.x = ownerHandX;
    next.y = ownerHandY;
    next.handReachProgress = 1;
    return { active: false, caught: true, hitTriggered: false, staff: next };
  }

  const speed = Math.min(28, Math.max(14, dist * 0.22));
  next.vx = (dx / Math.max(1, dist)) * speed;
  next.vy = (dy / Math.max(1, dist)) * speed;
  next.x += next.vx * ts;
  next.y += next.vy * ts;
  return { active: true, caught: false, hitTriggered: false, staff: next };
}

export function computeMonkeyHandCatchReachPose(
  baseAngles: MonkeyAngles,
  reachProgress: number
): MonkeyAngles {
  const t = Math.max(0, Math.min(1, reachProgress));
  // Smoothly raises the catching arm (rArm) overhead toward the descending spinning staff
  const targetRArm0 = -156;
  const targetRArm1 = -16;
  const targetLArm0 = 28;
  const targetLArm1 = -52;
  return {
    head: baseAngles.head * (1 - t) + (-18) * t,
    body: baseAngles.body * (1 - t) + (-6) * t,
    lArm: [
      baseAngles.lArm[0] * (1 - t) + targetLArm0 * t,
      baseAngles.lArm[1] * (1 - t) + targetLArm1 * t,
    ],
    rArm: [
      baseAngles.rArm[0] * (1 - t) + targetRArm0 * t,
      baseAngles.rArm[1] * (1 - t) + targetRArm1 * t,
    ],
    lLeg: baseAngles.lLeg,
    rLeg: baseAngles.rLeg,
  };
}

function getJointPos(sx: number, sy: number, angles: [number, number], l1: number, l2: number) {
  const a1 = (angles[0] * Math.PI) / 180;
  const a2 = ((angles[0] + angles[1]) * Math.PI) / 180;
  const elbowX = sx + Math.sin(a1) * l1;
  const elbowY = sy + Math.cos(a1) * l1;
  const handX = elbowX + Math.sin(a2) * l2;
  const handY = elbowY + Math.cos(a2) * l2;
  return { elbowX, elbowY, handX, handY, a1, a2 };
}

/**
 * Draws the ornate Ruyi Jingu Bang (Crimson-lacquered shaft with engraved gold caps & motion blur arcs).
 */
export function drawRuyiJinguBang(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angle: number,
  length: number = 114,
  thickness: number = 6.5,
  spinBlurAlpha: number = 0,
  isLowQuality: boolean = false,
  isGiant: boolean = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const halfLen = length * 0.5;
  const capLen = Math.max(14, length * 0.14);

  if (spinBlurAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.65, spinBlurAlpha);
    ctx.strokeStyle = isGiant ? '#fef08a' : '#fbbf24';
    ctx.lineWidth = Math.max(2, thickness * 0.48);
    ctx.beginPath();
    ctx.arc(0, 0, halfLen * 0.92, -0.85, 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, halfLen * 0.92, Math.PI - 0.85, Math.PI + 0.85);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.lineWidth = Math.max(1.5, thickness * 0.35);
    ctx.beginPath();
    ctx.arc(0, 0, halfLen * 0.72, 0.35, 2.0);
    ctx.stroke();
    ctx.restore();
  }

  if (!isLowQuality) {
    ctx.shadowColor = isGiant ? '#facc15' : '#f59e0b';
    ctx.shadowBlur = isGiant ? 18 : 10;
  }

  // Crimson lacquered center shaft
  const shaftGrad = ctx.createLinearGradient(-halfLen, -thickness, halfLen, thickness);
  shaftGrad.addColorStop(0, '#991b1b');
  shaftGrad.addColorStop(0.5, '#dc2626');
  shaftGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.roundRect(-halfLen + capLen * 0.7, -thickness * 0.5, length - capLen * 1.4, thickness, 2);
  ctx.fill();

  // Center grip band
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-5, -thickness * 0.56, 10, thickness * 1.12);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-1.5, -thickness * 0.62, 3, thickness * 1.24);

  // Specular highlight along crimson shaft
  ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
  ctx.fillRect(-halfLen + capLen, -thickness * 0.35, length - capLen * 2, thickness * 0.28);

  // Twin Imperial Golden End-Caps with engraved collar rings
  for (const side of [-1, 1]) {
    const capX = side === -1 ? -halfLen : halfLen - capLen;
    const collarX = side === -1 ? -halfLen + capLen - 3 : halfLen - capLen;
    const endGrad = ctx.createLinearGradient(capX, -thickness, capX + capLen, thickness);
    endGrad.addColorStop(0, '#b45309');
    endGrad.addColorStop(0.45, '#fef08a');
    endGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = endGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(capX, -thickness * 0.66, capLen, thickness * 1.32, 2.5);
    ctx.fill();
    ctx.stroke();

    // Raised ornate collar ring
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(collarX, -thickness * 0.78, 3.5, thickness * 1.56);
  }

  ctx.restore();
}

/**
 * Draws Monkey King's signature silhouette:
 * - Agile curving monkey tail
 * - Crimson & imperial-gold martial tunic + tiger-pelt waist sash
 * - Golden Phoenix-Feather Crown with twin long sweeping red-gold plumes
 * - Held Ruyi Jingu Bang staff (hidden when tossed spinning into the air!)
 */
export function drawMonkeyKingGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: MonkeyAngles,
  state: string = 'idle',
  animFrame: number = 0,
  hideHeldStaff: boolean = false,
  isLowQuality: boolean = false
) {
  ctx.save();
  const bRad = (angles.body * Math.PI) / 180;
  const hRad = ((angles.head + angles.body) * Math.PI) / 180;
  const isUlt = state.startsWith('monkey_ult');

  // 1. Agile Articulated Monkey Tail curving behind hip
  ctx.save();
  const tailWave = Math.sin(animFrame * 0.14) * 7;
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -3);
  ctx.bezierCurveTo(-24, -12 + tailWave * 0.4, -38, -32 + tailWave, -30, -48 + tailWave * 0.8);
  ctx.stroke();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, -48 + tailWave * 0.8);
  ctx.quadraticCurveTo(-25, -55 + tailWave * 0.6, -21, -50 + tailWave * 0.5);
  ctx.stroke();
  ctx.restore();

  // 2. Crimson & Gold Martial Tunic + Tiger-Pelt Waist Sash
  ctx.save();
  ctx.translate(torsoX * 0.54, torsoY * 0.54);
  ctx.rotate(bRad);

  if (!isLowQuality) {
    ctx.shadowColor = isUlt ? '#facc15' : '#f59e0b';
    ctx.shadowBlur = isUlt ? 14 : 6;
  }

  // Crimson tunic chest plate with gold trim
  ctx.fillStyle = '#991b1b';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-8.5, -18, 17, 30, 5);
  ctx.fill();
  ctx.stroke();

  // Golden cloud-scroll chest clasp & pauldron arcs
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, -13, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-8, -16, 6, Math.PI * 0.9, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, -16, 6, -Math.PI * 0.85, Math.PI * 0.1);
  ctx.stroke();

  // Tiger-pelt waist sash with flowing crimson ribbons
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.roundRect(-9.5, 11, 19, 8.5, 2.5);
  ctx.fill();
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 1.6;
  for (const sx of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.moveTo(sx, 12);
    ctx.lineTo(sx - 2, 18.5);
    ctx.stroke();
  }

  const sashSway = Math.sin(animFrame * 0.16) * 5;
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-7, 17);
  ctx.quadraticCurveTo(-18, 25 + sashSway * 0.5, -24, 34 + sashSway);
  ctx.stroke();
  ctx.restore();

  // 3. Golden Shin Wraps / Cloud Boots
  const lLeg = getJointPos(0, 0, angles.lLeg, 35, 35);
  const rLeg = getJointPos(0, 0, angles.rLeg, 35, 35);
  for (const leg of [lLeg, rLeg]) {
    ctx.save();
    ctx.translate(leg.handX, leg.handY);
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-5.5, -4, 13, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 4. Phoenix-Feather Golden Circlet Crown & Twin Sweeping Plumes
  ctx.save();
  ctx.translate(hX, hY);
  ctx.rotate(hRad);

  // Fiery Great Sage Eyes
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(8.5, -3.5, 4, 2.1, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Golden Headband Circlet (Jingu)
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-14.5, -7);
  ctx.quadraticCurveTo(0, -12, 14.5, -7);
  ctx.stroke();

  // Crown centerpiece jewel
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(2, -16, 8, 7, 2);
  ctx.fill();
  ctx.stroke();

  // Twin Long Phoenix Plumes streaming dramatically backward
  const plumeWave = Math.sin(animFrame * 0.14) * 5;
  for (const [offsetY, lenScale] of [[-13, 1], [-15, 0.88]] as const) {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(2, offsetY);
    ctx.bezierCurveTo(
      -16 * lenScale,
      offsetY - 22 + plumeWave * 0.4,
      -42 * lenScale,
      offsetY - 14 + plumeWave,
      -58 * lenScale,
      offsetY - 26 + plumeWave * 1.2
    );
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-42 * lenScale, offsetY - 14 + plumeWave);
    ctx.lineTo(-58 * lenScale, offsetY - 26 + plumeWave * 1.2);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Held Ruyi Jingu Bang (hidden cleanly while spinning overhead for hand catch!)
  const lArm = getJointPos(torsoX, torsoY, angles.lArm, 28, 28);
  const rArm = getJointPos(torsoX, torsoY, angles.rArm, 28, 28);

  // Crimson & gold wrist bracers on both hands (makes catching hand pop visually!)
  for (const arm of [lArm, rArm]) {
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(arm.handX, arm.handY, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (!hideHeldStaff) {
    let staffCx = rArm.handX;
    let staffCy = rArm.handY;
    let staffAngle = Math.atan2(Math.cos(rArm.a2), Math.sin(rArm.a2)) - Math.PI * 0.35;
    let staffLen = 114;
    let staffThick = 6.5;
    let spinBlur = 0;

    if (state === 'punch_1') {
      staffAngle = animFrame * 0.42;
      spinBlur = 0.45;
    } else if (state === 'punch_3') {
      // Freshly caught spin finish!
      staffAngle = animFrame * 0.28;
      spinBlur = 0.5;
    } else if (state === 'punch_4') {
      // Extending golden slam!
      staffAngle = 0.12;
      staffLen = 152;
      staffThick = 8.5;
      staffCx = rArm.handX + 26;
      spinBlur = 0.35;
    } else if (state === 'uppercut') {
      staffAngle = animFrame * 0.55;
      spinBlur = 0.6;
    } else if (state === 'monkey_ult1_catch_slam' || state === 'monkey_ult2_smash') {
      staffLen = 178;
      staffThick = 11;
      staffCx = rArm.handX + 24;
      staffAngle = -0.18;
      spinBlur = 0.55;
    } else if (state === 'monkey_ult3_cataclysm') {
      staffLen = 215;
      staffThick = 14;
      staffCx = rArm.handX + 18;
      staffAngle = 0.45;
      spinBlur = 0.6;
    } else if (state === 'idle') {
      // Resting martial diagonal over shoulder / front guard
      staffAngle = -0.45 + Math.sin(animFrame * 0.06) * 0.05;
    } else if (state === 'run' || state === 'dash') {
      staffAngle = -0.25;
    }

    drawRuyiJinguBang(ctx, staffCx, staffCy, staffAngle, staffLen, staffThick, spinBlur, isLowQuality, staffLen > 160);
  }

  ctx.restore();
}

/**
 * Renders the detached spinning airborne Ruyi Jingu Bang + catch target glint when descending toward Monkey King's hand.
 */
export function drawMonkeyAerialStaff(
  ctx: CanvasRenderingContext2D,
  staff: MonkeyAerialStaff,
  isLowQuality: boolean = false
) {
  ctx.save();
  // Golden spin orbit ring around the airborne staff
  ctx.strokeStyle = staff.phase === 'descending_catch' ? 'rgba(254, 240, 138, 0.75)' : 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = staff.isGiant ? 3.5 : 2.2;
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = staff.isGiant ? 20 : 12;
  }
  ctx.beginPath();
  ctx.arc(staff.x, staff.y, staff.length * 0.48, staff.angle, staff.angle + Math.PI * 1.45);
  ctx.stroke();

  drawRuyiJinguBang(
    ctx,
    staff.x,
    staff.y,
    staff.angle,
    staff.length,
    staff.thickness,
    0.62,
    isLowQuality,
    staff.isGiant
  );
  ctx.restore();
}

export function drawMonkeyCatchRingsAndClouds(
  ctx: CanvasRenderingContext2D,
  rings: MonkeyCatchRing[],
  clouds: MonkeyCloudPuff[],
  isLowQuality: boolean = false
) {
  // Nimbus Cloud Puffs
  for (const c of clouds) {
    const alpha = Math.max(0, c.life / c.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    if (!isLowQuality) {
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = '#fef9c3';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.4;
    for (const [ox, oy, r] of [
      [-14, 2, 10],
      [0, -4, 14],
      [15, 2, 10],
      [0, 5, 11],
    ] as const) {
      ctx.beginPath();
      ctx.arc(c.x + ox * c.scale, c.y + oy * c.scale, r * c.scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Golden Hand-Catch & Impact Rings
  for (const r of rings) {
    const t = Math.max(0, r.life / r.maxLife);
    ctx.save();
    ctx.globalAlpha = t * 0.9;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = r.isCatchFlash ? 3.5 : 4.5;
    if (!isLowQuality) {
      ctx.shadowColor = r.color;
      ctx.shadowBlur = r.isCatchFlash ? 16 : 12;
    }
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.stroke();
    if (r.isCatchFlash) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
