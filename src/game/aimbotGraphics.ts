export interface AimbotAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export const AIMBOT_SCALE = 1.12;
export const AIMBOT_MAX_HP = 750;
export const AIMBOT_COMBO_MAX_HITS = 6;
export const AIMBOT_COMBO_WINDOW_FRAMES = 72; // Tightened from 95f (1.2s) to prevent effortless mash loops
export const AIMBOT_SNAP_DASH_COOLDOWN_FRAMES = 45; // 0.75s cooldown between long click-to-lock gap-close dashes
export const AIMBOT_MAX_SNAP_DISTANCE = 420; // Caps single-click snap distance (no full-arena instant teleport spam)
export const AIMBOT_SNAP_TRIGGER_RANGE_PX = 140; // Beyond 140px triggers gap-close snap dash (uses snap cooldown)
export const AIMBOT_BOUNCE_COOLDOWN_FRAMES = 120; // 2.0s at 60fps
export const AIMBOT_UPPERCUT_COOLDOWN_FRAMES = 96; // 1.6s at 60fps (prevents uppercut spam)
export const AIMBOT_MAX_SIPHON_STACKS = 5;
export const AIMBOT_SIPHON_DURATION_FRAMES = 360; // 6 seconds at 60fps
export const AIMBOT_STRIKE_GAP = 76;
export const AIMBOT_MAX_AIR_SNAP_HEIGHT = 125;

export interface AimbotAutoLockSnapResult {
  targetX: number;
  targetY: number;
  dir: number;
  dashedDistance: number;
}

export function canExecuteAimbotSnapDash(
  snapCooldown: number,
  distanceToOppX: number,
  bypassCooldown = false
): boolean {
  if (bypassCooldown) return true;
  if (Math.abs(distanceToOppX) <= AIMBOT_SNAP_TRIGGER_RANGE_PX) return true;
  return snapCooldown <= 0;
}

/**
 * Aimbot no longer snap-dashes/teleports on standard M1 punches to grind the enemy.
 * Instead, M1 punches stay grounded/close-range and automatically turn to face the enemy.
 */
export function shouldAimbotM1SnapDash(): boolean {
  return false;
}

export function computeAimbotAutoFaceDir(
  attackerX: number,
  oppX: number,
  fallbackDir = 1
): number {
  const delta = oppX - attackerX;
  if (Math.abs(delta) < 1) return fallbackDir >= 0 ? 1 : -1;
  return delta >= 0 ? 1 : -1;
}

/**
 * Computes Aimbot's Auto-Lock dash destination toward/in front of the opponent.
 * Handles wall clamping safely, caps single-click dash distance (AIMBOT_MAX_SNAP_DISTANCE)
 * unless bypassed (e.g. Ultimates), and clamps airborne snaps to prevent infinite mid-air flying.
 */
export function computeAimbotAutoLockSnap(
  attackerX: number,
  attackerY: number,
  oppX: number,
  oppY: number,
  arenaWidth: number,
  wallMargin: number,
  floorY: number,
  strikeGap = AIMBOT_STRIKE_GAP,
  groundOnly = false,
  maxSnapDistance: number = AIMBOT_MAX_SNAP_DISTANCE
): AimbotAutoLockSnapResult {
  const minX = wallMargin + 16;
  const maxX = Math.max(minX, arenaWidth - wallMargin - 16);
  const clampedOppX = Math.max(minX, Math.min(maxX, oppX));
  let dir = clampedOppX >= attackerX ? 1 : -1;
  let targetX = clampedOppX - dir * strikeGap;

  // If landing behind the attacker side would exceed the arena wall, wrap to the open side
  if (targetX < minX || targetX > maxX) {
    const altX = clampedOppX + dir * strikeGap;
    if (altX >= minX && altX <= maxX) {
      targetX = altX;
    } else {
      targetX = Math.max(minX, Math.min(maxX, targetX));
    }
  }

  // Cap single-click horizontal snap distance so Aimbot cannot cross-map teleport effortlessly
  if (Number.isFinite(maxSnapDistance) && maxSnapDistance > 0) {
    const deltaX = targetX - attackerX;
    if (Math.abs(deltaX) > maxSnapDistance) {
      targetX = Math.max(minX, Math.min(maxX, attackerX + Math.sign(deltaX) * maxSnapDistance));
    }
  }

  // Always face the opponent directly from the snap destination
  dir = Math.abs(clampedOppX - targetX) >= 1 ? (clampedOppX >= targetX ? 1 : -1) : dir;

  // Stay grounded when target is near floor (or groundOnly moves like uppercut/slam),
  // and strictly cap airborne pursuit height so Aimbot cannot fly into the sky.
  const oppHeightAboveFloor = Math.max(0, floorY - oppY);
  let targetY = floorY;
  if (!groundOnly && oppHeightAboveFloor > 60) {
    const cappedOppY = Math.max(floorY - AIMBOT_MAX_AIR_SNAP_HEIGHT, oppY + 8);
    targetY = Math.min(floorY, cappedOppY);
  }

  const dashedDistance = Math.hypot(targetX - attackerX, targetY - attackerY);
  return {
    targetX,
    targetY,
    dir,
    dashedDistance,
  };
}

/**
 * Outgoing damage multiplier from Aimbot's Target-Lock Calibration passive.
 * +4% per stack (max +20% at 5 stacks).
 */
export function computeAimbotDamageMultiplier(stacks: number): number {
  const clamped = Math.max(0, Math.min(AIMBOT_MAX_SIPHON_STACKS, Math.floor(stacks)));
  return Number((1 + clamped * 0.04).toFixed(2));
}

/**
 * Incoming damage disruption from Aimbot's Target-Lock Jammer passive.
 * -3% incoming damage per stack (max -15% at 5 stacks).
 */
export function computeAimbotWeakenedMultiplier(stacks: number): number {
  const clamped = Math.max(0, Math.min(AIMBOT_MAX_SIPHON_STACKS, Math.floor(stacks)));
  return Number((1 - clamped * 0.03).toFixed(2));
}

/**
 * Balanced tactical lifesteal conversion rate per Aimbot attack category (0 when not an Aimbot reaction).
 */
export function getAimbotLifestealRate(reactionType: string): number {
  if (!reactionType.startsWith('aimbot_')) return 0;
  if (reactionType === 'aimbot_ult3_tick' || reactionType === 'aimbot_ult3_finish') {
    return 0.25;
  }
  if (reactionType === 'aimbot_ult2_tick' || reactionType === 'aimbot_ult2_finish') {
    return 0.2;
  }
  if (reactionType === 'aimbot_ult1_tick' || reactionType === 'aimbot_ult1_finish') {
    return 0.18;
  }
  return 0.15;
}

export function computeAimbotLifestealHeal(
  damageDealt: number,
  reactionType: string,
  currentHp: number,
  maxHp: number
): { healAmount: number; nextHp: number } {
  const rate = getAimbotLifestealRate(reactionType);
  if (rate <= 0 || damageDealt <= 0) {
    return { healAmount: 0, nextHp: Math.min(maxHp, Math.max(0, currentHp)) };
  }
  const rawHeal = Math.max(1, Math.round(damageDealt * rate));
  const clampedCurrent = Math.max(0, currentHp);
  const nextHp = Math.min(maxHp, clampedCurrent + rawHeal);
  const healAmount = Math.max(0, nextHp - clampedCurrent);
  return { healAmount, nextHp };
}

export interface AimbotDashBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  targetX: number;
  targetY: number;
  life: number;
  maxLife: number;
  label?: string;
}

export function drawAimbotDashBeams(
  ctx: CanvasRenderingContext2D,
  beams: AimbotDashBeam[],
  isLowQuality = false
) {
  if (beams.length === 0) return;
  for (const b of beams) {
    const alpha = Math.max(0, Math.min(1, b.life / Math.max(0.01, b.maxLife)));
    ctx.save();
    ctx.globalAlpha = alpha;

    if (!isLowQuality) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 14 * alpha;
    }

    // Outer cyan lock-on beam
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = Math.max(1.5, 9 * alpha);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1 - 46);
    ctx.lineTo(b.x2, b.y2 - 46);
    ctx.stroke();

    // Inner razor white-crimson core
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(1, 3 * alpha);
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1 - 46);
    ctx.lineTo(b.x2, b.y2 - 46);
    ctx.stroke();

    // Crimson Aimbot crosshair lock-on reticle at enemy coordinates
    const rx = b.targetX;
    const ry = b.targetY - 52;
    const radius = 20 + (1 - alpha) * 14;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(rx, ry, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 4 tactical crosshair ticks
    const tickIn = radius - 6;
    const tickOut = radius + 8;
    ctx.beginPath();
    ctx.moveTo(rx - tickOut, ry);
    ctx.lineTo(rx - tickIn, ry);
    ctx.moveTo(rx + tickIn, ry);
    ctx.lineTo(rx + tickOut, ry);
    ctx.moveTo(rx, ry - tickOut);
    ctx.lineTo(rx, ry - tickIn);
    ctx.moveTo(rx, ry + tickIn);
    ctx.lineTo(rx, ry + tickOut);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Renders Aimbot's distinct Cyber Sniper / Tactical Exo-Suit gear (completely distinct from Warrior):
 * - Full Tactical Cyber Helmet Shell with Twin Antennae & Glowing Crimson-Cyan Visor
 * - Faint Forward Laser Sight Beam from the Targeting Optic
 * - Hexagonal Exo-Spine Chest Core with Diamond Lock-On Emblem (no martial belt/pauldron)
 * - Orbiting Tactical Targeting Drone hovering over shoulder
 * - Arm-Mounted Laser Bracers & Cyber Kinetic Thrusters
 */
export function drawAimbotGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  headX: number,
  headY: number,
  angles: AimbotAngles,
  state: string,
  animFrame: number,
  isLowQuality = false
) {
  ctx.save();
  const hover = Math.sin(animFrame * 0.14) * 4;
  const isAggressive =
    state.startsWith('punch') ||
    state === 'uppercut' ||
    state === 'aimbot_ground_bounce' ||
    state.startsWith('aimbot_ult');

  // 1. Sleek Tactical Cyber Helmet Crown + Twin Rear Telemetry Antennae (no cloth headband!)
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(headX, headY - 2, 16.2, Math.PI * 0.92, Math.PI * 2.08);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin cyber ear-fin antennae
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(headX - 11, headY - 9);
  ctx.lineTo(headX - 22, headY - 22);
  ctx.moveTo(headX - 4, headY - 14);
  ctx.lineTo(headX - 11, headY - 26);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(headX - 22, headY - 22, 2.2, 0, Math.PI * 2);
  ctx.arc(headX - 11, headY - 26, 2.0, 0, Math.PI * 2);
  ctx.fill();

  // Wrap-around Tactical Sniper Visor + Laser Sight Dot
  ctx.fillStyle = '#020617';
  ctx.fillRect(headX - 8, headY - 7, 23, 8);
  ctx.fillStyle = isAggressive ? '#ef4444' : '#22d3ee';
  if (!isLowQuality) {
    ctx.shadowColor = isAggressive ? '#ef4444' : '#22d3ee';
    ctx.shadowBlur = 9;
  }
  ctx.fillRect(headX - 2, headY - 5, 16, 4.5);
  ctx.shadowBlur = 0;

  // Faint forward sniper laser sight beam from visor optic
  if (!isLowQuality) {
    const laserGrad = ctx.createLinearGradient(headX + 14, headY - 3, headX + 76, headY - 3);
    laserGrad.addColorStop(0, 'rgba(239, 68, 68, 0.72)');
    laserGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.strokeStyle = laserGrad;
    ctx.lineWidth = isAggressive ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(headX + 14, headY - 3);
    ctx.lineTo(headX + 76, headY - 3);
    ctx.stroke();
  }

  // 2. Orbiting Holo-Targeting Drone hovering behind shoulder
  const droneX = torsoX - 26;
  const droneY = torsoY - 24 + hover;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(droneX, droneY - 7);
  ctx.lineTo(droneX + 7, droneY);
  ctx.lineTo(droneX, droneY + 7);
  ctx.lineTo(droneX - 7, droneY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(droneX, droneY, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // 3. Hexagonal Exo-Chest Telemetry Plate & Diamond Core
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(torsoX - 9, torsoY + 3);
  ctx.lineTo(torsoX + 9, torsoY + 3);
  ctx.lineTo(6, -14);
  ctx.lineTo(-6, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const coreX = torsoX * 0.58;
  const coreY = torsoY * 0.58;
  ctx.fillStyle = isAggressive ? '#ef4444' : '#22d3ee';
  ctx.beginPath();
  ctx.moveTo(coreX, coreY - 6);
  ctx.lineTo(coreX + 5.5, coreY);
  ctx.lineTo(coreX, coreY + 6);
  ctx.lineTo(coreX - 5.5, coreY);
  ctx.closePath();
  ctx.fill();

  // 4. Dual Cybernetic Exo-Rail Forearm Targeters
  const drawGauntlet = (armAngles: [number, number]) => {
    const a1 = (armAngles[0] * Math.PI) / 180;
    const a2 = ((armAngles[0] + armAngles[1]) * Math.PI) / 180;
    const elbowX = torsoX + Math.sin(a1) * 28;
    const elbowY = torsoY + Math.cos(a1) * 28;
    const handX = elbowX + Math.sin(a2) * 28;
    const handY = elbowY + Math.cos(a2) * 28;

    const midForearmX = (elbowX + handX) * 0.5;
    const midForearmY = (elbowY + handY) * 0.5;

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10.4;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(midForearmX, midForearmY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Glowing red/cyan laser rail strip along forearm
    ctx.strokeStyle = isAggressive ? '#ef4444' : '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(midForearmX, midForearmY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    ctx.fillStyle = isAggressive ? '#ef4444' : '#22d3ee';
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(handX, handY, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  drawGauntlet(angles.lArm);
  drawGauntlet(angles.rArm);

  // 5. Sleek Cyber-Booster Knee & Ankle Thrusters
  const drawGreave = (legAngles: [number, number]) => {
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

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(upperX, upperY);
    ctx.lineTo(lowerX, lowerY);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(upperX + 2, upperY);
    ctx.lineTo(lowerX + 2, lowerY);
    ctx.stroke();
  };

  drawGreave(angles.lLeg);
  drawGreave(angles.rLeg);

  ctx.restore();
}

// ============================================================================
// Aimbot Ultimate 4 (Key N): Orbital Matrix Barrage — 32-Hit Cyber Cutscene
// (1 Lock Slam [14] + 30 Rapid Air Shots/Strikes [4x30 = 120] + Final Laser Slam [56] = 190 DMG)
// ============================================================================

export type AimbotSkyCutscenePhase =
  | 'sling_up'
  | 'jump_slam'
  | 'air_barrage'
  | 'air_grab_slam'
  | 'settle';

export type AimbotSkyCutsceneEvent =
  | 'sky_slam_hit'
  | 'air_punch_hit'
  | 'final_slam_hit';

export interface AimbotSkyCutsceneState {
  active: boolean;
  casterIsPlayer: boolean;
  phase: AimbotSkyCutscenePhase;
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

export const AIMBOT_SKY_SLING_END = 22;
export const AIMBOT_SKY_SLAM_FRAME = 40;
export const AIMBOT_SKY_SLAM_END = 48;
// 30 rapid precision punches every 3 frames: 54..141
export const AIMBOT_SKY_PUNCH_FRAMES: readonly number[] = Array.from(
  { length: 30 },
  (_, idx) => 54 + idx * 3
);
export const AIMBOT_SKY_BARRAGE_END = 148;
export const AIMBOT_SKY_GRAB_FRAME = 162;
export const AIMBOT_SKY_FINAL_SLAM_FRAME = 186;
export const AIMBOT_SKY_TOTAL_FRAMES = 208;

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export function createAimbotSkyCutscene(params: {
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  width: number;
  height: number;
  dir: number;
  defenderColor?: string;
}): AimbotSkyCutsceneState {
  return {
    active: true,
    casterIsPlayer: params.casterIsPlayer,
    phase: 'sling_up',
    elapsedFrames: 0,
    totalFrames: AIMBOT_SKY_TOTAL_FRAMES,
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

export function stepAimbotSkyCutscene(
  state: AimbotSkyCutsceneState,
  dtFrames = 1
): {
  state: AimbotSkyCutsceneState;
  active: boolean;
  events: AimbotSkyCutsceneEvent[];
} {
  const nextElapsed = state.elapsedFrames + dtFrames;
  const triggered = [...state.triggeredMarkers];
  const events: AimbotSkyCutsceneEvent[] = [];

  let phase: AimbotSkyCutscenePhase = 'sling_up';
  if (nextElapsed < AIMBOT_SKY_SLING_END) {
    phase = 'sling_up';
  } else if (nextElapsed < AIMBOT_SKY_SLAM_END) {
    phase = 'jump_slam';
  } else if (nextElapsed < AIMBOT_SKY_BARRAGE_END) {
    phase = 'air_barrage';
  } else if (nextElapsed < AIMBOT_SKY_FINAL_SLAM_FRAME) {
    phase = 'air_grab_slam';
  } else {
    phase = 'settle';
  }

  if (nextElapsed >= AIMBOT_SKY_SLAM_FRAME && !triggered.includes(1)) {
    triggered.push(1);
    events.push('sky_slam_hit');
  }

  AIMBOT_SKY_PUNCH_FRAMES.forEach((mark, idx) => {
    const markerId = 10 + idx;
    if (nextElapsed >= mark && !triggered.includes(markerId)) {
      triggered.push(markerId);
      events.push('air_punch_hit');
    }
  });

  if (nextElapsed >= AIMBOT_SKY_FINAL_SLAM_FRAME && !triggered.includes(99)) {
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

export function computeAimbotSkyArenaTransform(
  state: AimbotSkyCutsceneState,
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
  const minScale = 0.36;

  let arenaScale = 1.0;
  let skyVisibility = 0;

  if (f < AIMBOT_SKY_SLING_END) {
    const t = easeInOutQuad(f / AIMBOT_SKY_SLING_END);
    arenaScale = 1.0 - (1.0 - minScale) * t;
    skyVisibility = Math.min(1, t * 1.15);
  } else if (f < AIMBOT_SKY_GRAB_FRAME) {
    arenaScale = minScale;
    skyVisibility = 1.0;
  } else if (f < AIMBOT_SKY_FINAL_SLAM_FRAME) {
    const t = easeInOutQuad((f - AIMBOT_SKY_GRAB_FRAME) / (AIMBOT_SKY_FINAL_SLAM_FRAME - AIMBOT_SKY_GRAB_FRAME));
    arenaScale = minScale + (1.0 - minScale) * t;
    skyVisibility = Math.max(0.28, 1.0 - t * 0.72);
  } else {
    const t = Math.min(1, (f - AIMBOT_SKY_FINAL_SLAM_FRAME) / (AIMBOT_SKY_TOTAL_FRAMES - AIMBOT_SKY_FINAL_SLAM_FRAME));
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

export function drawAimbotSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  fullCanvasW: number,
  height: number,
  state: AimbotSkyCutsceneState,
  isLowQuality = false
) {
  const { skyVisibility } = computeAimbotSkyArenaTransform(state, fullCanvasW, height);
  if (skyVisibility <= 0.01) return;

  const f = state.elapsedFrames;
  ctx.save();
  ctx.globalAlpha = skyVisibility;

  // High-altitude orbital cyber-twilight sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#020617');
  skyGrad.addColorStop(0.35, '#0c4a6e');
  skyGrad.addColorStop(0.7, '#1e293b');
  skyGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, fullCanvasW, height);

  // Faint orbital targeting grid across sky
  if (!isLowQuality) {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
    ctx.lineWidth = 1;
    const gridStep = 72;
    for (let gx = 0; gx < fullCanvasW; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = 0; gy < height; gy += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(fullCanvasW, gy);
      ctx.stroke();
    }
  }

  // Scrolling speed streaks & cyber cloud bands
  const descending = f >= AIMBOT_SKY_GRAB_FRAME;
  const scrollOffset = descending ? -(f - AIMBOT_SKY_GRAB_FRAME) * 16 : f * 7.5;
  const streakCount = isLowQuality ? 10 : 24;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.lineWidth = 2;
  for (let s = 0; s < streakCount; s++) {
    const sx = (((s * 173 + 41) % 997) / 997) * fullCanvasW;
    const syBase = (((s * 97 + scrollOffset * 2.4) % height) + height) % height;
    const len = 42 + (s % 4) * 20;
    ctx.beginPath();
    ctx.moveTo(sx, syBase);
    ctx.lineTo(sx, syBase + len);
    ctx.stroke();
  }

  ctx.restore();
}

function drawAimbotCutsceneLimbFigure(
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
  isAimbotActor: boolean,
  animFrame: number,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.lineWidth = isAimbotActor ? 11 : 8.5;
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

  if (isAimbotActor) {
    drawAimbotGear(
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
      'aimbot_ult4_skycutscene',
      animFrame,
      isLowQuality
    );
  }
  ctx.restore();
}

export function drawAimbotSkyCutsceneOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: AimbotSkyCutsceneState,
  isLowQuality = false
) {
  const f = state.elapsedFrames;
  const { mapCenterX, mapCenterY, arenaScale, skyVisibility } = computeAimbotSkyArenaTransform(
    state,
    width,
    height
  );

  ctx.save();

  if (arenaScale < 0.88) {
    const cardW = width * arenaScale;
    const cardH = height * arenaScale;
    ctx.strokeStyle = `rgba(34, 211, 238, ${Math.min(0.9, skyVisibility)})`;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(mapCenterX - cardW * 0.5, mapCenterY - cardH * 0.5, cardW, cardH);
  }

  const skyCenterX = width * 0.5;
  const skyCenterY = height * 0.36;
  const d = state.dir;

  if (f >= AIMBOT_SKY_SLING_END && f < AIMBOT_SKY_FINAL_SLAM_FRAME) {
    let victimX = skyCenterX + d * 42;
    let victimY = skyCenterY + Math.sin(f * 0.16) * 8;
    let victimBodyDeg = -28;
    let victimRoll = 0.25;

    let aimX = skyCenterX - d * 56;
    let aimY = skyCenterY + 24;
    let aimPose = {
      bodyDeg: 28,
      headDeg: 6,
      lArm: [65, 65] as [number, number],
      rArm: [95, 15] as [number, number],
      lLeg: [34, -22] as [number, number],
      rLeg: [-28, 28] as [number, number],
    };

    let punchFlashIndex = -1;

    if (f < AIMBOT_SKY_SLAM_END) {
      if (f < AIMBOT_SKY_SLAM_FRAME) {
        const leapT = easeInOutQuad(
          Math.min(1, (f - AIMBOT_SKY_SLING_END) / (AIMBOT_SKY_SLAM_FRAME - AIMBOT_SKY_SLING_END))
        );
        aimX = skyCenterX - d * (18 + (1 - leapT) * 70);
        aimY = skyCenterY + 220 * (1 - leapT) - Math.sin(leapT * Math.PI) * 95 - 12;
        aimPose = {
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
        const impP = (f - AIMBOT_SKY_SLAM_FRAME) / (AIMBOT_SKY_SLAM_END - AIMBOT_SKY_SLAM_FRAME);
        aimX = skyCenterX - d * 24;
        aimY = skyCenterY - 10 + impP * 14;
        victimX = skyCenterX + d * (44 + impP * 20);
        victimY = skyCenterY + 18 + Math.sin(impP * Math.PI) * 14;
        victimBodyDeg = -64;
        victimRoll = 0.72;
        aimPose = {
          bodyDeg: 74,
          headDeg: 14,
          lArm: [46, 18],
          rArm: [46, 18],
          lLeg: [44, -26],
          rLeg: [-38, 28],
        };
        punchFlashIndex = 99;
      }
    } else if (f < AIMBOT_SKY_BARRAGE_END) {
      let activePunchIdx = -1;
      for (let i = 0; i < AIMBOT_SKY_PUNCH_FRAMES.length; i++) {
        if (f >= AIMBOT_SKY_PUNCH_FRAMES[i]) activePunchIdx = i;
      }
      const sinceLast = activePunchIdx >= 0 ? f - AIMBOT_SKY_PUNCH_FRAMES[activePunchIdx] : 10;
      const isOdd = activePunchIdx % 2 === 1;
      const snap = sinceLast < 3;
      aimX = skyCenterX - d * (30 - (snap ? 12 : 0));
      aimY = skyCenterY + Math.sin(f * 0.45) * 6;
      victimX = skyCenterX + d * (46 + (snap ? 14 : 4));
      victimY = skyCenterY + Math.cos(f * 0.45) * 8;
      victimBodyDeg = snap ? -58 : -38;
      victimRoll = snap ? 0.62 : 0.36;

      aimPose = {
        bodyDeg: snap ? 50 : 36,
        headDeg: 8,
        lArm: isOdd ? [98, 2] : [22, 118],
        rArm: isOdd ? [22, 118] : [98, 2],
        lLeg: [34, -26],
        rLeg: [-30, 26],
      };
      if (snap) punchFlashIndex = activePunchIdx;
    } else {
      if (f < AIMBOT_SKY_GRAB_FRAME) {
        const gt = easeInOutQuad(
          (f - AIMBOT_SKY_BARRAGE_END) / (AIMBOT_SKY_GRAB_FRAME - AIMBOT_SKY_BARRAGE_END)
        );
        aimX = skyCenterX - d * (34 - gt * 18);
        aimY = skyCenterY;
        victimX = skyCenterX + d * (44 - gt * 16);
        victimY = skyCenterY - gt * 16;
        victimBodyDeg = -28;
        victimRoll = 0.25;
        aimPose = {
          bodyDeg: 28,
          headDeg: 4,
          lArm: [122, 18],
          rArm: [128, 12],
          lLeg: [38, -28],
          rLeg: [-34, 28],
        };
      } else {
        const dt = easeInOutQuad(
          (f - AIMBOT_SKY_GRAB_FRAME) / (AIMBOT_SKY_FINAL_SLAM_FRAME - AIMBOT_SKY_GRAB_FRAME)
        );
        const endFloorScreenY = state.floorY - 12;
        aimX = skyCenterX + (state.targetX - skyCenterX) * dt * 0.45 - d * 18;
        aimY = skyCenterY + (endFloorScreenY - skyCenterY) * (dt * dt);
        victimX = aimX + d * 34;
        victimY = aimY + 14;
        victimBodyDeg = -75;
        victimRoll = 1.25;
        aimPose = {
          bodyDeg: 78,
          headDeg: 18,
          lArm: [48, 14],
          rArm: [48, 14],
          lLeg: [42, -24],
          rLeg: [-40, 22],
        };
      }
    }

    // Target-Lock orbital crosshairs locked around victim
    ctx.save();
    ctx.strokeStyle = punchFlashIndex >= 0 ? '#ef4444' : '#22d3ee';
    ctx.lineWidth = 2.4;
    const lockR = 48 + Math.sin(f * 0.35) * 4;
    ctx.beginPath();
    ctx.arc(victimX, victimY - 26, lockR, 0, Math.PI * 2);
    ctx.stroke();

    // Secondary rotating telemetry diamond around target
    ctx.translate(victimX, victimY - 26);
    ctx.rotate(f * 0.09);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-lockR * 0.72, -lockR * 0.72, lockR * 1.44, lockR * 1.44);
    ctx.restore();

    if (punchFlashIndex >= 0 && !isLowQuality) {
      const ix = (aimX + victimX) * 0.5 + d * 14;
      const iy = victimY - 26;
      ctx.save();
      ctx.strokeStyle = punchFlashIndex === 99 ? '#22d3ee' : '#ef4444';
      ctx.lineWidth = punchFlashIndex === 99 ? 4.2 : 2.6;
      const spikes = punchFlashIndex === 99 ? 10 : 7;
      for (let s = 0; s < spikes; s++) {
        const ang = (s / spikes) * Math.PI * 2 + f * 0.25;
        const r1 = punchFlashIndex === 99 ? 18 : 10;
        const r2 = punchFlashIndex === 99 ? 68 : 42;
        ctx.beginPath();
        ctx.moveTo(ix + Math.cos(ang) * r1, iy + Math.sin(ang) * r1);
        ctx.lineTo(ix + Math.cos(ang) * r2, iy + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(victimX, victimY);
    ctx.rotate(d * victimRoll);
    drawAimbotCutsceneLimbFigure(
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
      f,
      isLowQuality
    );
    ctx.restore();

    drawAimbotCutsceneLimbFigure(
      ctx,
      aimX,
      aimY,
      1.24,
      d,
      '#e2e8f0',
      aimPose,
      true,
      f,
      isLowQuality
    );
  }

  // Final cyber ground orbital laser shockwave ring
  if (f >= AIMBOT_SKY_FINAL_SLAM_FRAME) {
    const impP =
      (f - AIMBOT_SKY_FINAL_SLAM_FRAME) / (AIMBOT_SKY_TOTAL_FRAMES - AIMBOT_SKY_FINAL_SLAM_FRAME);
    const impactX = Math.max(90, Math.min(width - 90, state.targetX));
    const domeR = 45 + impP * 290;
    const domeA = Math.max(0, 1 - impP);
    ctx.save();
    ctx.globalAlpha = domeA;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = Math.max(2, 8 * domeA);
    ctx.beginPath();
    ctx.ellipse(impactX, state.floorY, domeR * 1.15, domeR * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Vertical orbital targeting laser beam
    ctx.fillStyle = 'rgba(34, 211, 238, 0.38)';
    ctx.fillRect(impactX - 24 * domeA, 0, 48 * domeA, state.floorY);
    ctx.restore();
  }

  // Widescreen cyber HUD bars + caption
  const barAlpha =
    f < AIMBOT_SKY_FINAL_SLAM_FRAME
      ? Math.min(1, f / 10)
      : Math.max(0, 1 - (f - AIMBOT_SKY_FINAL_SLAM_FRAME) / 26);
  if (barAlpha > 0.02) {
    const barH = Math.round(Math.min(44, height * 0.09) * barAlpha);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);

    if (barH >= 20) {
      ctx.fillStyle = '#22d3ee';
      ctx.font = `900 ${Math.max(11, Math.min(15, Math.round(height * 0.024)))}px monospace`;
      ctx.textAlign = 'center';
      const label =
        f < AIMBOT_SKY_SLING_END
          ? 'AIMBOT LOCK: ORBITAL MATRIX!'
          : f < AIMBOT_SKY_SLAM_END
          ? 'SATELLITE TARGET INTERCEPT!'
          : f < AIMBOT_SKY_BARRAGE_END
          ? 'PRECISION LOCK: 30-HIT BARRAGE!'
          : f < AIMBOT_SKY_FINAL_SLAM_FRAME
          ? 'ORBITAL LASER DROP!'
          : 'ORBITAL MATRIX BARRAGE · 32 HITS (-190)';
      ctx.fillText(label, width * 0.5, height - Math.max(8, barH * 0.32));
    }
  }

  ctx.restore();
}
