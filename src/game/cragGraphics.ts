/**
 * Custom graphics & kinematics for Crag — Colossal SPG Rock Golem.
 * Giant 1.65x scale rock titan with SPG runic monolith armor, boulder fists,
 * heavy stomp boots, seismic stomp shockwaves, rock pillars, and monolith slam.
 */

export const CRAG_SCALE = 1.65;
export const CRAG_FAR_M1_COOLDOWN_FRAMES = 132; // 2.2 seconds at 60fps

export interface CragBoulderProjectile {
  id: number;
  owner: 'p1' | 'p2';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  rotSpeed: number;
  life: number;
  hitConfirmed: boolean;
}

export interface CragStompShockwave {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  color: string;
}

export interface CragRockPillar {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  maxHeight: number;
  life: number;
  tilt: number;
}

export interface CragMonolithSlam {
  active: boolean;
  owner: 'p1' | 'p2';
  x: number;
  y: number;
  angle: number;
  scale: number;
  alpha: number;
}

export interface CragGiantFist {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  dir: number;
  scale: number;
  life: number;
}

export interface CragPlanetaryMeteor {
  active: boolean;
  x: number;
  y: number;
  targetY: number;
  vy: number;
  radius: number;
  angle: number;
  impacted: boolean;
  life: number;
}

export function stepCragBoulderState(
  x: number,
  y: number,
  vx: number,
  vy: number,
  angle: number,
  rotSpeed: number,
  life: number,
  ts: number,
  arenaWidth: number,
  floorY: number
): { x: number; y: number; vy: number; angle: number; life: number; active: boolean } {
  const nextX = x + vx * ts;
  const nextVy = vy + 0.38 * ts;
  const nextY = y + nextVy * ts;
  const nextAngle = angle + rotSpeed * ts;
  const nextLife = life - 0.015 * ts;
  const inBounds = nextX > 20 && nextX < arenaWidth - 20 && nextY < floorY + 25;
  return {
    x: nextX,
    y: nextY,
    vy: nextVy,
    angle: nextAngle,
    life: nextLife,
    active: nextLife > 0 && inBounds,
  };
}

export function stepCragShockwaveState(
  radius: number,
  maxRadius: number,
  life: number,
  ts: number
): { radius: number; life: number; active: boolean } {
  const nextRadius = Math.min(maxRadius, radius + (maxRadius - radius) * 0.24 * ts + 4.5 * ts);
  const nextLife = life - 0.048 * ts;
  return {
    radius: nextRadius,
    life: nextLife,
    active: nextLife > 0,
  };
}

export function stepCragPlanetaryMeteorState(
  y: number,
  targetY: number,
  vy: number,
  angle: number,
  impacted: boolean,
  life: number,
  ts: number
): { y: number; vy: number; angle: number; impacted: boolean; life: number; active: boolean } {
  if (!impacted) {
    const nextVy = Math.min(46, vy + 2.1 * ts);
    const nextY = y + nextVy * ts;
    const hitFloor = nextY >= targetY;
    return {
      y: hitFloor ? targetY : nextY,
      vy: hitFloor ? 0 : nextVy,
      angle: angle + 0.045 * ts,
      impacted: hitFloor,
      life,
      active: true,
    };
  }
  const nextLife = life - 0.02 * ts;
  return {
    y: targetY,
    vy: 0,
    angle,
    impacted: true,
    life: nextLife,
    active: nextLife > 0,
  };
}

export function drawCragGear(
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
  const pulse = Math.sin(animFrame * 0.1) * 1.4;
  const isPowerActive =
    state.startsWith('punch') ||
    state === 'uppercut' ||
    state === 'far_m1_crag' ||
    state === 'dash' ||
    state.startsWith('crag_ult');

  // 1. Thick Faceted Basalt Torso Slab Armor + Glowing SPG Runic Core
  ctx.save();
  ctx.translate(torsoX * 0.55, torsoY * 0.55);
  ctx.rotate(b);

  ctx.fillStyle = '#334155';
  ctx.strokeStyle = isPowerActive ? '#22d3ee' : '#64748b';
  ctx.lineWidth = 2.6;
  if (!isLowQuality) {
    ctx.shadowColor = isPowerActive ? '#06b6d4' : '#0f172a';
    ctx.shadowBlur = isPowerActive ? 14 : 6;
  }

  // Broad hexagonal granite chest carapace
  ctx.beginPath();
  ctx.moveTo(-16, -22);
  ctx.lineTo(18, -22);
  ctx.lineTo(22, -4);
  ctx.lineTo(13, 20);
  ctx.lineTo(-13, 20);
  ctx.lineTo(-20, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tectonic magma/cyan fissure lines across chest plate
  ctx.strokeStyle = isPowerActive ? '#f97316' : '#0ea5e9';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-15, -14);
  ctx.lineTo(-5, -3);
  ctx.lineTo(-10, 12);
  ctx.moveTo(16, -12);
  ctx.lineTo(6, -2);
  ctx.lineTo(9, 13);
  ctx.stroke();

  // Glowing SPG Octagonal Chest Core
  ctx.fillStyle = isPowerActive ? '#f97316' : '#0891b2';
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2;
  if (!isLowQuality) {
    ctx.shadowColor = isPowerActive ? '#f97316' : '#22d3ee';
    ctx.shadowBlur = 16 + pulse * 2;
  }
  const coreR = 8 + pulse * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, -coreR);
  ctx.lineTo(coreR * 0.85, -coreR * 0.35);
  ctx.lineTo(coreR * 0.85, coreR * 0.35);
  ctx.lineTo(0, coreR);
  ctx.lineTo(-coreR * 0.85, coreR * 0.35);
  ctx.lineTo(-coreR * 0.85, -coreR * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ecfeff';
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Monolithic SPG Horned Granite Head & Glowing Cyan Visor
  ctx.save();
  ctx.translate(hX, hY);
  ctx.rotate((angles.head * Math.PI) / 180 + b * 0.35);

  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.4;
  if (!isLowQuality) {
    ctx.shadowColor = '#0284c7';
    ctx.shadowBlur = 10;
  }

  // Heavy angular rock-jaw helmet
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(13, -15);
  ctx.lineTo(18, -4);
  ctx.lineTo(14, 12);
  ctx.lineTo(-10, 12);
  ctx.lineTo(-17, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin sweeping granite monolith horns
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-22, -31);
  ctx.lineTo(-2, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(4, -15);
  ctx.lineTo(-4, -33);
  ctx.lineTo(12, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing SPG Crystal Visor Slit
  ctx.fillStyle = isPowerActive ? '#fef08a' : '#22d3ee';
  if (!isLowQuality) {
    ctx.shadowColor = isPowerActive ? '#f97316' : '#22d3ee';
    ctx.shadowBlur = 14;
  }
  ctx.beginPath();
  ctx.moveTo(-2, -5);
  ctx.lineTo(15, -7);
  ctx.lineTo(13, -1);
  ctx.lineTo(-1, -1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Massive Multi-Slab Shoulder Boulders with Crystal Spikes
  const shoulderDist = 20;
  const lShoulderX = torsoX - Math.cos(perpAngle) * shoulderDist;
  const lShoulderY = torsoY - Math.sin(perpAngle) * shoulderDist;
  const rShoulderX = torsoX + Math.cos(perpAngle) * shoulderDist;
  const rShoulderY = torsoY + Math.sin(perpAngle) * shoulderDist;

  const drawShoulderBoulder = (sx: number, sy: number, isRight: boolean) => {
    const dir = isRight ? 1 : -1;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(b + dir * 0.25);

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    if (!isLowQuality) {
      ctx.shadowColor = '#0f172a';
      ctx.shadowBlur = 8;
    }

    // Outer craggy boulder slab
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(dir * 22, -13);
    ctx.lineTo(dir * 24, 5);
    ctx.lineTo(dir * 12, 16);
    ctx.lineTo(-dir * 8, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Embedded glowing SPG crystal shard
    ctx.fillStyle = isPowerActive ? '#f97316' : '#06b6d4';
    ctx.strokeStyle = '#a5f3fc';
    ctx.lineWidth = 1.5;
    if (!isLowQuality) {
      ctx.shadowColor = isPowerActive ? '#fb923c' : '#22d3ee';
      ctx.shadowBlur = 10;
    }
    ctx.beginPath();
    ctx.moveTo(dir * 11, -12);
    ctx.lineTo(dir * 27, -23);
    ctx.lineTo(dir * 20, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  drawShoulderBoulder(lShoulderX, lShoulderY, false);
  drawShoulderBoulder(rShoulderX, rShoulderY, true);

  // 4. Heavy Knee Guards & Crushing Boulder Stomp Boots (vital for Stomp Uppercut!)
  const drawLegArmor = (legAngles: [number, number]) => {
    const a1 = (legAngles[0] * Math.PI) / 180;
    const a2 = ((legAngles[0] + legAngles[1]) * Math.PI) / 180;
    const kneeX = Math.sin(a1) * 35;
    const kneeY = Math.cos(a1) * 35;
    const footX = kneeX + Math.sin(a2) * 35;
    const footY = kneeY + Math.cos(a2) * 35;

    // Knee granite slab
    ctx.save();
    ctx.translate(kneeX, kneeY);
    ctx.rotate(a1);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -8);
    ctx.lineTo(8, -6);
    ctx.lineTo(10, 4);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Heavy Stomp Boot
    ctx.save();
    ctx.translate(footX, footY);
    ctx.rotate(-a2 * 0.25);
    const isStomping = state === 'uppercut' || state === 'crag_ult2_quake';
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = isStomping ? '#f97316' : '#38bdf8';
    ctx.lineWidth = 2.4;
    if (!isLowQuality && isStomping) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 16;
    }
    ctx.beginPath();
    ctx.moveTo(-11, -7);
    ctx.lineTo(14, -7);
    ctx.lineTo(16, 6);
    ctx.lineTo(-12, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawLegArmor(angles.lLeg);
  drawLegArmor(angles.rLeg);

  // 5. Colossal Boulder-Club Gauntlets
  const drawBoulderGauntlet = (armAngles: [number, number]) => {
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
    ctx.strokeStyle = isPowerActive ? '#f97316' : '#22d3ee';
    ctx.lineWidth = 2.8;
    if (!isLowQuality && isPowerActive) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 18;
    }

    const r = 14.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.75, -r * 1.05);
    ctx.lineTo(r * 0.85, -r * 0.9);
    ctx.lineTo(r * 1.25, -r * 0.15);
    ctx.lineTo(r * 1.15, r * 0.65);
    ctx.lineTo(r * 0.4, r * 1.05);
    ctx.lineTo(-r * 0.85, r * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing SPG knuckle seams
    ctx.strokeStyle = isPowerActive ? '#fef08a' : '#67e8f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 0.4);
    ctx.lineTo(r * 0.55, 0);
    ctx.lineTo(-r * 0.2, r * 0.45);
    ctx.stroke();

    ctx.restore();
  };

  drawBoulderGauntlet(angles.lArm);
  drawBoulderGauntlet(angles.rArm);

  ctx.restore();
}

export function drawCragBoulderProjectiles(
  ctx: CanvasRenderingContext2D,
  boulders: CragBoulderProjectile[],
  isLowQuality: boolean = false
) {
  for (const b of boulders) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, Math.min(1, b.life * 1.6));
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3.5;
    if (!isLowQuality) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 18;
    }

    const r = b.radius;
    ctx.beginPath();
    ctx.moveTo(r, -r * 0.15);
    ctx.lineTo(r * 0.7, r * 0.75);
    ctx.lineTo(-r * 0.1, r);
    ctx.lineTo(-r * 0.85, r * 0.6);
    ctx.lineTo(-r, -r * 0.2);
    ctx.lineTo(-r * 0.55, -r * 0.88);
    ctx.lineTo(r * 0.2, -r);
    ctx.lineTo(r * 0.85, -r * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing tectonic fissures
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.4);
    ctx.lineTo(0, 0);
    ctx.lineTo(r * 0.55, r * 0.35);
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.3, r * 0.6);
    ctx.stroke();

    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export function drawCragShockwaves(
  ctx: CanvasRenderingContext2D,
  waves: CragStompShockwave[],
  isLowQuality: boolean = false
) {
  for (const w of waves) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, w.life));
    ctx.translate(w.x, w.y);

    if (!isLowQuality) {
      ctx.shadowColor = w.color;
      ctx.shadowBlur = 16;
    }

    // Flattened seismic floor ring
    ctx.strokeStyle = w.color;
    ctx.lineWidth = Math.max(3, 10 * w.life);
    ctx.beginPath();
    ctx.ellipse(0, 0, w.radius, w.radius * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Towering upward tectonic shock dome arc on large ultimates
    if (w.maxRadius >= 300) {
      ctx.globalAlpha = Math.max(0, Math.min(0.45, w.life * 0.45));
      ctx.strokeStyle = w.color;
      ctx.lineWidth = Math.max(2, 6 * w.life);
      ctx.beginPath();
      ctx.arc(0, 0, w.radius * 0.72, Math.PI, 0);
      ctx.stroke();
      ctx.globalAlpha = Math.max(0, Math.min(1, w.life));
    }

    // Inner white-hot pulse wave
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(1.5, 4 * w.life);
    ctx.beginPath();
    ctx.ellipse(0, 0, w.radius * 0.72, w.radius * 0.19, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}

export function drawCragRockPillars(
  ctx: CanvasRenderingContext2D,
  pillars: CragRockPillar[],
  isLowQuality: boolean = false
) {
  for (const p of pillars) {
    if (p.height <= 2) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
    ctx.translate(p.x, p.y);
    ctx.rotate(p.tilt);

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.6;
    if (!isLowQuality) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 12;
    }

    const hw = p.width * 0.5;
    ctx.beginPath();
    ctx.moveTo(-hw, 4);
    ctx.lineTo(-hw * 0.65, -p.height * 0.68);
    ctx.lineTo(0, -p.height);
    ctx.lineTo(hw * 0.72, -p.height * 0.62);
    ctx.lineTo(hw, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing molten magma vein up the pillar
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.15, -4);
    ctx.lineTo(hw * 0.1, -p.height * 0.45);
    ctx.lineTo(-hw * 0.05, -p.height * 0.8);
    ctx.stroke();

    ctx.restore();
  }
}

export function drawCragMonolithSlam(
  ctx: CanvasRenderingContext2D,
  monolith: CragMonolithSlam,
  isLowQuality: boolean = false
) {
  if (!monolith.active || monolith.alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = monolith.alpha;
  ctx.translate(monolith.x, monolith.y);
  ctx.rotate(monolith.angle);
  ctx.scale(monolith.scale, monolith.scale);

  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 4;
  if (!isLowQuality) {
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 24;
  }

  // Colossal jagged stone monolith slab
  ctx.beginPath();
  ctx.moveTo(-64, -84);
  ctx.lineTo(18, -98);
  ctx.lineTo(74, -52);
  ctx.lineTo(58, 74);
  ctx.lineTo(-14, 92);
  ctx.lineTo(-72, 48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing runic SPG core cross inside monolith
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.lineTo(0, 56);
  ctx.moveTo(-38, 0);
  ctx.lineTo(38, 0);
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawCragGiantFist(
  ctx: CanvasRenderingContext2D,
  fist: CragGiantFist,
  isLowQuality: boolean = false
) {
  if (!fist.active || fist.life <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, fist.life * 1.25));
  ctx.translate(fist.x, fist.y);
  ctx.scale(fist.dir * fist.scale, fist.scale);

  if (!isLowQuality) {
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 28;
  }

  // Sonic shock-cones sweeping around the colossal projected fist
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-54, -64);
  ctx.quadraticCurveTo(68, -22, 82, 0);
  ctx.quadraticCurveTo(68, 22, -54, 64);
  ctx.stroke();

  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, -44);
  ctx.quadraticCurveTo(54, -14, 68, 0);
  ctx.quadraticCurveTo(54, 14, -24, 44);
  ctx.stroke();

  // Giant translucent granite-plasma fist silhouette
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-42, -26);
  ctx.lineTo(14, -34);
  ctx.lineTo(54, -20);
  ctx.lineTo(62, 0);
  ctx.lineTo(52, 24);
  ctx.lineTo(10, 34);
  ctx.lineTo(-42, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Molten orange knuckle fissures
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(24, -10);
  ctx.lineTo(44, 0);
  ctx.lineTo(20, 14);
  ctx.lineTo(-16, 12);
  ctx.stroke();

  ctx.restore();
}

export function drawCragPlanetaryMeteor(
  ctx: CanvasRenderingContext2D,
  meteor: CragPlanetaryMeteor,
  isLowQuality: boolean = false
) {
  if (!meteor.active || meteor.life <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, meteor.life * 1.35));
  ctx.translate(meteor.x, meteor.y);

  // Blazing atmospheric reentry flame plume trailing above the planetary meteor
  if (!meteor.impacted) {
    const grad = ctx.createLinearGradient(0, -meteor.radius * 2.6, 0, meteor.radius * 0.4);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    grad.addColorStop(0.55, 'rgba(249, 115, 22, 0.55)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0.9)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-meteor.radius * 1.15, -20);
    ctx.lineTo(0, -meteor.radius * 2.8);
    ctx.lineTo(meteor.radius * 1.15, -20);
    ctx.closePath();
    ctx.fill();
  }

  ctx.rotate(meteor.angle);
  const r = meteor.radius;

  if (!isLowQuality) {
    ctx.shadowColor = meteor.impacted ? '#f97316' : '#22d3ee';
    ctx.shadowBlur = 34;
  }

  // Colossal 10-sided planetary granite body
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 5;
  ctx.beginPath();
  const points = 10;
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rad = r * (i % 2 === 0 ? 1.0 : 0.86);
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing molten magma & SPG runic cracks across the meteor
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-r * 0.65, -r * 0.35);
  ctx.lineTo(-r * 0.1, 0);
  ctx.lineTo(r * 0.58, r * 0.42);
  ctx.moveTo(r * 0.35, -r * 0.62);
  ctx.lineTo(-r * 0.1, 0);
  ctx.lineTo(-r * 0.42, r * 0.64);
  ctx.stroke();

  // Radiant core
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

