/**
 * Custom full-body Tall Stilt-Walking Tentacle Villain rendering engine & wrapping VFX for TENTACLE MAN.
 * He has normal humanoid legs & torso suspended HIGH above the floor, walking tall on 4 long sweeping
 * back-mounted tentacles (NOT tentacle legs), plus 2 long upper combat tentacles (6 total) with glossy
 * slimy sheen, glowing purple sucker cups, and wrapping-around constriction coils (NEVER attacks with his face).
 */

export const TENTACLE_SCALE = 1.08;

export interface TentacleAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface TentacleFloorSpike {
  id: number;
  owner: 'p1' | 'p2';
  x: number;
  y: number;
  width: number;
  height: number;
  maxHeight: number;
  tilt: number;
  life: number;
  maxLife: number;
  delayFrames: number;
  hasHit: boolean;
  damageType: string;
  color: string;
  suckerColor: string;
}

export interface TentacleSlimeTrap {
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
  color?: string;
  suckerColor?: string;
}

export interface TentacleWhipTether {
  id: number;
  owner: 'p1' | 'p2';
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  life: number;
  maxLife: number;
  thickness: number;
  phaseOffset: number;
  color: string;
  suckerColor: string;
}

export interface TentacleWrapCoil {
  id: number;
  owner: 'p1' | 'p2';
  targetX: number;
  targetY: number;
  radius: number;
  minRadius: number;
  loops: number;
  life: number;
  maxLife: number;
  phaseOffset: number;
  tightening: boolean;
  color: string;
  suckerColor: string;
}

export interface TentacleAbyssCage {
  owner: 'p1' | 'p2';
  centerX: number;
  centerY: number;
  floorY: number;
  radius: number;
  rotation: number;
  collapsing: boolean;
  collapseProgress: number;
  life: number;
  maxLife: number;
}

export function computeTentacleWalkPoint(
  tentacleIndex: number,
  animFrame: number,
  state: string
): { footX: number; footY: number; midX: number; midY: number } {
  const side = tentacleIndex % 2 === 0 ? -1 : 1; // 0,2 = back/left side (-), 1,3 = front/right side (+)
  const pairIndex = Math.floor(tentacleIndex / 2); // 0 = inner stilt pair, 1 = outer wide stilt pair
  const baseSpread = pairIndex === 0 ? 44 : 74;

  if (state === 'dash') {
    const skitter = Math.sin(animFrame * 0.45 + tentacleIndex * 1.4) * 18;
    const footX = -34 + side * (baseSpread * 0.72) + skitter * 0.45;
    const footY = -4 - (pairIndex * 8 + Math.max(0, Math.sin(animFrame * 0.45 + tentacleIndex)) * 12);
    return {
      footX,
      footY,
      midX: footX * 0.85 - 26,
      midY: -124 - pairIndex * 12,
    };
  }

  if (state === 'run') {
    const phase = animFrame * 0.24 + tentacleIndex * 1.55;
    const strideX = Math.cos(phase) * (pairIndex === 0 ? 28 : 34);
    const liftY = Math.max(0, Math.sin(phase)) * 22;
    const footX = side * baseSpread + strideX;
    const footY = -liftY;
    return {
      footX,
      footY,
      midX: side * (baseSpread * 1.05) + strideX * 0.35,
      midY: -126 - pairIndex * 14 - liftY * 0.6,
    };
  }

  // Tall Doc-Ock stilt stance: 4 long sweeping tentacles arch high above shoulders & plant wide
  const sway = Math.sin(animFrame * 0.08 + tentacleIndex * 1.3) * 6;
  const braceExtra =
    state.startsWith('punch') ||
    state === 'uppercut' ||
    state.startsWith('tentacle_') ||
    state === 'far_m1_tentacle'
      ? 14
      : 0;
  const footX = side * (baseSpread + braceExtra) + sway;
  const footY = 0;
  return {
    footX,
    footY,
    midX: side * (baseSpread * 1.08 + braceExtra * 0.7) + sway * 1.3,
    midY: -126 - pairIndex * 16 + Math.cos(animFrame * 0.09 + tentacleIndex) * 4,
  };
}

export function stepTentacleFloorSpikeState(
  spike: TentacleFloorSpike,
  oppX: number,
  oppY: number,
  ts: number
): { spike: TentacleFloorSpike; triggeredHit: boolean; active: boolean } {
  if (spike.delayFrames > 0) {
    const nextDelay = Math.max(0, spike.delayFrames - ts);
    return {
      spike: { ...spike, delayFrames: nextDelay },
      triggeredHit: false,
      active: true,
    };
  }

  const nextHeight = spike.height + (spike.maxHeight - spike.height) * 0.36 * ts;
  const nextLife = spike.life - ts;
  let hasHit = spike.hasHit;
  let triggeredHit = false;

  if (!hasHit && nextHeight >= spike.maxHeight * 0.42) {
    const dx = Math.abs(oppX - spike.x);
    const dy = Math.abs(oppY - 52 - (spike.y - nextHeight * 0.45));
    if (dx < Math.max(52, spike.width * 1.75) && dy < nextHeight + 58) {
      hasHit = true;
      triggeredHit = true;
    }
  }

  return {
    spike: {
      ...spike,
      height: nextHeight,
      life: nextLife,
      hasHit,
    },
    triggeredHit,
    active: nextLife > 0,
  };
}

export function stepTentacleSlimeTrapState(
  trap: TentacleSlimeTrap,
  oppX: number,
  oppY: number,
  oppState: string,
  floorY: number,
  ts: number
): { trap: TentacleSlimeTrap; triggeredHit: boolean; active: boolean } {
  const nextLife = trap.life - ts;
  let nextArmTimer = trap.armTimer;
  let nextArmed = trap.armed;
  if (!nextArmed) {
    nextArmTimer = Math.max(0, nextArmTimer - ts);
    if (nextArmTimer <= 0) nextArmed = true;
  }

  if (trap.snapped) {
    const nextSnapLife = trap.snapLife - ts;
    return {
      trap: {
        ...trap,
        life: nextLife,
        armed: nextArmed,
        armTimer: nextArmTimer,
        snapLife: nextSnapLife,
      },
      triggeredHit: false,
      active: nextSnapLife > 0,
    };
  }

  const toOpp = oppX - trap.x;
  const dist = Math.abs(toOpp);
  const creepVel = nextArmed && dist > 14 ? Math.sign(toOpp) * 2.1 : trap.vx * 0.85;
  const nextX = trap.x + creepVel * ts;

  const canTrigger =
    nextArmed &&
    !oppState.includes('KO') &&
    Math.abs(oppX - nextX) < 64 &&
    Math.abs(oppY - floorY) < 82;

  if (canTrigger) {
    return {
      trap: {
        ...trap,
        x: nextX,
        y: floorY,
        vx: 0,
        armed: nextArmed,
        armTimer: 0,
        snapped: true,
        snapLife: 38,
        life: Math.min(nextLife, 38),
      },
      triggeredHit: true,
      active: true,
    };
  }

  return {
    trap: {
      ...trap,
      x: nextX,
      y: floorY,
      vx: creepVel,
      armed: nextArmed,
      armTimer: nextArmTimer,
      life: nextLife,
    },
    triggeredHit: false,
    active: nextLife > 0,
  };
}

export function stepTentacleWrapCoilState(
  coil: TentacleWrapCoil,
  oppX: number,
  oppY: number,
  ts: number
): { coil: TentacleWrapCoil; active: boolean } {
  const nextLife = coil.life - ts;
  const nextRadius = coil.tightening
    ? Math.max(coil.minRadius, coil.radius - 0.55 * ts)
    : coil.radius;
  return {
    coil: {
      ...coil,
      targetX: coil.targetX + (oppX - coil.targetX) * 0.88,
      targetY: coil.targetY + (oppY - 58 - coil.targetY) * 0.88,
      radius: nextRadius,
      life: nextLife,
    },
    active: nextLife > 0,
  };
}

export function stepTentacleCageState(
  cage: TentacleAbyssCage,
  ts: number
): { cage: TentacleAbyssCage; active: boolean } {
  const nextLife = cage.life - ts;
  const nextRot = cage.rotation + (cage.collapsing ? 0.25 : 0.13) * ts;
  const nextCollapse = cage.collapsing
    ? Math.min(1, cage.collapseProgress + 0.06 * ts)
    : cage.collapseProgress;
  return {
    cage: {
      ...cage,
      rotation: nextRot,
      collapseProgress: nextCollapse,
      life: nextLife,
    },
    active: nextLife > 0,
  };
}

function drawSlimyTentacleCurve(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  x1: number,
  y1: number,
  baseWidth: number,
  tipWidth: number,
  suckerCount: number,
  frame: number,
  phaseOffset: number,
  isAggressive: boolean,
  isLowQuality: boolean,
  withPincerTip: boolean = true,
  colorOverride?: {
    dark: string;
    main: string;
    band: string;
    highlight: string;
    sucker: string;
    tip: string;
    glow: string;
  }
) {
  const segs = 10;
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const inv = 1 - t;
    const px =
      inv * inv * inv * x0 +
      3 * inv * inv * t * cx1 +
      3 * inv * t * t * cx2 +
      t * t * t * x1;
    const py =
      inv * inv * inv * y0 +
      3 * inv * inv * t * cy1 +
      3 * inv * t * t * cy2 +
      t * t * t * y1;
    pts.push({ x: px, y: py });
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const darkCol = colorOverride?.dark ?? '#042f2e';
  const mainCol = colorOverride?.main ?? (isAggressive ? '#0d9488' : '#0f766e');
  const bandCol = colorOverride?.band ?? '#14b8a6';
  const highlightCol = colorOverride?.highlight ?? (isAggressive ? '#6ee7b7' : '#5eead4');
  const suckerCol = colorOverride?.sucker ?? '#c084fc';
  const tipCol = colorOverride?.tip ?? (isAggressive ? '#a7f3d0' : '#2dd4bf');
  const glowCol = colorOverride?.glow ?? '#10b981';

  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const w = baseWidth * (1 - t) + tipWidth * t;
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = w + 3.2;
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();

    ctx.strokeStyle = mainCol;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();

    // Articulated bio-segment bands along the long tentacle
    if (i % 2 === 1) {
      ctx.strokeStyle = bandCol;
      ctx.lineWidth = Math.max(1.4, w * 0.25);
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      ctx.lineTo(pts[i].x + 0.5, pts[i].y + 0.5);
      ctx.stroke();
    }

    // Wet specular slime sheen
    ctx.strokeStyle = highlightCol;
    ctx.lineWidth = Math.max(1.2, w * 0.26);
    ctx.beginPath();
    ctx.moveTo(pts[i].x - 1, pts[i].y - 1.5);
    ctx.lineTo(pts[i + 1].x - 1, pts[i + 1].y - 1.5);
    ctx.stroke();
  }

  // Glowing suction cups / gold conduit nodes along the tentacle
  for (let s = 1; s <= suckerCount; s++) {
    const st = s / (suckerCount + 0.6);
    const idxF = st * segs;
    const idx = Math.min(segs - 1, Math.floor(idxF));
    const frac = idxF - idx;
    const sx = pts[idx].x + (pts[idx + 1].x - pts[idx].x) * frac;
    const sy = pts[idx].y + (pts[idx + 1].y - pts[idx].y) * frac;
    const segAngle = Math.atan2(pts[idx + 1].y - pts[idx].y, pts[idx + 1].x - pts[idx].x);
    const nx = -Math.sin(segAngle);
    const ny = Math.cos(segAngle);
    const w = baseWidth * (1 - st) + tipWidth * st;
    const cupR = Math.max(1.8, w * 0.28);
    const cupX = sx + nx * (w * 0.42);
    const cupY = sy + ny * (w * 0.42);

    ctx.fillStyle = suckerCol;
    ctx.beginPath();
    ctx.arc(cupX, cupY, cupR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fdf4ff';
    ctx.beginPath();
    ctx.arc(cupX + nx * 0.55, cupY + ny * 0.55, cupR * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clawed / bulbous tip
  const tip = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const tipAng = Math.atan2(tip.y - prev.y, tip.x - prev.x);

  if (withPincerTip) {
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(tipAng);
    ctx.strokeStyle = tipCol;
    ctx.lineWidth = Math.max(2, tipWidth * 0.55);
    const open = isAggressive ? 0.58 : 0.34;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(open) * 8, Math.sin(open) * 8);
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(-open) * 8, Math.sin(-open) * 8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = tipCol;
  if (!isLowQuality) {
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = 7;
  }
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, Math.max(2.6, tipWidth * 0.68), 0, Math.PI * 2);
  ctx.fill();

  const dripProg = (frame * 0.045 + phaseOffset) % 1;
  const dripR = (1 - dripProg) * 2.5;
  if (dripR > 0.5) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = colorOverride ? suckerCol : '#34d399';
    ctx.globalAlpha = Math.max(0.15, (1 - dripProg) * 0.85);
    ctx.beginPath();
    ctx.arc(tip.x, tip.y + dripProg * 14, dripR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Renders Tentacle Man in local canvas space where (0, 0) is floor baseline and +x is facing direction.
 * Doc-Ock inspired tall silhouette: he has normal humanoid legs & body suspended HIGH off the floor,
 * walking on 4 long back-mounted tentacles (NOT tentacle legs!), plus 2 long upper combat tentacles
 * for wrapping & sweeping long-range multi-attacks (NEVER attacking with his calm goggled head/face).
 */
export function drawFullTentacleManCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: TentacleAngles,
  isLowQuality: boolean = false
) {
  const isAggressive =
    state.startsWith('punch') ||
    state === 'uppercut' ||
    state === 'far_m1_tentacle' ||
    state === 'tentacle_trap_drop' ||
    state.startsWith('tentacle_ult');
  const isHit = state.startsWith('hit') || state === 'stunned' || state === 'KO';

  const bodyTilt = (angles.body * Math.PI) / 180;
  const hoverBob =
    state === 'dash'
      ? -6
      : state === 'run'
      ? Math.sin(frame * 0.45) * 4.5
      : state === 'tentacle_ult4_cage'
      ? -12
      : Math.sin(frame * 0.09) * 3.5;

  // TALL suspended humanoid body — pelvis & feet hang well ABOVE the ground on 4 long tentacles!
  const pelvisY = -88 + hoverBob;
  const shoulderY = pelvisY - 36; // -124
  const shoulderX = Math.sin(bodyTilt) * 14;
  const harnessX = shoulderX - 6;
  const harnessY = shoulderY + 11; // Dorsal backpack spine harness at ~ -113
  const headX = shoulderX * 0.95;
  const headY = shoulderY - 21; // ~ -145 (noticeably taller than normal fighters!)

  ctx.save();

  // Floor slime shadow underneath his elevated tall silhouette
  ctx.fillStyle = isAggressive ? 'rgba(16, 185, 129, 0.24)' : 'rgba(13, 148, 136, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 58 + Math.sin(frame * 0.1) * 4, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // ------------------------------------------------------------------
  // 1. BACK-LAYER LONG WALKING TENTACLES (#1 & #3 of 6) — tall sweeping Doc-Ock arches from spine harness to floor
  // ------------------------------------------------------------------
  [0, 2].forEach((tIdx) => {
    const wp = computeTentacleWalkPoint(tIdx, frame, state);
    const rootX = harnessX - (tIdx === 0 ? 4 : 8);
    const rootY = harnessY + (tIdx === 0 ? 4 : 10);
    drawSlimyTentacleCurve(
      ctx,
      rootX,
      rootY,
      rootX + (tIdx === 0 ? -36 : -54),
      rootY - 34,
      wp.midX,
      wp.midY,
      wp.footX,
      wp.footY,
      10.5,
      4.4,
      6,
      frame,
      tIdx * 0.37,
      isAggressive,
      isLowQuality,
      true
    );
  });

  // ------------------------------------------------------------------
  // 2. UPPER-BACK LONG COMBAT TENTACLE (#5 of 6) — huge sweeping reach
  // ------------------------------------------------------------------
  {
    const waveA = Math.sin(frame * 0.14 + 0.9) * 16;
    let tipX = -58 + waveA * 0.7;
    let tipY = shoulderY - 52 + Math.cos(frame * 0.13) * 12;
    let c1x = harnessX - 36;
    let c1y = harnessY - 46;
    let c2x = harnessX - 68;
    let c2y = shoulderY - 62 + waveA * 0.5;

    if (
      state === 'punch_2' ||
      state === 'punch_4' ||
      state === 'punch_5' ||
      state === 'tentacle_ult1_barrage' ||
      state === 'tentacle_ult2_bind'
    ) {
      const snap = Math.sin(frame * 0.55) * 32;
      tipX = 165 + (state === 'punch_5' || state.startsWith('tentacle_ult') ? 38 : 0);
      tipY = shoulderY + 10 + snap;
      c1x = harnessX + 12;
      c1y = shoulderY - 72;
      c2x = 96;
      c2y = shoulderY - 44 - snap * 0.5;
    } else if (state === 'uppercut') {
      tipX = 95;
      tipY = shoulderY - 115;
      c1x = harnessX + 8;
      c1y = shoulderY - 48;
      c2x = 68;
      c2y = shoulderY - 88;
    } else if (state === 'far_m1_tentacle' || state === 'tentacle_ult3_forest' || state === 'tentacle_trap_drop') {
      // Plunge deep forward & down into the floor
      tipX = 82;
      tipY = 3;
      c1x = harnessX + 28;
      c1y = shoulderY - 28;
      c2x = 76;
      c2y = -52;
    }

    drawSlimyTentacleCurve(
      ctx,
      harnessX - 4,
      harnessY - 6,
      c1x,
      c1y,
      c2x,
      c2y,
      tipX,
      tipY,
      11.5,
      4.5,
      7,
      frame,
      1.1,
      isAggressive,
      isLowQuality,
      true
    );
  }

  // ------------------------------------------------------------------
  // 3. NORMAL HUMANOID LEGS (SUSPENDED HIGH ABOVE GROUND — NOT TENTACLE LEGS!) + TORSO + HARNESS + CALM HEAD
  // ------------------------------------------------------------------
  ctx.save();
  // Dangling regular humanoid legs hanging from pelvisY (-88) down to boots at ~ -40 (well clear of floor 0)
  const legSway = state === 'run' ? Math.sin(frame * 0.25) * 6 : Math.sin(frame * 0.08) * 3;
  const drawHumanLeg = (hipOffsetX: number, kneeX: number, kneeY: number, footX: number, footY: number, shade: string) => {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderX * 0.35 + hipOffsetX, pelvisY + 2);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();

    ctx.strokeStyle = shade;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(shoulderX * 0.35 + hipOffsetX, pelvisY + 2);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();

    // Regular boot silhouette suspended in mid-air
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX + 7, footY + 1);
    ctx.stroke();
  };

  // Back leg & Front leg dangling gracefully above floor (y = -40..-44, NEVER touching ground 0)
  drawHumanLeg(-4, -9 + legSway * 0.5, pelvisY + 24, -12 + legSway, pelvisY + 46, '#1e293b');
  drawHumanLeg(4, 10 - legSway * 0.5, pelvisY + 23, 7 - legSway, pelvisY + 45, '#334155');
  ctx.restore();

  // Dorsal 6-Tentacle Spine Harness behind shoulders
  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(harnessX - 10, harnessY - 12, 16, 26, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.arc(harnessX - 2, harnessY, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Sleek Villain Coat & Humanoid Torso
  ctx.save();
  ctx.translate(shoulderX * 0.5, pelvisY);
  ctx.rotate(bodyTilt * 0.32);

  if (!isLowQuality && isAggressive) {
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 12;
  }

  const coatGrad = ctx.createLinearGradient(-12, -38, 12, 12);
  coatGrad.addColorStop(0, '#0f766e');
  coatGrad.addColorStop(0.55, '#064e3b');
  coatGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -36);
  ctx.lineTo(10, -36);
  ctx.lineTo(14, 10);
  ctx.lineTo(-13, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Calm tucked humanoid arms at chest/sides (hands stay composed — tentacles do ALL the fighting!)
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -32);
  ctx.lineTo(-14, -18);
  ctx.lineTo(-4, -12);
  ctx.moveTo(8, -32);
  ctx.lineTo(14, -18);
  ctx.lineTo(6, -13);
  ctx.stroke();

  ctx.fillStyle = '#5eead4';
  ctx.beginPath();
  ctx.arc(-4, -12, 2.8, 0, Math.PI * 2);
  ctx.arc(6, -13, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Calm Goggled / Masked Villain Head (NEVER lunges, bites, or beams — 100% passive!)
  ctx.save();
  const calmTilt = isHit ? bodyTilt * 0.35 : 0;
  ctx.translate(headX, headY);
  ctx.rotate(calmTilt);

  ctx.fillStyle = '#042f2e';
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Calm round villain goggles/visor eyes ONLY — zero mouth/jaw/fangs
  ctx.fillStyle = isHit ? '#fde047' : '#a7f3d0';
  if (!isLowQuality) {
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 7;
  }
  ctx.beginPath();
  ctx.arc(4.8, -1.5, 3.3, 0, Math.PI * 2);
  ctx.arc(-2.5, -1.5, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ------------------------------------------------------------------
  // 4. FRONT-LAYER LONG WALKING TENTACLES (#2 & #4 of 6)
  // ------------------------------------------------------------------
  [1, 3].forEach((tIdx) => {
    const wp = computeTentacleWalkPoint(tIdx, frame, state);
    const rootX = harnessX + (tIdx === 1 ? 6 : 10);
    const rootY = harnessY + (tIdx === 1 ? 4 : 10);
    drawSlimyTentacleCurve(
      ctx,
      rootX,
      rootY,
      rootX + (tIdx === 1 ? 34 : 52),
      rootY - 32,
      wp.midX,
      wp.midY,
      wp.footX,
      wp.footY,
      11,
      4.6,
      6,
      frame,
      tIdx * 0.43,
      isAggressive,
      isLowQuality,
      true
    );
  });

  // ------------------------------------------------------------------
  // 5. UPPER-FRONT PRIMARY LONG WHIP TENTACLE (#6 of 6)
  // ------------------------------------------------------------------
  {
    const waveB = Math.cos(frame * 0.16 + 2.1) * 16;
    let tipX = 68 + Math.sin(frame * 0.11) * 10;
    let tipY = shoulderY - 38 + waveB * 0.55;
    let c1x = harnessX + 36;
    let c1y = shoulderY - 46;
    let c2x = harnessX + 74;
    let c2y = shoulderY - 24;

    if (
      state === 'punch_1' ||
      state === 'punch_3' ||
      state === 'punch_4' ||
      state === 'punch_5' ||
      state === 'tentacle_ult1_barrage' ||
      state === 'tentacle_ult2_bind' ||
      state === 'tentacle_ult4_cage'
    ) {
      const lashWave = Math.sin(frame * 0.6) * 24;
      tipX = 185 + (state === 'punch_5' || state.startsWith('tentacle_ult') ? 32 : 0);
      tipY = shoulderY + 28 + lashWave;
      c1x = harnessX + 44;
      c1y = shoulderY - 58 - lashWave * 0.4;
      c2x = 122;
      c2y = shoulderY + 14 + lashWave * 0.7;
    } else if (state === 'uppercut') {
      tipX = 112;
      tipY = shoulderY - 122;
      c1x = harnessX + 42;
      c1y = shoulderY - 26;
      c2x = 92;
      c2y = shoulderY - 76;
    } else if (state === 'far_m1_tentacle' || state === 'tentacle_ult3_forest' || state === 'tentacle_trap_drop') {
      tipX = 104;
      tipY = 3;
      c1x = harnessX + 46;
      c1y = shoulderY - 18;
      c2x = 94;
      c2y = -38;
    }

    drawSlimyTentacleCurve(
      ctx,
      harnessX + 6,
      harnessY - 4,
      c1x,
      c1y,
      c2x,
      c2y,
      tipX,
      tipY,
      12,
      4.6,
      7,
      frame,
      2.4,
      isAggressive,
      isLowQuality,
      true
    );
  }

  // ------------------------------------------------------------------
  // 6. EXTRA LONG WRAPPING-AROUND LASH ARCS DURING MULTI-ATTACKS & ULTS
  // ------------------------------------------------------------------
  if (
    state === 'punch_2' ||
    state === 'punch_4' ||
    state === 'punch_5' ||
    state === 'tentacle_ult1_barrage' ||
    state === 'tentacle_ult2_bind'
  ) {
    for (let k = 0; k < 2; k++) {
      const shiftY = k === 0 ? -18 : 26;
      const sway = Math.sin(frame * 0.65 + k * 2.5) * 18;
      drawSlimyTentacleCurve(
        ctx,
        harnessX + 4,
        harnessY + shiftY * 0.2,
        harnessX + 62,
        harnessY + shiftY - sway * 0.5,
        118,
        harnessY + shiftY + sway,
        178 + k * 22,
        harnessY + shiftY * 0.6 + sway * 0.4,
        8.5,
        3.5,
        5,
        frame,
        3.1 + k,
        true,
        isLowQuality,
        true
      );
    }
  }

  ctx.restore();
}

function getIronSpiderOverride(color?: string, suckerColor?: string) {
  if (color === '#dc2626' || color === '#b91c1c') {
    return {
      dark: '#3b0712',
      main: color,
      band: '#f59e0b',
      highlight: '#f87171',
      sucker: suckerColor || '#fbbf24',
      tip: '#fef08a',
      glow: '#ef4444',
    };
  }
  if (color === '#38bdf8') {
    return {
      dark: '#082f49',
      main: '#0284c7',
      band: '#fbbf24',
      highlight: '#7dd3fc',
      sucker: suckerColor || '#fef08a',
      tip: '#e0f2fe',
      glow: '#38bdf8',
    };
  }
  return undefined;
}

export function drawTentacleFloorSpikes(
  ctx: CanvasRenderingContext2D,
  spikes: TentacleFloorSpike[],
  frame: number,
  isLowQuality: boolean = false
) {
  spikes.forEach((sp) => {
    if (sp.delayFrames > 0 || sp.height <= 2) return;
    const alpha = Math.max(0, Math.min(1, sp.life / Math.max(1, sp.maxLife * 0.35)));
    const sway = Math.sin(frame * 0.32 + sp.id * 1.3) * 20;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawSlimyTentacleCurve(
      ctx,
      sp.x,
      sp.y + 4,
      sp.x - sp.tilt * 34,
      sp.y - sp.height * 0.35,
      sp.x + sway + sp.tilt * 42,
      sp.y - sp.height * 0.72,
      sp.x + sway * 0.6 + sp.tilt * 32,
      sp.y - sp.height,
      sp.width,
      5.5,
      6,
      frame,
      sp.id * 0.5,
      true,
      isLowQuality,
      true,
      getIronSpiderOverride(sp.color, sp.suckerColor)
    );
    ctx.restore();
  });
}

export function drawTentacleSlimeTraps(
  ctx: CanvasRenderingContext2D,
  traps: TentacleSlimeTrap[],
  frame: number,
  isLowQuality: boolean = false
) {
  traps.forEach((t) => {
    ctx.save();
    const alpha = t.snapped
      ? Math.max(0, t.snapLife / 38)
      : Math.min(1, Math.max(0.28, t.life / 80));
    ctx.globalAlpha = alpha;

    const isT2Trap = t.color === '#dc2626' || t.color === '#b91c1c';
    const override = getIronSpiderOverride(t.color, t.suckerColor);

    // Low crawling pool / web-mine pod base across arena floor
    const pulse = 1 + Math.sin(frame * 0.25 + t.id) * 0.1;
    ctx.fillStyle = isT2Trap
      ? t.armed
        ? 'rgba(220, 38, 38, 0.52)'
        : 'rgba(153, 27, 27, 0.36)'
      : t.armed
      ? 'rgba(16, 185, 129, 0.52)'
      : 'rgba(13, 148, 136, 0.34)';
    ctx.strokeStyle = isT2Trap ? '#fbbf24' : '#c084fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(t.x, t.y + 2, 38 * pulse, 9 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Low crawling tendrils when stalking; towering wrapping tentacles when snapped
    const reach = t.snapped ? 118 : t.armed ? 20 + Math.sin(frame * 0.22) * 4 : 12;
    for (let k = -1; k <= 1; k++) {
      const spreadX = k * (t.snapped ? 32 : 22) + Math.sin(frame * 0.28 + k) * 9;
      drawSlimyTentacleCurve(
        ctx,
        t.x + k * 10,
        t.y + 2,
        t.x + k * 18,
        t.y - reach * 0.35,
        t.x + spreadX,
        t.y - reach * 0.72,
        t.x + spreadX * 0.8,
        t.y - reach,
        8.5,
        3.4,
        3,
        frame,
        k + t.id,
        t.snapped,
        isLowQuality,
        t.snapped,
        override
      );
    }
    ctx.restore();
  });
}

export function drawTentacleWhipTethers(
  ctx: CanvasRenderingContext2D,
  tethers: TentacleWhipTether[],
  frame: number,
  isLowQuality: boolean = false
) {
  tethers.forEach((w) => {
    const alpha = Math.max(0, w.life / Math.max(1, w.maxLife));
    const dx = w.endX - w.startX;
    const dy = w.endY - w.startY;
    const whipWave = Math.sin(frame * 0.42 + w.phaseOffset) * 38;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawSlimyTentacleCurve(
      ctx,
      w.startX,
      w.startY,
      w.startX + dx * 0.32,
      w.startY + dy * 0.32 + whipWave,
      w.startX + dx * 0.68,
      w.startY + dy * 0.68 - whipWave,
      w.endX,
      w.endY,
      w.thickness,
      4.5,
      7,
      frame,
      w.phaseOffset,
      true,
      isLowQuality,
      true,
      getIronSpiderOverride(w.color, w.suckerColor)
    );
    ctx.restore();
  });
}

/**
 * Draws spiraling tentacles physically wrapped around an opponent's body (constriction/lasso/grab).
 */
export function drawTentacleWrapCoils(
  ctx: CanvasRenderingContext2D,
  coils: TentacleWrapCoil[],
  frame: number,
  isLowQuality: boolean = false
) {
  coils.forEach((c) => {
    const alpha = Math.max(0, Math.min(1, c.life / Math.max(1, c.maxLife * 0.35)));
    const override = getIronSpiderOverride(c.color, c.suckerColor);
    const backColor = override ? override.dark : '#042f2e';
    const sheenColor = override ? override.highlight : '#a7f3d0';
    ctx.save();
    ctx.globalAlpha = alpha;

    for (let i = 0; i < c.loops; i++) {
      const yOffset = (i - (c.loops - 1) / 2) * 18;
      const tilt = ((i % 2 === 0 ? 1 : -1) * 0.24) + Math.sin(frame * 0.2 + i) * 0.06;
      const rx = c.radius + Math.sin(frame * 0.35 + i) * 3;
      const ry = Math.max(6, rx * 0.32);

      // Back coil wrap behind target torso
      ctx.save();
      ctx.translate(c.targetX, c.targetY + yOffset);
      ctx.rotate(tilt);
      ctx.strokeStyle = backColor;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
      ctx.stroke();

      // Front constricting coil with glowing sheen & nodes
      if (!isLowQuality) {
        ctx.shadowColor = override ? override.glow : c.color;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = override ? override.main : c.color;
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
      ctx.stroke();

      ctx.strokeStyle = sheenColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -1, rx - 1, ry, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();

      // Glowing nodes on front loop
      ctx.fillStyle = override ? override.sucker : c.suckerColor;
      for (let s = 1; s <= 3; s++) {
        const ang = (s * Math.PI) / 4;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * rx, Math.sin(ang) * ry + 2.5, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  });
}

export function drawTentacleAbyssCage(
  ctx: CanvasRenderingContext2D,
  cage: TentacleAbyssCage,
  frame: number,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, Math.min(1, cage.life / 24));
  const shrink = cage.collapsing ? 1 - cage.collapseProgress * 0.82 : 1;
  const r = cage.radius * shrink;

  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cage.centerX, cage.floorY + 2, r + 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const count = 8;
  for (let i = 0; i < count; i++) {
    const ang = cage.rotation + (i * Math.PI * 2) / count;
    const baseX = cage.centerX + Math.cos(ang) * (r + 14);
    const tipX = cage.centerX + Math.cos(ang + 0.55) * (cage.collapsing ? 10 : r * 0.28);
    const tipY = cage.centerY - 46 + Math.sin(frame * 0.3 + i) * 20;
    drawSlimyTentacleCurve(
      ctx,
      baseX,
      cage.floorY + 2,
      baseX + Math.cos(ang) * 32,
      cage.floorY - 92,
      cage.centerX + Math.cos(ang + 0.28) * r * 0.72,
      cage.centerY - 94,
      tipX,
      tipY,
      13.5,
      4.5,
      6,
      frame,
      i * 0.4,
      true,
      isLowQuality,
      true
    );
  }
  ctx.restore();
}
