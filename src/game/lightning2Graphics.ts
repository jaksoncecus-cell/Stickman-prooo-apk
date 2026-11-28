export interface Lightning2Angles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface Lightning2Afterimage {
  x: number;
  y: number;
  dir: number;
  rollAngle: number;
  scale: number;
  angles: Lightning2Angles;
  life: number;
  maxLife: number;
  tint: string;
}

export interface Lightning2Orb {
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
  hasHit: boolean;
}

export interface Lightning2CutsceneState {
  active: boolean;
  ultIndex: 1 | 2 | 3;
  casterIsPlayer: boolean;
  casterX: number;
  casterY: number;
  casterDir: number;
  title: string;
  subtitle: string;
  accentColor: string;
  secondaryColor: string;
  progress: number; // 0 -> 1 over durationFrames
  durationFrames: number;
  elapsedFrames: number;
}

export interface Lightning2OmegaBeam {
  x1: number;
  y1: number;
  dir: number;
  length: number;
  beamHeight: number;
  life: number;
  maxLife: number;
  frame: number;
}

export interface Lightning2SlashTrail {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface Lightning2ColossusSlam {
  x: number;
  groundY: number;
  dir: number;
  life: number;
  maxLife: number;
  radius: number;
  frame: number;
}

export interface Lightning2StormSpear {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  impacted: boolean;
  life: number;
}

export interface Lightning2StormVortex {
  centerX: number;
  skyY: number;
  groundY: number;
  radius: number;
  spinAngle: number;
  phase: 'vortex' | 'nova';
  novaRadius: number;
  life: number;
  maxLife: number;
  spears: Lightning2StormSpear[];
}

export const LIGHTNING2_SCALE = 1.34;

export function stepLightning2CutsceneState(
  cutscene: Lightning2CutsceneState,
  dtFrames: number = 1
): Lightning2CutsceneState {
  const nextElapsed = cutscene.elapsedFrames + dtFrames;
  const dur = Math.max(1, cutscene.durationFrames);
  const nextProgress = Math.min(1, nextElapsed / dur);
  return {
    ...cutscene,
    elapsedFrames: nextElapsed,
    progress: nextProgress,
    active: nextElapsed < dur,
  };
}

export function stepLightning2OrbState(
  x: number,
  y: number,
  vx: number,
  vy: number,
  life: number,
  ts: number,
  arenaWidth: number
): { x: number; y: number; life: number; active: boolean } {
  const nextX = x + vx * ts;
  const nextY = y + vy * ts;
  const nextLife = life - 0.018 * ts;
  const inBounds = nextX > 30 && nextX < arenaWidth - 30;
  return {
    x: nextX,
    y: nextY,
    life: nextLife,
    active: nextLife > 0 && inBounds,
  };
}

function drawJaggedBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitter: number,
  seed: number
) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const bx = x1 + (x2 - x1) * t;
    const by = y1 + (y2 - y1) * t;
    const offset = Math.sin(seed * 7.3 + i * 11.7) * jitter;
    const perpX = -(y2 - y1);
    const perpY = x2 - x1;
    const len = Math.hypot(perpX, perpY) || 1;
    ctx.lineTo(bx + (perpX / len) * offset, by + (perpY / len) * offset);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawLightning2Gear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: Lightning2Angles,
  state: string,
  animFrame: number,
  isLowQuality: boolean = false
) {
  ctx.save();

  const isCutsceneOrUlt =
    state.startsWith('l2_ult') || state === 'mega_windup' || state === 'mega_strike' || state === 'uppercut';

  // 1. Floating Storm-God Halo Ring behind shoulders with 6 orbiting Thunder Orbs
  const haloX = torsoX - 8;
  const haloY = torsoY - 4;
  ctx.save();
  ctx.translate(haloX, haloY);
  ctx.rotate(-0.18 + Math.sin(animFrame * 0.05) * 0.06);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3.2;
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = isCutsceneOrUlt ? 22 : 12;
  }
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, Math.PI * 2);
  ctx.stroke();

  // 6 Rotating Storm Drums / Orbs on the halo
  for (let i = 0; i < 6; i++) {
    const a = animFrame * 0.045 + (i * Math.PI * 2) / 6;
    const ox = Math.cos(a) * 34;
    const oy = Math.sin(a) * 34;
    ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(ox, oy, isCutsceneOrUlt ? 4.8 : 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Towering Jagged Storm Mantle & Chest Reactor Core
  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.4;
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
  }
  // Armored torso vest
  ctx.beginPath();
  ctx.moveTo(torsoX - 11, torsoY - 4);
  ctx.lineTo(torsoX + 12, torsoY - 4);
  ctx.lineTo(torsoX + 7, torsoY + 34);
  ctx.lineTo(torsoX - 7, torsoY + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Jagged Golden-Cyan Shoulder Pauldrons
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(torsoX - 6, torsoY - 4);
  ctx.lineTo(torsoX - 24, torsoY - 12);
  ctx.lineTo(torsoX - 18, torsoY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(torsoX + 6, torsoY - 4);
  ctx.lineTo(torsoX + 24, torsoY - 12);
  ctx.lineTo(torsoX + 18, torsoY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Storm Chest Bolt Emblem
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(torsoX + 3, torsoY + 4);
  ctx.lineTo(torsoX - 4, torsoY + 15);
  ctx.lineTo(torsoX + 1, torsoY + 15);
  ctx.lineTo(torsoX - 2, torsoY + 26);
  ctx.lineTo(torsoX + 7, torsoY + 13);
  ctx.lineTo(torsoX + 2, torsoY + 13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Storm God Helmet / Mask, Crown Horns & Blazing Eyes
  ctx.save();
  ctx.translate(hX, hY);
  const headRad = ((angles.head + angles.body) * Math.PI) / 180;
  ctx.rotate(headRad * 0.45);

  // Dark storm cowl dome
  ctx.fillStyle = '#0c4a6e';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Twin sweeping Golden Thunder Crown Horns
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-4, -12);
  ctx.lineTo(-18, -30);
  ctx.lineTo(-10, -14);
  ctx.lineTo(-24, -22);
  ctx.lineTo(-9, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(5, -12);
  ctx.lineTo(20, -32);
  ctx.lineTo(11, -12);
  ctx.lineTo(24, -18);
  ctx.lineTo(11, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Cyan/White Visor Eye Slit
  ctx.fillStyle = '#ffffff';
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
  }
  ctx.beginPath();
  ctx.moveTo(3, -5);
  ctx.lineTo(14, -8);
  ctx.lineTo(12, -1);
  ctx.lineTo(4, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Crackling Gauntlets & Fist Energy
  const calcHand = (arm: [number, number]) => {
    const a1 = (arm[0] * Math.PI) / 180;
    const a2 = ((arm[0] + arm[1]) * Math.PI) / 180;
    const ex = torsoX + Math.sin(a1) * 28;
    const ey = torsoY + Math.cos(a1) * 28;
    return {
      x: ex + Math.sin(a2) * 28,
      y: ey + Math.cos(a2) * 28,
    };
  };
  const rHand = calcHand(angles.rArm);
  const lHand = calcHand(angles.lArm);

  [rHand, lHand].forEach((hand, idx) => {
    ctx.save();
    ctx.fillStyle = idx === 0 ? '#38bdf8' : '#facc15';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    if (!isLowQuality) {
      ctx.shadowColor = idx === 0 ? '#38bdf8' : '#facc15';
      ctx.shadowBlur = isCutsceneOrUlt ? 20 : 10;
    }
    ctx.beginPath();
    ctx.arc(hand.x, hand.y, isCutsceneOrUlt ? 8.5 : 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // 5. Continuous Storm Cage Arcs Around Body
  const arcCount = isCutsceneOrUlt ? 5 : 3;
  for (let i = 0; i < arcCount; i++) {
    const phase = animFrame * 0.35 + i * 2.1;
    const ax1 = torsoX + Math.cos(phase) * 22;
    const ay1 = torsoY + Math.sin(phase) * 34;
    const ax2 = torsoX + Math.cos(phase + 2.2) * 28;
    const ay2 = torsoY + Math.sin(phase + 2.2) * 38;
    ctx.strokeStyle = i % 2 === 0 ? '#7dd3fc' : '#fde047';
    ctx.lineWidth = isCutsceneOrUlt ? 2.4 : 1.6;
    drawJaggedBolt(ctx, ax1, ay1, ax2, ay2, 4, 7, animFrame + i * 5);
  }

  ctx.restore();
}

export function drawLightning2Afterimages(
  ctx: CanvasRenderingContext2D,
  afterimages: Lightning2Afterimage[],
  isLowQuality: boolean = false
) {
  afterimages.forEach((img) => {
    const alpha = Math.max(0, img.life / img.maxLife) * 0.48;
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(img.x, img.y - 72 * img.scale);
    ctx.rotate(img.rollAngle);
    ctx.scale(img.dir * img.scale, img.scale);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = img.tint;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    if (!isLowQuality) {
      ctx.shadowColor = img.tint;
      ctx.shadowBlur = 12;
    }
    const b = (img.angles.body * Math.PI) / 180;
    const h = ((img.angles.head + img.angles.body) * Math.PI) / 180;
    const torsoX = Math.sin(b) * 55;
    const torsoY = -Math.cos(b) * 55;
    const hX = torsoX + Math.sin(h) * 20;
    const hY = torsoY - Math.cos(h) * 20;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(torsoX, torsoY);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hX, hY, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });
}

export function drawLightning2Orb(
  ctx: CanvasRenderingContext2D,
  orb: Lightning2Orb,
  frame: number,
  isLowQuality: boolean = false
) {
  ctx.save();
  ctx.translate(orb.x, orb.y);
  const pulse = 1 + Math.sin(frame * 0.4) * 0.14;
  const r = orb.radius * pulse;

  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 24;
  }

  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.45);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, '#7dd3fc');
  grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.55)');
  grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Spinning electric outer rings
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.25, r * 0.45, frame * 0.25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.15, r * 0.45, -frame * 0.28, 0, Math.PI * 2);
  ctx.stroke();

  // Core
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLightning2OmegaBeam(
  ctx: CanvasRenderingContext2D,
  beam: Lightning2OmegaBeam,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, Math.min(1, beam.life / beam.maxLife));
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  const xStart = beam.x1;
  const xEnd = beam.x1 + beam.dir * beam.length;
  const cy = beam.y1;
  const halfH = beam.beamHeight * 0.5 * (0.7 + 0.3 * Math.sin(beam.frame * 0.45));

  // Outer colossal atmospheric glow column
  const grad = ctx.createLinearGradient(0, cy - halfH * 1.7, 0, cy + halfH * 1.7);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  grad.addColorStop(0.2, 'rgba(56, 189, 248, 0.55)');
  grad.addColorStop(0.45, 'rgba(250, 204, 21, 0.92)');
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(0.55, 'rgba(250, 204, 21, 0.92)');
  grad.addColorStop(0.8, 'rgba(56, 189, 248, 0.55)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 38;
  }
  ctx.fillStyle = grad;
  ctx.fillRect(Math.min(xStart, xEnd), cy - halfH * 1.7, Math.abs(xEnd - xStart), halfH * 3.4);

  // Blinding white-hot inner plasma core
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.min(xStart, xEnd), cy - halfH * 0.36, Math.abs(xEnd - xStart), halfH * 0.72);

  // Twin crisscrossing mega lightning helices along the beam
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#facc15';
  drawJaggedBolt(ctx, xStart, cy - halfH * 0.72, xEnd, cy + halfH * 0.55, 18, 28, beam.frame);
  ctx.strokeStyle = '#7dd3fc';
  drawJaggedBolt(ctx, xStart, cy + halfH * 0.72, xEnd, cy - halfH * 0.55, 18, 28, beam.frame + 9);

  // Towering multi-layered sky-to-ground thunder pillars erupting along the beam path
  for (let i = 1; i <= 5; i++) {
    const px = xStart + beam.dir * (beam.length * (i / 6));
    ctx.strokeStyle = i % 2 === 0 ? '#facc15' : '#38bdf8';
    ctx.lineWidth = 10;
    drawJaggedBolt(ctx, px, cy - 420, px, cy + 160, 10, 26, beam.frame + i * 3);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    drawJaggedBolt(ctx, px, cy - 420, px, cy + 160, 10, 26, beam.frame + i * 3);
  }

  // Huge muzzle shockwave rings at emitter
  for (let r = 0; r < 4; r++) {
    ctx.strokeStyle = r % 2 === 0 ? '#facc15' : '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(xStart + beam.dir * (r * 38), cy, 26 + r * 15, halfH * (1.15 + r * 0.25), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawLightning2SlashTrails(
  ctx: CanvasRenderingContext2D,
  trails: Lightning2SlashTrail[],
  isLowQuality: boolean = false
) {
  trails.forEach((t) => {
    const alpha = Math.max(0, t.life / t.maxLife);
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!isLowQuality) {
      ctx.shadowColor = t.color;
      ctx.shadowBlur = 20;
    }
    ctx.strokeStyle = t.color;
    ctx.lineWidth = t.width * alpha;
    ctx.lineCap = 'round';
    drawJaggedBolt(ctx, t.x1, t.y1, t.x2, t.y2, 8, 14, t.x1 + t.y1);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, t.width * 0.38 * alpha);
    ctx.beginPath();
    ctx.moveTo(t.x1, t.y1);
    ctx.lineTo(t.x2, t.y2);
    ctx.stroke();
    ctx.restore();
  });
}

export function drawLightning2ColossusSlam(
  ctx: CanvasRenderingContext2D,
  slam: Lightning2ColossusSlam,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, slam.life / slam.maxLife);
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  const cx = slam.x;
  const gy = slam.groundY;

  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 36;
  }

  // Towering sky-high plasma thunder pillar
  const colGrad = ctx.createLinearGradient(cx - slam.radius * 0.55, 0, cx + slam.radius * 0.55, 0);
  colGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  colGrad.addColorStop(0.25, 'rgba(56, 189, 248, 0.65)');
  colGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
  colGrad.addColorStop(0.75, 'rgba(250, 204, 21, 0.72)');
  colGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = colGrad;
  ctx.fillRect(cx - slam.radius * 0.55, gy - 720, slam.radius * 1.1, 720);

  // Colossal Spectral Storm-God Fist Slamming Into the Ground
  ctx.save();
  ctx.translate(cx, gy - 42);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-52, -74, 104, 92, 20);
  ctx.fill();
  ctx.stroke();
  // Knuckles
  for (let k = -1.5; k <= 1.5; k += 1) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(k * 24, 18, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Giant Ground Shockwave Rings & Fissure Bolts
  const spread = slam.radius * (1.25 - alpha * 0.35);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6 * alpha;
  ctx.beginPath();
  ctx.ellipse(cx, gy, spread, 34, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4 * alpha;
  ctx.beginPath();
  ctx.ellipse(cx, gy, spread * 1.32, 46, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (let b = 0; b < 6; b++) {
    const bx = cx + (b - 2.5) * 65;
    ctx.strokeStyle = b % 2 === 0 ? '#fde047' : '#ffffff';
    ctx.lineWidth = 3.5;
    drawJaggedBolt(ctx, cx, gy - 12, bx, gy - 160 - (b % 2) * 80, 7, 16, slam.frame + b * 4);
  }

  ctx.restore();
}

export function drawLightning2StormVortex(
  ctx: CanvasRenderingContext2D,
  vortex: Lightning2StormVortex,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, vortex.life / vortex.maxLife);
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha * 1.15);

  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 32;
  }

  // Massive spiraling sky vortex portal
  const sx = vortex.centerX;
  const sy = vortex.skyY;
  const rad = vortex.radius;
  const skyGrad = ctx.createRadialGradient(sx, sy, 12, sx, sy, rad);
  skyGrad.addColorStop(0, '#ffffff');
  skyGrad.addColorStop(0.3, '#38bdf8');
  skyGrad.addColorStop(0.65, 'rgba(30, 64, 175, 0.78)');
  skyGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = skyGrad;
  ctx.beginPath();
  ctx.ellipse(sx, sy, rad, rad * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let r = 0; r < 3; r++) {
    ctx.strokeStyle = r % 2 === 0 ? '#facc15' : '#7dd3fc';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(
      sx,
      sy,
      rad * (0.45 + r * 0.25),
      rad * 0.16 * (0.45 + r * 0.25),
      Math.sin(vortex.spinAngle + r) * 0.18,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Upward-spiraling arena lightning ribbons feeding the storm singularity
  for (let i = 0; i < 6; i++) {
    const ang = vortex.spinAngle + (i * Math.PI * 2) / 6;
    const gx = sx + Math.cos(ang) * (rad * 0.85);
    ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#fde047';
    ctx.lineWidth = 3.2;
    drawJaggedBolt(ctx, gx, vortex.groundY, sx + Math.cos(ang + 1.1) * 40, sy + 12, 9, 24, vortex.spinAngle * 5 + i);
  }

  // Colossal Orbital Thunder Spears dropping down
  vortex.spears.forEach((spear) => {
    if (spear.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, spear.life);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(spear.x, spear.y - 160);
    ctx.lineTo(spear.x, spear.y);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 14;
    ctx.globalAlpha = Math.max(0, spear.life) * 0.45;
    ctx.beginPath();
    ctx.moveTo(spear.x, spear.y - 170);
    ctx.lineTo(spear.x, spear.y + 8);
    ctx.stroke();

    if (spear.impacted) {
      ctx.globalAlpha = Math.max(0, spear.life);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(spear.x, spear.targetY, 72, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  });

  // Supermassive Nova Explosion Phase
  if (vortex.phase === 'nova' && vortex.novaRadius > 0) {
    const nr = vortex.novaRadius;
    const novaGrad = ctx.createRadialGradient(sx, vortex.groundY - 90, 10, sx, vortex.groundY - 90, nr);
    novaGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    novaGrad.addColorStop(0.32, 'rgba(125, 211, 252, 0.82)');
    novaGrad.addColorStop(0.68, 'rgba(250, 204, 21, 0.5)');
    novaGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = novaGrad;
    ctx.beginPath();
    ctx.arc(sx, vortex.groundY - 90, nr, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(sx, vortex.groundY - 90, nr * 0.88, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Literal Screen-Space Anime/Arcade Cutscene Renderer:
 * - Atmospheric dark storm backdrop + flashing perimeter lightning webs
 * - Widescreen black letterbox bars sliding in top & bottom
 * - Converging manga speed lines
 * - Large stylized vector close-up cut-in portrait of Lightning V2 + dramatic Ult title banner
 */
export function drawLightning2CutsceneOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cutscene: Lightning2CutsceneState,
  isLowQuality: boolean = false
) {
  const p = Math.max(0, Math.min(1, cutscene.progress));
  // Smooth ease-in & ease-out envelope for bars and portrait
  const enter = Math.min(1, p / 0.22);
  const exit = p > 0.84 ? Math.max(0, (1 - p) / 0.16) : 1;
  const vis = enter * exit;
  if (vis <= 0.01) return;

  ctx.save();

  // 1. Dark dramatic storm backdrop tint
  ctx.fillStyle = `rgba(2, 6, 20, ${0.62 * vis})`;
  ctx.fillRect(0, 0, width, height);

  // 2. Jagged background lightning arcs framing the arena during cutscene
  ctx.save();
  ctx.globalAlpha = 0.85 * vis;
  ctx.strokeStyle = cutscene.accentColor;
  ctx.lineWidth = 3.2;
  if (!isLowQuality) {
    ctx.shadowColor = cutscene.accentColor;
    ctx.shadowBlur = 18;
  }
  drawJaggedBolt(ctx, width * 0.08, 0, width * 0.34, height * 0.45, 7, 24, cutscene.elapsedFrames);
  drawJaggedBolt(ctx, width * 0.92, 0, width * 0.66, height * 0.45, 7, 24, cutscene.elapsedFrames + 13);
  drawJaggedBolt(ctx, width * 0.18, height, width * 0.42, height * 0.58, 6, 20, cutscene.elapsedFrames + 21);
  ctx.restore();

  // 3. Widescreen Cinema Black Letterbox Bars (12.5% height top and bottom)
  const barH = Math.round(height * 0.125 * enter);
  ctx.fillStyle = '#020307';
  ctx.fillRect(0, 0, width, barH);
  ctx.fillRect(0, height - barH, width, barH);

  // Glowing electric trim lines on letterbox edges
  ctx.fillStyle = cutscene.accentColor;
  ctx.globalAlpha = 0.9 * vis;
  ctx.fillRect(0, barH - 2, width, 2);
  ctx.fillRect(0, height - barH, width, 2);

  // 4. Diagonal Manga/Anime Cut-In Banner across center-mid screen
  const bandH = Math.min(210, height * 0.28);
  const bandY = height * 0.48 - bandH * 0.5;
  const slideOffset = (1 - enter) * width * 0.65;

  ctx.save();
  ctx.globalAlpha = vis;
  ctx.beginPath();
  ctx.moveTo(-40, bandY + 18);
  ctx.lineTo(width + 40, bandY - 18);
  ctx.lineTo(width + 40, bandY + bandH - 18);
  ctx.lineTo(-40, bandY + bandH + 18);
  ctx.closePath();

  const panelGrad = ctx.createLinearGradient(0, bandY, width, bandY + bandH);
  panelGrad.addColorStop(0, 'rgba(12, 74, 110, 0.94)');
  panelGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.96)');
  panelGrad.addColorStop(1, 'rgba(30, 58, 138, 0.92)');
  ctx.fillStyle = panelGrad;
  ctx.fill();

  ctx.strokeStyle = cutscene.secondaryColor;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Clip speed lines & close-up portrait inside diagonal cut-in panel
  ctx.clip();

  // High-velocity horizontal & diagonal speed lines inside panel
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2;
  for (let s = 0; s < 18; s++) {
    const sy = bandY + (s / 18) * bandH;
    const sx = ((cutscene.elapsedFrames * 38 + s * 130) % (width + 320)) - 160;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 180 + (s % 3) * 70, sy - 6);
    ctx.stroke();
  }

  // 5. Large Stylized Vector Close-Up Portrait of Lightning V2 on left/center-left of Cut-In
  const faceX = Math.max(150, width * 0.26) - slideOffset * 0.5;
  const faceY = bandY + bandH * 0.54;
  const faceScale = Math.min(1.35, Math.max(0.8, bandH / 160));

  ctx.save();
  ctx.translate(faceX, faceY);
  ctx.scale(faceScale, faceScale);

  // Orbiting cut-in storm halo behind portrait head
  ctx.strokeStyle = cutscene.accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-10, -4, 72, 0, Math.PI * 2);
  ctx.stroke();

  // Armored shoulders / collar silhouette
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = cutscene.secondaryColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-78, 86);
  ctx.lineTo(-42, 22);
  ctx.lineTo(44, 22);
  ctx.lineTo(84, 86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Oversized Cowl & Storm Crown Horns
  ctx.fillStyle = '#075985';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -6, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Giant swept golden lightning crown horns
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -38);
  ctx.lineTo(-68, -86);
  ctx.lineTo(-38, -40);
  ctx.lineTo(-76, -54);
  ctx.lineTo(-30, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(16, -38);
  ctx.lineTo(74, -88);
  ctx.lineTo(40, -38);
  ctx.lineTo(82, -52);
  ctx.lineTo(34, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Intense glowing anime visor eyes + electric glare streak
  ctx.fillStyle = '#ffffff';
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 22;
  }
  ctx.beginPath();
  ctx.moveTo(-24, -14);
  ctx.lineTo(-3, -6);
  ctx.lineTo(-7, 2);
  ctx.lineTo(-26, -5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(28, -16);
  ctx.lineTo(6, -6);
  ctx.lineTo(10, 2);
  ctx.lineTo(30, -7);
  ctx.closePath();
  ctx.fill();

  // Horizontal eye-glare flare beam
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-90, -5);
  ctx.lineTo(135, -8);
  ctx.stroke();

  ctx.restore();

  // 6. Cutscene Typography Banner (Right-Center of Cut-In)
  const textX = Math.min(width - 42, Math.max(faceX + 125 * faceScale, width * 0.44)) + slideOffset * 0.35;
  ctx.textAlign = 'left';
  ctx.fillStyle = cutscene.secondaryColor;
  ctx.font = `900 ${Math.round(Math.max(12, bandH * 0.11))}px monospace`;
  ctx.fillText(cutscene.subtitle, textX, bandY + bandH * 0.34);

  ctx.fillStyle = '#ffffff';
  if (!isLowQuality) {
    ctx.shadowColor = cutscene.accentColor;
    ctx.shadowBlur = 20;
  }
  ctx.font = `900 italic ${Math.round(Math.max(22, bandH * 0.25))}px sans-serif`;
  ctx.fillText(cutscene.title, textX, bandY + bandH * 0.64);

  ctx.fillStyle = '#bae6fd';
  ctx.font = `bold ${Math.round(Math.max(11, bandH * 0.085))}px monospace`;
  ctx.fillText('LIGHTNING V2 · APEX STORM GOD AWAKENING', textX, bandY + bandH * 0.82);

  ctx.restore();

  // Flash pulse on initial cutscene entry
  if (p < 0.12) {
    ctx.fillStyle = `rgba(224, 242, 254, ${(1 - p / 0.12) * 0.55})`;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}
