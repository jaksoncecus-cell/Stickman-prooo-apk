/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const ELEMENTAL_SCALE = 1.24;
export const ELEMENTAL_MAX_HP = 1350;
export const ELEMENTAL_COMBO_MAX_HITS = 4;
export const ELEMENTAL_COMBO_WINDOW_FRAMES = 90;
export const ELEMENTAL_FAR_M1_COOLDOWN_FRAMES = 84; // 1.4s
export const ELEMENTAL_OUTER_EARTH_COOLDOWN_FRAMES = 1080; // 18s independent cooldown (no meter needed)

export interface ElementalAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface ElementalPose {
  bodyLean: number;
  headTilt: number;
  hipDrop: number;
  fArmRaise: number;
  fArmExtend: number;
  bArmRaise: number;
  bArmExtend: number;
  stride: number;
  floatPhase: number;
  corePulse: number;
  fistScale: number;
  smearKind: 'none' | 'swing' | 'slam' | 'uppercut' | 'summon';
}

export function computeElementalPose(
  frame: number,
  state: string,
  angles: ElementalAngles
): ElementalPose {
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.12);
  let bodyLean = (angles.body || 0) * 0.015;
  let headTilt = (angles.head || 0) * 0.014;
  let hipDrop = Math.sin(frame * 0.08) * 3;
  let fArmRaise = -0.25;
  let fArmExtend = 0.35;
  let bArmRaise = 0.2;
  let bArmExtend = 0.25;
  let stride = 0;
  let fistScale = 1.0;
  let smearKind: ElementalPose['smearKind'] = 'none';

  if (state === 'run') {
    stride = Math.sin(frame * 0.26) * 0.58;
    bodyLean = 0.22;
    hipDrop = Math.abs(Math.sin(frame * 0.26)) * 5;
    fArmRaise = -0.35 + Math.sin(frame * 0.26) * 0.35;
    bArmRaise = 0.25 - Math.sin(frame * 0.26) * 0.35;
  } else if (state === 'dash') {
    bodyLean = 0.42;
    stride = 0.65;
    fArmRaise = -0.5;
    bArmRaise = -0.7;
    fistScale = 1.15;
  } else if (state === 'punch_1') {
    const t = Math.min(1, frame / 10);
    bodyLean = -0.15 + t * 0.48;
    fArmRaise = -0.45 + t * 0.25;
    fArmExtend = 0.3 + t * 0.85;
    fistScale = 1.28;
    smearKind = 'swing';
  } else if (state === 'punch_2') {
    const t = Math.min(1, frame / 12);
    bodyLean = -0.22 + t * 0.56;
    bArmRaise = -0.6 + t * 0.45;
    bArmExtend = 0.25 + t * 0.95;
    fistScale = 1.35;
    smearKind = 'swing';
  } else if (state === 'punch_3') {
    const t = Math.min(1, frame / 14);
    bodyLean = frame < 6 ? -0.35 : 0.6;
    fArmRaise = frame < 6 ? -1.4 : 0.55;
    bArmRaise = frame < 6 ? -1.35 : 0.5;
    fArmExtend = 0.8 + t * 0.3;
    fistScale = 1.48;
    smearKind = 'slam';
  } else if (state === 'punch_4') {
    const slam = frame >= 8;
    bodyLean = slam ? 0.72 : -0.42;
    hipDrop = slam ? 12 : -4;
    fArmRaise = slam ? 0.85 : -1.85;
    bArmRaise = slam ? 0.82 : -1.8;
    fArmExtend = 0.95;
    bArmExtend = 0.95;
    fistScale = 1.65;
    smearKind = 'slam';
  } else if (state === 'uppercut') {
    const lift = frame >= 6;
    bodyLean = lift ? -0.28 : 0.3;
    hipDrop = lift ? -10 : 8;
    fArmRaise = lift ? -2.05 : 0.6;
    fArmExtend = 0.95;
    fistScale = 1.42;
    smearKind = 'uppercut';
  } else if (state === 'far_m1_elemental') {
    const hurl = frame >= 9;
    bodyLean = hurl ? 0.54 : -0.38;
    fArmRaise = hurl ? -0.15 : -1.75;
    bArmRaise = hurl ? -0.2 : -1.65;
    fArmExtend = 1.0;
    fistScale = 1.35;
    smearKind = 'swing';
  } else if (state === 'elemental_ult1_avalanche' || state === 'elemental_ult2_crush') {
    const slam = frame % 26 >= 14;
    bodyLean = slam ? 0.62 : -0.35;
    fArmRaise = slam ? 0.75 : -1.75;
    bArmRaise = slam ? 0.75 : -1.75;
    fArmExtend = 1.0;
    fistScale = 1.58;
    smearKind = 'slam';
  } else if (state === 'elemental_ult3_outer_earth') {
    bodyLean = -0.32;
    headTilt = -0.48;
    hipDrop = -4;
    fArmRaise = -2.25;
    bArmRaise = -2.2;
    fArmExtend = 0.95;
    bArmExtend = 0.95;
    fistScale = 1.5;
    smearKind = 'summon';
  } else if (state === 'KO') {
    bodyLean = -1.3;
    hipDrop = 28;
    fArmRaise = 1.1;
    bArmRaise = 1.2;
  }

  return {
    bodyLean,
    headTilt,
    hipDrop,
    fArmRaise,
    fArmExtend,
    bArmRaise,
    bArmExtend,
    stride,
    floatPhase: frame * 0.075,
    corePulse: pulse,
    fistScale,
    smearKind,
  };
}

function drawRockPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  fill: string,
  stroke: string,
  lineWidth = 2.2
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function drawFullElementalCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: ElementalAngles,
  isLowQuality = false
) {
  const pose = computeElementalPose(frame, state, angles);

  ctx.save();

  // Warm tectonic amber ground glow
  if (!isLowQuality) {
    const groundGrad = ctx.createRadialGradient(0, -10, 4, 0, -10, 48);
    groundGrad.addColorStop(0, `rgba(245, 158, 11, ${0.28 + pose.corePulse * 0.16})`);
    groundGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.ellipse(0, -4, 48, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orbiting floating rock shards around shoulders
  const shardCount = isLowQuality ? 2 : 4;
  for (let i = 0; i < shardCount; i++) {
    const a = pose.floatPhase + (i * Math.PI * 2) / shardCount;
    const sx = Math.cos(a) * 34;
    const sy = -76 + Math.sin(a * 1.4) * 14;
    drawRockPolygon(
      ctx,
      [
        [sx - 5, sy - 3],
        [sx + 2, sy - 6],
        [sx + 6, sy + 2],
        [sx - 2, sy + 5],
      ],
      i % 2 === 0 ? '#57534e' : '#78350f',
      '#f59e0b',
      1.3
    );
  }

  ctx.translate(0, pose.hipDrop);

  // Back Leg (thick granite pillar leg)
  ctx.save();
  ctx.translate(-8, -38);
  ctx.rotate(-pose.stride * 0.65);
  drawRockPolygon(
    ctx,
    [
      [-9, 0],
      [9, 0],
      [11, 20],
      [12, 38],
      [-10, 38],
      [-11, 18],
    ],
    '#292524',
    '#78716c',
    2
  );
  // Moss vein on back knee
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 15);
  ctx.lineTo(4, 21);
  ctx.stroke();
  ctx.restore();

  // Front Leg
  ctx.save();
  ctx.translate(8, -38);
  ctx.rotate(pose.stride * 0.65);
  drawRockPolygon(
    ctx,
    [
      [-10, 0],
      [10, 0],
      [12, 22],
      [13, 38],
      [-11, 38],
      [-11, 18],
    ],
    '#44403c',
    '#a8a29e',
    2
  );
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, 14);
  ctx.lineTo(5, 22);
  ctx.stroke();
  ctx.restore();

  // Pivot upper body from hips
  ctx.save();
  ctx.translate(0, -38);
  ctx.rotate(pose.bodyLean);

  // Back Boulder Arm
  ctx.save();
  ctx.translate(-18, -38);
  ctx.rotate(pose.bArmRaise);
  drawRockPolygon(
    ctx,
    [
      [-8, -6],
      [8, -6],
      [9, 18],
      [-8, 18],
    ],
    '#292524',
    '#78716c',
    2
  );
  ctx.translate(2, 18 + pose.bArmExtend * 10);
  const bFistR = 13 * pose.fistScale;
  drawRockPolygon(
    ctx,
    [
      [-bFistR, -bFistR * 0.7],
      [0, -bFistR],
      [bFistR, -bFistR * 0.45],
      [bFistR * 0.85, bFistR * 0.8],
      [-bFistR * 0.7, bFistR * 0.9],
    ],
    '#57534e',
    '#d97706',
    2.2
  );
  ctx.restore();

  // Massive Jagged Boulder Torso
  drawRockPolygon(
    ctx,
    [
      [-18, 2],
      [-26, -24],
      [-24, -46],
      [0, -54],
      [26, -44],
      [24, -20],
      [16, 2],
    ],
    '#3b2f2a',
    '#a8a29e',
    2.5
  );

  // Terracotta & Granite Shoulder Boulders
  drawRockPolygon(
    ctx,
    [
      [-32, -32],
      [-26, -54],
      [-8, -58],
      [-6, -34],
    ],
    '#78350f',
    '#fbbf24',
    2
  );
  drawRockPolygon(
    ctx,
    [
      [8, -34],
      [10, -58],
      [30, -52],
      [34, -30],
    ],
    '#92400e',
    '#fbbf24',
    2
  );

  // Glowing Tectonic Magma & Moss Chest Fissures
  if (!isLowQuality) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 12 + pose.corePulse * 8;
  }
  drawRockPolygon(
    ctx,
    [
      [0, -40],
      [9, -28],
      [4, -14],
      [-5, -15],
      [-9, -28],
    ],
    `rgba(251, 191, 36, ${0.72 + pose.corePulse * 0.25})`,
    '#fffbeb',
    1.5
  );
  ctx.shadowBlur = 0;

  // Emerald Mossy Jade Veins across torso
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-20, -42);
  ctx.lineTo(-10, -30);
  ctx.lineTo(-14, -12);
  ctx.moveTo(19, -38);
  ctx.lineTo(10, -24);
  ctx.lineTo(14, -8);
  ctx.stroke();

  // Craggy Horned Rock Head
  ctx.save();
  ctx.translate(2, -60);
  ctx.rotate(pose.headTilt);
  drawRockPolygon(
    ctx,
    [
      [-14, 6],
      [-16, -12],
      [-8, -24],
      [4, -22],
      [16, -12],
      [14, 6],
    ],
    '#44403c',
    '#d6d3d1',
    2.2
  );
  // Horned basalt crown ridge
  drawRockPolygon(
    ctx,
    [
      [-11, -18],
      [-16, -30],
      [-4, -22],
      [6, -32],
      [13, -18],
    ],
    '#78350f',
    '#f59e0b',
    1.8
  );
  // Fierce Glowing Amber Visor Eyes
  ctx.fillStyle = state === 'elemental_ult3_outer_earth' ? '#fef08a' : '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(2, -10);
  ctx.lineTo(12, -13);
  ctx.lineTo(10, -7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Front Colossal Boulder Fist Arm
  ctx.save();
  ctx.translate(18, -38);
  ctx.rotate(pose.fArmRaise);
  drawRockPolygon(
    ctx,
    [
      [-9, -6],
      [9, -6],
      [11, 20],
      [-9, 20],
    ],
    '#44403c',
    '#a8a29e',
    2.2
  );
  ctx.translate(pose.fArmExtend * 14, 20);
  const fFistR = 16 * pose.fistScale;
  drawRockPolygon(
    ctx,
    [
      [-fFistR * 0.9, -fFistR * 0.75],
      [fFistR * 0.25, -fFistR],
      [fFistR, -fFistR * 0.2],
      [fFistR * 0.9, fFistR * 0.85],
      [-fFistR * 0.75, fFistR * 0.9],
    ],
    '#78350f',
    '#fbbf24',
    2.6
  );
  // Cracked glowing knuckles on giant stone fist
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.lineTo(6, 2);
  ctx.lineTo(2, 9);
  ctx.stroke();
  ctx.restore();

  // Summoning aura when calling Outer Earth Zoom
  if (pose.smearKind === 'summon') {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -32, 46 + pose.corePulse * 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore(); // torso
  ctx.restore(); // root
}

// ============================================================================
// Huge Rock / Big Boulder Projectiles & Avalanche
// ============================================================================

export type ElementalBoulderKind = 'far_boulder' | 'avalanche_boulder' | 'avalanche_mega' | 'uppercut_rock';

export interface ElementalBoulder {
  id: number;
  ownerIsPlayer: boolean;
  kind: ElementalBoulderKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  radius: number;
  angle: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
  hitConfirmed: boolean;
  reactionType: string;
  cracksSeed: number;
}

export function createElementalBoulder(params: {
  id: number;
  ownerIsPlayer: boolean;
  kind: ElementalBoulderKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity?: number;
  radius?: number;
  rotSpeed?: number;
  life?: number;
  reactionType?: string;
}): ElementalBoulder {
  const defaultRadius =
    params.kind === 'avalanche_mega' ? 66 : params.kind === 'avalanche_boulder' ? 42 : 44;
  return {
    id: params.id,
    ownerIsPlayer: params.ownerIsPlayer,
    kind: params.kind,
    x: params.x,
    y: params.y,
    vx: params.vx,
    vy: params.vy,
    gravity: params.gravity ?? 0.36,
    radius: params.radius ?? defaultRadius,
    angle: 0,
    rotSpeed: params.rotSpeed ?? (params.vx >= 0 ? 0.16 : -0.16),
    life: params.life ?? 1.5,
    maxLife: params.life ?? 1.5,
    hitConfirmed: false,
    reactionType: params.reactionType ?? 'elemental_far_boulder',
    cracksSeed: (params.id * 17) % 7,
  };
}

export function stepElementalBoulders(
  boulders: ElementalBoulder[],
  ts: number,
  floorY: number
): { boulders: ElementalBoulder[]; floorImpacts: Array<{ x: number; y: number; radius: number }> } {
  const next: ElementalBoulder[] = [];
  const floorImpacts: Array<{ x: number; y: number; radius: number }> = [];

  for (let i = 0; i < boulders.length; i++) {
    const b = boulders[i];
    const nb: ElementalBoulder = {
      ...b,
      x: b.x + b.vx * ts,
      y: b.y + b.vy * ts,
      vy: b.vy + b.gravity * ts,
      angle: b.angle + b.rotSpeed * ts,
      life: b.life - (ts / 60) * 0.72,
    };

    if (nb.y + nb.radius * 0.7 >= floorY) {
      nb.y = floorY - nb.radius * 0.7;
      if (Math.abs(nb.vy) > 4.5) {
        floorImpacts.push({ x: nb.x, y: floorY, radius: nb.radius });
      }
      if (nb.kind === 'far_boulder') {
        nb.vy = -Math.abs(nb.vy) * 0.42;
        nb.vx *= 0.82;
      } else {
        nb.life = Math.min(nb.life, 0.08);
      }
    }

    if (nb.life > 0) {
      next.push(nb);
    }
  }

  return { boulders: next, floorImpacts };
}

export function drawElementalBoulders(
  ctx: CanvasRenderingContext2D,
  boulders: ElementalBoulder[],
  isLowQuality = false
) {
  for (let i = 0; i < boulders.length; i++) {
    const b = boulders[i];
    const alpha = Math.max(0, Math.min(1, b.life / Math.min(0.35, b.maxLife)));
    const r = b.radius;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);

    if (!isLowQuality) {
      ctx.shadowColor = b.kind === 'avalanche_mega' ? '#f97316' : '#f59e0b';
      ctx.shadowBlur = b.kind === 'avalanche_mega' ? 24 : 14;
    }

    // Main jagged giant boulder silhouette
    const pts: Array<[number, number]> = [];
    const sides = 8;
    for (let s = 0; s < sides; s++) {
      const theta = (s / sides) * Math.PI * 2;
      const jitter = 0.84 + ((s * 5 + b.cracksSeed) % 3) * 0.11;
      pts.push([Math.cos(theta) * r * jitter, Math.sin(theta) * r * jitter]);
    }
    drawRockPolygon(
      ctx,
      pts,
      b.kind === 'avalanche_mega' ? '#78350f' : '#44403c',
      '#d6d3d1',
      3
    );

    // Highlight facet
    drawRockPolygon(
      ctx,
      [
        [-r * 0.45, -r * 0.55],
        [r * 0.35, -r * 0.48],
        [r * 0.18, r * 0.12],
        [-r * 0.52, -r * 0.05],
      ],
      '#57534e',
      'rgba(255,255,255,0.2)',
      1.2
    );

    // Glowing magma & emerald mineral fissures
    ctx.strokeStyle = b.kind === 'avalanche_mega' ? '#fde047' : '#f59e0b';
    ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.12);
    ctx.lineTo(0, r * 0.08);
    ctx.lineTo(r * 0.42, -r * 0.25);
    ctx.moveTo(0, r * 0.08);
    ctx.lineTo(-r * 0.12, r * 0.52);
    ctx.stroke();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = Math.max(1.5, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(-r * 0.22, -r * 0.44);
    ctx.lineTo(r * 0.12, -r * 0.15);
    ctx.stroke();

    ctx.restore();
  }
}

// ============================================================================
// Tectonic Crush Walls & Seismic Quake Rings
// ============================================================================

export interface ElementalCrushWall {
  id: number;
  leftX: number;
  rightX: number;
  targetCenterX: number;
  floorY: number;
  height: number;
  maxHeight: number;
  life: number;
  maxLife: number;
  slammed: boolean;
}

export function stepElementalCrushWalls(
  walls: ElementalCrushWall[],
  ts: number
): ElementalCrushWall[] {
  const next: ElementalCrushWall[] = [];
  for (let i = 0; i < walls.length; i++) {
    const w = { ...walls[i] };
    w.life -= (ts / 60) * 0.9;
    w.height = Math.min(w.maxHeight, w.height + 16 * ts);
    if (w.life > w.maxLife * 0.45) {
      w.leftX += (w.targetCenterX - 34 - w.leftX) * 0.18 * ts;
      w.rightX += (w.targetCenterX + 34 - w.rightX) * 0.18 * ts;
    } else {
      w.slammed = true;
      w.leftX += (w.targetCenterX - 24 - w.leftX) * 0.25 * ts;
      w.rightX += (w.targetCenterX + 24 - w.rightX) * 0.25 * ts;
    }
    if (w.life > 0) next.push(w);
  }
  return next;
}

export function drawElementalCrushWalls(
  ctx: CanvasRenderingContext2D,
  walls: ElementalCrushWall[],
  isLowQuality = false
) {
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    const alpha = Math.max(0, Math.min(1, w.life / 0.35));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 16;
    }

    // Left cliff slab
    drawRockPolygon(
      ctx,
      [
        [w.leftX - 52, w.floorY],
        [w.leftX - 44, w.floorY - w.height * 0.92],
        [w.leftX - 10, w.floorY - w.height],
        [w.leftX + 10, w.floorY - w.height * 0.6],
        [w.leftX + 4, w.floorY],
      ],
      '#3b2f2a',
      '#f59e0b',
      2.6
    );
    // Right cliff slab
    drawRockPolygon(
      ctx,
      [
        [w.rightX + 52, w.floorY],
        [w.rightX + 44, w.floorY - w.height * 0.92],
        [w.rightX + 10, w.floorY - w.height],
        [w.rightX - 10, w.floorY - w.height * 0.6],
        [w.rightX - 4, w.floorY],
      ],
      '#44403c',
      '#fbbf24',
      2.6
    );

    ctx.restore();
  }
}

export interface ElementalQuakeRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export function stepElementalQuakeRings(rings: ElementalQuakeRing[], ts: number): ElementalQuakeRing[] {
  const next: ElementalQuakeRing[] = [];
  for (let i = 0; i < rings.length; i++) {
    const r = { ...rings[i] };
    r.radius += (r.maxRadius - r.radius) * 0.18 * ts;
    r.life -= (ts / 60) * 1.4;
    if (r.life > 0) next.push(r);
  }
  return next;
}

export function drawElementalQuakeRings(ctx: CanvasRenderingContext2D, rings: ElementalQuakeRing[]) {
  for (let i = 0; i < rings.length; i++) {
    const r = rings[i];
    const alpha = Math.max(0, r.life / r.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = Math.max(2, 7 * alpha);
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// ============================================================================
// ULTIMATE 3 — OUTER EARTH ZOOM CUTSCENE (Independent Cooldown, No Meter!)
// Zooms outside the map into deep space showing Earth & a giant meteor falling
// straight back down onto the map to deal massive damage!
// ============================================================================

export type OuterEarthZoomPhase = 'zoom_out' | 'space_earth' | 'zoom_in' | 'impact';

export interface OuterEarthZoomState {
  active: boolean;
  casterIsPlayer: boolean;
  phase: OuterEarthZoomPhase;
  elapsedFrames: number;
  totalFrames: number;
  impactFrame: number;
  hasImpacted: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  width: number;
  height: number;
  earthSpin: number;
}

export const OUTER_EARTH_ZOOM_OUT_END = 44;
export const OUTER_EARTH_SPACE_HOLD_END = 98;
export const OUTER_EARTH_ZOOM_IN_END = 134;
export const OUTER_EARTH_TOTAL_FRAMES = 172;

export function createOuterEarthZoomCutscene(params: {
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  width: number;
  height: number;
}): OuterEarthZoomState {
  return {
    active: true,
    casterIsPlayer: params.casterIsPlayer,
    phase: 'zoom_out',
    elapsedFrames: 0,
    totalFrames: OUTER_EARTH_TOTAL_FRAMES,
    impactFrame: OUTER_EARTH_ZOOM_IN_END,
    hasImpacted: false,
    casterX: params.casterX,
    casterY: params.casterY,
    targetX: params.targetX,
    floorY: params.floorY,
    width: params.width,
    height: params.height,
    earthSpin: 0,
  };
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function stepOuterEarthZoomCutscene(
  state: OuterEarthZoomState,
  dtFrames = 1
): { state: OuterEarthZoomState; active: boolean; impactTriggered: boolean } {
  const nextElapsed = state.elapsedFrames + dtFrames;
  let phase: OuterEarthZoomPhase = 'impact';
  if (nextElapsed < OUTER_EARTH_ZOOM_OUT_END) {
    phase = 'zoom_out';
  } else if (nextElapsed < OUTER_EARTH_SPACE_HOLD_END) {
    phase = 'space_earth';
  } else if (nextElapsed < OUTER_EARTH_ZOOM_IN_END) {
    phase = 'zoom_in';
  } else {
    phase = 'impact';
  }

  let impactTriggered = false;
  let hasImpacted = state.hasImpacted;
  if (!hasImpacted && nextElapsed >= state.impactFrame) {
    hasImpacted = true;
    impactTriggered = true;
  }

  const active = nextElapsed < state.totalFrames;
  return {
    state: {
      ...state,
      active,
      phase,
      elapsedFrames: nextElapsed,
      hasImpacted,
      earthSpin: state.earthSpin + 0.016 * dtFrames,
    },
    active,
    impactTriggered,
  };
}

export function computeOuterEarthArenaTransform(
  state: OuterEarthZoomState,
  width: number,
  height: number
): {
  arenaScale: number;
  mapCenterX: number;
  mapCenterY: number;
  spaceVisibility: number;
  mapBorderAlpha: number;
} {
  const f = state.elapsedFrames;
  const minScale = 0.065;
  let arenaScale = 1.0;
  let spaceVisibility = 0;

  if (f < OUTER_EARTH_ZOOM_OUT_END) {
    const t = easeInOutCubic(f / OUTER_EARTH_ZOOM_OUT_END);
    arenaScale = 1.0 - (1.0 - minScale) * t;
    spaceVisibility = Math.min(1, t * 1.15);
  } else if (f < OUTER_EARTH_SPACE_HOLD_END) {
    arenaScale = minScale;
    spaceVisibility = 1.0;
  } else if (f < OUTER_EARTH_ZOOM_IN_END) {
    const t = easeInOutCubic(
      (f - OUTER_EARTH_SPACE_HOLD_END) / (OUTER_EARTH_ZOOM_IN_END - OUTER_EARTH_SPACE_HOLD_END)
    );
    arenaScale = minScale + (1.0 - minScale) * t;
    spaceVisibility = Math.max(0, 1.0 - t * 1.1);
  } else {
    arenaScale = 1.0;
    spaceVisibility = 0;
  }

  // While zoomed out into space, drift the tiny floating map card into lower orbit below Earth
  const orbitCenterX = width * 0.5;
  const orbitCenterY = height * 0.77;
  const defaultX = width * 0.5;
  const defaultY = height * (height < 500 ? 0.45 : 0.5);
  const lerp = Math.max(0, Math.min(1, (1 - arenaScale) / (1 - minScale)));

  return {
    arenaScale,
    mapCenterX: defaultX + (orbitCenterX - defaultX) * lerp,
    mapCenterY: defaultY + (orbitCenterY - defaultY) * lerp,
    spaceVisibility,
    mapBorderAlpha: spaceVisibility * 0.9,
  };
}

export function drawOuterEarthSpaceBackdrop(
  ctx: CanvasRenderingContext2D,
  fullCanvasW: number,
  height: number,
  state: OuterEarthZoomState,
  isLowQuality = false
) {
  const { spaceVisibility } = computeOuterEarthArenaTransform(state, fullCanvasW, height);
  if (spaceVisibility <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = spaceVisibility;

  // Deep outer-space void + cosmic nebula gradient
  const spaceGrad = ctx.createRadialGradient(
    fullCanvasW * 0.5,
    height * 0.36,
    24,
    fullCanvasW * 0.5,
    height * 0.45,
    Math.max(fullCanvasW, height) * 0.82
  );
  spaceGrad.addColorStop(0, '#0b1d45');
  spaceGrad.addColorStop(0.45, '#070b22');
  spaceGrad.addColorStop(1, '#020206');
  ctx.fillStyle = spaceGrad;
  ctx.fillRect(0, 0, fullCanvasW, height);

  // Starfield
  const starCount = isLowQuality ? 42 : 95;
  for (let i = 0; i < starCount; i++) {
    const sx = ((i * 197 + 31) % 997) / 997 * fullCanvasW;
    const sy = ((i * 313 + 73) % 991) / 991 * height;
    const r = (i % 3 === 0 ? 2.1 : i % 2 === 0 ? 1.4 : 0.9);
    const twinkle = 0.5 + 0.5 * Math.sin(state.elapsedFrames * 0.14 + i);
    ctx.fillStyle = i % 7 === 0 ? '#bae6fd' : i % 11 === 0 ? '#fde68a' : '#ffffff';
    ctx.globalAlpha = spaceVisibility * (0.45 + twinkle * 0.55);
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = spaceVisibility;

  // Planet Earth centered in upper-mid deep space
  const earthX = fullCanvasW * 0.5;
  const earthY = height * 0.37;
  const earthR = Math.max(58, Math.min(fullCanvasW, height) * 0.22);

  // Outer atmospheric blue halo
  if (!isLowQuality) {
    const atmoGrad = ctx.createRadialGradient(earthX, earthY, earthR * 0.85, earthX, earthY, earthR * 1.48);
    atmoGrad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    atmoGrad.addColorStop(0.55, 'rgba(37, 99, 235, 0.22)');
    atmoGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
    ctx.fillStyle = atmoGrad;
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthR * 1.48, 0, Math.PI * 2);
    ctx.fill();
  }

  // Earth ocean sphere clipped
  ctx.save();
  ctx.beginPath();
  ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
  ctx.clip();

  const oceanGrad = ctx.createRadialGradient(
    earthX - earthR * 0.32,
    earthY - earthR * 0.32,
    earthR * 0.15,
    earthX,
    earthY,
    earthR
  );
  oceanGrad.addColorStop(0, '#38bdf8');
  oceanGrad.addColorStop(0.5, '#1d4ed8');
  oceanGrad.addColorStop(1, '#081b4b');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(earthX - earthR, earthY - earthR, earthR * 2, earthR * 2);

  // Rotating continents (Americas / Eurasia-Africa / Polar Ice)
  const spinOffset = Math.sin(state.earthSpin) * earthR * 0.45;
  const drawContinent = (cx: number, cy: number, rx: number, ry: number, rot: number, color: string) => {
    ctx.save();
    ctx.translate(earthX + cx + spinOffset, earthY + cy);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawContinent(-earthR * 0.38, -earthR * 0.16, earthR * 0.28, earthR * 0.34, -0.35, '#16a34a');
  drawContinent(-earthR * 0.22, earthR * 0.28, earthR * 0.18, earthR * 0.24, 0.25, '#22c55e');
  drawContinent(earthR * 0.26, -earthR * 0.2, earthR * 0.34, earthR * 0.24, 0.18, '#15803d');
  drawContinent(earthR * 0.34, earthR * 0.18, earthR * 0.22, earthR * 0.25, -0.15, '#ca8a04');
  // Polar ice caps
  ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
  ctx.beginPath();
  ctx.ellipse(earthX, earthY - earthR * 0.88, earthR * 0.48, earthR * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swirling atmospheric white cloud bands
  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  for (let c = 0; c < 4; c++) {
    const cy = earthY - earthR * 0.5 + c * earthR * 0.33;
    const cx = earthX + Math.cos(state.earthSpin * 1.4 + c) * earthR * 0.25;
    ctx.beginPath();
    ctx.ellipse(cx, cy, earthR * 0.58, earthR * 0.08, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  // Night terminator shadow on bottom-right side of Earth
  const shadowGrad = ctx.createLinearGradient(
    earthX - earthR * 0.4,
    earthY - earthR * 0.4,
    earthX + earthR,
    earthY + earthR
  );
  shadowGrad.addColorStop(0, 'rgba(0,0,0,0)');
  shadowGrad.addColorStop(0.62, 'rgba(2, 6, 23, 0.28)');
  shadowGrad.addColorStop(1, 'rgba(2, 6, 23, 0.85)');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(earthX - earthR, earthY - earthR, earthR * 2, earthR * 2);

  ctx.restore(); // clip

  // Crisp glowing rim outline around Earth
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
  ctx.stroke();

  // Orbiting moon in background
  const moonX = earthX + earthR * 1.65;
  const moonY = earthY - earthR * 0.72;
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(moonX, moonY, earthR * 0.19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(moonX - 3, moonY + 2, earthR * 0.05, 0, Math.PI * 2);
  ctx.arc(moonX + 4, moonY - 4, earthR * 0.04, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawOuterEarthMeteorAndOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: OuterEarthZoomState,
  isLowQuality = false
) {
  const f = state.elapsedFrames;
  const { mapCenterX, mapCenterY, arenaScale, spaceVisibility } = computeOuterEarthArenaTransform(
    state,
    width,
    height
  );

  ctx.save();

  // Draw glowing orbital beacon ring around the tiny zoomed-out arena map card so player sees the map floating in space!
  if (arenaScale < 0.88) {
    const cardW = width * arenaScale;
    const cardH = height * arenaScale;
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${Math.min(1, spaceVisibility * 1.1)})`;
    ctx.lineWidth = Math.max(1.5, 3 * (1 - arenaScale));
    ctx.strokeRect(mapCenterX - cardW * 0.5, mapCenterY - cardH * 0.5, cardW, cardH);

    if (spaceVisibility > 0.45) {
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ARENA MAP', mapCenterX, mapCenterY + cardH * 0.5 + 14);
    }
    ctx.restore();
  }

  // Compute giant meteor trajectory: starts high in outer space above Earth -> plunges past Earth -> dives directly onto target on map!
  const earthX = width * 0.5;
  const earthY = height * 0.37;
  const earthR = Math.max(58, Math.min(width, height) * 0.22);

  let meteorX = earthX + earthR * 1.4;
  let meteorY = -120;
  let meteorR = 32;
  let showMeteor = false;

  if (f >= 22 && f < OUTER_EARTH_SPACE_HOLD_END) {
    // Space entry & descent toward Earth and the mini-map below Earth
    showMeteor = true;
    const t = easeInOutCubic((f - 22) / (OUTER_EARTH_SPACE_HOLD_END - 22));
    const startX = width * 0.84;
    const startY = -50;
    const endX = mapCenterX + 14;
    const endY = mapCenterY - 22;
    meteorX = startX + (endX - startX) * t;
    meteorY = startY + (endY - startY) * t;
    meteorR = 22 + t * 24;
  } else if (f >= OUTER_EARTH_SPACE_HOLD_END && f <= OUTER_EARTH_ZOOM_IN_END + 10) {
    // Rapid zoom-in chase right behind the huge meteor straight down onto enemy!
    showMeteor = true;
    const rawT = (f - OUTER_EARTH_SPACE_HOLD_END) / (OUTER_EARTH_ZOOM_IN_END - OUTER_EARTH_SPACE_HOLD_END);
    const t = Math.min(1.06, Math.max(0, rawT));
    const startX = mapCenterX + 18;
    const startY = -90;
    // Target point inside screen coordinates matching camera projection at scale 1
    const impactScreenX = Math.max(90, Math.min(width - 90, state.targetX));
    const impactScreenY = state.floorY - 36;
    meteorX = startX + (impactScreenX - startX) * t;
    meteorY = startY + (impactScreenY - startY) * t;
    meteorR = 32 + t * 76;
  }

  if (showMeteor) {
    ctx.save();
    // Blazing atmospheric re-entry flame tail
    const tailLen = meteorR * 4.4;
    const tailAngle = Math.atan2(-1, 0.34);
    const tailEndX = meteorX + Math.cos(tailAngle) * tailLen;
    const tailEndY = meteorY + Math.sin(tailAngle) * tailLen;

    const flameGrad = ctx.createLinearGradient(meteorX, meteorY, tailEndX, tailEndY);
    flameGrad.addColorStop(0, 'rgba(254, 240, 138, 0.98)');
    flameGrad.addColorStop(0.28, 'rgba(249, 115, 22, 0.88)');
    flameGrad.addColorStop(0.68, 'rgba(220, 38, 38, 0.48)');
    flameGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');

    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(meteorX - meteorR * 0.92, meteorY);
    ctx.lineTo(tailEndX, tailEndY);
    ctx.lineTo(meteorX + meteorR * 0.92, meteorY);
    ctx.closePath();
    ctx.fill();

    if (!isLowQuality) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 32;
    }

    // Craggy molten outer-space meteor rock
    ctx.translate(meteorX, meteorY);
    ctx.rotate(f * 0.08);
    const mPts: Array<[number, number]> = [];
    for (let s = 0; s < 10; s++) {
      const th = (s / 10) * Math.PI * 2;
      const jit = 0.84 + (s % 3) * 0.1;
      mPts.push([Math.cos(th) * meteorR * jit, Math.sin(th) * meteorR * jit]);
    }
    drawRockPolygon(ctx, mPts, '#451a03', '#fbbf24', 3.2);

    // Incandescent magma core veins inside meteor
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(2.5, meteorR * 0.1);
    ctx.beginPath();
    ctx.moveTo(-meteorR * 0.5, -meteorR * 0.18);
    ctx.lineTo(0, meteorR * 0.12);
    ctx.lineTo(meteorR * 0.45, -meteorR * 0.3);
    ctx.moveTo(0, meteorR * 0.12);
    ctx.lineTo(-meteorR * 0.16, meteorR * 0.56);
    ctx.stroke();

    ctx.restore();
  }

  // Impact white-amber flash & gigantic expanding shockwave dome
  if (f >= OUTER_EARTH_ZOOM_IN_END) {
    const impProgress = (f - OUTER_EARTH_ZOOM_IN_END) / (OUTER_EARTH_TOTAL_FRAMES - OUTER_EARTH_ZOOM_IN_END);
    const flashAlpha = Math.max(0, 0.72 * (1 - impProgress * 1.9));
    if (flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(254, 243, 199, ${flashAlpha})`;
      ctx.fillRect(0, 0, width, height);
    }

    const impX = Math.max(90, Math.min(width - 90, state.targetX));
    const impY = state.floorY - 12;
    const domeR = 45 + impProgress * 360;
    const domeAlpha = Math.max(0, 1 - impProgress);

    ctx.save();
    ctx.globalAlpha = domeAlpha;
    const domeGrad = ctx.createRadialGradient(impX, impY, 10, impX, impY, domeR);
    domeGrad.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
    domeGrad.addColorStop(0.35, 'rgba(245, 158, 11, 0.75)');
    domeGrad.addColorStop(0.75, 'rgba(180, 83, 9, 0.35)');
    domeGrad.addColorStop(1, 'rgba(120, 53, 15, 0)');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(impX, impY, domeR, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = Math.max(2, 10 * domeAlpha);
    ctx.beginPath();
    ctx.ellipse(impX, state.floorY, domeR * 1.15, domeR * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Cinematic letterbox bars & banner during outer-space cutscene
  const barAlpha = f < OUTER_EARTH_ZOOM_IN_END ? Math.min(1, f / 12) : Math.max(0, 1 - (f - OUTER_EARTH_ZOOM_IN_END) / 28);
  if (barAlpha > 0.02) {
    const barH = Math.round(Math.min(44, height * 0.09) * barAlpha);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);

    if (barH >= 20) {
      ctx.fillStyle = '#fde047';
      ctx.font = `900 ${Math.max(11, Math.min(15, Math.round(height * 0.024)))}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(
        f < OUTER_EARTH_ZOOM_IN_END ? 'ULTIMATE: OUTER EARTH ZOOM' : 'PLANETARY METEOR IMPACT!',
        width * 0.5,
        height - Math.max(8, barH * 0.32)
      );
    }
  }

  ctx.restore();
}

export type ElementalUltCutsceneKind = 'avalanche' | 'crust_crush';
export type ElementalUltCutscenePhase =
  | 'zoom_sky'
  | 'boulder_storm'
  | 'mega_drop'
  | 'rift_open'
  | 'plates_close'
  | 'geyser_eruption'
  | 'impact'
  | 'settle';

export type ElementalUltCutsceneEvent =
  | 'boulder_hit'
  | 'finisher_hit'
  | 'crush_hit'
  | 'geyser_hit';

export interface ElementalUltCutsceneState {
  active: boolean;
  kind: ElementalUltCutsceneKind;
  casterIsPlayer: boolean;
  phase: ElementalUltCutscenePhase;
  elapsedFrames: number;
  totalFrames: number;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  width: number;
  height: number;
  triggeredMarkers: number[];
}

export const AVALANCHE_ZOOM_END = 34;
export const AVALANCHE_STORM_END = 98;
export const AVALANCHE_MEGA_END = 122;
export const AVALANCHE_TOTAL_FRAMES = 154;
export const AVALANCHE_HIT_FRAMES = [44, 60, 76, 92] as const;

export const CRUST_RIFT_END = 36;
export const CRUST_PLATES_END = 104;
export const CRUST_GEYSER_END = 148;
export const CRUST_TOTAL_FRAMES = 176;
export const CRUST_CRUSH_FRAME = 100;
export const CRUST_GEYSER_FRAME = 114;

export function createElementalUltCutscene(params: {
  kind: ElementalUltCutsceneKind;
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  targetX: number;
  floorY: number;
  width: number;
  height: number;
}): ElementalUltCutsceneState {
  return {
    active: true,
    kind: params.kind,
    casterIsPlayer: params.casterIsPlayer,
    phase: params.kind === 'avalanche' ? 'zoom_sky' : 'rift_open',
    elapsedFrames: 0,
    totalFrames: params.kind === 'avalanche' ? AVALANCHE_TOTAL_FRAMES : CRUST_TOTAL_FRAMES,
    casterX: params.casterX,
    casterY: params.casterY,
    targetX: params.targetX,
    floorY: params.floorY,
    width: params.width,
    height: params.height,
    triggeredMarkers: [],
  };
}

export function stepElementalUltCutscene(
  state: ElementalUltCutsceneState,
  dtFrames = 1
): {
  state: ElementalUltCutsceneState;
  active: boolean;
  events: ElementalUltCutsceneEvent[];
} {
  const nextElapsed = state.elapsedFrames + dtFrames;
  const triggered = [...state.triggeredMarkers];
  const events: ElementalUltCutsceneEvent[] = [];
  let phase: ElementalUltCutscenePhase = state.phase;

  if (state.kind === 'avalanche') {
    if (nextElapsed < AVALANCHE_ZOOM_END) {
      phase = 'zoom_sky';
    } else if (nextElapsed < AVALANCHE_STORM_END) {
      phase = 'boulder_storm';
    } else if (nextElapsed < AVALANCHE_MEGA_END) {
      phase = 'mega_drop';
    } else {
      phase = 'impact';
    }

    AVALANCHE_HIT_FRAMES.forEach((frameMark, idx) => {
      if (nextElapsed >= frameMark && !triggered.includes(idx)) {
        triggered.push(idx);
        events.push('boulder_hit');
      }
    });
    if (nextElapsed >= AVALANCHE_MEGA_END && !triggered.includes(99)) {
      triggered.push(99);
      events.push('finisher_hit');
    }
  } else {
    if (nextElapsed < CRUST_RIFT_END) {
      phase = 'rift_open';
    } else if (nextElapsed < CRUST_PLATES_END) {
      phase = 'plates_close';
    } else if (nextElapsed < CRUST_GEYSER_END) {
      phase = 'geyser_eruption';
    } else {
      phase = 'settle';
    }

    if (nextElapsed >= CRUST_CRUSH_FRAME && !triggered.includes(1)) {
      triggered.push(1);
      events.push('crush_hit');
    }
    if (nextElapsed >= CRUST_GEYSER_FRAME && !triggered.includes(2)) {
      triggered.push(2);
      events.push('geyser_hit');
    }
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

export function computeElementalUltArenaTransform(
  state: ElementalUltCutsceneState,
  width: number,
  height: number
): {
  arenaScale: number;
  mapCenterX: number;
  mapCenterY: number;
  backdropVisibility: number;
} {
  const f = state.elapsedFrames;
  const defaultX = width * 0.5;
  const defaultY = height * (height < 500 ? 0.45 : 0.5);

  if (state.kind === 'avalanche') {
    const minScale = 0.46;
    let arenaScale = 1.0;
    let backdropVisibility = 0;

    if (f < AVALANCHE_ZOOM_END) {
      const t = easeInOutCubic(f / AVALANCHE_ZOOM_END);
      arenaScale = 1.0 - (1.0 - minScale) * t;
      backdropVisibility = Math.min(1, t * 1.15);
    } else if (f < AVALANCHE_STORM_END) {
      arenaScale = minScale;
      backdropVisibility = 1.0;
    } else if (f < AVALANCHE_MEGA_END) {
      const t = easeInOutCubic((f - AVALANCHE_STORM_END) / (AVALANCHE_MEGA_END - AVALANCHE_STORM_END));
      arenaScale = minScale + (1.0 - minScale) * t;
      backdropVisibility = Math.max(0.25, 1.0 - t * 0.75);
    } else {
      const t = Math.min(1, (f - AVALANCHE_MEGA_END) / (AVALANCHE_TOTAL_FRAMES - AVALANCHE_MEGA_END));
      arenaScale = 1.0;
      backdropVisibility = Math.max(0, 0.25 * (1 - t));
    }

    const lerp = Math.max(0, Math.min(1, (1 - arenaScale) / (1 - minScale)));
    return {
      arenaScale,
      mapCenterX: defaultX,
      mapCenterY: defaultY + (height * 0.72 - defaultY) * lerp,
      backdropVisibility,
    };
  }

  // Crust Crush cutscene framing: centered zoomed-out fault line over magma mantle
  const minScale = 0.48;
  let arenaScale = 1.0;
  let backdropVisibility = 0;
  if (f < CRUST_RIFT_END) {
    const t = easeInOutCubic(f / CRUST_RIFT_END);
    arenaScale = 1.0 - (1.0 - minScale) * t;
    backdropVisibility = Math.min(1, t * 1.2);
  } else if (f < CRUST_PLATES_END) {
    arenaScale = minScale;
    backdropVisibility = 1.0;
  } else if (f < CRUST_GEYSER_END) {
    const t = easeInOutCubic((f - CRUST_PLATES_END) / (CRUST_GEYSER_END - CRUST_PLATES_END));
    arenaScale = minScale + (1.0 - minScale) * t;
    backdropVisibility = Math.max(0.35, 1.0 - t * 0.65);
  } else {
    const t = Math.min(1, (f - CRUST_GEYSER_END) / (CRUST_TOTAL_FRAMES - CRUST_GEYSER_END));
    arenaScale = 1.0;
    backdropVisibility = Math.max(0, 0.35 * (1 - t));
  }

  const lerp = Math.max(0, Math.min(1, (1 - arenaScale) / (1 - minScale)));
  return {
    arenaScale,
    mapCenterX: defaultX,
    mapCenterY: defaultY + (height * 0.56 - defaultY) * lerp,
    backdropVisibility,
  };
}

export function drawElementalUltBackdrop(
  ctx: CanvasRenderingContext2D,
  fullCanvasW: number,
  height: number,
  state: ElementalUltCutsceneState,
  isLowQuality = false
) {
  const { backdropVisibility } = computeElementalUltArenaTransform(state, fullCanvasW, height);
  if (backdropVisibility <= 0.01) return;

  const f = state.elapsedFrames;
  ctx.save();
  ctx.globalAlpha = backdropVisibility;

  if (state.kind === 'avalanche') {
    // Stormy volcanic canyon sky + shattering mountain peaks above the zoomed arena
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#1c0f07');
    skyGrad.addColorStop(0.45, '#451a03');
    skyGrad.addColorStop(0.75, '#7c2d12');
    skyGrad.addColorStop(1, '#09090b');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, fullCanvasW, height);

    // Glowing magma fissure sun / rift behind mountain crest
    if (!isLowQuality) {
      const sunGrad = ctx.createRadialGradient(
        fullCanvasW * 0.5,
        height * 0.28,
        14,
        fullCanvasW * 0.5,
        height * 0.32,
        Math.min(fullCanvasW, height) * 0.46
      );
      sunGrad.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
      sunGrad.addColorStop(0.45, 'rgba(245, 158, 11, 0.25)');
      sunGrad.addColorStop(1, 'rgba(120, 53, 15, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, fullCanvasW, height);
    }

    // Towering shattering mountain silhouette at top-mid horizon
    const ridgeY = height * 0.42;
    const crackShift = Math.sin(f * 0.32) * 3;
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.55);
    ctx.lineTo(0, ridgeY + 30);
    ctx.lineTo(fullCanvasW * 0.16, ridgeY - 48);
    ctx.lineTo(fullCanvasW * 0.31, ridgeY + 14);
    ctx.lineTo(fullCanvasW * 0.46 - crackShift, ridgeY - 125);
    ctx.lineTo(fullCanvasW * 0.5, ridgeY - 35);
    ctx.lineTo(fullCanvasW * 0.56 + crackShift, ridgeY - 138);
    ctx.lineTo(fullCanvasW * 0.72, ridgeY - 18);
    ctx.lineTo(fullCanvasW * 0.87, ridgeY - 64);
    ctx.lineTo(fullCanvasW, ridgeY + 18);
    ctx.lineTo(fullCanvasW, height * 0.55);
    ctx.closePath();
    ctx.fill();

    // Glowing magma cracks inside the mountain peaks
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(fullCanvasW * 0.46 - crackShift, ridgeY - 115);
    ctx.lineTo(fullCanvasW * 0.48, ridgeY - 58);
    ctx.lineTo(fullCanvasW * 0.43, ridgeY - 12);
    ctx.moveTo(fullCanvasW * 0.56 + crackShift, ridgeY - 126);
    ctx.lineTo(fullCanvasW * 0.54, ridgeY - 62);
    ctx.lineTo(fullCanvasW * 0.58, ridgeY - 16);
    ctx.stroke();

    // Rising embers across sky
    const emberCount = isLowQuality ? 16 : 34;
    for (let e = 0; e < emberCount; e++) {
      const ex = ((e * 173 + 29) % 997) / 997 * fullCanvasW;
      const ey = ((height - ((f * (2.5 + (e % 3)) + e * 61) % height)) + height) % height;
      ctx.fillStyle = e % 2 === 0 ? '#fde047' : '#fb923c';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5 + (e % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Crust Crush: Deep Subterranean Tectonic Mantle Rift & Emerald-Gold Magma Abyss
    const abyssGrad = ctx.createRadialGradient(
      fullCanvasW * 0.5,
      height * 0.58,
      28,
      fullCanvasW * 0.5,
      height * 0.5,
      Math.max(fullCanvasW, height) * 0.8
    );
    abyssGrad.addColorStop(0, '#065f46');
    abyssGrad.addColorStop(0.36, '#1c1917');
    abyssGrad.addColorStop(0.75, '#0c0a09');
    abyssGrad.addColorStop(1, '#020204');
    ctx.fillStyle = abyssGrad;
    ctx.fillRect(0, 0, fullCanvasW, height);

    // Molten mantle veins pulsing along the cavern floor & walls
    const pulse = 0.7 + 0.3 * Math.sin(f * 0.22);
    ctx.strokeStyle = `rgba(52, 211, 153, ${0.58 * pulse})`;
    ctx.lineWidth = 4;
    for (let v = 0; v < 8; v++) {
      const vx = (v + 0.5) * (fullCanvasW / 8);
      ctx.beginPath();
      ctx.moveTo(vx, height);
      ctx.lineTo(vx + Math.sin(v * 2.1) * 42, height * 0.64);
      ctx.lineTo(vx - Math.cos(v * 1.4) * 30, height * 0.24);
      ctx.stroke();
    }

    // Surging magma pool at bottom
    const lavaGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
    lavaGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    lavaGrad.addColorStop(0.45, 'rgba(16, 185, 129, 0.48)');
    lavaGrad.addColorStop(1, 'rgba(245, 158, 11, 0.74)');
    ctx.fillStyle = lavaGrad;
    ctx.fillRect(0, height * 0.72, fullCanvasW, height * 0.28);
  }

  ctx.restore();
}

export function drawElementalUltOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: ElementalUltCutsceneState,
  isLowQuality = false
) {
  const f = state.elapsedFrames;
  const { mapCenterX, mapCenterY, arenaScale, backdropVisibility } = computeElementalUltArenaTransform(
    state,
    width,
    height
  );

  ctx.save();

  // Glowing tactical frame around zoomed-out arena card during cutscene
  if (arenaScale < 0.88) {
    const cardW = width * arenaScale;
    const cardH = height * arenaScale;
    ctx.save();
    ctx.strokeStyle =
      state.kind === 'avalanche'
        ? `rgba(251, 191, 36, ${Math.min(1, backdropVisibility)})`
        : `rgba(16, 185, 129, ${Math.min(1, backdropVisibility)})`;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(mapCenterX - cardW * 0.5, mapCenterY - cardH * 0.5, cardW, cardH);
    ctx.restore();
  }

  const impactX = Math.max(90, Math.min(width - 90, state.targetX));
  const targetMapX = mapCenterX + (impactX - width * 0.5) * arenaScale;
  const targetMapY = mapCenterY + (state.floorY - 35 - height * 0.5) * arenaScale;

  if (state.kind === 'avalanche') {
    // Animated giant tumbling boulders plunging from volcanic mountain crest into the zoomed map
    if (f >= AVALANCHE_ZOOM_END - 8 && f < AVALANCHE_MEGA_END) {
      AVALANCHE_HIT_FRAMES.forEach((hitF, idx) => {
        const startF = hitF - 24;
        if (f >= startF && f <= hitF + 10) {
          const t = Math.max(0, Math.min(1, (f - startF) / 24));
          const sx = width * (0.28 + idx * 0.14) + Math.sin(idx * 2.1) * 40;
          const sy = -40;
          const bx = sx + (targetMapX - sx) * t;
          const by = sy + (targetMapY - sy) * (t * t);
          const br = (30 + idx * 4) * (0.75 + 0.35 * t);

          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(f * 0.15 + idx);
          const pts: Array<[number, number]> = [];
          for (let s = 0; s < 8; s++) {
            const a = (s / 8) * Math.PI * 2;
            const r = br * (0.82 + (s % 2) * 0.18);
            pts.push([Math.cos(a) * r, Math.sin(a) * r]);
          }
          drawRockPolygon(ctx, pts, '#57534e', '#f59e0b', 2.8);
          ctx.restore();
        }
      });
    }

    // Colossal glowing Magma Mega Boulder diving straight down during mega_drop
    if (f >= AVALANCHE_STORM_END - 6 && f <= AVALANCHE_MEGA_END + 6) {
      const t = Math.max(0, Math.min(1.04, (f - (AVALANCHE_STORM_END - 6)) / (AVALANCHE_MEGA_END - (AVALANCHE_STORM_END - 6))));
      const mx = mapCenterX + (impactX - mapCenterX) * t;
      const my = -100 + (state.floorY - 40 + 100) * (t * 0.92 + t * t * 0.08);
      const mr = 42 + t * 52;

      ctx.save();
      const wakeGrad = ctx.createLinearGradient(mx, my, mx, my - mr * 3.8);
      wakeGrad.addColorStop(0, 'rgba(253, 224, 71, 0.92)');
      wakeGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.65)');
      wakeGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = wakeGrad;
      ctx.beginPath();
      ctx.moveTo(mx - mr * 0.85, my);
      ctx.lineTo(mx, my - mr * 3.8);
      ctx.lineTo(mx + mr * 0.85, my);
      ctx.closePath();
      ctx.fill();

      ctx.translate(mx, my);
      ctx.rotate(-f * 0.11);
      const pts: Array<[number, number]> = [];
      for (let s = 0; s < 10; s++) {
        const a = (s / 10) * Math.PI * 2;
        const r = mr * (0.85 + (s % 3) * 0.09);
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      drawRockPolygon(ctx, pts, '#451a03', '#fde047', 3.4);
      ctx.restore();
    }

    // Mega Impact dome
    if (f >= AVALANCHE_MEGA_END) {
      const impP = (f - AVALANCHE_MEGA_END) / (AVALANCHE_TOTAL_FRAMES - AVALANCHE_MEGA_END);
      const flashA = Math.max(0, 0.62 * (1 - impP * 2));
      if (flashA > 0.01) {
        ctx.fillStyle = `rgba(254, 240, 138, ${flashA})`;
        ctx.fillRect(0, 0, width, height);
      }
      const domeR = 40 + impP * 320;
      const domeA = Math.max(0, 1 - impP);
      ctx.save();
      ctx.globalAlpha = domeA;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = Math.max(2, 9 * domeA);
      ctx.beginPath();
      ctx.ellipse(impactX, state.floorY, domeR * 1.15, domeR * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Crust Crush Cutscene: Giant Animated Tectonic Continental Cliff Plates Slamming Together + Jade Magma Geyser
    if (f >= 8 && f <= CRUST_GEYSER_END + 6) {
      let closeRatio = 0;
      if (f < CRUST_RIFT_END) {
        closeRatio = 0.08 * (f / CRUST_RIFT_END);
      } else if (f < CRUST_CRUSH_FRAME) {
        closeRatio = 0.08 + 0.92 * easeInOutCubic((f - CRUST_RIFT_END) / (CRUST_CRUSH_FRAME - CRUST_RIFT_END));
      } else {
        closeRatio = 1.0;
      }

      const fadeOut = f >= CRUST_GEYSER_FRAME ? Math.max(0, 1 - (f - CRUST_GEYSER_FRAME) / 28) : 1;
      if (fadeOut > 0.02) {
        const plateW = Math.min(width * 0.28, 250);
        const plateH = height * 0.68;
        const centerTarget = f < CRUST_PLATES_END ? targetMapX : impactX;
        const gap = Math.max(12, (1 - closeRatio) * width * 0.34);
        const leftEdge = centerTarget - gap - plateW;
        const rightEdge = centerTarget + gap;
        const baseBottom = (f < CRUST_PLATES_END ? targetMapY + 60 : state.floorY) + 14;

        ctx.save();
        ctx.globalAlpha = fadeOut;
        // Left continental cliff wall
        drawRockPolygon(
          ctx,
          [
            [leftEdge, baseBottom],
            [leftEdge + 18, baseBottom - plateH],
            [leftEdge + plateW - 14, baseBottom - plateH * 0.92],
            [leftEdge + plateW + 10, baseBottom - plateH * 0.45],
            [leftEdge + plateW, baseBottom],
          ],
          '#292524',
          '#10b981',
          3.5
        );
        // Glowing emerald tectonic crack across left cliff
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(leftEdge + plateW * 0.3, baseBottom - plateH * 0.72);
        ctx.lineTo(leftEdge + plateW * 0.62, baseBottom - plateH * 0.46);
        ctx.lineTo(leftEdge + plateW * 0.44, baseBottom - plateH * 0.16);
        ctx.stroke();

        // Right continental cliff wall
        drawRockPolygon(
          ctx,
          [
            [rightEdge, baseBottom],
            [rightEdge - 10, baseBottom - plateH * 0.48],
            [rightEdge + 14, baseBottom - plateH * 0.94],
            [rightEdge + plateW - 18, baseBottom - plateH],
            [rightEdge + plateW, baseBottom],
          ],
          '#292524',
          '#f59e0b',
          3.5
        );
        // Glowing gold tectonic crack across right cliff
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(rightEdge + plateW * 0.65, baseBottom - plateH * 0.75);
        ctx.lineTo(rightEdge + plateW * 0.36, baseBottom - plateH * 0.44);
        ctx.lineTo(rightEdge + plateW * 0.56, baseBottom - plateH * 0.14);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Towering Jade & Gold Magma Geyser Pillar Eruption
    if (f >= CRUST_GEYSER_FRAME) {
      const gP = (f - CRUST_GEYSER_FRAME) / (CRUST_TOTAL_FRAMES - CRUST_GEYSER_FRAME);
      const alpha = Math.max(0, 1 - gP);
      const colW = (72 + Math.sin(gP * Math.PI) * 84) * Math.max(0.25, alpha);
      const colTop = Math.max(0, state.floorY - height * 0.95 * Math.min(1, gP * 4.5));

      ctx.save();
      ctx.globalAlpha = alpha;
      const gGrad = ctx.createLinearGradient(impactX - colW, 0, impactX + colW, 0);
      gGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
      gGrad.addColorStop(0.22, 'rgba(16, 185, 129, 0.9)');
      gGrad.addColorStop(0.5, 'rgba(254, 240, 138, 1)');
      gGrad.addColorStop(0.78, 'rgba(16, 185, 129, 0.9)');
      gGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = gGrad;
      ctx.fillRect(impactX - colW, colTop, colW * 2, state.floorY - colTop);
      ctx.restore();
    }
  }

  // Widescreen cinematic letterbox bars & banner (matching Outer Earth Zoom)
  const settleFrame = state.kind === 'avalanche' ? AVALANCHE_MEGA_END : CRUST_GEYSER_END;
  const barAlpha = f < settleFrame ? Math.min(1, f / 10) : Math.max(0, 1 - (f - settleFrame) / 26);
  if (barAlpha > 0.02) {
    const barH = Math.round(Math.min(44, height * 0.09) * barAlpha);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);

    if (barH >= 20) {
      ctx.fillStyle = state.kind === 'avalanche' ? '#fde047' : '#34d399';
      ctx.font = `900 ${Math.max(11, Math.min(15, Math.round(height * 0.024)))}px monospace`;
      ctx.textAlign = 'center';
      const label =
        state.kind === 'avalanche'
          ? f < AVALANCHE_MEGA_END
            ? 'ULTIMATE: BOULDER AVALANCHE'
            : 'CATACLYSMIC BOULDER IMPACT!'
          : f < CRUST_GEYSER_FRAME
          ? 'ULTIMATE: TECTONIC CRUST CRUSH'
          : 'MANTLE GEYSER ERUPTION!';
      ctx.fillText(label, width * 0.5, height - Math.max(8, barH * 0.32));
    }
  }

  ctx.restore();
}

