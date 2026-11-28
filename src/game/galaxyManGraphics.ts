/**
 * Full-body Cosmic Sovereign renderer, Skin system (Nebula Prime & Void Eclipse),
 * keyframed animations, 5 Ultimates (Supernova, Black Hole, Meteor Shower,
 * Constellation Astral Blitz, Galactic Quasar Beam), and cosmic combat VFX
 * for GALAXY MAN.
 */

export const GALAXYMAN_SCALE = 1.14;
export const GALAXYMAN_MAX_HP = 1200;
export const GALAXY_COMBO_MAX_HITS = 5;
export const GALAXY_COMBO_WINDOW_FRAMES = 85;
export const GALAXYMAN_FAR_M1_COOLDOWN_FRAMES = 84; // 1.4s cooldown

export type GalaxySkinId = 'nebula_prime' | 'crimson_eclipse';

export interface GalaxySkinPalette {
  id: GalaxySkinId;
  name: string;
  subtitle: string;
  badgeColor: string;
  bodyDeep: string;
  bodyMid: string;
  bodyGlow: string;
  armorPrimary: string;
  armorTrim: string;
  capeOuter: string;
  capeInner: string;
  coreCenter: string;
  coreRim: string;
  ringA: string;
  ringB: string;
  moonA: string;
  moonB: string;
  visorColor: string;
  constellationLine: string;
  starSparkA: string;
  starSparkB: string;
  beamOuter: string;
  beamInner: string;
}

export const GALAXY_SKINS: Record<GalaxySkinId, GalaxySkinPalette> = {
  nebula_prime: {
    id: 'nebula_prime',
    name: 'Nebula Prime',
    subtitle: 'Cosmic Starlight Sovereign',
    badgeColor: '#38bdf8',
    bodyDeep: '#09071d',
    bodyMid: '#3b0764',
    bodyGlow: '#0ea5e9',
    armorPrimary: '#1e1b4b',
    armorTrim: '#facc15',
    capeOuter: '#0f172a',
    capeInner: '#6d28d9',
    coreCenter: '#020617',
    coreRim: '#38bdf8',
    ringA: '#38bdf8',
    ringB: '#facc15',
    moonA: '#fde047',
    moonB: '#22d3ee',
    visorColor: '#67e8f9',
    constellationLine: 'rgba(125, 211, 252, 0.82)',
    starSparkA: '#38bdf8',
    starSparkB: '#fde047',
    beamOuter: '#7c3aed',
    beamInner: '#38bdf8',
  },
  crimson_eclipse: {
    id: 'crimson_eclipse',
    name: 'Void Eclipse',
    subtitle: 'Blood-Moon Event Horizon Skin',
    badgeColor: '#fb7185',
    bodyDeep: '#0a0409',
    bodyMid: '#7f1d1d',
    bodyGlow: '#f97316',
    armorPrimary: '#1c0a14',
    armorTrim: '#fbbf24',
    capeOuter: '#14060d',
    capeInner: '#991b1b',
    coreCenter: '#050205',
    coreRim: '#fb7185',
    ringA: '#fb7185',
    ringB: '#fbbf24',
    moonA: '#fbbf24',
    moonB: '#f43f5e',
    visorColor: '#fda4af',
    constellationLine: 'rgba(253, 164, 175, 0.85)',
    starSparkA: '#fb7185',
    starSparkB: '#fbbf24',
    beamOuter: '#be123c',
    beamInner: '#fbbf24',
  },
};

const GALAXY_SKIN_STORAGE_KEY = 'stickman_pro_combat_galaxy_skin';

export function getSavedGalaxySkin(): GalaxySkinId {
  try {
    const raw = localStorage.getItem(GALAXY_SKIN_STORAGE_KEY);
    if (raw === 'crimson_eclipse' || raw === 'nebula_prime') return raw;
  } catch {}
  return 'nebula_prime';
}

export function saveGalaxySkin(skin: GalaxySkinId): void {
  try {
    localStorage.setItem(GALAXY_SKIN_STORAGE_KEY, skin);
  } catch {}
}

export function cycleGalaxySkin(current: GalaxySkinId): GalaxySkinId {
  return current === 'nebula_prime' ? 'crimson_eclipse' : 'nebula_prime';
}

export interface GalaxyManAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface GalaxyManPose {
  bodyX: number;
  bobY: number;
  torsoPitch: number;
  headPitch: number;
  lArmAngle: number;
  rArmAngle: number;
  lForearmAngle: number;
  rForearmAngle: number;
  lLegAngle: number;
  rLegAngle: number;
  lKneeBend: number;
  rKneeBend: number;
  wingFlare: number;
  haloSpinSpeed: number;
  auraIntensity: number;
  smearArc: 'none' | 'jab' | 'cross' | 'kick' | 'snap' | 'nova' | 'uppercut' | 'ult';
}

export function computeGalaxyManPose(
  frame: number,
  state: string,
  angles: GalaxyManAngles
): GalaxyManPose {
  const pulse = Math.sin(frame * 0.08);
  const pose: GalaxyManPose = {
    bodyX: 0,
    bobY: -6 + pulse * 2.5,
    torsoPitch: ((angles.body * Math.PI) / 180) * 0.45,
    headPitch: ((angles.head * Math.PI) / 180) * 0.4,
    lArmAngle: -0.35 + pulse * 0.06,
    rArmAngle: 0.45 - pulse * 0.06,
    lForearmAngle: -0.55,
    rForearmAngle: -0.68,
    lLegAngle: -0.18,
    rLegAngle: 0.22,
    lKneeBend: 0.14,
    rKneeBend: 0.18,
    wingFlare: 0.35 + pulse * 0.08,
    haloSpinSpeed: 0.04,
    auraIntensity: 0.45,
    smearArc: 'none',
  };

  if (state === 'run') {
    const stride = Math.sin(frame * 0.26);
    pose.torsoPitch = 0.26;
    pose.bobY = -8 - Math.abs(stride) * 4;
    pose.lLegAngle = stride * 0.56;
    pose.rLegAngle = -stride * 0.56;
    pose.lArmAngle = -stride * 0.55;
    pose.rArmAngle = stride * 0.55;
    pose.wingFlare = 0.65;
    pose.auraIntensity = 0.7;
  } else if (state === 'dash') {
    pose.bodyX = 8;
    pose.bobY = -12;
    pose.torsoPitch = 0.45;
    pose.lArmAngle = -1.05;
    pose.rArmAngle = 0.85;
    pose.lLegAngle = -0.5;
    pose.rLegAngle = 0.4;
    pose.wingFlare = 1.0;
    pose.haloSpinSpeed = 0.16;
    pose.auraIntensity = 0.95;
  } else if (state === 'punch_1') {
    const t = Math.min(1, frame / 12);
    pose.bodyX = t * 10;
    pose.torsoPitch = 0.28 * t;
    pose.rArmAngle = 1.45 * t;
    pose.rForearmAngle = -0.08;
    pose.lArmAngle = -0.65;
    pose.smearArc = frame >= 3 && frame <= 11 ? 'jab' : 'none';
    pose.auraIntensity = 0.8;
  } else if (state === 'punch_2') {
    const t = Math.min(1, frame / 13);
    pose.bodyX = 12 * t;
    pose.torsoPitch = 0.36 * t;
    pose.lArmAngle = 1.62 * t;
    pose.lForearmAngle = -0.05;
    pose.rArmAngle = -0.78;
    pose.smearArc = frame >= 3 && frame <= 12 ? 'cross' : 'none';
    pose.auraIntensity = 0.85;
  } else if (state === 'punch_3') {
    const t = Math.min(1, frame / 14);
    pose.bodyX = 8 * t;
    pose.bobY = -14;
    pose.torsoPitch = -0.18;
    pose.rLegAngle = 1.55 * t;
    pose.rKneeBend = 0.06;
    pose.lLegAngle = -0.35;
    pose.lArmAngle = -0.8;
    pose.rArmAngle = -0.5;
    pose.wingFlare = 0.85;
    pose.smearArc = frame >= 4 && frame <= 13 ? 'kick' : 'none';
    pose.auraIntensity = 0.92;
  } else if (state === 'punch_4') {
    const t = Math.min(1, frame / 15);
    pose.bodyX = 14 * t;
    pose.bobY = -10;
    pose.torsoPitch = 0.32;
    pose.lArmAngle = 1.42;
    pose.rArmAngle = 1.48;
    pose.lForearmAngle = -0.12;
    pose.rForearmAngle = -0.12;
    pose.wingFlare = 1.05;
    pose.smearArc = frame >= 4 && frame <= 14 ? 'snap' : 'none';
    pose.auraIntensity = 1.0;
  } else if (state === 'punch_5') {
    const wind = frame < 6;
    pose.bodyX = wind ? -8 : 18;
    pose.bobY = -12;
    pose.torsoPitch = wind ? -0.32 : 0.48;
    pose.rArmAngle = wind ? -1.9 : 1.72;
    pose.lArmAngle = wind ? -1.6 : 1.25;
    pose.rForearmAngle = wind ? -0.75 : -0.04;
    pose.wingFlare = wind ? 0.6 : 1.35;
    pose.haloSpinSpeed = 0.18;
    pose.smearArc = !wind && frame <= 18 ? 'nova' : 'none';
    pose.auraIntensity = 1.15;
  } else if (state === 'uppercut') {
    const t = Math.min(1, frame / 15);
    pose.bodyX = 10 * t;
    pose.bobY = -18 * t;
    pose.torsoPitch = -0.25;
    pose.rArmAngle = -2.75 * t;
    pose.rForearmAngle = -0.06;
    pose.wingFlare = 1.2;
    pose.smearArc = frame >= 4 && frame <= 15 ? 'uppercut' : 'none';
    pose.auraIntensity = 1.1;
  } else if (state === 'far_m1_galaxyman') {
    pose.torsoPitch = 0.28;
    pose.rArmAngle = 1.56;
    pose.lArmAngle = 1.15;
    pose.wingFlare = 0.95;
    pose.haloSpinSpeed = 0.14;
    pose.auraIntensity = 1.05;
  } else if (state.startsWith('galaxy_ult')) {
    const flap = Math.sin(frame * 0.28) * 0.22;
    pose.bobY = state === 'galaxy_ult3_meteors' ? -38 + flap * 18 : -18 + flap * 10;
    pose.torsoPitch = state === 'galaxy_ult5_quasar' ? 0.16 : Math.sin(frame * 0.18) * 0.16;
    pose.lArmAngle = state === 'galaxy_ult5_quasar' ? 1.52 : -2.1 + flap;
    pose.rArmAngle = state === 'galaxy_ult5_quasar' ? 1.52 : 2.1 - flap;
    pose.lForearmAngle = -0.1;
    pose.rForearmAngle = -0.1;
    pose.wingFlare = 1.55 + Math.abs(flap);
    pose.haloSpinSpeed = 0.24;
    pose.auraIntensity = 1.45;
    pose.smearArc = 'ult';
  } else if (state.startsWith('hit') || state === 'stunned' || state === 'KO' || state === 'wall_slam') {
    pose.bodyX = -6;
    pose.bobY = 0;
    pose.torsoPitch = -0.35;
    pose.headPitch = -0.28;
    pose.lArmAngle = -1.6;
    pose.rArmAngle = -1.3;
    pose.wingFlare = 0.18;
    pose.auraIntensity = 0.25;
  }

  return pose;
}

// ============================================================================
// World-Space Cosmic VFX Structs, Creators, Steppers & Renderers
// ============================================================================

export interface GalaxyMeteor {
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
  isGiantComet: boolean;
  reactionType: string;
  palette: GalaxySkinPalette;
  hit: boolean;
}

export function createGalaxyMeteor(params: {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  radius?: number;
  life?: number;
  isGiantComet?: boolean;
  reactionType?: string;
  skin: GalaxySkinId;
}): GalaxyMeteor {
  const maxLife = params.life ?? 1.5;
  return {
    id: params.id,
    ownerIsPlayer: params.ownerIsPlayer,
    x: params.x,
    y: params.y,
    vx: params.vx,
    vy: params.vy,
    dir: params.dir >= 0 ? 1 : -1,
    radius: params.radius ?? (params.isGiantComet ? 38 : 16),
    life: maxLife,
    maxLife,
    isGiantComet: params.isGiantComet ?? false,
    reactionType: params.reactionType ?? 'galaxy_far_meteor',
    palette: GALAXY_SKINS[params.skin],
    hit: false,
  };
}

export function stepGalaxyMeteors(
  meteors: GalaxyMeteor[],
  ts: number,
  floorY: number
): GalaxyMeteor[] {
  const next: GalaxyMeteor[] = [];
  for (let i = 0; i < meteors.length; i++) {
    const m = meteors[i];
    const x = m.x + m.vx * ts;
    const y = m.y + m.vy * ts;
    const life = m.life - (ts / 60);
    if (life > 0 && y < floorY + 28) {
      next.push({ ...m, x, y, life });
    }
  }
  return next;
}

export interface GalaxySupernova {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  palette: GalaxySkinPalette;
}

export function stepGalaxySupernova(
  nova: GalaxySupernova | null,
  ts: number
): GalaxySupernova | null {
  if (!nova) return null;
  const life = nova.life - (ts / 60);
  if (life <= 0) return null;
  const progress = 1 - life / nova.maxLife;
  return {
    ...nova,
    radius: 26 + progress * (nova.maxRadius - 26),
    life,
  };
}

export interface GalaxyBlackHole {
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  radius: number;
  spin: number;
  life: number;
  maxLife: number;
  collapsing: boolean;
  palette: GalaxySkinPalette;
}

export function stepGalaxyBlackHole(
  bh: GalaxyBlackHole | null,
  ts: number
): GalaxyBlackHole | null {
  if (!bh) return null;
  const life = bh.life - (ts / 60);
  if (life <= 0) return null;
  return {
    ...bh,
    spin: bh.spin + 0.16 * ts,
    life,
  };
}

export interface GalaxyConstellation {
  x: number;
  y: number;
  radius: number;
  activeNodeIndex: number;
  spin: number;
  life: number;
  maxLife: number;
  palette: GalaxySkinPalette;
}

export function stepGalaxyConstellation(
  c: GalaxyConstellation | null,
  ts: number
): GalaxyConstellation | null {
  if (!c) return null;
  const life = c.life - (ts / 60);
  if (life <= 0) return null;
  return {
    ...c,
    spin: c.spin + 0.03 * ts,
    life,
  };
}

export interface GalaxyQuasarBeam {
  x: number;
  y: number;
  dir: number;
  length: number;
  width: number;
  phase: number;
  life: number;
  maxLife: number;
  palette: GalaxySkinPalette;
}

export function stepGalaxyQuasarBeam(
  beam: GalaxyQuasarBeam | null,
  ts: number
): GalaxyQuasarBeam | null {
  if (!beam) return null;
  const life = beam.life - (ts / 60);
  if (life <= 0) return null;
  return {
    ...beam,
    phase: beam.phase + 0.35 * ts,
    life,
  };
}

export interface GalaxyBurstVfx {
  kind: 'star_ring' | 'aurora_spire' | 'nova_flash';
  x: number;
  y: number;
  dir: number;
  scale: number;
  life: number;
  maxLife: number;
  palette: GalaxySkinPalette;
}

export function stepGalaxyBurstVfx(
  list: GalaxyBurstVfx[],
  ts: number
): GalaxyBurstVfx[] {
  const next: GalaxyBurstVfx[] = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const life = item.life - ts;
    if (life > 0) next.push({ ...item, life });
  }
  return next;
}

// ============================================================================
// Detailed Full-Body Cosmic Sovereign Renderer
// ============================================================================

function drawParallaxStarfieldFill(
  ctx: CanvasRenderingContext2D,
  frame: number,
  pal: GalaxySkinPalette,
  boundsRadius: number
) {
  const grad = ctx.createRadialGradient(0, -boundsRadius * 0.25, 2, 0, 0, boundsRadius);
  grad.addColorStop(0, pal.bodyGlow);
  grad.addColorStop(0.5, pal.bodyMid);
  grad.addColorStop(1, pal.bodyDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(-boundsRadius, -boundsRadius * 1.4, boundsRadius * 2, boundsRadius * 2.8);

  // Twinkling cosmic micro-stars drifting inside silhouette
  for (let s = 0; s < 14; s++) {
    const angle = s * 1.7 + frame * 0.014;
    const dist = (s % 5) * (boundsRadius * 0.16) + 5;
    const sx = Math.cos(angle) * dist * 0.85;
    const sy = Math.sin(angle * 1.3) * dist * 1.1;
    const r = (s % 3 === 0 ? 1.8 : 1.0) * (0.7 + Math.sin(frame * 0.12 + s) * 0.35);
    ctx.fillStyle = s % 2 === 0 ? '#ffffff' : pal.starSparkB;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.5, r), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGalaxyLimb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  upperAngle: number,
  lowerBend: number,
  l1: number,
  l2: number,
  width: number,
  pal: GalaxySkinPalette,
  frame: number,
  isArm: boolean,
  isFront: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-upperAngle);

  const rimColor = isFront ? pal.ringA : pal.armorTrim;
  const fillCol = isFront ? pal.armorPrimary : pal.bodyDeep;

  // Upper segment with clipped nebula gradient + constellation node line
  ctx.fillStyle = fillCol;
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = isFront ? 1.8 : 1.4;
  ctx.beginPath();
  ctx.roundRect(-width / 2, -3, width, l1 + 4, width * 0.42);
  ctx.fill();
  ctx.stroke();

  // Internal glowing constellation line & elbow star node
  ctx.strokeStyle = pal.constellationLine;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, l1 - 2);
  ctx.stroke();

  // Lower forearm / shin gauntlet
  ctx.save();
  ctx.translate(0, l1);
  ctx.rotate(lowerBend);

  // Joint constellation star jewel
  ctx.fillStyle = pal.starSparkB;
  ctx.beginPath();
  ctx.arc(0, 0, width * 0.34, 0, Math.PI * 2);
  ctx.fill();

  // Armored gauntlet / greave
  ctx.fillStyle = pal.bodyMid;
  ctx.strokeStyle = pal.armorTrim;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  if (isArm) {
    ctx.moveTo(-width * 0.56, 0);
    ctx.lineTo(width * 0.56, 0);
    ctx.lineTo(width * 0.68, l2);
    ctx.lineTo(-width * 0.48, l2);
  } else {
    ctx.moveTo(-width * 0.52, 0);
    ctx.lineTo(width * 0.52, 0);
    ctx.lineTo(width * 0.65, l2 + 3);
    ctx.lineTo(-width * 0.52, l2 + 3);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isArm) {
    // Cosmic energy fist / gauntlet ring
    const fistY = l2 + 4;
    ctx.fillStyle = pal.ringA;
    ctx.beginPath();
    ctx.arc(0, fistY, width * 0.64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, fistY, width * 0.28 + Math.sin(frame * 0.2) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Cosmic boot toe
    ctx.fillStyle = pal.armorPrimary;
    ctx.strokeStyle = pal.ringA;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-width * 0.45, l2 - 1, width * 1.65, 9, 3);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Renders complete ultra-detailed Galaxy Man sprite.
 * Origin `(0, 0)` is floor contact beneath fighter's feet.
 */
export function drawFullGalaxyManCanvas(
  ctx: CanvasRenderingContext2D,
  frame: number,
  state: string,
  angles: GalaxyManAngles,
  skin: GalaxySkinId = 'nebula_prime',
  isLowQuality = false
) {
  const pal = GALAXY_SKINS[skin] || GALAXY_SKINS.nebula_prime;
  const pose = computeGalaxyManPose(frame, state, angles);

  ctx.save();
  ctx.translate(pose.bodyX, 0);

  // 1. Cosmic Horizon Ground Halo Shadow
  const shadowGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 42);
  shadowGrad.addColorStop(0, pal.ringA);
  shadowGrad.addColorStop(0.55, pal.bodyMid);
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 1, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Orbiting floor dust motes
  if (!isLowQuality) {
    for (let d = 0; d < 4; d++) {
      const a = frame * 0.06 + (d * Math.PI) / 2;
      const dx = Math.cos(a) * 32;
      const dy = -2 + Math.sin(a * 2) * 3.5;
      ctx.fillStyle = d % 2 === 0 ? pal.starSparkA : pal.starSparkB;
      ctx.beginPath();
      ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Back-mounted Cosmic Starfield Cape (billows dynamically!)
  ctx.save();
  ctx.translate(-8, -90 + pose.bobY);
  const capeWave1 = Math.sin(frame * 0.14) * (8 + pose.wingFlare * 9);
  const capeWave2 = Math.cos(frame * 0.11) * (6 + pose.wingFlare * 7);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-24 - pose.wingFlare * 16, 28 + capeWave1 * 0.3, -38 - pose.wingFlare * 24, 72 + capeWave1);
  ctx.lineTo(-14 - pose.wingFlare * 10, 78 + capeWave2);
  ctx.quadraticCurveTo(-4, 42, 8, 12);
  ctx.closePath();
  const capeGrad = ctx.createLinearGradient(-34, 0, 6, 78);
  capeGrad.addColorStop(0, pal.capeInner);
  capeGrad.addColorStop(0.65, pal.capeOuter);
  capeGrad.addColorStop(1, pal.ringA);
  ctx.fillStyle = capeGrad;
  ctx.fill();
  ctx.strokeStyle = pal.armorTrim;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  if (!isLowQuality) {
    // Twinkling stars woven into cape fabric
    for (let cs = 0; cs < 5; cs++) {
      const sx = -10 - cs * 5.2 - Math.sin(frame * 0.08 + cs) * 2.5;
      const sy = 16 + cs * 11 + capeWave1 * 0.18;
      ctx.fillStyle = cs % 2 === 0 ? '#ffffff' : pal.starSparkB;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 3. Back Leg
  drawGalaxyLimb(ctx, -6, -48 + pose.bobY * 0.55, pose.lLegAngle, pose.lKneeBend, 25, 24, 9.5, pal, frame, false, false);

  // 4. Front Leg
  drawGalaxyLimb(ctx, 6, -48 + pose.bobY * 0.55, pose.rLegAngle, pose.rKneeBend, 25, 24, 10, pal, frame, false, true);

  // 5. Upper Cosmic Torso + Nebula Armor + Singularity Chest Core
  ctx.save();
  ctx.translate(0, -50 + pose.bobY);
  ctx.rotate(pose.torsoPitch);

  // Back-shoulder Astral Wing Flares during attacks & ultimates
  if (pose.wingFlare > 0.45 && !isLowQuality) {
    const spread = 16 + pose.wingFlare * 26;
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.translate(sign * 10, -34);
      ctx.rotate(sign * (0.45 + Math.sin(frame * 0.14) * 0.08));
      const wingGrad = ctx.createLinearGradient(0, 0, sign * spread, -spread * 0.8);
      wingGrad.addColorStop(0, pal.ringA);
      wingGrad.addColorStop(0.6, pal.bodyGlow);
      wingGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = wingGrad;
      ctx.globalAlpha = 0.42 * Math.min(1.2, pose.wingFlare);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sign * spread, -spread * 0.85);
      ctx.lineTo(sign * (spread * 0.72), -spread * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // Back Arm
  drawGalaxyLimb(ctx, -12, -36, pose.lArmAngle, pose.lForearmAngle, 21, 20, 8.5, pal, frame, true, false);

  // Sculpted Cosmic Torso Armor Silhouette with clipped drifting Starfield!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-17, -42);
  ctx.lineTo(17, -42);
  ctx.lineTo(12, 2);
  ctx.lineTo(-12, 2);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  drawParallaxStarfieldFill(ctx, frame, pal, 46);
  ctx.restore();
  ctx.strokeStyle = pal.armorTrim;
  ctx.lineWidth = 1.9;
  ctx.stroke();
  ctx.restore();

  // Waist Sovereign Belt Buckle
  ctx.fillStyle = pal.armorPrimary;
  ctx.strokeStyle = pal.armorTrim;
  ctx.lineWidth = 1.5;
  ctx.fillRect(-12, -4, 24, 7);
  ctx.strokeRect(-12, -4, 24, 7);
  ctx.fillStyle = pal.ringA;
  ctx.beginPath();
  ctx.arc(0, -0.5, 3, 0, Math.PI * 2);
  ctx.fill();

  // Twin Cosmic Shoulder Pauldrons
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 16, -40);
    ctx.rotate(side * 0.22);
    ctx.fillStyle = pal.armorPrimary;
    ctx.strokeStyle = pal.armorTrim;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-side * 4, 6);
    ctx.lineTo(side * 11, -3);
    ctx.lineTo(side * 7, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Chest Black-Hole Singularity Core + Dual Accretion Rings + Orbiting Moons
  ctx.save();
  ctx.translate(0, -23);
  if (!isLowQuality) {
    ctx.shadowColor = pal.coreRim;
    ctx.shadowBlur = 12 * pose.auraIntensity;
  }
  // Outer tilted accretion ellipses
  ctx.save();
  ctx.rotate(frame * 0.04);
  ctx.strokeStyle = pal.ringA;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 5.2, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = pal.ringB;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 4.4, -0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Dark Event Horizon orb
  ctx.fillStyle = pal.coreCenter;
  ctx.strokeStyle = pal.coreRim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Twin Orbiting Moons circling torso singularity
  const moonAngle1 = frame * 0.07;
  const moonAngle2 = moonAngle1 + Math.PI;
  for (const [ang, col] of [
    [moonAngle1, pal.moonA],
    [moonAngle2, pal.moonB],
  ] as const) {
    const mx = Math.cos(ang) * 23;
    const my = Math.sin(ang) * 7.5;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(mx, my, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. Crowned Starlight Visor Helmet + Floating Cosmic Halo Ring
  ctx.save();
  ctx.translate(0, -45);
  ctx.rotate(pose.headPitch);

  // Floating spinning Galaxy Halo behind/above crown
  const haloAngle = frame * pose.haloSpinSpeed;
  ctx.save();
  ctx.translate(0, -26);
  ctx.strokeStyle = pal.ringB;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(0, 0, 19, 5.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Orbiting 4-point crown stars on halo rim
  for (let hs = 0; hs < 3; hs++) {
    const a = haloAngle + (hs * Math.PI * 2) / 3;
    ctx.fillStyle = hs === 0 ? '#ffffff' : pal.ringA;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 19, Math.sin(a) * 5.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Helmet dome with nebula gradient
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-13, -24, 26, 24, 9);
  ctx.save();
  ctx.clip();
  drawParallaxStarfieldFill(ctx, frame + 15, pal, 24);
  ctx.restore();
  ctx.strokeStyle = pal.armorTrim;
  ctx.lineWidth = 1.9;
  ctx.stroke();
  ctx.restore();

  // Twin Swept Cosmic Crown Horns
  ctx.fillStyle = pal.armorPrimary;
  ctx.strokeStyle = pal.armorTrim;
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 6, -21);
    ctx.lineTo(side * 16, -33);
    ctx.lineTo(side * 11, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Luminous Constellation Visor Slit + Eyes
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.roundRect(-8, -15, 18, 7.5, 3);
  ctx.fill();
  if (!isLowQuality) {
    ctx.shadowColor = pal.visorColor;
    ctx.shadowBlur = 9;
  }
  ctx.fillStyle = pal.visorColor;
  ctx.fillRect(-3, -13, 6, 3.2);
  ctx.fillRect(4.5, -13, 5, 3.2);
  ctx.shadowBlur = 0;
  ctx.restore();

  // 7. Front Arm
  drawGalaxyLimb(ctx, 13, -36, pose.rArmAngle, pose.rForearmAngle, 21, 20, 9, pal, frame, true, true);

  // 8. Cosmic Melee Smear Crescents during M1 / Uppercut / Ults
  if (pose.smearArc !== 'none') {
    ctx.save();
    ctx.strokeStyle = pal.ringA;
    ctx.lineWidth = pose.smearArc === 'nova' || pose.smearArc === 'ult' ? 9 : 6;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    if (pose.smearArc === 'uppercut') {
      ctx.arc(16, -26, 46, -1.9, 0.35);
    } else if (pose.smearArc === 'kick') {
      ctx.arc(14, 12, 48, -0.8, 0.9);
    } else {
      ctx.arc(16, -22, 46, -1.15, 0.85);
    }
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (pose.smearArc === 'uppercut') {
      ctx.arc(16, -26, 42, -1.65, 0.15);
    } else if (pose.smearArc === 'kick') {
      ctx.arc(14, 12, 44, -0.6, 0.7);
    } else {
      ctx.arc(16, -22, 42, -0.95, 0.68);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end upper torso
  ctx.restore();
}

// ============================================================================
// World-Space Cosmic VFX Drawers
// ============================================================================

export function drawGalaxyWorldVfx(
  ctx: CanvasRenderingContext2D,
  params: {
    meteors: GalaxyMeteor[];
    supernova: GalaxySupernova | null;
    blackHole: GalaxyBlackHole | null;
    constellation: GalaxyConstellation | null;
    quasar: GalaxyQuasarBeam | null;
    bursts: GalaxyBurstVfx[];
    animFrame: number;
    isLowQuality: boolean;
  }
) {
  const { meteors, supernova, blackHole, constellation, quasar, bursts, animFrame, isLowQuality } = params;

  // 1. Aurora Spires & Star Rings (M1 & Uppercut)
  for (let i = 0; i < bursts.length; i++) {
    const b = bursts[i];
    const progress = 1 - Math.max(0, Math.min(1, b.life / b.maxLife));
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.dir * b.scale, b.scale);
    ctx.globalAlpha = Math.max(0, 1 - progress);
    if (b.kind === 'aurora_spire') {
      const h = 48 + progress * 150;
      const w = (1 - progress * 0.5) * 38;
      const grad = ctx.createLinearGradient(0, 0, 0, -h);
      grad.addColorStop(0, b.palette.ringA);
      grad.addColorStop(0.55, b.palette.ringB);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.7, 0);
      ctx.lineTo(-w * 0.18, -h);
      ctx.lineTo(w * 0.18, -h);
      ctx.lineTo(w * 0.7, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = b.palette.ringA;
      ctx.lineWidth = Math.max(1.5, (1 - progress) * 5);
      ctx.beginPath();
      ctx.arc(0, 0, 14 + progress * 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = b.palette.ringB;
      ctx.lineWidth = Math.max(1, (1 - progress) * 3);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18 + progress * 64, 7 + progress * 20, progress * 0.8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Shooting Star Meteors (Far M1 & Ult 3 Meteor Shower)
  for (let i = 0; i < meteors.length; i++) {
    const m = meteors[i];
    ctx.save();
    ctx.translate(m.x, m.y);
    const tailAngle = Math.atan2(-m.vy, -m.vx);
    ctx.save();
    ctx.rotate(tailAngle);
    const tailLen = m.isGiantComet ? 118 : 54;
    const grad = ctx.createLinearGradient(0, 0, tailLen, 0);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, m.palette.ringB);
    grad.addColorStop(0.7, m.palette.ringA);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -m.radius * 0.75);
    ctx.lineTo(tailLen, 0);
    ctx.lineTo(0, m.radius * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (!isLowQuality) {
      ctx.shadowColor = m.palette.ringA;
      ctx.shadowBlur = m.isGiantComet ? 24 : 12;
    }
    ctx.fillStyle = m.palette.bodyMid;
    ctx.strokeStyle = m.palette.ringB;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, m.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Ult 1: Big Bang Supernova Expanding Rings
  if (supernova) {
    const alpha = Math.max(0, Math.min(1, supernova.life / supernova.maxLife));
    ctx.save();
    ctx.translate(supernova.x, supernova.y);
    ctx.globalAlpha = alpha;
    const novaGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, supernova.radius);
    novaGrad.addColorStop(0, '#ffffff');
    novaGrad.addColorStop(0.3, supernova.palette.ringB);
    novaGrad.addColorStop(0.65, supernova.palette.ringA);
    novaGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = novaGrad;
    ctx.beginPath();
    ctx.arc(0, 0, supernova.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = supernova.palette.ringB;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, supernova.radius * 1.18, supernova.radius * 0.38, animFrame * 0.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Ult 2: Event Horizon Black Hole Singularity
  if (blackHole) {
    const fade = Math.max(0, Math.min(1, (blackHole.life / blackHole.maxLife) * 1.4));
    ctx.save();
    ctx.translate(blackHole.x, blackHole.y);
    ctx.globalAlpha = fade;

    // Accretion swirl disk
    ctx.save();
    ctx.rotate(blackHole.spin);
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = r % 2 === 0 ? blackHole.palette.ringA : blackHole.palette.ringB;
      ctx.lineWidth = 4 - r;
      ctx.beginPath();
      ctx.ellipse(0, 0, blackHole.radius + 26 + r * 14, 18 + r * 6, r * 0.55, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Pure black event horizon core
    if (!isLowQuality) {
      ctx.shadowColor = blackHole.palette.coreRim;
      ctx.shadowBlur = 28;
    }
    ctx.fillStyle = '#020205';
    ctx.strokeStyle = blackHole.palette.coreRim;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, blackHole.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Inward orbiting space debris
    for (let d = 0; d < 8; d++) {
      const a = blackHole.spin * 1.5 + (d * Math.PI) / 4;
      const dr = blackHole.radius + 14 + (d % 3) * 14;
      ctx.fillStyle = d % 2 === 0 ? blackHole.palette.moonA : blackHole.palette.moonB;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * dr, Math.sin(a) * dr * 0.65, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Ult 4: Constellation Astral Polygon Star Nodes
  if (constellation) {
    const fade = Math.max(0, Math.min(1, (constellation.life / constellation.maxLife) * 1.5));
    ctx.save();
    ctx.translate(constellation.x, constellation.y);
    ctx.globalAlpha = fade;
    const pts: { x: number; y: number }[] = [];
    for (let v = 0; v < 6; v++) {
      const a = constellation.spin + (v * Math.PI * 2) / 6;
      pts.push({
        x: Math.cos(a) * constellation.radius,
        y: Math.sin(a) * constellation.radius * 0.85,
      });
    }
    // Draw outer hexagram star edges
    ctx.strokeStyle = constellation.palette.ringA;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let v = 0; v < 6; v++) {
      const p0 = pts[v];
      const p1 = pts[(v + 2) % 6];
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
    }
    ctx.stroke();

    // Draw star vertices & highlight active blitz node
    for (let v = 0; v < 6; v++) {
      const isActive = v <= constellation.activeNodeIndex;
      ctx.fillStyle = isActive ? '#ffffff' : constellation.palette.ringB;
      ctx.beginPath();
      ctx.arc(pts[v].x, pts[v].y, isActive ? 7 : 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 6. Ult 5: Galactic Dual-Helix Quasar Beam
  if (quasar) {
    const fade = Math.max(0, Math.min(1, (quasar.life / quasar.maxLife) * 1.4));
    ctx.save();
    ctx.translate(quasar.x, quasar.y);
    ctx.scale(quasar.dir, 1);
    ctx.globalAlpha = fade;

    // Wide outer cosmic beam envelope
    const beamGrad = ctx.createLinearGradient(0, -quasar.width / 2, 0, quasar.width / 2);
    beamGrad.addColorStop(0, 'rgba(0,0,0,0)');
    beamGrad.addColorStop(0.2, quasar.palette.beamOuter);
    beamGrad.addColorStop(0.5, '#ffffff');
    beamGrad.addColorStop(0.8, quasar.palette.beamOuter);
    beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, -quasar.width * 0.6, quasar.length, quasar.width * 1.2);

    // Spiraling dual cosmic plasma helices along the beam
    ctx.lineCap = 'round';
    for (const [phaseShift, col] of [
      [0, quasar.palette.ringA],
      [Math.PI, quasar.palette.ringB],
    ] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      for (let sx = 0; sx <= quasar.length; sx += 24) {
        const sy = Math.sin(sx * 0.032 - quasar.phase + phaseShift) * (quasar.width * 0.34);
        if (sx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Muzzle accretion emitter rings
    ctx.strokeStyle = quasar.palette.ringB;
    ctx.lineWidth = 4;
    for (let rx = 1; rx <= 3; rx++) {
      ctx.beginPath();
      ctx.ellipse(rx * 55, 0, 12, quasar.width * (0.68 - rx * 0.12), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
