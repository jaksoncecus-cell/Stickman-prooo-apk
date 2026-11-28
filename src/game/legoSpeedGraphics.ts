/**
 * Full-body LEGO Man Speed (Lego Man + Scarlet Speedforce Flash) renderer,
 * fast 5-hit Speed-Brick combo specs, Far M1 volt brick bolts, afterimages,
 * and 4 Speedforce-Brick Ultimates VFX system.
 */

import { computeFlashVortexOrbitPoint } from './combatRules';
import { createLegoBrickBurst, LegoBrickParticle, stepLegoBrickParticles } from './legoManGraphics';

export const LEGOSPEED_SCALE = 1.16;
export const LEGOSPEED_MAX_HP = 1320;
export const LEGOSPEED_COMBO_MAX_HITS = 5;
export const LEGOSPEED_COMBO_WINDOW_FRAMES = 58;
export const LEGOSPEED_FAR_M1_COOLDOWN_FRAMES = 62;

export interface LegoSpeedComboStepSpec {
  step: 1 | 2 | 3 | 4 | 5;
  name: string;
  stateName: 'punch_1' | 'punch_2' | 'punch_3' | 'punch_4' | 'punch_5';
  hitDelayMs: number;
  durationMs: number;
  rangePx: number;
  lungeVelX: number;
  damageType:
    | 'legospeed_hit_1'
    | 'legospeed_hit_2'
    | 'legospeed_hit_3'
    | 'legospeed_hit_4'
    | 'legospeed_hit_5';
  hitStopFrames: number;
  screenShake: number;
}

export const LEGOSPEED_COMBO_STEPS: readonly LegoSpeedComboStepSpec[] = [
  {
    step: 1,
    name: 'VOLT CLAW JAB',
    stateName: 'punch_1',
    hitDelayMs: 46,
    durationMs: 128,
    rangePx: 162,
    lungeVelX: 8,
    damageType: 'legospeed_hit_1',
    hitStopFrames: 2,
    screenShake: 7,
  },
  {
    step: 2,
    name: 'SPEED-STUD CROSS',
    stateName: 'punch_2',
    hitDelayMs: 52,
    durationMs: 138,
    rangePx: 166,
    lungeVelX: 9,
    damageType: 'legospeed_hit_2',
    hitStopFrames: 2,
    screenShake: 9,
  },
  {
    step: 3,
    name: 'FLASH BRICK FLURRY',
    stateName: 'punch_3',
    hitDelayMs: 56,
    durationMs: 148,
    rangePx: 170,
    lungeVelX: 10,
    damageType: 'legospeed_hit_3',
    hitStopFrames: 3,
    screenShake: 12,
  },
  {
    step: 4,
    name: 'THUNDER BOOT ROUNDHOUSE',
    stateName: 'punch_4',
    hitDelayMs: 68,
    durationMs: 178,
    rangePx: 180,
    lungeVelX: 12,
    damageType: 'legospeed_hit_4',
    hitStopFrames: 4,
    screenShake: 16,
  },
  {
    step: 5,
    name: 'MACH-10 BRICK BOOM PALM',
    stateName: 'punch_5',
    hitDelayMs: 86,
    durationMs: 225,
    rangePx: 192,
    lungeVelX: 14,
    damageType: 'legospeed_hit_5',
    hitStopFrames: 7,
    screenShake: 24,
  },
];

export const LEGOSPEED_UPPERCUT_SPEC = {
  name: 'RISING SPEED-BOLT UPPERCUT',
  hitDelayMs: 74,
  durationMs: 215,
  rangePx: 172,
  damageType: 'legospeed_uppercut' as const,
  hitStopFrames: 5,
  screenShake: 18,
};

export function getLegoSpeedComboStepSpec(comboIndex: number): LegoSpeedComboStepSpec {
  const clamped = Math.max(1, Math.min(LEGOSPEED_COMBO_MAX_HITS, Math.floor(comboIndex))) - 1;
  return LEGOSPEED_COMBO_STEPS[clamped];
}

// ============================================================================
// World VFX Structures
// ============================================================================

export interface LegoSpeedAfterimage {
  x: number;
  y: number;
  dir: number;
  life: number;
  maxLife: number;
  tint: string;
  lean: number;
}

export interface LegoSpeedBrickBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  rot: number;
  life: number;
  maxLife: number;
  color: string;
  hitDealt: boolean;
}

export interface LegoSpeedCannonBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dir: number;
  life: number;
  maxLife: number;
  frame: number;
}

export interface LegoSpeedMirageSlash {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  color: string;
  width: number;
}

export interface LegoSpeedVortex {
  centerX: number;
  groundY: number;
  life: number;
  maxLife: number;
  phase: 'vortex' | 'windup' | 'impact';
  spinAngle: number;
  radius: number;
  height: number;
}

export interface LegoSpeedImpactRing {
  x: number;
  y: number;
  dir: number;
  life: number;
  maxLife: number;
  radius: number;
  color: string;
}

export interface LegoSpeedVfxState {
  afterimages: LegoSpeedAfterimage[];
  bolts: LegoSpeedBrickBolt[];
  cannons: LegoSpeedCannonBeam[];
  mirages: LegoSpeedMirageSlash[];
  vortices: LegoSpeedVortex[];
  impacts: LegoSpeedImpactRing[];
  bricks: LegoBrickParticle[];
}

export function createLegoSpeedVfxState(): LegoSpeedVfxState {
  return {
    afterimages: [],
    bolts: [],
    cannons: [],
    mirages: [],
    vortices: [],
    impacts: [],
    bricks: [],
  };
}

export function resetLegoSpeedVfxState(vfx: LegoSpeedVfxState): void {
  vfx.afterimages.length = 0;
  vfx.bolts.length = 0;
  vfx.cannons.length = 0;
  vfx.mirages.length = 0;
  vfx.vortices.length = 0;
  vfx.impacts.length = 0;
  vfx.bricks.length = 0;
}

export function stepLegoSpeedVfx(
  vfx: LegoSpeedVfxState,
  ts: number,
  floorY: number,
  arenaWidth: number
): void {
  for (let i = vfx.afterimages.length - 1; i >= 0; i--) {
    vfx.afterimages[i].life -= ts;
    if (vfx.afterimages[i].life <= 0) vfx.afterimages.splice(i, 1);
  }
  for (let i = vfx.bolts.length - 1; i >= 0; i--) {
    const b = vfx.bolts[i];
    b.x += b.vx * ts;
    b.y += b.vy * ts;
    b.rot += 0.36 * ts * b.dir;
    b.life -= ts;
    if (b.life <= 0 || b.x < -80 || b.x > arenaWidth + 80) {
      vfx.bolts.splice(i, 1);
    }
  }
  for (let i = vfx.cannons.length - 1; i >= 0; i--) {
    vfx.cannons[i].life -= ts;
    vfx.cannons[i].frame += ts;
    if (vfx.cannons[i].life <= 0) vfx.cannons.splice(i, 1);
  }
  for (let i = vfx.mirages.length - 1; i >= 0; i--) {
    vfx.mirages[i].life -= ts;
    if (vfx.mirages[i].life <= 0) vfx.mirages.splice(i, 1);
  }
  for (let i = vfx.vortices.length - 1; i >= 0; i--) {
    const v = vfx.vortices[i];
    v.life -= ts;
    v.spinAngle += 0.42 * ts;
    if (v.life <= 0) vfx.vortices.splice(i, 1);
  }
  for (let i = vfx.impacts.length - 1; i >= 0; i--) {
    vfx.impacts[i].life -= ts;
    if (vfx.impacts[i].life <= 0) vfx.impacts.splice(i, 1);
  }
  vfx.bricks = stepLegoBrickParticles(vfx.bricks, ts, floorY);
}

function drawJaggedLightningBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitter: number,
  seed: number,
  color: string,
  lineWidth: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const wave = Math.sin(seed * 1.7 + i * 3.1) * jitter;
    ctx.lineTo(x1 + dx * t + nx * wave, y1 + dy * t + ny * wave);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawLegoSpeedWorldVfx(
  ctx: CanvasRenderingContext2D,
  vfx: LegoSpeedVfxState,
  animFrame: number,
  isLowQuality = false
): void {
  // 1. Scarlet & Gold LEGO Speed Ghost Afterimages
  for (const img of vfx.afterimages) {
    const ratio = Math.max(0, img.life / img.maxLife);
    if (ratio <= 0) continue;
    ctx.save();
    ctx.globalAlpha = ratio * 0.42;
    ctx.translate(img.x, img.y);
    ctx.scale(img.dir, LEGOSPEED_SCALE);
    ctx.rotate(img.lean);

    // Minifig silhouette + stud
    ctx.fillStyle = img.tint;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-14, -44, 28, 42, 3);
    ctx.roundRect(-18, -92, 36, 44, 4);
    ctx.roundRect(-13, -128, 26, 28, 6);
    ctx.fill();
    ctx.stroke();
    // Top stud
    ctx.fillRect(-7, -135, 14, 7);
    // Wing bolt silhouette
    ctx.beginPath();
    ctx.moveTo(-12, -114);
    ctx.lineTo(-27, -126);
    ctx.lineTo(-16, -108);
    ctx.closePath();
    ctx.fill();

    if (!isLowQuality) {
      drawJaggedLightningBolt(ctx, -38, -82, 12, -74, 4, 8, animFrame + img.x, '#facc15', 2.2);
    }
    ctx.restore();
  }

  // 2. Far M1 Flying Volt-Charged LEGO Brick Bolts
  for (const bolt of vfx.bolts) {
    ctx.save();
    ctx.translate(bolt.x, bolt.y);
    ctx.rotate(bolt.rot);

    if (!isLowQuality) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2x1 Studded LEGO Brick Projectile
    ctx.fillStyle = bolt.color;
    ctx.strokeStyle = '#09111F';
    ctx.lineWidth = 2;
    ctx.fillRect(-14, -8, 28, 16);
    ctx.strokeRect(-14, -8, 28, 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-10, -13, 8, 5);
    ctx.strokeRect(-10, -13, 8, 5);
    ctx.fillRect(2, -13, 8, 5);
    ctx.strokeRect(2, -13, 8, 5);

    drawJaggedLightningBolt(ctx, -26 * bolt.dir, -2, 18 * bolt.dir, 2, 4, 7, animFrame + bolt.x, '#fef08a', 2.4);
    ctx.restore();
  }

  // 3. Ult 1: Volt Brick Cannon Beams
  for (const beam of vfx.cannons) {
    const ratio = Math.max(0, beam.life / beam.maxLife);
    ctx.save();
    ctx.globalAlpha = Math.min(1, ratio * 1.25);

    // Outer scarlet & yellow speed beam
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 34 * ratio;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 18 * ratio;
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6 * ratio;
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();

    drawJaggedLightningBolt(ctx, beam.x1, beam.y1 - 12, beam.x2, beam.y2 - 8, 8, 16, beam.frame, '#38bdf8', 3);
    drawJaggedLightningBolt(ctx, beam.x1, beam.y1 + 12, beam.x2, beam.y2 + 8, 8, 16, beam.frame + 4, '#fde047', 3);
    ctx.restore();
  }

  // 4. Ult 2: Speed-Stud Mirage Slashes
  for (const s of vfx.mirages) {
    const ratio = Math.max(0, s.life / s.maxLife);
    ctx.save();
    ctx.globalAlpha = ratio;
    drawJaggedLightningBolt(ctx, s.x1, s.y1, s.x2, s.y2, 6, 12, animFrame, s.color, s.width * ratio);
    drawJaggedLightningBolt(ctx, s.x1, s.y1, s.x2, s.y2, 6, 5, animFrame + 2, '#ffffff', Math.max(2, s.width * 0.4 * ratio));
    ctx.restore();
  }

  // 5. Ult 3: Speedforce Brick Tornado Vortex
  for (const v of vfx.vortices) {
    const ratio = Math.max(0, v.life / v.maxLife);
    ctx.save();
    ctx.globalAlpha = Math.min(1, ratio * 1.4);

    // Conical spiral lightning + studded rings
    const bands = isLowQuality ? 4 : 7;
    for (let i = 0; i < bands; i++) {
      const t = i / bands;
      const y = v.groundY - t * v.height;
      const rx = v.radius * (0.45 + t * 0.85);
      const ry = 14 + t * 14;
      ctx.strokeStyle = i % 2 === 0 ? '#ef4444' : '#facc15';
      ctx.lineWidth = 4 - t * 1.2;
      ctx.beginPath();
      ctx.ellipse(v.centerX, y, rx, ry, 0, v.spinAngle + i, v.spinAngle + i + Math.PI * 1.45);
      ctx.stroke();

      // Orbiting LEGO brick riding vortex edge
      const pt = computeFlashVortexOrbitPoint(v.centerX, y, v.spinAngle + i * 1.1, rx, ry);
      ctx.fillStyle = i % 3 === 0 ? '#D01012' : i % 3 === 1 ? '#F5CD2F' : '#0055BF';
      ctx.strokeStyle = '#09111F';
      ctx.lineWidth = 1.4;
      ctx.fillRect(pt.x - 7, pt.y - 4, 14, 8);
      ctx.strokeRect(pt.x - 7, pt.y - 4, 14, 8);
    }
    ctx.restore();
  }

  // 6. Shockwave & Infinite Punch Impact Rings
  for (const imp of vfx.impacts) {
    const prog = 1 - Math.max(0, imp.life / imp.maxLife);
    const alpha = Math.max(0, 1 - prog);
    const curR = imp.radius * (0.35 + prog * 0.9);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = imp.color;
    ctx.lineWidth = 8 * (1 - prog * 0.7);
    ctx.beginPath();
    ctx.arc(imp.x, imp.y, curR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * (1 - prog * 0.6);
    ctx.beginPath();
    ctx.arc(imp.x, imp.y, curR * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Physical Flying ABS LEGO Brick Particles
  for (const p of vfx.bricks) {
    const alpha = Math.min(1, p.life / 12);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#09111F';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-p.width * 0.5, -p.height * 0.5, p.width, p.height);
    ctx.strokeRect(-p.width * 0.5, -p.height * 0.5, p.width, p.height);
    if (p.studs === 2) {
      ctx.fillRect(-p.width * 0.34, -p.height * 0.5 - 3.5, 5, 3.5);
      ctx.strokeRect(-p.width * 0.34, -p.height * 0.5 - 3.5, 5, 3.5);
      ctx.fillRect(p.width * 0.08, -p.height * 0.5 - 3.5, 5, 3.5);
      ctx.strokeRect(p.width * 0.08, -p.height * 0.5 - 3.5, 5, 3.5);
    } else {
      ctx.fillRect(-3, -p.height * 0.5 - 3.5, 6, 3.5);
      ctx.strokeRect(-3, -p.height * 0.5 - 3.5, 6, 3.5);
    }
    ctx.restore();
  }
}

export function spawnLegoSpeedBrickExplosion(
  vfx: LegoSpeedVfxState,
  x: number,
  y: number,
  dir: number,
  count = 8,
  isHeavy = false
): void {
  const burst = createLegoBrickBurst(x, y, dir, count, isHeavy, Math.round(x));
  vfx.bricks.push(...burst);
  if (vfx.bricks.length > 72) {
    vfx.bricks.splice(0, vfx.bricks.length - 72);
  }
}

// ============================================================================
// Full-Body LEGO Man Speed Minifigure Canvas Renderer
// ============================================================================

export interface LegoSpeedAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

function drawSpeedLegoLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  legAngle: number,
  isFront: boolean,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(-legAngle);

  // Scarlet Red Speedforce LEGO legs with bright yellow speed boots!
  const legFill = isFront ? '#D01012' : '#991b1b';
  const bootFill = isFront ? '#F5CD2F' : '#ca8a04';

  ctx.fillStyle = legFill;
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-8.5, 0, 17, 30, 2);
  ctx.fill();
  ctx.stroke();

  // Golden side stripe on thigh
  ctx.fillStyle = '#F5CD2F';
  ctx.fillRect(-2, 4, 4, 22);

  // Dual-molded Yellow Flash Speed Boot
  ctx.fillStyle = bootFill;
  ctx.beginPath();
  ctx.roundRect(-8.5, 29, 23, 15, 2);
  ctx.fill();
  ctx.stroke();

  // Boot lightning cuff notch
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-7.5, 28, 15, 4);

  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-6, 3, 3.5, 23);
  }
  ctx.restore();
}

function drawSpeedLegoArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  armAngle: number,
  forearmBend: number,
  reach: number,
  isFront: boolean,
  isAttacking: boolean,
  animFrame: number,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(-armAngle);

  const sleeveFill = isFront ? '#D01012' : '#991b1b';
  const cuffFill = '#F5CD2F';

  // Upper LEGO Arm
  ctx.fillStyle = sleeveFill;
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-6.5, -2, 13, 21 + reach * 0.4, 5);
  ctx.fill();
  ctx.stroke();

  // Golden Flash lightning forearm trim
  ctx.translate(0, 16 + reach * 0.35);
  ctx.rotate(forearmBend);

  ctx.fillStyle = sleeveFill;
  ctx.beginPath();
  ctx.roundRect(-6, 0, 12, 17 + reach * 0.3, 4);
  ctx.fill();
  ctx.stroke();

  // Golden Wrist Bolt Cuff
  ctx.fillStyle = cuffFill;
  ctx.fillRect(-6.5, 11 + reach * 0.25, 13, 4.5);
  ctx.strokeRect(-6.5, 11 + reach * 0.25, 13, 4.5);

  // Classic Yellow Minifig C-Claw Hand
  ctx.translate(0, 23 + reach * 0.3);
  ctx.rotate(0.18);

  if (isAttacking && !isLowQuality) {
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12 + Math.sin(animFrame * 0.6) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#F5CD2F';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0.52, Math.PI * 2 - 0.52, false);
  ctx.arc(0, 0, 4.8, Math.PI * 2 - 0.52, 0.52, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws LEGO Man Speed (Minifigure + Scarlet Speedforce Flash gear & lightning aura)
 * with `(0, 0)` aligned cleanly to the floor under his boots!
 */
export function drawFullLegoManSpeedCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: LegoSpeedAngles,
  isLowQuality = false
): void {
  const isRun = state === 'run' || state === 'dash';
  const isPunch =
    state.startsWith('punch') || state === 'far_m1_legospeed' || state === 'uppercut';
  const isUlt = state.startsWith('legospeed_ult');

  const bodyLeanRad =
    state === 'dash'
      ? 0.42
      : state === 'run'
      ? 0.26
      : (angles.body * Math.PI) / 180;

  const legCycle = isRun ? Math.sin(frame * 0.48) : 0;
  const lLegAngle = isRun ? legCycle * 0.72 : (angles.lLeg[0] * Math.PI) / 180;
  const rLegAngle = isRun ? -legCycle * 0.72 : (angles.rLeg[0] * Math.PI) / 180;

  const frontArmAng = isRun
    ? -legCycle * 0.78 - 0.35
    : (angles.rArm[0] * Math.PI) / 180;
  const backArmAng = isRun
    ? legCycle * 0.78 + 0.35
    : (angles.lArm[0] * Math.PI) / 180;

  const frontBend = isPunch ? -0.15 : 0.45;
  const backBend = 0.48;
  const reachBoost = isPunch ? 11 : 0;
  const bobY = isRun ? -Math.abs(Math.cos(frame * 0.48)) * 5 : isUlt ? -6 : 0;

  ctx.save();

  // Floor contact shadow
  ctx.fillStyle = isUlt || state === 'dash' ? 'rgba(250, 204, 21, 0.42)' : 'rgba(0, 0, 0, 0.46)';
  ctx.beginPath();
  ctx.ellipse(2, 1.5, 32, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Speedforce Lightning Trail Aura behind legs/torso during movement or attacks
  if ((isRun || isPunch || isUlt) && !isLowQuality) {
    drawJaggedLightningBolt(ctx, -44, -84, -8, -76, 4, 8, frame, '#F5CD2F', 2.8);
    drawJaggedLightningBolt(ctx, -38, -44, -6, -38, 4, 7, frame + 3, '#38BDF8', 2.2);
  }

  // 1. Back Leg
  drawSpeedLegoLeg(ctx, -4, -44 + bobY * 0.5, lLegAngle, false, isLowQuality);

  // 2. Golden Flash Waist Belt Brick
  ctx.save();
  ctx.translate(0, -48 + bobY * 0.65);
  ctx.fillStyle = '#D01012';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-18, -5, 36, 10, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F5CD2F';
  ctx.fillRect(-16, -2.5, 32, 5);
  ctx.strokeRect(-4, -3.5, 10, 7);
  ctx.restore();

  // 3. Front Leg
  drawSpeedLegoLeg(ctx, 4, -44 + bobY * 0.5, rLegAngle, true, isLowQuality);

  // 4. Upper Body Pivot
  ctx.save();
  ctx.translate(0, -52 + bobY);
  ctx.rotate(bodyLeanRad);

  // 4a. Back Arm
  drawSpeedLegoArm(
    ctx,
    -15,
    -36,
    backArmAng,
    backBend,
    0,
    false,
    isPunch || isUlt,
    frame,
    isLowQuality
  );

  // 4b. Classic Trapezoidal LEGO Torso in Scarlet Flash Red
  const torsoGrad = ctx.createLinearGradient(-22, -42, 22, 0);
  torsoGrad.addColorStop(0, '#991b1b');
  torsoGrad.addColorStop(0.35, '#D01012');
  torsoGrad.addColorStop(0.75, '#ef4444');
  torsoGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-17, -42);
  ctx.lineTo(17, -42);
  ctx.lineTo(22, 0);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden Flash Belt Stripe + Circular 2x2 Chest Emblem with Lightning Bolt!
  ctx.fillStyle = '#F5CD2F';
  ctx.fillRect(-20, -6, 40, 5);

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(2, -23, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Classic Zigzag Flash Lightning Bolt across the LEGO badge
  ctx.fillStyle = '#F5CD2F';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(4, -34);
  ctx.lineTo(-3, -23);
  ctx.lineTo(3, -23);
  ctx.lineTo(-1, -12);
  ctx.lineTo(8, -25);
  ctx.lineTo(2, -25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4c. Neck Peg + LEGO Minifig Head with Scarlet Flash Cowl, Top Stud & Golden Ear Wings!
  ctx.save();
  ctx.translate(0, -42);
  ctx.rotate((angles.head * Math.PI) / 180);

  // Yellow Neck Peg
  ctx.fillStyle = '#ca8a04';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-6.5, -6, 13, 7);
  ctx.strokeRect(-6.5, -6, 13, 7);

  // Classic Yellow LEGO Chin/Jaw Base
  ctx.fillStyle = '#F5CD2F';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(-15, -36, 30, 30, 7);
  ctx.fill();
  ctx.stroke();

  // Molded Scarlet Flash LEGO Cowl Helmet covering top 70% of head (exposing yellow LEGO smile jaw!)
  ctx.fillStyle = '#D01012';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-15.5, -36.5, 31, 21, [7, 7, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // Top Cylindrical Scarlet LEGO Stud on Helmet
  ctx.fillStyle = '#D01012';
  ctx.beginPath();
  ctx.roundRect(-8, -44.5, 16, 8.5, 2.2);
  ctx.fill();
  ctx.stroke();
  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.fillRect(-5, -43, 4, 5.5);
  }

  // Sculpted Golden Flash Ear Lightning Wings mounted cleanly on temple studs!
  ctx.fillStyle = '#F5CD2F';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-6, -24);
  ctx.lineTo(-24, -40);
  ctx.lineTo(-14, -27);
  ctx.lineTo(-22, -26);
  ctx.lineTo(-8, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Cyan-Gold Speedforce Eye Visor Lenses on the Cowl
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-1, -25.5);
  ctx.lineTo(12, -27.5);
  ctx.lineTo(10, -20.5);
  ctx.lineTo(-1, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Confident Printed LEGO Smile on Yellow Jaw
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(4.5, -13.5, 4.8, 0.15, Math.PI - 0.35);
  ctx.stroke();

  ctx.restore(); // end head

  // 4d. Front Arm
  drawSpeedLegoArm(
    ctx,
    13,
    -36,
    frontArmAng,
    frontBend,
    reachBoost,
    true,
    isPunch || isUlt,
    frame,
    isLowQuality
  );

  // Kinetic Speedforce Attack Smear on active punches/uppercut
  if (isPunch || isUlt) {
    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.strokeStyle = '#F5CD2F';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(16, -22, 54, -1.05, 0.75);
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(18, -22, 62, -0.9, 0.65);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end upper body
  ctx.restore();
}
