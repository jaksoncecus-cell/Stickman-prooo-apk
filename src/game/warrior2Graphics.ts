/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const WARRIOR2_SCALE = 1.38;
export const WARRIOR2_LINE_WIDTH = 17;
export const WARRIOR2_MAX_HP = 1550;
export const WARRIOR2_COMBO_MAX_HITS = 4;
export const WARRIOR2_COMBO_WINDOW_FRAMES = 92;
export const WARRIOR2_FAR_M1_COOLDOWN_FRAMES = 120; // 2.0s cooldown
export const WARRIOR2_BOUNCE_COOLDOWN_FRAMES = 114; // 1.9s cooldown

export interface Warrior2LimbAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface Warrior2ComboStepSpec {
  step: number;
  name: string;
  hitDelayMs: number;
  durationMs: number;
  rangePx: number;
  lungeVelX: number;
  damageType: string;
  screenShake: number;
  floatingCallout?: string;
}

export const WARRIOR2_COMBO_SPECS: readonly Warrior2ComboStepSpec[] = [
  {
    step: 1,
    name: 'Dread Forearm Club',
    hitDelayMs: 145,
    durationMs: 325,
    rangePx: 174,
    lungeVelX: 5.5,
    damageType: 'warrior2_club_1',
    screenShake: 16,
  },
  {
    step: 2,
    name: 'Crushing Rib Cleaver',
    hitDelayMs: 175,
    durationMs: 365,
    rangePx: 178,
    lungeVelX: 7.0,
    damageType: 'warrior2_cleave_2',
    screenShake: 20,
  },
  {
    step: 3,
    name: 'Overhead Skull-Breaker',
    hitDelayMs: 215,
    durationMs: 420,
    rangePx: 184,
    lungeVelX: 8.5,
    damageType: 'warrior2_skull_3',
    screenShake: 28,
    floatingCallout: 'SKULL-BREAKER!',
  },
  {
    step: 4,
    name: 'Titanbreaker Haymaker',
    hitDelayMs: 260,
    durationMs: 510,
    rangePx: 194,
    lungeVelX: 11.0,
    damageType: 'warrior2_titan_4',
    screenShake: 38,
    floatingCallout: 'TITANBREAKER!',
  },
];

export const WARRIOR2_UPPERCUT_SPEC = {
  name: 'Colossal Spine-Lifter',
  hitDelayMs: 185,
  durationMs: 410,
  rangePx: 186,
  lungeVelX: 8.5,
  damageType: 'warrior2_uppercut',
  screenShake: 28,
} as const;

export interface Warrior2UltimateSpec {
  id: 'ult1' | 'ult2' | 'ult3';
  name: string;
  durationMs: number;
  hitCount: number;
  totalDamage: number;
  invulnerableFrames: number;
}

// Longest pure-melee Ultimates in the game (2.85s to 3.55s continuous physical grapple/combo beatdowns)
export const WARRIOR2_ULTIMATE_SPECS: Record<'ult1' | 'ult2' | 'ult3', Warrior2UltimateSpec> = {
  ult1: {
    id: 'ult1',
    name: '12-Hit Dreadnought Execution Marathon',
    durationMs: 2850,
    hitCount: 12,
    totalDamage: 260,
    invulnerableFrames: 185,
  },
  ult2: {
    id: 'ult2',
    name: 'Coast-to-Coast Siege Toss & 14-Hit Maul',
    durationMs: 3150,
    hitCount: 14,
    totalDamage: 285,
    invulnerableFrames: 205,
  },
  ult3: {
    id: 'ult3',
    name: "Warlord's Endless Grapple Symphony",
    durationMs: 3550,
    hitCount: 16,
    totalDamage: 320,
    invulnerableFrames: 230,
  },
};

export function getWarrior2ComboStepSpec(step: number): Warrior2ComboStepSpec {
  const idx = Math.max(0, Math.min(WARRIOR2_COMBO_SPECS.length - 1, Math.floor(step) - 1));
  return WARRIOR2_COMBO_SPECS[idx];
}

export type Warrior2GrappleKind =
  | 'suplex'
  | 'choke_hoist'
  | 'backbreaker'
  | 'giant_swing'
  | 'powerbomb';

export function computeWarrior2GrapplePoint(
  anchorX: number,
  floorY: number,
  dir: number,
  progress: number,
  kind: Warrior2GrappleKind
): { x: number; y: number; rollAngle: number } {
  const t = Math.max(0, Math.min(1, progress));
  if (kind === 'suplex') {
    // Deep towering arc over Warrior 2's back into the mat
    const arcX = anchorX + dir * (58 - t * 118);
    const arcY = floorY - Math.sin(t * Math.PI) * 158;
    const rollAngle = -dir * t * Math.PI * 1.15;
    return { x: arcX, y: arcY, rollAngle };
  }
  if (kind === 'choke_hoist') {
    // One-arm vertical lift high overhead followed by crushing downward mat slam
    const liftT = t < 0.58 ? t / 0.58 : 1 - (t - 0.58) / 0.42;
    return {
      x: anchorX + dir * (56 - t * 8),
      y: floorY - liftT * 138,
      rollAngle: dir * liftT * 0.48,
    };
  }
  if (kind === 'backbreaker') {
    // Hoist above shoulders then drop horizontal across raised knee
    const liftT = t < 0.52 ? Math.sin((t / 0.52) * (Math.PI / 2)) : 1 - ((t - 0.52) / 0.48) * 0.72;
    return {
      x: anchorX + dir * (38 - t * 6),
      y: floorY - liftT * 124,
      rollAngle: dir * (Math.PI * 0.46) * (t < 0.52 ? t / 0.52 : 1),
    };
  }
  if (kind === 'giant_swing') {
    // Centrifugal horizontal ankle swing sweeping wide before release
    const swingAngle = t * Math.PI * 2.5;
    return {
      x: anchorX + dir * Math.cos(swingAngle) * 92,
      y: floorY - 56 - Math.abs(Math.sin(swingAngle)) * 46,
      rollAngle: dir * (swingAngle + Math.PI * 0.5),
    };
  }
  // 'powerbomb': hoists foe high above head then spikes vertically into the floor
  const pLift = t < 0.55 ? Math.sin((t / 0.55) * (Math.PI / 2)) : 1 - Math.pow((t - 0.55) / 0.45, 2);
  return {
    x: anchorX + dir * (28 + t * 28),
    y: floorY - Math.max(0, pLift) * 164,
    rollAngle: dir * Math.PI * (t < 0.55 ? (t / 0.55) * 0.85 : 0.85 - ((t - 0.55) / 0.45) * 0.35),
  };
}

/**
 * Renders Warrior 2's massive, heavily armored, broad-shouldered dreadnought gear.
 * Strictly ZERO VFX: no shadowBlur, no glow, no energy trails, no neon sparks.
 */
export function drawWarrior2Gear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: Warrior2LimbAngles,
  state: string,
  animFrame: number
): void {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  const bodyRad = (angles.body * Math.PI) / 180;
  const la1 = (angles.lArm[0] * Math.PI) / 180;
  const la2 = ((angles.lArm[0] + angles.lArm[1]) * Math.PI) / 180;
  const lElbowX = torsoX + Math.sin(la1) * 28;
  const lElbowY = torsoY + Math.cos(la1) * 28;
  const lHandX = lElbowX + Math.sin(la2) * 28;
  const lHandY = lElbowY + Math.cos(la2) * 28;

  const ra1 = (angles.rArm[0] * Math.PI) / 180;
  const ra2 = ((angles.rArm[0] + angles.rArm[1]) * Math.PI) / 180;
  const rElbowX = torsoX + Math.sin(ra1) * 28;
  const rElbowY = torsoY + Math.cos(ra1) * 28;
  const rHandX = rElbowX + Math.sin(ra2) * 28;
  const rHandY = rElbowY + Math.cos(ra2) * 28;

  const ll1 = (angles.lLeg[0] * Math.PI) / 180;
  const ll2 = ((angles.lLeg[0] + angles.lLeg[1]) * Math.PI) / 180;
  const lKneeX = Math.sin(ll1) * 35;
  const lKneeY = Math.cos(ll1) * 35;
  const lFootX = lKneeX + Math.sin(ll2) * 35;
  const lFootY = lKneeY + Math.cos(ll2) * 35;

  const rl1 = (angles.rLeg[0] * Math.PI) / 180;
  const rl2 = ((angles.rLeg[0] + angles.rLeg[1]) * Math.PI) / 180;
  const rKneeX = Math.sin(rl1) * 35;
  const rKneeY = Math.cos(rl1) * 35;
  const rFootX = rKneeX + Math.sin(rl2) * 35;
  const rFootY = rKneeY + Math.cos(rl2) * 35;

  // 1. Tattered dark crimson warlord waist cloak / battle sash (matte physical cloth)
  const strideSway =
    state === 'run' || state === 'dash' || state === 'far_m1_warrior2'
      ? Math.sin(animFrame * 0.35) * 8 - 14
      : Math.sin(animFrame * 0.08) * 2.5 - 4;
  ctx.fillStyle = '#450a0a';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.quadraticCurveTo(-24 + strideSway * 0.6, 20, -30 + strideSway, 44);
  ctx.lineTo(-14 + strideSway * 0.5, 42);
  ctx.lineTo(2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Massive Broad-Shouldered Iron Cuirass / Muscular Torso Plate
  ctx.save();
  ctx.translate(torsoX * 0.52, torsoY * 0.52);
  ctx.rotate(bodyRad);

  // Broad upper chest & trap silhouette (gives Warrior 2 a visibly huge upper-body frame)
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-21, -24);
  ctx.lineTo(22, -24);
  ctx.lineTo(15, 22);
  ctx.lineTo(-15, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pectoral armor plates & crimson battle-scar diagonal strap
  ctx.fillStyle = '#334155';
  ctx.fillRect(-17, -18, 15, 13);
  ctx.fillRect(2, -18, 15, 13);

  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-16, -21);
  ctx.lineTo(14, 18);
  ctx.stroke();

  // Iron center chest rivet seam
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.restore();

  // 3. Heavy Riveted Waist Belt & Armored Hip Tassets
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.fillRect(-14, -7, 28, 11);
  ctx.strokeRect(-14, -7, 28, 11);
  // Crimson-iron warlord belt buckle
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(-6, -6, 12, 9);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-2.5, -3.5, 5, 4);

  // Tasset side plates
  ctx.fillStyle = '#334155';
  ctx.fillRect(-16, 3, 9, 13);
  ctx.fillRect(7, 3, 9, 13);

  // 4. Giant Spiked Iron Shoulder Pauldrons
  const drawPauldron = (sx: number, sy: number, offsetDir: number) => {
    ctx.save();
    ctx.translate(sx + offsetDir * 6, sy - 4);
    ctx.rotate(bodyRad * 0.65);
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 2, 13.5, Math.PI, 0, false);
    ctx.lineTo(13, 8);
    ctx.lineTo(-13, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Matte steel spike ridge
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(offsetDir * 2, -11);
    ctx.lineTo(offsetDir * 10, -21);
    ctx.lineTo(offsetDir * 11, -7);
    ctx.closePath();
    ctx.fill();
    // Crimson trim bar
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-11, 4, 22, 3.5);
    ctx.restore();
  };
  drawPauldron(torsoX, torsoY, -1);
  drawPauldron(torsoX, torsoY, 1);

  // 5. Heavy Armored Knee-Pads & Siege Greaves
  const drawGreave = (kx: number, ky: number, fx: number, fy: number) => {
    const legAngle = Math.atan2(fx - kx, fy - ky);
    // Knee guard
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(kx, ky, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Heavy boot/greave
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-legAngle * 0.2);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8, -11, 20, 14, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-7, -11, 16, 3.5);
    ctx.restore();
  };
  drawGreave(lKneeX, lKneeY, lFootX, lFootY);
  drawGreave(rKneeX, rKneeY, rFootX, rFootY);

  // 6. Thick Forearm Vambraces & Spiked Iron Siege Gauntlets
  const drawGauntlet = (ex: number, ey: number, hx: number, hy: number) => {
    const forearmAngle = Math.atan2(hy - ey, hx - ex);
    ctx.save();
    ctx.translate((ex + hx) * 0.5, (ey + hy) * 0.5);
    ctx.rotate(forearmAngle);
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -7.5, 26, 15, 3);
    ctx.fill();
    ctx.stroke();
    // Crimson wrist strap
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(6, -7, 4, 14);
    ctx.restore();

    // Heavy iron fist + knuckle studs
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(hx, hy, 10.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(hx + 7, hy - 3, 2.3, 0, Math.PI * 2);
    ctx.arc(hx + 8, hy + 2, 2.3, 0, Math.PI * 2);
    ctx.fill();
  };
  drawGauntlet(lElbowX, lElbowY, lHandX, lHandY);
  drawGauntlet(rElbowX, rElbowY, rHandX, rHandY);

  // 7. Horned Dark-Iron Warlord Half-Helm & Matte Crimson War-Visor
  ctx.save();
  ctx.translate(hX, hY);
  ctx.rotate(((angles.head + angles.body) * Math.PI) / 180 * 0.5);

  // Helmet dome
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -2, 16.2, Math.PI * 0.9, Math.PI * 2.1, false);
  ctx.lineTo(14, 5);
  ctx.lineTo(-14, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brow iron crest & side warlord horns
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(-13, -7);
  ctx.lineTo(-22, -19);
  ctx.lineTo(-7, -12);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(11, -7);
  ctx.lineTo(21, -18);
  ctx.lineTo(6, -12);
  ctx.closePath();
  ctx.fill();

  // Crimson warlord headband tails streaming behind helm
  const tailWave = Math.sin(animFrame * 0.16) * 3.5;
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-26, -2 + tailWave, -35, 6 - tailWave);
  ctx.stroke();

  // Matte crimson visor slit (no shadowBlur!)
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(3, -5, 11, 4.5);
  ctx.restore();

  ctx.restore();
}
