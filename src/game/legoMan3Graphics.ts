/**
 * LEGO Man 3 Audacity — Goofy OP Classic LEGO Minifigure Brawler
 * Features:
 * - Classic yellow/red/blue LEGO minifigure silhouette with a quirky tilted propeller hard-hat
 * - 12 distinct animated idle & combat expressions/animations (smile, goofy_grin, angry,
 *   steam_ears with dual cartoon steam puffs, whistle_bounce, juggle_brick, blink, smug_brow,
 *   hyped_stars, tongue_focus, maniacal_laugh, shocked_goofy)
 * - Goofy OP M1 props (Rubber Chicken, Giant Plunger, Frying Pan w/ Egg, 1000-Ton Brick Safe)
 * - Spring-loaded Jack-in-the-Box Uppercut & Far M1 Catapulted Rubber Duck projectile
 * - 5 Mental Brick-Built Contraption Ultimates (Golden Toilet & Plunger, Steamroller Dozer,
 *   Grand Piano & Bank Safe, Twin-Track Mega-Train, Audacity's Omega Brick Pyramid-Mech)
 */

export const LEGO3_SCALE = 1.24;
export const LEGO3_MAX_HP = 1650;
export const LEGO3_COMBO_MAX_HITS = 4;
export const LEGO3_COMBO_WINDOW_FRAMES = 105;
export const LEGO3_FAR_M1_COOLDOWN_FRAMES = 45;

export const LEGO3_ABS_COLORS = [
  '#fde047', // Classic LEGO Yellow
  '#dc2626', // Bright LEGO Red
  '#2563eb', // Classic LEGO Blue
  '#22c55e', // Goofy Lime Brick
  '#f97316', // Traffic Cone Orange
  '#f8fafc', // Porcelain White Brick
] as const;

export type Lego3Mood =
  | 'smile'
  | 'goofy_grin'
  | 'angry'
  | 'steam_ears'
  | 'whistle_bounce'
  | 'juggle_brick'
  | 'blink'
  | 'smug_brow'
  | 'hyped_stars'
  | 'tongue_focus'
  | 'maniacal_laugh'
  | 'shocked_goofy';

export const LEGO3_IDLE_ANIMATIONS: readonly Lego3Mood[] = [
  'smile',
  'goofy_grin',
  'angry',
  'steam_ears',
  'whistle_bounce',
  'juggle_brick',
  'blink',
  'smug_brow',
  'hyped_stars',
  'tongue_focus',
  'maniacal_laugh',
  'shocked_goofy',
] as const;

export type Lego3GoofyProp =
  | 'none'
  | 'juggle_brick'
  | 'rubber_chicken'
  | 'toilet_plunger'
  | 'frying_pan'
  | 'brick_safe'
  | 'spring_fist'
  | 'rubber_duck'
  | 'wrench_hammer';

export interface Lego3ComboStepSpec {
  step: 1 | 2 | 3 | 4;
  name: string;
  prop: Lego3GoofyProp;
  stateName: 'punch_1' | 'punch_2' | 'punch_3' | 'punch_4';
  hitDelayMs: number;
  durationMs: number;
  rangePx: number;
  lungeVelX: number;
  damageType: 'lego3_hit_1' | 'lego3_hit_2' | 'lego3_hit_3' | 'lego3_hit_4';
  hitStopFrames: number;
  screenShake: number;
}

export const LEGO3_COMBO_STEPS: readonly Lego3ComboStepSpec[] = [
  {
    step: 1,
    name: 'RUBBER-CHICKEN BRICK SLAP',
    prop: 'rubber_chicken',
    stateName: 'punch_1',
    hitDelayMs: 110,
    durationMs: 250,
    rangePx: 180,
    lungeVelX: 9.5,
    damageType: 'lego3_hit_1',
    hitStopFrames: 5,
    screenShake: 12,
  },
  {
    step: 2,
    name: 'GIANT PLUNGER STUD BONK',
    prop: 'toilet_plunger',
    stateName: 'punch_2',
    hitDelayMs: 130,
    durationMs: 280,
    rangePx: 192,
    lungeVelX: 11,
    damageType: 'lego3_hit_2',
    hitStopFrames: 6,
    screenShake: 16,
  },
  {
    step: 3,
    name: 'CAST-IRON FRYING-PAN WALLOP',
    prop: 'frying_pan',
    stateName: 'punch_3',
    hitDelayMs: 150,
    durationMs: 315,
    rangePx: 202,
    lungeVelX: 12.5,
    damageType: 'lego3_hit_3',
    hitStopFrames: 8,
    screenShake: 22,
  },
  {
    step: 4,
    name: 'AUDACITY 1000-TON BRICK SAFE',
    prop: 'brick_safe',
    stateName: 'punch_4',
    hitDelayMs: 185,
    durationMs: 390,
    rangePx: 222,
    lungeVelX: 14,
    damageType: 'lego3_hit_4',
    hitStopFrames: 12,
    screenShake: 34,
  },
];

export const LEGO3_UPPERCUT_SPEC = {
  name: 'JACK-IN-THE-BOX SPRING LAUNCH',
  prop: 'spring_fist' as Lego3GoofyProp,
  hitDelayMs: 135,
  durationMs: 320,
  rangePx: 195,
  damageType: 'lego3_uppercut' as const,
  hitStopFrames: 9,
  screenShake: 24,
};

export function getLegoMan3ComboStepSpec(comboIndex: number): Lego3ComboStepSpec {
  const clamped = Math.max(1, Math.min(LEGO3_COMBO_MAX_HITS, Math.floor(comboIndex))) - 1;
  return LEGO3_COMBO_STEPS[clamped];
}

// ============================================================================
// Goofy LEGO Brick Debris Particles
// ============================================================================

export interface Lego3BrickParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpeed: number;
  width: number;
  height: number;
  studs: 1 | 2 | 3;
  color: string;
  life: number;
  maxLife: number;
}

export function createLego3BrickBurst(
  x: number,
  y: number,
  dir: number,
  count = 10,
  isHeavy = false,
  seedOffset = 0
): Lego3BrickParticle[] {
  const bricks: Lego3BrickParticle[] = [];
  for (let i = 0; i < count; i++) {
    const spread = ((i + seedOffset) % count) / Math.max(1, count - 1) - 0.5;
    const studKind: 1 | 2 | 3 = i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1;
    const speedBase = isHeavy ? 11.5 : 7.0;
    bricks.push({
      x: x + spread * 24,
      y: y + ((i % 3) - 1) * 12,
      vx: dir * (speedBase * 0.45 + (i % 4) * 2.1) + spread * 12,
      vy: -5.4 - (i % 5) * (isHeavy ? 2.8 : 1.9),
      rot: spread * 1.8,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.16 + (i % 3) * 0.1),
      width: studKind === 3 ? 24 : studKind === 2 ? 18 : 11,
      height: 10,
      studs: studKind,
      color: LEGO3_ABS_COLORS[(i + seedOffset) % LEGO3_ABS_COLORS.length],
      life: isHeavy ? 56 : 42,
      maxLife: isHeavy ? 56 : 42,
    });
  }
  return bricks;
}

export function stepLego3BrickParticles(
  particles: Lego3BrickParticle[],
  ts: number,
  floorY: number
): Lego3BrickParticle[] {
  const next: Lego3BrickParticle[] = [];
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
        nextVy = -nextVy * 0.48;
        nextVx *= 0.76;
      } else {
        nextVy = 0;
        nextVx *= 0.85;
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

export function drawLego3BrickParticles(
  ctx: CanvasRenderingContext2D,
  particles: Lego3BrickParticle[],
  isLowQuality = false
) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const alpha = Math.max(0, Math.min(1, p.life / Math.min(12, p.maxLife)));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = alpha;

    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
    ctx.strokeRect(-p.width / 2, -p.height / 2, p.width, p.height);

    const studW = 4.6;
    const studH = 2.8;
    const studOffsets =
      p.studs === 3 ? [-p.width * 0.3, 0, p.width * 0.3] : p.studs === 2 ? [-p.width * 0.25, p.width * 0.25] : [0];
    for (const sx of studOffsets) {
      ctx.fillRect(sx - studW / 2, -p.height / 2 - studH, studW, studH);
      ctx.strokeRect(sx - studW / 2, -p.height / 2 - studH, studW, studH);
    }

    if (!isLowQuality) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(-p.width / 2 + 2, -p.height / 2 + 1.5, p.width - 4, 2.5);
    }

    ctx.restore();
  }
}

// ============================================================================
// Goofy World Visuals (Comic Popups, Shockwaves, Far Rubber Duck Projectiles)
// ============================================================================

export type Lego3VisualKind = 'comic_burst' | 'crush_shockwave' | 'steam_cloud';

export interface Lego3AttackVisual {
  kind: Lego3VisualKind;
  x: number;
  y: number;
  dir: number;
  scale: number;
  color: string;
  accentColor: string;
  label?: string;
  life: number;
  maxLife: number;
}

export function createLego3AttackVisual(
  kind: Lego3VisualKind,
  x: number,
  y: number,
  dir: number,
  opts?: {
    scale?: number;
    color?: string;
    accentColor?: string;
    label?: string;
    life?: number;
  }
): Lego3AttackVisual {
  const maxLife = opts?.life ?? (kind === 'crush_shockwave' ? 28 : 24);
  return {
    kind,
    x,
    y,
    dir,
    scale: opts?.scale ?? 1,
    color: opts?.color ?? '#fde047',
    accentColor: opts?.accentColor ?? '#dc2626',
    label: opts?.label,
    life: maxLife,
    maxLife,
  };
}

export function stepLego3AttackVisuals(
  visuals: Lego3AttackVisual[],
  ts: number
): Lego3AttackVisual[] {
  const next: Lego3AttackVisual[] = [];
  for (let i = 0; i < visuals.length; i++) {
    const v = visuals[i];
    const life = v.life - ts;
    if (life > 0) {
      next.push({ ...v, life });
    }
  }
  return next;
}

export function drawLego3AttackVisuals(
  ctx: CanvasRenderingContext2D,
  visuals: Lego3AttackVisual[],
  isLowQuality = false
) {
  for (let i = 0; i < visuals.length; i++) {
    const v = visuals[i];
    const progress = 1 - v.life / v.maxLife;
    const alpha = Math.max(0, Math.min(1, v.life / Math.min(10, v.maxLife)));
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.globalAlpha = alpha;

    if (v.kind === 'comic_burst') {
      const s = v.scale * (0.72 + Math.sin(Math.min(1, progress * 1.4) * Math.PI * 0.5) * 0.45);
      ctx.scale(s, s);
      ctx.fillStyle = v.color;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const spikes = 10;
      for (let k = 0; k < spikes * 2; k++) {
        const a = (k * Math.PI) / spikes;
        const r = k % 2 === 0 ? 38 : 21;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r * 0.72;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (v.label) {
        ctx.font = '900 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0f172a';
        ctx.fillText(v.label, 1.5, 1.5);
        ctx.fillStyle = v.accentColor;
        ctx.fillText(v.label, 0, 0);
      }
    } else if (v.kind === 'crush_shockwave') {
      const rx = (34 + progress * 105) * v.scale;
      const ry = (11 + progress * 22) * v.scale;
      ctx.strokeStyle = v.color;
      ctx.lineWidth = Math.max(2, (1 - progress) * 8);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (!isLowQuality) {
        ctx.strokeStyle = v.accentColor;
        ctx.lineWidth = Math.max(1.5, (1 - progress) * 4);
        ctx.beginPath();
        ctx.ellipse(0, -3, rx * 0.78, ry * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (v.kind === 'steam_cloud') {
      const r = (12 + progress * 24) * v.scale;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -progress * 26, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

export interface Lego3FarDuckProjectile {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  rot: number;
  radius: number;
  life: number;
  maxLife: number;
  hasHit: boolean;
}

export function drawLego3FarDuckProjectiles(
  ctx: CanvasRenderingContext2D,
  ducks: Lego3FarDuckProjectile[]
) {
  for (let i = 0; i < ducks.length; i++) {
    const d = ducks[i];
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.rot);
    ctx.scale(d.dir >= 0 ? 1 : -1, 1);

    // Classic Blocky LEGO Rubber Duck!
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-15, -6, 26, 15);
    ctx.strokeRect(-15, -6, 26, 15);
    // Tail wing brick
    ctx.fillRect(-19, -11, 9, 8);
    ctx.strokeRect(-19, -11, 9, 8);
    // Head + top stud
    ctx.fillRect(1, -18, 14, 13);
    ctx.strokeRect(1, -18, 14, 13);
    ctx.fillRect(4, -22, 7, 4);
    ctx.strokeRect(4, -22, 7, 4);
    // Orange LEGO Beak
    ctx.fillStyle = '#f97316';
    ctx.fillRect(14, -13, 9, 6);
    ctx.strokeRect(14, -13, 9, 6);
    // Goofy eye dot
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(10, -13, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// 5 Mental Brick-Built Contraption Ultimates (Piece-by-Piece Builder!)
// ============================================================================

export type Lego3ConstructKind =
  | 'toilet_plunger'
  | 'steamroller'
  | 'piano_safe'
  | 'mega_train'
  | 'omega_fortress';

export interface Lego3MentalConstruct {
  id: number;
  kind: Lego3ConstructKind;
  x: number;
  y: number;
  groundY: number;
  dir: number;
  buildProgress: number; // 0 -> 1 snaps pieces together
  dropOffsetY: number;   // 0 when grounded/impacted, negative when hovering overhead
  vx: number;
  life: number;
  maxLife: number;
  phase: 'building' | 'crushing' | 'impacted';
}

export function createLego3MentalConstruct(
  id: number,
  kind: Lego3ConstructKind,
  x: number,
  groundY: number,
  dir: number,
  opts?: { dropOffsetY?: number; maxLife?: number; vx?: number }
): Lego3MentalConstruct {
  const maxLife = opts?.maxLife ?? 108;
  return {
    id,
    kind,
    x,
    y: groundY,
    groundY,
    dir,
    buildProgress: 0.08,
    dropOffsetY: opts?.dropOffsetY ?? (kind === 'steamroller' || kind === 'mega_train' ? 0 : -220),
    vx: opts?.vx ?? 0,
    life: maxLife,
    maxLife,
    phase: 'building',
  };
}

export function stepLego3MentalConstructs(
  constructs: Lego3MentalConstruct[],
  ts: number
): Lego3MentalConstruct[] {
  const next: Lego3MentalConstruct[] = [];
  for (let i = 0; i < constructs.length; i++) {
    const c = constructs[i];
    const nextLife = c.life - ts;
    if (nextLife <= 0) continue;

    let buildProgress = Math.min(1, c.buildProgress + 0.055 * ts);
    let dropOffsetY = c.dropOffsetY;
    let phase = c.phase;
    let x = c.x + c.vx * ts;

    if (buildProgress >= 1 && phase === 'building') {
      phase = 'crushing';
    }
    if (phase === 'crushing') {
      if (c.kind === 'steamroller' || c.kind === 'mega_train') {
        phase = 'impacted';
      } else {
        dropOffsetY = Math.min(0, dropOffsetY + 26 * ts);
        if (dropOffsetY >= 0) {
          dropOffsetY = 0;
          phase = 'impacted';
        }
      }
    }

    next.push({
      ...c,
      x,
      buildProgress,
      dropOffsetY,
      phase,
      life: nextLife,
    });
  }
  return next;
}

function drawStudRow(
  ctx: CanvasRenderingContext2D,
  startX: number,
  y: number,
  count: number,
  spacing: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < count; i++) {
    const sx = startX + i * spacing;
    ctx.fillRect(sx - 5.5, y - 5.5, 11, 5.5);
    ctx.strokeRect(sx - 5.5, y - 5.5, 11, 5.5);
  }
}

export function drawLego3MentalConstructs(
  ctx: CanvasRenderingContext2D,
  constructs: Lego3MentalConstruct[],
  animFrame: number,
  isLowQuality = false
) {
  for (let i = 0; i < constructs.length; i++) {
    const c = constructs[i];
    const alpha = Math.max(0, Math.min(1, c.life / 14));
    const bp = c.buildProgress;

    ctx.save();
    ctx.translate(c.x, c.groundY + c.dropOffsetY);
    ctx.scale(c.dir >= 0 ? 1 : -1, 1);
    ctx.globalAlpha = alpha;

    // Ground shadow beneath airborne drops
    if (c.dropOffsetY < -5) {
      ctx.save();
      ctx.translate(0, -c.dropOffsetY);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 72 * bp, 13 * bp, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (c.kind === 'toilet_plunger') {
      // ULT 1: Giant Golden-Trimmed LEGO Toilet + Mega Plunger!
      // Step 1: Pedestal Base
      if (bp > 0.1) {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.fillRect(-38, -28, 76, 28);
        ctx.strokeRect(-38, -28, 76, 28);
      }
      // Step 2: Porcelain Bowl + Golden Seat Ring
      if (bp > 0.35) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-48, -68, 96, 40);
        ctx.strokeRect(-48, -68, 96, 40);
        ctx.fillStyle = '#facc15'; // Golden Audacity Toilet Seat!
        ctx.fillRect(-52, -78, 104, 12);
        ctx.strokeRect(-52, -78, 104, 12);
        drawStudRow(ctx, -36, -78, 4, 24, '#facc15');
      }
      // Step 3: Back Water Tank + Flush Handle
      if (bp > 0.6) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-52, -138, 34, 60);
        ctx.strokeRect(-52, -138, 34, 60);
        ctx.fillStyle = '#38bdf8'; // Swirl water peek
        ctx.fillRect(-46, -130, 22, 16);
        drawStudRow(ctx, -44, -138, 2, 18, '#facc15');
        // Flush Lever
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-18, -124, 16, 7);
        ctx.strokeRect(-18, -124, 16, 7);
      }
      // Step 4: Colossal Red LEGO Plunger Jammed Top-Down!
      if (bp > 0.8) {
        const plungeY = c.phase === 'impacted' ? -76 : -146 + Math.sin(animFrame * 0.45) * 10;
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-24, plungeY - 26, 56, 26);
        ctx.strokeRect(-24, plungeY - 26, 56, 26);
        ctx.fillStyle = '#b45309'; // Wood pole
        ctx.fillRect(-4, plungeY - 104, 16, 78);
        ctx.strokeRect(-4, plungeY - 104, 16, 78);
      }
    } else if (c.kind === 'steamroller') {
      // ULT 2: Colossal LEGO Steamroller Dozer!
      // Step 1: Chassis & Rear Giant Studded Tire
      if (bp > 0.1) {
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.fillRect(-88, -68, 120, 44);
        ctx.strokeRect(-88, -68, 120, 44);
        // Rear big tire
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(-62, -26, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(-62, -26, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Step 2: Cab & Exhaust Chimney
      if (bp > 0.4) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-74, -128, 62, 60);
        ctx.strokeRect(-74, -128, 62, 60);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-52, -118, 32, 28);
        ctx.strokeRect(-52, -118, 32, 28);
        drawStudRow(ctx, -64, -128, 3, 20, '#dc2626');
        // Smoke pipe
        ctx.fillStyle = '#475569';
        ctx.fillRect(-4, -116, 16, 48);
        ctx.strokeRect(-4, -116, 16, 48);
      }
      // Step 3: Colossal Spiked Front Roller Drum!
      if (bp > 0.72) {
        const spin = animFrame * 0.25;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(54, -40, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Rotating LEGO studs around roller perimeter!
        for (let k = 0; k < 8; k++) {
          const a = spin + (k * Math.PI) / 4;
          const sx = 54 + Math.cos(a) * 41;
          const sy = -40 + Math.sin(a) * 41;
          ctx.fillStyle = k % 2 === 0 ? '#dc2626' : '#0f172a';
          ctx.fillRect(sx - 5, sy - 5, 10, 10);
        }
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(54, -40, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (c.kind === 'piano_safe') {
      // ULT 3: Giant LEGO Grand Piano + 1000-TON Brick Bank Safe Stacked Together!
      if (bp > 0.1) {
        // Grand Piano Legs & Body
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.4;
        ctx.fillRect(-62, -26, 14, 26);
        ctx.fillRect(48, -26, 14, 26);
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#0f172a';
        ctx.fillRect(-74, -84, 148, 58);
        ctx.strokeRect(-74, -84, 148, 58);
        // Giant Black & White Piano Keys!
        for (let k = 0; k < 8; k++) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-64 + k * 16, -46, 15, 22);
          ctx.strokeRect(-64 + k * 16, -46, 15, 22);
          if (k % 3 !== 2 && k < 7) {
            ctx.fillStyle = '#090d16';
            ctx.fillRect(-55 + k * 16, -46, 9, 13);
          }
        }
      }
      if (bp > 0.55) {
        // Stacked 1000-TON Golden/Steel LEGO Bank Safe slamming onto the piano lid!
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.8;
        ctx.fillRect(-54, -174, 108, 90);
        ctx.strokeRect(-54, -174, 108, 90);
        drawStudRow(ctx, -36, -174, 4, 24, '#facc15');
        // Golden Vault Wheel
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, -129, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '900 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('1000T', 0, -96);
      }
    } else if (c.kind === 'mega_train') {
      // ULT 4: Towering LEGO Steam Locomotive Express!
      if (bp > 0.1) {
        // Track & Cowcatcher
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(64, -44);
        ctx.lineTo(106, -4);
        ctx.lineTo(64, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Boiler Cylinder Body
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-38, -96, 108, 66);
        ctx.strokeRect(-38, -96, 108, 66);
        // Bright Gold Nose Cap & Headlight
        ctx.fillStyle = '#facc15';
        ctx.fillRect(62, -92, 14, 58);
        ctx.strokeRect(62, -92, 14, 58);
        if (!isLowQuality) {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
          ctx.beginPath();
          ctx.moveTo(76, -68);
          ctx.lineTo(175, -108);
          ctx.lineTo(175, -24);
          ctx.closePath();
          ctx.fill();
        }
      }
      if (bp > 0.42) {
        // Cab + Chimney Stack
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-98, -138, 64, 108);
        ctx.strokeRect(-98, -138, 64, 108);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-86, -124, 38, 34);
        ctx.strokeRect(-86, -124, 38, 34);
        drawStudRow(ctx, -84, -138, 3, 18, '#facc15');
        // Smokestack
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(28, -136, 26, 40);
        ctx.strokeRect(28, -136, 26, 40);
      }
      if (bp > 0.7) {
        // Giant Spoked Train Wheels!
        for (const wx of [-74, -22, 34]) {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(wx, -20, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(wx, -20, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (c.kind === 'omega_fortress') {
      // ULT 5: Audacity's Mental Crowned Omega Brick Pyramid-Mech Crusher!
      const layers = [
        { t: 0.08, w: 176, h: 42, y: -42, col: '#dc2626', studs: 6 },
        { t: 0.28, w: 142, h: 40, y: -82, col: '#2563eb', studs: 5 },
        { t: 0.48, w: 108, h: 38, y: -120, col: '#facc15', studs: 4 },
        { t: 0.68, w: 74, h: 36, y: -156, col: '#22c55e', studs: 3 },
      ];
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.8;
      for (const l of layers) {
        if (bp >= l.t) {
          ctx.fillStyle = l.col;
          ctx.fillRect(-l.w / 2, l.y, l.w, l.h);
          ctx.strokeRect(-l.w / 2, l.y, l.w, l.h);
          drawStudRow(ctx, -l.w / 2 + 16, l.y, l.studs, (l.w - 32) / Math.max(1, l.studs - 1), l.col);
        }
      }
      if (bp >= 0.84) {
        // Giant Golden Crown & Glowing Cyan Power Core + Goofy Smiley Crest!
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-30, -156);
        ctx.lineTo(-34, -196);
        ctx.lineTo(-12, -172);
        ctx.lineTo(0, -204);
        ctx.lineTo(12, -172);
        ctx.lineTo(34, -196);
        ctx.lineTo(30, -156);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Goofy Giant Stud Eyes & Grin on the Fortress Base!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-28, -64, 12, 0, Math.PI * 2);
        ctx.arc(28, -64, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-25, -64, 5, 0, Math.PI * 2);
        ctx.arc(31, -64, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-38, -32, 76, 16);
        ctx.strokeRect(-38, -32, 76, 16);
      }
    }

    ctx.restore();
  }
}

// ============================================================================
// 12 Animated Expressions & Idle Pose System
// ============================================================================

export interface LegoMan3Angles {
  head?: number;
  body?: number;
  lArm?: [number, number];
  rArm?: [number, number];
  lLeg?: [number, number];
  rLeg?: [number, number];
}

export interface Lego3Pose {
  bodyX: number;
  bobY: number;
  torsoPitch: number;
  headPitch: number;
  torsoSquashX: number;
  torsoSquashY: number;
  lLegAngle: number;
  rLegAngle: number;
  backArmAngle: number;
  backForearmBend: number;
  frontArmAngle: number;
  frontForearmBend: number;
  frontArmReach: number;
  backArmReach: number;
  frontClawScale: number;
  backClawScale: number;
  prop: Lego3GoofyProp;
  mood: Lego3Mood;
  idleAnimName: Lego3Mood;
  steamIntensity: number; // 0..1 when steam_ears active
  jugglePhase: number;
  whistleNotesPhase: number;
  propellerSpin: number;
}

export function getLego3IdleMood(frame: number): Lego3Mood {
  // Cycles through 10 distinct idle moods every 42 frames (~0.7s each) so players see rich animation variety!
  const idleCycle: readonly Lego3Mood[] = [
    'smile',
    'goofy_grin',
    'angry',
    'steam_ears',
    'whistle_bounce',
    'juggle_brick',
    'blink',
    'smug_brow',
    'hyped_stars',
    'tongue_focus',
  ];
  const slot = Math.floor(Math.max(0, frame) / 42) % idleCycle.length;
  return idleCycle[slot];
}

export function computeLegoMan3Pose(
  frame: number,
  state: string,
  angles: LegoMan3Angles
): Lego3Pose {
  const isRun = state === 'run';
  const isDash = state === 'dash';
  const isJump = state === 'jump';
  const isHit =
    state === 'hit' ||
    state.startsWith('hit_') ||
    state === 'stunned' ||
    state === 'wall_slam';
  const isPunch1 = state === 'punch_1';
  const isPunch2 = state === 'punch_2';
  const isPunch3 = state === 'punch_3';
  const isPunch4 = state === 'punch_4';
  const isUppercut = state === 'uppercut';
  const isFar = state === 'far_m1_legoman3';
  const isUlt1 = state === 'lego3_ult1_toilet';
  const isUlt2 = state === 'lego3_ult2_steamroller';
  const isUlt3 = state === 'lego3_ult3_piano';
  const isUlt4 = state === 'lego3_ult4_train';
  const isUlt5 = state === 'lego3_ult5_fortress';
  const isAnyUlt = isUlt1 || isUlt2 || isUlt3 || isUlt4 || isUlt5;

  let mood: Lego3Mood = getLego3IdleMood(frame);
  if (isHit) {
    mood = 'shocked_goofy';
  } else if (isAnyUlt) {
    mood = frame % 28 < 14 ? 'maniacal_laugh' : 'steam_ears';
  } else if (isPunch1 || isPunch2 || isFar) {
    mood = 'goofy_grin';
  } else if (isPunch3 || isPunch4 || isUppercut) {
    mood = frame % 18 < 9 ? 'tongue_focus' : 'angry';
  } else if (isDash) {
    mood = 'steam_ears';
  } else if (isRun) {
    mood = 'hyped_stars';
  } else if (isJump) {
    mood = 'whistle_bounce';
  }

  let bodyX = 0;
  let bobY = Math.sin(frame * 0.1) * 2.4;
  let torsoPitch = ((angles.body || 0) * Math.PI) / 180;
  let headPitch = ((angles.head || 0) * Math.PI) / 180;
  let torsoSquashX = 1;
  let torsoSquashY = 1;
  let lLegAngle = 0;
  let rLegAngle = 0;
  let backArmAngle = 0.25 + Math.sin(frame * 0.08) * 0.1;
  let backForearmBend = 0.35;
  let frontArmAngle = -0.3 + Math.cos(frame * 0.08) * 0.1;
  let frontForearmBend = 0.45;
  let frontArmReach = 1;
  let backArmReach = 1;
  let frontClawScale = 1;
  let backClawScale = 1;
  let prop: Lego3GoofyProp = 'none';

  // Idle animation body variations matching mood!
  if (state === 'idle' || !state) {
    if (mood === 'steam_ears') {
      bobY = Math.sin(frame * 0.55) * 4.2 - 2;
      torsoPitch = -0.05 + Math.sin(frame * 0.5) * 0.04;
      backArmAngle = 2.4;
      frontArmAngle = 2.4;
    } else if (mood === 'whistle_bounce') {
      bobY = Math.abs(Math.sin(frame * 0.14)) * -6;
      headPitch = Math.sin(frame * 0.14) * 0.12;
      backArmAngle = -0.4;
      frontArmAngle = 0.6;
    } else if (mood === 'juggle_brick') {
      prop = 'juggle_brick';
      frontArmAngle = -0.9 + Math.sin(frame * 0.22) * 0.35;
      backArmAngle = 0.8 - Math.sin(frame * 0.22) * 0.35;
    } else if (mood === 'angry') {
      torsoPitch = 0.14;
      frontArmAngle = -0.85;
      backArmAngle = 0.75;
    } else if (mood === 'hyped_stars') {
      bobY = Math.sin(frame * 0.26) * 5 - 3;
      frontArmAngle = -2.2 + Math.sin(frame * 0.28) * 0.25;
      backArmAngle = 2.2 - Math.sin(frame * 0.28) * 0.25;
    } else if (mood === 'smug_brow') {
      torsoPitch = -0.08;
      frontArmAngle = -1.25;
      frontForearmBend = 0.85;
    }
  }

  if (isRun) {
    const stride = Math.sin(frame * 0.35);
    bobY = Math.abs(stride) * -5;
    torsoPitch = 0.22;
    lLegAngle = stride * 0.68;
    rLegAngle = -stride * 0.68;
    frontArmAngle = -stride * 0.9;
    backArmAngle = stride * 0.9;
  } else if (isDash) {
    bodyX = 6;
    bobY = -8;
    torsoPitch = 0.42;
    lLegAngle = -0.55;
    rLegAngle = 0.65;
    frontArmAngle = -1.4;
    backArmAngle = 1.25;
  } else if (isJump) {
    bobY = -14;
    lLegAngle = -0.4;
    rLegAngle = 0.52;
    frontArmAngle = -2.3;
    backArmAngle = 2.1;
  } else if (isHit) {
    bobY = 3;
    torsoPitch = -0.34;
    headPitch = -0.28;
    lLegAngle = 0.32;
    rLegAngle = -0.22;
    frontArmAngle = -2.0;
    backArmAngle = 2.0;
  } else if (isPunch1) {
    const t = Math.min(1, frame / 12);
    prop = 'rubber_chicken';
    torsoPitch = 0.28 * t;
    frontArmAngle = -1.55 * t;
    frontArmReach = 1.25;
    frontClawScale = 1.15;
    rLegAngle = -0.4;
  } else if (isPunch2) {
    const t = Math.min(1, frame / 14);
    prop = 'toilet_plunger';
    torsoPitch = 0.34 * t;
    frontArmAngle = -1.48 * t;
    frontArmReach = 1.32;
    lLegAngle = 0.45;
  } else if (isPunch3) {
    const t = Math.min(1, frame / 15);
    prop = 'frying_pan';
    torsoPitch = -0.22 + 0.65 * t;
    frontArmAngle = -2.2 + 1.5 * t;
    frontArmReach = 1.35;
    frontClawScale = 1.2;
  } else if (isPunch4) {
    const t = Math.min(1, frame / 18);
    prop = 'brick_safe';
    bobY = -12 * Math.sin(t * Math.PI);
    torsoPitch = -0.3 + 0.8 * t;
    frontArmAngle = -2.6 + 1.95 * t;
    backArmAngle = -2.4 + 1.85 * t;
    frontArmReach = 1.38;
    torsoSquashX = 1.12;
    torsoSquashY = 0.92;
  } else if (isUppercut) {
    const t = Math.min(1, frame / 14);
    prop = 'spring_fist';
    bobY = -28 * Math.sin(t * Math.PI * 0.85);
    torsoPitch = -0.24;
    frontArmAngle = -2.7;
    frontArmReach = 1.45;
    rLegAngle = -0.55;
  } else if (isFar) {
    prop = 'rubber_duck';
    torsoPitch = 0.2;
    frontArmAngle = -1.4;
    frontArmReach = 1.25;
  } else if (isAnyUlt) {
    prop = 'wrench_hammer';
    const swing = Math.sin(frame * 0.35);
    bobY = -8 + Math.abs(swing) * -8;
    torsoPitch = 0.16 + swing * 0.14;
    frontArmAngle = -1.8 + swing * 0.95;
    backArmAngle = 1.6 - swing * 0.7;
    frontArmReach = 1.25;
  }

  return {
    bodyX,
    bobY,
    torsoPitch,
    headPitch,
    torsoSquashX,
    torsoSquashY,
    lLegAngle,
    rLegAngle,
    backArmAngle,
    backForearmBend,
    frontArmAngle,
    frontForearmBend,
    frontArmReach,
    backArmReach,
    frontClawScale,
    backClawScale,
    prop,
    mood,
    idleAnimName: mood,
    steamIntensity: mood === 'steam_ears' ? 1 : 0,
    jugglePhase: frame * 0.22,
    whistleNotesPhase: frame * 0.15,
    propellerSpin: frame * (isAnyUlt || isDash ? 0.55 : 0.22),
  };
}

// ============================================================================
// Full-Body Goofy LEGO Minifigure Canvas Renderer
// ============================================================================

function drawLego3Leg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  angle: number,
  isFront: boolean
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);

  ctx.fillStyle = isFront ? '#2563eb' : '#1d4ed8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-8, 0, 16, 28, 2);
  ctx.fill();
  ctx.stroke();

  // Goofy chunky yellow-striped LEGO boot foot
  ctx.fillStyle = isFront ? '#1e40af' : '#172554';
  ctx.beginPath();
  ctx.roundRect(-8, 23, 21, 9, 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawGoofyPropInHand(
  ctx: CanvasRenderingContext2D,
  prop: Lego3GoofyProp,
  frame: number
) {
  if (prop === 'none' || prop === 'juggle_brick') return;

  ctx.save();
  if (prop === 'rubber_chicken') {
    // Hilarious LEGO Rubber Chicken!
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-5, 0, 12, 34);
    ctx.strokeRect(-5, 0, 12, 34);
    ctx.fillRect(-8, 28, 18, 16);
    ctx.strokeRect(-8, 28, 18, 16);
    ctx.fillStyle = '#dc2626'; // Chicken comb
    ctx.fillRect(-2, 44, 10, 6);
    ctx.fillStyle = '#f97316'; // Open beak
    ctx.fillRect(8, 33, 9, 7);
    ctx.strokeRect(8, 33, 9, 7);
  } else if (prop === 'toilet_plunger') {
    // Giant Plunger!
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-4, -8, 8, 46);
    ctx.strokeRect(-4, -8, 8, 46);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-16, 36, 32, 16, 4);
    ctx.fill();
    ctx.stroke();
  } else if (prop === 'frying_pan') {
    // Cast-iron Frying Pan with Sunny-Side-Up Egg Stud!
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-4, 0, 8, 26);
    ctx.strokeRect(-4, 0, 8, 26);
    ctx.beginPath();
    ctx.arc(0, 42, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 42, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(1, 42, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === 'brick_safe') {
    // Giant 1000-Ton Brick Safe!
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.fillRect(-22, 10, 44, 38);
    ctx.strokeRect(-22, 10, 44, 38);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 29, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-15, 5, 10, 5);
    ctx.fillRect(5, 5, 10, 5);
  } else if (prop === 'spring_fist') {
    // Jack-in-the-Box Spring Fist!
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k <= 6; k++) {
      const sx = k % 2 === 0 ? -8 : 8;
      const sy = k * 7;
      if (k === 0) ctx.moveTo(0, 0);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-13, 42, 26, 20);
    ctx.strokeRect(-13, 42, 26, 20);
  } else if (prop === 'wrench_hammer') {
    // Master-Builder Mega Brick Hammer!
    const pulse = 1 + Math.sin(frame * 0.4) * 0.08;
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-4, -4, 8, 38);
    ctx.strokeRect(-4, -4, 8, 38);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-18, 30, 36, 18);
    ctx.strokeRect(-18, 30, 36, 18);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-14, 25, 10, 5);
    ctx.fillRect(4, 25, 10, 5);
  }
  ctx.restore();
}

function drawLego3Arm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  angle: number,
  forearmBend: number,
  reach: number,
  clawScale: number,
  isFront: boolean,
  prop: Lego3GoofyProp,
  frame: number
) {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(angle);

  ctx.fillStyle = isFront ? '#ef4444' : '#b91c1c';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-6, 0, 12, 20 * reach, 5);
  ctx.fill();
  ctx.stroke();

  ctx.translate(0, 17 * reach);
  ctx.rotate(-forearmBend * 0.45);
  ctx.beginPath();
  ctx.roundRect(-5.5, 0, 11, 15 * reach, 4);
  ctx.fill();
  ctx.stroke();

  // Iconic LEGO C-Claw Hand (Bright Yellow)
  ctx.translate(0, 14 * reach);
  ctx.scale(clawScale, clawScale);
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, 4, 7.2, Math.PI * 0.2, Math.PI * 1.85);
  ctx.lineTo(2.5, 4);
  ctx.arc(0, 4, 3.2, Math.PI * 1.8, Math.PI * 0.25, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isFront) {
    drawGoofyPropInHand(ctx, prop, frame);
  }

  ctx.restore();
}

function drawGoofyAudacityHead(
  ctx: CanvasRenderingContext2D,
  pose: Lego3Pose,
  frame: number,
  isLowQuality: boolean
) {
  const { mood, steamIntensity, whistleNotesPhase, propellerSpin } = pose;
  ctx.save();
  ctx.translate(0, -42);
  ctx.rotate(pose.headPitch);

  // Yellow Neck Peg
  ctx.fillStyle = '#eab308';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-6.5, -6, 13, 7);
  ctx.strokeRect(-6.5, -6, 13, 7);

  // Head color flushes comic crimson when furious/steam_ears!
  const isHotHead = mood === 'steam_ears' || mood === 'angry';
  const headGrad = ctx.createLinearGradient(-16, -38, 16, -6);
  if (mood === 'steam_ears') {
    headGrad.addColorStop(0, '#fca5a5');
    headGrad.addColorStop(0.55, '#ef4444');
    headGrad.addColorStop(1, '#b91c1c');
  } else if (mood === 'angry') {
    headGrad.addColorStop(0, '#fde047');
    headGrad.addColorStop(0.55, '#fb923c');
    headGrad.addColorStop(1, '#ea580c');
  } else {
    headGrad.addColorStop(0, '#fef08a');
    headGrad.addColorStop(0.45, '#fde047');
    headGrad.addColorStop(1, '#eab308');
  }

  ctx.fillStyle = headGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-16, -38, 32, 32, 7.5);
  ctx.fill();
  ctx.stroke();

  // Dual Steam Puffs Shooting Out of Head Ears during steam_ears!
  if (steamIntensity > 0) {
    for (const side of [-1, 1] as const) {
      const puffCycle = ((frame * 0.14 + (side > 0 ? 0.5 : 0)) % 1);
      const px = side * (19 + puffCycle * 22);
      const py = -24 - puffCycle * 18;
      const pr = 5 + Math.sin(puffCycle * Math.PI) * 7;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px + side * 6, py - 5, pr * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Goofy Tilted Red & Blue LEGO Propeller Beanie Cap on Top Stud!
  ctx.save();
  const capLift = isHotHead ? -Math.abs(Math.sin(frame * 0.55)) * 5 : 0;
  ctx.translate(0, -37 + capLift);
  ctx.rotate(-0.12); // slightly crooked goofy tilt!
  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-15, -9, 30, 10, 4);
  ctx.fill();
  ctx.stroke();
  // Red center stripe + top stud
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-5, -9, 10, 10);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-6, -15, 12, 6);
  ctx.strokeRect(-6, -15, 12, 6);
  // Spinning Dual Propeller Blades!
  const bladeW = 14 * Math.cos(propellerSpin);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(-Math.abs(bladeW), -18, Math.abs(bladeW) * 2, 3.5);
  ctx.strokeRect(-Math.abs(bladeW), -18, Math.abs(bladeW) * 2, 3.5);
  ctx.restore();

  // Animated Facial Expressions (Eyes + Brows + Mouth)
  const cx = 3.5;
  const ey = -25;

  if (mood === 'blink') {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx - 5.5, ey, 3.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 6.5, ey, 3.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (mood === 'shocked_goofy') {
    for (const ex of [cx - 5.5, cx + 6.5]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ex, ey - 1, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + 0.8, ey - 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!isLowQuality) {
      for (let i = 0; i < 3; i++) {
        const a = frame * 0.22 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#facc15';
        ctx.fillRect(Math.cos(a) * 18 - 3, -55 + Math.sin(a) * 4, 6, 6);
      }
    }
  } else if (mood === 'hyped_stars') {
    for (const ex of [cx - 5.5, cx + 6.5]) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex, ey, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(ex + 0.8, ey - 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Standard / Goofy / Angry / Smug / Laughing LEGO Eyes
    ctx.fillStyle = '#0f172a';
    const leftEyeH = mood === 'goofy_grin' ? 1.2 : 3.1; // Wink!
    ctx.beginPath();
    ctx.ellipse(cx - 5.5, ey, 2.8, leftEyeH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 6.5, ey, 3.1, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 7.4, ey - 1, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Expressive Eyebrows
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    if (mood === 'angry' || mood === 'steam_ears') {
      ctx.beginPath();
      ctx.moveTo(cx - 9.5, ey - 6.5);
      ctx.lineTo(cx - 2, ey - 3.5);
      ctx.moveTo(cx + 10.5, ey - 6.5);
      ctx.lineTo(cx + 3, ey - 3.5);
      ctx.stroke();
    } else if (mood === 'smug_brow') {
      ctx.beginPath();
      ctx.moveTo(cx - 9, ey - 5);
      ctx.lineTo(cx - 2, ey - 5);
      ctx.moveTo(cx + 3, ey - 7.5);
      ctx.quadraticCurveTo(cx + 7, ey - 10, cx + 10.5, ey - 6.5);
      ctx.stroke();
    }
  }

  // Animated Mouths!
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  if (mood === 'goofy_grin' || mood === 'maniacal_laugh') {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx + 0.5, -16, 7.2, 0.05, Math.PI - 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 4.5, -16, 10, 3);
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(cx + 1, -11, 3.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'angry' || mood === 'steam_ears') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 5.5, -16, 12, 4.8);
    ctx.strokeRect(cx - 5.5, -16, 12, 4.8);
    ctx.beginPath();
    ctx.moveTo(cx - 1.5, -16);
    ctx.lineTo(cx - 1.5, -11.2);
    ctx.moveTo(cx + 2.5, -16);
    ctx.lineTo(cx + 2.5, -11.2);
    ctx.stroke();
  } else if (mood === 'tongue_focus') {
    ctx.beginPath();
    ctx.moveTo(cx - 4, -15);
    ctx.lineTo(cx + 6, -15);
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(cx + 4.5, -12.5, 2.8, 3.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'whistle_bounce') {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx + 2, -14, 2.6, 0, Math.PI * 2);
    ctx.fill();
    if (!isLowQuality) {
      // Musical whistle notes floating!
      const ny = -44 - Math.sin(whistleNotesPhase) * 6;
      ctx.fillStyle = '#22c55e';
      ctx.font = '900 13px sans-serif';
      ctx.fillText('♪', cx + 16, ny);
    }
  } else if (mood === 'shocked_goofy') {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(cx + 0.5, -13.5, 4.2, 5.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic LEGO Smile!
    ctx.beginPath();
    ctx.arc(cx + 0.5, -17.5, 6.2, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawFullLegoMan3Canvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: LegoMan3Angles,
  isLowQuality = false
) {
  const pose = computeLegoMan3Pose(frame, state, angles);

  ctx.save();
  ctx.translate(pose.bodyX, 0);

  // 1. Floor shadow
  const airRatio = Math.max(0.45, Math.min(1.15, 1 + pose.bobY / 60));
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(2, 1.5, 34 * airRatio, 8 * airRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -44 + pose.bobY);

  // 2. Back Leg
  drawLego3Leg(ctx, -4, 14, pose.lLegAngle, false);

  // 3. Classic Blue Waist Brick + Goofy Gold Belt Buckle
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-18, 6, 36, 10, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-5, 8, 12, 6);
  ctx.strokeRect(-5, 8, 12, 6);

  // 4. Front Leg
  drawLego3Leg(ctx, 4, 14, pose.rLegAngle, true);

  // 5. Upper Body Pivot
  ctx.save();
  ctx.translate(0, 6);
  ctx.rotate(pose.torsoPitch);
  ctx.scale(pose.torsoSquashX, pose.torsoSquashY);

  // Back Arm
  drawLego3Arm(
    ctx,
    -15,
    -36,
    pose.backArmAngle,
    pose.backForearmBend,
    pose.backArmReach,
    pose.backClawScale,
    false,
    'none',
    frame
  );

  // Classic Red LEGO Torso with Quirky Crooked Polka-Dot Bowtie & Audacity Star
  const torsoGrad = ctx.createLinearGradient(-22, -42, 22, 0);
  torsoGrad.addColorStop(0, '#991b1b');
  torsoGrad.addColorStop(0.45, '#dc2626');
  torsoGrad.addColorStop(1, '#b91c1c');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-17, -42);
  ctx.lineTo(17, -42);
  ctx.lineTo(22, 0);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Goofy Crooked Bowtie & Yellow Overall Straps Print!
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-11, -41, 5, 40);
  ctx.fillRect(6, -41, 5, 40);
  ctx.save();
  ctx.translate(2, -33);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#22c55e';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-8, -5);
  ctx.lineTo(0, 0);
  ctx.lineTo(-8, 5);
  ctx.closePath();
  ctx.moveTo(8, -5);
  ctx.lineTo(0, 0);
  ctx.lineTo(8, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Head + 12 Animated Expressions
  drawGoofyAudacityHead(ctx, pose, frame, isLowQuality);

  // Loose Juggled 2x1 Brick when idle mood === 'juggle_brick'!
  if (pose.prop === 'juggle_brick') {
    const jx = Math.sin(pose.jugglePhase) * 18 + 6;
    const jy = -52 - Math.abs(Math.cos(pose.jugglePhase)) * 22;
    ctx.save();
    ctx.translate(jx, jy);
    ctx.rotate(pose.jugglePhase * 1.4);
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-10, -5, 20, 10);
    ctx.strokeRect(-10, -5, 20, 10);
    ctx.fillRect(-7, -8, 5, 3);
    ctx.fillRect(2, -8, 5, 3);
    ctx.restore();
  }

  // Front Arm + Goofy Props!
  drawLego3Arm(
    ctx,
    13,
    -36,
    pose.frontArmAngle,
    pose.frontForearmBend,
    pose.frontArmReach,
    pose.frontClawScale,
    true,
    pose.prop,
    frame
  );

  ctx.restore(); // end upper body
  ctx.restore(); // end vertical body offset
  ctx.restore();
}
