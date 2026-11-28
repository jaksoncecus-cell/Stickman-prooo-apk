/**
 * Visual graphics, Kryptonian suit gear, dynamic billowing cape,
 * levitation anti-gravity shadow/aura, and 3-Ultimate VFX for Superman (Man of Steel).
 */

export interface SupermanHeatVision {
  eyeX: number;
  eyeY: number;
  targetX: number;
  targetY: number;
  dir: number;
  life: number;
  maxLife: number;
  frame: number;
  sweepProgress: number;
}

export interface SupermanArcticBreath {
  mouthX: number;
  mouthY: number;
  targetX: number;
  groundY: number;
  dir: number;
  life: number;
  maxLife: number;
  iceBlockActive: boolean;
  iceLife: number;
  shattered: boolean;
}

export interface SupermanSolarNova {
  x: number;
  y: number;
  groundY: number;
  phase: 'ascend' | 'blitz' | 'nova';
  life: number;
  maxLife: number;
  radius: number;
  blitzLines: Array<{ x1: number; y1: number; x2: number; y2: number; life: number }>;
}

export interface SupermanSonicCone {
  x: number;
  y: number;
  dir: number;
  life: number;
  maxLife: number;
  scale: number;
  color: string;
}

function getLimbJoints(
  sx: number,
  sy: number,
  angles: [number, number],
  l1: number,
  l2: number
) {
  const a1 = (angles[0] * Math.PI) / 180;
  const a2 = ((angles[0] + angles[1]) * Math.PI) / 180;
  const elbowX = sx + Math.sin(a1) * l1;
  const elbowY = sy + Math.cos(a1) * l1;
  const endX = elbowX + Math.sin(a2) * l2;
  const endY = elbowY + Math.cos(a2) * l2;
  return { elbowX, elbowY, endX, endY, a1, a2 };
}

/**
 * Draws anti-gravity hover shadow & subtle golden-blue solar air ripples on the floor beneath Superman.
 */
export function drawSupermanHoverShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  floorY: number,
  hoverHeight: number,
  animFrame: number,
  isSolarCharged: boolean = false
) {
  ctx.save();
  const pulse = Math.sin(animFrame * 0.14) * 4;
  const baseRadius = Math.max(18, 34 - hoverHeight * 0.12) + pulse * 0.4;

  // Ground shadow directly below floating body
  ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
  ctx.beginPath();
  ctx.ellipse(x, floorY + 72, baseRadius, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Anti-gravity pressure ring
  ctx.strokeStyle = isSolarCharged ? 'rgba(250, 204, 21, 0.55)' : 'rgba(96, 165, 250, 0.42)';
  ctx.lineWidth = isSolarCharged ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.ellipse(x, floorY + 72, baseRadius + 8 + pulse, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (isSolarCharged) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, floorY + 72, baseRadius + 16 + pulse * 1.4, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws billowing crimson Kryptonian cape behind Superman BEFORE limbs/torso,
 * so the cape flows organically behind his body in hover, flight, and combat!
 */
export function drawSupermanCape(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  angles: { body: number },
  state: string,
  animFrame: number,
  isLowQuality: boolean = false
) {
  ctx.save();
  const isFastFlight = state === 'run' || state === 'dash' || state === 'superman_solar_dive' || state === 'superman_meteor_dive';
  const isUpper = state === 'uppercut' || state === 'superman_solar_ascend';
  const bRad = (angles.body * Math.PI) / 180;

  const wave1 = Math.sin(animFrame * 0.18) * (isFastFlight ? 10 : 6);
  const wave2 = Math.cos(animFrame * 0.24) * (isFastFlight ? 8 : 5);
  const flareX = isFastFlight ? -78 : isUpper ? -34 : -42;
  const dropY = isFastFlight ? 26 : isUpper ? 88 : 74;

  if (!isLowQuality) {
    ctx.shadowColor = '#dc2626';
    ctx.shadowBlur = state.startsWith('superman_') ? 18 : 8;
  }

  const shoulderX = torsoX - Math.cos(bRad) * 4;
  const shoulderY = torsoY - Math.sin(bRad) * 4;

  const capeGrad = ctx.createLinearGradient(shoulderX, shoulderY, shoulderX + flareX, shoulderY + dropY);
  capeGrad.addColorStop(0, '#ef4444');
  capeGrad.addColorStop(0.55, '#dc2626');
  capeGrad.addColorStop(1, '#7f1d1d');

  ctx.fillStyle = capeGrad;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 3, shoulderY - 3);
  ctx.quadraticCurveTo(
    shoulderX + flareX * 0.55,
    shoulderY + dropY * 0.25 + wave1,
    shoulderX + flareX + wave2 * 0.5,
    shoulderY + dropY
  );
  // Scalloped hem waves at bottom of cape
  ctx.quadraticCurveTo(
    shoulderX + flareX * 0.65,
    shoulderY + dropY + 8 - wave2,
    shoulderX + flareX * 0.28,
    shoulderY + dropY - 4 + wave1 * 0.6
  );
  ctx.quadraticCurveTo(
    shoulderX + flareX * 0.12,
    shoulderY + dropY * 0.5,
    shoulderX + 3,
    shoulderY + 6
  );
  ctx.closePath();
  ctx.fill();

  // Inner cape fold shadow line
  ctx.strokeStyle = 'rgba(254, 202, 202, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 2, shoulderY + 2);
  ctx.quadraticCurveTo(
    shoulderX + flareX * 0.48,
    shoulderY + dropY * 0.38 + wave1 * 0.7,
    shoulderX + flareX * 0.85,
    shoulderY + dropY - 4
  );
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws Superman's detailed Man of Steel suit over the stickman skeleton:
 * Kryptonian Diamond 'S' Chest Shield, crimson trunks & gold belt, red cuffs,
 * red speed-boots, sculpted hair curl, and solar/heat-vision/frost eyes.
 */
export function drawSupermanGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: {
    head: number;
    body: number;
    lArm: [number, number];
    rArm: [number, number];
    lLeg: [number, number];
    rLeg: [number, number];
  },
  state: string = 'idle',
  animFrame: number = 0,
  isLowQuality: boolean = false
) {
  ctx.save();
  const bRad = (angles.body * Math.PI) / 180;
  const hRad = ((angles.head + angles.body) * Math.PI) / 180;

  // 1. Crimson Trunks & Gleaming Gold Utility Belt
  ctx.save();
  ctx.translate(0, 0);
  ctx.rotate(bRad);

  // Crimson trunks at hip joint
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.roundRect(-8, -7, 16, 12, 4);
  ctx.fill();

  // Golden waist belt
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-8.5, -9, 17, 3.8);

  // Diamond gold belt buckle
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(0, -10.5);
  ctx.lineTo(4.5, -7);
  ctx.lineTo(0, -3.5);
  ctx.lineTo(-4.5, -7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Kryptonian Diamond Crest ("S" Shield) on Chest
  ctx.save();
  const chestX = torsoX * 0.66;
  const chestY = torsoY * 0.66;
  ctx.translate(chestX, chestY);
  ctx.rotate(bRad);

  const isSolar = state === 'superman_solar_ascend' || state === 'superman_solar_dive' || state === 'uppercut';
  if (!isLowQuality) {
    ctx.shadowColor = isSolar ? '#fef08a' : '#facc15';
    ctx.shadowBlur = isSolar ? 18 : 10;
  }

  // Outer Crimson border + Yellow shield backing
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-6, -6.5);
  ctx.lineTo(6, -6.5);
  ctx.lineTo(9.5, -1.5);
  ctx.lineTo(0, 8.5);
  ctx.lineTo(-9.5, -1.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stylized Crimson "S" ribbon inside the diamond
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(4.5, -3.8);
  ctx.lineTo(-3.2, -3.8);
  ctx.lineTo(-3.5, -0.4);
  ctx.lineTo(3.5, 0.8);
  ctx.lineTo(2.8, 3.6);
  ctx.lineTo(-3.2, 3.6);
  ctx.stroke();

  // Golden cape shoulder clasps
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(-5, -13, 2.6, 0, Math.PI * 2);
  ctx.arc(5, -13, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Crimson Boots & Golden Boot Trim
  const lLeg = getLimbJoints(0, 0, angles.lLeg, 35, 35);
  const rLeg = getLimbJoints(0, 0, angles.rLeg, 35, 35);

  const drawBoot = (joint: ReturnType<typeof getLimbJoints>) => {
    const midX = joint.elbowX + (joint.endX - joint.elbowX) * 0.42;
    const midY = joint.elbowY + (joint.endY - joint.elbowY) * 0.42;
    ctx.save();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(joint.endX, joint.endY);
    ctx.stroke();

    // Boot V-cuff gold highlight
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(midX - 4, midY - 1);
    ctx.lineTo(midX, midY + 3);
    ctx.lineTo(midX + 4, midY - 1);
    ctx.stroke();
    ctx.restore();
  };
  drawBoot(lLeg);
  drawBoot(rLeg);

  // 4. Crimson-Gold Forearm Gauntlet Trim & Glowing Solar Fists
  const lArm = getLimbJoints(torsoX, torsoY, angles.lArm, 28, 28);
  const rArm = getLimbJoints(torsoX, torsoY, angles.rArm, 28, 28);
  const drawGauntlet = (joint: ReturnType<typeof getLimbJoints>, isPrimaryAttackHand: boolean) => {
    const cuffX = joint.elbowX + (joint.endX - joint.elbowX) * 0.72;
    const cuffY = joint.elbowY + (joint.endY - joint.elbowY) * 0.72;
    ctx.save();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cuffX, cuffY);
    ctx.lineTo(joint.endX, joint.endY);
    ctx.stroke();

    // Fist highlight / solar glow when striking
    const isStriking = state.startsWith('punch') || state === 'uppercut' || state.startsWith('superman_');
    ctx.fillStyle = isStriking && isPrimaryAttackHand ? '#fef08a' : '#f8fafc';
    if (isStriking && isPrimaryAttackHand && !isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 16;
    }
    ctx.beginPath();
    ctx.arc(joint.endX, joint.endY, isStriking && isPrimaryAttackHand ? 5.2 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawGauntlet(lArm, state === 'punch_1' || state === 'punch_3');
  drawGauntlet(rArm, true);

  // 5. Kryptonian Head: Suit Collar, Signature Black Hair & Spit-Curl, Glowing Eyes
  ctx.save();
  ctx.translate(hX, hY);
  ctx.rotate(hRad);

  // Dark slate-black hair crown + iconic S-curl over forehead
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -3, 14.5, Math.PI * 1.05, Math.PI * 1.98);
  ctx.quadraticCurveTo(10, -14, 13, -7);
  ctx.quadraticCurveTo(2, -11, -13, -6);
  ctx.closePath();
  ctx.fill();

  // Signature Kryptonian spit-curl
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -11);
  ctx.quadraticCurveTo(12, -8, 8, -4);
  ctx.stroke();

  // Dynamic Eyes: Heat Vision Crimson, Frost Breath Cyan, or Steel Blue/White
  const isHeatVision = state === 'superman_heat_vision' || state === 'superman_solar_dive';
  const isFreeze = state === 'superman_freeze_breath';
  const eyeColor = isHeatVision ? '#ef4444' : isFreeze ? '#67e8f9' : '#e0f2fe';
  const eyeGlow = isHeatVision ? '#ef4444' : isFreeze ? '#38bdf8' : '#60a5fa';

  if (!isLowQuality) {
    ctx.shadowColor = eyeGlow;
    ctx.shadowBlur = isHeatVision ? 18 : 10;
  }
  ctx.fillStyle = eyeColor;
  ctx.beginPath();
  ctx.moveTo(4, -5.5);
  ctx.lineTo(12.5, -4);
  ctx.lineTo(11, -1.2);
  ctx.lineTo(4.5, -2.2);
  ctx.closePath();
  ctx.fill();

  if (isHeatVision) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(9.5, -3.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. Subtle Solar Bio-Electric Aura Sparks
  ctx.save();
  const sparkCount = state.startsWith('superman_') ? 6 : 2;
  for (let i = 0; i < sparkCount; i++) {
    const angle = animFrame * 0.14 + (i * Math.PI * 2) / sparkCount;
    const rx = torsoX * 0.5 + Math.cos(angle) * (20 + (i % 2) * 8);
    const ry = torsoY * 0.5 + Math.sin(angle * 1.3) * 28;
    ctx.fillStyle = i % 2 === 0 ? '#60a5fa' : '#facc15';
    ctx.beginPath();
    ctx.arc(rx, ry, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Draws supersonic white/cyan Mach vapor cones during Superman's flight dash & rising uppercut.
 */
export function drawSupermanSonicCones(
  ctx: CanvasRenderingContext2D,
  cones: SupermanSonicCone[],
  isLowQuality: boolean = false
) {
  for (const cone of cones) {
    const ratio = Math.max(0, cone.life / cone.maxLife);
    if (ratio <= 0) continue;
    ctx.save();
    ctx.translate(cone.x, cone.y);
    ctx.scale(cone.dir, 1);
    ctx.globalAlpha = ratio * 0.85;

    if (!isLowQuality) {
      ctx.shadowColor = cone.color;
      ctx.shadowBlur = 16;
    }

    const r = (1 - ratio * 0.4) * 34 * cone.scale;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * ratio;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.35, r, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = cone.color;
    ctx.lineWidth = 2 * ratio;
    ctx.beginPath();
    ctx.ellipse(-10, 0, r * 0.25, r * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draws Ult 1: Twin Crimson Heat Vision Laser Beams + Thermal Impact Scorch.
 */
export function drawSupermanHeatVision(
  ctx: CanvasRenderingContext2D,
  beam: SupermanHeatVision,
  isLowQuality: boolean = false
) {
  const ratio = Math.max(0, beam.life / beam.maxLife);
  if (ratio <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.min(1, ratio * 1.2);
  const pulse = Math.sin(beam.frame * 0.65) * 4;

  // Dual eye origin offsets (upper eye & lower eye beam converging on target)
  const eyeOffsets = [-3.5, 3.5];

  if (!isLowQuality) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 28;
  }

  for (const offset of eyeOffsets) {
    const sx = beam.eyeX;
    const sy = beam.eyeY + offset;

    // Outer crimson heat halo
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
    ctx.lineWidth = (18 + pulse) * ratio;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(beam.targetX, beam.targetY);
    ctx.stroke();

    // Inner bright scarlet-orange plasma
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = (9 + pulse * 0.5) * ratio;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(beam.targetX, beam.targetY);
    ctx.stroke();

    // Blinding white-hot laser core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5 * ratio;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(beam.targetX, beam.targetY);
    ctx.stroke();
  }

  // Thermal eruption sphere at target point
  const flareR = (38 + pulse * 2) * Math.min(1, ratio * 1.4);
  const grad = ctx.createRadialGradient(beam.targetX, beam.targetY, 4, beam.targetX, beam.targetY, flareR);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, '#fef08a');
  grad.addColorStop(0.7, '#ef4444');
  grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(beam.targetX, beam.targetY, flareR, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws Ult 2: Arctic Freeze Breath Cone & Crystalline Kryptonian Ice Block Prison.
 */
export function drawSupermanArcticBreath(
  ctx: CanvasRenderingContext2D,
  breath: SupermanArcticBreath,
  animFrame: number,
  isLowQuality: boolean = false
) {
  const ratio = Math.max(0, breath.life / breath.maxLife);
  if (ratio > 0 && !breath.shattered) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ratio * 1.15);

    if (!isLowQuality) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 22;
    }

    // Sweeping frost breath cone from Superman's mouth to target
    const coneGrad = ctx.createLinearGradient(breath.mouthX, breath.mouthY, breath.targetX, breath.groundY - 55);
    coneGrad.addColorStop(0, 'rgba(224, 242, 254, 0.9)');
    coneGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.55)');
    coneGrad.addColorStop(1, 'rgba(14, 165, 233, 0.15)');

    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(breath.mouthX, breath.mouthY);
    ctx.lineTo(breath.targetX + breath.dir * 35, breath.groundY - 115);
    ctx.lineTo(breath.targetX + breath.dir * 35, breath.groundY + 10);
    ctx.closePath();
    ctx.fill();

    // Streaming ice crystal chevrons inside breath
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 6; i++) {
      const t = ((animFrame * 0.08 + i * 0.17) % 1);
      const cx = breath.mouthX + (breath.targetX - breath.mouthX) * t;
      const cy = breath.mouthY + (breath.groundY - 55 - breath.mouthY) * t + Math.sin(i * 3 + animFrame * 0.2) * (10 + t * 24);
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy);
      ctx.lineTo(cx, cy - 5);
      ctx.lineTo(cx + 5, cy);
      ctx.lineTo(cx, cy + 5);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Translucent faceted ice crystal block encasing opponent
  if (breath.iceBlockActive && breath.iceLife > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.88, breath.iceLife);
    if (!isLowQuality) {
      ctx.shadowColor = '#67e8f9';
      ctx.shadowBlur = 24;
    }

    const bx = breath.targetX;
    const by = breath.groundY - 48;

    const iceGrad = ctx.createLinearGradient(bx - 36, by - 58, bx + 36, by + 58);
    iceGrad.addColorStop(0, 'rgba(224, 242, 254, 0.78)');
    iceGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.55)');
    iceGrad.addColorStop(1, 'rgba(2, 132, 199, 0.72)');

    ctx.fillStyle = iceGrad;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(bx - 28, by - 56);
    ctx.lineTo(bx + 18, by - 64);
    ctx.lineTo(bx + 36, by - 24);
    ctx.lineTo(bx + 32, by + 48);
    ctx.lineTo(bx - 30, by + 50);
    ctx.lineTo(bx - 38, by - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Internal crystalline fracture lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - 24, by - 35);
    ctx.lineTo(bx + 4, by - 12);
    ctx.lineTo(bx + 26, by - 28);
    ctx.moveTo(bx + 4, by - 12);
    ctx.lineTo(bx - 12, by + 30);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Draws Ult 3: Yellow-Sun Ascent Halo, Supersonic Blitz Beams & Solar Nova Explosion.
 */
export function drawSupermanSolarNova(
  ctx: CanvasRenderingContext2D,
  nova: SupermanSolarNova,
  animFrame: number,
  isLowQuality: boolean = false
) {
  ctx.save();

  // Blitz streaks
  for (const line of nova.blitzLines) {
    if (line.life <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, line.life);
    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 20;
    }
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 14 * line.life;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(line.x1, line.y1);
    ctx.lineTo(line.x2, line.y2);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 6 * line.life;
    ctx.beginPath();
    ctx.moveTo(line.x1, line.y1);
    ctx.lineTo(line.x2, line.y2);
    ctx.stroke();
    ctx.restore();
  }

  if (nova.phase === 'ascend') {
    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 32;
    }
    const sunGrad = ctx.createRadialGradient(nova.x, nova.y - 45, 8, nova.x, nova.y - 45, 85);
    sunGrad.addColorStop(0, '#ffffff');
    sunGrad.addColorStop(0.35, '#fef08a');
    sunGrad.addColorStop(0.75, 'rgba(245, 158, 11, 0.5)');
    sunGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(nova.x, nova.y - 45, 85, 0, Math.PI * 2);
    ctx.fill();

    // Rotating solar crown rings
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(nova.x, nova.y - 45, 65, 22, animFrame * 0.14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(nova.x, nova.y - 45, 72, 24, -animFrame * 0.18, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (nova.phase === 'nova' && nova.life > 0) {
    const ratio = Math.max(0, nova.life / nova.maxLife);
    ctx.globalAlpha = ratio;
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 40;
    }

    const r = nova.radius;
    const novaGrad = ctx.createRadialGradient(nova.x, nova.groundY - 35, 12, nova.x, nova.groundY - 35, r);
    novaGrad.addColorStop(0, '#ffffff');
    novaGrad.addColorStop(0.35, '#fef08a');
    novaGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.55)');
    novaGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

    ctx.fillStyle = novaGrad;
    ctx.beginPath();
    ctx.arc(nova.x, nova.groundY - 35, r, 0, Math.PI * 2);
    ctx.fill();

    // Double expanding shockwave rings
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 8 * ratio;
    ctx.beginPath();
    ctx.arc(nova.x, nova.groundY - 35, r * 0.92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 4 * ratio;
    ctx.beginPath();
    ctx.arc(nova.x, nova.groundY - 35, r * 0.65, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}
