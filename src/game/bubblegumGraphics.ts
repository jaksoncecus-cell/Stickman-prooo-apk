/**
 * Bubblegum visual rendering utilities for "Bubblegum Girl"
 * Includes Canvas Path2D and procedural candy & bubble gum effects:
 * - Glossy translucent 3D bubblegum projectiles (Far M1)
 * - Bubblegum Pack with foil wrapper, face splat & flying mini gum cluster bomb (Ult 1)
 * - 40-second Translucent Candy Gum Sword with slicing crescent waves (Ult 2)
 * - Custom Sky-Slicing Spiral Uppercut graphics
 * - Character hair bun & bubble gum pop animations
 */

export interface BubblegumProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  dir: number;
  state: 'blowing' | 'flying' | 'burst';
  growProgress: number; // 0 to 1 during blow
  life: number;
  maxLife: number;
  trail: Array<{ x: number; y: number; r: number; alpha: number }>;
}

export interface MiniClusterGum {
  id: number;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  peakY: number;
  color: string;
  size: number;
  delay: number; // frames before diving
  phase: 'ascending' | 'diving' | 'exploded';
  trail: Array<{ x: number; y: number }>;
}

export interface GumPackBomb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  angle: number;
  rotSpeed: number;
  state: 'flying' | 'splatted' | 'cluster_air' | 'cluster_finisher';
  splatTime: number;
  clusterGums: MiniClusterGum[];
  strikesCompleted: number;
}

/**
 * Draws a luscious translucent 3D bubblegum sphere with radial gradient and glossy specular highlights
 */
export function drawBubblegumBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  wobble = 0,
  isLowQuality = false
): void {
  ctx.save();

  // Subtle wobble distortion for organic bubble gum elasticity
  const rx = radius * (1 + Math.sin(wobble * 4) * 0.08);
  const ry = radius * (1 - Math.sin(wobble * 4) * 0.08);

  // Outer bubble glow
  if (!isLowQuality) {
    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = radius * 0.7;
  }

  // Bubble body gradient (translucent pink with bright candy core)
  const grad = ctx.createRadialGradient(
    x - rx * 0.3,
    y - ry * 0.35,
    radius * 0.15,
    x,
    y,
    rx
  );
  grad.addColorStop(0, 'rgba(255, 220, 240, 0.95)');
  grad.addColorStop(0.35, 'rgba(244, 114, 182, 0.75)');
  grad.addColorStop(0.75, 'rgba(236, 72, 153, 0.65)');
  grad.addColorStop(1, 'rgba(219, 39, 119, 0.9)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bubble outer rim
  ctx.lineWidth = Math.max(1.5, radius * 0.08);
  ctx.strokeStyle = 'rgba(255, 182, 218, 0.85)';
  ctx.stroke();

  // Primary crescent glossy highlight (top-left)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(
    x - rx * 0.38,
    y - ry * 0.42,
    rx * 0.32,
    ry * 0.18,
    -Math.PI / 5,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Secondary micro specular gleam
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(x - rx * 0.18, y - ry * 0.52, Math.max(1.5, radius * 0.09), 0, Math.PI * 2);
  ctx.fill();

  // Bottom rim internal bounce reflection
  ctx.strokeStyle = 'rgba(255, 240, 250, 0.45)';
  ctx.lineWidth = Math.max(1, radius * 0.05);
  ctx.beginPath();
  ctx.arc(x, y + ry * 0.2, rx * 0.65, Math.PI * 0.25, Math.PI * 0.75);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the Bubblegum Pack (foil wrapped candy pack) thrown for Ult 1
 */
export function drawGumPack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  isLowQuality = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const w = 48;
  const h = 26;

  if (!isLowQuality) {
    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = 16;
  }

  // Pack body
  const bodyGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  bodyGrad.addColorStop(0, '#f43f5e');
  bodyGrad.addColorStop(0.35, '#ec4899');
  bodyGrad.addColorStop(0.7, '#f472b6');
  bodyGrad.addColorStop(1, '#db2777');

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 4);
  ctx.fill();

  // Shiny foil band wrapper
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-w * 0.2, -h / 2, w * 0.4, h);

  // Candy wrapper zig-zag ends
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  // Left zig-zag edge
  const leftX = -w / 2;
  ctx.moveTo(leftX, -h / 2);
  for (let i = 0; i < 4; i++) {
    const py = -h / 2 + (i + 0.5) * (h / 4);
    const ny = -h / 2 + (i + 1) * (h / 4);
    ctx.lineTo(leftX - 4, py);
    ctx.lineTo(leftX, ny);
  }
  ctx.fill();

  // Right zig-zag edge
  ctx.beginPath();
  const rightX = w / 2;
  ctx.moveTo(rightX, -h / 2);
  for (let i = 0; i < 4; i++) {
    const py = -h / 2 + (i + 0.5) * (h / 4);
    const ny = -h / 2 + (i + 1) * (h / 4);
    ctx.lineTo(rightX + 4, py);
    ctx.lineTo(rightX, ny);
  }
  ctx.fill();

  // "GUM" candy logo
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 10px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GUM★', 0, 0);

  // Glossy foil sheen highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 3, -h / 2 + 2);
  ctx.lineTo(w / 2 - 3, -h / 2 + 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the face-splat bubblegum patch stuck to the enemy's head
 */
export function drawGumFaceSplat(
  ctx: CanvasRenderingContext2D,
  headX: number,
  headY: number,
  time: number
): void {
  ctx.save();
  ctx.translate(headX, headY);

  ctx.shadowColor = '#ec4899';
  ctx.shadowBlur = 18;

  // Stretchy, gooey splatted gum blob
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 14, Math.PI / 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stretchy dripping gum strings dangling from face
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  const drip1 = Math.min(22, time * 1.5);
  const drip2 = Math.min(16, time * 1.2);
  const drip3 = Math.min(26, time * 1.8);

  ctx.beginPath();
  ctx.moveTo(-8, 6);
  ctx.quadraticCurveTo(-10, 6 + drip1 * 0.5, -6, 6 + drip1);
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(2, 8 + drip2 * 0.5, 3, 8 + drip2);
  ctx.moveTo(8, 5);
  ctx.quadraticCurveTo(11, 5 + drip3 * 0.5, 9, 5 + drip3);
  ctx.stroke();

  // Glossy specular shine on the sticky blob
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-4, -4, 3, 0, Math.PI * 2);
  ctx.arc(3, -2, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws one of the flying mini cluster bubblegum pellets (Ult 1)
 */
export function drawClusterGum(
  ctx: CanvasRenderingContext2D,
  gum: MiniClusterGum,
  isLowQuality = false
): void {
  const { currentX, currentY, size, color, trail } = gum;

  ctx.save();

  // Trail
  if (!isLowQuality && trail.length > 1) {
    ctx.lineWidth = size * 0.7;
    ctx.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) {
      const alpha = (i / trail.length) * 0.6;
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1.0;
  if (!isLowQuality) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
  }

  // Draw bright glossy candy sphere
  const grad = ctx.createRadialGradient(
    currentX - size * 0.3,
    currentY - size * 0.3,
    size * 0.1,
    currentX,
    currentY,
    size
  );
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.4, color);
  grad.addColorStop(1, '#db2777');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(currentX, currentY, size, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the 40-second Translucent Gum Sword in Bubblegum Girl's hand (Ult 2)
 */
export function drawGumSword(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  angle: number,
  isSwinging: boolean,
  slashProgress = 0,
  isUppercut = false,
  isLowQuality = false
): void {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(angle);

  const bladeLen = isUppercut ? 92 : 78;
  const bladeWidth = isUppercut ? 20 : 15;

  if (!isLowQuality) {
    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = 22;
  }

  // 1. Stretchy Candy Hilt & Pommel
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, 10, 5, 0, Math.PI * 2);
  ctx.fill();

  // Grip
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, -2);
  ctx.stroke();

  // Candy Crossguard (heart / bubble shaped)
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.roundRect(-14, -6, 28, 8, 4);
  ctx.fill();

  // Guard jewel
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -2, 3, 0, Math.PI * 2);
  ctx.fill();

  // 2. Translucent Bubblegum Blade (curved katana/greatsword profile)
  const bladeGrad = ctx.createLinearGradient(0, -6, bladeWidth, -bladeLen);
  bladeGrad.addColorStop(0, 'rgba(244, 114, 182, 0.85)');
  bladeGrad.addColorStop(0.4, 'rgba(236, 72, 153, 0.75)');
  bladeGrad.addColorStop(0.8, 'rgba(244, 63, 94, 0.85)');
  bladeGrad.addColorStop(1, 'rgba(255, 230, 245, 0.95)');

  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(-bladeWidth * 0.45, -6);
  ctx.lineTo(bladeWidth * 0.55, -6);
  // Curved cutting edge
  ctx.quadraticCurveTo(
    bladeWidth * 0.9,
    -bladeLen * 0.6,
    bladeWidth * 0.35,
    -bladeLen
  );
  // Sharp candy blade tip
  ctx.lineTo(0, -bladeLen - 8);
  // Spine edge
  ctx.quadraticCurveTo(
    -bladeWidth * 0.3,
    -bladeLen * 0.65,
    -bladeWidth * 0.45,
    -6
  );
  ctx.closePath();
  ctx.fill();

  // Glossy blade spine highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(bladeWidth * 0.2, -bladeLen * 0.9);
  ctx.stroke();

  // Dripping stretchy gum strings from the blade edge
  ctx.strokeStyle = 'rgba(236, 72, 153, 0.7)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bladeWidth * 0.6, -bladeLen * 0.4);
  ctx.quadraticCurveTo(bladeWidth * 0.9, -bladeLen * 0.35, bladeWidth * 0.7, -bladeLen * 0.25);
  ctx.stroke();

  // Sparkling candy stars along the blade
  const starTime = Date.now() * 0.005;
  const starY1 = -bladeLen * (0.3 + Math.sin(starTime) * 0.1);
  const starY2 = -bladeLen * (0.7 + Math.cos(starTime * 1.3) * 0.1);

  ctx.fillStyle = '#ffffff';
  drawSparkleStar(ctx, 2, starY1, 4);
  drawSparkleStar(ctx, 4, starY2, 5);

  ctx.restore();

  // 3. If swinging: Draw colossal glowing pink crescent blade cutting wave
  if (isSwinging) {
    ctx.save();
    ctx.translate(handX, handY);

    const arcRadius = isUppercut ? 140 : 110;
    const slashColor = isUppercut ? '#f43f5e' : '#ec4899';

    if (!isLowQuality) {
      ctx.shadowColor = slashColor;
      ctx.shadowBlur = 32;
    }

    const startA = isUppercut ? -Math.PI * 0.8 : -Math.PI * 0.55;
    const endA = isUppercut ? Math.PI * 0.4 : Math.PI * 0.45;

    // Glowing pink cutting wave arc
    const arcGrad = ctx.createLinearGradient(0, -arcRadius, arcRadius, arcRadius);
    arcGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    arcGrad.addColorStop(0.3, 'rgba(244, 114, 182, 0.85)');
    arcGrad.addColorStop(0.7, 'rgba(236, 72, 153, 0.65)');
    arcGrad.addColorStop(1, 'rgba(219, 39, 119, 0)');

    ctx.strokeStyle = arcGrad;
    ctx.lineWidth = isUppercut ? 24 : 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, arcRadius, startA, endA);
    ctx.stroke();

    // Inner sharp white razor cutting edge
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, arcRadius + 4, startA, endA);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Draws a 4-point candy sparkle star
 */
function drawSparkleStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx, cy, cx + size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + size);
  ctx.quadraticCurveTo(cx, cy, cx - size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - size);
  ctx.fill();
}

/**
 * Draws Bubblegum Girl's stylish cute bubble hair bun with candy ribbon
 */
export function drawBubbleBun(
  ctx: CanvasRenderingContext2D,
  headX: number,
  headY: number,
  dir: number
): void {
  ctx.save();

  // Pink bubble bun positioned stylishly on the back/top of her head
  const bunX = headX - dir * 14;
  const bunY = headY - 14;

  ctx.shadowColor = '#ec4899';
  ctx.shadowBlur = 10;

  // Bun outer bubble sphere
  const bunGrad = ctx.createRadialGradient(bunX - 3, bunY - 3, 2, bunX, bunY, 12);
  bunGrad.addColorStop(0, '#fce7f3');
  bunGrad.addColorStop(0.4, '#f472b6');
  bunGrad.addColorStop(1, '#db2777');

  ctx.fillStyle = bunGrad;
  ctx.beginPath();
  ctx.arc(bunX, bunY, 10, 0, Math.PI * 2);
  ctx.fill();

  // Secondary mini hair tuft / cute curl
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(bunX - dir * 5, bunY + 5, 5, 0, Math.PI * 2);
  ctx.fill();

  // Glossy hair highlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(bunX - 3, bunY - 3, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Golden / teal candy star hair clip
  ctx.fillStyle = '#38bdf8';
  drawSparkleStar(ctx, bunX + dir * 6, bunY - 2, 4);

  ctx.restore();
}
