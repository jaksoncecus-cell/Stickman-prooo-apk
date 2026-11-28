export const MECCA_SCALE = 1.04;

export type MeccaBodyPartName = 'head' | 'torso' | 'lArm' | 'rArm' | 'lLeg' | 'rLeg';

export type MeccaHiddenParts = Partial<Record<MeccaBodyPartName, boolean>>;

export interface MeccaAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface MeccaDetachedPart {
  id: number;
  owner: 'p1' | 'p2';
  part: MeccaBodyPartName;
  mode: 'boomerang_behind' | 'swarm_strike' | 'decoy_shell' | 'head_orbital' | 'tether_poke';
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  life: number;
  maxLife: number;
  phase: 'outbound' | 'strike' | 'return';
  dir: number;
  damageType: string;
  hasHit: boolean;
  orbitAngle: number;
  orbitRadius: number;
  laserActive?: boolean;
  laserTargetX?: number;
  laserTargetY?: number;
}

export interface MeccaPartTrap {
  id: number;
  owner: 'p1' | 'p2';
  x: number;
  y: number;
  vx: number;
  life: number;
  maxLife: number;
  armed: boolean;
  armTimer: number;
  snapped: boolean;
  snapLife: number;
  dir: number;
}

export interface MeccaBodyCannon {
  owner: 'p1' | 'p2';
  x: number;
  y: number;
  dir: number;
  chargeProgress: number; // 0..1
  firing: boolean;
  beamEndX: number;
  beamEndY: number;
  zigzagSeed: number;
  life: number;
  maxLife: number;
}

export interface MeccaScatterVortex {
  owner: 'p1' | 'p2';
  centerX: number;
  centerY: number;
  radius: number;
  rotation: number;
  collapsing: boolean;
  collapseProgress: number;
  life: number;
  maxLife: number;
}

/**
 * Computes which body parts are detached/hidden from Mecca's main skeleton
 * during each signature modular attack state. Pure & deterministic.
 */
export function computeMeccaHiddenPartsForState(state: string, animFrame: number): MeccaHiddenParts {
  if (state === 'punch_1' && animFrame >= 4 && animFrame <= 15) {
    return { rArm: true };
  }
  if (state === 'punch_2' && animFrame >= 5 && animFrame <= 16) {
    return { lLeg: true };
  }
  if (state === 'punch_3' && animFrame >= 5 && animFrame <= 18) {
    return { head: true };
  }
  if (state === 'punch_4' && animFrame >= 5 && animFrame <= 17) {
    return { lArm: true, rArm: true };
  }
  if (state === 'punch_5' && animFrame >= 4 && animFrame <= 20) {
    return { lArm: true, rArm: true, lLeg: true, rLeg: true };
  }
  if (state === 'uppercut' && animFrame >= 6 && animFrame <= 20) {
    return { head: true };
  }
  if (state === 'far_m1_mecca' && animFrame >= 4 && animFrame <= 28) {
    return { rArm: true };
  }
  if (state === 'mecca_trap_drop' && animFrame >= 4 && animFrame <= 18) {
    return { lArm: true };
  }
  if (state === 'mecca_ult1_swarm' && animFrame >= 6 && animFrame <= 72) {
    return { head: true, lArm: true, rArm: true, lLeg: true, rLeg: true };
  }
  if (state === 'mecca_ult2_switcheroo' && animFrame >= 4 && animFrame <= 46) {
    return { head: true, torso: true, lArm: true, rArm: true, lLeg: true, rLeg: true };
  }
  if (state === 'mecca_ult3_cannon' && animFrame >= 6 && animFrame <= 94) {
    return { head: true, torso: true, lArm: true, rArm: true, lLeg: true, rLeg: true };
  }
  if (state === 'mecca_ult4_vortex' && animFrame >= 8 && animFrame <= 112) {
    return { head: true, torso: true, lArm: true, rArm: true, lLeg: true, rLeg: true };
  }
  return {};
}

/**
 * Pure orbital / boomerang coordinate helper for Ult 1 swarm & Far M1 ambush.
 */
export function computeMeccaSwarmPoint(
  centerX: number,
  centerY: number,
  orbitAngle: number,
  orbitRadius: number
): { x: number; y: number } {
  return {
    x: centerX + Math.cos(orbitAngle) * orbitRadius,
    y: centerY + Math.sin(orbitAngle) * (orbitRadius * 0.72),
  };
}

/**
 * Pure kinematic stepper for detached flying body parts.
 */
export function stepMeccaDetachedPartState(
  part: MeccaDetachedPart,
  ownerX: number,
  ownerY: number,
  oppX: number,
  oppY: number,
  ts: number
): { part: MeccaDetachedPart; active: boolean; hitTriggered: boolean; hitDir: number } {
  const next = { ...part };
  next.life -= ts;
  next.angle += next.spin * ts;

  let hitTriggered = false;
  let hitDir = next.dir;

  if (next.mode === 'boomerang_behind') {
    const progress = 1 - Math.max(0, next.life) / Math.max(1, next.maxLife);
    // 0..0.45: high arc curving OVER enemy to behind them
    // 0.45..0.68: dive-strike into enemy's back from behind!
    // 0.68..1.0: snap straight back to Mecca's shoulder!
    const behindX = oppX + next.dir * 88;
    const apexX = (next.startX + behindX) * 0.5;
    const apexY = Math.min(next.startY, oppY - 60) - 125;

    if (progress < 0.45) {
      next.phase = 'outbound';
      const t = progress / 0.45;
      const omt = 1 - t;
      next.x = omt * omt * next.startX + 2 * omt * t * apexX + t * t * behindX;
      next.y = omt * omt * (next.startY - 60) + 2 * omt * t * apexY + t * t * (oppY - 68);
    } else if (progress < 0.68) {
      next.phase = 'strike';
      const t = (progress - 0.45) / 0.23;
      const strikeX = oppX - next.dir * 12;
      next.x = behindX + (strikeX - behindX) * t;
      next.y = oppY - 64;
      if (!next.hasHit && Math.hypot(next.x - oppX, next.y - (oppY - 64)) < 68) {
        next.hasHit = true;
        hitTriggered = true;
        hitDir = -next.dir; // Strikes from BEHIND! Tricky ambush!
      }
    } else {
      next.phase = 'return';
      const t = (progress - 0.68) / 0.32;
      next.x = next.x + (ownerX - next.x) * Math.min(1, 0.28 * ts + t * 0.35);
      next.y = next.y + (ownerY - 58 - next.y) * Math.min(1, 0.28 * ts + t * 0.35);
    }
  } else if (next.mode === 'swarm_strike') {
    next.orbitAngle += 0.22 * ts;
    const progress = 1 - Math.max(0, next.life) / Math.max(1, next.maxLife);
    if (progress < 0.72) {
      // Eccentric figure-8 / crisscross darting through enemy!
      const wave = Math.sin(next.orbitAngle * 2.1);
      const r = next.orbitRadius * (0.35 + 0.75 * Math.abs(wave));
      next.x = oppX + Math.cos(next.orbitAngle) * r;
      next.y = oppY - 66 + Math.sin(next.orbitAngle * 1.5) * (r * 0.65);
    } else {
      next.phase = 'return';
      next.x += (ownerX - next.x) * 0.28 * ts;
      next.y += (ownerY - 56 - next.y) * 0.28 * ts;
    }
  } else if (next.mode === 'head_orbital') {
    // Hovers behind & above enemy before firing orbital optic laser
    const hoverX = oppX + next.dir * 95;
    const hoverY = oppY - 175 + Math.sin(next.life * 0.16) * 8;
    next.x += (hoverX - next.x) * 0.22 * ts;
    next.y += (hoverY - next.y) * 0.22 * ts;
    next.laserTargetX = oppX;
    next.laserTargetY = oppY - 64;
  } else if (next.mode === 'decoy_shell') {
    // Stays anchored cleanly in front of opponent as a bait decoy!
    next.y = next.startY;
  }

  return {
    part: next,
    active: next.life > 0,
    hitTriggered,
    hitDir,
  };
}

/**
 * Pure kinematic stepper for Mecca's sneaky floor Limb-Snare Mine (S+K).
 */
export function stepMeccaTrapState(
  trap: MeccaPartTrap,
  oppX: number,
  oppY: number,
  oppState: string,
  floorY: number,
  ts: number
): { trap: MeccaPartTrap; active: boolean; triggeredHit: boolean } {
  const next = { ...trap };
  next.life -= ts;
  if (next.armTimer > 0) {
    next.armTimer -= ts;
    if (next.armTimer <= 0) {
      next.armed = true;
    }
  }
  if (!next.snapped) {
    // Subtle magnetic crawl toward opponent so it feels alive & tricky!
    const distToOpp = oppX - next.x;
    if (next.armed && Math.abs(distToOpp) > 22 && Math.abs(distToOpp) < 260) {
      next.x += Math.sign(distToOpp) * 1.15 * ts;
    } else {
      next.x += next.vx * ts;
      next.vx *= Math.pow(0.88, ts);
    }
    next.y = floorY;
  } else {
    next.snapLife -= ts;
  }

  let triggeredHit = false;
  if (
    next.armed &&
    !next.snapped &&
    oppState !== 'dash' &&
    oppState !== 'roll' &&
    Math.abs(oppX - next.x) < 54 &&
    Math.abs(oppY - floorY) < 88
  ) {
    next.snapped = true;
    next.snapLife = 24;
    triggeredHit = true;
  }

  const active = next.snapped ? next.snapLife > 0 : next.life > 0;
  return { trap: next, active, triggeredHit };
}

/**
 * Draws a glowing magnetic joint ring / detached socket emitter.
 */
function drawMagneticRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  isDetachedSocket: boolean,
  animFrame: number,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 0.85 + Math.sin(animFrame * 0.22) * 0.15;
  ctx.strokeStyle = isDetachedSocket ? '#c084fc' : '#22d3ee';
  ctx.lineWidth = isDetachedSocket ? 2.4 : 1.8;
  if (!isLowQuality) {
    ctx.shadowColor = isDetachedSocket ? '#a855f7' : '#22d3ee';
    ctx.shadowBlur = isDetachedSocket ? 14 : 8;
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * pulse, radius * 0.55 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (isDetachedSocket) {
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Renders Mecca's full-tech modular cybernetic armor, magnetic gap-joints,
 * visor head, chest singularity core, and detached-limb socket sparks.
 * Respects `hiddenParts` so detached limbs visibly disappear from Mecca's frame!
 */
export function drawMeccaGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: MeccaAngles,
  state: string,
  animFrame: number,
  hiddenParts: MeccaHiddenParts = {},
  isLowQuality: boolean = false
) {
  const bRad = (angles.body * Math.PI) / 180;
  const hRad = ((angles.head + angles.body) * Math.PI) / 180;

  const computeLimbPts = (ox: number, oy: number, [a1Deg, a2Deg]: [number, number], len1: number, len2: number) => {
    const a1 = (a1Deg * Math.PI) / 180;
    const a2 = ((a1Deg + a2Deg) * Math.PI) / 180;
    const jx = ox + Math.sin(a1) * len1;
    const jy = oy + Math.cos(a1) * len1;
    const ex = jx + Math.sin(a2) * len2;
    const ey = jy + Math.cos(a2) * len2;
    return { jx, jy, ex, ey, a1, a2 };
  };

  const lArm = computeLimbPts(torsoX, torsoY, angles.lArm, 28, 28);
  const rArm = computeLimbPts(torsoX, torsoY, angles.rArm, 28, 28);
  const lLeg = computeLimbPts(0, 0, angles.lLeg, 35, 35);
  const rLeg = computeLimbPts(0, 0, angles.rLeg, 35, 35);

  // If ENTIRE body is disassembled (e.g., inside Body Rail-Cannon or Omega Vortex),
  // render a shimmering holographic magnetic anchor silhouette at origin
  const allDetached =
    hiddenParts.head &&
    hiddenParts.torso &&
    hiddenParts.lArm &&
    hiddenParts.rArm &&
    hiddenParts.lLeg &&
    hiddenParts.rLeg;

  if (allDetached) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#22d3ee';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -45, 22 + Math.sin(animFrame * 0.25) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(0, -45, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // 1. Magnetic Joint Gap-Rings (neck, waist, shoulders, hips)
  drawMagneticRing(ctx, torsoX, torsoY - 2, 10, !!hiddenParts.head, animFrame, isLowQuality);
  drawMagneticRing(ctx, 0, -2, 11, !!hiddenParts.torso, animFrame + 4, isLowQuality);
  drawMagneticRing(ctx, torsoX - 5, torsoY + 3, 7, !!hiddenParts.lArm, animFrame + 8, isLowQuality);
  drawMagneticRing(ctx, torsoX + 5, torsoY + 3, 7, !!hiddenParts.rArm, animFrame + 12, isLowQuality);
  drawMagneticRing(ctx, -4, 2, 7, !!hiddenParts.lLeg, animFrame + 16, isLowQuality);
  drawMagneticRing(ctx, 4, 2, 7, !!hiddenParts.rLeg, animFrame + 20, isLowQuality);

  // 2. Modular Cyber-Torso Core (Segmented Titanium & Plasma Reactor)
  if (!hiddenParts.torso) {
    ctx.save();
    ctx.translate(torsoX * 0.52, torsoY * 0.52);
    ctx.rotate(bRad);

    // Sleek armored chest chassis
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-13, -24);
    ctx.lineTo(14, -24);
    ctx.lineTo(10, 18);
    ctx.lineTo(-10, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shoulder wing fins
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(-13, -23);
    ctx.lineTo(-21, -29);
    ctx.lineTo(-14, -14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -23);
    ctx.lineTo(22, -29);
    ctx.lineTo(14, -14);
    ctx.closePath();
    ctx.fill();

    // Glowing Triangular Plasma Core in chest
    ctx.fillStyle = state.startsWith('mecca_ult') ? '#e879f9' : '#22d3ee';
    if (!isLowQuality) {
      ctx.shadowColor = state.startsWith('mecca_ult') ? '#a855f7' : '#22d3ee';
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(7, -3);
    ctx.lineTo(-7, -3);
    ctx.closePath();
    ctx.fill();

    // Abdominal segmented servo ribs
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    for (let ribY = 4; ribY <= 13; ribY += 4.5) {
      ctx.beginPath();
      ctx.moveTo(-7, ribY);
      ctx.lineTo(7, ribY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Modular Cyber-Arms (Segmented titanium gauntlets + cyan energy conduits)
  const drawCyberArm = (arm: ReturnType<typeof computeLimbPts>, isRight: boolean) => {
    ctx.save();
    // Elbow magnetic joint glow
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(arm.jx, arm.jy, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Forearm armored gauntlet cuff
    const midX = (arm.jx + arm.ex) * 0.5;
    const midY = (arm.jy + arm.ey) * 0.5;
    const ang = Math.atan2(arm.ey - arm.jy, arm.ex - arm.jx);
    ctx.translate(midX, midY);
    ctx.rotate(ang);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = isRight ? '#22d3ee' : '#a855f7';
    ctx.lineWidth = 2;
    ctx.fillRect(-10, -5.5, 20, 11);
    ctx.strokeRect(-10, -5.5, 20, 11);

    // Energy knuckles / wrist emitter
    ctx.fillStyle = isRight ? '#22d3ee' : '#c084fc';
    ctx.beginPath();
    ctx.arc(12, 0, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (!hiddenParts.lArm) drawCyberArm(lArm, false);
  if (!hiddenParts.rArm) drawCyberArm(rArm, true);

  // 4. Modular Thruster Cyber-Legs (Knee servos + jet boots)
  const drawCyberLeg = (leg: ReturnType<typeof computeLimbPts>, isRight: boolean) => {
    ctx.save();
    // Knee magnetic ring
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(leg.jx, leg.jy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Armored shin + thruster boot
    const ang = Math.atan2(leg.ey - leg.jy, leg.ex - leg.jx);
    ctx.translate(leg.ex, leg.ey);
    ctx.rotate(ang - Math.PI / 2);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = isRight ? '#22d3ee' : '#a855f7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    ctx.lineTo(6, -16);
    ctx.lineTo(11, 2);
    ctx.lineTo(-7, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Boot plasma thruster nozzle
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-2, 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (!hiddenParts.lLeg) drawCyberLeg(lLeg, false);
  if (!hiddenParts.rLeg) drawCyberLeg(rLeg, true);

  // 5. Modular Cyber-Head Helmet (Optic Cyan Visor + Floating Sensor Antennas)
  if (!hiddenParts.head) {
    ctx.save();
    ctx.translate(hX, hY);
    ctx.rotate(hRad);

    // Armored helmet shell
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Twin sleek swept tech ear-fins
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-17, -23);
    ctx.lineTo(-10, -5);
    ctx.closePath();
    ctx.fill();

    // Glowing Wide Cybernetic Optic Visor
    ctx.fillStyle = state.startsWith('mecca_ult') ? '#e879f9' : '#22d3ee';
    if (!isLowQuality) {
      ctx.shadowColor = state.startsWith('mecca_ult') ? '#a855f7' : '#22d3ee';
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.moveTo(2, -6);
    ctx.lineTo(15.5, -4);
    ctx.lineTo(14.5, 2.5);
    ctx.lineTo(1, 2);
    ctx.closePath();
    ctx.fill();

    // Visor scan dot
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(10.5, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Draws an individual detached weaponized body part flying through the arena.
 */
function drawSingleDetachedBodyPart(
  ctx: CanvasRenderingContext2D,
  part: MeccaBodyPartName,
  x: number,
  y: number,
  angle: number,
  isLowQuality: boolean,
  isHologramDecoy: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (isHologramDecoy) {
    ctx.globalAlpha = 0.85;
  }

  if (!isLowQuality) {
    ctx.shadowColor = isHologramDecoy ? '#e879f9' : '#22d3ee';
    ctx.shadowBlur = 14;
  }

  if (part === 'head') {
    // Spinning Buzz-Visor Drone Head
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Outer magnetic saw ring
    ctx.strokeStyle = '#a855f7';
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Optic beam eye
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(2, -4, 13, 6);
  } else if (part === 'rArm' || part === 'lArm') {
    // Rocket-Fist Cyber Gauntlet
    const accent = part === 'rArm' ? '#22d3ee' : '#a855f7';
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-18, -8, 28, 16, 5);
    ctx.fill();
    ctx.stroke();

    // Knuckle blaster head
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(13, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    // Jet thruster flame at elbow socket
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-18, -5);
    ctx.lineTo(-32, 0);
    ctx.lineTo(-18, 5);
    ctx.closePath();
    ctx.fill();
  } else if (part === 'rLeg' || part === 'lLeg') {
    // Spring-Thruster Cyber Boot
    const accent = part === 'rLeg' ? '#22d3ee' : '#a855f7';
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-16, -7);
    ctx.lineTo(12, -7);
    ctx.lineTo(18, 7);
    ctx.lineTo(-14, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(-18, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Detached Torso Core (Decoy shell)
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-14, -24);
    ctx.lineTo(14, -24);
    ctx.lineTo(10, 20);
    ctx.lineTo(-10, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(0, -4, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Renders all flying/orbiting detached Mecca body parts, tethers, decoy shells,
 * and Ult 2 orbital head-optic laser beams.
 */
export function drawMeccaDetachedParts(
  ctx: CanvasRenderingContext2D,
  parts: MeccaDetachedPart[],
  ownerPositions: Record<'p1' | 'p2', { x: number; y: number }>,
  isLowQuality: boolean
) {
  parts.forEach((p) => {
    const ownerPos = ownerPositions[p.owner];
    if (p.mode === 'boomerang_behind' || p.mode === 'tether_poke') {
      // Glowing magnetic energy tether connecting limb back to Mecca!
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(ownerPos.x, ownerPos.y - 62);
      ctx.quadraticCurveTo(
        (ownerPos.x + p.x) * 0.5,
        Math.min(ownerPos.y - 62, p.y) - 35,
        p.x,
        p.y
      );
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (p.mode === 'decoy_shell') {
      // Render full disassembled floating limb decoy silhouette!
      const bob = Math.sin(p.life * 0.25) * 4;
      drawSingleDetachedBodyPart(ctx, 'torso', p.x, p.y - 54 + bob, 0, isLowQuality, true);
      drawSingleDetachedBodyPart(ctx, 'lArm', p.x - 22, p.y - 56 + bob, 0.7, isLowQuality, true);
      drawSingleDetachedBodyPart(ctx, 'rArm', p.x + 22, p.y - 56 + bob, -0.7, isLowQuality, true);
      drawSingleDetachedBodyPart(ctx, 'lLeg', p.x - 14, p.y - 18, 1.4, isLowQuality, true);
      drawSingleDetachedBodyPart(ctx, 'rLeg', p.x + 14, p.y - 18, 1.7, isLowQuality, true);
      return;
    }

    if (p.mode === 'head_orbital' && p.laserActive && p.laserTargetX !== undefined && p.laserTargetY !== undefined) {
      ctx.save();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 18;
      if (!isLowQuality) {
        ctx.shadowColor = '#e879f9';
        ctx.shadowBlur = 24;
      }
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.laserTargetX, p.laserTargetY);
      ctx.stroke();

      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.laserTargetX, p.laserTargetY);
      ctx.stroke();
      ctx.restore();
    }

    drawSingleDetachedBodyPart(ctx, p.part, p.x, p.y, p.angle, isLowQuality, false);
  });
}

/**
 * Renders Mecca's crawling Cyber-Clamp Limb Snare Mines (`S+K`).
 */
export function drawMeccaPartTraps(
  ctx: CanvasRenderingContext2D,
  traps: MeccaPartTrap[],
  animFrame: number,
  isLowQuality: boolean
) {
  traps.forEach((t) => {
    ctx.save();
    ctx.translate(t.x, t.y - 8);
    if (!isLowQuality) {
      ctx.shadowColor = t.snapped ? '#e879f9' : '#22d3ee';
      ctx.shadowBlur = t.snapped ? 22 : 12;
    }

    // Pulsing magnetic snare ring on floor
    const ringR = t.snapped ? 42 : 24 + Math.sin(animFrame * 0.25) * 4;
    ctx.strokeStyle = t.snapped ? '#e879f9' : t.armed ? '#22d3ee' : '#64748b';
    ctx.lineWidth = t.snapped ? 4 : 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 6, ringR, ringR * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Mechanical spider-hand claw silhouette
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2.4;
    const jawOpen = t.snapped ? 0.15 : 0.75 + Math.sin(animFrame * 0.2) * 0.12;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * jawOpen);
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(side * 12, -16);
      ctx.lineTo(side * 4, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (t.snapped) {
      // Upward shock bolt on snare!
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(-10, -40);
      ctx.lineTo(8, -80);
      ctx.lineTo(0, -120);
      ctx.stroke();
    }

    ctx.restore();
  });
}

/**
 * Renders Ult 3: All 6 body parts transformed & interlocked mid-air into
 * a floating Cyber Siege Rail-Cannon firing a zigzagging plasma beam!
 */
export function drawMeccaBodyCannon(
  ctx: CanvasRenderingContext2D,
  cannon: MeccaBodyCannon,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(cannon.x, cannon.y);
  ctx.scale(cannon.dir, 1);

  if (!isLowQuality) {
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 24;
  }

  // Legs locked back as stabilizer tripod struts
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-42, -14, 34, 11, 4);
  ctx.roundRect(-42, 4, 34, 11, 4);
  ctx.fill();
  ctx.stroke();

  // Torso as glowing central plasma core chamber
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-14, -18, 36, 36, 6);
  ctx.fill();
  ctx.stroke();

  // Twin arms extended forward as twin rail-gun accelerator barrels
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#22d3ee';
  ctx.fillRect(18, -15, 44, 9);
  ctx.strokeRect(18, -15, 44, 9);
  ctx.fillRect(18, 6, 44, 9);
  ctx.strokeRect(18, 6, 44, 9);

  // Head locked on top as holographic targeting scope!
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#e879f9';
  ctx.beginPath();
  ctx.arc(4, -27, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(5, -30, 9, 5);

  // Glowing charge core between twin barrels
  const chargeR = 6 + cannon.chargeProgress * 12;
  ctx.fillStyle = cannon.firing ? '#ffffff' : '#22d3ee';
  ctx.beginPath();
  ctx.arc(60, 0, chargeR, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Firing zigzagging tricky plasma rail-beam in world space
  if (cannon.firing) {
    ctx.save();
    const startX = cannon.x + cannon.dir * 62;
    const startY = cannon.y;
    const segments = 6;
    const dx = cannon.beamEndX - startX;
    const dy = cannon.beamEndY - startY;

    const buildPath = () => {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      for (let i = 1; i < segments; i++) {
        const t = i / segments;
        const jag = (i % 2 === 0 ? 1 : -1) * Math.sin(cannon.zigzagSeed + i * 1.9) * 26;
        ctx.lineTo(startX + dx * t, startY + dy * t + jag);
      }
      ctx.lineTo(cannon.beamEndX, cannon.beamEndY);
    };

    if (!isLowQuality) {
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 32;
    }
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    buildPath();
    ctx.stroke();

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 14;
    buildPath();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    buildPath();
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Renders Ult 4: Spinning 12-Part Magnetic Scrap Singularity Cage & Omega Reassembly Crash.
 */
export function drawMeccaScatterVortex(
  ctx: CanvasRenderingContext2D,
  vortex: MeccaScatterVortex,
  isLowQuality: boolean
) {
  ctx.save();
  const r = vortex.collapsing
    ? Math.max(16, vortex.radius * (1 - vortex.collapseProgress))
    : vortex.radius;

  // Outer magnetic cage ring
  ctx.strokeStyle = vortex.collapsing ? '#e879f9' : '#22d3ee';
  ctx.lineWidth = vortex.collapsing ? 6 : 3;
  if (!isLowQuality) {
    ctx.shadowColor = vortex.collapsing ? '#e879f9' : '#22d3ee';
    ctx.shadowBlur = 24;
  }
  ctx.beginPath();
  ctx.arc(vortex.centerX, vortex.centerY, r, 0, Math.PI * 2);
  ctx.stroke();

  const partsList: MeccaBodyPartName[] = [
    'head',
    'rArm',
    'lLeg',
    'torso',
    'lArm',
    'rLeg',
    'rArm',
    'lLeg',
    'head',
    'lArm',
    'rLeg',
    'torso',
  ];

  partsList.forEach((part, idx) => {
    const a = vortex.rotation + (idx * Math.PI * 2) / partsList.length;
    const px = vortex.centerX + Math.cos(a) * r;
    const py = vortex.centerY + Math.sin(a) * (r * 0.78);
    drawSingleDetachedBodyPart(ctx, part, px, py, a + Math.PI / 2, isLowQuality, false);
  });

  if (vortex.collapsing && vortex.collapseProgress > 0.65) {
    ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.beginPath();
    ctx.arc(vortex.centerX, vortex.centerY, (vortex.collapseProgress - 0.65) * 420, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Renders Mecca's idle + floating orbiting detached limb showcase on Character Select canvas.
 */
export function drawMeccaShowcaseExtra(
  ctx: CanvasRenderingContext2D,
  animFrame: number,
  isLowQuality: boolean
) {
  const orbitR = 72;
  const a1 = animFrame * 0.045;
  const a2 = a1 + Math.PI;
  drawSingleDetachedBodyPart(
    ctx,
    'rArm',
    Math.cos(a1) * orbitR,
    -64 + Math.sin(a1 * 1.4) * 20,
    a1 + 0.5,
    isLowQuality
  );
  drawSingleDetachedBodyPart(
    ctx,
    'lLeg',
    Math.cos(a2) * orbitR,
    -52 + Math.sin(a2 * 1.4) * 20,
    a2 - 0.4,
    isLowQuality
  );
}
