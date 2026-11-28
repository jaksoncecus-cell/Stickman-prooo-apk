export interface WarriorAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export const WARRIOR_SCALE = 1.14;
export const WARRIOR_MAX_SIPHON_STACKS = 5;
export const WARRIOR_SIPHON_DURATION_FRAMES = 360; // 6 seconds at 60fps

/**
 * Outgoing strength bonus gained from stolen opponent damage.
 * +8% damage per Siphon stack (max +40% at 5 stacks).
 */
export function computeWarriorDamageMultiplier(stacks: number): number {
  const clamped = Math.max(0, Math.min(WARRIOR_MAX_SIPHON_STACKS, Math.floor(stacks)));
  return Number((1 + clamped * 0.08).toFixed(2));
}

/**
 * Incoming damage reduction representing strength stolen away from the foe.
 * -5% incoming damage per active Siphon stack (max -25% at 5 stacks).
 */
export function computeWarriorWeakenedMultiplier(stacks: number): number {
  const clamped = Math.max(0, Math.min(WARRIOR_MAX_SIPHON_STACKS, Math.floor(stacks)));
  return Number((1 - clamped * 0.05).toFixed(2));
}

/**
 * Pure lifesteal conversion rate per Warrior attack category (0 when not a Warrior reaction).
 */
export function getWarriorLifestealRate(reactionType: string): number {
  if (!reactionType.startsWith('warrior_')) return 0;
  if (
    reactionType === 'warrior_ult3_knee' ||
    reactionType === 'warrior_ult3_slam' ||
    reactionType === 'warrior_ult3_crush'
  ) {
    return 0.6;
  }
  if (
    reactionType === 'warrior_ult1_suplex' ||
    reactionType === 'warrior_ult1_pound' ||
    reactionType === 'warrior_ult1_finish'
  ) {
    return 0.45;
  }
  if (reactionType === 'warrior_ult2_strike' || reactionType === 'warrior_ult2_finish') {
    return 0.4;
  }
  if (
    reactionType === 'warrior_ult4_sky_slam' ||
    reactionType === 'warrior_ult4_air_punch' ||
    reactionType === 'warrior_ult4_air_grab' ||
    reactionType === 'warrior_ult4_final_slam'
  ) {
    return 0.25;
  }
  return 0.3;
}

export function computeWarriorLifestealHeal(
  damageDealt: number,
  reactionType: string,
  currentHp: number,
  maxHp: number
): { healAmount: number; nextHp: number } {
  const rate = getWarriorLifestealRate(reactionType);
  if (rate <= 0 || damageDealt <= 0) {
    return { healAmount: 0, nextHp: Math.min(maxHp, Math.max(0, currentHp)) };
  }
  const rawHeal = Math.max(1, Math.round(damageDealt * rate));
  const clampedCurrent = Math.max(0, currentHp);
  const nextHp = Math.min(maxHp, clampedCurrent + rawHeal);
  const healAmount = Math.max(0, nextHp - clampedCurrent);
  return { healAmount, nextHp };
}

/**
 * Computes physical grapple coordinates for Warrior's non-visual Ultimates:
 * - 'suplex': high overhead arc from front to mat slam behind Warrior
 * - 'chokelift': one-armed hoist above shoulder then downward slam
 */
export function computeWarriorGrapplePoint(
  warriorX: number,
  warriorY: number,
  dir: number,
  progress: number,
  mode: 'suplex' | 'chokelift'
): { x: number; y: number; rollAngle: number } {
  const t = Math.max(0, Math.min(1, progress));
  const d = dir >= 0 ? 1 : -1;

  if (mode === 'suplex') {
    const startX = warriorX + d * 46;
    const endX = warriorX - d * 64;
    const x = startX + (endX - startX) * t;
    // Parabolic overhead lift peaking at t = 0.5
    const arcLift = Math.sin(t * Math.PI) * 116;
    const baseHeight = 28 * (1 - t) + 12 * t;
    const y = warriorY - (baseHeight + arcLift);
    const rollAngle = -d * t * Math.PI * 1.45;
    return { x, y, rollAngle };
  }

  // 'chokelift': hoist opponent up onto high choke grip (t 0..0.55), then drive straight down (t 0.55..1)
  if (t < 0.55) {
    const liftT = t / 0.55;
    const x = warriorX + d * (44 - liftT * 14);
    const y = warriorY - (20 + liftT * 92);
    const rollAngle = d * liftT * 0.22;
    return { x, y, rollAngle };
  }
  const slamT = (t - 0.55) / 0.45;
  const x = warriorX + d * (30 + slamT * 28);
  const y = warriorY - (112 - slamT * 98);
  const rollAngle = d * (0.22 + slamT * (Math.PI * 0.44));
  return { x, y, rollAngle };
}

/**
 * Renders Warrior's matte physical gear ONLY.
 * Strictly zero shadowBlur, zero glow gradients, zero energy rings, zero visual effects.
 */
export function drawWarriorGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  headX: number,
  headY: number,
  angles: WarriorAngles,
  state: string,
  animFrame: number
) {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  const wave = Math.sin(animFrame * 0.18) * 3.5;
  const isAggressive =
    state.startsWith('punch') ||
    state === 'uppercut' ||
    state === 'far_m1_warrior' ||
    state === 'warrior_ground_bounce' ||
    state.startsWith('warrior_ult');

  // 1. Trailing Matte Crimson Martial Headband Ribbons (behind head)
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.moveTo(headX - 13, headY - 6);
  ctx.lineTo(headX - 31, headY - 10 + wave);
  ctx.lineTo(headX - 28, headY - 4 + wave * 0.7);
  ctx.lineTo(headX - 13, headY - 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.moveTo(headX - 13, headY - 3);
  ctx.lineTo(headX - 27, headY + 3 - wave * 0.6);
  ctx.lineTo(headX - 22, headY + 7 - wave * 0.4);
  ctx.lineTo(headX - 12, headY);
  ctx.closePath();
  ctx.fill();

  // Headband band across brow + knot
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(headX - 15, headY - 9, 30, 5.5);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(headX - 14, headY - 6, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // 2. Diagonal Leather Chest Strap
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(torsoX - 4, torsoY + 2);
  ctx.lineTo(3, -3);
  ctx.stroke();

  // 3. Asymmetric Matte Iron Shoulder Pauldron (no glow, pure steel plates)
  ctx.save();
  ctx.translate(torsoX, torsoY + 1);
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-13, 3);
  ctx.lineTo(-9, -9);
  ctx.lineTo(7, -8);
  ctx.lineTo(11, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rivet dots on pauldron
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(-6, -3, 1.4, 0, Math.PI * 2);
  ctx.arc(4, -2, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Crimson Waist Sash & Hanging Cloth Tails
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.roundRect(-8, -5, 16, 7, 2);
  ctx.fill();

  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.moveTo(-5, 1);
  ctx.lineTo(-10 - wave * 0.4, 17);
  ctx.lineTo(-3 - wave * 0.2, 16);
  ctx.lineTo(0, 1);
  ctx.closePath();
  ctx.fill();

  // 5. Matte Forearm / Knuckle Cloth Wraps
  const drawArmWraps = (armAngles: [number, number]) => {
    const a1 = (armAngles[0] * Math.PI) / 180;
    const a2 = ((armAngles[0] + armAngles[1]) * Math.PI) / 180;
    const elbowX = torsoX + Math.sin(a1) * 28;
    const elbowY = torsoY + Math.cos(a1) * 28;
    const handX = elbowX + Math.sin(a2) * 28;
    const handY = elbowY + Math.cos(a2) * 28;

    const midForearmX = (elbowX + handX) * 0.5;
    const midForearmY = (elbowY + handY) * 0.5;

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(midForearmX, midForearmY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Crimson wrist band
    const wristX = elbowX + (handX - elbowX) * 0.72;
    const wristY = elbowY + (handY - elbowY) * 0.72;
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.moveTo(midForearmX, midForearmY);
    ctx.lineTo(wristX, wristY);
    ctx.stroke();

    // Heavy clenched fist
    ctx.fillStyle = isAggressive ? '#cbd5e1' : '#e2e8f0';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(handX, handY, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  drawArmWraps(angles.lArm);
  drawArmWraps(angles.rArm);

  // 6. Matte Iron Shin Greaves
  const drawShinGuard = (legAngles: [number, number]) => {
    const l1 = (legAngles[0] * Math.PI) / 180;
    const l2 = ((legAngles[0] + legAngles[1]) * Math.PI) / 180;
    const kneeX = Math.sin(l1) * 35;
    const kneeY = Math.cos(l1) * 35;
    const footX = kneeX + Math.sin(l2) * 35;
    const footY = kneeY + Math.cos(l2) * 35;

    const upperX = kneeX + (footX - kneeX) * 0.25;
    const upperY = kneeY + (footY - kneeY) * 0.25;
    const lowerX = kneeX + (footX - kneeX) * 0.85;
    const lowerY = kneeY + (footY - kneeY) * 0.85;

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(upperX, upperY);
    ctx.lineTo(lowerX, lowerY);
    ctx.stroke();

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(upperX + 2, upperY);
    ctx.lineTo(lowerX + 2, lowerY);
    ctx.stroke();
  };

  drawShinGuard(angles.lLeg);
  drawShinGuard(angles.rLeg);

  ctx.restore();
}

// ============================================================================
// Warrior Ultimate 4 (Key N): Skybound Warlord Slam — Elemental-Style Cutscene
// ============================================================================

export type WarriorSkyCutscenePhase =
  | 'sling_up'
  | 'jump_slam'
  | 'air_barrage'
  | 'air_grab_slam'
  | 'settle';

export type WarriorSkyCutsceneEvent =
  | 'sky_slam_hit'
  | 'air_punch_hit'
  | 'air_grab_hit'
  | 'final_slam_hit';

export interface WarriorSkyCutsceneState {
  active: boolean;
  casterIsPlayer: boolean;
  phase: WarriorSkyCutscenePhase;
  elapsedFrames: number;
  totalFrames: number;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  width: number;
  height: number;
  dir: number;
  defenderColor: string;
  triggeredMarkers: number[];
}

export const WARRIOR_SKY_SLING_END = 24;
export const WARRIOR_SKY_SLAM_FRAME = 46;
export const WARRIOR_SKY_SLAM_END = 55;
export const WARRIOR_SKY_PUNCH_FRAMES = [62, 72, 82, 92, 102, 112] as const;
export const WARRIOR_SKY_BARRAGE_END = 122;
export const WARRIOR_SKY_GRAB_FRAME = 138;
export const WARRIOR_SKY_FINAL_SLAM_FRAME = 164;
export const WARRIOR_SKY_TOTAL_FRAMES = 186;

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export function createWarriorSkyCutscene(params: {
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  width: number;
  height: number;
  dir: number;
  defenderColor?: string;
}): WarriorSkyCutsceneState {
  return {
    active: true,
    casterIsPlayer: params.casterIsPlayer,
    phase: 'sling_up',
    elapsedFrames: 0,
    totalFrames: WARRIOR_SKY_TOTAL_FRAMES,
    casterX: params.casterX,
    casterY: params.casterY,
    targetX: params.targetX,
    floorY: params.floorY,
    width: params.width,
    height: params.height,
    dir: params.dir >= 0 ? 1 : -1,
    defenderColor: params.defenderColor || '#f8fafc',
    triggeredMarkers: [],
  };
}

export function stepWarriorSkyCutscene(
  state: WarriorSkyCutsceneState,
  dtFrames = 1
): {
  state: WarriorSkyCutsceneState;
  active: boolean;
  events: WarriorSkyCutsceneEvent[];
} {
  const nextElapsed = state.elapsedFrames + dtFrames;
  const triggered = [...state.triggeredMarkers];
  const events: WarriorSkyCutsceneEvent[] = [];

  let phase: WarriorSkyCutscenePhase = 'sling_up';
  if (nextElapsed < WARRIOR_SKY_SLING_END) {
    phase = 'sling_up';
  } else if (nextElapsed < WARRIOR_SKY_SLAM_END) {
    phase = 'jump_slam';
  } else if (nextElapsed < WARRIOR_SKY_BARRAGE_END) {
    phase = 'air_barrage';
  } else if (nextElapsed < WARRIOR_SKY_FINAL_SLAM_FRAME) {
    phase = 'air_grab_slam';
  } else {
    phase = 'settle';
  }

  if (nextElapsed >= WARRIOR_SKY_SLAM_FRAME && !triggered.includes(1)) {
    triggered.push(1);
    events.push('sky_slam_hit');
  }

  WARRIOR_SKY_PUNCH_FRAMES.forEach((mark, idx) => {
    const markerId = 10 + idx;
    if (nextElapsed >= mark && !triggered.includes(markerId)) {
      triggered.push(markerId);
      events.push('air_punch_hit');
    }
  });

  if (nextElapsed >= WARRIOR_SKY_GRAB_FRAME && !triggered.includes(90)) {
    triggered.push(90);
    events.push('air_grab_hit');
  }

  if (nextElapsed >= WARRIOR_SKY_FINAL_SLAM_FRAME && !triggered.includes(99)) {
    triggered.push(99);
    events.push('final_slam_hit');
  }

  const active = nextElapsed < state.totalFrames;
  return {
    state: {
      ...state,
      active,
      phase,
      elapsedFrames: nextElapsed,
      triggeredMarkers: triggered,
    },
    active,
    events,
  };
}

export function computeWarriorSkyArenaTransform(
  state: WarriorSkyCutsceneState,
  width: number,
  height: number
): {
  arenaScale: number;
  mapCenterX: number;
  mapCenterY: number;
  skyVisibility: number;
} {
  const f = state.elapsedFrames;
  const defaultX = width * 0.5;
  const defaultY = height * (height < 500 ? 0.45 : 0.5);
  const minScale = 0.38;

  let arenaScale = 1.0;
  let skyVisibility = 0;

  if (f < WARRIOR_SKY_SLING_END) {
    const t = easeInOutQuad(f / WARRIOR_SKY_SLING_END);
    arenaScale = 1.0 - (1.0 - minScale) * t;
    skyVisibility = Math.min(1, t * 1.15);
  } else if (f < WARRIOR_SKY_GRAB_FRAME) {
    arenaScale = minScale;
    skyVisibility = 1.0;
  } else if (f < WARRIOR_SKY_FINAL_SLAM_FRAME) {
    const t = easeInOutQuad((f - WARRIOR_SKY_GRAB_FRAME) / (WARRIOR_SKY_FINAL_SLAM_FRAME - WARRIOR_SKY_GRAB_FRAME));
    arenaScale = minScale + (1.0 - minScale) * t;
    skyVisibility = Math.max(0.28, 1.0 - t * 0.72);
  } else {
    const t = Math.min(1, (f - WARRIOR_SKY_FINAL_SLAM_FRAME) / (WARRIOR_SKY_TOTAL_FRAMES - WARRIOR_SKY_FINAL_SLAM_FRAME));
    arenaScale = 1.0;
    skyVisibility = Math.max(0, 0.28 * (1 - t));
  }

  const lerp = Math.max(0, Math.min(1, (1 - arenaScale) / (1 - minScale)));
  return {
    arenaScale,
    mapCenterX: defaultX,
    mapCenterY: defaultY + (height * 0.79 - defaultY) * lerp,
    skyVisibility,
  };
}

export function drawWarriorSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  fullCanvasW: number,
  height: number,
  state: WarriorSkyCutsceneState,
  isLowQuality = false
) {
  const { skyVisibility } = computeWarriorSkyArenaTransform(state, fullCanvasW, height);
  if (skyVisibility <= 0.01) return;

  const f = state.elapsedFrames;
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.globalAlpha = skyVisibility;

  // High-altitude atmospheric twilight sky (matte gradient, zero neon glow)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#0b1628');
  skyGrad.addColorStop(0.35, '#1e3a5f');
  skyGrad.addColorStop(0.7, '#475569');
  skyGrad.addColorStop(1, '#1e1b18');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, fullCanvasW, height);

  // Subtle distant crimson sunset horizon band above the shrunken arena
  ctx.fillStyle = 'rgba(127, 29, 29, 0.32)';
  ctx.fillRect(0, height * 0.62, fullCanvasW, height * 0.22);

  // Scrolling matte cloud layers rushing downward during ascent / upward during descent
  const descending = f >= WARRIOR_SKY_GRAB_FRAME;
  const scrollOffset = descending ? -(f - WARRIOR_SKY_GRAB_FRAME) * 14 : f * 6.5;
  const cloudCount = isLowQuality ? 7 : 13;
  for (let i = 0; i < cloudCount; i++) {
    const cx = ((i * 211 + 67) % 1000) / 1000 * fullCanvasW;
    const rawY = ((i * 139 + scrollOffset * (0.8 + (i % 3) * 0.35)) % (height * 0.95));
    const cy = rawY < 0 ? rawY + height * 0.95 : rawY;
    const cw = 110 + (i % 4) * 55;
    const ch = 26 + (i % 3) * 12;

    ctx.fillStyle = i % 2 === 0 ? 'rgba(226, 232, 240, 0.22)' : 'rgba(148, 163, 184, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw * 0.5, ch * 0.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - cw * 0.28, cy + 5, cw * 0.32, ch * 0.42, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + cw * 0.26, cy + 4, cw * 0.34, ch * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vertical wind / altitude speed streaks (matte slate/white)
  const streakCount = isLowQuality ? 10 : 22;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.24)';
  ctx.lineWidth = 2;
  for (let s = 0; s < streakCount; s++) {
    const sx = ((s * 173 + 41) % 997) / 997 * fullCanvasW;
    const syBase = ((s * 97 + scrollOffset * 2.2) % height + height) % height;
    const len = 36 + (s % 4) * 18;
    ctx.beginPath();
    ctx.moveTo(sx, syBase);
    ctx.lineTo(sx, syBase + len);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCutsceneLimbFigure(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  dir: number,
  color: string,
  pose: {
    bodyDeg: number;
    headDeg: number;
    lArm: [number, number];
    rArm: [number, number];
    lLeg: [number, number];
    rLeg: [number, number];
  },
  isWarrior: boolean,
  animFrame: number
) {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.lineWidth = isWarrior ? 11.5 : 8.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;

  const rad = (d: number) => (d * Math.PI) / 180;
  const bodyRad = rad(pose.bodyDeg);
  const torsoX = Math.sin(bodyRad) * 55;
  const torsoY = -Math.cos(bodyRad) * 55;

  const drawLimb = (ox: number, oy: number, [a1d, a2d]: [number, number], l1: number, l2: number) => {
    const a1 = rad(a1d);
    const a2 = rad(a1d + a2d);
    const mx = ox + Math.sin(a1) * l1;
    const my = oy + Math.cos(a1) * l1;
    const ex = mx + Math.sin(a2) * l2;
    const ey = my + Math.cos(a2) * l2;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(mx, my);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  };

  drawLimb(0, 0, pose.lLeg, 35, 35);
  drawLimb(torsoX, torsoY, pose.lArm, 28, 28);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(torsoX, torsoY);
  ctx.stroke();

  const headAngle = rad(pose.bodyDeg + pose.headDeg);
  const headX = torsoX + Math.sin(headAngle) * 20;
  const headY = torsoY - Math.cos(headAngle) * 20;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(headX, headY, 15, 0, Math.PI * 2);
  ctx.fill();

  drawLimb(0, 0, pose.rLeg, 35, 35);
  drawLimb(torsoX, torsoY, pose.rArm, 28, 28);

  if (isWarrior) {
    drawWarriorGear(
      ctx,
      torsoX,
      torsoY,
      headX,
      headY,
      {
        head: pose.headDeg,
        body: pose.bodyDeg,
        lArm: pose.lArm,
        rArm: pose.rArm,
        lLeg: pose.lLeg,
        rLeg: pose.rLeg,
      },
      'warrior_ult4_skycutscene',
      animFrame
    );
  }
  ctx.restore();
}

export function drawWarriorSkyCutsceneOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: WarriorSkyCutsceneState,
  isLowQuality = false
) {
  const f = state.elapsedFrames;
  const { mapCenterX, mapCenterY, arenaScale, skyVisibility } = computeWarriorSkyArenaTransform(
    state,
    width,
    height
  );

  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  // Matte steel tactical border around shrunken arena card during sky phase
  if (arenaScale < 0.88) {
    const cardW = width * arenaScale;
    const cardH = height * arenaScale;
    ctx.strokeStyle = `rgba(148, 163, 184, ${Math.min(0.85, skyVisibility)})`;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(mapCenterX - cardW * 0.5, mapCenterY - cardH * 0.5, cardW, cardH);
  }

  const skyCenterX = width * 0.5;
  const skyCenterY = height * 0.36;
  const d = state.dir;

  // Render full-scale animated sky cutscene actors from sling completion through final descent impact
  if (f >= WARRIOR_SKY_SLING_END && f < WARRIOR_SKY_FINAL_SLAM_FRAME) {
    let victimX = skyCenterX + d * 42;
    let victimY = skyCenterY + Math.sin(f * 0.14) * 8;
    let victimBodyDeg = -28;
    let victimRoll = 0.25;

    let warX = skyCenterX - d * 56;
    let warY = skyCenterY + 26;
    let warPose = {
      bodyDeg: 28,
      headDeg: 6,
      lArm: [65, 65] as [number, number],
      rArm: [95, 15] as [number, number],
      lLeg: [34, -22] as [number, number],
      rLeg: [-28, 28] as [number, number],
    };

    let punchFlashIndex = -1;

    if (f < WARRIOR_SKY_SLAM_END) {
      // Phase 2: Victim floating suspended in sky; Warrior leaps straight up from below and slams!
      const p = (f - WARRIOR_SKY_SLING_END) / (WARRIOR_SKY_SLAM_END - WARRIOR_SKY_SLING_END);
      if (f < WARRIOR_SKY_SLAM_FRAME) {
        const leapT = easeInOutQuad(Math.min(1, (f - WARRIOR_SKY_SLING_END) / (WARRIOR_SKY_SLAM_FRAME - WARRIOR_SKY_SLING_END)));
        warX = skyCenterX - d * (18 + (1 - leapT) * 70);
        warY = skyCenterY + 220 * (1 - leapT) - Math.sin(leapT * Math.PI) * 95 - 12;
        warPose = {
          bodyDeg: leapT < 0.65 ? -18 : 66,
          headDeg: 10,
          lArm: leapT < 0.65 ? [158, 18] : [42, 16],
          rArm: leapT < 0.65 ? [158, 18] : [42, 16],
          lLeg: [40, -32],
          rLeg: [-36, 30],
        };
        victimBodyDeg = -34;
        victimRoll = 0.35 + Math.sin(f * 0.16) * 0.08;
      } else {
        // Impact recoil from jump slam
        const impP = (f - WARRIOR_SKY_SLAM_FRAME) / (WARRIOR_SKY_SLAM_END - WARRIOR_SKY_SLAM_FRAME);
        warX = skyCenterX - d * 24;
        warY = skyCenterY - 10 + impP * 14;
        victimX = skyCenterX + d * (44 + impP * 20);
        victimY = skyCenterY + 18 + Math.sin(impP * Math.PI) * 14;
        victimBodyDeg = -64;
        victimRoll = 0.72;
        warPose = {
          bodyDeg: 74,
          headDeg: 14,
          lArm: [46, 18],
          rArm: [46, 18],
          lLeg: [44, -26],
          rLeg: [-38, 28],
        };
        punchFlashIndex = 99;
      }
    } else if (f < WARRIOR_SKY_BARRAGE_END) {
      // Phase 3: Keeps punching victim relentlessly in mid-air ("punch, punch")
      let activePunchIdx = -1;
      for (let i = 0; i < WARRIOR_SKY_PUNCH_FRAMES.length; i++) {
        if (f >= WARRIOR_SKY_PUNCH_FRAMES[i]) activePunchIdx = i;
      }
      const sinceLast = activePunchIdx >= 0 ? f - WARRIOR_SKY_PUNCH_FRAMES[activePunchIdx] : 10;
      const isOdd = activePunchIdx % 2 === 1;
      const snap = sinceLast < 6;
      warX = skyCenterX - d * (32 - (snap ? 10 : 0));
      warY = skyCenterY + Math.sin(f * 0.25) * 6;
      victimX = skyCenterX + d * (46 + (snap ? 14 : 4));
      victimY = skyCenterY + Math.cos(f * 0.28) * 10;
      victimBodyDeg = snap ? -56 : -36;
      victimRoll = snap ? 0.58 : 0.36;

      warPose = {
        bodyDeg: snap ? 48 : 34,
        headDeg: 8,
        lArm: isOdd ? [98, 2] : [22, 118],
        rArm: isOdd ? [22, 118] : [98, 2],
        lLeg: [34, -26],
        rLeg: [-30, 26],
      };
      if (snap) punchFlashIndex = activePunchIdx;
    } else {
      // Phase 4: Mid-air collar grab then meteoric power-slam down into arena floor!
      if (f < WARRIOR_SKY_GRAB_FRAME) {
        const gt = easeInOutQuad((f - WARRIOR_SKY_BARRAGE_END) / (WARRIOR_SKY_GRAB_FRAME - WARRIOR_SKY_BARRAGE_END));
        warX = skyCenterX - d * (34 - gt * 18);
        warY = skyCenterY;
        victimX = skyCenterX + d * (44 - gt * 16);
        victimY = skyCenterY - gt * 16;
        victimBodyDeg = -28;
        victimRoll = 0.25;
        warPose = {
          bodyDeg: 28,
          headDeg: 4,
          lArm: [122, 18],
          rArm: [128, 12],
          lLeg: [38, -28],
          rLeg: [-34, 28],
        };
      } else {
        const dt = easeInOutQuad((f - WARRIOR_SKY_GRAB_FRAME) / (WARRIOR_SKY_FINAL_SLAM_FRAME - WARRIOR_SKY_GRAB_FRAME));
        const endFloorScreenY = state.floorY - 12;
        warX = skyCenterX + (state.targetX - skyCenterX) * dt * 0.45 - d * 18;
        warY = skyCenterY + (endFloorScreenY - skyCenterY) * (dt * dt);
        victimX = warX + d * 34;
        victimY = warY + 14;
        victimBodyDeg = -75;
        victimRoll = 1.25;
        warPose = {
          bodyDeg: 78,
          headDeg: 18,
          lArm: [48, 14],
          rArm: [48, 14],
          lLeg: [42, -24],
          rLeg: [-40, 22],
        };
      }
    }

    // Draw matte sky impact shock-lines (strictly zero shadowBlur / zero neon)
    if (punchFlashIndex >= 0 && !isLowQuality) {
      const ix = (warX + victimX) * 0.5 + d * 14;
      const iy = victimY - 26;
      ctx.save();
      ctx.strokeStyle = punchFlashIndex === 99 ? '#f8fafc' : '#cbd5e1';
      ctx.lineWidth = punchFlashIndex === 99 ? 4 : 2.6;
      const spikes = punchFlashIndex === 99 ? 10 : 7;
      for (let s = 0; s < spikes; s++) {
        const ang = (s / spikes) * Math.PI * 2 + f * 0.2;
        const r1 = punchFlashIndex === 99 ? 20 : 12;
        const r2 = punchFlashIndex === 99 ? 64 : 40;
        ctx.beginPath();
        ctx.moveTo(ix + Math.cos(ang) * r1, iy + Math.sin(ang) * r1);
        ctx.lineTo(ix + Math.cos(ang) * r2, iy + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw floating/battered opponent in sky
    ctx.save();
    ctx.translate(victimX, victimY);
    ctx.rotate(d * victimRoll);
    drawCutsceneLimbFigure(
      ctx,
      0,
      0,
      1.18,
      -d,
      state.defenderColor,
      {
        bodyDeg: victimBodyDeg,
        headDeg: 16,
        lArm: [-40, 65],
        rArm: [-25, 75],
        lLeg: [-22, 42],
        rLeg: [28, 35],
      },
      false,
      f
    );
    ctx.restore();

    // Draw Warrior (1.28x sky-cutscene scale with iron gear & headband)
    drawCutsceneLimbFigure(ctx, warX, warY, 1.28, d, '#e2e8f0', warPose, true, f);
  }

  // Final ground-crater shockwave rings on arena floor (matte steel/slate, zero neon)
  if (f >= WARRIOR_SKY_FINAL_SLAM_FRAME) {
    const impP = (f - WARRIOR_SKY_FINAL_SLAM_FRAME) / (WARRIOR_SKY_TOTAL_FRAMES - WARRIOR_SKY_FINAL_SLAM_FRAME);
    const impactX = Math.max(90, Math.min(width - 90, state.targetX));
    const domeR = 45 + impP * 290;
    const domeA = Math.max(0, 1 - impP);
    ctx.save();
    ctx.globalAlpha = domeA;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = Math.max(2, 8 * domeA);
    ctx.beginPath();
    ctx.ellipse(impactX, state.floorY, domeR * 1.15, domeR * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Widescreen matte black cinematic letterbox bars + phase caption
  const barAlpha =
    f < WARRIOR_SKY_FINAL_SLAM_FRAME
      ? Math.min(1, f / 10)
      : Math.max(0, 1 - (f - WARRIOR_SKY_FINAL_SLAM_FRAME) / 26);
  if (barAlpha > 0.02) {
    const barH = Math.round(Math.min(44, height * 0.09) * barAlpha);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);

    if (barH >= 20) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `900 ${Math.max(11, Math.min(15, Math.round(height * 0.024)))}px monospace`;
      ctx.textAlign = 'center';
      const label =
        f < WARRIOR_SKY_SLING_END
          ? 'ULTIMATE: SKYBOUND SLING!'
          : f < WARRIOR_SKY_SLAM_END
          ? 'SKYBOUND JUMP SLAM!'
          : f < WARRIOR_SKY_BARRAGE_END
          ? 'MID-AIR PUNISHING BARRAGE!'
          : f < WARRIOR_SKY_FINAL_SLAM_FRAME
          ? 'HEAVEN-TO-EARTH COLLAR SLAM!'
          : 'SKYBOUND WARLORD SLAM! (-500)';
      ctx.fillText(label, width * 0.5, height - Math.max(8, barH * 0.32));
    }
  }

  ctx.restore();
}

