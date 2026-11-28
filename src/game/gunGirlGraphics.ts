export type GunGirlWeapon = 'pistol' | 'ak47' | 'rpg';

export interface GunGirlAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface GunGirlWeaponSpec {
  id: GunGirlWeapon;
  label: string;
  shortLabel: string;
  farCooldownFrames: number;
  projectileSpeed: number;
  burstCount: number;
  burstIntervalMs: number;
  reactionType: string;
  rangeHint: string;
}

export const GUNGIRL_SCALE = 1.04;
export const GUNGIRL_WEAPONS: GunGirlWeapon[] = ['pistol', 'ak47', 'rpg'];

export const GUNGIRL_WEAPON_SPECS: Record<GunGirlWeapon, GunGirlWeaponSpec> = {
  pistol: {
    id: 'pistol',
    label: 'Dual Pistols',
    shortLabel: 'PISTOLS',
    farCooldownFrames: 28,
    projectileSpeed: 25,
    burstCount: 2,
    burstIntervalMs: 65,
    reactionType: 'gungirl_pistol_shot',
    rangeHint: 'Fast 2-Tap',
  },
  ak47: {
    id: 'ak47',
    label: 'AK-47 Rifle',
    shortLabel: 'AK-47',
    farCooldownFrames: 48,
    projectileSpeed: 27,
    burstCount: 3,
    burstIntervalMs: 70,
    reactionType: 'gungirl_ak_round',
    rangeHint: '3-Rd Burst',
  },
  rpg: {
    id: 'rpg',
    label: 'RPG Launcher',
    shortLabel: 'RPG',
    farCooldownFrames: 84,
    projectileSpeed: 17,
    burstCount: 1,
    burstIntervalMs: 0,
    reactionType: 'gungirl_rpg_blast',
    rangeHint: 'Heavy Rocket',
  },
};

export function cycleGunGirlWeapon(current: GunGirlWeapon, step: 1 | -1 = 1): GunGirlWeapon {
  const idx = GUNGIRL_WEAPONS.indexOf(current);
  const safeIdx = idx === -1 ? 0 : idx;
  return GUNGIRL_WEAPONS[(safeIdx + step + GUNGIRL_WEAPONS.length) % GUNGIRL_WEAPONS.length];
}

export interface GunGirlProjectile {
  id: number;
  ownerIsPlayer: boolean;
  kind: 'pistol' | 'ak47' | 'rpg' | 'gunship_shell' | 'nuke_bomb';
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  radius: number;
  reactionType: string;
  life: number;
  targetY?: number;
}

export interface GunGirlSmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface GunGirlGunshipPass {
  x: number;
  y: number;
  vx: number;
  dir: number;
  life: number;
  maxLife: number;
}

export interface GunGirlNukeCloud {
  x: number;
  groundY: number;
  life: number;
  maxLife: number;
}

function getArmJoints(
  torsoX: number,
  torsoY: number,
  armAngles: [number, number]
): { elbowX: number; elbowY: number; handX: number; handY: number; foreAngle: number } {
  const a1 = (armAngles[0] * Math.PI) / 180;
  const a2 = ((armAngles[0] + armAngles[1]) * Math.PI) / 180;
  const elbowX = torsoX + Math.sin(a1) * 28;
  const elbowY = torsoY + Math.cos(a1) * 28;
  const handX = elbowX + Math.sin(a2) * 28;
  const handY = elbowY + Math.cos(a2) * 28;
  const foreAngle = Math.atan2(handY - elbowY, handX - elbowX);
  return { elbowX, elbowY, handX, handY, foreAngle };
}

function drawMattePistol(ctx: CanvasRenderingContext2D, x: number, y: number, angleRad: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  // Grip
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-3, 0, 5.5, 9);
  // Slide & barrel
  ctx.fillStyle = '#334155';
  ctx.fillRect(-3, -5, 16, 5.5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(-2, -4.5, 13, 2);
  ctx.restore();
}

function drawMatteAK47(ctx: CanvasRenderingContext2D, x: number, y: number, angleRad: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  // Wooden buttstock
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.moveTo(-18, -3);
  ctx.lineTo(-4, -3);
  ctx.lineTo(-4, 3);
  ctx.lineTo(-19, 6);
  ctx.closePath();
  ctx.fill();

  // Steel receiver
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-5, -4, 20, 7);

  // Pistol grip
  ctx.fillStyle = '#451a03';
  ctx.fillRect(0, 2, 4.5, 8);

  // Curved steel banana magazine
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(9, 2);
  ctx.quadraticCurveTo(12, 11, 15, 16);
  ctx.stroke();

  // Wood handguard & long steel barrel
  ctx.fillStyle = '#92400e';
  ctx.fillRect(14, -3.5, 11, 5.5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(25, -2.5, 13, 3);
  // Front sight post
  ctx.fillRect(34, -5.5, 2, 3.5);
  ctx.restore();
}

function drawMatteRPG(ctx: CanvasRenderingContext2D, x: number, y: number, angleRad: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  // Rear exhaust venturi cone
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-26, -5.5);
  ctx.lineTo(-19, -3.5);
  ctx.lineTo(-19, 3.5);
  ctx.lineTo(-26, 5.5);
  ctx.closePath();
  ctx.fill();

  // Olive-drab launch tube
  ctx.fillStyle = '#3f6212';
  ctx.fillRect(-20, -4, 42, 8);
  // Heat shield wood band
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-6, -4.5, 14, 9);
  // Pistol grip
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(3, 3.5, 4.5, 8);
  // Flared muzzle collar
  ctx.fillStyle = '#475569';
  ctx.fillRect(20, -5, 4, 10);

  // Exposed RPG warhead cone
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.moveTo(24, -4);
  ctx.lineTo(31, -6.5);
  ctx.lineTo(41, 0);
  ctx.lineTo(31, 6.5);
  ctx.lineTo(24, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(40, -1, 3, 2);
  ctx.restore();
}

/**
 * Renders Gun Girl's matte tactical human gear and active switchable weapon ONLY.
 * Strictly zero shadowBlur, zero glow gradients, zero energy halos.
 */
export function drawGunGirlGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  headX: number,
  headY: number,
  angles: GunGirlAngles,
  weapon: GunGirlWeapon,
  state: string,
  animFrame: number
) {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  const wave = Math.sin(animFrame * 0.2) * 3.0;

  // 1. Matte dark ponytail hair (human silhouette cue)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(headX - 10, headY - 6);
  ctx.quadraticCurveTo(headX - 24, headY - 8 + wave * 0.5, headX - 28, headY + 9 + wave);
  ctx.quadraticCurveTo(headX - 18, headY + 6 + wave * 0.4, headX - 11, headY - 1);
  ctx.closePath();
  ctx.fill();

  // Olive tactical cap visor / headband tie
  ctx.fillStyle = '#4d7c0f';
  ctx.fillRect(headX - 13, headY - 9, 25, 4.5);

  // 2. Tactical olive plate carrier vest across torso
  ctx.strokeStyle = '#3f6212';
  ctx.lineWidth = 11.5;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(torsoX * 0.55, torsoY * 0.55);
  ctx.lineTo(0, -4);
  ctx.stroke();

  // Diagonal ammo bandolier strap (brass bullet tips, matte)
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(torsoX - 3, torsoY + 3);
  ctx.lineTo(3, -3);
  ctx.stroke();
  ctx.fillStyle = '#b45309';
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const bx = (torsoX - 3) * (1 - t) + 3 * t;
    const by = (torsoY + 3) * (1 - t) + -3 * t;
    ctx.fillRect(bx - 1, by - 1.5, 2.2, 3);
  }

  // 3. Utility belt & drop holster
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-8, -4, 16, 6);
  ctx.fillStyle = '#475569';
  ctx.fillRect(1, -3.5, 4, 5);

  // 4. Tactical combat boots on both legs
  const drawBoot = (legAngles: [number, number]) => {
    const a1 = (legAngles[0] * Math.PI) / 180;
    const a2 = ((legAngles[0] + legAngles[1]) * Math.PI) / 180;
    const kneeX = Math.sin(a1) * 32;
    const kneeY = Math.cos(a1) * 32;
    const footX = kneeX + Math.sin(a2) * 34;
    const footY = kneeY + Math.cos(a2) * 34;

    const midShinX = (kneeX + footX) * 0.52;
    const midShinY = (kneeY + footY) * 0.52;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 9.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(midShinX, midShinY);
    ctx.lineTo(footX, footY);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(footX + 2.5, footY, 6.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBoot(angles.lLeg);
  drawBoot(angles.rLeg);

  // 5. Render equipped weapon in hands (respecting current weapon or Ult state override!)
  const rArm = getArmJoints(torsoX, torsoY, angles.rArm);
  const lArm = getArmJoints(torsoX, torsoY, angles.lArm);

  let renderWeapon: GunGirlWeapon = weapon;
  if (state === 'gungirl_ult1_gunkata') renderWeapon = 'pistol';
  else if (state === 'gungirl_ult2_magdump') renderWeapon = 'ak47';
  else if (state === 'gungirl_ult3_rpgsalvo') renderWeapon = 'rpg';

  if (state === 'gungirl_ult4_gunship' || state === 'gungirl_ult5_nuke') {
    // Tactical hand radio detonator held up
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(rArm.handX - 3, rArm.handY - 8, 6, 10);
    ctx.fillStyle = '#475569';
    ctx.fillRect(rArm.handX + 1, rArm.handY - 15, 1.8, 7);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(rArm.handX - 1.5, rArm.handY - 6, 3, 2.5);
  } else if (renderWeapon === 'pistol') {
    drawMattePistol(ctx, rArm.handX, rArm.handY, rArm.foreAngle);
    drawMattePistol(ctx, lArm.handX, lArm.handY, lArm.foreAngle);
  } else if (renderWeapon === 'ak47') {
    drawMatteAK47(ctx, rArm.handX - 2, rArm.handY, Math.max(-0.55, Math.min(0.55, rArm.foreAngle * 0.45)));
  } else if (renderWeapon === 'rpg') {
    drawMatteRPG(ctx, torsoX + 6, torsoY - 5, Math.max(-0.35, Math.min(0.35, rArm.foreAngle * 0.25)));
  }

  ctx.restore();
}

/**
 * Renders Gun Girl's matte physical projectiles, gunship, smoke puffs, and nuke mushroom cloud.
 * Zero shadowBlur, zero neon glow.
 */
export function drawGunGirlOrdnance(
  ctx: CanvasRenderingContext2D,
  projectiles: GunGirlProjectile[],
  smokePuffs: GunGirlSmokePuff[],
  gunship: GunGirlGunshipPass | null,
  nukeCloud: GunGirlNukeCloud | null
) {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  // 1. Matte Gunship Silhouette Pass
  if (gunship && gunship.life > 0) {
    ctx.save();
    ctx.translate(gunship.x, gunship.y);
    ctx.scale(gunship.dir, 1);
    ctx.globalAlpha = Math.min(1, gunship.life * 2.5);

    // Fuselage
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-58, 6);
    ctx.lineTo(-24, -14);
    ctx.lineTo(36, -12);
    ctx.lineTo(54, 4);
    ctx.lineTo(38, 12);
    ctx.lineTo(-44, 11);
    ctx.closePath();
    ctx.fill();

    // Tail boom & rotor
    ctx.fillStyle = '#334155';
    ctx.fillRect(-88, -6, 36, 7);
    ctx.fillRect(-92, -16, 6, 15);
    // Spinning top rotor blades (matte grey)
    const bladeSpan = 64 + Math.sin(gunship.life * 70) * 34;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-bladeSpan, -20, bladeSpan * 2, 3);
    // Cockpit glass (flat slate)
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(22, -9);
    ctx.lineTo(44, 1);
    ctx.lineTo(22, 3);
    ctx.closePath();
    ctx.fill();
    // Underbelly autocannon barrel
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, 11, 20, 4);
    ctx.restore();
  }

  // 2. Matte Physical Smoke / Dust Puffs
  for (const puff of smokePuffs) {
    const alpha = Math.max(0, Math.min(0.85, (puff.life / puff.maxLife) * 0.85));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = puff.color;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, puff.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Tactical Nuke Matte Mushroom Cloud (non-visual/human, zero shadowBlur/neon)
  if (nukeCloud && nukeCloud.life > 0) {
    const progress = 1 - nukeCloud.life / nukeCloud.maxLife;
    const alpha = Math.max(0, Math.min(0.92, nukeCloud.life / (nukeCloud.maxLife * 0.35)));
    const stemH = Math.min(250, 70 + progress * 240);
    const capW = Math.min(150, 56 + progress * 130);
    const capY = nukeCloud.groundY - stemH;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Ground dust skirt
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(nukeCloud.x, nukeCloud.groundY - 14, capW * 1.15, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Thick smoke stem
    ctx.fillStyle = '#475569';
    ctx.fillRect(nukeCloud.x - 26, capY, 52, stemH);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(nukeCloud.x - 14, capY + 12, 28, Math.max(10, stemH - 12));

    // Matte mushroom cap domes
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(nukeCloud.x, capY, capW, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(nukeCloud.x, capY - 14, capW * 0.78, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.ellipse(nukeCloud.x - capW * 0.25, capY - 22, capW * 0.34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Physical Bullets, RPG Rockets, Shells, and Tactical Nuke Casing
  for (const p of projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const angle = Math.atan2(p.vy, p.vx);
    ctx.rotate(angle);

    if (p.kind === 'pistol' || p.kind === 'ak47') {
      const len = p.kind === 'ak47' ? 18 : 13;
      const thick = p.kind === 'ak47' ? 3.5 : 3;
      // Short matte tracer tail + brass slug
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-len, -thick * 0.45, len * 0.65, thick * 0.9);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-len * 0.35, -thick * 0.55, len * 0.35, thick * 1.1);
    } else if (p.kind === 'rpg') {
      // Olive RPG rocket with tail fins
      ctx.fillStyle = '#475569';
      ctx.fillRect(-16, -5, 6, 10);
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(-10, -3.5, 16, 7);
      ctx.fillStyle = '#65a30d';
      ctx.beginPath();
      ctx.moveTo(6, -5);
      ctx.lineTo(18, 0);
      ctx.lineTo(6, 5);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'gunship_shell') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(-12, -3, 14, 6);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(2, -3, 6, 6);
    } else if (p.kind === 'nuke_bomb') {
      // Heavy olive-and-steel tactical nuke casing falling nose-first
      ctx.fillStyle = '#334155';
      ctx.fillRect(-26, -13, 10, 26); // tail fins
      ctx.fillStyle = '#3f6212';
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(4, -10, 5, 20); // hazard stripe
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(17, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}
