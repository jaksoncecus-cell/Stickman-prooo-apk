/**
 * Stickman Pro V2 (white2) — Apex Combo Sovereign Graphics & Pure Math Helpers
 * Dedicated visuals: platinum headband ribbons, golden kinetic knuckle & ankle wraps,
 * shockwave slash rings, Kinetic Vacuum Hook tether wave, Endless Echo Domain ring,
 * and 8-angle Grandmaster Ascension blitz matrix.
 */

export const WHITE2_FAR_M1_COOLDOWN_FRAMES = 75; // 1.25s rapid gap-closer tether
export const WHITE2_GROUND_BOUNCE_COOLDOWN_FRAMES = 90; // 1.5s ground-bounce combo extender

export interface White2Afterimage {
  x: number;
  y: number;
  dir: number;
  rollAngle: number;
  angles: {
    head: number;
    body: number;
    lArm: [number, number];
    rArm: [number, number];
    lLeg: [number, number];
    rLeg: [number, number];
  };
  life: number;
  maxLife: number;
  tint: string;
}

export interface White2SlashRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  secondaryColor: string;
  life: number;
  maxLife: number;
  isGroundBounce?: boolean;
}

export interface White2VacuumWave {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  dir: number;
  radius: number;
  life: number;
  maxLife: number;
  hasHit: boolean;
}

export interface White2KineticDomain {
  x: number;
  groundY: number;
  radius: number;
  spinAngle: number;
  life: number;
  maxLife: number;
}

export interface White2AscensionMatrix {
  centerX: number;
  centerY: number;
  radius: number;
  strikesShown: number;
  finisherBurst: number;
  life: number;
  maxLife: number;
}

export function computeWhite2ComboMultiplier(comboHits: number): number {
  if (comboHits <= 2) return 1.0;
  return Math.min(1.45, Number((1.0 + (comboHits - 2) * 0.03).toFixed(3)));
}

export function stepWhite2VacuumWaveState(
  x: number,
  vx: number,
  life: number,
  ts: number,
  arenaWidth: number
): { x: number; life: number; active: boolean } {
  const nextX = x + vx * ts;
  const nextLife = life - 0.022 * ts;
  const inBounds = nextX > 36 && nextX < arenaWidth - 36;
  return {
    x: nextX,
    life: nextLife,
    active: nextLife > 0 && inBounds,
  };
}

export function drawWhite2Gear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: { lArm: [number, number]; rArm: [number, number]; lLeg: [number, number]; rLeg: [number, number] },
  state: string,
  animFrame: number,
  domainActive: boolean,
  isLowQuality: boolean
) {
  ctx.save();

  const isAttacking =
    state.startsWith('punch') ||
    state === 'uppercut' ||
    state === 'white2_ground_bounce' ||
    state.startsWith('white2_ult') ||
    state === 'far_m1_white2';

  // 1. Subtle platinum-gold combo aura halo behind torso when attacking or Kinetic Domain active
  if (isAttacking || domainActive) {
    ctx.save();
    ctx.strokeStyle = domainActive ? '#fbbf24' : '#fef08a';
    ctx.lineWidth = domainActive ? 3 : 2;
    ctx.globalAlpha = domainActive ? 0.55 : 0.35;
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = domainActive ? 16 : 10;
    }
    ctx.beginPath();
    ctx.arc(torsoX * 0.5, torsoY * 0.55, domainActive ? 38 : 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Shoulder Martial Epaulettes / Kinetic Sash across chest
  ctx.save();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (!isLowQuality) {
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 8;
  }
  // Diagonal Grandmaster sash across chest
  ctx.beginPath();
  ctx.moveTo(torsoX - 9, torsoY + 3);
  ctx.lineTo(7, -4);
  ctx.stroke();

  // Golden waist belt & trailing martial sash tails
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.lineTo(10, -2);
  ctx.stroke();

  const sashFlutter = Math.sin(animFrame * 0.18) * 5;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -1);
  ctx.quadraticCurveTo(-18, 12 + sashFlutter * 0.5, -26, 22 + sashFlutter);
  ctx.moveTo(-2, -1);
  ctx.quadraticCurveTo(-14, 16 - sashFlutter * 0.4, -20, 26 - sashFlutter * 0.7);
  ctx.stroke();
  ctx.restore();

  // 3. Flowing Golden-White Headband & Twin Trailing Ribbons
  ctx.save();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4.5;
  if (!isLowQuality) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 10;
  }
  ctx.beginPath();
  ctx.moveTo(hX - 15, hY - 5);
  ctx.lineTo(hX + 15, hY - 5);
  ctx.stroke();

  // Flowing twin headband tails
  const tailWave = Math.sin(animFrame * 0.22) * 6;
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(hX - 14, hY - 5);
  ctx.quadraticCurveTo(hX - 30, hY - 12 + tailWave, hX - 44, hY - 4 - tailWave * 0.6);
  ctx.moveTo(hX - 14, hY - 3);
  ctx.quadraticCurveTo(hX - 27, hY + 2 - tailWave * 0.7, hX - 38, hY + 9 + tailWave * 0.5);
  ctx.stroke();

  // Glowing focused golden eye glint
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(hX + 9, hY - 4, 4.5, 1.8, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Golden Kinetic Knuckle Wraps on Hands & Ankle Wraps on Feet
  const drawHandRing = (armAngles: [number, number]) => {
    const a1 = (armAngles[0] * Math.PI) / 180;
    const a2 = ((armAngles[0] + armAngles[1]) * Math.PI) / 180;
    const elbowX = torsoX + Math.sin(a1) * 28;
    const elbowY = torsoY + Math.cos(a1) * 28;
    const handX = elbowX + Math.sin(a2) * 28;
    const handY = elbowY + Math.cos(a2) * 28;

    ctx.save();
    ctx.fillStyle = isAttacking ? '#ffffff' : '#fbbf24';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = isAttacking ? 14 : 6;
    }
    ctx.beginPath();
    ctx.arc(handX, handY, isAttacking ? 6.5 : 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isAttacking) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(handX, handY, 10.5 + Math.sin(animFrame * 0.6) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawHandRing(angles.lArm);
  drawHandRing(angles.rArm);

  const drawAnkleWrap = (legAngles: [number, number]) => {
    const a1 = (legAngles[0] * Math.PI) / 180;
    const a2 = ((legAngles[0] + legAngles[1]) * Math.PI) / 180;
    const kneeX = Math.sin(a1) * 35;
    const kneeY = Math.cos(a1) * 35;
    const footX = kneeX + Math.sin(a2) * 35;
    const footY = kneeY + Math.cos(a2) * 35;

    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(footX, footY - 3, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  drawAnkleWrap(angles.lLeg);
  drawAnkleWrap(angles.rLeg);

  ctx.restore();
}

export function drawWhite2Afterimages(
  ctx: CanvasRenderingContext2D,
  afterimages: White2Afterimage[],
  isLowQuality: boolean
) {
  afterimages.forEach((img) => {
    const alpha = Math.max(0, (img.life / img.maxLife) * 0.48);
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.translate(img.x, img.y - 72);
    ctx.rotate(img.rollAngle);
    ctx.scale(img.dir, 1);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = img.tint;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
    }

    const b = (img.angles.body * Math.PI) / 180;
    const h = ((img.angles.head + img.angles.body) * Math.PI) / 180;
    const torsoX = Math.sin(b) * 55;
    const torsoY = -Math.cos(b) * 55;
    const hX = torsoX + Math.sin(h) * 20;
    const hY = torsoY - Math.cos(h) * 20;

    ctx.beginPath();
    ctx.arc(hX, hY, 15, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(torsoX, torsoY);
    ctx.stroke();

    const drawSeg = (sx: number, sy: number, a: [number, number], l1: number, l2: number) => {
      const r1 = (a[0] * Math.PI) / 180;
      const r2 = ((a[0] + a[1]) * Math.PI) / 180;
      const jx = sx + Math.sin(r1) * l1;
      const jy = sy + Math.cos(r1) * l1;
      const ex = jx + Math.sin(r2) * l2;
      const ey = jy + Math.cos(r2) * l2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(jx, jy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    };

    drawSeg(torsoX, torsoY, img.angles.lArm, 28, 28);
    drawSeg(torsoX, torsoY, img.angles.rArm, 28, 28);
    drawSeg(0, 0, img.angles.lLeg, 35, 35);
    drawSeg(0, 0, img.angles.rLeg, 35, 35);
    ctx.restore();
  });
}

export function drawWhite2SlashRings(
  ctx: CanvasRenderingContext2D,
  rings: White2SlashRing[],
  isLowQuality: boolean
) {
  rings.forEach((ring) => {
    const pct = Math.max(0, ring.life / ring.maxLife);
    const curR = ring.radius + (ring.maxRadius - ring.radius) * (1 - pct);
    ctx.save();
    ctx.globalAlpha = pct;
    if (!isLowQuality) {
      ctx.shadowColor = ring.color;
      ctx.shadowBlur = 16;
    }
    if (ring.isGroundBounce) {
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, curR, curR * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = ring.secondaryColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y - 8, curR * 0.65, curR * 0.18, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 4 * pct + 1.5;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, curR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = ring.secondaryColor;
      ctx.lineWidth = 2 * pct + 1;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, curR * 0.68, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  });
}

export function drawWhite2VacuumWave(
  ctx: CanvasRenderingContext2D,
  wave: White2VacuumWave,
  timePhase: number,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(wave.x, wave.y);
  ctx.scale(wave.dir, 1);
  if (!isLowQuality) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 18;
  }

  // Sweeping white-gold crescent tether blade
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, wave.radius, -1.1, 1.1);
  ctx.stroke();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(4, 0, wave.radius * 0.72, -0.95, 0.95);
  ctx.stroke();

  // Vortex spiral core inside crescent
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-4, 0, 8 + Math.sin(timePhase * 0.4) * 2.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawWhite2KineticDomain(
  ctx: CanvasRenderingContext2D,
  domain: White2KineticDomain,
  isLowQuality: boolean
) {
  const alpha = Math.min(1, domain.life / (domain.maxLife * 0.25));
  ctx.save();
  ctx.translate(domain.x, domain.groundY - 4);
  ctx.globalAlpha = 0.72 * alpha;
  if (!isLowQuality) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 22;
  }

  // Ground elliptic martial arts domain ring
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, domain.radius, domain.radius * 0.22, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.ellipse(0, 0, domain.radius * 0.82, domain.radius * 0.17, 0, domain.spinAngle, domain.spinAngle + Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rising golden kinetic pillars along perimeter
  for (let i = 0; i < 6; i++) {
    const a = domain.spinAngle + (i * Math.PI * 2) / 6;
    const px = Math.cos(a) * domain.radius * 0.92;
    const py = Math.sin(a) * domain.radius * 0.2;
    ctx.strokeStyle = i % 2 === 0 ? '#fef08a' : '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py - 55 - Math.sin(domain.spinAngle * 2 + i) * 20);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawWhite2AscensionMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: White2AscensionMatrix,
  isLowQuality: boolean
) {
  const alpha = Math.max(0, matrix.life / matrix.maxLife);
  ctx.save();
  ctx.translate(matrix.centerX, matrix.centerY);
  ctx.globalAlpha = alpha;
  if (!isLowQuality) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 24;
  }

  // Octagonal glowing martial seal around target
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const a = (i * Math.PI * 2) / 8 + (1 - alpha) * 1.4;
    const ox = Math.cos(a) * matrix.radius;
    const oy = Math.sin(a) * matrix.radius;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
  }
  ctx.stroke();

  // Omni-directional white-gold blitz strike lines cutting through target
  const count = Math.min(8, Math.floor(matrix.strikesShown));
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI) / 4 + 0.3;
    const len = matrix.radius * 1.35;
    ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : '#fef08a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(a) * len, -Math.sin(a) * len);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }

  // Grandmaster Megaton Fist Finisher Shockwave Rings
  if (matrix.finisherBurst > 0) {
    const r = matrix.finisherBurst * 320;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10 * (1 - matrix.finisherBurst * 0.6);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6 * (1 - matrix.finisherBurst * 0.6);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}
