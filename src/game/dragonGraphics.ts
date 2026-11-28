/**
 * Dragon visual rendering utilities for "Drag On"
 * Includes Canvas Path2D and SVG-inspired procedural dragon spirits:
 * - Flying Serpentine Dragon (Uppercut)
 * - Colossal "Fat Dragon" (El Dragon Punch)
 * - Swarm Dragons (Gigan Barrage)
 * - Mini Dragon Feet Skaters (Dragon Dash)
 * - Attack Dragon Spirit Jaws (Fast Punch, Dragon Punch, Dragon Push Away)
 * - Wall Craters with fissures & stone debris
 */

export interface WallCrater {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  cracks: Array<{ dx: number; dy: number; length: number; angle: number }>;
}

export interface AscendingDragon {
  x: number;
  startY: number;
  currentY: number;
  targetY: number;
  dir: number;
  life: number;
  frame: number;
}

export interface FatDragonSlam {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number; // 0 to 1
  frame: number;
  hasSlammed: boolean;
}

export interface BarrageDragon {
  id: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  progress: number;
  speed: number;
  angle: number;
  color: string;
  size: number;
  hasStruck: boolean;
  delay: number;
  trail: Array<{ x: number; y: number }>;
}

export interface DragonFootSkater {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  life: number;
  color: string;
}

/**
 * Draws a fierce Dragon Head spirit with horns, jaws, fangs, whisker tendrils, and fiery eye.
 */
export function drawDragonHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  facingDir: number,
  alpha = 1.0,
  mainColor = '#ef4444',
  accentColor = '#f97316',
  isLowQuality = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facingDir, 1);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  if (!isLowQuality) {
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = size * 0.4;
  }

  // Snout & upper jaw
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.moveTo(-size * 0.4, -size * 0.3);
  ctx.quadraticCurveTo(size * 0.2, -size * 0.4, size * 0.8, -size * 0.1);
  ctx.lineTo(size * 0.6, 0.05 * size);
  ctx.lineTo(size * 0.1, -size * 0.05);
  ctx.lineTo(-size * 0.3, size * 0.15);
  ctx.closePath();
  ctx.fill();

  // Lower jaw
  ctx.beginPath();
  ctx.moveTo(size * 0.05, 0);
  ctx.lineTo(size * 0.55, size * 0.2);
  ctx.lineTo(size * 0.2, size * 0.35);
  ctx.lineTo(-size * 0.2, size * 0.2);
  ctx.closePath();
  ctx.fill();

  // Horns
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(-size * 0.2, -size * 0.3);
  ctx.quadraticCurveTo(-size * 0.6, -size * 0.7, -size * 0.9, -size * 0.65);
  ctx.quadraticCurveTo(-size * 0.5, -size * 0.4, -size * 0.1, -size * 0.2);
  ctx.closePath();
  ctx.fill();

  // Second smaller brow horn
  ctx.beginPath();
  ctx.moveTo(-size * 0.05, -size * 0.32);
  ctx.quadraticCurveTo(-size * 0.3, -size * 0.55, -size * 0.5, -size * 0.5);
  ctx.quadraticCurveTo(-size * 0.2, -size * 0.35, 0, -size * 0.25);
  ctx.closePath();
  ctx.fill();

  // White sharp fangs
  ctx.fillStyle = '#ffffff';
  // Upper fangs
  ctx.beginPath();
  ctx.moveTo(size * 0.4, -size * 0.05);
  ctx.lineTo(size * 0.45, size * 0.15);
  ctx.lineTo(size * 0.5, -size * 0.02);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(size * 0.2, -size * 0.05);
  ctx.lineTo(size * 0.24, size * 0.1);
  ctx.lineTo(size * 0.28, -size * 0.05);
  ctx.fill();

  // Glowing Fiery Eye
  ctx.fillStyle = '#fef08a';
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = size * 0.3;
  ctx.beginPath();
  ctx.ellipse(size * 0.1, -size * 0.15, size * 0.1, size * 0.06, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye pupil slit
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.ellipse(size * 0.1, -size * 0.15, size * 0.03, size * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  // Whisker / dragon tendril
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = Math.max(1.5, size * 0.04);
  ctx.beginPath();
  ctx.moveTo(size * 0.5, 0);
  ctx.quadraticCurveTo(size * 0.8, size * 0.2, size * 1.0, 0);
  ctx.stroke();

  // Flame breath glow from mouth
  const grad = ctx.createRadialGradient(size * 0.4, size * 0.1, 2, size * 0.4, size * 0.1, size * 0.5);
  grad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
  grad.addColorStop(0.5, 'rgba(249, 115, 22, 0.6)');
  grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(size * 0.4, size * 0.1, size * 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the Flying Serpentine Dragon that rises into the sky during Drag On's Uppercut!
 */
export function drawAscendingDragon(
  ctx: CanvasRenderingContext2D,
  dragon: AscendingDragon,
  isLowQuality = false
) {
  const { x, startY, currentY, dir, frame, life } = dragon;
  const height = startY - currentY;
  if (height <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, life));

  const segments = 16;
  const points: Array<{ x: number; y: number; width: number }> = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments; // 0 = tail (ground), 1 = head (sky)
    const segY = startY - t * height;
    const wave = Math.sin(t * Math.PI * 2.5 + frame * 0.25) * (28 * (1 - t * 0.3));
    const segX = x + dir * wave;
    const width = 16 + Math.sin(t * Math.PI) * 22;
    points.push({ x: segX, y: segY, width });
  }

  // Draw serpentine body outer glow
  if (!isLowQuality) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 25;
  }
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((pt, i) => {
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.stroke();

  // Draw inner fiery spine
  if (!isLowQuality) {
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 15;
  }
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 10;
  ctx.beginPath();
  points.forEach((pt, i) => {
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.stroke();

  // Draw dorsal flame spines along the serpentine body
  ctx.fillStyle = '#fde047';
  for (let i = 2; i < points.length - 2; i += 2) {
    const pt = points[i];
    const prev = points[i - 1];
    const spineAngle = Math.atan2(pt.y - prev.y, pt.x - prev.x) + Math.PI / 2;
    const finLen = 14 + (i % 3) * 4;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + Math.cos(spineAngle) * finLen, pt.y + Math.sin(spineAngle) * finLen);
    ctx.lineTo(pt.x + Math.cos(spineAngle + 0.5) * (finLen * 0.5), pt.y + Math.sin(spineAngle + 0.5) * (finLen * 0.5));
    ctx.closePath();
    ctx.fill();
  }

  // Draw majestic roaring head at the top
  const headPt = points[points.length - 1];
  const neckPt = points[points.length - 2];
  const headAngle = Math.atan2(headPt.y - neckPt.y, headPt.x - neckPt.x) - Math.PI / 2;

  drawDragonHead(ctx, headPt.x, headPt.y, 48, headAngle, dir, life, '#ef4444', '#fbbf24', isLowQuality);

  ctx.restore();
}

/**
 * Draws the Colossal "Fat Dragon" that slams into the enemy during El Dragon Punch!
 */
export function drawFatDragonSlam(
  ctx: CanvasRenderingContext2D,
  fatDragon: FatDragonSlam,
  isLowQuality = false
) {
  const { x, y, progress, frame } = fatDragon;

  ctx.save();
  ctx.translate(x, y);

  const scale = 1.6 + Math.sin(frame * 0.1) * 0.08;
  ctx.scale(scale, scale);

  if (!isLowQuality) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 40;
  }

  // Massive fiery aura burst behind the dragon
  const radialAura = ctx.createRadialGradient(0, 0, 20, 0, 0, 110);
  radialAura.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  radialAura.addColorStop(0.35, 'rgba(249, 115, 22, 0.75)');
  radialAura.addColorStop(0.7, 'rgba(239, 68, 68, 0.5)');
  radialAura.addColorStop(1, 'rgba(185, 28, 28, 0)');
  ctx.fillStyle = radialAura;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2);
  ctx.fill();

  // Fat Dragon body coils
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 55;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-50, -90);
  ctx.quadraticCurveTo(60, -80, 40, -20);
  ctx.quadraticCurveTo(0, 40, 0, 60);
  ctx.stroke();

  // Golden belly plates
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(-35, -85);
  ctx.quadraticCurveTo(45, -75, 28, -20);
  ctx.quadraticCurveTo(0, 35, 0, 50);
  ctx.stroke();

  // Wide imposing dragon head diving face-first
  // Main skull
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(-60, 20);
  ctx.quadraticCurveTo(0, -30, 60, 20);
  ctx.lineTo(45, 80);
  ctx.lineTo(-45, 80);
  ctx.closePath();
  ctx.fill();

  // Jaws open wide with razor fangs
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.ellipse(0, 70, 35, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Massive fangs
  ctx.fillStyle = '#ffffff';
  // Top fangs
  ctx.beginPath();
  ctx.moveTo(-22, 58);
  ctx.lineTo(-17, 78);
  ctx.lineTo(-12, 58);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(12, 58);
  ctx.lineTo(17, 78);
  ctx.lineTo(22, 58);
  ctx.fill();

  // Bottom fangs
  ctx.beginPath();
  ctx.moveTo(-15, 82);
  ctx.lineTo(-10, 66);
  ctx.lineTo(-5, 82);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(5, 82);
  ctx.lineTo(10, 66);
  ctx.lineTo(15, 82);
  ctx.fill();

  // Massive giant curled dragon horns
  ctx.fillStyle = '#fbbf24';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 20;

  // Left horn
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-95, -45, -100, -85);
  ctx.quadraticCurveTo(-75, -55, -28, -10);
  ctx.closePath();
  ctx.fill();

  // Right horn
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.quadraticCurveTo(95, -45, 100, -85);
  ctx.quadraticCurveTo(75, -55, 28, -10);
  ctx.closePath();
  ctx.fill();

  // Blazing dual dragon eyes
  ctx.fillStyle = '#fef08a';
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(-24, 30, 11, 7, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(24, 30, 11, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Slit pupils
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.ellipse(-24, 30, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(24, 30, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fire breath plume rushing down ahead of the dive
  const breathGrad = ctx.createRadialGradient(0, 85, 5, 0, 130, 65);
  breathGrad.addColorStop(0, '#ffffff');
  breathGrad.addColorStop(0.4, '#fde047');
  breathGrad.addColorStop(0.7, '#f97316');
  breathGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = breathGrad;
  ctx.beginPath();
  ctx.ellipse(0, 110, 45, 55, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws one of the swarm dragons in the Gigan Barrage!
 */
export function drawSwarmDragon(
  ctx: CanvasRenderingContext2D,
  dragon: BarrageDragon,
  isLowQuality = false
) {
  const { currentX, currentY, angle, size, color, trail } = dragon;

  ctx.save();
  ctx.translate(currentX, currentY);
  ctx.rotate(angle);

  // Draw trailing flame body
  if (trail && trail.length > 1) {
    ctx.save();
    ctx.rotate(-angle);
    ctx.translate(-currentX, -currentY);

    ctx.strokeStyle = color;
    ctx.lineWidth = size * 0.45;
    ctx.lineCap = 'round';
    if (!isLowQuality) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 15;
    }
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    trail.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = size * 0.18;
    ctx.beginPath();
    trail.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    ctx.restore();
  }

  // Draw swift dragon head darting in
  drawDragonHead(ctx, 0, 0, size, 0, 1, 1.0, color, '#fef08a');

  ctx.restore();
}

/**
 * Draws Wall Craters on screen caused by Dragon Push Away or heavy wall slams.
 */
export function drawWallCrater(
  ctx: CanvasRenderingContext2D,
  crater: WallCrater
) {
  const { x, y, radius, life, maxLife, cracks } = crater;
  const alpha = Math.max(0, life / maxLife);

  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;

  // Dark blasted center crater
  const craterGrad = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius);
  craterGrad.addColorStop(0, '#000000');
  craterGrad.addColorStop(0.5, '#1e1b4b');
  craterGrad.addColorStop(0.8, '#450a0a');
  craterGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = craterGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.7, radius, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing hot cracks
  ctx.shadowColor = '#ef4444';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';

  cracks.forEach((crack) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const midX = Math.cos(crack.angle) * (crack.length * 0.45) + (Math.random() - 0.5) * 6;
    const midY = Math.sin(crack.angle) * (crack.length * 0.45) + (Math.random() - 0.5) * 6;
    const endX = Math.cos(crack.angle) * crack.length;
    const endY = Math.sin(crack.angle) * crack.length;
    ctx.lineTo(midX, midY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  });

  // White-hot center vein
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.5;
  cracks.forEach((crack, i) => {
    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const endX = Math.cos(crack.angle) * (crack.length * 0.6);
      const endY = Math.sin(crack.angle) * (crack.length * 0.6);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }
  });

  ctx.restore();
}

/**
 * Creates random jagged crack data for a new wall crater
 */
export function createCraterCracks(count = 7, minLen = 25, maxLen = 65) {
  const cracks: Array<{ dx: number; dy: number; length: number; angle: number }> = [];
  for (let i = 0; i < count; i++) {
    const angle = (i * Math.PI * 2) / count + (Math.random() - 0.5) * 0.4;
    const length = minLen + Math.random() * (maxLen - minLen);
    cracks.push({
      dx: Math.cos(angle) * length,
      dy: Math.sin(angle) * length,
      length,
      angle,
    });
  }
  return cracks;
}
