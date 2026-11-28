/**
 * Visual effects, Speedforce suit gear, afterimages, and 3-Ultimate rendering
 * for Flash (Scarlet Speedforce Sovereign).
 */

import { computeFlashVortexOrbitPoint } from './combatRules';

export interface FlashAfterimage {
  x: number;
  y: number;
  dir: number;
  rollAngle: number;
  angles: {
    head: number;
    body: number;
    lArm: [number, number];
    rArm: [number, number];
    lLeg: [number, number];
    rLeg: [number, number];
  };
  life: number;
  maxLife: number;
  tint: string;
}

export interface FlashLightningCannon {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dir: number;
  life: number;
  maxLife: number;
  frame: number;
  targetX?: number;
}

export interface FlashMirageSlash {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  color: string;
  width: number;
}

export interface FlashThunderCrater {
  x: number;
  groundY: number;
  life: number;
  maxLife: number;
  radius: number;
}

export interface FlashSpeedVortex {
  centerX: number;
  groundY: number;
  life: number;
  maxLife: number;
  phase: 'vortex' | 'windup' | 'impact';
  spinAngle: number;
  radius: number;
  height: number;
}

export interface FlashInfiniteMassImpact {
  x: number;
  y: number;
  dir: number;
  life: number;
  maxLife: number;
  radius: number;
}

export interface FlashUppercutSpiral {
  x: number;
  groundY: number;
  dir: number;
  life: number;
  maxLife: number;
}

function drawLimbSegment(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  angles: [number, number],
  l1: number,
  l2: number
) {
  const a1 = (angles[0] * Math.PI) / 180;
  const a2 = ((angles[0] + angles[1]) * Math.PI) / 180;
  const m1x = sx + Math.sin(a1) * l1;
  const m1y = sy + Math.cos(a1) * l1;
  const m2x = m1x + Math.sin(a2) * l2;
  const m2y = m1y + Math.cos(a2) * l2;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(m1x, m1y);
  ctx.lineTo(m2x, m2y);
  ctx.stroke();
  return { elbowX: m1x, elbowY: m1y, endX: m2x, endY: m2y, a1, a2 };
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
 * Renders Speedforce ghost afterimage trails in world coordinates.
 */
export function drawFlashAfterimages(
  ctx: CanvasRenderingContext2D,
  images: FlashAfterimage[],
  isLowQuality: boolean = false
) {
  for (const img of images) {
    const ratio = Math.max(0, img.life / img.maxLife);
    if (ratio <= 0) continue;

    ctx.save();
    ctx.globalAlpha = ratio * 0.42;
    ctx.translate(img.x, img.y - 72);
    ctx.rotate(img.rollAngle);
    ctx.scale(img.dir, 1);

    ctx.strokeStyle = img.tint;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 14;
    }

    const b = (img.angles.body * Math.PI) / 180;
    const h = ((img.angles.head + img.angles.body) * Math.PI) / 180;
    const torsoX = Math.sin(b) * 55;
    const torsoY = -Math.cos(b) * 55;
    const hX = torsoX + Math.sin(h) * 20;
    const hY = torsoY - Math.cos(h) * 20;

    // Head outline
    ctx.beginPath();
    ctx.arc(hX, hY, 15, 0, Math.PI * 2);
    ctx.stroke();

    // Ear wing silhouette
    ctx.beginPath();
    ctx.moveTo(hX - 4, hY - 5);
    ctx.lineTo(hX - 24, hY - 17);
    ctx.lineTo(hX - 15, hY - 3);
    ctx.stroke();

    // Torso
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(torsoX, torsoY);
    ctx.stroke();

    drawLimbSegment(ctx, torsoX, torsoY, img.angles.lArm, 28, 28);
    drawLimbSegment(ctx, torsoX, torsoY, img.angles.rArm, 28, 28);
    drawLimbSegment(ctx, 0, 0, img.angles.lLeg, 35, 35);
    drawLimbSegment(ctx, 0, 0, img.angles.rLeg, 35, 35);

    ctx.restore();
  }
}

/**
 * Draws Flash's detailed Scarlet Speedster suit:
 * cowl + chin guard, golden lightning ear-wings, speed visor, chest bolt emblem,
 * speed belt, forearm lightning gauntlets, winged boots, and crackling Speedforce arcs.
 */
export function drawFlashGear(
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

  // 1. Speedforce Suit Piping & Golden Waist Belt
  ctx.save();
  const beltX = torsoX * 0.22;
  const beltY = torsoY * 0.22;
  ctx.translate(beltX, beltY);
  ctx.rotate(bRad);

  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 10;
  }
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(8, 0);
  ctx.stroke();

  // Golden lightning chevron buckle
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(-2, -3.5);
  ctx.lineTo(4, -3.5);
  ctx.lineTo(1, 0);
  ctx.lineTo(4, 0);
  ctx.lineTo(-2, 4.5);
  ctx.lineTo(0, 0.5);
  ctx.lineTo(-3, 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Chest Speedforce Emblem (White circle + Golden Lightning Bolt + Gold Ring)
  ctx.save();
  const chestX = torsoX * 0.68;
  const chestY = torsoY * 0.68;
  ctx.translate(chestX, chestY);
  ctx.rotate(bRad);

  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 12;
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sharp Z-bolt emblem across chest disc
  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(2.5, -10);
  ctx.lineTo(-3.5, 0.5);
  ctx.lineTo(0.5, 0.5);
  ctx.lineTo(-2.5, 10.5);
  ctx.lineTo(4.5, -1);
  ctx.lineTo(0.2, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Sculpted Scarlet Cowl, Speedster Visor Eyes & Iconic Golden Ear-Wings
  ctx.save();
  ctx.translate(hX, hY);
  ctx.rotate(hRad);

  // Crimson cowl dome shading & golden brow V-trim
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.arc(0, 0, 14.5, -Math.PI * 0.92, Math.PI * 0.15, false);
  ctx.lineTo(4, 3);
  ctx.lineTo(-10, 6);
  ctx.closePath();
  ctx.fill();

  // Chin guard strap
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 13.5, Math.PI * 0.25, Math.PI * 0.85, false);
  ctx.stroke();

  // Glowing Cyan-White Speedster Eye Slit
  if (!isLowQuality) {
    ctx.shadowColor = '#67e8f9';
    ctx.shadowBlur = 10;
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(4, -5.5);
  ctx.lineTo(12.5, -7);
  ctx.lineTo(10.5, -2.5);
  ctx.lineTo(4.5, -2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin Golden Lightning Ear-Wings swept back from temple
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 14;
  }
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2, -3);
  ctx.lineTo(-15, -10);
  ctx.lineTo(-11, -12);
  ctx.lineTo(-27, -21);
  ctx.lineTo(-16, -9);
  ctx.lineTo(-20, -6);
  ctx.lineTo(-4, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Secondary lower wing fin
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(-4, 1);
  ctx.lineTo(-18, -3);
  ctx.lineTo(-13, 1);
  ctx.lineTo(-22, 4);
  ctx.lineTo(-6, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Forearm Lightning Gauntlets & Winged Speedster Boots
  const lArm = getLimbJoints(torsoX, torsoY, angles.lArm, 28, 28);
  const rArm = getLimbJoints(torsoX, torsoY, angles.rArm, 28, 28);
  const lLeg = getLimbJoints(0, 0, angles.lLeg, 35, 35);
  const rLeg = getLimbJoints(0, 0, angles.rLeg, 35, 35);

  const drawGauntlet = (handX: number, handY: number, elbowX: number, elbowY: number) => {
    const ang = Math.atan2(handY - elbowY, handX - elbowX);
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(ang);
    ctx.strokeStyle = '#facc15';
    ctx.fillStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
    }
    // Wrist band
    ctx.beginPath();
    ctx.moveTo(-8, -4.5);
    ctx.lineTo(-8, 4.5);
    ctx.stroke();
    // Swept forearm fin
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(-17, -9);
    ctx.lineTo(-11, -1);
    ctx.closePath();
    ctx.fill();
    // Knuckle energy spark
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(1, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawGauntlet(lArm.endX, lArm.endY, lArm.elbowX, lArm.elbowY);
  drawGauntlet(rArm.endX, rArm.endY, rArm.elbowX, rArm.elbowY);

  const drawSpeedBoot = (footX: number, footY: number, kneeX: number, kneeY: number) => {
    const ang = Math.atan2(footY - kneeY, footX - kneeX);
    ctx.save();
    ctx.translate(footX, footY);
    ctx.rotate(ang - Math.PI / 2);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.8;
    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
    }
    // Boot cuff & sole
    ctx.beginPath();
    ctx.roundRect(-6, -10, 14, 10, 3);
    ctx.fill();
    // Tiny ankle wing
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-5, -8);
    ctx.lineTo(-14, -14);
    ctx.lineTo(-8, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawSpeedBoot(lLeg.endX, lLeg.endY, lLeg.elbowX, lLeg.elbowY);
  drawSpeedBoot(rLeg.endX, rLeg.endY, rLeg.elbowX, rLeg.elbowY);

  // 5. Animated Crackling Speedforce Aura (Golden + Cyan-White Arcs)
  ctx.save();
  const isPowerState =
    state.startsWith('flash_') ||
    state === 'mega_windup' ||
    state === 'mega_strike' ||
    state === 'dash' ||
    state === 'kick_4' ||
    state === 'punch_5' ||
    state === 'uppercut';
  const arcCount = isPowerState ? 6 : 3;
  const anchors = [
    { x: hX, y: hY },
    { x: torsoX, y: torsoY },
    { x: rArm.endX, y: rArm.endY },
    { x: lArm.endX, y: lArm.endY },
    { x: rLeg.endX, y: rLeg.endY },
    { x: lLeg.endX, y: lLeg.endY },
  ];

  for (let i = 0; i < arcCount; i++) {
    const a = anchors[(i + Math.floor(animFrame / 3)) % anchors.length];
    const b = anchors[(i + 2 + Math.floor(animFrame / 4)) % anchors.length];
    const isCyan = i % 3 === 0;
    ctx.strokeStyle = isCyan ? '#67e8f9' : '#facc15';
    ctx.lineWidth = isPowerState ? 2.4 : 1.7;
    if (!isLowQuality) {
      ctx.shadowColor = isCyan ? '#38bdf8' : '#facc15';
      ctx.shadowBlur = 12;
    }

    const phase = animFrame * 0.45 + i * 2.1;
    const mid1X = (a.x + b.x) * 0.33 + Math.sin(phase) * 14;
    const mid1Y = (a.y + b.y) * 0.33 + Math.cos(phase * 1.3) * 14;
    const mid2X = (a.x + b.x) * 0.66 + Math.cos(phase * 1.7) * 14;
    const mid2Y = (a.y + b.y) * 0.66 + Math.sin(phase * 0.9) * 14;

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(mid1X, mid1Y);
    ctx.lineTo(mid2X, mid2Y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();

  // 6. Attack-specific Fist / Kick Speedforce Flares
  if (state.startsWith('punch') || state === 'flash_ult1_charge' || state === 'flash_imp_windup' || state === 'flash_imp_strike') {
    const activeArm = state === 'punch_2' || state === 'punch_4' ? lArm : rArm;
    const flareRadius =
      state === 'flash_imp_windup' || state === 'flash_imp_strike'
        ? 22 + Math.sin(animFrame * 0.7) * 5
        : state === 'flash_ult1_charge'
        ? 18 + Math.sin(animFrame * 0.6) * 4
        : state === 'punch_5'
        ? 16
        : 9;

    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = state.startsWith('flash_imp') ? '#ffffff' : '#facc15';
      ctx.shadowBlur = 22;
    }
    const g = ctx.createRadialGradient(activeArm.endX, activeArm.endY, 1, activeArm.endX, activeArm.endY, flareRadius);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, '#fef08a');
    g.addColorStop(0.75, state.startsWith('flash_imp') ? '#38bdf8' : '#ef4444');
    g.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(activeArm.endX, activeArm.endY, flareRadius, 0, Math.PI * 2);
    ctx.fill();

    // Mach-cone ring on heavy punches & Infinite Mass Punch
    if (state === 'punch_5' || state === 'flash_imp_windup' || state === 'flash_imp_strike') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(activeArm.endX, activeArm.endY, flareRadius * 0.55, flareRadius * 1.25, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (state === 'kick_4') {
    // Lightning crescent sweep around right leg
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 18;
    }
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -15, 58, -Math.PI * 0.45, Math.PI * 0.25);
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -15, 64, -Math.PI * 0.35, Math.PI * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws Rising Speed-Tornado spiral on Flash Uppercut.
 */
export function drawFlashUppercutSpiral(
  ctx: CanvasRenderingContext2D,
  spiral: FlashUppercutSpiral,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, spiral.life / spiral.maxLife);
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 22;
  }

  const height = 220 * (1.15 - alpha * 0.3);
  // Twin intertwined Speedforce vortex ribbons
  for (let strand = 0; strand < 2; strand++) {
    ctx.strokeStyle = strand === 0 ? '#facc15' : '#38bdf8';
    ctx.lineWidth = strand === 0 ? 5 * alpha : 3 * alpha;
    ctx.beginPath();
    for (let step = 0; step <= 18; step++) {
      const t = step / 18;
      const y = spiral.groundY - t * height;
      const radius = 14 + t * 38;
      const sx = spiral.x + Math.sin(t * Math.PI * 4 + strand * Math.PI + (1 - alpha) * 12) * radius;
      if (step === 0) ctx.moveTo(sx, y);
      else ctx.lineTo(sx, y);
    }
    ctx.stroke();
  }

  // Central white-gold bolt pillar
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6 * alpha;
  ctx.beginPath();
  ctx.moveTo(spiral.x, spiral.groundY);
  ctx.lineTo(spiral.x + spiral.dir * 16, spiral.groundY - height);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws Ultimate 1: Speedforce Volt Cannon Beam (multi-braided bolts + Mach cones + branching arcs).
 */
export function drawFlashLightningCannon(
  ctx: CanvasRenderingContext2D,
  cannon: FlashLightningCannon,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, cannon.life / cannon.maxLife);
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  const dx = cannon.x2 - cannon.x1;
  const dy = cannon.y2 - cannon.y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 32;
  }

  // Outer golden-crimson Speedforce energy column
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 38 * alpha;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cannon.x1, cannon.y1);
  ctx.lineTo(cannon.x2, cannon.y2);
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 22 * alpha;
  ctx.beginPath();
  ctx.moveTo(cannon.x1, cannon.y1);
  ctx.lineTo(cannon.x2, cannon.y2);
  ctx.stroke();

  // Blinding white core beam
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 9 * alpha;
  ctx.beginPath();
  ctx.moveTo(cannon.x1, cannon.y1);
  ctx.lineTo(cannon.x2, cannon.y2);
  ctx.stroke();

  // Braided jagged lightning arcs snapping along the cannon
  const segments = 16;
  for (let b = 0; b < 3; b++) {
    ctx.strokeStyle = b === 0 ? '#67e8f9' : b === 1 ? '#fef08a' : '#ffffff';
    ctx.lineWidth = (b === 2 ? 2.5 : 4) * alpha;
    ctx.beginPath();
    ctx.moveTo(cannon.x1, cannon.y1);
    for (let s = 1; s < segments; s++) {
      const t = s / segments;
      const wave = Math.sin(t * 18 + cannon.frame * 0.9 + b * 2.3) * 26 * alpha;
      const jitter = Math.cos(t * 31 - cannon.frame * 1.3 + b) * 14 * alpha;
      const px = cannon.x1 + dx * t + nx * (wave + jitter);
      const py = cannon.y1 + dy * t + ny * (wave + jitter);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(cannon.x2, cannon.y2);
    ctx.stroke();
  }

  // Concentric Mach-cone shock rings along beam path
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
  ctx.lineWidth = 3 * alpha;
  for (let r = 0; r < 5; r++) {
    const dist = 55 + r * 120 + ((cannon.frame * 18) % 90);
    if (dist > len) continue;
    const rx = cannon.x1 + ux * dist;
    const ry = cannon.y1 + uy * dist;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 12, 34 * alpha, Math.atan2(dy, dx), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Muzzle plasma flare at Flash's hand
  const muzzleG = ctx.createRadialGradient(cannon.x1, cannon.y1, 4, cannon.x1, cannon.y1, 55 * alpha);
  muzzleG.addColorStop(0, '#ffffff');
  muzzleG.addColorStop(0.4, '#fef08a');
  muzzleG.addColorStop(0.8, '#38bdf8');
  muzzleG.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = muzzleG;
  ctx.beginPath();
  ctx.arc(cannon.x1, cannon.y1, 55 * alpha, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws Ultimate 2: Criss-crossing Speed-Mirage Blitz slash trails.
 */
export function drawFlashMirageSlashes(
  ctx: CanvasRenderingContext2D,
  slashes: FlashMirageSlash[],
  isLowQuality: boolean = false
) {
  for (const s of slashes) {
    const alpha = Math.max(0, s.life / s.maxLife);
    if (alpha <= 0) continue;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 22;
    }

    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width * alpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, s.width * 0.35 * alpha);
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Draws Ultimate 2 Finisher: Seismic Speedforce Thunderclap Crater & Sky Discharge.
 */
export function drawFlashThunderCrater(
  ctx: CanvasRenderingContext2D,
  crater: FlashThunderCrater,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, crater.life / crater.maxLife);
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 32;
  }

  const expand = 1 - alpha * 0.65;
  const r = crater.radius * expand;

  // Dome shockwave
  const domeG = ctx.createRadialGradient(crater.x, crater.groundY - 10, 6, crater.x, crater.groundY - 10, r);
  domeG.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  domeG.addColorStop(0.35, 'rgba(250, 204, 21, 0.7)');
  domeG.addColorStop(0.7, 'rgba(239, 68, 68, 0.35)');
  domeG.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = domeG;
  ctx.beginPath();
  ctx.arc(crater.x, crater.groundY - 10, r, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();

  // Floor lightning fractures & shock ring
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4 * alpha;
  ctx.beginPath();
  ctx.ellipse(crater.x, crater.groundY, r * 1.15, r * 0.24, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Sky-splitting vertical lightning bolts rising out of the crater
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : '#38bdf8';
    ctx.lineWidth = (i === 0 ? 5 : 3) * alpha;
    ctx.beginPath();
    ctx.moveTo(crater.x + i * 24, crater.groundY);
    ctx.lineTo(crater.x + i * 32 + Math.sin(alpha * 25 + i) * 18, crater.groundY - 140);
    ctx.lineTo(crater.x + i * 40, crater.groundY - 280);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws Ultimate 3 Phase 1: Towering Spinning Speedforce Vortex Tornado around the opponent.
 */
export function drawFlashSpeedVortex(
  ctx: CanvasRenderingContext2D,
  vortex: FlashSpeedVortex,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, Math.min(1, vortex.life / vortex.maxLife));
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (!isLowQuality) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 28;
  }

  // Swirling funnel layers from ground up
  const layers = 9;
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    const ringY = vortex.groundY - 15 - t * vortex.height;
    const ringRX = vortex.radius * (0.48 + t * 0.72) + Math.sin(vortex.spinAngle * 2 + i) * 8;
    const ringRY = 14 + t * 14;

    ctx.strokeStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#facc15' : '#ef4444';
    ctx.lineWidth = (5.5 - t * 2) * alpha;
    ctx.beginPath();
    ctx.ellipse(
      vortex.centerX + Math.sin(vortex.spinAngle + t * 3) * 8,
      ringY,
      ringRX,
      ringRY,
      Math.sin(vortex.spinAngle + i) * 0.08,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Orbiting speedster mirage silhouettes racing around the vortex perimeter
  const orbitCount = 4;
  for (let k = 0; k < orbitCount; k++) {
    const pt = computeFlashVortexOrbitPoint(
      vortex.centerX,
      vortex.groundY - 50 - (k % 2) * 35,
      vortex.spinAngle + (k * Math.PI * 2) / orbitCount,
      vortex.radius * 0.9,
      26
    );
    ctx.fillStyle = k % 2 === 0 ? '#ef4444' : '#facc15';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y - 25, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y - 18);
    ctx.lineTo(pt.x - pt.facingDir * 14, pt.y + 12);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws Ultimate 3 Finisher: Infinite Mass Punch Reality-Fracturing Shockwave.
 */
export function drawFlashInfiniteMassImpact(
  ctx: CanvasRenderingContext2D,
  impact: FlashInfiniteMassImpact,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, impact.life / impact.maxLife);
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 40;
  }

  // Expanding concentric spacetime rings
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10 * alpha;
  ctx.beginPath();
  ctx.arc(impact.x, impact.y, impact.radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14 * alpha;
  ctx.beginPath();
  ctx.arc(impact.x, impact.y, impact.radius * 0.78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 18 * alpha;
  ctx.beginPath();
  ctx.arc(impact.x, impact.y, impact.radius * 0.56, 0, Math.PI * 2);
  ctx.stroke();

  // Horizontal directional sonic-boom cone ellipses
  for (let c = 0; c < 3; c++) {
    ctx.strokeStyle = c === 0 ? '#ffffff' : '#67e8f9';
    ctx.lineWidth = (4 - c) * alpha;
    ctx.beginPath();
    ctx.ellipse(
      impact.x + impact.dir * (c * 38),
      impact.y,
      impact.radius * 0.25,
      impact.radius * (0.95 - c * 0.15),
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Jagged spacetime lightning fracture rays radiating from fist impact
  for (let r = 0; r < 10; r++) {
    const ang = (r * Math.PI * 2) / 10 + (1 - alpha) * 0.4;
    const rayLen = impact.radius * 1.25;
    ctx.strokeStyle = r % 2 === 0 ? '#fef08a' : '#38bdf8';
    ctx.lineWidth = 3.5 * alpha;
    ctx.beginPath();
    ctx.moveTo(impact.x, impact.y);
    ctx.lineTo(
      impact.x + Math.cos(ang + 0.12) * rayLen * 0.55,
      impact.y + Math.sin(ang + 0.12) * rayLen * 0.55
    );
    ctx.lineTo(impact.x + Math.cos(ang) * rayLen, impact.y + Math.sin(ang) * rayLen);
    ctx.stroke();
  }

  ctx.restore();
}
