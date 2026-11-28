/**
 * Gangster — Pure Stickman Mafia / Street Gangster Fighter (Canvas, No SVG)
 * - Articulated stickman proportions with tailored pinstripe jacket, crimson tie, gold '$' chain
 * - Tilted noir fedora, dark shades with animated glint, smoking fat blunt + smoke clouds
 * - Black Gangster Vans with open sliding door & armed stickman gang homies teaming up
 * - Brass knuckles, Golden Cane, Drum-Mag Tommy Gun, Concrete Shoes & Syndicate Safe
 */

export const GANGSTER_SCALE = 1.12;
export const GANGSTER_MAX_HP = 1350;
export const GANGSTER_COMBO_MAX_HITS = 5;
export const GANGSTER_COMBO_WINDOW_FRAMES = 95;
export const GANGSTER_FAR_M1_COOLDOWN_FRAMES = 42;

export type GangsterMood =
  | 'cool_shades'
  | 'cigar_puff'
  | 'coin_flip'
  | 'fedora_tip'
  | 'watch_check'
  | 'knuckle_crack'
  | 'smirk_glint'
  | 'scowl_don'
  | 'shocked_shades';

export const GANGSTER_IDLE_ANIMATIONS: readonly GangsterMood[] = [
  'cool_shades',
  'cigar_puff',
  'coin_flip',
  'fedora_tip',
  'watch_check',
  'knuckle_crack',
  'smirk_glint',
] as const;

export type GangsterProp =
  | 'none'
  | 'brass_knuckles'
  | 'gold_cane'
  | 'tommy_gun'
  | 'cigar_flick'
  | 'gold_coin';

export interface GangsterComboStepSpec {
  step: 1 | 2 | 3 | 4 | 5;
  name: string;
  prop: GangsterProp;
  stateName: 'punch_1' | 'punch_2' | 'punch_3' | 'punch_4' | 'punch_5';
  hitDelayMs: number;
  durationMs: number;
  rangePx: number;
  lungeVelX: number;
  damageType: 'gangster_hit_1' | 'gangster_hit_2' | 'gangster_hit_3' | 'gangster_hit_4' | 'gangster_hit_5';
  hitStopFrames: number;
  screenShake: number;
}

export const GANGSTER_COMBO_STEPS: readonly GangsterComboStepSpec[] = [
  {
    step: 1,
    name: 'BRASS KNUCKLE JAB',
    prop: 'brass_knuckles',
    stateName: 'punch_1',
    hitDelayMs: 95,
    durationMs: 215,
    rangePx: 145,
    lungeVelX: 9,
    damageType: 'gangster_hit_1',
    hitStopFrames: 4,
    screenShake: 9,
  },
  {
    step: 2,
    name: 'GOLDEN CANE HOOK',
    prop: 'gold_cane',
    stateName: 'punch_2',
    hitDelayMs: 115,
    durationMs: 240,
    rangePx: 162,
    lungeVelX: 10.5,
    damageType: 'gangster_hit_2',
    hitStopFrames: 5,
    screenShake: 12,
  },
  {
    step: 3,
    name: 'SIGNET RING BACKHAND',
    prop: 'brass_knuckles',
    stateName: 'punch_3',
    hitDelayMs: 125,
    durationMs: 255,
    rangePx: 155,
    lungeVelX: 11,
    damageType: 'gangster_hit_3',
    hitStopFrames: 6,
    screenShake: 15,
  },
  {
    step: 4,
    name: 'TOMMY-GUN PISTOL WHIP',
    prop: 'tommy_gun',
    stateName: 'punch_4',
    hitDelayMs: 145,
    durationMs: 280,
    rangePx: 170,
    lungeVelX: 12,
    damageType: 'gangster_hit_4',
    hitStopFrames: 7,
    screenShake: 18,
  },
  {
    step: 5,
    name: 'CONCRETE-BOOT FINISHER',
    prop: 'brass_knuckles',
    stateName: 'punch_5',
    hitDelayMs: 165,
    durationMs: 345,
    rangePx: 182,
    lungeVelX: 14,
    damageType: 'gangster_hit_5',
    hitStopFrames: 10,
    screenShake: 28,
  },
];

export const GANGSTER_UPPERCUT_SPEC = {
  name: 'DON CANE SKY-HOOK',
  prop: 'gold_cane' as GangsterProp,
  hitDelayMs: 125,
  durationMs: 295,
  rangePx: 165,
  damageType: 'gangster_uppercut' as const,
  hitStopFrames: 8,
  screenShake: 20,
};

export function getGangsterComboStepSpec(comboIndex: number): GangsterComboStepSpec {
  const clamped = Math.max(1, Math.min(GANGSTER_COMBO_MAX_HITS, Math.floor(comboIndex))) - 1;
  return GANGSTER_COMBO_STEPS[clamped];
}

// ============================================================================
// Flying Cash Bills, Gold Coins & Brass Shell Casings
// ============================================================================

export type GangsterParticleKind = 'bill' | 'coin' | 'shell';

export interface GangsterParticle {
  kind: GangsterParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
}

export function createGangsterLootBurst(
  x: number,
  y: number,
  dir: number,
  count = 10,
  isHeavy = false
): GangsterParticle[] {
  const list: GangsterParticle[] = [];
  for (let i = 0; i < count; i++) {
    const spread = count > 1 ? i / (count - 1) - 0.5 : 0;
    const kind: GangsterParticleKind = i % 3 === 0 ? 'coin' : i % 3 === 1 ? 'bill' : 'shell';
    const spd = isHeavy ? 10 : 6.5;
    list.push({
      kind,
      x: x + spread * 20,
      y: y + ((i % 3) - 1) * 10,
      vx: dir * (spd * 0.4 + (i % 4) * 1.8) + spread * 10,
      vy: -4.2 - (i % 4) * (isHeavy ? 2.2 : 1.5),
      rot: spread * 2.2,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (kind === 'bill' ? 0.12 : 0.25),
      life: kind === 'bill' ? 54 : 42,
      maxLife: kind === 'bill' ? 54 : 42,
    });
  }
  return list;
}

export function stepGangsterParticles(
  particles: GangsterParticle[],
  ts: number,
  floorY: number
): GangsterParticle[] {
  const next: GangsterParticle[] = [];
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const gravity = p.kind === 'bill' ? 0.16 : 0.52;
    const drag = p.kind === 'bill' ? 0.94 : 0.98;
    const flutter = p.kind === 'bill' ? Math.sin(p.life * 0.32) * 0.85 : 0;
    let vx = p.vx * drag;
    let vy = p.vy + gravity * ts;
    const x = p.x + (vx + flutter) * ts;
    let y = p.y + vy * ts;
    let rot = p.rot + p.rotSpeed * ts;

    if (y >= floorY - 4) {
      y = floorY - 4;
      if (p.kind !== 'bill' && Math.abs(vy) > 2) {
        vy = -vy * 0.44;
        vx *= 0.72;
      } else {
        vy = 0;
        vx *= 0.84;
      }
    }

    const life = p.life - ts;
    if (life > 0) {
      next.push({ ...p, x, y, vx, vy, rot, life });
    }
  }
  return next;
}

export function drawGangsterParticles(
  ctx: CanvasRenderingContext2D,
  particles: GangsterParticle[],
  isLowQuality = false
) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const alpha = Math.max(0, Math.min(1, p.life / 12));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = alpha;

    if (p.kind === 'bill') {
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-9, -4.5, 18, 9);
      ctx.strokeRect(-9, -4.5, 18, 9);
      if (!isLowQuality) {
        ctx.fillStyle = '#bbf7d0';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 0.5);
      }
    } else if (p.kind === 'coin') {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Brass Tommy-gun shell casing
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 1;
      ctx.fillRect(-4, -2, 8, 4);
      ctx.strokeRect(-4, -2, 8, 4);
    }

    ctx.restore();
  }
}

// ============================================================================
// Tommy-Gun Tracer Shots, Mob Cars, Concrete Blocks & Noir Visuals
// ============================================================================

export interface GangsterBulletShot {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  radius: number;
  life: number;
  hasHit: boolean;
}

export function drawGangsterBulletShots(
  ctx: CanvasRenderingContext2D,
  shots: GangsterBulletShot[],
  isLowQuality = false
) {
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    ctx.save();
    ctx.translate(s.x, s.y);
    const angle = Math.atan2(s.vy, s.vx);
    ctx.rotate(angle);

    // Hot gold-amber tracer streak
    const grad = ctx.createLinearGradient(-34, 0, 10, 0);
    grad.addColorStop(0, 'rgba(251, 191, 36, 0)');
    grad.addColorStop(0.6, '#f59e0b');
    grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad;
    ctx.fillRect(-34, -2.5, 44, 5);

    if (!isLowQuality) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(6, 0, 5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export interface GangsterMobCar {
  id: number;
  x: number;
  groundY: number;
  dir: number;
  vx: number;
  life: number;
  maxLife: number;
  isLimousine: boolean;
  vehicleType?: 'van' | 'sedan' | 'limo';
}

export function createGangsterMobCar(
  id: number,
  x: number,
  groundY: number,
  dir: number,
  opts?: { vx?: number; maxLife?: number; isLimousine?: boolean; vehicleType?: 'van' | 'sedan' | 'limo' }
): GangsterMobCar {
  const maxLife = opts?.maxLife ?? 82;
  const isLimousine = opts?.isLimousine ?? false;
  return {
    id,
    x,
    groundY,
    dir,
    vx: opts?.vx ?? dir * 13.5,
    life: maxLife,
    maxLife,
    isLimousine,
    vehicleType: opts?.vehicleType ?? (isLimousine ? 'van' : 'van'),
  };
}

export function stepGangsterMobCars(cars: GangsterMobCar[], ts: number): GangsterMobCar[] {
  const next: GangsterMobCar[] = [];
  for (let i = 0; i < cars.length; i++) {
    const c = cars[i];
    const life = c.life - ts;
    if (life <= 0) continue;
    next.push({
      ...c,
      x: c.x + c.vx * ts,
      life,
    });
  }
  return next;
}

export function drawGangsterMobCars(
  ctx: CanvasRenderingContext2D,
  cars: GangsterMobCar[],
  animFrame: number,
  isLowQuality = false
) {
  for (let i = 0; i < cars.length; i++) {
    const c = cars[i];
    const alpha = Math.max(0, Math.min(1, c.life / 12));
    const isVan = (c.vehicleType ?? 'van') === 'van';
    const len = c.isLimousine ? 245 : isVan ? 216 : 196;

    ctx.save();
    ctx.translate(c.x, c.groundY);
    ctx.scale(c.dir >= 0 ? 1 : -1, 1);
    ctx.globalAlpha = alpha;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath();
    ctx.ellipse(0, 2, len * 0.56, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Headlight beam
    if (!isLowQuality) {
      const beam = ctx.createLinearGradient(len * 0.45, -28, len * 0.45 + 140, -20);
      beam.addColorStop(0, 'rgba(254, 240, 138, 0.58)');
      beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(len * 0.45, -38);
      ctx.lineTo(len * 0.45 + 140, -68);
      ctx.lineTo(len * 0.45 + 140, 0);
      ctx.lineTo(len * 0.45, -20);
      ctx.closePath();
      ctx.fill();
    }

    if (isVan) {
      // Boxy Black Gangster Van Body with Gold & Crimson Trim
      ctx.fillStyle = '#090d16';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-len * 0.48, -18);
      ctx.lineTo(-len * 0.48, -94);
      ctx.quadraticCurveTo(-len * 0.48, -104, -len * 0.41, -104);
      ctx.lineTo(len * 0.25, -104);
      ctx.lineTo(len * 0.39, -66);
      ctx.lineTo(len * 0.49, -56);
      ctx.lineTo(len * 0.49, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold & Crimson Gang Pinstripe Along Van Side
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-len * 0.46, -42, len * 0.93, 4);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-len * 0.46, -37, len * 0.93, 2.5);

      // Front Windshield (Tinted)
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(len * 0.23, -97);
      ctx.lineTo(len * 0.36, -66);
      ctx.lineTo(len * 0.14, -66);
      ctx.lineTo(len * 0.14, -97);
      ctx.closePath();
      ctx.fill();

      // Open Sliding Van Door Bay + Armed Stickman Gang Homies Inside!
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-len * 0.28, -95, len * 0.36, 52);
      ctx.strokeRect(-len * 0.28, -95, len * 0.36, 52);

      // Slid-back door panel
      ctx.fillStyle = '#111827';
      ctx.fillRect(-len * 0.44, -95, len * 0.14, 52);
      ctx.strokeRect(-len * 0.44, -95, len * 0.14, 52);

      // Stickman Homie #1 & #2 leaning out the van door!
      for (const hx of [-len * 0.17, -len * 0.02]) {
        // Stickman head + crimson bandana + shades
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(hx, -81, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(hx - 7, -88, 14, 4);
        ctx.fillStyle = '#020617';
        ctx.fillRect(hx - 2, -83, 9, 3.8);
        // Stickman hoodie torso + outstretched arm
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(hx, -74);
        ctx.lineTo(hx, -50);
        ctx.moveTo(hx, -68);
        ctx.lineTo(hx + 18, -66);
        ctx.stroke();
        // Compact SMG / Tommy gun
        ctx.fillStyle = '#334155';
        ctx.fillRect(hx + 14, -69, 20, 4.5);
      }

      // Muzzle flashes blazing out the sliding van door!
      if (Math.floor(animFrame / 2) % 2 === 0) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(len * 0.14, -67);
        ctx.lineTo(len * 0.14 + 22, -73);
        ctx.lineTo(len * 0.14 + 16, -67);
        ctx.lineTo(len * 0.14 + 22, -61);
        ctx.closePath();
        ctx.fill();
      }

      // Chrome Grille & Headlight
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(len * 0.45, -48, 6, 26);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(len * 0.46, -30, 6.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 1930s Mafia Sedan Chassis
      ctx.fillStyle = '#090d16';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-len * 0.48, -56, len * 0.96, 38, [10, 14, 4, 4]);
      ctx.fill();
      ctx.stroke();

      // Roof Cabin
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.roundRect(-len * 0.34, -88, len * 0.56, 34, [12, 12, 0, 0]);
      ctx.fill();
      ctx.stroke();

      // Tinted mafia windows + gold trim stripe
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-len * 0.28, -81, len * 0.2, 20);
      ctx.fillRect(-len * 0.03, -81, len * 0.2, 20);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-len * 0.47, -40, len * 0.94, 3);

      // Chrome Grille & Headlight
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(len * 0.45, -48, 6, 26);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(len * 0.46, -28, 6, 0, Math.PI * 2);
      ctx.fill();

      // Tommy-gun muzzle flash out the rear window!
      if (Math.floor(animFrame / 3) % 2 === 0) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(len * 0.04, -72, 28, 5);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(len * 0.04 + 28, -70);
        ctx.lineTo(len * 0.04 + 46, -77);
        ctx.lineTo(len * 0.04 + 40, -70);
        ctx.lineTo(len * 0.04 + 46, -63);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Whitewall Mafia Tires
    for (const wx of [-len * 0.3, len * 0.28]) {
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(wx, -18, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(wx, -18, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(wx, -18, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

// ============================================================================
// Gang Stickman Crew Homies (Teaming Up With Gangster!)
// ============================================================================

export interface GangsterHomie {
  id: number;
  x: number;
  y: number;
  vx: number;
  dir: number;
  pose: 'punch' | 'bat' | 'gun' | 'stomp';
  bandanaColor: string;
  life: number;
  maxLife: number;
}

export function createGangsterHomie(
  id: number,
  x: number,
  y: number,
  dir: number,
  opts?: { vx?: number; pose?: GangsterHomie['pose']; bandanaColor?: string; maxLife?: number }
): GangsterHomie {
  const maxLife = opts?.maxLife ?? 72;
  return {
    id,
    x,
    y,
    vx: opts?.vx ?? dir * 3.5,
    dir,
    pose: opts?.pose ?? 'punch',
    bandanaColor: opts?.bandanaColor ?? '#dc2626',
    life: maxLife,
    maxLife,
  };
}

export function stepGangsterHomies(homies: GangsterHomie[], ts: number): GangsterHomie[] {
  const next: GangsterHomie[] = [];
  for (let i = 0; i < homies.length; i++) {
    const h = homies[i];
    const life = h.life - ts;
    if (life <= 0) continue;
    next.push({
      ...h,
      x: h.x + h.vx * ts,
      vx: h.vx * 0.92,
      life,
    });
  }
  return next;
}

export function drawGangsterHomies(
  ctx: CanvasRenderingContext2D,
  homies: GangsterHomie[],
  animFrame: number,
  isLowQuality = false
) {
  for (let i = 0; i < homies.length; i++) {
    const h = homies[i];
    const alpha = Math.max(0, Math.min(1, h.life / 12));
    const swing = Math.sin(animFrame * 0.55 + h.id) * 0.45;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.scale(h.dir >= 0 ? 1 : -1, 1);
    ctx.globalAlpha = alpha;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pure stickman gang homie in black hoodie & bandana!
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    // Legs
    ctx.moveTo(-4, -36);
    ctx.lineTo(-14, 0);
    ctx.moveTo(4, -36);
    ctx.lineTo(14, 0);
    // Torso
    ctx.moveTo(0, -36);
    ctx.lineTo(0, -76);
    // Attacking arms
    ctx.moveTo(-2, -70);
    ctx.lineTo(24, -72 + swing * 18);
    ctx.moveTo(2, -68);
    ctx.lineTo(-14, -56);
    ctx.stroke();

    // Bandana & Gold Chain
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -68, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Stickman Head + Bandana + Shades
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -90, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gang Bandana
    ctx.fillStyle = h.bandanaColor;
    ctx.fillRect(-11, -101, 22, 6.5);
    ctx.beginPath();
    ctx.moveTo(-11, -98);
    ctx.lineTo(-18, -94);
    ctx.lineTo(-16, -90);
    ctx.closePath();
    ctx.fill();

    // Dark shades
    ctx.fillStyle = '#020617';
    ctx.fillRect(-2, -93, 13, 5);

    // Homie Weapon / Prop
    if (h.pose === 'bat') {
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(22, -72 + swing * 18);
      ctx.lineTo(42, -96 + swing * 22);
      ctx.stroke();
    } else if (h.pose === 'gun') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(22, -76 + swing * 12, 22, 5.5);
      if (!isLowQuality && Math.floor(animFrame / 2) % 2 === 0) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(46, -73 + swing * 12, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(25, -72 + swing * 18, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export type GangsterVisualKind =
  | 'noir_burst'
  | 'mafia_shockwave'
  | 'concrete_block'
  | 'syndicate_safe'
  | 'noir_spotlight'
  | 'smoke_puff';

export interface GangsterVisual {
  kind: GangsterVisualKind;
  x: number;
  y: number;
  groundY?: number;
  dir: number;
  scale: number;
  color: string;
  accentColor: string;
  label?: string;
  dropOffsetY?: number;
  life: number;
  maxLife: number;
}

export function createGangsterVisual(
  kind: GangsterVisualKind,
  x: number,
  y: number,
  dir: number,
  opts?: {
    groundY?: number;
    scale?: number;
    color?: string;
    accentColor?: string;
    label?: string;
    dropOffsetY?: number;
    life?: number;
  }
): GangsterVisual {
  const maxLife =
    opts?.life ??
    (kind === 'syndicate_safe'
      ? 92
      : kind === 'concrete_block'
      ? 86
      : kind === 'noir_spotlight'
      ? 100
      : 26);
  return {
    kind,
    x,
    y,
    groundY: opts?.groundY ?? y,
    dir,
    scale: opts?.scale ?? 1,
    color: opts?.color ?? '#fbbf24',
    accentColor: opts?.accentColor ?? '#dc2626',
    label: opts?.label,
    dropOffsetY: opts?.dropOffsetY ?? (kind === 'syndicate_safe' ? -240 : 0),
    life: maxLife,
    maxLife,
  };
}

export function stepGangsterVisuals(visuals: GangsterVisual[], ts: number): GangsterVisual[] {
  const next: GangsterVisual[] = [];
  for (let i = 0; i < visuals.length; i++) {
    const v = visuals[i];
    const life = v.life - ts;
    if (life <= 0) continue;
    let dropOffsetY = v.dropOffsetY ?? 0;
    if (v.kind === 'syndicate_safe' && dropOffsetY < 0) {
      dropOffsetY = Math.min(0, dropOffsetY + 24 * ts);
    }
    next.push({ ...v, dropOffsetY, life });
  }
  return next;
}

export function drawGangsterVisuals(
  ctx: CanvasRenderingContext2D,
  visuals: GangsterVisual[],
  isLowQuality = false
) {
  for (let i = 0; i < visuals.length; i++) {
    const v = visuals[i];
    const progress = 1 - v.life / v.maxLife;
    const alpha = Math.max(0, Math.min(1, v.life / Math.min(12, v.maxLife)));
    ctx.save();
    ctx.globalAlpha = alpha;

    if (v.kind === 'noir_spotlight') {
      const grad = ctx.createLinearGradient(v.x, 0, v.x, v.groundY ?? v.y);
      grad.addColorStop(0, 'rgba(220, 38, 38, 0.04)');
      grad.addColorStop(0.65, 'rgba(251, 191, 36, 0.24)');
      grad.addColorStop(1, 'rgba(251, 191, 36, 0.42)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(v.x - 28, 0);
      ctx.lineTo(v.x + 28, 0);
      ctx.lineTo(v.x + 128 * v.scale, v.groundY ?? v.y);
      ctx.lineTo(v.x - 128 * v.scale, v.groundY ?? v.y);
      ctx.closePath();
      ctx.fill();
    } else if (v.kind === 'concrete_block') {
      const gy = v.groundY ?? v.y;
      ctx.translate(v.x, gy);
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-34, -30, 68, 30);
      ctx.strokeRect(-34, -30, 68, 30);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-28, -24, 56, 6);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CEMENT', 0, -10);
    } else if (v.kind === 'syndicate_safe') {
      const gy = (v.groundY ?? v.y) + (v.dropOffsetY ?? 0);
      ctx.translate(v.x, gy);
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.fillRect(-52, -92, 104, 92);
      ctx.strokeRect(-52, -92, 104, 92);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -46, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DON VAULT', 0, -74);
    } else if (v.kind === 'mafia_shockwave') {
      ctx.translate(v.x, v.y);
      const rx = (30 + progress * 95) * v.scale;
      const ry = (10 + progress * 20) * v.scale;
      ctx.strokeStyle = v.color;
      ctx.lineWidth = Math.max(2, (1 - progress) * 7);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (v.kind === 'smoke_puff') {
      ctx.translate(v.x, v.y - progress * 28);
      ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, (8 + progress * 16) * v.scale, 0, Math.PI * 2);
      ctx.fill();
    } else if (v.kind === 'noir_burst') {
      ctx.translate(v.x, v.y);
      const s = v.scale * (0.78 + Math.sin(Math.min(1, progress * 1.5) * Math.PI * 0.5) * 0.35);
      ctx.scale(s, s);
      ctx.fillStyle = '#090d16';
      ctx.strokeStyle = v.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const spikes = 10;
      for (let k = 0; k < spikes * 2; k++) {
        const a = (k * Math.PI) / spikes;
        const r = k % 2 === 0 ? 36 : 20;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r * 0.68;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (v.label && !isLowQuality) {
        ctx.font = '900 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = v.color;
        ctx.fillText(v.label, 0, 0.5);
      }
    }

    ctx.restore();
  }
}

// ============================================================================
// Pure Gangster Stickman Pose & Canvas Renderer
// ============================================================================

export interface GangsterAngles {
  head?: number;
  body?: number;
  lArm?: [number, number];
  rArm?: [number, number];
  lLeg?: [number, number];
  rLeg?: [number, number];
}

export interface GangsterPose {
  bodyX: number;
  bobY: number;
  torsoPitch: number;
  headPitch: number;
  lLegAngle: number;
  rLegAngle: number;
  lArmAngle: number;
  lForearmAngle: number;
  rArmAngle: number;
  rForearmAngle: number;
  prop: GangsterProp;
  mood: GangsterMood;
  cigarSmokePhase: number;
  shadesGlint: boolean;
}

export function getGangsterIdleMood(frame: number): GangsterMood {
  const slot = Math.floor(Math.max(0, frame) / 48) % GANGSTER_IDLE_ANIMATIONS.length;
  return GANGSTER_IDLE_ANIMATIONS[slot];
}

export function computeGangsterPose(
  frame: number,
  state: string,
  angles: GangsterAngles
): GangsterPose {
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
  const isPunch5 = state === 'punch_5';
  const isUppercut = state === 'uppercut';
  const isFar = state === 'far_m1_gangster';
  const isUlt = state.startsWith('gangster_ult');

  let mood: GangsterMood = getGangsterIdleMood(frame);
  if (isHit) mood = 'shocked_shades';
  else if (isUlt) mood = 'scowl_don';
  else if (isPunch1 || isPunch2 || isPunch3 || isPunch4 || isPunch5 || isUppercut || isFar) {
    mood = 'smirk_glint';
  }

  let bodyX = 0;
  let bobY = Math.sin(frame * 0.09) * 2;
  let torsoPitch = ((angles.body || 0) * Math.PI) / 180;
  let headPitch = ((angles.head || 0) * Math.PI) / 180;
  let lLegAngle = -0.14;
  let rLegAngle = 0.16;
  let lArmAngle = 0.28;
  let lForearmAngle = -0.45;
  let rArmAngle = -0.25;
  let rForearmAngle = -0.6;
  let prop: GangsterProp = 'none';

  if (state === 'idle' || !state) {
    if (mood === 'coin_flip') {
      prop = 'gold_coin';
      rArmAngle = -0.65 + Math.sin(frame * 0.2) * 0.18;
      rForearmAngle = -1.2;
    } else if (mood === 'fedora_tip') {
      rArmAngle = -1.75;
      rForearmAngle = -1.15;
      headPitch = 0.14;
    } else if (mood === 'watch_check') {
      lArmAngle = -0.55;
      lForearmAngle = -1.3;
      headPitch = 0.22;
    } else if (mood === 'knuckle_crack') {
      prop = 'brass_knuckles';
      lArmAngle = -0.8;
      rArmAngle = -0.8;
      lForearmAngle = -0.9;
      rForearmAngle = -0.9;
    } else if (mood === 'cigar_puff') {
      torsoPitch = -0.07;
      rArmAngle = -1.35;
      rForearmAngle = -1.1;
    }
  }

  if (isRun) {
    const stride = Math.sin(frame * 0.34);
    bobY = Math.abs(stride) * -4.5;
    torsoPitch = 0.22;
    lLegAngle = stride * 0.72;
    rLegAngle = -stride * 0.72;
    lArmAngle = -stride * 0.85;
    rArmAngle = stride * 0.85;
    lForearmAngle = -0.65;
    rForearmAngle = -0.65;
  } else if (isDash) {
    bodyX = 6;
    bobY = -6;
    torsoPitch = 0.4;
    lLegAngle = -0.55;
    rLegAngle = 0.65;
    lArmAngle = 1.1;
    rArmAngle = -1.25;
  } else if (isJump) {
    bobY = -12;
    lLegAngle = -0.38;
    rLegAngle = 0.48;
    lArmAngle = -1.2;
    rArmAngle = -1.8;
  } else if (isHit) {
    torsoPitch = -0.35;
    headPitch = -0.3;
    lLegAngle = 0.35;
    rLegAngle = -0.2;
    lArmAngle = -2.1;
    rArmAngle = 1.8;
  } else if (isPunch1) {
    const t = Math.min(1, frame / 8);
    prop = 'brass_knuckles';
    torsoPitch = 0.24 * t;
    rArmAngle = -1.52 * t;
    rForearmAngle = 0.05;
    lArmAngle = 0.55;
    rLegAngle = -0.35;
  } else if (isPunch2) {
    const t = Math.min(1, frame / 10);
    prop = 'gold_cane';
    torsoPitch = 0.3 * t;
    rArmAngle = -1.45 * t;
    rForearmAngle = -0.25;
    lLegAngle = 0.4;
  } else if (isPunch3) {
    const t = Math.min(1, frame / 10);
    prop = 'brass_knuckles';
    torsoPitch = -0.18 + 0.44 * t;
    lArmAngle = -1.58 * t;
    lForearmAngle = 0.08;
    rArmAngle = 0.75;
  } else if (isPunch4) {
    const t = Math.min(1, frame / 11);
    prop = 'tommy_gun';
    torsoPitch = 0.32 * t;
    rArmAngle = -1.65 * t;
    rForearmAngle = -0.3;
  } else if (isPunch5) {
    const t = Math.min(1, frame / 12);
    prop = 'brass_knuckles';
    torsoPitch = 0.42 * t;
    rArmAngle = -1.5 * t;
    rForearmAngle = 0.1;
    rLegAngle = 0.65 * t;
    lLegAngle = -0.45;
  } else if (isUppercut) {
    const t = Math.min(1, frame / 10);
    prop = 'gold_cane';
    bobY = -10 * t;
    torsoPitch = -0.22 * t;
    rArmAngle = -2.65 * t;
    rForearmAngle = -0.2;
  } else if (isFar) {
    prop = 'tommy_gun';
    torsoPitch = -0.06;
    rArmAngle = -1.55;
    rForearmAngle = 0;
    lArmAngle = -1.2;
    lForearmAngle = -0.4;
  } else if (state === 'gangster_ult1_driveby') {
    prop = 'tommy_gun';
    torsoPitch = 0.12;
    rArmAngle = -1.52;
    rForearmAngle = 0;
    lArmAngle = -1.25;
  } else if (state === 'gangster_ult2_beatdown') {
    prop = 'gold_cane';
    torsoPitch = Math.sin(frame * 0.55) * 0.32;
    rArmAngle = -1.6 + Math.sin(frame * 0.6) * 0.85;
    lArmAngle = -1.3 - Math.sin(frame * 0.6) * 0.75;
  } else if (state === 'gangster_ult3_cement') {
    prop = 'brass_knuckles';
    torsoPitch = 0.15;
    rArmAngle = -2.4;
    lArmAngle = 0.5;
  } else if (state === 'gangster_ult4_godfather') {
    prop = frame > 45 ? 'cigar_flick' : 'tommy_gun';
    torsoPitch = -0.14;
    rArmAngle = frame > 45 ? -1.45 : -1.52;
    rForearmAngle = 0;
  }

  return {
    bodyX,
    bobY,
    torsoPitch,
    headPitch,
    lLegAngle,
    rLegAngle,
    lArmAngle,
    lForearmAngle,
    rArmAngle,
    rForearmAngle,
    prop,
    mood,
    cigarSmokePhase: frame * 0.12,
    shadesGlint: mood === 'smirk_glint' || frame % 90 < 14,
  };
}

function drawGangsterStickLimb(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  upperAngle: number,
  forearmOffset: number,
  upperLen: number,
  lowerLen: number,
  strokeColor: string,
  lineWidth: number,
  pinstripeColor: string,
  isLeg: boolean,
  prop: GangsterProp,
  frame: number
) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(upperAngle);

  // Upper limb (slender stickman proportions + tailored pinstripe suit sleeve/leg)
  ctx.lineCap = 'round';
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, upperLen);
  ctx.stroke();

  // Pinstripe line down sleeve/trouser
  ctx.strokeStyle = pinstripeColor;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-1.2, 2);
  ctx.lineTo(-1.2, upperLen - 2);
  ctx.stroke();

  ctx.translate(0, upperLen);
  ctx.rotate(forearmOffset);

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth - 0.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, lowerLen);
  ctx.stroke();

  ctx.translate(0, lowerLen);

  if (isLeg) {
    // Classic Black & White Two-Tone Mafia Wingtip Shoe!
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-4, -2, 16, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-3, -1.5, 7, 5);
  } else {
    // Stickman Hand + Gold Brass Knuckles / Mafia Prop
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 1, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (prop === 'brass_knuckles') {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.3;
      ctx.fillRect(-4.5, -2, 10, 6.5);
      ctx.strokeRect(-4.5, -2, 10, 6.5);
    } else if (prop === 'gold_cane') {
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 44);
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(4, 2, 5.5, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-2, 40, 4, 6);
    } else if (prop === 'tommy_gun') {
      // Classic 1930s Chicago Typewriter Drum-Mag Tommy Gun!
      ctx.save();
      ctx.rotate(Math.PI * 0.5);
      ctx.fillStyle = '#78350f'; // Wood stock & grip
      ctx.fillRect(-14, -4, 14, 7);
      ctx.fillRect(-3, 2, 5, 9);
      ctx.fillStyle = '#1e293b'; // Receiver & cooling-finned barrel
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.fillRect(0, -5, 34, 6.5);
      ctx.strokeRect(0, -5, 34, 6.5);
      // Iconic Round Drum Magazine!
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(10, 7, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Muzzle flash flicker
      if (Math.floor(frame / 2) % 2 === 0) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(34, -2);
        ctx.lineTo(48, -7);
        ctx.lineTo(43, -2);
        ctx.lineTo(48, 3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (prop === 'gold_coin') {
      const cy = -14 - Math.abs(Math.sin(frame * 0.28)) * 18;
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(2, cy, 4.5, 4.5 * Math.abs(Math.cos(frame * 0.35)), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawFullGangsterCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: GangsterAngles,
  isLowQuality = false
) {
  const pose = computeGangsterPose(frame, state, angles);

  ctx.save();
  ctx.translate(pose.bodyX, 0);

  // 1. Floor Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -56 + pose.bobY);

  // 2. Back Leg (Pinstripe Trousers + Two-Tone Mafia Shoe)
  drawGangsterStickLimb(
    ctx,
    -3,
    14,
    pose.lLegAngle,
    0.08,
    20,
    20,
    '#0f172a',
    7,
    'rgba(248, 250, 252, 0.45)',
    true,
    'none',
    frame
  );

  // 3. Front Leg
  drawGangsterStickLimb(
    ctx,
    3,
    14,
    pose.rLegAngle,
    0.08,
    20,
    20,
    '#020617',
    7.4,
    'rgba(248, 250, 252, 0.6)',
    true,
    'none',
    frame
  );

  // 4. Upper Stickman Torso Pivot (Tailored Pinstripe Suit Jacket + Crimson Tie + Gold '$' Chain)
  ctx.save();
  ctx.translate(0, 14);
  ctx.rotate(pose.torsoPitch);

  // Back Arm
  drawGangsterStickLimb(
    ctx,
    -4,
    -38,
    pose.lArmAngle,
    pose.lForearmAngle,
    18,
    16,
    '#0f172a',
    6.2,
    'rgba(248, 250, 252, 0.45)',
    false,
    pose.prop === 'brass_knuckles' ? 'brass_knuckles' : 'none',
    frame
  );

  // Slender Stickman Suit Torso (Clean Tailored Noir Silhouette)
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-7.5, -42);
  ctx.lineTo(7.5, -42);
  ctx.lineTo(6.5, 2);
  ctx.lineTo(-6.5, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pinstripes on Jacket
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.4)';
  ctx.lineWidth = 1;
  for (const px of [-4, 4]) {
    ctx.beginPath();
    ctx.moveTo(px, -40);
    ctx.lineTo(px, 0);
    ctx.stroke();
  }

  // White Shirt V-Collar + Crimson Mobster Tie
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-3.8, -42);
  ctx.lineTo(3.8, -42);
  ctx.lineTo(0, -24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-1.8, -40);
  ctx.lineTo(1.8, -40);
  ctx.lineTo(2.4, -22);
  ctx.lineTo(0, -18);
  ctx.lineTo(-2.4, -22);
  ctx.closePath();
  ctx.fill();

  // Gold Dollar-Sign '$' Mobster Chain
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -34, 5.5, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(0, -27.5, 3, 0, Math.PI * 2);
  ctx.fill();

  // 5. Stickman Head + Mafia Shades + Tilted Noir Fedora + Cigar!
  ctx.save();
  ctx.translate(0, -56);
  ctx.rotate(pose.headPitch);

  // Classic Stickman Circle Head
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dark Mafia Sunglasses!
  const shadesShiftY = pose.mood === 'shocked_shades' ? 2.5 : 0;
  ctx.fillStyle = '#020617';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-3, -4 + shadesShiftY, 15.5, 6);
  ctx.strokeRect(-3, -4 + shadesShiftY, 15.5, 6);
  if (pose.shadesGlint && !isLowQuality) {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -3 + shadesShiftY);
    ctx.lineTo(3, 1.5 + shadesShiftY);
    ctx.moveTo(7, -3 + shadesShiftY);
    ctx.lineTo(10, 1.5 + shadesShiftY);
    ctx.stroke();
  }

  // Smirk / Scowl + Lit Cigar + Curling Smoke!
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (pose.mood === 'shocked_shades') {
    ctx.arc(5, 6, 2.8, 0, Math.PI * 2);
  } else {
    ctx.moveTo(1, 5.5);
    ctx.quadraticCurveTo(5, 7.5, 9, 4.5);
  }
  ctx.stroke();

  // Lit Thick Rolled Blunt sticking out right side of mouth!
  ctx.save();
  ctx.translate(8.2, 5.0);
  ctx.rotate(0.24);
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 0.9;
  ctx.fillRect(0, -2.1, 13.5, 4.2);
  ctx.strokeRect(0, -2.1, 13.5, 4.2);
  ctx.fillStyle = '#cbd5e1'; // Ash ring
  ctx.fillRect(11.5, -2.1, 2.2, 4.2);
  ctx.fillStyle = '#ef4444'; // Glowing ember
  ctx.fillRect(13.2, -2.0, 2.6, 4.0);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(14.5, -1.2, 1.5, 2.4);
  ctx.restore();

  if (!isLowQuality) {
    for (let k = 0; k < 3; k++) {
      const cy = ((pose.cigarSmokePhase + k * 0.33) % 1);
      ctx.fillStyle = `rgba(226, 232, 240, ${(1 - cy) * 0.62})`;
      ctx.beginPath();
      ctx.arc(22 + Math.sin(cy * 6.5 + k) * 4, 1 - cy * 22, 2.8 + cy * 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tilted Classic Noir Fedora Hat with Crisp White/Gold Hatband!
  ctx.save();
  ctx.translate(0, -9);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.6;
  // Wide Fedora Brim
  ctx.beginPath();
  ctx.ellipse(1, 0, 19, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Fedora Crown
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-8, -12);
  ctx.lineTo(0, -10);
  ctx.lineTo(9, -12);
  ctx.lineTo(11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Crisp White + Gold Hatband
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-10.2, -3.5, 20.4, 3);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(4, -3.5, 4, 3);
  ctx.restore();

  ctx.restore(); // end head

  // 6. Front Arm + Gangster Props
  drawGangsterStickLimb(
    ctx,
    4,
    -38,
    pose.rArmAngle,
    pose.rForearmAngle,
    18,
    16,
    '#020617',
    6.6,
    'rgba(248, 250, 252, 0.6)',
    false,
    pose.prop,
    frame
  );

  ctx.restore(); // end upper torso
  ctx.restore(); // end body offset
  ctx.restore();
}
