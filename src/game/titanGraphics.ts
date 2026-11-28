/**
 * Custom graphics rendering for Titan (Colossal Health Taker)
 * Includes stone armor, rock gauntlets, head crest, rock projectile, and impact fx.
 */

export interface RockProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  rotationSpeed: number;
  state: 'flying' | 'shattered';
  shatterTime: number;
}

export interface MegaSmashState {
  phase: 'sky_jump' | 'meteor_slam' | 'air_intercept' | 'twist_slam';
  progress: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
}

export function drawTitanArmor(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: {
    head: number;
    body: number;
    lArm: [number, number];
    rArm: [number, number];
    lLeg: [number, number];
    rLeg: [number, number];
  },
  state: string = 'idle',
  animFrame: number = 0,
  isLowQuality: boolean = false
) {
  ctx.save();

  const b = (angles.body * Math.PI) / 180;
  const perpAngle = b + Math.PI / 2;

  // 1. Monolithic Head Crest / Horned Brow Plate
  ctx.save();
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.5;
  if (!isLowQuality) {
    ctx.shadowColor = '#d97706';
    ctx.shadowBlur = 8;
  }

  // Heavy gladiator brow plate
  ctx.beginPath();
  ctx.moveTo(hX - 10, hY - 10);
  ctx.lineTo(hX + 16, hY - 14);
  ctx.lineTo(hX + 22, hY - 6);
  ctx.lineTo(hX - 4, hY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Backward-sweeping rock horn crest
  ctx.beginPath();
  ctx.moveTo(hX - 2, hY - 14);
  ctx.lineTo(hX - 18, hY - 28);
  ctx.lineTo(hX - 8, hY - 16);
  ctx.closePath();
  ctx.fillStyle = '#475569';
  ctx.fill();
  ctx.stroke();

  // Glowing amber eye slit
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(hX + 7, hY - 4, 4.5, 1.8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Colossal Stone Pauldrons (Shoulders) - Anchored accurately to upper torso
  const shoulderDist = 18;
  const lShoulderX = torsoX - Math.cos(perpAngle) * shoulderDist;
  const lShoulderY = torsoY - Math.sin(perpAngle) * shoulderDist;
  const rShoulderX = torsoX + Math.cos(perpAngle) * shoulderDist;
  const rShoulderY = torsoY + Math.sin(perpAngle) * shoulderDist;

  const drawPauldron = (sx: number, sy: number, isRight: boolean) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(b + (isRight ? 0.3 : -0.3));

    // Outer faceted rock plate
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    if (!isLowQuality) {
      ctx.shadowColor = '#d97706';
      ctx.shadowBlur = 10;
    }

    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(isRight ? 18 : -18, -10);
    ctx.lineTo(isRight ? 16 : -16, 12);
    ctx.lineTo(0, 14);
    ctx.lineTo(isRight ? -10 : 10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jagged magma spike protruding outward
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(isRight ? 12 : -12, -8);
    ctx.lineTo(isRight ? 24 : -24, -14);
    ctx.lineTo(isRight ? 14 : -14, 2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  drawPauldron(lShoulderX, lShoulderY, false);
  drawPauldron(rShoulderX, rShoulderY, true);

  // 3. Molten Magma Chestplate Rune Core (Positioned along spine)
  const coreX = torsoX * 0.62;
  const coreY = torsoY * 0.62;
  const pulse = Math.sin(animFrame * 0.12) * 1.5;

  ctx.save();
  ctx.fillStyle = '#ea580c';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  if (!isLowQuality) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 14 + pulse * 2;
  }

  // Diamond-faceted rune
  ctx.beginPath();
  ctx.moveTo(coreX, coreY - 9 - pulse);
  ctx.lineTo(coreX + 8 + pulse, coreY);
  ctx.lineTo(coreX, coreY + 9 + pulse);
  ctx.lineTo(coreX - 8 - pulse, coreY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner molten spark
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(coreX, coreY, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Stone Knee Guards
  const drawKneePlate = (angle: number) => {
    const rad = (angle * Math.PI) / 180;
    const kx = Math.sin(rad) * 35;
    const ky = Math.cos(rad) * 35;

    ctx.save();
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(kx, ky, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawKneePlate(angles.lLeg[0]);
  drawKneePlate(angles.rLeg[0]);

  // 5. Colossal Stone Gauntlets / Knuckle Boulders on both hands
  const drawRockGauntlet = (armAngles: [number, number], isAttacking: boolean) => {
    const a1 = (armAngles[0] * Math.PI) / 180;
    const a2 = ((armAngles[0] + armAngles[1]) * Math.PI) / 180;
    const elbowX = torsoX + Math.sin(a1) * 28;
    const elbowY = torsoY + Math.cos(a1) * 28;
    const handX = elbowX + Math.sin(a2) * 28;
    const handY = elbowY + Math.cos(a2) * 28;

    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(a2);

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = isAttacking ? '#f59e0b' : '#64748b';
    ctx.lineWidth = 2.5;
    if (!isLowQuality && isAttacking) {
      ctx.shadowColor = '#ea580c';
      ctx.shadowBlur = 16;
    }

    // Heavy polygonal stone fist
    const fistSize = 11;
    ctx.beginPath();
    ctx.moveTo(-fistSize * 0.7, -fistSize);
    ctx.lineTo(fistSize * 0.9, -fistSize * 0.8);
    ctx.lineTo(fistSize * 1.2, 0);
    ctx.lineTo(fistSize * 0.8, fistSize * 0.9);
    ctx.lineTo(-fistSize * 0.7, fistSize * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Spiked knuckle studs
    ctx.fillStyle = isAttacking ? '#fef08a' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(fistSize * 0.9, -4, 2.5, 0, Math.PI * 2);
    ctx.arc(fistSize * 1.1, 0, 3, 0, Math.PI * 2);
    ctx.arc(fistSize * 0.9, 4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const isAttacking =
    state.startsWith('punch') ||
    state === 'uppercut' ||
    state === 'titan_spin' ||
    state === 'titan_mega' ||
    state === 'dash';

  drawRockGauntlet(angles.lArm, isAttacking);
  drawRockGauntlet(angles.rArm, isAttacking);

  ctx.restore();
}

export function drawRockBoulder(
  ctx: CanvasRenderingContext2D,
  rock: RockProjectile,
  isLowQuality: boolean = false
) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.angle);

  // Jagged Rock Polygon
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3.5;

  if (!isLowQuality) {
    ctx.shadowColor = '#ea580c';
    ctx.shadowBlur = 18;
  }

  const r = rock.radius;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(r * 0.75, r * 0.75);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.8, r * 0.55);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-r * 0.65, -r * 0.8);
  ctx.lineTo(0, -r);
  ctx.lineTo(r * 0.8, -r * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing molten fissures inside boulder
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-r * 0.45, -r * 0.35);
  ctx.lineTo(0, 0);
  ctx.lineTo(r * 0.55, r * 0.35);
  ctx.moveTo(0, 0);
  ctx.lineTo(-r * 0.35, r * 0.65);
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.restore();
}
