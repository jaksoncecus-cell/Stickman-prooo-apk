/**
 * LEGO Man 2 (Spider-Man LEGO) — Full-body classic LEGO Minifigure renderer
 * in Spider-Man suit, real overhead web-swinging mechanics, acrobatic stunt
 * keyframes on every attack, ultra-animated expressive Spider-Mask lenses,
 * web-shot projectiles, LEGO Spider-Catapult construct, and Spider-LEGO ABS
 * plastic brick/web impact VFX.
 */

export const LEGO2_SCALE = 1.16;
export const LEGO2_MAX_HP = 1300;
export const LEGO2_COMBO_MAX_HITS = 4;
export const LEGO2_COMBO_WINDOW_FRAMES = 95;
export const LEGO2_FAR_M1_COOLDOWN_FRAMES = 65;

export const LEGO2_ABS_COLORS = [
  '#dc2626', // Spider Red Brick
  '#2563eb', // Spider Blue Brick
  '#f8fafc', // Web White Brick
  '#38bdf8', // Web-Shooter Cyan Stud
  '#ef4444', // Bright Crimson Brick
] as const;

export interface Lego2ComboStepSpec {
  step: 1 | 2 | 3 | 4;
  name: string;
  stuntLabel: string;
  stateName: 'punch_1' | 'punch_2' | 'punch_3' | 'punch_4';
  hitDelayMs: number;
  durationMs: number;
  rangePx: number;
  lungeVelX: number;
  damageType: 'lego2_hit_1' | 'lego2_hit_2' | 'lego2_hit_3' | 'lego2_hit_4';
  hitStopFrames: number;
  screenShake: number;
}

export const LEGO2_COMBO_STEPS: readonly Lego2ComboStepSpec[] = [
  {
    step: 1,
    name: 'WEB-ZIP FRONT FLIP',
    stuntLabel: '360° Front Flip',
    stateName: 'punch_1',
    hitDelayMs: 145,
    durationMs: 320,
    rangePx: 164,
    lungeVelX: 9,
    damageType: 'lego2_hit_1',
    hitStopFrames: 4,
    screenShake: 10,
  },
  {
    step: 2,
    name: 'PENDULUM CORKSCREW KICK',
    stuntLabel: 'Pendulum Spin Kick',
    stateName: 'punch_2',
    hitDelayMs: 170,
    durationMs: 360,
    rangePx: 176,
    lungeVelX: 11,
    damageType: 'lego2_hit_2',
    hitStopFrames: 5,
    screenShake: 13,
  },
  {
    step: 3,
    name: 'UPSIDE-DOWN SPIDER DROP',
    stuntLabel: 'Inverted Hang Dropkick',
    stateName: 'punch_3',
    hitDelayMs: 195,
    durationMs: 405,
    rangePx: 184,
    lungeVelX: 12,
    damageType: 'lego2_hit_3',
    hitStopFrames: 7,
    screenShake: 18,
  },
  {
    step: 4,
    name: 'TWIN-WEB SLINGSHOT SLAM',
    stuntLabel: 'Double Backflip Brick Slam',
    stateName: 'punch_4',
    hitDelayMs: 235,
    durationMs: 480,
    rangePx: 200,
    lungeVelX: 14,
    damageType: 'lego2_hit_4',
    hitStopFrames: 11,
    screenShake: 28,
  },
];

export const LEGO2_UPPERCUT_SPEC = {
  name: 'WEB-ZIP BARREL UPPERCUT',
  hitDelayMs: 170,
  durationMs: 390,
  rangePx: 178,
  damageType: 'lego2_uppercut' as const,
  hitStopFrames: 8,
  screenShake: 22,
};

export function getLegoMan2ComboStepSpec(comboIndex: number): Lego2ComboStepSpec {
  const clamped = Math.max(1, Math.min(LEGO2_COMBO_MAX_HITS, Math.floor(comboIndex))) - 1;
  return LEGO2_COMBO_STEPS[clamped];
}

// ============================================================================
// Spider-LEGO Brick & Web Debris Particles
// ============================================================================

export interface Lego2BrickParticle {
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
  isWebChunk: boolean;
  life: number;
  maxLife: number;
}

export function createLego2BrickBurst(
  x: number,
  y: number,
  dir: number,
  count = 8,
  isHeavy = false,
  seedOffset = 0
): Lego2BrickParticle[] {
  const bricks: Lego2BrickParticle[] = [];
  for (let i = 0; i < count; i++) {
    const spread = ((i + seedOffset) % count) / Math.max(1, count - 1) - 0.5;
    const isTwoByOne = i % 2 === 0;
    const isWebChunk = i % 3 === 2;
    const speedBase = isHeavy ? 10.2 : 6.4;
    bricks.push({
      x: x + spread * 20,
      y: y + ((i % 3) - 1) * 10,
      vx: dir * (speedBase * 0.5 + (i % 4) * 1.8) + spread * 11,
      vy: -4.8 - (i % 5) * (isHeavy ? 2.5 : 1.7),
      rot: spread * 1.6,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 3) * 0.09),
      width: isWebChunk ? 12 : isTwoByOne ? 18 : 11,
      height: isWebChunk ? 12 : 9,
      studs: isTwoByOne ? 2 : 1,
      color: isWebChunk
        ? '#f8fafc'
        : LEGO2_ABS_COLORS[(i + seedOffset) % LEGO2_ABS_COLORS.length],
      isWebChunk,
      life: isHeavy ? 52 : 38,
      maxLife: isHeavy ? 52 : 38,
    });
  }
  return bricks;
}

export function stepLego2BrickParticles(
  particles: Lego2BrickParticle[],
  ts: number,
  floorY: number
): Lego2BrickParticle[] {
  const next: Lego2BrickParticle[] = [];
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const vy = p.vy + 0.65 * ts;
    const x = p.x + p.vx * ts;
    let y = p.y + vy * ts;
    let nextVy = vy;
    let nextVx = p.vx;
    let rot = p.rot + p.rotSpeed * ts;

    if (y >= floorY - p.height * 0.5) {
      y = floorY - p.height * 0.5;
      if (Math.abs(nextVy) > 2.1) {
        nextVy = -nextVy * 0.46;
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

export function drawLego2BrickParticles(
  ctx: CanvasRenderingContext2D,
  particles: Lego2BrickParticle[],
  isLowQuality = false
) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const alpha = Math.max(0, Math.min(1, p.life / Math.min(12, p.maxLife)));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = alpha;

    if (p.isWebChunk) {
      // Hexagonal white silk web cluster!
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const r = k % 2 === 0 ? 7 : 4.5;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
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
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.fillRect(-p.width / 2 + 1.2, -p.height / 2 + 1, p.width - 2.4, 2);
      }
    }
    ctx.restore();
  }
}

// ============================================================================
// World-Space Web Shots, Web Splat Bursts & Spider-Catapult Construct
// ============================================================================

export interface Lego2WebShot {
  id: number;
  ownerIsPlayer: boolean;
  startX: number;
  startY: number;
  x: number;
  y: number;
  vx: number;
  dir: number;
  radius: number;
  life: number;
  maxLife: number;
  hasHit: boolean;
}

export interface Lego2WebVisual {
  kind: 'web_splat' | 'thwip_burst' | 'swing_shockwave' | 'portal_ring';
  x: number;
  y: number;
  dir: number;
  scale: number;
  label?: string;
  color: string;
  accentColor: string;
  life: number;
  maxLife: number;
}

export interface Lego2SpiderCatapult {
  x: number;
  groundY: number;
  dir: number;
  buildProgress: number; // 0..1 brick snap-in
  stretchPull: number;   // 0..1 slingshot draw back
  life: number;
  maxLife: number;
}

export function createLego2WebVisual(
  kind: Lego2WebVisual['kind'],
  x: number,
  y: number,
  dir: number,
  options?: {
    scale?: number;
    label?: string;
    color?: string;
    accentColor?: string;
    maxLife?: number;
  }
): Lego2WebVisual {
  const maxLife = options?.maxLife ?? (kind === 'portal_ring' ? 40 : kind === 'swing_shockwave' ? 28 : 22);
  return {
    kind,
    x,
    y,
    dir: dir >= 0 ? 1 : -1,
    scale: options?.scale ?? 1,
    label: options?.label,
    color: options?.color ?? '#f8fafc',
    accentColor: options?.accentColor ?? '#38bdf8',
    life: maxLife,
    maxLife,
  };
}

export function stepLego2WebVisuals(visuals: Lego2WebVisual[], ts: number): Lego2WebVisual[] {
  const next: Lego2WebVisual[] = [];
  for (let i = 0; i < visuals.length; i++) {
    const v = visuals[i];
    const life = v.life - ts;
    if (life > 0) next.push({ ...v, life });
  }
  return next;
}

export function drawLego2WebShots(
  ctx: CanvasRenderingContext2D,
  shots: Lego2WebShot[]
) {
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    const alpha = Math.max(0.2, Math.min(1, s.life / Math.max(1, s.maxLife)));
    ctx.save();
    ctx.globalAlpha = alpha;

    // Taut silk strand from hand origin to web projectile
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(s.startX, s.startY);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();

    // Secondary zigzag web strand
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    const steps = 6;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const px = s.startX + (s.x - s.startX) * t;
      const py = s.startY + (s.y - s.startY) * t + (k % 2 === 0 ? -3.5 : 3.5) * (1 - t);
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Glowing Spider-Web Bola Head with LEGO stud core
    ctx.translate(s.x, s.y);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.restore();
  }
}

export function drawLego2WebVisuals(
  ctx: CanvasRenderingContext2D,
  visuals: Lego2WebVisual[],
  isLowQuality = false
) {
  for (let i = 0; i < visuals.length; i++) {
    const v = visuals[i];
    const p = 1 - v.life / Math.max(1, v.maxLife);
    const alpha = Math.max(0, 1 - p);

    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.globalAlpha = alpha;

    if (v.kind === 'web_splat') {
      const r = (18 + p * 54) * v.scale;
      ctx.strokeStyle = v.color;
      ctx.lineWidth = 2.4 * (1 - p * 0.5);
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 + 0.15;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      for (const ringR of [r * 0.45, r * 0.78]) {
        ctx.beginPath();
        for (let k = 0; k <= 8; k++) {
          const a = (k * Math.PI) / 4 + 0.15;
          const px = Math.cos(a) * ringR;
          const py = Math.sin(a) * ringR;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = v.accentColor;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    } else if (v.kind === 'thwip_burst') {
      const r = (22 + p * 46) * v.scale;
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        const rad = k % 2 === 0 ? r : r * 0.52;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (v.label && !isLowQuality) {
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.strokeText(v.label, 0, 0);
        ctx.fillText(v.label, 0, 0);
      }
    } else if (v.kind === 'swing_shockwave') {
      const rx = (28 + p * 98) * v.scale;
      ctx.strokeStyle = v.color;
      ctx.lineWidth = 3.2 * (1 - p * 0.6);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = v.accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.72, rx * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (v.kind === 'portal_ring') {
      const r = (36 + Math.sin(p * Math.PI) * 32) * v.scale;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, p * 4, p * 4 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (!isLowQuality) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

export function drawLego2SpiderCatapult(
  ctx: CanvasRenderingContext2D,
  catapult: Lego2SpiderCatapult | null
) {
  if (!catapult || catapult.life <= 0) return;
  const alpha = Math.max(0, Math.min(1, catapult.life / 12));
  const build = Math.max(0, Math.min(1, catapult.buildProgress));

  ctx.save();
  ctx.translate(catapult.x, catapult.groundY);
  ctx.scale(catapult.dir, 1);
  ctx.globalAlpha = alpha;

  // Baseplate
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.fillRect(-46, -12, 92, 12);
  ctx.strokeRect(-46, -12, 92, 12);

  // Twin Y-shaped Spider-LEGO Towers snapping up brick-by-brick
  const h = 112 * build;
  if (h > 4) {
    // Back leg brick stack (Red)
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-28, -12 - h, 18, h);
    ctx.strokeRect(-28, -12 - h, 18, h);
    // Front leg brick stack (Blue)
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(10, -12 - h, 18, h);
    ctx.strokeRect(10, -12 - h, 18, h);

    // Top LEGO studs on towers
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-25, -18 - h, 12, 6);
    ctx.strokeRect(-25, -18 - h, 12, 6);
    ctx.fillRect(13, -18 - h, 12, 6);
    ctx.strokeRect(13, -18 - h, 12, 6);

    // Stretched Dual Elastic Web Cables
    const pullX = -catapult.stretchPull * 64;
    const pullY = -12 - h * 0.72 + catapult.stretchPull * 18;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-19, -12 - h + 6);
    ctx.lineTo(pullX, pullY);
    ctx.lineTo(19, -12 - h + 6);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-19, -12 - h + 6);
    ctx.lineTo(pullX, pullY);
    ctx.lineTo(19, -12 - h + 6);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// Animated Spider-Man LEGO Pose, Web-Swing & Ultra-Animated Face Expressions
// ============================================================================

export type Lego2FaceMood =
  | 'calm'
  | 'blink'
  | 'stunt_cocky'
  | 'fierce'
  | 'excited'
  | 'heroic'
  | 'shocked';

export type Lego2MouthKind =
  | 'smirk'
  | 'grin'
  | 'fierce_grit'
  | 'open_gasp'
  | 'stunt_tongue'
  | 'none';

export interface Lego2FaceExpression {
  mood: Lego2FaceMood;
  leftEyeOpen: number;  // 0 = closed slit, 1 = normal, 1.45 = shocked pop
  rightEyeOpen: number; // independent for expressive winks!
  browFurrow: number;   // -1 = raised surprised, 0 = neutral, 1 = fierce V-squint
  mouthKind: Lego2MouthKind;
  lensGlow: boolean;
  spiderSenseActive: boolean;
  dizzyStarsActive: boolean;
}

export type Lego2SmearKind =
  | 'none'
  | 'web_whip'
  | 'corkscrew'
  | 'spider_drop'
  | 'slingshot_slam'
  | 'uppercut_zip'
  | 'ult_blitz';

export interface Lego2WebSwingAnchor {
  active: boolean;
  hand: 'front' | 'back' | 'both';
  anchorOffsetX: number; // relative to local (0,0) facing +X
  anchorOffsetY: number; // high negative Y overhead (e.g. -175)
  webTrailStrength: number;
}

export interface LegoMan2Pose {
  bodyX: number;
  bobY: number;
  bodyRotationRad: number; // Full stunt flips, somersaults, upside-down hang!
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
  frontArmReach: number;
  backArmReach: number;
  frontClawScale: number;
  backClawScale: number;
  showWebBrickCluster: boolean;
  smearKind: Lego2SmearKind;
  smearStrength: number;
  webSwing: Lego2WebSwingAnchor;
  face: Lego2FaceExpression;
  isWindup: boolean;
  isImpactSwing: boolean;
}

export interface LegoMan2Angles {
  head?: number;
  body?: number;
  lArm?: [number, number];
  rArm?: [number, number];
  lLeg?: [number, number];
  rLeg?: [number, number];
}

interface Lego2Keyframe {
  frame: number;
  bodyX: number;
  bobY: number;
  bodyRot: number;
  torsoPitch: number;
  squashX: number;
  squashY: number;
  headPitch: number;
  lLegAngle: number;
  rLegAngle: number;
  backArmAngle: number;
  frontArmAngle: number;
  backForearmBend: number;
  frontForearmBend: number;
  armReach: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function sampleLego2Keyframes(
  frame: number,
  keys: readonly Lego2Keyframe[]
): Lego2Keyframe {
  if (keys.length === 0) {
    return {
      frame: 0,
      bodyX: 0,
      bobY: 0,
      bodyRot: 0,
      torsoPitch: 0,
      squashX: 1,
      squashY: 1,
      headPitch: 0,
      lLegAngle: 0,
      rLegAngle: 0,
      backArmAngle: -0.2,
      frontArmAngle: 0.35,
      backForearmBend: -0.45,
      frontForearmBend: -0.45,
      armReach: 1,
    };
  }
  if (frame <= keys[0].frame) return keys[0];
  const last = keys[keys.length - 1];
  if (frame >= last.frame) return last;

  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const rawT = (frame - a.frame) / span;
      const t = easeInOutQuad(rawT);
      return {
        frame,
        bodyX: lerp(a.bodyX, b.bodyX, t),
        bobY: lerp(a.bobY, b.bobY, t),
        bodyRot: lerp(a.bodyRot, b.bodyRot, t),
        torsoPitch: lerp(a.torsoPitch, b.torsoPitch, t),
        squashX: lerp(a.squashX, b.squashX, t),
        squashY: lerp(a.squashY, b.squashY, t),
        headPitch: lerp(a.headPitch, b.headPitch, t),
        lLegAngle: lerp(a.lLegAngle, b.lLegAngle, t),
        rLegAngle: lerp(a.rLegAngle, b.rLegAngle, t),
        backArmAngle: lerp(a.backArmAngle, b.backArmAngle, t),
        frontArmAngle: lerp(a.frontArmAngle, b.frontArmAngle, t),
        backForearmBend: lerp(a.backForearmBend, b.backForearmBend, t),
        frontForearmBend: lerp(a.frontForearmBend, b.frontForearmBend, t),
        armReach: lerp(a.armReach, b.armReach, t),
      };
    }
  }
  return last;
}

// Punch 1: Web-Zip 360° Front-Tuck Flip Kick!
const LEGO2_PUNCH_1_KEYS: readonly Lego2Keyframe[] = [
  { frame: 0, bodyX: 0, bobY: 0, bodyRot: 0, torsoPitch: 0.1, squashX: 1.08, squashY: 0.92, headPitch: -0.2, lLegAngle: -0.2, rLegAngle: 0.2, backArmAngle: -0.4, frontArmAngle: 2.35, backForearmBend: -0.6, frontForearmBend: -0.15, armReach: 1.1 },
  { frame: 5, bodyX: 10, bobY: -36, bodyRot: Math.PI * 0.85, torsoPitch: 0.35, squashX: 0.92, squashY: 1.08, headPitch: 0.25, lLegAngle: 0.9, rLegAngle: 0.75, backArmAngle: -1.1, frontArmAngle: 2.6, backForearmBend: -0.9, frontForearmBend: -0.2, armReach: 1.15 },
  { frame: 9, bodyX: 20, bobY: -44, bodyRot: Math.PI * 1.85, torsoPitch: 0.22, squashX: 1.05, squashY: 0.96, headPitch: -0.05, lLegAngle: -0.4, rLegAngle: 1.55, backArmAngle: -1.35, frontArmAngle: 1.55, backForearmBend: -0.5, frontForearmBend: -0.1, armReach: 1.32 },
  { frame: 14, bodyX: 24, bobY: -18, bodyRot: Math.PI * 2, torsoPitch: 0.28, squashX: 1.12, squashY: 0.88, headPitch: 0.08, lLegAngle: -0.55, rLegAngle: 1.38, backArmAngle: -0.9, frontArmAngle: 1.42, backForearmBend: -0.5, frontForearmBend: -0.1, armReach: 1.24 },
  { frame: 20, bodyX: 6, bobY: 0, bodyRot: Math.PI * 2, torsoPitch: 0.04, squashX: 1.0, squashY: 1.0, headPitch: 0, lLegAngle: -0.15, rLegAngle: 0.18, backArmAngle: -0.28, frontArmAngle: 0.38, backForearmBend: -0.48, frontForearmBend: -0.48, armReach: 1.0 },
];

// Punch 2: Pendulum Corkscrew Spin-Kick!
const LEGO2_PUNCH_2_KEYS: readonly Lego2Keyframe[] = [
  { frame: 0, bodyX: -4, bobY: -8, bodyRot: -0.2, torsoPitch: -0.15, squashX: 1.05, squashY: 0.95, headPitch: -0.22, lLegAngle: 0.3, rLegAngle: -0.2, backArmAngle: 2.4, frontArmAngle: 0.3, backForearmBend: -0.2, frontForearmBend: -0.6, armReach: 1.05 },
  { frame: 6, bodyX: 14, bobY: -42, bodyRot: -Math.PI * 0.65, torsoPitch: 0.25, squashX: 0.9, squashY: 1.1, headPitch: 0.1, lLegAngle: 1.1, rLegAngle: -0.6, backArmAngle: 2.55, frontArmAngle: -0.8, backForearmBend: -0.2, frontForearmBend: -0.7, armReach: 1.18 },
  { frame: 11, bodyX: 28, bobY: -34, bodyRot: 0.35, torsoPitch: 0.42, squashX: 1.14, squashY: 0.88, headPitch: -0.12, lLegAngle: -0.7, rLegAngle: 1.65, backArmAngle: -1.45, frontArmAngle: 1.62, backForearmBend: -0.3, frontForearmBend: -0.05, armReach: 1.38 },
  { frame: 17, bodyX: 18, bobY: -12, bodyRot: 0.12, torsoPitch: 0.16, squashX: 1.04, squashY: 0.96, headPitch: 0, lLegAngle: -0.35, rLegAngle: 0.85, backArmAngle: -0.7, frontArmAngle: 0.8, backForearmBend: -0.45, frontForearmBend: -0.4, armReach: 1.1 },
  { frame: 22, bodyX: 4, bobY: 0, bodyRot: 0, torsoPitch: 0.04, squashX: 1.0, squashY: 1.0, headPitch: 0, lLegAngle: -0.14, rLegAngle: 0.16, backArmAngle: -0.28, frontArmAngle: 0.38, backForearmBend: -0.48, frontForearmBend: -0.48, armReach: 1.0 },
];

// Punch 3: Upside-Down Spider-Hang -> Diving Dropkick!
const LEGO2_PUNCH_3_KEYS: readonly Lego2Keyframe[] = [
  { frame: 0, bodyX: -6, bobY: -14, bodyRot: 0.15, torsoPitch: -0.2, squashX: 0.95, squashY: 1.06, headPitch: -0.25, lLegAngle: 0.45, rLegAngle: 0.45, backArmAngle: 2.65, frontArmAngle: 2.45, backForearmBend: -0.1, frontForearmBend: -0.1, armReach: 1.15 },
  { frame: 6, bodyX: 4, bobY: -56, bodyRot: Math.PI, torsoPitch: 0.05, squashX: 0.94, squashY: 1.08, headPitch: -0.1, lLegAngle: 0.6, rLegAngle: -0.5, backArmAngle: 2.8, frontArmAngle: 0.45, backForearmBend: -0.1, frontForearmBend: -0.8, armReach: 1.2 },
  { frame: 12, bodyX: 28, bobY: -32, bodyRot: 0.55, torsoPitch: 0.48, squashX: 1.15, squashY: 0.86, headPitch: -0.18, lLegAngle: 1.35, rLegAngle: 1.65, backArmAngle: -1.6, frontArmAngle: 1.35, backForearmBend: -0.35, frontForearmBend: -0.2, armReach: 1.34 },
  { frame: 19, bodyX: 16, bobY: -8, bodyRot: 0.14, torsoPitch: 0.18, squashX: 1.06, squashY: 0.94, headPitch: 0.04, lLegAngle: -0.2, rLegAngle: 0.4, backArmAngle: -0.5, frontArmAngle: 0.65, backForearmBend: -0.45, frontForearmBend: -0.45, armReach: 1.06 },
  { frame: 24, bodyX: 2, bobY: 0, bodyRot: 0, torsoPitch: 0.04, squashX: 1.0, squashY: 1.0, headPitch: 0, lLegAngle: -0.14, rLegAngle: 0.16, backArmAngle: -0.28, frontArmAngle: 0.38, backForearmBend: -0.48, frontForearmBend: -0.48, armReach: 1.0 },
];

// Punch 4: Twin-Web Slingshot Double Backflip Brick-Web Slam!
const LEGO2_PUNCH_4_KEYS: readonly Lego2Keyframe[] = [
  { frame: 0, bodyX: -8, bobY: -10, bodyRot: -0.25, torsoPitch: -0.28, squashX: 1.08, squashY: 0.92, headPitch: -0.3, lLegAngle: 0.5, rLegAngle: -0.3, backArmAngle: 2.5, frontArmAngle: 2.5, backForearmBend: -0.15, frontForearmBend: -0.15, armReach: 1.15 },
  { frame: 7, bodyX: -2, bobY: -70, bodyRot: -Math.PI * 1.4, torsoPitch: 0.2, squashX: 0.88, squashY: 1.14, headPitch: 0.2, lLegAngle: 1.0, rLegAngle: 1.0, backArmAngle: 2.75, frontArmAngle: 2.75, backForearmBend: -0.2, frontForearmBend: -0.2, armReach: 1.2 },
  { frame: 14, bodyX: 26, bobY: -28, bodyRot: -Math.PI * 2, torsoPitch: 0.68, squashX: 1.2, squashY: 0.82, headPitch: 0.18, lLegAngle: -0.6, rLegAngle: 0.72, backArmAngle: 1.28, frontArmAngle: 1.38, backForearmBend: -0.1, frontForearmBend: -0.1, armReach: 1.45 },
  { frame: 22, bodyX: 18, bobY: 4, bodyRot: -Math.PI * 2, torsoPitch: 0.45, squashX: 1.16, squashY: 0.86, headPitch: 0.1, lLegAngle: -0.45, rLegAngle: 0.55, backArmAngle: 1.0, frontArmAngle: 1.15, backForearmBend: -0.25, frontForearmBend: -0.25, armReach: 1.22 },
  { frame: 29, bodyX: 2, bobY: 0, bodyRot: -Math.PI * 2, torsoPitch: 0.04, squashX: 1.0, squashY: 1.0, headPitch: 0, lLegAngle: -0.14, rLegAngle: 0.16, backArmAngle: -0.28, frontArmAngle: 0.38, backForearmBend: -0.48, frontForearmBend: -0.48, armReach: 1.0 },
];

// Uppercut: Web-Zip Skyrocket Barrel Roll!
const LEGO2_UPPERCUT_KEYS: readonly Lego2Keyframe[] = [
  { frame: 0, bodyX: -4, bobY: 6, bodyRot: 0, torsoPitch: 0.22, squashX: 1.16, squashY: 0.84, headPitch: -0.25, lLegAngle: 0.42, rLegAngle: -0.35, backArmAngle: 2.4, frontArmAngle: -0.55, backForearmBend: -0.2, frontForearmBend: -0.8, armReach: 1.05 },
  { frame: 6, bodyX: 10, bobY: -36, bodyRot: -Math.PI * 0.7, torsoPitch: -0.18, squashX: 0.9, squashY: 1.12, headPitch: -0.25, lLegAngle: -0.5, rLegAngle: 0.85, backArmAngle: 2.65, frontArmAngle: 2.45, backForearmBend: -0.15, frontForearmBend: -0.12, armReach: 1.25 },
  { frame: 11, bodyX: 18, bobY: -62, bodyRot: -Math.PI * 1.9, torsoPitch: -0.28, squashX: 0.92, squashY: 1.14, headPitch: -0.28, lLegAngle: -0.45, rLegAngle: 0.95, backArmAngle: -1.1, frontArmAngle: 2.85, backForearmBend: -0.35, frontForearmBend: -0.05, armReach: 1.4 },
  { frame: 18, bodyX: 10, bobY: -22, bodyRot: -Math.PI * 2, torsoPitch: -0.08, squashX: 1.02, squashY: 0.98, headPitch: -0.05, lLegAngle: -0.2, rLegAngle: 0.3, backArmAngle: -0.4, frontArmAngle: 1.8, backForearmBend: -0.4, frontForearmBend: -0.3, armReach: 1.12 },
  { frame: 24, bodyX: 2, bobY: 0, bodyRot: -Math.PI * 2, torsoPitch: 0.04, squashX: 1.0, squashY: 1.0, headPitch: 0, lLegAngle: -0.14, rLegAngle: 0.16, backArmAngle: -0.28, frontArmAngle: 0.38, backForearmBend: -0.48, frontForearmBend: -0.48, armReach: 1.0 },
];

export function computeLegoMan2Pose(
  frame: number,
  state: string,
  angles: LegoMan2Angles
): LegoMan2Pose {
  const isHit = state === 'hit' || state === 'stunned';
  const isPunch1 = state === 'punch_1';
  const isPunch2 = state === 'punch_2';
  const isPunch3 = state === 'punch_3';
  const isPunch4 = state === 'punch_4';
  const isUppercut = state === 'uppercut';
  const isFarWeb = state === 'far_m1_legoman2';
  const isUlt1 = state === 'lego2_ult1_webblitz';
  const isUlt2 = state === 'lego2_ult2_webslam';
  const isUlt3 = state === 'lego2_ult3_spidermech';
  const isUlt4 = state === 'lego2_ult4_multiverse';

  const idleBreath = Math.sin(frame * 0.09);
  const idleSway = Math.cos(frame * 0.06);

  // Natural idle periodic blinking + subtle head cockiness
  const blinkCycle = frame % 96;
  const isBlinking = blinkCycle >= 90 && blinkCycle <= 94;

  let bodyX = 0;
  let bobY = idleBreath * 2.2;
  let bodyRotationRad = 0;
  let torsoPitch = 0.04 + idleSway * 0.03;
  let torsoSquashX = 1;
  let torsoSquashY = 1;
  let headPitch = ((angles.head ?? 0) * Math.PI) / 180 + Math.sin(frame * 0.05) * 0.04;
  let lLegAngle = -0.14;
  let rLegAngle = 0.18;
  let backArmAngle = -0.32 + idleBreath * 0.07;
  let frontArmAngle = 0.45 - idleBreath * 0.07;
  let backForearmBend = -0.55;
  let frontForearmBend = -0.58;
  let frontArmReach = 1;
  let backArmReach = 1;
  let frontClawScale = 1.02;
  let backClawScale = 1.02;
  let showWebBrickCluster = false;
  let smearKind: Lego2SmearKind = 'none';
  let smearStrength = 0;
  let isWindup = false;
  let isImpactSwing = false;

  const webSwing: Lego2WebSwingAnchor = {
    active: false,
    hand: 'front',
    anchorOffsetX: 64,
    anchorOffsetY: -188,
    webTrailStrength: 0,
  };

  const face: Lego2FaceExpression = {
    mood: isBlinking ? 'blink' : 'calm',
    leftEyeOpen: isBlinking ? 0.12 : 1.0,
    rightEyeOpen: isBlinking ? 0.12 : 1.0,
    browFurrow: 0.15,
    mouthKind: 'smirk',
    lensGlow: false,
    spiderSenseActive: false,
    dizzyStarsActive: false,
  };

  const applySampled = (k: Lego2Keyframe) => {
    bodyX = k.bodyX;
    bobY = k.bobY;
    bodyRotationRad = k.bodyRot;
    torsoPitch = k.torsoPitch;
    torsoSquashX = k.squashX;
    torsoSquashY = k.squashY;
    headPitch = k.headPitch;
    lLegAngle = k.lLegAngle;
    rLegAngle = k.rLegAngle;
    backArmAngle = k.backArmAngle;
    frontArmAngle = k.frontArmAngle;
    backForearmBend = k.backForearmBend;
    frontForearmBend = k.frontForearmBend;
    frontArmReach = k.armReach;
    backArmReach = k.armReach;
  };

  if (state === 'run') {
    const stride = Math.sin(frame * 0.28);
    torsoPitch = 0.24 + Math.abs(stride) * 0.06;
    bobY = -Math.abs(stride) * 6;
    lLegAngle = stride * 0.65;
    rLegAngle = -stride * 0.65;
    backArmAngle = -stride * 0.7;
    frontArmAngle = stride * 0.7;
    backForearmBend = -0.58;
    frontForearmBend = -0.58;
    face.mood = 'excited';
    face.leftEyeOpen = 1.12;
    face.rightEyeOpen = 1.12;
    face.browFurrow = 0.25;
    face.mouthKind = 'grin';
  } else if (state === 'dash') {
    // Web-Swing Vault Dash: fires a diagonal ceiling web and front-flips forward!
    const t = Math.min(1, frame / 10);
    bodyX = 8;
    bobY = -Math.sin(t * Math.PI) * 34;
    bodyRotationRad = t * Math.PI * 2;
    torsoPitch = 0.34;
    torsoSquashX = 1.06;
    torsoSquashY = 0.94;
    headPitch = -0.15;
    lLegAngle = 0.72;
    rLegAngle = -0.55;
    backArmAngle = -0.8;
    frontArmAngle = 2.45;
    frontForearmBend = -0.15;
    frontArmReach = 1.18;
    webSwing.active = true;
    webSwing.hand = 'front';
    webSwing.anchorOffsetX = 95;
    webSwing.anchorOffsetY = -195;
    webSwing.webTrailStrength = 0.85;
    face.mood = 'excited';
    face.leftEyeOpen = 0.85;
    face.rightEyeOpen = 0.28; // Cocky mid-air wink during web dash!
    face.browFurrow = 0.1;
    face.mouthKind = 'grin';
    face.spiderSenseActive = true;
  } else if (isPunch1) {
    applySampled(sampleLego2Keyframes(frame, LEGO2_PUNCH_1_KEYS));
    isWindup = frame < 8;
    isImpactSwing = frame >= 8 && frame <= 16;
    webSwing.active = frame <= 16;
    webSwing.hand = 'front';
    webSwing.anchorOffsetX = 68 - frame * 2;
    webSwing.anchorOffsetY = -192;
    webSwing.webTrailStrength = 0.9;
    if (isWindup) {
      face.mood = 'stunt_cocky';
      face.leftEyeOpen = 1.1;
      face.rightEyeOpen = 0.22; // Wink during flip takeoff!
      face.browFurrow = 0.2;
      face.mouthKind = 'grin';
    } else {
      face.mood = 'fierce';
      face.leftEyeOpen = 0.72;
      face.rightEyeOpen = 0.72;
      face.browFurrow = 0.88;
      face.mouthKind = 'fierce_grit';
    }
    if (isImpactSwing) {
      smearKind = 'web_whip';
      smearStrength = Math.max(0, 1 - Math.abs(frame - 11) / 5);
    }
  } else if (isPunch2) {
    applySampled(sampleLego2Keyframes(frame, LEGO2_PUNCH_2_KEYS));
    isWindup = frame < 9;
    isImpactSwing = frame >= 9 && frame <= 18;
    webSwing.active = frame <= 18;
    webSwing.hand = 'back';
    webSwing.anchorOffsetX = 52;
    webSwing.anchorOffsetY = -196;
    webSwing.webTrailStrength = 0.95;
    if (isWindup) {
      face.mood = 'excited';
      face.leftEyeOpen = 1.18;
      face.rightEyeOpen = 1.18;
      face.browFurrow = -0.15;
      face.mouthKind = 'grin';
    } else {
      face.mood = 'fierce';
      face.leftEyeOpen = 0.68;
      face.rightEyeOpen = 0.85;
      face.browFurrow = 0.92;
      face.mouthKind = 'fierce_grit';
    }
    if (isImpactSwing) {
      smearKind = 'corkscrew';
      smearStrength = Math.max(0, 1 - Math.abs(frame - 12) / 6);
    }
  } else if (isPunch3) {
    applySampled(sampleLego2Keyframes(frame, LEGO2_PUNCH_3_KEYS));
    isWindup = frame < 11;
    isImpactSwing = frame >= 11 && frame <= 20;
    webSwing.active = frame <= 20;
    webSwing.hand = 'back';
    webSwing.anchorOffsetX = 12;
    webSwing.anchorOffsetY = -205;
    webSwing.webTrailStrength = 1.0;
    if (frame >= 4 && frame <= 10) {
      // Hanging upside-down cocky wink!
      face.mood = 'stunt_cocky';
      face.leftEyeOpen = 0.2;
      face.rightEyeOpen = 1.15;
      face.browFurrow = 0.1;
      face.mouthKind = 'stunt_tongue';
      face.spiderSenseActive = true;
    } else {
      face.mood = 'fierce';
      face.leftEyeOpen = 0.65;
      face.rightEyeOpen = 0.65;
      face.browFurrow = 0.95;
      face.mouthKind = 'fierce_grit';
    }
    if (isImpactSwing) {
      smearKind = 'spider_drop';
      smearStrength = Math.max(0, 1 - Math.abs(frame - 13) / 6);
    }
  } else if (isPunch4) {
    applySampled(sampleLego2Keyframes(frame, LEGO2_PUNCH_4_KEYS));
    isWindup = frame < 12;
    isImpactSwing = frame >= 12 && frame <= 24;
    showWebBrickCluster = frame >= 5 && frame <= 20;
    webSwing.active = frame <= 22;
    webSwing.hand = 'both';
    webSwing.anchorOffsetX = 42;
    webSwing.anchorOffsetY = -215;
    webSwing.webTrailStrength = 1.0;
    frontClawScale = 1.24;
    backClawScale = 1.24;
    if (isWindup) {
      face.mood = 'excited';
      face.leftEyeOpen = 1.25;
      face.rightEyeOpen = 1.25;
      face.browFurrow = -0.25;
      face.mouthKind = 'grin';
      face.spiderSenseActive = true;
    } else {
      face.mood = 'heroic';
      face.leftEyeOpen = 0.72;
      face.rightEyeOpen = 0.72;
      face.browFurrow = 1.0;
      face.mouthKind = 'fierce_grit';
      face.lensGlow = true;
    }
    if (isImpactSwing) {
      smearKind = 'slingshot_slam';
      smearStrength = Math.max(0, 1 - Math.abs(frame - 15) / 7);
    }
  } else if (isUppercut) {
    applySampled(sampleLego2Keyframes(frame, LEGO2_UPPERCUT_KEYS));
    isWindup = frame < 9;
    isImpactSwing = frame >= 9 && frame <= 20;
    webSwing.active = frame <= 19;
    webSwing.hand = 'front';
    webSwing.anchorOffsetX = 28;
    webSwing.anchorOffsetY = -215;
    webSwing.webTrailStrength = 0.95;
    face.mood = isWindup ? 'stunt_cocky' : 'heroic';
    face.leftEyeOpen = isWindup ? 1.15 : 0.75;
    face.rightEyeOpen = isWindup ? 0.25 : 0.75;
    face.browFurrow = isWindup ? 0.15 : 0.9;
    face.mouthKind = isWindup ? 'grin' : 'fierce_grit';
    face.spiderSenseActive = true;
    if (isImpactSwing) {
      smearKind = 'uppercut_zip';
      smearStrength = Math.max(0, 1 - Math.abs(frame - 12) / 6);
    }
  } else if (isFarWeb) {
    // Leaps off a web-anchor firing twin wrist web-lines forward!
    const t = Math.min(1, frame / 14);
    bodyX = 12;
    bobY = -28 - Math.sin(t * Math.PI) * 18;
    bodyRotationRad = Math.sin(t * Math.PI) * 0.35;
    torsoPitch = 0.38;
    frontArmAngle = 1.65;
    backArmAngle = 2.45;
    frontForearmBend = -0.05;
    backForearmBend = -0.15;
    frontArmReach = 1.32;
    webSwing.active = true;
    webSwing.hand = 'back';
    webSwing.anchorOffsetX = -32;
    webSwing.anchorOffsetY = -195;
    webSwing.webTrailStrength = 0.85;
    face.mood = 'stunt_cocky';
    face.leftEyeOpen = 1.12;
    face.rightEyeOpen = 0.22;
    face.browFurrow = 0.35;
    face.mouthKind = 'grin';
    face.spiderSenseActive = true;
  } else if (isUlt1) {
    // 5-beat Web-Swing Acrobatic Blitz around the sky!
    const beat = (frame % 16) / 16;
    const flipDir = Math.floor(frame / 16) % 2 === 0 ? 1 : -1;
    bobY = -42 - Math.abs(Math.sin(frame * 0.24)) * 32;
    bodyX = Math.sin(frame * 0.32) * 18;
    bodyRotationRad = flipDir * easeOutCubic(beat) * Math.PI * 2;
    torsoPitch = 0.36;
    lLegAngle = 0.95;
    rLegAngle = -0.65;
    frontArmAngle = 2.35;
    backArmAngle = 1.45;
    frontArmReach = 1.28;
    webSwing.active = true;
    webSwing.hand = flipDir > 0 ? 'front' : 'back';
    webSwing.anchorOffsetX = flipDir * 58;
    webSwing.anchorOffsetY = -210;
    webSwing.webTrailStrength = 1.0;
    smearKind = 'ult_blitz';
    smearStrength = 0.9;
    isImpactSwing = true;
    face.mood = 'heroic';
    face.leftEyeOpen = beat < 0.3 ? 0.22 : 0.78;
    face.rightEyeOpen = 0.82;
    face.browFurrow = 0.95;
    face.mouthKind = 'grin';
    face.lensGlow = true;
    face.spiderSenseActive = true;
  } else if (isUlt2) {
    // Ceiling-Anchor Pile-Driver Slam
    if (frame < 34) {
      // Swinging upside-down & coiling twin ceiling webs
      bobY = -64 - Math.sin(frame * 0.2) * 10;
      bodyRotationRad = Math.PI + Math.sin(frame * 0.25) * 0.22;
      frontArmAngle = 2.55;
      backArmAngle = 2.55;
      lLegAngle = 0.65;
      rLegAngle = -0.45;
      webSwing.active = true;
      webSwing.hand = 'both';
      webSwing.anchorOffsetX = 12;
      webSwing.anchorOffsetY = -215;
      webSwing.webTrailStrength = 0.8;
      face.mood = 'stunt_cocky';
      face.leftEyeOpen = 0.22;
      face.rightEyeOpen = 1.2;
      face.mouthKind = 'stunt_tongue';
      face.spiderSenseActive = true;
    } else {
      // Diving Web-Slingshot Piledriver!
      const diveT = Math.min(1, (frame - 34) / 14);
      bobY = lerp(-64, 4, easeOutCubic(diveT));
      bodyRotationRad = 0.55 * (1 - diveT);
      torsoPitch = 0.65;
      frontArmAngle = 1.35;
      backArmAngle = 1.3;
      frontArmReach = 1.35;
      showWebBrickCluster = true;
      webSwing.active = diveT < 0.85;
      webSwing.hand = 'both';
      webSwing.anchorOffsetX = -30;
      webSwing.anchorOffsetY = -215;
      webSwing.webTrailStrength = 1.0;
      smearKind = 'slingshot_slam';
      smearStrength = 1.0;
      isImpactSwing = true;
      face.mood = 'heroic';
      face.leftEyeOpen = 0.7;
      face.rightEyeOpen = 0.7;
      face.browFurrow = 1.0;
      face.mouthKind = 'fierce_grit';
      face.lensGlow = true;
    }
  } else if (isUlt3) {
    // Master Builder LEGO Spider-Catapult Launch!
    if (frame < 36) {
      // Directing bricks + leaning way back in catapult elastic tension
      const pull = Math.min(1, frame / 32);
      bodyX = -16 * pull;
      bobY = -22 - pull * 16;
      torsoPitch = -0.35 * pull;
      frontArmAngle = 2.1;
      backArmAngle = -0.8;
      lLegAngle = 0.5;
      rLegAngle = 0.35;
      webSwing.active = true;
      webSwing.hand = 'front';
      webSwing.anchorOffsetX = 90;
      webSwing.anchorOffsetY = -175;
      webSwing.webTrailStrength = 0.6;
      face.mood = 'excited';
      face.leftEyeOpen = 1.3;
      face.rightEyeOpen = 1.3;
      face.browFurrow = -0.25;
      face.mouthKind = 'grin';
      face.spiderSenseActive = true;
    } else {
      // Supersonic web-catapult spinning cannonball launch!
      bodyX = 24;
      bobY = -36;
      bodyRotationRad = (frame - 36) * 0.55;
      torsoPitch = 0.5;
      frontArmAngle = 1.55;
      backArmAngle = -1.3;
      frontArmReach = 1.35;
      smearKind = 'corkscrew';
      smearStrength = 1.0;
      isImpactSwing = true;
      face.mood = 'heroic';
      face.leftEyeOpen = 0.75;
      face.rightEyeOpen = 0.75;
      face.browFurrow = 1.0;
      face.mouthKind = 'fierce_grit';
      face.lensGlow = true;
    }
  } else if (isUlt4) {
    // Spider-Verse Portal Multi-Anchor Finale
    const phase = frame % 20;
    bobY = -52 - Math.sin(frame * 0.22) * 18;
    bodyRotationRad = frame * 0.28;
    torsoPitch = 0.32;
    frontArmAngle = 2.45;
    backArmAngle = 2.15;
    frontArmReach = 1.3;
    showWebBrickCluster = frame >= 36;
    webSwing.active = true;
    webSwing.hand = phase < 10 ? 'front' : 'back';
    webSwing.anchorOffsetX = phase < 10 ? 74 : -58;
    webSwing.anchorOffsetY = -220;
    webSwing.webTrailStrength = 1.0;
    smearKind = 'ult_blitz';
    smearStrength = 1.0;
    isImpactSwing = true;
    face.mood = 'heroic';
    face.leftEyeOpen = 0.82;
    face.rightEyeOpen = 0.82;
    face.browFurrow = 0.95;
    face.mouthKind = 'grin';
    face.lensGlow = true;
    face.spiderSenseActive = true;
  } else if (isHit) {
    bodyX = -5;
    torsoPitch = -0.36;
    torsoSquashX = 0.92;
    torsoSquashY = 1.08;
    headPitch = -0.26;
    frontArmAngle = -1.9;
    backArmAngle = -1.65;
    frontForearmBend = -0.35;
    backForearmBend = -0.35;
    lLegAngle = 0.28;
    rLegAngle = -0.22;
    face.mood = 'shocked';
    face.leftEyeOpen = 1.48;
    face.rightEyeOpen = 1.48;
    face.browFurrow = -0.75;
    face.mouthKind = 'open_gasp';
    face.dizzyStarsActive = true;
  }

  return {
    bodyX,
    bobY,
    bodyRotationRad,
    torsoPitch,
    torsoSquashX,
    torsoSquashY,
    headPitch,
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
    showWebBrickCluster,
    smearKind,
    smearStrength: Math.max(0, Math.min(1, smearStrength)),
    webSwing,
    face,
    isWindup,
    isImpactSwing,
  };
}

// ============================================================================
// Detailed Spider-Man LEGO Minifigure Part Renderers
// ============================================================================

function drawSpiderLegoArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  armAngle: number,
  forearmBend: number,
  reachScale: number,
  clawScale: number,
  isFront: boolean,
  isLowQuality: boolean
): { clawX: number; clawY: number } {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(-armAngle);
  ctx.scale(1, reachScale);

  // Classic Spider-Man LEGO Arm: Red upper shoulder + Blue lower sleeve + Red gloved C-claw!
  const upperRed = isFront ? '#ef4444' : '#b91c1c';
  const foreBlue = isFront ? '#2563eb' : '#1d4ed8';

  ctx.fillStyle = upperRed;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.roundRect(-6.5, -5, 13, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Elbow + Forearm (Blue Spider Suit Sleeve + Red cuff)
  ctx.translate(0, 17);
  ctx.rotate(forearmBend);
  ctx.fillStyle = foreBlue;
  ctx.beginPath();
  ctx.roundRect(-6, -2, 12, 19, 4.5);
  ctx.fill();
  ctx.stroke();

  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.fillRect(-3.8, 0, 3, 14);
  }

  // Silver / Cyan LEGO Stud Web-Shooter Bracelet!
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-5.2, 13, 10.4, 5.5);
  ctx.strokeRect(-5.2, 13, 10.4, 5.5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-2.2, 14.2, 4.4, 3);

  // Red Gloved C-Shaped LEGO Claw Hand
  ctx.translate(0, 26);
  ctx.rotate(0.18);
  ctx.scale(clawScale, clawScale);

  ctx.fillStyle = isFront ? '#dc2626' : '#991b1b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0.52, Math.PI * 2 - 0.52, false);
  ctx.arc(0, 0, 4.8, Math.PI * 2 - 0.52, 0.52, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!isLowQuality) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, 7.2, Math.PI * 0.85, Math.PI * 1.45);
    ctx.stroke();
  }

  ctx.restore();

  // Approximate claw offset in parent torso coordinates for web attachment!
  const upperLen = 17 * reachScale;
  const foreLen = 26 * reachScale;
  const a1 = -armAngle;
  const a2 = a1 + forearmBend;
  const ex = shoulderX - Math.sin(a1) * upperLen;
  const ey = shoulderY + Math.cos(a1) * upperLen;
  const clawX = ex - Math.sin(a2) * foreLen;
  const clawY = ey + Math.cos(a2) * foreLen;
  return { clawX, clawY };
}

function drawSpiderLegoLeg(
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

  const legBlue = isFront ? '#2563eb' : '#1d4ed8';
  const bootRed = isFront ? '#dc2626' : '#991b1b';

  // Blue Spider-Man Brick Thigh
  ctx.fillStyle = legBlue;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-8.5, 0, 17, 24, 2);
  ctx.fill();
  ctx.stroke();

  // Red Spider-Man Brick Lower Boot + Foot
  ctx.fillStyle = bootRed;
  ctx.beginPath();
  ctx.roundRect(-8.5, 23, 17, 11, 1.5);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(-8.5, 32, 23, 12, 2);
  ctx.fill();
  ctx.stroke();

  // Thin boot web stripe
  if (!isLowQuality) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-8, 28);
    ctx.lineTo(8, 28);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.fillRect(-6, 3, 4, 18);
    ctx.fillRect(6, 33.5, 6, 2);
  }

  ctx.restore();
}

function drawAnimatedSpiderLegoHead(
  ctx: CanvasRenderingContext2D,
  headPitch: number,
  face: Lego2FaceExpression,
  frame: number,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(0, -42);
  ctx.rotate(headPitch);

  // Red neck peg
  ctx.fillStyle = '#991b1b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-6.5, -6, 13, 7);
  ctx.strokeRect(-6.5, -6, 13, 7);

  // Iconic Cylindrical LEGO Head in Spider-Man Crimson Mask
  const headGrad = ctx.createLinearGradient(-15, -36, 15, -6);
  headGrad.addColorStop(0, '#991b1b');
  headGrad.addColorStop(0.35, '#dc2626');
  headGrad.addColorStop(0.72, '#ef4444');
  headGrad.addColorStop(1, '#b91c1c');
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(-15, -36, 30, 30, 7);
  ctx.fill();
  ctx.stroke();

  // Top cylindrical Red LEGO Stud
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.roundRect(-8, -44, 16, 8.5, 2.2);
  ctx.fill();
  ctx.stroke();

  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.fillRect(-5, -42.5, 4, 5.5);
    ctx.fillStyle = 'rgba(254, 202, 202, 0.34)';
    ctx.fillRect(-11, -33, 4.2, 23);
  }

  // Printed Spider-Man Mask Webbing Lines radiating across the cylindrical mask!
  const maskCenterX = 3.5;
  const maskCenterY = -21;
  ctx.save();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.68)';
  ctx.lineWidth = 1.05;
  for (const ang of [-2.4, -1.75, -1.1, -0.45, 0.45, 1.15, 2.25]) {
    ctx.beginPath();
    ctx.moveTo(maskCenterX, maskCenterY);
    ctx.lineTo(maskCenterX + Math.cos(ang) * 14, maskCenterY + Math.sin(ang) * 13);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(maskCenterX, maskCenterY, 9.5, -Math.PI * 0.85, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();

  // Ultra-Animated Expressive Spider-Man Lenses (Both Eyes Clearly Visible in 3/4 View!)
  const drawSpiderLens = (
    cx: number,
    cy: number,
    openScale: number,
    sideSign: -1 | 1,
    browTilt: number
  ) => {
    ctx.save();
    ctx.translate(cx, cy);

    if (face.mood === 'shocked') {
      // Hilarious wide cartoon popped O_O Spider-Lenses!
      const radX = 4.9;
      const radY = 6.2;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(0, -1, radX + 1.8, radY + 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, -1, radX, radY, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny comic shocked inner ring / dot
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, -1, 2.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (openScale <= 0.28) {
      // Crisp animated blink / playful wink curved slit!
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (face.mood === 'stunt_cocky') {
        // Playful upward wink arc "^"
        ctx.arc(0, 1.5, 4.6, Math.PI * 1.15, Math.PI * 1.85);
      } else {
        // Blink downward curve
        ctx.arc(0, -1.5, 4.4, 0.25, Math.PI - 0.25);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Standard / Fierce / Heroic / Excited Spider-Man Angular Expressive Lens!
    const w = sideSign === 1 ? 6.2 : 5.4;
    const h = 4.6 * openScale;
    const tilt = sideSign * -0.26 * (1 + browTilt * 0.9);
    ctx.rotate(tilt);

    // Bold Black Spider-Eye Rim
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-w * 0.95, h * 0.45);
    ctx.quadraticCurveTo(0, -h * 1.35, w * 1.05, -h * 0.55);
    ctx.quadraticCurveTo(w * 0.55, h * 0.95, -w * 0.95, h * 0.45);
    ctx.closePath();
    ctx.fill();

    // Crisp White Inner Lens (glows cyan-white on Heroic Ultimates!)
    if (face.lensGlow && !isLowQuality) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = face.lensGlow ? '#e0f2fe' : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-w * 0.65, h * 0.24);
    ctx.quadraticCurveTo(0, -h * 0.85, w * 0.72, -h * 0.34);
    ctx.quadraticCurveTo(w * 0.35, h * 0.58, -w * 0.65, h * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Tiny gleam highlight
    if (!isLowQuality && openScale > 0.6) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.22, -h * 0.2, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  // Back eye (left) & Front eye (right) positioned cleanly on 3/4 LEGO face
  drawSpiderLens(maskCenterX - 5.2, -23.5, face.leftEyeOpen, -1, face.browFurrow);
  drawSpiderLens(maskCenterX + 5.8, -23.5, face.rightEyeOpen, 1, face.browFurrow);

  // Expressive Comic Mask Mouth / Jaw Outline beneath lenses
  ctx.save();
  ctx.strokeStyle = '#0f172a';
  ctx.lineCap = 'round';
  if (face.mouthKind === 'grin') {
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(maskCenterX - 4.5, -13.5);
    ctx.quadraticCurveTo(maskCenterX + 1, -11.5, maskCenterX + 6.5, -14);
    ctx.quadraticCurveTo(maskCenterX + 1, -8.5, maskCenterX - 4.5, -13.5);
    ctx.fill();
    ctx.stroke();
  } else if (face.mouthKind === 'stunt_tongue') {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(maskCenterX + 1, -13, 3.8, 0.1, Math.PI - 0.1);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(maskCenterX + 2.2, -10.4, 2.2, 1.8, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (face.mouthKind === 'fierce_grit') {
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(maskCenterX - 3.8, -14.5, 9.6, 3.8, 1.5);
    ctx.fill();
    ctx.stroke();
  } else if (face.mouthKind === 'open_gasp') {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(maskCenterX + 0.8, -12.2, 3.3, 4.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (face.mouthKind === 'smirk') {
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(maskCenterX + 1, -14.2, 4.4, 0.2, Math.PI - 0.35);
    ctx.stroke();
  }
  ctx.restore();

  // Golden Spider-Sense Tingle Zigzags above LEGO stud during stunts/ults!
  if (face.spiderSenseActive && !isLowQuality) {
    ctx.save();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.1;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 8;
    for (const s of [-1, 1] as const) {
      const bx = s * 17;
      const by = -34 + Math.sin(frame * 0.4 + s) * 2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + s * 6, by - 5);
      ctx.lineTo(bx + s * 2, by - 9);
      ctx.lineTo(bx + s * 8, by - 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Orbiting LEGO Stud Dizzy Stars when shocked/stunned!
  if (face.dizzyStarsActive && !isLowQuality) {
    for (let i = 0; i < 3; i++) {
      const a = frame * 0.2 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 18;
      const sy = -49 + Math.sin(a) * 4.5;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.1;
      ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.strokeRect(sx - 3, sy - 3, 6, 6);
    }
  }

  ctx.restore();
}

function drawLego2WebSwingsAndTrails(
  ctx: CanvasRenderingContext2D,
  webSwing: Lego2WebSwingAnchor,
  frontClaw: { x: number; y: number },
  backClaw: { x: number; y: number },
  isLowQuality: boolean
) {
  if (!webSwing.active) return;

  const anchorX = webSwing.anchorOffsetX;
  const anchorY = webSwing.anchorOffsetY;

  const drawSingleLine = (startX: number, startY: number, endX: number, endY: number) => {
    ctx.save();
    // Crisp dark outer silhouette + bright white silk core
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    if (!isLowQuality) {
      // Web-splat anchor node overhead!
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const r = k % 2 === 0 ? 10 : 5.5;
        const px = endX + Math.cos(a) * r;
        const py = endY + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  if (webSwing.hand === 'front' || webSwing.hand === 'both') {
    drawSingleLine(frontClaw.x, frontClaw.y, anchorX, anchorY);
  }
  if (webSwing.hand === 'back' || webSwing.hand === 'both') {
    drawSingleLine(backClaw.x, backClaw.y, anchorX - 24, anchorY + 8);
  }
}

function drawLego2SwingSmear(
  ctx: CanvasRenderingContext2D,
  kind: Lego2SmearKind,
  strength: number,
  isLowQuality: boolean
) {
  if (kind === 'none' || strength <= 0.04) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, strength * 1.1);
  ctx.lineCap = 'round';

  const drawArc = (
    cx: number,
    cy: number,
    radius: number,
    startA: number,
    endA: number,
    width: number,
    outerCol: string,
    innerCol: string
  ) => {
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = width * (0.65 + strength * 0.55);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startA, endA);
    ctx.stroke();

    ctx.strokeStyle = innerCol;
    ctx.lineWidth = width * 0.45 * (0.65 + strength * 0.55);
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.96, startA + 0.12, endA - 0.08);
    ctx.stroke();

    if (!isLowQuality) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.8, width * 0.22);
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.92, startA + 0.24, endA - 0.16);
      ctx.stroke();
    }
  };

  if (kind === 'web_whip') {
    drawArc(12, -26, 54, -1.45, 0.55, 13, '#dc2626', '#f8fafc');
  } else if (kind === 'corkscrew') {
    drawArc(10, -24, 58, -0.7, 2.2, 14, '#2563eb', '#38bdf8');
    drawArc(12, -24, 46, -0.4, 1.9, 8, '#f8fafc', '#ffffff');
  } else if (kind === 'spider_drop') {
    drawArc(16, -20, 60, -0.95, 0.95, 16, '#dc2626', '#38bdf8');
  } else if (kind === 'slingshot_slam') {
    drawArc(14, -18, 68, -1.75, 0.75, 20, '#dc2626', '#f8fafc');
    drawArc(16, -14, 52, -1.4, 0.85, 12, '#2563eb', '#38bdf8');
  } else if (kind === 'uppercut_zip') {
    drawArc(14, -36, 58, -1.9, 0.35, 16, '#38bdf8', '#ffffff');
  } else if (kind === 'ult_blitz') {
    drawArc(8, -26, 62, -Math.PI * 0.7, Math.PI * 0.8, 16, '#dc2626', '#38bdf8');
    drawArc(8, -26, 48, 0.2, Math.PI * 1.4, 10, '#2563eb', '#ffffff');
  }

  ctx.restore();
}

/**
 * Draws the complete Spider-Man LEGO Minifigure directly onto the canvas.
 * Local coordinates assume `(0, 0)` is the floor contact line beneath the minifigure!
 */
export function drawFullLegoMan2Canvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: LegoMan2Angles,
  isLowQuality = false
) {
  const pose = computeLegoMan2Pose(frame, state, angles);

  // Rotate body around its airborne center of mass `(pose.bodyX, -58 + pose.bobY)`!
  const pivotX = pose.bodyX;
  const pivotY = -58 + pose.bobY;

  ctx.save();

  // 1. Floor contact shadow (shrinks & tints spider-cyan/red during high web-swings!)
  const airRatio = Math.max(0.42, Math.min(1.18, 1 + pose.bobY / 58));
  ctx.fillStyle = pose.webSwing.active
    ? 'rgba(37, 99, 235, 0.32)'
    : 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(pivotX + 2, 1.5, 32 * airRatio, 7.5 * airRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  // Compute approximate hand anchor points in local (0,0)-floor coordinates so web-line connects seamlessly!
  const cosR = Math.cos(pose.bodyRotationRad);
  const sinR = Math.sin(pose.bodyRotationRad);
  const toLocalFloor = (rx: number, ry: number) => ({
    x: pivotX + rx * cosR - ry * sinR,
    y: pivotY + rx * sinR + ry * cosR,
  });

  // Transform around center of mass for acrobatic flips & upside-down hangs
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(pose.bodyRotationRad);

  // Inside rotated COM space, waist sits at y = +8, shoulders at y = -28
  // 2. Back Leg (Blue + Red Boot)
  drawSpiderLegoLeg(ctx, -4, 14, pose.lLegAngle, false, isLowQuality);

  // 3. Hip Waist Brick Connector (Blue with Red Spider Belt)
  ctx.save();
  ctx.translate(0, 10);
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-18, -5, 36, 10, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-5, -3, 12, 6);
  ctx.strokeRect(-5, -3, 12, 6);
  ctx.restore();

  // 4. Front Leg
  drawSpiderLegoLeg(ctx, 4, 14, pose.rLegAngle, true, isLowQuality);

  // 5. Upper Body Pivot (Waist y = +6)
  ctx.save();
  ctx.translate(0, 6);
  ctx.rotate(pose.torsoPitch);
  ctx.scale(pose.torsoSquashX, pose.torsoSquashY);

  // 5a. Back Arm
  const backClawRel = drawSpiderLegoArm(
    ctx,
    -15,
    -36,
    pose.backArmAngle,
    pose.backForearmBend,
    pose.backArmReach,
    pose.backClawScale,
    false,
    isLowQuality
  );

  // 5b. Classic Trapezoidal LEGO Torso (Red center + Blue Spider Suit Side Panels!)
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

  // Royal Blue Lower-Side Rib Suit Panels (Iconic Spider-Man pattern!)
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(-19, -20);
  ctx.lineTo(-10, -20);
  ctx.lineTo(-12, -1);
  ctx.lineTo(-21, -1);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(19, -20);
  ctx.lineTo(10, -20);
  ctx.lineTo(12, -1);
  ctx.lineTo(21, -1);
  ctx.closePath();
  ctx.fill();

  // Printed Torso Suit Webbing + Classic Black Spider Emblem!
  ctx.save();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.58)';
  ctx.lineWidth = 1;
  for (const ang of [-2.4, -1.9, -1.2, -0.6, 0.5, 1.3, 2.1]) {
    ctx.beginPath();
    ctx.moveTo(2, -23);
    ctx.lineTo(2 + Math.cos(ang) * 14, -23 + Math.sin(ang) * 14);
    ctx.stroke();
  }

  // Black Spider Chest Emblem
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.ellipse(2, -23, 4.4, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.6;
  for (const side of [-1, 1] as const) {
    for (let leg = 0; leg < 3; leg++) {
      const ly = -25.5 + leg * 2.5;
      ctx.beginPath();
      ctx.moveTo(2 + side * 3, ly);
      ctx.lineTo(2 + side * 8.5, ly + (leg - 1) * 3.8);
      ctx.stroke();
    }
  }
  if (!isLowQuality) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-13, -39, 4.5, 34);
  }
  ctx.restore();

  // 5c. Ultra-Animated Spider-Man LEGO Head
  drawAnimatedSpiderLegoHead(ctx, pose.headPitch, pose.face, frame, isLowQuality);

  // 5d. Web-Wrapped LEGO Brick Cluster held between hands during heavy Slams!
  if (pose.showWebBrickCluster) {
    const midAngle = (pose.frontArmAngle + pose.backArmAngle) * 0.5;
    const dist = 48;
    const bx = Math.sin(midAngle) * dist;
    const by = -36 + Math.cos(midAngle) * dist;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-midAngle);

    ctx.fillStyle = '#2563eb';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-16, -10, 32, 20);
    ctx.strokeRect(-16, -10, 32, 20);

    // Red studs + silk web wrap criss-cross!
    ctx.fillStyle = '#dc2626';
    for (const sx of [-9, 0, 9]) {
      ctx.fillRect(sx - 3.5, -14, 7, 4);
      ctx.strokeRect(sx - 3.5, -14, 7, 4);
    }
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, -10);
    ctx.lineTo(16, 10);
    ctx.moveTo(16, -10);
    ctx.lineTo(-16, 10);
    ctx.stroke();
    ctx.restore();
  }

  // 5e. Front Arm
  const frontClawRel = drawSpiderLegoArm(
    ctx,
    13,
    -36,
    pose.frontArmAngle,
    pose.frontForearmBend,
    pose.frontArmReach,
    pose.frontClawScale,
    true,
    isLowQuality
  );

  // 5f. Motion Smear
  drawLego2SwingSmear(ctx, pose.smearKind, pose.smearStrength, isLowQuality);

  ctx.restore(); // end upper body pivot
  ctx.restore(); // end COM body rotation

  // 6. Real Overhead Web-Swing Lines (drawn in unrotated floor space connecting claw -> ceiling web anchor!)
  if (pose.webSwing.active) {
    const fPt = toLocalFloor(frontClawRel.clawX, frontClawRel.clawY + 6);
    const bPt = toLocalFloor(backClawRel.clawX, backClawRel.clawY + 6);
    drawLego2WebSwingsAndTrails(ctx, pose.webSwing, fPt, bPt, isLowQuality);
  }

  ctx.restore();
}
