/**
 * Visual effects and rendering for Master (Fighter & Weapons Specialist)
 * Includes tactical headband ribbons, combat gear, Karambit knife, and rotary Minigun.
 */

export interface BulletTracer {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  length: number;
}

export interface ShellCasing {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpd: number;
  life: number;
}

export function drawMasterGear(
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

  // 1. Flowing Combat Headband & Scarf Ribbons
  ctx.save();
  ctx.fillStyle = '#8b5cf6';
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 2;
  if (!isLowQuality) {
    ctx.shadowColor = '#8b5cf6';
    ctx.shadowBlur = 8;
  }

  // Headband around forehead
  ctx.beginPath();
  ctx.moveTo(hX - 16, hY - 6);
  ctx.lineTo(hX + 16, hY - 6);
  ctx.lineTo(hX + 14, hY - 1);
  ctx.lineTo(hX - 14, hY - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Forehead metal shinobi crest plate
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.roundRect(hX + 2, hY - 6, 7, 5, 1);
  ctx.fill();

  // Flowing double scarf ribbons trailing behind head with wave physics
  const wave1 = Math.sin(animFrame * 0.18) * 6;
  const wave2 = Math.cos(animFrame * 0.22) * 8;
  const speedStretch = state === 'run' ? 12 : (state === 'dash' ? 22 : 4);

  // Ribbon 1
  ctx.beginPath();
  ctx.moveTo(hX - 14, hY - 4);
  ctx.quadraticCurveTo(hX - 26 - speedStretch, hY - 8 + wave1, hX - 42 - speedStretch * 1.5, hY - 2 + wave1 * 1.4);
  ctx.lineTo(hX - 38 - speedStretch * 1.5, hY + 4 + wave1 * 1.4);
  ctx.quadraticCurveTo(hX - 24 - speedStretch, hY - 2 + wave1, hX - 14, hY);
  ctx.closePath();
  ctx.fillStyle = '#8b5cf6';
  ctx.fill();

  // Ribbon 2 (longer lower ribbon)
  ctx.beginPath();
  ctx.moveTo(hX - 14, hY - 2);
  ctx.quadraticCurveTo(hX - 28 - speedStretch, hY + 4 + wave2, hX - 52 - speedStretch * 1.6, hY + 12 + wave2 * 1.3);
  ctx.lineTo(hX - 48 - speedStretch * 1.6, hY + 17 + wave2 * 1.3);
  ctx.quadraticCurveTo(hX - 26 - speedStretch, hY + 9 + wave2, hX - 14, hY + 2);
  ctx.closePath();
  ctx.fillStyle = '#a855f7';
  ctx.fill();
  ctx.restore();

  // 2. Tactical Chest Harness / Bandolier across torso
  ctx.save();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(torsoX - 10, torsoY + 2);
  ctx.lineTo(torsoX * 0.3 + 8, torsoY * 0.3 + 6);
  ctx.stroke();

  // Ammo / gear pouch on harness
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(torsoX * 0.6 - 4, torsoY * 0.6 - 4, 8, 8, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Karambit Combat Knife on Right Hand during Uppercut, Punch 3 & Gut Rush
  if (state === 'uppercut' || state === 'punch_3' || state === 'master_gut_rush') {
    const ra1 = (angles.rArm[0] * Math.PI) / 180;
    const ra2 = ((angles.rArm[0] + angles.rArm[1]) * Math.PI) / 180;
    const rElbowX = torsoX + Math.sin(ra1) * 28;
    const rElbowY = torsoY + Math.cos(ra1) * 28;
    const rHandX = rElbowX + Math.sin(ra2) * 28;
    const rHandY = rElbowY + Math.cos(ra2) * 28;

    drawKarambitBlade(ctx, rHandX, rHandY, ra2 - Math.PI * 0.3, true);
  }

  ctx.restore();
}

/**
 * Draws a sharp tactical curved Karambit combat knife
 */
export function drawKarambitBlade(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  angle: number,
  isSlicing: boolean = false
) {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(angle);

  // Finger safety ring (Karambit grip)
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-2, 0, 4.5, 0, Math.PI * 2);
  ctx.stroke();

  // Ergonomic handle
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(2, -3.5, 12, 7, 2);
  ctx.fill();
  ctx.stroke();

  // Curved Talon / Hawkbill Karambit blade
  ctx.fillStyle = '#f1f5f9';
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 2;
  if (isSlicing) {
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 14;
  }

  ctx.beginPath();
  ctx.moveTo(14, -2);
  // Outer convex spine
  ctx.quadraticCurveTo(24, -4, 30, 8);
  // Sharp inward talon hook tip
  ctx.lineTo(31, 10);
  // Inner concave razor edge
  ctx.quadraticCurveTo(22, 2, 14, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Slashing crimson energy streak along the razor edge
  if (isSlicing) {
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 3);
    ctx.quadraticCurveTo(22, 2, 31, 10);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws the heavy multi-barrel motorized rotary Minigun with spinning barrels and muzzle flash
 */
export function drawRotaryMinigun(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  frame: number,
  isFiring: boolean = true,
  isLowQuality: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 1. Minigun Main Body & Motor Housing
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;

  // Main receiver body
  ctx.beginPath();
  ctx.roundRect(-22, -12, 28, 24, 4);
  ctx.fill();
  ctx.stroke();

  // Top carry handle
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -12);
  ctx.lineTo(-16, -20);
  ctx.lineTo(2, -20);
  ctx.lineTo(2, -12);
  ctx.stroke();

  // Ammo feed belt / drum magazine
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(-8, 14, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 2. Rotary Barrel Cluster (6 Gatling Barrels)
  const barrelLength = 38;
  const barrelSpin = frame * 0.8;
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;

  // Barrel clamping disks
  ctx.fillStyle = '#475569';
  ctx.fillRect(6, -9, 4, 18);
  ctx.fillRect(6 + barrelLength - 6, -9, 4, 18);

  // Individual spinning barrel tubes
  for (let b = 0; b < 6; b++) {
    const bAngle = barrelSpin + (b * Math.PI * 2) / 6;
    const bY = Math.sin(bAngle) * 7;
    const bThick = Math.cos(bAngle) * 0.8 + 2;

    ctx.fillStyle = b === 0 ? '#cbd5e1' : '#475569';
    ctx.fillRect(6, bY - bThick / 2, barrelLength, bThick);
  }

  // 3. Muzzle Flash & Blazing Gas Flames
  if (isFiring) {
    const flashSize = 18 + (frame % 3) * 6;
    const flashX = 6 + barrelLength + 2;

    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 18;
    }

    // Multi-point star muzzle flash
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(flashX, -4);
    ctx.lineTo(flashX + flashSize * 1.4, 0);
    ctx.lineTo(flashX, 4);
    ctx.lineTo(flashX + flashSize * 0.6, -flashSize * 0.7);
    ctx.lineTo(flashX + 2, 0);
    ctx.lineTo(flashX + flashSize * 0.6, flashSize * 0.7);
    ctx.closePath();
    ctx.fill();

    // Inner bright core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(flashX + 4, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
