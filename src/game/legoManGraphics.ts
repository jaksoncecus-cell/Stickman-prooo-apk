/**
 * Full-body classic LEGO Minifigure renderer, slow & heavy hit-combo timing specs,
 * keyframed multi-joint attack animations, attached brick-fist gauntlets,
 * motion smear arcs, world-space baseplate shockwaves, and physical ABS plastic
 * Lego brick impact particles for LEGO MAN.
 */

export const LEGO_MAN_SCALE = 1.16;
export const LEGO_MAN_MAX_HP = 1350;
export const LEGO_COMBO_MAX_HITS = 4;
export const LEGO_COMBO_WINDOW_FRAMES = 95;

export const LEGO_ABS_COLORS = [
  '#dc2626', // Classic LEGO Bright Red
  '#facc15', // Classic LEGO Bright Yellow
  '#2563eb', // Classic LEGO Bright Blue
  '#16a34a', // Classic LEGO Green
  '#f97316', // Classic LEGO Orange
] as const;

export interface LegoComboStepSpec {
  step: 1 | 2 | 3 | 4;
  name: string;
  stateName: 'punch_1' | 'punch_2' | 'punch_3' | 'punch_4';
  hitDelayMs: number;
  durationMs: number;
  rangePx: number;
  lungeVelX: number;
  damageType: 'lego_hit_1' | 'lego_hit_2' | 'lego_hit_3' | 'lego_hit_4';
  hitStopFrames: number;
  screenShake: number;
}

export const LEGO_COMBO_STEPS: readonly LegoComboStepSpec[] = [
  {
    step: 1,
    name: 'HEAVY CLAW CHOP',
    stateName: 'punch_1',
    hitDelayMs: 185,
    durationMs: 390,
    rangePx: 158,
    lungeVelX: 5,
    damageType: 'lego_hit_1',
    hitStopFrames: 5,
    screenShake: 12,
  },
  {
    step: 2,
    name: 'BRICK SHOULDER RAM',
    stateName: 'punch_2',
    hitDelayMs: 215,
    durationMs: 430,
    rangePx: 164,
    lungeVelX: 8,
    damageType: 'lego_hit_2',
    hitStopFrames: 6,
    screenShake: 16,
  },
  {
    step: 3,
    name: 'STUD HAYMAKER',
    stateName: 'punch_3',
    hitDelayMs: 245,
    durationMs: 475,
    rangePx: 172,
    lungeVelX: 9,
    damageType: 'lego_hit_3',
    hitStopFrames: 8,
    screenShake: 22,
  },
  {
    step: 4,
    name: 'TWO-HAND BRICK SLAM',
    stateName: 'punch_4',
    hitDelayMs: 290,
    durationMs: 560,
    rangePx: 188,
    lungeVelX: 11,
    damageType: 'lego_hit_4',
    hitStopFrames: 12,
    screenShake: 32,
  },
];

export const LEGO_UPPERCUT_SPEC = {
  name: 'RISING BRICK UPPERCUT',
  hitDelayMs: 225,
  durationMs: 465,
  rangePx: 170,
  damageType: 'lego_uppercut' as const,
  hitStopFrames: 9,
  screenShake: 25,
};

export function getLegoManComboStepSpec(comboIndex: number): LegoComboStepSpec {
  const clamped = Math.max(1, Math.min(LEGO_COMBO_MAX_HITS, Math.floor(comboIndex))) - 1;
  return LEGO_COMBO_STEPS[clamped];
}

// ============================================================================
// Physical ABS Plastic Brick Debris Particles
// ============================================================================

export interface LegoBrickParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpeed: number;
  width: number;
  height: number;
  studs: 1 | 2;
  color: string;
  life: number;
  maxLife: number;
}

export function createLegoBrickBurst(
  x: number,
  y: number,
  dir: number,
  count = 7,
  isHeavy = false,
  seedOffset = 0
): LegoBrickParticle[] {
  const bricks: LegoBrickParticle[] = [];
  for (let i = 0; i < count; i++) {
    const spread = ((i + seedOffset) % count) / Math.max(1, count - 1) - 0.5;
    const isTwoByOne = i % 2 === 0;
    const speedBase = isHeavy ? 9.2 : 5.8;
    bricks.push({
      x: x + spread * 18,
      y: y + ((i % 3) - 1) * 10,
      vx: dir * (speedBase * 0.48 + (i % 4) * 1.75) + spread * 10.5,
      vy: -4.2 - (i % 5) * (isHeavy ? 2.6 : 1.6),
      rot: spread * 1.5,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.13 + (i % 3) * 0.08),
      width: isTwoByOne ? 18 : 11,
      height: 9,
      studs: isTwoByOne ? 2 : 1,
      color: LEGO_ABS_COLORS[(i + seedOffset) % LEGO_ABS_COLORS.length],
      life: isHeavy ? 56 : 42,
      maxLife: isHeavy ? 56 : 42,
    });
  }
  return bricks;
}

export function stepLegoBrickParticles(
  particles: LegoBrickParticle[],
  ts: number,
  floorY: number
): LegoBrickParticle[] {
  const next: LegoBrickParticle[] = [];
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const vy = p.vy + 0.68 * ts;
    const x = p.x + p.vx * ts;
    let y = p.y + vy * ts;
    let nextVy = vy;
    let nextVx = p.vx;
    let rot = p.rot + p.rotSpeed * ts;

    if (y >= floorY - p.height * 0.5) {
      y = floorY - p.height * 0.5;
      if (Math.abs(nextVy) > 2.2) {
        nextVy = -nextVy * 0.44;
        nextVx *= 0.74;
      } else {
        nextVy = 0;
        nextVx *= 0.84;
        rot = Math.round(rot / (Math.PI / 2)) * (Math.PI / 2);
      }
    }

    const life = p.life - ts;
    if (life > 0) {
      next.push({
        ...p,
        x,
        y,
        vx: nextVx,
        vy: nextVy,
        rot,
        life,
      });
    }
  }
  return next;
}

export function drawLegoBrickParticles(
  ctx: CanvasRenderingContext2D,
  particles: LegoBrickParticle[],
  isLowQuality = false
) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const alpha = Math.max(0, Math.min(1, p.life / Math.min(14, p.maxLife)));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = alpha;

    ctx.fillStyle = p.color;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.lineWidth = 1.3;
    ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
    ctx.strokeRect(-p.width / 2, -p.height / 2, p.width, p.height);

    const studW = 5;
    const studH = 2.8;
    if (p.studs === 2) {
      ctx.fillRect(-p.width * 0.28 - studW / 2, -p.height / 2 - studH, studW, studH);
      ctx.strokeRect(-p.width * 0.28 - studW / 2, -p.height / 2 - studH, studW, studH);
      ctx.fillRect(p.width * 0.28 - studW / 2, -p.height / 2 - studH, studW, studH);
      ctx.strokeRect(p.width * 0.28 - studW / 2, -p.height / 2 - studH, studW, studH);
    } else {
      ctx.fillRect(-studW / 2, -p.height / 2 - studH, studW, studH);
      ctx.strokeRect(-studW / 2, -p.height / 2 - studH, studW, studH);
    }

    if (!isLowQuality) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.fillRect(-p.width / 2 + 1.2, -p.height / 2 + 1, p.width - 2.4, 2);
    }
    ctx.restore();
  }
}

// ============================================================================
// World-Space LEGO Physical Attack Visuals (Shockwaves, Baseplate Slams, Trails)
// ============================================================================

export type LegoAttackVisualKind =
  | 'impact_burst'
  | 'slam_baseplate'
  | 'uppercut_pillar'
  | 'slash_arc_trail';

export interface LegoAttackVisual {
  kind: LegoAttackVisualKind;
  x: number;
  y: number;
  dir: number;
  scale: number;
  color: string;
  accentColor: string;
  angle: number;
  life: number;
  maxLife: number;
}

export function createLegoAttackVisual(
  kind: LegoAttackVisualKind,
  x: number,
  y: number,
  dir: number,
  options?: {
    scale?: number;
    color?: string;
    accentColor?: string;
    angle?: number;
    maxLife?: number;
  }
): LegoAttackVisual {
  const defaultLife =
    kind === 'slam_baseplate'
      ? 34
      : kind === 'uppercut_pillar'
      ? 24
      : kind === 'slash_arc_trail'
      ? 14
      : 18;
  const maxLife = options?.maxLife ?? defaultLife;
  return {
    kind,
    x,
    y,
    dir: dir >= 0 ? 1 : -1,
    scale: options?.scale ?? 1,
    color: options?.color ?? '#facc15',
    accentColor: options?.accentColor ?? '#dc2626',
    angle: options?.angle ?? 0,
    life: maxLife,
    maxLife,
  };
}

export function stepLegoAttackVisuals(
  visuals: LegoAttackVisual[],
  ts: number
): LegoAttackVisual[] {
  const next: LegoAttackVisual[] = [];
  for (let i = 0; i < visuals.length; i++) {
    const v = visuals[i];
    const life = v.life - ts;
    if (life > 0) {
      next.push({ ...v, life });
    }
  }
  return next;
}

export function drawLegoAttackVisuals(
  ctx: CanvasRenderingContext2D,
  visuals: LegoAttackVisual[],
  isLowQuality = false
) {
  for (let i = 0; i < visuals.length; i++) {
    const v = visuals[i];
    const progress = 1 - Math.max(0, Math.min(1, v.life / v.maxLife));
    const fade = Math.max(0, Math.min(1, (v.life / v.maxLife) * 1.4));

    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.scale(v.dir * v.scale, v.scale);
    ctx.globalAlpha = fade;

    if (v.kind === 'impact_burst') {
      // Expanding square studded LEGO shockwave frame + spiky comic star core
      const boxHalf = 14 + progress * 44;
      ctx.save();
      ctx.rotate(v.angle + progress * 0.25);
      ctx.strokeStyle = v.accentColor;
      ctx.lineWidth = Math.max(1.5, (1 - progress) * 5.5);
      ctx.strokeRect(-boxHalf, -boxHalf, boxHalf * 2, boxHalf * 2);

      // Corner stud squares flying outward along the ring corners
      const cornerDist = boxHalf + 4;
      const studSz = 6 * (1 - progress * 0.55);
      ctx.fillStyle = v.color;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      for (const [cx, cy] of [
        [-cornerDist, -cornerDist],
        [cornerDist, -cornerDist],
        [cornerDist, cornerDist],
        [-cornerDist, cornerDist],
      ]) {
        ctx.fillRect(cx - studSz / 2, cy - studSz / 2, studSz, studSz);
        ctx.strokeRect(cx - studSz / 2, cy - studSz / 2, studSz, studSz);
      }
      ctx.restore();

      // Comic spiky star flash at impact heart (fades fast in first 55% of life)
      if (progress < 0.65) {
        const starAlpha = Math.max(0, 1 - progress / 0.65);
        const outerR = (26 + progress * 22);
        const innerR = outerR * 0.42;
        ctx.save();
        ctx.globalAlpha = fade * starAlpha;
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = v.accentColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let p = 0; p < 12; p++) {
          const r = p % 2 === 0 ? outerR : innerR;
          const a = (p / 12) * Math.PI * 2 + v.angle;
          if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, innerR * 0.68, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (v.kind === 'slam_baseplate') {
      // Ground-cracking LEGO Baseplate + popping plastic bricks + pressure shockwave
      const spreadX = 18 + progress * 72;
      const ringRx = 26 + progress * 92;
      const ringRy = 8 + progress * 16;

      // Ground elliptical ABS shock ring
      ctx.strokeStyle = v.color;
      ctx.lineWidth = Math.max(1.5, (1 - progress) * 6);
      ctx.beginPath();
      ctx.ellipse(0, 0, ringRx, ringRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = v.accentColor;
      ctx.lineWidth = Math.max(1, (1 - progress) * 3.5);
      ctx.beginPath();
      ctx.ellipse(0, -2, ringRx * 0.72, ringRy * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Tilting cracked LEGO baseplate slabs erupting around the slam spot
      const plateLift = Math.sin(Math.min(1, progress * 1.3) * Math.PI) * 14;
      const slabs = [
        { ox: -34 - progress * 16, tilt: -0.36 - progress * 0.25, w: 30, color: '#475569' },
        { ox: -12 - progress * 6, tilt: -0.18 - progress * 0.14, w: 26, color: v.accentColor },
        { ox: 14 + progress * 6, tilt: 0.2 + progress * 0.14, w: 26, color: '#2563eb' },
        { ox: 36 + progress * 16, tilt: 0.38 + progress * 0.25, w: 30, color: '#475569' },
      ];
      for (const s of slabs) {
        ctx.save();
        ctx.translate(s.ox, -4 - plateLift * (1 - Math.abs(s.ox) / 140));
        ctx.rotate(s.tilt);
        ctx.fillStyle = s.color;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-s.w / 2, -5, s.w, 10);
        ctx.strokeRect(-s.w / 2, -5, s.w, 10);
        // Studs on baseplate slab
        ctx.fillRect(-s.w * 0.28 - 3, -8, 6, 3);
        ctx.strokeRect(-s.w * 0.28 - 3, -8, 6, 3);
        ctx.fillRect(s.w * 0.28 - 3, -8, 6, 3);
        ctx.strokeRect(s.w * 0.28 - 3, -8, 6, 3);
        ctx.restore();
      }

      // Plastic dust puffs expanding outward
      if (!isLowQuality) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
        for (const sign of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(sign * spreadX, -10 - progress * 16, 10 + progress * 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (v.kind === 'uppercut_pillar') {
      // Vertical rising LEGO kinetic pillar + ascending stud triangles
      const colH = 38 + progress * 135;
      const colW = (1 - progress * 0.65) * 34;

      const grad = ctx.createLinearGradient(0, 0, 0, -colH);
      grad.addColorStop(0, 'rgba(220, 38, 38, 0.85)');
      grad.addColorStop(0.5, 'rgba(250, 204, 21, 0.92)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-colW * 0.6, 0);
      ctx.lineTo(-colW * 0.25, -colH);
      ctx.lineTo(colW * 0.25, -colH);
      ctx.lineTo(colW * 0.6, 0);
      ctx.closePath();
      ctx.fill();

      // Rising floating brick tiles spiraling upward
      for (let b = 0; b < 4; b++) {
        const by = -colH * (0.28 + b * 0.2);
        const bx = Math.sin(b * 2.1 + progress * 6) * (14 + progress * 10);
        ctx.fillStyle = b % 2 === 0 ? v.color : v.accentColor;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(bx - 5, by - 4, 10, 8);
        ctx.strokeRect(bx - 5, by - 4, 10, 8);
      }
    } else if (v.kind === 'slash_arc_trail') {
      // Heavy lingering crescent slash smeared in world space
      const radius = 58 + progress * 14;
      const thickness = (1 - progress) * 16 + 2;
      ctx.save();
      ctx.rotate(v.angle);
      ctx.lineCap = 'round';

      ctx.strokeStyle = v.accentColor;
      ctx.lineWidth = thickness * 1.35;
      ctx.beginPath();
      ctx.arc(0, 0, radius, -0.85, 0.95);
      ctx.stroke();

      ctx.strokeStyle = v.color;
      ctx.lineWidth = thickness * 0.85;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.96, -0.72, 0.82);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, thickness * 0.35);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.92, -0.52, 0.66);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}

// ============================================================================
// Master Builder Brick-by-Brick Weapon System Construction (Ult 3 & Ult 4)
// ============================================================================

export type LegoWeaponSystemKind =
  | 'colossal_hammer'
  | 'turret_cannon'
  | 'saw_anvil';

export interface LegoBuildPiece {
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  studs: 1 | 2 | 3;
  color: string;
  startX: number;
  startY: number;
  startRot: number;
  assembleStart: number; // 0..1 of build phase
  assembleEnd: number;
}

export interface LegoConstructedWeapon {
  id: number;
  ownerIsPlayer: boolean;
  kind: LegoWeaponSystemKind;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  dir: number;
  age: number;
  buildFrames: number;
  holdFrames: number;
  attackFrames: number;
  maxAge: number;
  swingAngle: number;
  dropYOffset: number;
  snapFlash: number;
  pieces: LegoBuildPiece[];
}

function buildHammerPieces(): LegoBuildPiece[] {
  const pieces: LegoBuildPiece[] = [];
  // Vertical reinforced LEGO Technic handle rising high overhead from grip (0, 0)
  for (let i = 0; i < 4; i++) {
    pieces.push({
      offsetX: 0,
      offsetY: -12 - i * 20,
      width: 16,
      height: 20,
      studs: 1,
      color: i % 2 === 0 ? '#334155' : '#facc15',
      startX: (i % 2 === 0 ? -1 : 1) * (58 + i * 10),
      startY: -20 - i * 26,
      startRot: (i % 2 === 0 ? -1 : 1) * 1.2,
      assembleStart: i * 0.06,
      assembleEnd: i * 0.06 + 0.18,
    });
  }
  // Colossal 3-row x 5-col studded War Hammer Head (15 interlocking bricks -> 130px wide x 54px tall!)
  const headColors = ['#dc2626', '#facc15', '#2563eb', '#dc2626', '#facc15'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const idx = row * 5 + col;
      const ox = (col - 2) * 25;
      const oy = -94 - row * 18;
      pieces.push({
        offsetX: ox,
        offsetY: oy,
        width: 26,
        height: 18,
        studs: 2,
        color: row === 1 && (col === 0 || col === 4) ? '#334155' : headColors[(col + row) % headColors.length],
        startX: ox * 1.85 + (row % 2 === 0 ? -70 : 75),
        startY: oy - 48 - (col % 3) * 18,
        startRot: (idx % 2 === 0 ? 1 : -1) * (0.9 + col * 0.28),
        assembleStart: 0.18 + idx * 0.042,
        assembleEnd: Math.min(0.95, 0.18 + idx * 0.042 + 0.22),
      });
    }
  }
  return pieces;
}

function buildTurretPieces(): LegoBuildPiece[] {
  const pieces: LegoBuildPiece[] = [];
  // Chunky tall Twin-Barrel LEGO Stud Gatling Turret (~86px tall, ~96px wide)
  const baseOffsets: [number, number, number, number, string][] = [
    [-24, -10, 26, 16, '#334155'],
    [24, -10, 26, 16, '#334155'],
    [0, -24, 34, 16, '#2563eb'],
    [-16, -40, 26, 16, '#facc15'],
    [16, -40, 26, 16, '#facc15'],
    [0, -56, 36, 18, '#dc2626'],
    [28, -62, 26, 12, '#64748b'],
    [52, -62, 26, 12, '#facc15'],
    [28, -46, 26, 12, '#64748b'],
    [52, -46, 26, 12, '#dc2626'],
    [-20, -68, 22, 14, '#2563eb'],
  ];
  baseOffsets.forEach(([ox, oy, w, h, col], idx) => {
    pieces.push({
      offsetX: ox,
      offsetY: oy,
      width: w,
      height: h,
      studs: 2,
      color: col,
      startX: (idx % 2 === 0 ? -70 : 75) + ox,
      startY: oy - 50,
      startRot: (idx % 2 === 0 ? -1 : 1) * 1.25,
      assembleStart: idx * 0.06,
      assembleEnd: Math.min(0.92, idx * 0.06 + 0.22),
    });
  });
  return pieces;
}

function buildAnvilPieces(): LegoBuildPiece[] {
  const pieces: LegoBuildPiece[] = [];
  // Oversized Colossal LEGO Wrecking Anvil (~132px wide x 72px tall)
  const rows: [number, number, number, number, string][] = [
    [-34, -12, 34, 20, '#dc2626'],
    [0, -12, 34, 20, '#facc15'],
    [34, -12, 34, 20, '#dc2626'],
    [-22, -34, 36, 20, '#2563eb'],
    [22, -34, 36, 20, '#2563eb'],
    [-42, -56, 34, 22, '#facc15'],
    [-14, -56, 32, 22, '#1e293b'],
    [14, -56, 32, 22, '#facc15'],
    [42, -56, 34, 22, '#dc2626'],
    [0, -76, 46, 16, '#334155'],
  ];
  rows.forEach(([ox, oy, w, h, col], idx) => {
    pieces.push({
      offsetX: ox,
      offsetY: oy,
      width: w,
      height: h,
      studs: 2,
      color: col,
      startX: ox * 1.9 + (idx % 2 === 0 ? -55 : 55),
      startY: oy - 68,
      startRot: (idx % 2 === 0 ? 1 : -1) * 1.35,
      assembleStart: idx * 0.065,
      assembleEnd: Math.min(0.92, idx * 0.065 + 0.24),
    });
  });
  return pieces;
}

export function createLegoConstructedWeapon(params: {
  id: number;
  ownerIsPlayer: boolean;
  kind: LegoWeaponSystemKind;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  dir: number;
  buildFrames?: number;
  holdFrames?: number;
  attackFrames?: number;
}): LegoConstructedWeapon {
  const buildFrames = params.buildFrames ?? (params.kind === 'colossal_hammer' ? 34 : 24);
  const holdFrames = params.holdFrames ?? (params.kind === 'colossal_hammer' ? 12 : 8);
  const attackFrames = params.attackFrames ?? (params.kind === 'colossal_hammer' ? 36 : 44);
  const pieces =
    params.kind === 'colossal_hammer'
      ? buildHammerPieces()
      : params.kind === 'turret_cannon'
      ? buildTurretPieces()
      : buildAnvilPieces();
  return {
    id: params.id,
    ownerIsPlayer: params.ownerIsPlayer,
    kind: params.kind,
    x: params.x,
    y: params.y,
    targetX: params.targetX,
    targetY: params.targetY,
    dir: params.dir >= 0 ? 1 : -1,
    age: 0,
    buildFrames,
    holdFrames,
    attackFrames,
    maxAge: buildFrames + holdFrames + attackFrames,
    swingAngle: params.kind === 'colossal_hammer' ? -0.35 : 0,
    dropYOffset: params.kind === 'saw_anvil' ? -168 : 0,
    snapFlash: 0,
    pieces,
  };
}

export function stepLegoConstructedWeapons(
  weapons: LegoConstructedWeapon[],
  ts: number
): LegoConstructedWeapon[] {
  const next: LegoConstructedWeapon[] = [];
  for (let i = 0; i < weapons.length; i++) {
    const w = weapons[i];
    const age = w.age + ts;
    if (age >= w.maxAge) continue;

    let swingAngle = w.swingAngle;
    let dropYOffset = w.dropYOffset;
    let snapFlash = Math.max(0, w.snapFlash - 0.1 * ts);

    const prevBuildDone = w.age >= w.buildFrames;
    const nowBuildDone = age >= w.buildFrames;
    if (!prevBuildDone && nowBuildDone) {
      snapFlash = 1.0;
    }

    if (age > w.buildFrames + w.holdFrames) {
      const atkProgress = Math.min(
        1,
        (age - w.buildFrames - w.holdFrames) / Math.max(1, w.attackFrames * 0.36)
      );
      if (w.kind === 'colossal_hammer') {
        // Swing swiftly from cocked overhead back (-0.52) down straight onto target (+1.58 rad)
        const eased = atkProgress * atkProgress;
        swingAngle = -0.52 + eased * 2.1;
      } else if (w.kind === 'saw_anvil') {
        const eased = atkProgress * atkProgress;
        dropYOffset = -168 + eased * 168;
      }
    } else if (w.kind === 'colossal_hammer' && age > w.buildFrames) {
      swingAngle = -0.35 - ((age - w.buildFrames) / Math.max(1, w.holdFrames)) * 0.18;
    }

    next.push({
      ...w,
      age,
      swingAngle,
      dropYOffset,
      snapFlash,
    });
  }
  return next;
}

export function drawLegoConstructedWeapons(
  ctx: CanvasRenderingContext2D,
  weapons: LegoConstructedWeapon[],
  isLowQuality = false
) {
  for (let i = 0; i < weapons.length; i++) {
    const w = weapons[i];
    const buildRatio = Math.min(1, w.age / Math.max(1, w.buildFrames));
    const fadeOut =
      w.age > w.maxAge - 10
        ? Math.max(0, (w.maxAge - w.age) / 10)
        : 1;

    // Ground drop-zone target reticle beneath hovering Anvil so player sees where it will smash!
    if (w.kind === 'saw_anvil' && w.dropYOffset < -8) {
      ctx.save();
      ctx.globalAlpha = fadeOut * 0.72;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(w.x, w.y + w.dropYOffset - 10);
      ctx.lineTo(w.x, w.y - 4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.32)';
      ctx.beginPath();
      ctx.ellipse(w.x, w.y, 68, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(w.x, w.y + w.dropYOffset);
    ctx.scale(w.dir, 1);
    ctx.rotate(w.swingAngle);
    ctx.globalAlpha = fadeOut;

    // Blueprint holographic reticle while bricks are snapping together
    if (buildRatio < 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      const bw = w.kind === 'colossal_hammer' ? 140 : w.kind === 'saw_anvil' ? 136 : 104;
      const bh = w.kind === 'colossal_hammer' ? 148 : 88;
      ctx.fillRect(-bw / 2, -bh, bw, bh);
      ctx.strokeRect(-bw / 2, -bh, bw, bh);
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Draw every LEGO piece flying in & locking stud-by-stud
    for (let p = 0; p < w.pieces.length; p++) {
      const piece = w.pieces[p];
      if (buildRatio < piece.assembleStart) continue;
      const localT = Math.min(
        1,
        (buildRatio - piece.assembleStart) /
          Math.max(0.01, piece.assembleEnd - piece.assembleStart)
      );
      const easeOut = 1 - Math.pow(1 - localT, 3);
      const px = lerp(piece.startX, piece.offsetX, easeOut);
      const py = lerp(piece.startY, piece.offsetY, easeOut);
      const rot = lerp(piece.startRot, 0, easeOut);
      const justSnapped = localT > 0.82 && localT < 1;

      // Tractor-beam snap guide line while piece flies into place
      if (localT < 0.96 && !isLowQuality) {
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(piece.offsetX, piece.offsetY);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);

      ctx.fillStyle = piece.color;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
      ctx.strokeRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);

      // Raised top LEGO studs
      const studCount = piece.studs;
      for (let s = 0; s < studCount; s++) {
        const sx =
          studCount === 1
            ? 0
            : (s - (studCount - 1) / 2) * (piece.width * 0.45);
        ctx.fillStyle = piece.color;
        ctx.fillRect(sx - 4, -piece.height / 2 - 4.5, 8, 4.5);
        ctx.strokeRect(sx - 4, -piece.height / 2 - 4.5, 8, 4.5);
      }

      if (!isLowQuality) {
        ctx.fillStyle = 'rgba(255,255,255,0.36)';
        ctx.fillRect(-piece.width / 2 + 1.5, -piece.height / 2 + 1.5, piece.width - 3, 3.5);
      }

      // Snap flash ring right as each brick clicks locked!
      if (justSnapped && !isLowQuality) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(-piece.width / 2 - 3.5, -piece.height / 2 - 3.5, piece.width + 7, piece.height + 7);
      }
      ctx.restore();
    }

    // Master Build Complete shock flash when all bricks lock!
    if (w.snapFlash > 0.05) {
      ctx.save();
      ctx.globalAlpha = w.snapFlash * fadeOut;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, -76, 68 + (1 - w.snapFlash) * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Active turret twin-barrel muzzle blasts & flying LEGO stud tracer projectiles!
    if (w.kind === 'turret_cannon' && buildRatio >= 1 && w.age < w.maxAge - 8) {
      const targetLocalX = Math.max(95, (w.targetX - w.x) * w.dir);
      const barrelYTop = -62;
      const barrelYBot = -46;
      const muzzleX = 66;
      const flashOn = Math.floor(w.age) % 5 < 3;
      if (flashOn) {
        [barrelYTop, barrelYBot].forEach((by, bi) => {
          ctx.fillStyle = bi === 0 ? '#fde047' : '#fb923c';
          ctx.beginPath();
          ctx.arc(muzzleX + 4, by, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(muzzleX + 2, by, 5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      // Flying LEGO stud bolts streaking from turret barrels to enemy
      for (let b = 0; b < 4; b++) {
        const phase = ((w.age * 0.14 + b * 0.25) % 1);
        const bx = lerp(muzzleX, targetLocalX, phase);
        const by = (b % 2 === 0 ? barrelYTop : barrelYBot) + Math.sin(b * 2.1) * 3;
        ctx.fillStyle = b % 2 === 0 ? '#facc15' : '#ef4444';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.fillRect(bx - 10, by - 4, 18, 8);
        ctx.strokeRect(bx - 10, by - 4, 18, 8);
        if (!isLowQuality) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(bx - 26, by);
          ctx.lineTo(bx - 10, by);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }
}

// ============================================================================
// Keyframed Multi-Joint Minifigure Pose Engine
// ============================================================================

export interface LegoManAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export type LegoSmearKind =
  | 'none'
  | 'chop'
  | 'ram'
  | 'haymaker'
  | 'double_slam'
  | 'uppercut'
  | 'ult_hook'
  | 'ult_finisher';

export interface LegoManPose {
  bodyX: number;
  torsoPitch: number;
  torsoSquashX: number;
  torsoSquashY: number;
  headPitch: number;
  bobY: number;
  lLegAngle: number;
  rLegAngle: number;
  backArmAngle: number;
  frontArmAngle: number;
  backForearmBend: number;
  frontForearmBend: number;
  frontArmReach: number;
  backArmReach: number;
  frontClawScale: number;
  backClawScale: number;
  showFrontGauntlet: boolean;
  showBackGauntlet: boolean;
  showMegaBrickOverhead: boolean;
  windupCharge: number; // 0..1 glow/glint at windup peak
  smearKind: LegoSmearKind;
  smearStrength: number; // 0..1 active swing smear intensity
  mood: 'calm' | 'fierce' | 'shocked';
  isWindup: boolean;
  isImpactSwing: boolean;
}

interface LegoKeyframe {
  f: number;
  bodyX: number;
  bobY: number;
  torsoPitch: number;
  torsoSquashX: number;
  torsoSquashY: number;
  headPitch: number;
  lLegAngle: number;
  rLegAngle: number;
  backArmAngle: number;
  frontArmAngle: number;
  backForearmBend: number;
  frontForearmBend: number;
  backArmReach: number;
  frontArmReach: number;
  frontClawScale: number;
  backClawScale: number;
  ease?: 'linear' | 'in' | 'out' | 'inOut';
}

function applyEase(t: number, mode: LegoKeyframe['ease'] = 'inOut'): number {
  const c = Math.max(0, Math.min(1, t));
  if (mode === 'linear') return c;
  if (mode === 'in') return c * c * c;
  if (mode === 'out') return 1 - Math.pow(1 - c, 3);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function sampleKeyframes(frame: number, keys: readonly LegoKeyframe[]): LegoKeyframe {
  if (frame <= keys[0].f) return keys[0];
  const last = keys[keys.length - 1];
  if (frame >= last.f) return last;

  for (let i = 0; i < keys.length - 1; i++) {
    const k0 = keys[i];
    const k1 = keys[i + 1];
    if (frame >= k0.f && frame <= k1.f) {
      const span = Math.max(0.0001, k1.f - k0.f);
      const rawT = (frame - k0.f) / span;
      const t = applyEase(rawT, k1.ease ?? 'inOut');
      return {
        f: frame,
        bodyX: lerp(k0.bodyX, k1.bodyX, t),
        bobY: lerp(k0.bobY, k1.bobY, t),
        torsoPitch: lerp(k0.torsoPitch, k1.torsoPitch, t),
        torsoSquashX: lerp(k0.torsoSquashX, k1.torsoSquashX, t),
        torsoSquashY: lerp(k0.torsoSquashY, k1.torsoSquashY, t),
        headPitch: lerp(k0.headPitch, k1.headPitch, t),
        lLegAngle: lerp(k0.lLegAngle, k1.lLegAngle, t),
        rLegAngle: lerp(k0.rLegAngle, k1.rLegAngle, t),
        backArmAngle: lerp(k0.backArmAngle, k1.backArmAngle, t),
        frontArmAngle: lerp(k0.frontArmAngle, k1.frontArmAngle, t),
        backForearmBend: lerp(k0.backForearmBend, k1.backForearmBend, t),
        frontForearmBend: lerp(k0.frontForearmBend, k1.frontForearmBend, t),
        backArmReach: lerp(k0.backArmReach, k1.backArmReach, t),
        frontArmReach: lerp(k0.frontArmReach, k1.frontArmReach, t),
        frontClawScale: lerp(k0.frontClawScale, k1.frontClawScale, t),
        backClawScale: lerp(k0.backClawScale, k1.backClawScale, t),
      };
    }
  }
  return last;
}

const GUARD_POSE: LegoKeyframe = {
  f: 0,
  bodyX: 0,
  bobY: 0,
  torsoPitch: 0.04,
  torsoSquashX: 1,
  torsoSquashY: 1,
  headPitch: 0,
  lLegAngle: -0.08,
  rLegAngle: 0.1,
  backArmAngle: -0.24,
  frontArmAngle: 0.3,
  backForearmBend: -0.35,
  frontForearmBend: -0.45,
  backArmReach: 1,
  frontArmReach: 1,
  frontClawScale: 1,
  backClawScale: 1,
};

// 1. Heavy Claw Chop (f0..24)
const PUNCH_1_KEYS: readonly LegoKeyframe[] = [
  GUARD_POSE,
  {
    f: 9,
    bodyX: -5,
    bobY: 2.5,
    torsoPitch: -0.32,
    torsoSquashX: 1.05,
    torsoSquashY: 0.95,
    headPitch: -0.1,
    lLegAngle: -0.2,
    rLegAngle: 0.22,
    backArmAngle: 0.45,
    frontArmAngle: -2.28,
    backForearmBend: -0.6,
    frontForearmBend: -0.82,
    backArmReach: 1,
    frontArmReach: 1.02,
    frontClawScale: 1.12,
    backClawScale: 1,
    ease: 'out',
  },
  {
    f: 13,
    bodyX: 11,
    bobY: 1.5,
    torsoPitch: 0.44,
    torsoSquashX: 0.96,
    torsoSquashY: 1.04,
    headPitch: 0.12,
    lLegAngle: -0.38,
    rLegAngle: 0.42,
    backArmAngle: -0.75,
    frontArmAngle: 1.48,
    backForearmBend: -0.3,
    frontForearmBend: -0.06,
    backArmReach: 1,
    frontArmReach: 1.36,
    frontClawScale: 1.34,
    backClawScale: 1,
    ease: 'out',
  },
  {
    f: 18,
    bodyX: 9,
    bobY: 3,
    torsoPitch: 0.36,
    torsoSquashX: 1.04,
    torsoSquashY: 0.96,
    headPitch: 0.08,
    lLegAngle: -0.32,
    rLegAngle: 0.36,
    backArmAngle: -0.6,
    frontArmAngle: 1.15,
    backForearmBend: -0.3,
    frontForearmBend: -0.18,
    backArmReach: 1,
    frontArmReach: 1.2,
    frontClawScale: 1.18,
    backClawScale: 1,
    ease: 'inOut',
  },
  { ...GUARD_POSE, f: 24, ease: 'out' },
];

// 2. Brick Shoulder Ram (f0..26)
const PUNCH_2_KEYS: readonly LegoKeyframe[] = [
  GUARD_POSE,
  {
    f: 11,
    bodyX: -8,
    bobY: 5,
    torsoPitch: -0.38,
    torsoSquashX: 1.07,
    torsoSquashY: 0.93,
    headPitch: -0.08,
    lLegAngle: -0.26,
    rLegAngle: 0.28,
    backArmAngle: -1.55,
    frontArmAngle: 0.55,
    backForearmBend: -0.85,
    frontForearmBend: -0.65,
    backArmReach: 1.04,
    frontArmReach: 1,
    frontClawScale: 1,
    backClawScale: 1.18,
    ease: 'out',
  },
  {
    f: 15,
    bodyX: 16,
    bobY: 2,
    torsoPitch: 0.52,
    torsoSquashX: 0.94,
    torsoSquashY: 1.05,
    headPitch: 0.14,
    lLegAngle: -0.48,
    rLegAngle: 0.5,
    backArmAngle: 1.66,
    frontArmAngle: -0.65,
    backForearmBend: -0.05,
    frontForearmBend: -0.4,
    backArmReach: 1.4,
    frontArmReach: 1,
    frontClawScale: 1,
    backClawScale: 1.38,
    ease: 'out',
  },
  {
    f: 20,
    bodyX: 13,
    bobY: 3.5,
    torsoPitch: 0.42,
    torsoSquashX: 1.05,
    torsoSquashY: 0.95,
    headPitch: 0.08,
    lLegAngle: -0.38,
    rLegAngle: 0.4,
    backArmAngle: 1.32,
    frontArmAngle: -0.5,
    backForearmBend: -0.15,
    frontForearmBend: -0.4,
    backArmReach: 1.24,
    frontArmReach: 1,
    frontClawScale: 1,
    backClawScale: 1.16,
    ease: 'inOut',
  },
  { ...GUARD_POSE, f: 26, ease: 'out' },
];

// 3. Stud Haymaker (f0..29) — Big windup + Stud Brick Gauntlet sweep!
const PUNCH_3_KEYS: readonly LegoKeyframe[] = [
  GUARD_POSE,
  {
    f: 13,
    bodyX: -10,
    bobY: 6,
    torsoPitch: -0.48,
    torsoSquashX: 1.08,
    torsoSquashY: 0.92,
    headPitch: -0.16,
    lLegAngle: -0.3,
    rLegAngle: 0.34,
    backArmAngle: -0.5,
    frontArmAngle: -2.18,
    backForearmBend: -0.55,
    frontForearmBend: -0.92,
    backArmReach: 1,
    frontArmReach: 1.08,
    frontClawScale: 1.26,
    backClawScale: 1,
    ease: 'out',
  },
  {
    f: 17,
    bodyX: 18,
    bobY: 0,
    torsoPitch: 0.58,
    torsoSquashX: 0.94,
    torsoSquashY: 1.06,
    headPitch: 0.14,
    lLegAngle: -0.52,
    rLegAngle: 0.54,
    backArmAngle: -0.82,
    frontArmAngle: 1.72,
    backForearmBend: -0.35,
    frontForearmBend: -0.02,
    backArmReach: 1,
    frontArmReach: 1.46,
    frontClawScale: 1.48,
    backClawScale: 1,
    ease: 'out',
  },
  {
    f: 22,
    bodyX: 14,
    bobY: 3,
    torsoPitch: 0.45,
    torsoSquashX: 1.06,
    torsoSquashY: 0.95,
    headPitch: 0.08,
    lLegAngle: -0.4,
    rLegAngle: 0.42,
    backArmAngle: -0.6,
    frontArmAngle: 1.38,
    backForearmBend: -0.35,
    frontForearmBend: -0.16,
    backArmReach: 1,
    frontArmReach: 1.25,
    frontClawScale: 1.22,
    backClawScale: 1,
    ease: 'inOut',
  },
  { ...GUARD_POSE, f: 29, ease: 'out' },
];

// 4. Two-Hand Brick Slam (f0..34) — Anticipation crouch -> Leap holding 2x4 Mega Brick -> Ground Smash!
const PUNCH_4_KEYS: readonly LegoKeyframe[] = [
  GUARD_POSE,
  {
    // Anticipation squat
    f: 5,
    bodyX: -4,
    bobY: 8,
    torsoPitch: 0.16,
    torsoSquashX: 1.1,
    torsoSquashY: 0.9,
    headPitch: 0.08,
    lLegAngle: -0.28,
    rLegAngle: 0.28,
    backArmAngle: -0.85,
    frontArmAngle: -0.8,
    backForearmBend: -0.65,
    frontForearmBend: -0.65,
    backArmReach: 1,
    frontArmReach: 1,
    frontClawScale: 1.15,
    backClawScale: 1.15,
    ease: 'out',
  },
  {
    // High leap holding giant 2x4 brick overhead!
    f: 15,
    bodyX: 6,
    bobY: -20,
    torsoPitch: -0.46,
    torsoSquashX: 0.9,
    torsoSquashY: 1.12,
    headPitch: -0.22,
    lLegAngle: -0.44,
    rLegAngle: 0.36,
    backArmAngle: -2.65,
    frontArmAngle: -2.7,
    backForearmBend: -0.28,
    frontForearmBend: -0.28,
    backArmReach: 1.22,
    frontArmReach: 1.24,
    frontClawScale: 1.36,
    backClawScale: 1.32,
    ease: 'out',
  },
  {
    // Crushing overhead double-claw slam impact!
    f: 19,
    bodyX: 20,
    bobY: 7,
    torsoPitch: 0.74,
    torsoSquashX: 1.15,
    torsoSquashY: 0.87,
    headPitch: 0.18,
    lLegAngle: -0.52,
    rLegAngle: 0.56,
    backArmAngle: 1.26,
    frontArmAngle: 1.3,
    backForearmBend: -0.02,
    frontForearmBend: -0.02,
    backArmReach: 1.44,
    frontArmReach: 1.48,
    frontClawScale: 1.54,
    backClawScale: 1.46,
    ease: 'in',
  },
  {
    f: 25,
    bodyX: 16,
    bobY: 4.5,
    torsoPitch: 0.52,
    torsoSquashX: 1.07,
    torsoSquashY: 0.94,
    headPitch: 0.1,
    lLegAngle: -0.42,
    rLegAngle: 0.44,
    backArmAngle: 0.98,
    frontArmAngle: 1.02,
    backForearmBend: -0.15,
    frontForearmBend: -0.15,
    backArmReach: 1.25,
    frontArmReach: 1.28,
    frontClawScale: 1.25,
    backClawScale: 1.2,
    ease: 'out',
  },
  { ...GUARD_POSE, f: 34, ease: 'out' },
];

// 5. Rising Brick Uppercut (f0..28) — Deep crouch scoop -> Skyward upward arc
const UPPERCUT_KEYS: readonly LegoKeyframe[] = [
  GUARD_POSE,
  {
    f: 11,
    bodyX: 2,
    bobY: 9,
    torsoPitch: 0.3,
    torsoSquashX: 1.12,
    torsoSquashY: 0.88,
    headPitch: -0.08,
    lLegAngle: -0.32,
    rLegAngle: 0.34,
    backArmAngle: -0.55,
    frontArmAngle: 0.82,
    backForearmBend: -0.5,
    frontForearmBend: -0.78,
    backArmReach: 1,
    frontArmReach: 1.08,
    frontClawScale: 1.24,
    backClawScale: 1,
    ease: 'out',
  },
  {
    f: 16,
    bodyX: 14,
    bobY: -15,
    torsoPitch: -0.28,
    torsoSquashX: 0.9,
    torsoSquashY: 1.12,
    headPitch: -0.28,
    lLegAngle: 0.12,
    rLegAngle: -0.18,
    backArmAngle: -0.65,
    frontArmAngle: -2.85,
    backForearmBend: -0.4,
    frontForearmBend: -0.04,
    backArmReach: 1,
    frontArmReach: 1.44,
    frontClawScale: 1.46,
    backClawScale: 1,
    ease: 'out',
  },
  {
    f: 21,
    bodyX: 10,
    bobY: -3,
    torsoPitch: -0.14,
    torsoSquashX: 1.04,
    torsoSquashY: 0.96,
    headPitch: -0.14,
    lLegAngle: -0.15,
    rLegAngle: 0.18,
    backArmAngle: -0.4,
    frontArmAngle: -2.25,
    backForearmBend: -0.35,
    frontForearmBend: -0.2,
    backArmReach: 1,
    frontArmReach: 1.2,
    frontClawScale: 1.2,
    backClawScale: 1,
    ease: 'inOut',
  },
  { ...GUARD_POSE, f: 28, ease: 'out' },
];

function makeUltRushSegment(
  startFrame: number,
  useFrontArm: boolean,
  bodyX: number
): LegoKeyframe[] {
  return [
    {
      f: startFrame,
      bodyX: bodyX - 8,
      bobY: 5,
      torsoPitch: -0.36,
      torsoSquashX: 1.08,
      torsoSquashY: 0.92,
      headPitch: -0.12,
      lLegAngle: -0.26,
      rLegAngle: 0.28,
      backArmAngle: useFrontArm ? 0.35 : -1.85,
      frontArmAngle: useFrontArm ? -1.95 : 0.35,
      backForearmBend: useFrontArm ? -0.5 : -0.88,
      frontForearmBend: useFrontArm ? -0.88 : -0.5,
      backArmReach: 1.02,
      frontArmReach: 1.02,
      frontClawScale: useFrontArm ? 1.26 : 1,
      backClawScale: useFrontArm ? 1 : 1.26,
      ease: 'out',
    },
    {
      f: startFrame + 8,
      bodyX: bodyX + 12,
      bobY: 1,
      torsoPitch: 0.52,
      torsoSquashX: 0.94,
      torsoSquashY: 1.06,
      headPitch: 0.14,
      lLegAngle: -0.46,
      rLegAngle: 0.5,
      backArmAngle: useFrontArm ? -0.68 : 1.64,
      frontArmAngle: useFrontArm ? 1.68 : -0.68,
      backForearmBend: useFrontArm ? -0.35 : -0.04,
      frontForearmBend: useFrontArm ? -0.04 : -0.35,
      backArmReach: useFrontArm ? 1 : 1.44,
      frontArmReach: useFrontArm ? 1.44 : 1,
      frontClawScale: useFrontArm ? 1.48 : 1.05,
      backClawScale: useFrontArm ? 1.05 : 1.48,
      ease: 'out',
    },
  ];
}

// Synced Ult 1 (strikes snap at f15, f33, f51, f69 -> finisher windup f76..88 -> wall-slam f92..116)
const ULT_1_KEYS: readonly LegoKeyframe[] = [
  GUARD_POSE,
  ...makeUltRushSegment(7, true, 6),
  ...makeUltRushSegment(25, false, 8),
  ...makeUltRushSegment(43, true, 10),
  ...makeUltRushSegment(61, false, 12),
  {
    // Finisher colossal leap windup gripping giant 2x4 Mega Brick!
    f: 86,
    bodyX: -6,
    bobY: -22,
    torsoPitch: -0.52,
    torsoSquashX: 0.88,
    torsoSquashY: 1.14,
    headPitch: -0.24,
    lLegAngle: -0.46,
    rLegAngle: 0.38,
    backArmAngle: -2.72,
    frontArmAngle: -2.78,
    backForearmBend: -0.22,
    frontForearmBend: -0.22,
    backArmReach: 1.28,
    frontArmReach: 1.3,
    frontClawScale: 1.44,
    backClawScale: 1.4,
    ease: 'out',
  },
  {
    // Wall-slamming double brick slam impact!
    f: 92,
    bodyX: 22,
    bobY: 7,
    torsoPitch: 0.78,
    torsoSquashX: 1.16,
    torsoSquashY: 0.86,
    headPitch: 0.2,
    lLegAngle: -0.55,
    rLegAngle: 0.58,
    backArmAngle: 1.28,
    frontArmAngle: 1.34,
    backForearmBend: 0,
    frontForearmBend: 0,
    backArmReach: 1.5,
    frontArmReach: 1.54,
    frontClawScale: 1.6,
    backClawScale: 1.54,
    ease: 'in',
  },
  { ...GUARD_POSE, f: 118, ease: 'out' },
];

// Synced Ult 2 (heavy beat hooks at f16, f36, f56, f76 -> slow windup f84..99 -> finisher f104..132)
const ULT_2_KEYS: readonly LegoKeyframe[] = [
  GUARD_POSE,
  ...makeUltRushSegment(8, true, 8),
  ...makeUltRushSegment(28, false, 10),
  ...makeUltRushSegment(48, true, 12),
  ...makeUltRushSegment(68, false, 14),
  {
    // Dramatic slow-mo charge leap overhead
    f: 98,
    bodyX: -8,
    bobY: -26,
    torsoPitch: -0.58,
    torsoSquashX: 0.86,
    torsoSquashY: 1.16,
    headPitch: -0.28,
    lLegAngle: -0.5,
    rLegAngle: 0.42,
    backArmAngle: -2.78,
    frontArmAngle: -2.84,
    backForearmBend: -0.18,
    frontForearmBend: -0.18,
    backArmReach: 1.32,
    frontArmReach: 1.34,
    frontClawScale: 1.5,
    backClawScale: 1.46,
    ease: 'out',
  },
  {
    // Crushing Master Builder Stud Finisher impact!
    f: 104,
    bodyX: 24,
    bobY: 8,
    torsoPitch: 0.82,
    torsoSquashX: 1.18,
    torsoSquashY: 0.84,
    headPitch: 0.22,
    lLegAngle: -0.58,
    rLegAngle: 0.62,
    backArmAngle: 1.24,
    frontArmAngle: 1.3,
    backForearmBend: 0,
    frontForearmBend: 0,
    backArmReach: 1.54,
    frontArmReach: 1.58,
    frontClawScale: 1.65,
    backClawScale: 1.6,
    ease: 'in',
  },
  { ...GUARD_POSE, f: 132, ease: 'out' },
];

export function computeLegoManPose(
  frame: number,
  state: string,
  angles: LegoManAngles
): LegoManPose {
  const isPunch1 = state === 'punch_1';
  const isPunch2 = state === 'punch_2';
  const isPunch3 = state === 'punch_3';
  const isPunch4 = state === 'punch_4';
  const isUppercut = state === 'uppercut';
  const isUlt1 = state === 'lego_ult1_combo';
  const isUlt2 = state === 'lego_ult2_beatdown';
  const isHit =
    state.startsWith('hit') ||
    state === 'stunned' ||
    state === 'KO' ||
    state === 'roll' ||
    state === 'wall_slam';

  let bodyX = 0;
  let torsoPitch = ((angles.body * Math.PI) / 180) * 0.55;
  let torsoSquashX = 1;
  let torsoSquashY = 1;
  let headPitch = ((angles.head * Math.PI) / 180) * 0.45;
  let bobY = Math.sin(frame * 0.08) * 1.4;
  let lLegAngle = ((angles.lLeg[0] * Math.PI) / 180) * 0.45;
  let rLegAngle = ((angles.rLeg[0] * Math.PI) / 180) * 0.45;
  let backArmAngle = -0.24 + Math.sin(frame * 0.08) * 0.08;
  let frontArmAngle = 0.28 - Math.sin(frame * 0.08) * 0.08;
  let backForearmBend = -0.35;
  let frontForearmBend = -0.42;
  let frontArmReach = 1.0;
  let backArmReach = 1.0;
  let frontClawScale = 1.0;
  let backClawScale = 1.0;
  let showFrontGauntlet = false;
  let showBackGauntlet = false;
  let showMegaBrickOverhead = false;
  let windupCharge = 0;
  let smearKind: LegoSmearKind = 'none';
  let smearStrength = 0;
  let mood: LegoManPose['mood'] = 'calm';
  let isWindup = false;
  let isImpactSwing = false;

  const applySampled = (k: LegoKeyframe) => {
    bodyX = k.bodyX;
    bobY = k.bobY;
    torsoPitch = k.torsoPitch;
    torsoSquashX = k.torsoSquashX;
    torsoSquashY = k.torsoSquashY;
    headPitch = k.headPitch;
    lLegAngle = k.lLegAngle;
    rLegAngle = k.rLegAngle;
    backArmAngle = k.backArmAngle;
    frontArmAngle = k.frontArmAngle;
    backForearmBend = k.backForearmBend;
    frontForearmBend = k.frontForearmBend;
    backArmReach = k.backArmReach;
    frontArmReach = k.frontArmReach;
    frontClawScale = k.frontClawScale;
    backClawScale = k.backClawScale;
  };

  if (state === 'run') {
    const stride = Math.sin(frame * 0.24);
    torsoPitch = 0.16 + Math.abs(stride) * 0.05;
    bobY = -Math.abs(stride) * 4.2;
    lLegAngle = stride * 0.52;
    rLegAngle = -stride * 0.52;
    backArmAngle = -stride * 0.58;
    frontArmAngle = stride * 0.58;
    backForearmBend = -0.5;
    frontForearmBend = -0.5;
  } else if (state === 'dash') {
    bodyX = 6;
    torsoPitch = 0.38;
    torsoSquashX = 1.06;
    torsoSquashY = 0.94;
    headPitch = -0.16;
    bobY = -2;
    lLegAngle = 0.58;
    rLegAngle = -0.48;
    backArmAngle = -0.95;
    frontArmAngle = 0.72;
    backForearmBend = -0.35;
    frontForearmBend = -0.6;
    mood = 'fierce';
  } else if (isPunch1) {
    mood = 'fierce';
    applySampled(sampleKeyframes(frame, PUNCH_1_KEYS));
    isWindup = frame < 10;
    isImpactSwing = frame >= 10 && frame <= 18;
    if (isWindup) windupCharge = Math.min(1, frame / 9);
    if (isImpactSwing) {
      smearKind = 'chop';
      smearStrength = 1 - Math.abs(frame - 13) / 6;
    }
  } else if (isPunch2) {
    mood = 'fierce';
    applySampled(sampleKeyframes(frame, PUNCH_2_KEYS));
    isWindup = frame < 12;
    isImpactSwing = frame >= 12 && frame <= 20;
    if (isWindup) windupCharge = Math.min(1, frame / 11);
    if (isImpactSwing) {
      smearKind = 'ram';
      smearStrength = 1 - Math.abs(frame - 15) / 6;
    }
  } else if (isPunch3) {
    mood = 'fierce';
    applySampled(sampleKeyframes(frame, PUNCH_3_KEYS));
    showFrontGauntlet = frame >= 6 && frame <= 26;
    isWindup = frame < 14;
    isImpactSwing = frame >= 14 && frame <= 22;
    if (isWindup) windupCharge = Math.min(1, frame / 13);
    if (isImpactSwing) {
      smearKind = 'haymaker';
      smearStrength = 1 - Math.abs(frame - 17) / 6;
    }
  } else if (isPunch4) {
    mood = 'fierce';
    applySampled(sampleKeyframes(frame, PUNCH_4_KEYS));
    showFrontGauntlet = frame >= 5 && frame <= 30;
    showBackGauntlet = frame >= 5 && frame <= 30;
    showMegaBrickOverhead = frame >= 7 && frame <= 23;
    isWindup = frame < 17;
    isImpactSwing = frame >= 17 && frame <= 25;
    if (isWindup) windupCharge = Math.min(1, frame / 15);
    if (isImpactSwing) {
      smearKind = 'double_slam';
      smearStrength = 1 - Math.abs(frame - 19) / 6;
    }
  } else if (isUppercut) {
    mood = 'fierce';
    applySampled(sampleKeyframes(frame, UPPERCUT_KEYS));
    showFrontGauntlet = frame >= 4 && frame <= 24;
    isWindup = frame < 13;
    isImpactSwing = frame >= 13 && frame <= 21;
    if (isWindup) windupCharge = Math.min(1, frame / 11);
    if (isImpactSwing) {
      smearKind = 'uppercut';
      smearStrength = 1 - Math.abs(frame - 16) / 6;
    }
  } else if (isUlt1) {
    mood = 'fierce';
    applySampled(sampleKeyframes(frame, ULT_1_KEYS));
    showFrontGauntlet = true;
    showBackGauntlet = frame >= 24;
    showMegaBrickOverhead = frame >= 74 && frame <= 97;
    if (frame < 74) {
      const seg = (frame - 7 + 18) % 18;
      isWindup = seg < 5;
      isImpactSwing = seg >= 5 && seg <= 13;
      if (isWindup) windupCharge = 0.7;
      if (isImpactSwing) {
        smearKind = 'ult_hook';
        smearStrength = 1 - Math.abs(seg - 8) / 6;
      }
    } else {
      isWindup = frame < 88;
      isImpactSwing = frame >= 88 && frame <= 98;
      if (isWindup) windupCharge = Math.min(1, (frame - 74) / 12);
      if (isImpactSwing) {
        smearKind = 'ult_finisher';
        smearStrength = 1 - Math.abs(frame - 92) / 7;
      }
    }
  } else if (isUlt2) {
    mood = 'fierce';
    applySampled(sampleKeyframes(frame, ULT_2_KEYS));
    showFrontGauntlet = true;
    showBackGauntlet = true;
    showMegaBrickOverhead = frame >= 82 && frame <= 110;
    if (frame < 82) {
      const seg = (frame - 8 + 20) % 20;
      isWindup = seg < 5;
      isImpactSwing = seg >= 5 && seg <= 14;
      if (isWindup) windupCharge = 0.85;
      if (isImpactSwing) {
        smearKind = 'ult_hook';
        smearStrength = 1 - Math.abs(seg - 8) / 7;
      }
    } else {
      isWindup = frame < 100;
      isImpactSwing = frame >= 100 && frame <= 112;
      if (isWindup) windupCharge = Math.min(1, (frame - 82) / 16);
      if (isImpactSwing) {
        smearKind = 'ult_finisher';
        smearStrength = 1 - Math.abs(frame - 104) / 8;
      }
    }
  } else if (state === 'lego_ult3_hammer') {
    mood = 'fierce';
    const isSlam = frame >= 44;
    showFrontGauntlet = true;
    showBackGauntlet = true;
    isWindup = !isSlam;
    isImpactSwing = frame >= 44 && frame <= 62;
    if (isWindup) {
      // Master Builder arms raised overhead snapping huge hammer bricks together
      const snapPulse = Math.sin(frame * 0.45) * 0.14;
      bodyX = -4;
      bobY = -8 + snapPulse * 8;
      torsoPitch = -0.34;
      headPitch = -0.22;
      frontArmAngle = -2.45 + snapPulse;
      backArmAngle = -2.35 - snapPulse;
      frontForearmBend = -0.3;
      backForearmBend = -0.3;
      windupCharge = Math.min(1, frame / 36);
    } else {
      // Crushing two-hand colossal hammer slam downward
      bodyX = 24;
      bobY = 6;
      torsoPitch = 0.78;
      torsoSquashX = 1.15;
      torsoSquashY = 0.86;
      headPitch = 0.2;
      frontArmAngle = 1.28;
      backArmAngle = 1.22;
      frontArmReach = 1.5;
      backArmReach = 1.46;
      frontClawScale = 1.55;
      backClawScale = 1.5;
      smearKind = 'ult_finisher';
      smearStrength = Math.max(0, 1 - Math.abs(frame - 50) / 10);
    }
  } else if (state === 'lego_ult4_arsenal') {
    mood = 'fierce';
    const isDrop = frame >= 56;
    showFrontGauntlet = true;
    showBackGauntlet = true;
    isWindup = !isDrop;
    isImpactSwing = isDrop;
    if (!isDrop) {
      // Directing twin-turret brick construction forward with glowing builder hands
      const buildBeat = Math.sin(frame * 0.52) * 0.18;
      bodyX = 4;
      bobY = -4;
      torsoPitch = 0.14;
      frontArmAngle = 1.25 + buildBeat;
      backArmAngle = 1.1 - buildBeat;
      windupCharge = Math.min(1, frame / 28);
    } else {
      bodyX = 18;
      bobY = 5;
      torsoPitch = 0.62;
      frontArmAngle = 1.35;
      backArmAngle = 1.3;
      frontArmReach = 1.42;
      smearKind = 'double_slam';
      smearStrength = Math.max(0, 1 - Math.abs(frame - 62) / 10);
    }
  } else if (isHit) {
    mood = 'shocked';
    bodyX = -4;
    torsoPitch = -0.34;
    torsoSquashX = 0.94;
    torsoSquashY = 1.06;
    headPitch = -0.24;
    frontArmAngle = -1.8;
    backArmAngle = -1.6;
    frontForearmBend = -0.35;
    backForearmBend = -0.35;
    lLegAngle = 0.25;
    rLegAngle = -0.2;
  }

  return {
    bodyX,
    torsoPitch,
    torsoSquashX,
    torsoSquashY,
    headPitch,
    bobY,
    lLegAngle,
    rLegAngle,
    backArmAngle,
    frontArmAngle,
    backForearmBend,
    frontForearmBend,
    frontArmReach,
    backArmReach,
    frontClawScale,
    backClawScale,
    showFrontGauntlet,
    showBackGauntlet,
    showMegaBrickOverhead,
    windupCharge,
    smearKind,
    smearStrength: Math.max(0, Math.min(1, smearStrength)),
    mood,
    isWindup,
    isImpactSwing,
  };
}

// ============================================================================
// Detailed Minifigure Part Renderers
// ============================================================================

function drawLegoArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  armAngle: number,
  forearmBend: number,
  reachScale: number,
  clawScale: number,
  hasGauntlet: boolean,
  windupCharge: number,
  isFront: boolean,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  // Rotate so angle = 0 points straight down; positive tilts forward (+X) & up!
  ctx.rotate(-armAngle);
  ctx.scale(1, reachScale);

  const armShade = isFront ? '#ef4444' : '#b91c1c';
  const armDark = isFront ? '#b91c1c' : '#7f1d1d';

  // Upper arm cylindrical sleeve
  ctx.fillStyle = armShade;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.roundRect(-6.5, -5, 13, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Articulated Elbow + Forearm block
  ctx.save();
  ctx.translate(0, 17);
  ctx.rotate(forearmBend);
  ctx.fillStyle = armDark;
  ctx.beginPath();
  ctx.roundRect(-6, -2, 12, 19, 4.5);
  ctx.fill();
  ctx.stroke();

  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-3.8, 0, 3, 14);
  }

  // Yellow plastic wrist peg
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-3.5, 15, 7, 4.5);
  ctx.strokeRect(-3.5, 15, 7, 4.5);

  // Yellow C-Shaped LEGO Claw Hand (scaled up cleanly on heavy swings!)
  ctx.translate(0, 26);
  ctx.rotate(0.18);
  ctx.scale(clawScale, clawScale);

  if (windupCharge > 0.15 && !isLowQuality) {
    ctx.save();
    ctx.globalAlpha = windupCharge * 0.75;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12 + (1 - windupCharge) * 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0.52, Math.PI * 2 - 0.52, false);
  ctx.arc(0, 0, 4.8, Math.PI * 2 - 0.52, 0.52, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Snapped-on 2x2 Studded ABS Brick Gauntlet on heavy punches & uppercuts!
  if (hasGauntlet) {
    ctx.save();
    ctx.translate(3, 2);
    ctx.fillStyle = isFront ? '#facc15' : '#dc2626';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-9, -8, 19, 17, 2);
    ctx.fill();
    ctx.stroke();

    // Knuckle studs facing punch impact direction
    ctx.fillStyle = isFront ? '#fde047' : '#ef4444';
    ctx.fillRect(9.5, -5.5, 4, 4.5);
    ctx.strokeRect(9.5, -5.5, 4, 4.5);
    ctx.fillRect(9.5, 1.5, 4, 4.5);
    ctx.strokeRect(9.5, 1.5, 4, 4.5);

    if (!isLowQuality) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillRect(-7, -6.5, 14, 2.5);
    }
    ctx.restore();
  }

  if (!isLowQuality && !hasGauntlet) {
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 7.2, Math.PI * 0.85, Math.PI * 1.45);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

function drawLegoLeg(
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

  const legFill = isFront ? '#2563eb' : '#1d4ed8';
  const bootFill = isFront ? '#1d4ed8' : '#1e3a8a';

  ctx.fillStyle = legFill;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-8.5, 0, 17, 34, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = bootFill;
  ctx.beginPath();
  ctx.roundRect(-8.5, 32, 23, 12, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(6, 40.5, 6, 3);

  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-6, 3, 4, 27);
    ctx.fillRect(6, 33.5, 6, 2);
  }

  ctx.restore();
}

function drawLegoSwingSmear(
  ctx: CanvasRenderingContext2D,
  kind: LegoSmearKind,
  strength: number,
  isLowQuality: boolean
) {
  if (kind === 'none' || strength <= 0.04) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, strength * 1.15);
  ctx.lineCap = 'round';

  const drawCrescent = (
    cx: number,
    cy: number,
    radius: number,
    startA: number,
    endA: number,
    outerW: number,
    outerColor: string,
    innerColor: string
  ) => {
    ctx.strokeStyle = outerColor;
    ctx.lineWidth = outerW * (0.6 + strength * 0.6);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startA, endA);
    ctx.stroke();

    ctx.strokeStyle = innerColor;
    ctx.lineWidth = outerW * 0.56 * (0.6 + strength * 0.6);
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.96, startA + 0.14, endA - 0.08);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, outerW * 0.25);
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.93, startA + 0.28, endA - 0.15);
    ctx.stroke();

    if (!isLowQuality) {
      // Popping 1x1 studded speed sparks riding the swing crescent!
      for (let i = 0; i < 3; i++) {
        const t = startA + (endA - startA) * (0.35 + i * 0.28);
        const px = cx + Math.cos(t) * (radius + 6);
        const py = cy + Math.sin(t) * (radius + 6);
        ctx.fillStyle = i === 1 ? '#ffffff' : innerColor;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.fillRect(px - 3, py - 3, 6, 6);
        ctx.strokeRect(px - 3, py - 3, 6, 6);
      }
    }
  };

  if (kind === 'chop') {
    drawCrescent(12, -26, 52, -1.25, 0.52, 13, '#dc2626', '#facc15');
  } else if (kind === 'ram') {
    // Horizontal forward shoulder ram punch cone!
    const grad = ctx.createLinearGradient(-4, -20, 88, -20);
    grad.addColorStop(0, 'rgba(220, 38, 38, 0)');
    grad.addColorStop(0.5, 'rgba(250, 204, 21, 0.65)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.92)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(4, -32);
    ctx.lineTo(88, -22);
    ctx.lineTo(88, -14);
    ctx.lineTo(4, -6);
    ctx.closePath();
    ctx.fill();

    // Shock ring around fist
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(58, -19, 7, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'haymaker' || kind === 'ult_hook') {
    drawCrescent(16, -24, 62, -1.05, 0.82, 17, '#dc2626', '#facc15');
  } else if (kind === 'double_slam' || kind === 'ult_finisher') {
    drawCrescent(14, -18, 66, -1.65, 0.72, 20, '#dc2626', '#fde047');
    drawCrescent(18, -14, 52, -1.35, 0.85, 12, '#2563eb', '#ffffff');
  } else if (kind === 'uppercut') {
    drawCrescent(14, -34, 58, -1.85, 0.35, 16, '#2563eb', '#fde047');
  }

  ctx.restore();
}

/**
 * Draws the complete classic LEGO Minifigure directly onto the canvas.
 * Local coordinates assume `(0, 0)` is the floor contact line beneath the minifigure's feet!
 */
export function drawFullLegoManCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: LegoManAngles,
  isLowQuality = false
) {
  const pose = computeLegoManPose(frame, state, angles);

  ctx.save();
  ctx.translate(pose.bodyX, 0);

  // Floor contact shadow shrinks slightly while leaping airborne on Punch 4 / Uppercut!
  const airRatio = Math.max(0.55, Math.min(1.2, 1 + pose.bobY / 45));
  ctx.fillStyle = pose.isImpactSwing ? 'rgba(250, 204, 21, 0.38)' : 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(2, 1.5, 32 * airRatio, 7.5 * airRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  const legPivotShift = Math.min(0, pose.bobY * 0.65);

  // 1. Back Leg (Classic LEGO Blue)
  drawLegoLeg(ctx, -4, -44 + Math.max(-22, pose.bobY * 0.7), pose.lLegAngle, false, isLowQuality);

  // 2. Hip Waist Brick Connector
  ctx.save();
  ctx.translate(0, -48 + Math.max(-22, pose.bobY * 0.8));
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-18, -5, 36, 10, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.fillRect(-4, -3, 10, 6);
  ctx.strokeRect(-4, -3, 10, 6);
  ctx.restore();

  // 3. Front Leg
  drawLegoLeg(ctx, 4, -44 + Math.max(-22, pose.bobY * 0.7), pose.rLegAngle, true, isLowQuality);

  // 4. Articulated Upper Body Pivot (at waist y = -52 + bobY)
  ctx.save();
  ctx.translate(0, -52 + pose.bobY + legPivotShift * 0.1);
  ctx.rotate(pose.torsoPitch);
  ctx.scale(pose.torsoSquashX, pose.torsoSquashY);

  // 4a. Back Arm (behind torso)
  drawLegoArm(
    ctx,
    -15,
    -36,
    pose.backArmAngle,
    pose.backForearmBend,
    pose.backArmReach,
    pose.backClawScale,
    pose.showBackGauntlet,
    pose.windupCharge,
    false,
    isLowQuality
  );

  // 4b. Classic Trapezoidal LEGO Torso
  const torsoGrad = ctx.createLinearGradient(-22, -42, 22, 0);
  torsoGrad.addColorStop(0, '#991b1b');
  torsoGrad.addColorStop(0.35, '#dc2626');
  torsoGrad.addColorStop(0.75, '#ef4444');
  torsoGrad.addColorStop(1, '#b91c1c');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-17, -42);
  ctx.lineTo(17, -42);
  ctx.lineTo(22, 0);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Printed LEGO 2x2 Brick Emblem on chest
  ctx.save();
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.4;
  ctx.fillRect(-7, -28, 18, 12);
  ctx.strokeRect(-7, -28, 18, 12);
  ctx.fillRect(-4, -32, 5, 4);
  ctx.strokeRect(-4, -32, 5, 4);
  ctx.fillRect(4, -32, 5, 4);
  ctx.strokeRect(4, -32, 5, 4);
  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-13, -39, 4.5, 34);
  }
  ctx.restore();

  // 4c. Neck Peg + Iconic Cylindrical Yellow Head + Top LEGO Stud
  ctx.save();
  ctx.translate(0, -42);
  ctx.rotate(pose.headPitch);

  ctx.fillStyle = '#ca8a04';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-6.5, -6, 13, 7);
  ctx.strokeRect(-6.5, -6, 13, 7);

  const headGrad = ctx.createLinearGradient(-15, -36, 15, -6);
  headGrad.addColorStop(0, '#eab308');
  headGrad.addColorStop(0.4, '#facc15');
  headGrad.addColorStop(0.75, '#fde047');
  headGrad.addColorStop(1, '#ca8a04');
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(-15, -36, 30, 30, 7);
  ctx.fill();
  ctx.stroke();

  // Top cylindrical LEGO Head Stud
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.roundRect(-8, -44, 16, 8.5, 2.2);
  ctx.fill();
  ctx.stroke();
  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(-5, -42.5, 4, 5.5);
    ctx.fillStyle = 'rgba(254, 249, 195, 0.42)';
    ctx.fillRect(-9.5, -33, 4.5, 23);
  }

  // Printed Classic LEGO Minifigure Face
  const faceX = 3.5;
  const eyeY = -23;

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(faceX - 4, eyeY, 2.1, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(faceX + 5.5, eyeY, 2.1, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(faceX - 3.3, eyeY - 0.9, 0.85, 0, Math.PI * 2);
  ctx.arc(faceX + 6.2, eyeY - 0.9, 0.85, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#0f172a';
  ctx.lineCap = 'round';
  if (pose.mood === 'fierce') {
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(faceX - 7, eyeY - 5);
    ctx.lineTo(faceX - 1.5, eyeY - 3.2);
    ctx.moveTo(faceX + 8.5, eyeY - 5);
    ctx.lineTo(faceX + 3, eyeY - 3.2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(faceX - 4.5, eyeY + 5, 11.5, 4.5, 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose.mood === 'shocked') {
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(faceX - 4, eyeY - 4.5, 3, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(faceX + 5.5, eyeY - 4.5, 3, Math.PI, 0);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(faceX + 1, eyeY + 7.5, 3.2, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(faceX + 1, eyeY + 4, 5.2, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }

  ctx.restore();

  // Giant 2x4 LEGO Megablock held between both claws on Punch 4 & Ult Finishers!
  if (pose.showMegaBrickOverhead) {
    const midAngle = (pose.frontArmAngle + pose.backArmAngle) * 0.5;
    const dist = 52;
    const bx = Math.sin(midAngle) * dist;
    const by = -36 + Math.cos(midAngle) * dist;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-midAngle);

    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-18, -11, 36, 22);
    ctx.strokeRect(-18, -11, 36, 22);

    // Three raised studs on the 2x4 Megablock
    ctx.fillStyle = '#dc2626';
    for (const sx of [-11, 0, 11]) {
      ctx.fillRect(sx - 4, -15.5, 8, 4.5);
      ctx.strokeRect(sx - 4, -15.5, 8, 4.5);
    }
    if (!isLowQuality) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-15, -8.5, 30, 3.5);
    }
    ctx.restore();
  }

  // 4d. Front Arm (renders over torso with red sleeve, elbow articulation, C-claw & brick gauntlet)
  drawLegoArm(
    ctx,
    13,
    -36,
    pose.frontArmAngle,
    pose.frontForearmBend,
    pose.frontArmReach,
    pose.frontClawScale,
    pose.showFrontGauntlet,
    pose.windupCharge,
    true,
    isLowQuality
  );

  // 4e. Distinct Kinetic LEGO Attack Motion Smears
  drawLegoSwingSmear(ctx, pose.smearKind, pose.smearStrength, isLowQuality);

  ctx.restore(); // end upper body pivot
  ctx.restore();
}
