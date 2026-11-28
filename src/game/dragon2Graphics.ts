/**
 * SVG-driven Full-On Dragon rendering engine for "Drag On 2" (True Sovereign Wyrm).
 * Uses authentic SVG vector Path2D silhouettes, articulated bat-wyrm wings,
 * hinged roaring jaw, sinusoidal multi-segment tail with spade tip,
 * and elemental dragon breath / meteor apocalypse VFX.
 */

export interface Dragon2PoseParams {
  wingAngle: number;      // radians, primary front wing flap
  backWingAngle: number;  // radians, rear wing offset flap
  jawOpen: number;        // 0..1 jaw articulation
  tailPhase: number;      // radians for tail undulation
  breathGlow: number;     // 0..1 chest/mouth molten glow intensity
  bodyPitch: number;      // radians torso lean
  headPitch: number;      // radians head tilt
}

export interface Dragon2Fireball {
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
  hasHit: boolean;
}

export interface Dragon2FlameBreath {
  x: number;
  y: number;
  dir: number;
  length: number;
  spread: number;
  life: number;
  maxLife: number;
  frame: number;
}

export interface Dragon2Meteor {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  radius: number;
  life: number;
  impacted: boolean;
}

export interface Dragon2ClawArc {
  x: number;
  y: number;
  dir: number;
  radius: number;
  startAngle: number;
  endAngle: number;
  color: string;
  life: number;
  maxLife: number;
}

/**
 * Crisp hand-crafted SVG path data shared by both the React <svg> preview
 * and the 60fps HTML5 Canvas Path2D dragon renderer.
 */
export const DRAGON2_SVG_PATHS = {
  // Wing membrane rooted at shoulder (0, 0), sweeping up & back-left (-108, -76)
  wingMembrane:
    'M 0,0 C -18,-36 -46,-68 -96,-78 C -86,-52 -84,-34 -98,-12 C -74,-18 -62,-6 -68,14 C -46,2 -34,12 -38,28 C -20,16 -8,14 0,0 Z',
  wingBone:
    'M 0,0 C -18,-34 -46,-66 -96,-78 L -90,-72 C -46,-58 -22,-30 -4,4 Z',
  wingFinger1: 'M -42,-44 Q -68,-26 -98,-12',
  wingFinger2: 'M -30,-30 Q -52,-8 -68,14',
  wingFinger3: 'M -18,-18 Q -30,4 -38,28',
  wingClaw: 'M -94,-77 L -108,-86 L -90,-70 Z',

  // Muscular dragon torso centered around origin (neck top at ~12,-34, hip at ~-12,18)
  torso:
    'M -14,20 C -26,4 -24,-22 -8,-40 C 2,-48 16,-44 22,-30 C 28,-12 20,10 6,22 C -2,26 -10,25 -14,20 Z',
  bellyPlates:
    'M 2,-32 C 14,-22 18,-4 8,18 L -2,18 C 4,0 2,-18 -6,-30 Z',
  chestCore:
    'M 8,-24 C 15,-22 17,-12 12,-5 C 7,-1 2,-6 3,-14 C 3,-20 5,-25 8,-24 Z',

  // Dorsal spine ridges along back
  dorsalSpines:
    'M -12,-34 L -24,-46 L -16,-24 L -28,-32 L -19,-14 L -31,-18 L -21,-2 L -32,-2 L -18,10 Z',

  // Dragon Skull & Upper Snout rooted at neck pivot (0, 0), facing +X
  skull:
    'M -14,-10 C -8,-24 10,-24 24,-14 L 46,-8 C 52,-6 52,1 46,3 L 22,5 L 4,10 L -14,6 Z',
  crownHorns:
    'M -4,-16 C -16,-32 -34,-44 -54,-46 C -36,-34 -22,-22 -12,-8 Z',
  browHorn:
    'M 6,-18 C -2,-28 -14,-36 -26,-36 C -14,-28 -4,-20 2,-12 Z',
  eyeOuter:
    'M 8,-10 Q 17,-15 24,-10 Q 17,-5 8,-10 Z',
  upperFangs:
    'M 28,2 L 31,10 L 35,2 Z M 38,1 L 41,9 L 44,1 Z M 18,3 L 21,9 L 24,3 Z',

  // Hinged Lower Jaw rooted near skull base (2, 4)
  lowerJaw:
    'M -4,0 L 38,1 C 42,2 41,7 36,8 L 8,10 L -6,6 Z',
  lowerFangs:
    'M 24,1 L 27,-5 L 30,1 Z M 33,1 L 36,-4 L 38,1 Z',

  // Clawed Dragon Forearm rooted at shoulder (0, 0)
  forearm:
    'M -4,-4 L 18,10 L 36,6 L 34,14 L 15,20 L -6,4 Z',
  forearmClaws:
    'M 34,6 L 46,2 L 36,10 Z M 35,10 L 47,11 L 35,14 Z M 32,14 L 42,19 L 30,16 Z',

  // Digitigrade Dragon Hind Leg rooted at hip (0, 0)
  hindLeg:
    'M -10,-2 C 6,-4 16,6 10,20 L -2,32 L 10,44 L 2,48 L -14,34 L -4,18 C -10,10 -14,4 -10,-2 Z',
  hindClaws:
    'M 8,43 L 22,45 L 9,48 Z M 4,46 L 16,52 L 1,49 Z',

  // Tail Flame-Spade Tip
  tailSpade:
    'M 0,0 L 14,-12 L 30,-4 L 22,0 L 32,7 L 13,11 Z',
} as const;

const path2DCache: Partial<Record<keyof typeof DRAGON2_SVG_PATHS, Path2D>> = {};

function getPath2D(key: keyof typeof DRAGON2_SVG_PATHS): Path2D | null {
  if (typeof Path2D === 'undefined') return null;
  if (!path2DCache[key]) {
    path2DCache[key] = new Path2D(DRAGON2_SVG_PATHS[key]);
  }
  return path2DCache[key]!;
}

/**
 * Pure animation math for Drag On 2's wings, roaring jaw, tail sway, and chest glow.
 */
export function computeDragon2Pose(frame: number, state: string): Dragon2PoseParams {
  const isBreath =
    state === 'far_m1_dragon2' ||
    state === 'dragon2_breath_ult' ||
    state === 'mega_strike';
  const isMeteor = state === 'dragon2_meteor_ult';
  const isDive = state === 'dragon2_dive_ult';
  const isAttack =
    state.startsWith('punch') || state === 'uppercut' || state === 'dash';

  let wingSpeed = 0.14;
  let wingAmp = 0.24;
  let wingBase = -0.15;
  let jawOpen = 0.14 + Math.max(0, Math.sin(frame * 0.06)) * 0.16;
  let breathGlow = 0.45 + Math.sin(frame * 0.1) * 0.15;
  let bodyPitch = Math.sin(frame * 0.08) * 0.03;
  let headPitch = Math.sin(frame * 0.08 - 0.6) * 0.04;

  if (state === 'run') {
    wingSpeed = 0.28;
    wingAmp = 0.38;
    wingBase = -0.25;
    bodyPitch = 0.26;
    headPitch = -0.14;
  } else if (state === 'dash') {
    wingSpeed = 0.4;
    wingAmp = 0.2;
    wingBase = -0.58;
    bodyPitch = 0.44;
    headPitch = -0.22;
    jawOpen = 0.55;
    breathGlow = 0.85;
  } else if (state === 'uppercut') {
    wingSpeed = 0.36;
    wingAmp = 0.48;
    wingBase = -0.35;
    bodyPitch = -0.28;
    headPitch = -0.3;
    jawOpen = 0.85;
    breathGlow = 0.95;
  } else if (isBreath) {
    wingSpeed = 0.24;
    wingAmp = 0.34;
    wingBase = -0.42;
    jawOpen = 0.95;
    breathGlow = 1.0;
    bodyPitch = 0.18;
    headPitch = -0.12;
  } else if (isDive) {
    wingSpeed = 0.42;
    wingAmp = 0.42;
    wingBase = -0.3;
    jawOpen = 0.88;
    breathGlow = 1.0;
    bodyPitch = 0.55;
    headPitch = 0.1;
  } else if (isMeteor) {
    wingSpeed = 0.32;
    wingAmp = 0.52;
    wingBase = -0.45;
    jawOpen = 0.92;
    breathGlow = 1.0;
    bodyPitch = -0.24;
    headPitch = -0.38;
  } else if (isAttack) {
    wingSpeed = 0.3;
    wingAmp = 0.32;
    wingBase = -0.25;
    jawOpen = 0.65;
    breathGlow = 0.8;
    bodyPitch = 0.22;
  } else if (state.startsWith('hit') || state === 'stunned' || state === 'KO') {
    wingAmp = 0.12;
    wingBase = 0.32;
    jawOpen = 0.45;
    breathGlow = 0.2;
    bodyPitch = -0.32;
  }

  return {
    wingAngle: wingBase + Math.sin(frame * wingSpeed) * wingAmp,
    backWingAngle: wingBase - 0.12 + Math.sin(frame * wingSpeed - 0.45) * (wingAmp * 0.9),
    jawOpen,
    tailPhase: frame * (isAttack || isDive ? 0.22 : 0.11),
    breathGlow,
    bodyPitch,
    headPitch,
  };
}

/**
 * Pure state stepper for Drag On 2's Far M1 Fireball Breath projectile.
 */
export function stepDragon2FireballState(
  x: number,
  y: number,
  vx: number,
  vy: number,
  life: number,
  ts: number,
  arenaWidth: number
): { x: number; y: number; life: number; active: boolean } {
  const nextX = x + vx * ts;
  const nextY = y + vy * ts;
  const nextLife = life - 0.018 * ts;
  const inBounds = nextX > 30 && nextX < arenaWidth - 30;
  return {
    x: nextX,
    y: nextY,
    life: nextLife,
    active: nextLife > 0 && inBounds,
  };
}

function drawWingAssembly(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  flapAngle: number,
  scale: number,
  isBackWing: boolean,
  isLowQuality: boolean
) {
  const memPath = getPath2D('wingMembrane');
  const bonePath = getPath2D('wingBone');
  const f1 = getPath2D('wingFinger1');
  const f2 = getPath2D('wingFinger2');
  const f3 = getPath2D('wingFinger3');
  const clawPath = getPath2D('wingClaw');
  if (!memPath || !bonePath) return;

  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(flapAngle);
  ctx.scale(scale, scale);

  if (!isLowQuality && !isBackWing) {
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 16;
  }

  // Wing membrane gradient
  const memGrad = ctx.createLinearGradient(0, 0, -96, -78);
  if (isBackWing) {
    memGrad.addColorStop(0, '#450a0a');
    memGrad.addColorStop(0.65, '#7f1d1d');
    memGrad.addColorStop(1, '#b91c1c');
  } else {
    memGrad.addColorStop(0, '#7f1d1d');
    memGrad.addColorStop(0.55, '#dc2626');
    memGrad.addColorStop(1, '#f97316');
  }
  ctx.fillStyle = memGrad;
  ctx.globalAlpha = isBackWing ? 0.85 : 0.94;
  ctx.fill(memPath);

  // Inner ember rib veins
  ctx.strokeStyle = isBackWing ? '#991b1b' : '#fbbf24';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  if (f1) ctx.stroke(f1);
  if (f2) ctx.stroke(f2);
  if (f3) ctx.stroke(f3);

  // Armored upper wing bone
  ctx.fillStyle = isBackWing ? '#991b1b' : '#ef4444';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.4;
  ctx.fill(bonePath);
  ctx.stroke(bonePath);

  if (clawPath) {
    ctx.fillStyle = '#fef3c7';
    ctx.fill(clawPath);
  }

  ctx.restore();
}

function drawDragonTail(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  tailPhase: number,
  isLowQuality: boolean
) {
  const segs = 10;
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const tx = hipX - t * 88;
    const ty = hipY + Math.sin(tailPhase - t * 3.1) * (10 + t * 14) - t * 8;
    pts.push({ x: tx, y: ty });
  }

  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 12;
  }

  // Thick tapered crimson tail
  for (let i = 0; i < pts.length - 1; i++) {
    const t = i / segs;
    ctx.strokeStyle = i % 2 === 0 ? '#dc2626' : '#991b1b';
    ctx.lineWidth = Math.max(4, 17 * (1 - t * 0.72));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();

    // Tail golden dorsal spikes
    if (i > 1 && i < segs - 1 && i % 2 === 0) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(pts[i].x - 3, pts[i].y);
      ctx.lineTo(pts[i].x - 6, pts[i].y - 11);
      ctx.lineTo(pts[i].x + 3, pts[i].y - 2);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Glowing tail spade tip
  const tip = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const tipAngle = Math.atan2(tip.y - prev.y, tip.x - prev.x);
  const spade = getPath2D('tailSpade');
  if (spade) {
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(tipAngle);
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.fill(spade);
    ctx.stroke(spade);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renders Drag On 2 as a FULL-ON articulated winged & tailed dragon on the arena canvas
 * using SVG Path2D geometry (no stickman body!).
 */
export function drawFullDragon2Canvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: {
    body: number;
    head: number;
    lArm: [number, number];
    rArm: [number, number];
    lLeg: [number, number];
    rLeg: [number, number];
  },
  isLowQuality = false
) {
  const pose = computeDragon2Pose(frame, state);
  const breathPulse = Math.sin(frame * 0.1) * 2.5;
  const isBreath =
    state === 'far_m1_dragon2' ||
    state === 'dragon2_breath_ult' ||
    state === 'mega_strike';
  const isUlt = state.startsWith('dragon2_');

  const torsoPath = getPath2D('torso');
  const bellyPath = getPath2D('bellyPlates');
  const corePath = getPath2D('chestCore');
  const spinePath = getPath2D('dorsalSpines');
  const skullPath = getPath2D('skull');
  const crownHorns = getPath2D('crownHorns');
  const browHorn = getPath2D('browHorn');
  const eyeOuter = getPath2D('eyeOuter');
  const upperFangs = getPath2D('upperFangs');
  const lowerJaw = getPath2D('lowerJaw');
  const lowerFangs = getPath2D('lowerFangs');
  const forearm = getPath2D('forearm');
  const forearmClaws = getPath2D('forearmClaws');
  const hindLeg = getPath2D('hindLeg');
  const hindClaws = getPath2D('hindClaws');

  ctx.save();
  // Ground shadow under dragon
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 48, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden Sovereign aura ring when in Ultimates
  if (isUlt && !isLowQuality) {
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 22;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(0, -56, 64 + Math.sin(frame * 0.25) * 6, 76, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Root body pivot lifted cleanly above arena floor
  ctx.translate(0, -52 + breathPulse * 0.5);
  const bodyAngle = (angles.body * Math.PI) / 180 * 0.45 + pose.bodyPitch;
  ctx.rotate(bodyAngle);

  // 1. Rear Wing (behind torso)
  drawWingAssembly(ctx, -10, -30, pose.backWingAngle, 1.05, true, isLowQuality);

  // 2. Whipping Dragon Tail (behind hip)
  drawDragonTail(ctx, -14, 16, pose.tailPhase, isLowQuality);

  // 3. Rear Clawed Arm (subtle swing)
  if (forearm && forearmClaws) {
    ctx.save();
    ctx.translate(4, -22);
    ctx.rotate(((angles.lArm[0] - 25) * Math.PI) / 180 * 0.35 - 0.15);
    ctx.fillStyle = '#7f1d1d';
    ctx.fill(forearm);
    ctx.fillStyle = '#fef3c7';
    ctx.fill(forearmClaws);
    ctx.restore();
  }

  // 4. Rear Hind Leg
  if (hindLeg && hindClaws) {
    ctx.save();
    ctx.translate(-14, 10);
    ctx.rotate((angles.lLeg[0] * Math.PI) / 180 * 0.45);
    ctx.fillStyle = '#7f1d1d';
    ctx.fill(hindLeg);
    ctx.fillStyle = '#fde68a';
    ctx.fill(hindClaws);
    ctx.restore();
  }

  // 5. Dorsal Spine Crest + Armored Scaled Dragon Torso
  if (spinePath) {
    ctx.fillStyle = '#f59e0b';
    ctx.fill(spinePath);
  }
  if (torsoPath) {
    const bodyGrad = ctx.createLinearGradient(-20, -42, 22, 24);
    bodyGrad.addColorStop(0, '#991b1b');
    bodyGrad.addColorStop(0.5, '#dc2626');
    bodyGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 1.3;
    ctx.fill(torsoPath);
    ctx.stroke(torsoPath);
  }
  if (bellyPath) {
    ctx.fillStyle = '#fbbf24';
    ctx.fill(bellyPath);
  }
  if (corePath) {
    ctx.save();
    ctx.globalAlpha = 0.55 + pose.breathGlow * 0.45;
    if (!isLowQuality) {
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 16;
    }
    ctx.fillStyle = '#fef08a';
    ctx.fill(corePath);
    ctx.restore();
  }

  // 6. Front Hind Leg
  if (hindLeg && hindClaws) {
    ctx.save();
    ctx.translate(-2, 12);
    ctx.rotate((angles.rLeg[0] * Math.PI) / 180 * 0.45);
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.1;
    ctx.fill(hindLeg);
    ctx.stroke(hindLeg);
    ctx.fillStyle = '#fef3c7';
    ctx.fill(hindClaws);
    ctx.restore();
  }

  // 7. Front Wing (glorious sweeping silhouette)
  drawWingAssembly(ctx, -14, -28, pose.wingAngle, 1.16, false, isLowQuality);

  // 8. Front Clawed Forearm (drives punch animations!)
  if (forearm && forearmClaws) {
    const isPunching = state.startsWith('punch') || state === 'uppercut';
    const armAngle = isPunching
      ? ((angles.rArm[0] + 65) * Math.PI) / 180 * 0.55
      : Math.sin(frame * 0.09) * 0.12;
    ctx.save();
    ctx.translate(10, -24);
    ctx.rotate(armAngle);
    ctx.scale(isPunching ? 1.18 : 1.0, isPunching ? 1.18 : 1.0);
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.fill(forearm);
    ctx.stroke(forearm);
    ctx.fillStyle = '#ffffff';
    ctx.fill(forearmClaws);
    ctx.restore();
  }

  // 9. Articulated Dragon Head, Swept Crown Horns & Hinged Roaring Jaw
  ctx.save();
  ctx.translate(14, -46);
  ctx.rotate((angles.head * Math.PI) / 180 * 0.4 + pose.headPitch);

  // Molten inner mouth glow when roaring/breathing fire
  if (pose.jawOpen > 0.25) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, pose.jawOpen * 0.9);
    const mouthGrad = ctx.createRadialGradient(28, 4, 2, 32, 4, 24);
    mouthGrad.addColorStop(0, '#ffffff');
    mouthGrad.addColorStop(0.4, '#fef08a');
    mouthGrad.addColorStop(0.75, '#f97316');
    mouthGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = mouthGrad;
    ctx.beginPath();
    ctx.arc(30, 4, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Lower jaw articulated downward
  if (lowerJaw) {
    ctx.save();
    ctx.translate(2, 4);
    ctx.rotate(pose.jawOpen * 0.42);
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.1;
    ctx.fill(lowerJaw);
    ctx.stroke(lowerJaw);
    if (lowerFangs) {
      ctx.fillStyle = '#ffffff';
      ctx.fill(lowerFangs);
    }
    ctx.restore();
  }

  // Crown & brow horns
  if (crownHorns) {
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = '#fbbf24';
    ctx.fill(crownHorns);
    if (browHorn) ctx.fill(browHorn);
    ctx.restore();
  }

  // Armored Skull
  if (skullPath) {
    const skullGrad = ctx.createLinearGradient(-12, -20, 46, 8);
    skullGrad.addColorStop(0, '#b91c1c');
    skullGrad.addColorStop(0.6, '#ef4444');
    skullGrad.addColorStop(1, '#dc2626');
    ctx.fillStyle = skullGrad;
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 1.2;
    ctx.fill(skullPath);
    ctx.stroke(skullPath);
  }
  if (upperFangs) {
    ctx.fillStyle = '#ffffff';
    ctx.fill(upperFangs);
  }

  // Blazing golden dragon eye
  if (eyeOuter) {
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = '#fef08a';
    ctx.fill(eyeOuter);
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(16, -10, 1.8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Active mouth flame jet on fire breath moves
  if (isBreath && !isLowQuality) {
    const flameR = 16 + Math.sin(frame * 0.5) * 4;
    const jGrad = ctx.createRadialGradient(48, 4, 2, 54, 4, flameR);
    jGrad.addColorStop(0, '#ffffff');
    jGrad.addColorStop(0.45, '#fde047');
    jGrad.addColorStop(0.8, '#ef4444');
    jGrad.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = jGrad;
    ctx.beginPath();
    ctx.arc(52, 4, flameR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end head
  ctx.restore(); // end dragon root
}

/**
 * Draws Drag On 2's Far M1 Blazing Dragon Fireball projectile.
 */
export function drawDragon2Fireball(
  ctx: CanvasRenderingContext2D,
  fb: Dragon2Fireball,
  frame: number,
  isLowQuality = false
) {
  ctx.save();
  ctx.translate(fb.x, fb.y);
  ctx.scale(fb.dir, 1);
  ctx.globalAlpha = Math.max(0, Math.min(1, fb.life));

  if (!isLowQuality) {
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 24;
  }

  // Swept dragon-flame comet wake
  const tailGrad = ctx.createLinearGradient(-fb.radius * 2.8, 0, fb.radius, 0);
  tailGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
  tailGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.8)');
  tailGrad.addColorStop(1, '#fef08a');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(fb.radius * 0.8, 0);
  ctx.quadraticCurveTo(-fb.radius * 0.5, -fb.radius * 0.95, -fb.radius * 2.8, Math.sin(frame * 0.4) * 6);
  ctx.quadraticCurveTo(-fb.radius * 0.5, fb.radius * 0.95, fb.radius * 0.8, 0);
  ctx.fill();

  // Molten orb core
  const orbGrad = ctx.createRadialGradient(4, 0, 2, 0, 0, fb.radius);
  orbGrad.addColorStop(0, '#ffffff');
  orbGrad.addColorStop(0.35, '#fef08a');
  orbGrad.addColorStop(0.7, '#f97316');
  orbGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(0, 0, fb.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws Ult 1: Cataclysmic Flame Breath — colossal sweeping plasma-fire torrent!
 */
export function drawDragon2FlameBreath(
  ctx: CanvasRenderingContext2D,
  breath: Dragon2FlameBreath,
  isLowQuality = false
) {
  const alpha = Math.max(0, Math.min(1, breath.life));
  const f = breath.frame;
  const wave = Math.sin(f * 0.45) * 14;

  ctx.save();
  ctx.translate(breath.x, breath.y);
  ctx.scale(breath.dir, 1);
  ctx.globalAlpha = alpha;

  if (!isLowQuality) {
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 32;
  }

  // Outer crimson-orange flame torrent with roaring multi-tongue tip
  const coneGrad = ctx.createLinearGradient(0, 0, breath.length + 54, 0);
  coneGrad.addColorStop(0, '#ffffff');
  coneGrad.addColorStop(0.16, '#fef08a');
  coneGrad.addColorStop(0.52, '#f97316');
  coneGrad.addColorStop(0.84, 'rgba(220, 38, 38, 0.85)');
  coneGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
  ctx.fillStyle = coneGrad;

  const t1 = Math.sin(f * 0.7) * 26;
  const t2 = Math.cos(f * 0.85) * 30;
  const t3 = Math.sin(f * 0.6 + 1.5) * 24;

  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(breath.length * 0.42, -breath.spread * 0.55 + wave, breath.length * 0.85, -breath.spread * 0.78);
  ctx.quadraticCurveTo(breath.length + 18, -breath.spread * 0.92 + t1, breath.length + 48 + t1 * 0.5, -breath.spread * 0.42);
  ctx.lineTo(breath.length * 0.92, -breath.spread * 0.22);
  ctx.quadraticCurveTo(breath.length + 34, wave * 0.35 + t2, breath.length + 62, wave * 0.2);
  ctx.lineTo(breath.length * 0.92, breath.spread * 0.22);
  ctx.quadraticCurveTo(breath.length + 22, breath.spread * 0.88 + t3, breath.length + 42 - t3 * 0.4, breath.spread * 0.45);
  ctx.quadraticCurveTo(breath.length * 0.42, breath.spread * 0.55 - wave, 0, 10);
  ctx.closePath();
  ctx.fill();

  // Inner white-gold superheated core flame jet
  const coreGrad = ctx.createLinearGradient(0, 0, breath.length * 0.88, 0);
  coreGrad.addColorStop(0, '#ffffff');
  coreGrad.addColorStop(0.6, 'rgba(254, 240, 138, 0.9)');
  coreGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.quadraticCurveTo(breath.length * 0.45, -breath.spread * 0.22 + wave * 0.3, breath.length * 0.88, wave * 0.4);
  ctx.quadraticCurveTo(breath.length * 0.45, breath.spread * 0.22 + wave * 0.3, 0, 5);
  ctx.closePath();
  ctx.fill();

  // Swirling molten plasma rings along breath jet
  for (let i = 1; i <= 4; i++) {
    const rx = (breath.length * i) / 5 + ((f * 9) % 38);
    const ry = wave * (i * 0.16);
    const rSize = (1 - i * 0.14) * 20;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.7)' : 'rgba(249, 115, 22, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(rx, ry, rSize * 0.45, rSize * 1.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws Ult 3: Elder Wyrm Meteors descending from the heavens.
 */
export function drawDragon2Meteors(
  ctx: CanvasRenderingContext2D,
  meteors: Dragon2Meteor[],
  isLowQuality = false
) {
  meteors.forEach((m) => {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.globalAlpha = Math.max(0, Math.min(1, m.life));

    if (!isLowQuality) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 24;
    }

    // Meteor trail upward-back
    const angle = Math.atan2(m.vy, m.vx);
    ctx.rotate(angle);
    const trailGrad = ctx.createLinearGradient(-m.radius * 3.8, 0, m.radius, 0);
    trailGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    trailGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.85)');
    trailGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = trailGrad;
    ctx.beginPath();
    ctx.moveTo(m.radius, 0);
    ctx.lineTo(-m.radius * 3.8, -m.radius * 0.9);
    ctx.lineTo(-m.radius * 3.8, m.radius * 0.9);
    ctx.closePath();
    ctx.fill();

    // Jagged obsidian-magma boulder core
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, m.radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(m.radius * 0.18, 0, m.radius * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });
}

/**
 * Draws world-space crescent claw & tail-whip arcs for Drag On 2 melee attacks.
 */
export function drawDragon2ClawArcs(
  ctx: CanvasRenderingContext2D,
  arcs: Dragon2ClawArc[],
  isLowQuality = false
) {
  arcs.forEach((arc) => {
    const alpha = Math.max(0, Math.min(1, arc.life / arc.maxLife));
    ctx.save();
    ctx.translate(arc.x, arc.y);
    ctx.scale(arc.dir, 1);
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 18;
    }
    ctx.strokeStyle = arc.color;
    ctx.lineWidth = 10 * alpha + 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius, arc.startAngle, arc.endAngle);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 4 * alpha + 1;
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius * 0.92, arc.startAngle + 0.08, arc.endAngle - 0.08);
    ctx.stroke();
    ctx.restore();
  });
}
