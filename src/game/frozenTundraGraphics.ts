import { GraphicsQuality, getGraphicsQualityConfig } from './graphicsSettings';
import { ArenaMapId } from './maps';
import { drawMiyagiDojoPreviewThumbnail } from './miyagiDojoGraphics';
import { drawLegoWorldPreviewThumbnail } from './legoWorldGraphics';

export interface FrozenSnowflake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export interface FrozenTundraBgCache {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  quality: GraphicsQuality;
}

/**
 * Returns the maximum number of ambient falling snowflakes permitted for each GFX tier.
 * Guarantees 0 particles on 'potato' (GFX lag disable) and 'low' tiers.
 */
export function getFrozenTundraSnowBudget(quality: GraphicsQuality): number {
  const cfg = getGraphicsQualityConfig(quality);
  if (!cfg.allowAmbientParticles || cfg.particleMultiplier <= 0) {
    return 0;
  }
  if (quality === 'ultra') return 84;
  if (quality === 'max') return 52;
  if (quality === 'medium') return 24;
  return 0;
}

export function syncFrozenSnowPool(
  pool: FrozenSnowflake[],
  quality: GraphicsQuality,
  width: number,
  height: number,
  rng: () => number = Math.random
): FrozenSnowflake[] {
  const target = getFrozenTundraSnowBudget(quality);
  if (target <= 0) {
    pool.length = 0;
    return pool;
  }
  if (pool.length > target) {
    pool.length = target;
    return pool;
  }
  const safeW = Math.max(320, width);
  const safeH = Math.max(240, height);
  while (pool.length < target) {
    const size = quality === 'ultra' ? 2 + rng() * 3.2 : 2 + rng() * 2.4;
    pool.push({
      x: (rng() * 1.3 - 0.15) * safeW,
      y: rng() * safeH,
      vx: -0.55 - rng() * 0.9,
      vy: 1.05 + rng() * 1.45,
      size,
      alpha: 0.35 + rng() * 0.5,
    });
  }
  return pool;
}

export function stepFrozenSnowPool(
  pool: FrozenSnowflake[],
  ts: number,
  width: number,
  floorY: number
): void {
  const minX = -width * 0.2;
  const maxX = width * 1.2;
  const spanX = maxX - minX;
  for (let i = 0; i < pool.length; i++) {
    const f = pool[i];
    f.x += f.vx * ts;
    f.y += f.vy * ts;
    if (f.y > floorY - 2) {
      f.y = -12;
      f.x = minX + (((f.x - minX) + spanX * 0.37) % spanX);
    } else if (f.x < minX) {
      f.x = maxX - 4;
    }
  }
}

/**
 * Draws lightweight square snow particles (zero shadowBlur / zero allocations) so Max & Ultra stay smooth.
 */
export function drawFrozenSnowPool(
  ctx: CanvasRenderingContext2D,
  pool: FrozenSnowflake[]
): void {
  if (pool.length === 0) return;
  ctx.save();
  ctx.fillStyle = '#e0f2fe';
  for (let i = 0; i < pool.length; i++) {
    const f = pool[i];
    ctx.globalAlpha = f.alpha;
    ctx.fillRect(f.x, f.y, f.size, f.size);
  }
  ctx.restore();
}

function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  height: number,
  snowDetail: boolean
): void {
  const halfW = height * 0.34;
  // Dark evergreen core
  ctx.fillStyle = '#0f2f3c';
  ctx.beginPath();
  ctx.moveTo(x, baseY - height);
  ctx.lineTo(x + halfW, baseY);
  ctx.lineTo(x - halfW, baseY);
  ctx.closePath();
  ctx.fill();

  if (snowDetail) {
    // Frost-dusted pine snow cap & bough highlights
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(x, baseY - height);
    ctx.lineTo(x + halfW * 0.56, baseY - height * 0.52);
    ctx.lineTo(x + halfW * 0.12, baseY - height * 0.58);
    ctx.lineTo(x - halfW * 0.56, baseY - height * 0.52);
    ctx.closePath();
    ctx.fill();
  }
}

function drawIceCrystalCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  detailed: boolean
): void {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  // Main glacier shard
  ctx.fillStyle = '#1e587d';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-4, -68);
  ctx.lineTo(9, -54);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();

  if (detailed) {
    // Bright sunlit crystal facet
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(-4, -68);
    ctx.lineTo(9, -54);
    ctx.lineTo(2, 0);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Secondary flanking ice spike
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(22, -40);
  ctx.lineTo(28, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Renders the static Frozen Tundra backdrop (sky, aurora, glacier peaks, frosted pines, ice monoliths)
 * once per resize/quality change so per-frame drawing is a single ultra-fast drawImage blit.
 */
export function renderFrozenTundraStaticBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  quality: GraphicsQuality,
  floorScreenY: number
): void {
  const cfg = getGraphicsQualityConfig(quality);
  const isPotato = quality === 'potato';
  const isLow = quality === 'low' || isPotato;
  const horizonY = Math.max(80, floorScreenY - 22);

  // 1. Arctic twilight sky (high contrast behind white, yellow, cyan, and dark stickmen)
  if (isPotato) {
    ctx.fillStyle = '#091b2e';
    ctx.fillRect(0, 0, width, height);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, '#05101f');
    skyGrad.addColorStop(0.5, '#0b223b');
    skyGrad.addColorStop(1, '#153a5b');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Aurora Borealis ribbons & frost moon (Medium / Max / Ultra only)
  if (!isLow) {
    const auroraIntensity = quality === 'ultra' ? 0.28 : quality === 'max' ? 0.22 : 0.14;
    ctx.save();
    ctx.globalAlpha = auroraIntensity;
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.moveTo(0, horizonY * 0.24);
    ctx.bezierCurveTo(
      width * 0.25,
      horizonY * 0.08,
      width * 0.55,
      horizonY * 0.34,
      width,
      horizonY * 0.16
    );
    ctx.lineTo(width, horizonY * 0.32);
    ctx.bezierCurveTo(
      width * 0.6,
      horizonY * 0.45,
      width * 0.28,
      horizonY * 0.18,
      0,
      horizonY * 0.38
    );
    ctx.closePath();
    ctx.fill();

    if (cfg.allowGlow) {
      ctx.globalAlpha = auroraIntensity * 0.72;
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.moveTo(width * 0.12, horizonY * 0.18);
      ctx.bezierCurveTo(
        width * 0.4,
        horizonY * 0.02,
        width * 0.72,
        horizonY * 0.26,
        width,
        horizonY * 0.09
      );
      ctx.lineTo(width, horizonY * 0.2);
      ctx.bezierCurveTo(
        width * 0.68,
        horizonY * 0.34,
        width * 0.38,
        horizonY * 0.11,
        width * 0.12,
        horizonY * 0.27
      );
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Clean geometric crescent moon & scattered high stars (zero dark smudge)
    const moonX = width * 0.82;
    const moonY = Math.max(48, horizonY * 0.22);
    const moonR = Math.min(24, width * 0.028);
    ctx.save();
    ctx.fillStyle = '#e0f2fe';
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, -Math.PI * 0.35, Math.PI * 0.85, false);
    ctx.quadraticCurveTo(moonX + moonR * 0.15, moonY + moonR * 0.1, moonX + Math.cos(-Math.PI * 0.35) * moonR, moonY + Math.sin(-Math.PI * 0.35) * moonR);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#bae6fd';
    const starCount = quality === 'ultra' ? 28 : 14;
    for (let i = 0; i < starCount; i++) {
      const sx = ((i * 197 + 43) % 997) / 997 * width;
      const sy = ((i * 131 + 19) % 499) / 499 * (horizonY * 0.48);
      ctx.globalAlpha = 0.25 + (i % 3) * 0.18;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.restore();
  }

  // 3. Far Jagged Glacier Mountain Range
  ctx.fillStyle = isPotato ? '#102d47' : '#133554';
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  const farPeaks = [0.06, 0.17, 0.29, 0.42, 0.56, 0.71, 0.84, 0.96];
  const farHeights = [0.42, 0.62, 0.36, 0.55, 0.44, 0.66, 0.39, 0.52];
  for (let i = 0; i < farPeaks.length; i++) {
    ctx.lineTo(width * farPeaks[i], horizonY * (1 - farHeights[i] * 0.56));
    if (i < farPeaks.length - 1) {
      const midX = (farPeaks[i] + farPeaks[i + 1]) * 0.5 * width;
      ctx.lineTo(midX, horizonY * (1 - 0.18));
    }
  }
  ctx.lineTo(width, horizonY);
  ctx.closePath();
  ctx.fill();

  // Snow caps on far glacier peaks
  if (!isPotato) {
    ctx.fillStyle = '#bae6fd';
    for (let i = 0; i < farPeaks.length; i++) {
      const px = width * farPeaks[i];
      const py = horizonY * (1 - farHeights[i] * 0.56);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + width * 0.032, py + horizonY * 0.085);
      ctx.lineTo(px, py + horizonY * 0.062);
      ctx.lineTo(px - width * 0.032, py + horizonY * 0.085);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 4. Midground Snow Drifts & Deep Permafrost Fill Below Horizon
  ctx.fillStyle = isPotato ? '#173f61' : '#1b476b';
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.quadraticCurveTo(width * 0.24, horizonY - 46, width * 0.5, horizonY - 12);
  ctx.quadraticCurveTo(width * 0.78, horizonY - 52, width, horizonY - 10);
  ctx.lineTo(width, horizonY);
  ctx.closePath();
  ctx.fill();

  // Seamless sub-horizon permafrost fill so camera zoom-out never exposes black void
  ctx.fillStyle = '#092238';
  ctx.fillRect(0, horizonY, width, Math.max(0, height - horizonY));
}

export function getOrBuildFrozenTundraCache(
  existing: FrozenTundraBgCache | null,
  width: number,
  height: number,
  quality: GraphicsQuality,
  floorScreenY: number
): FrozenTundraBgCache {
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  if (
    existing &&
    existing.width === safeW &&
    existing.height === safeH &&
    existing.quality === quality
  ) {
    return existing;
  }

  const canvas = existing?.canvas ?? document.createElement('canvas');
  canvas.width = safeW;
  canvas.height = safeH;
  const bCtx = canvas.getContext('2d');
  if (bCtx) {
    renderFrozenTundraStaticBackdrop(bCtx, safeW, safeH, quality, floorScreenY);
  }
  return {
    canvas,
    width: safeW,
    height: safeH,
    quality,
  };
}

/**
 * Draws the permafrost ice floor, snowdrifts, background frozen decorations, and glacier walls in world space.
 */
export function drawFrozenTundraWorldStage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  floorY: number,
  wallM: number,
  quality: GraphicsQuality
): void {
  const isPotato = quality === 'potato';
  const isLow = quality === 'low' || isPotato;
  const footLineY = floorY;
  const deckTopY = floorY - 22;

  // 0. World-space frozen pines & crystal monoliths along rear snow horizon (skipped on potato for zero lag)
  if (!isPotato) {
    const detailed = !isLow;
    const pineSpecs: [number, number][] = [
      [wallM + 58, 66],
      [wallM + 102, 86],
      [wallM + 148, 54],
      [width - wallM - 148, 56],
      [width - wallM - 100, 88],
      [width - wallM - 56, 64],
    ];
    for (let i = 0; i < pineSpecs.length; i++) {
      const [px, ph] = pineSpecs[i];
      drawPineTree(ctx, px, deckTopY - 2, ph, detailed);
    }
    drawIceCrystalCluster(ctx, wallM + 205, deckTopY - 1, 0.85, detailed);
    drawIceCrystalCluster(ctx, width - wallM - 205, deckTopY - 1, 0.92, detailed);
  }

  // 1. Sloped Arctic Tundra Ice Arena Deck (spans rear bank deckTopY -> unified floorY where all fighters stand)
  if (isPotato) {
    ctx.fillStyle = '#123857';
    ctx.fillRect(-width, deckTopY, width * 3, footLineY - deckTopY + 2);
    ctx.fillStyle = '#092238';
    ctx.fillRect(-width, footLineY, width * 3, height * 2);
  } else {
    const deckGrad = ctx.createLinearGradient(0, deckTopY, 0, footLineY);
    deckGrad.addColorStop(0, '#143c5e');
    deckGrad.addColorStop(1, '#25608a');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(-width, deckTopY, width * 3, footLineY - deckTopY);

    const slabGrad = ctx.createLinearGradient(0, footLineY, 0, footLineY + 180);
    slabGrad.addColorStop(0, '#16476e');
    slabGrad.addColorStop(0.28, '#0c2c47');
    slabGrad.addColorStop(1, '#061829');
    ctx.fillStyle = slabGrad;
    ctx.fillRect(-width, footLineY, width * 3, height * 2);
  }

  // Subtle rear snowbank rim at deckTopY + crisp snow/ice edge directly under fighter feet (floorY)
  ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
  ctx.fillRect(-width, deckTopY - 2, width * 3, 2);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(-width, footLineY - 2, width * 3, 5);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(-width, footLineY + 3, width * 3, 3);

  // Organic frosted ice fissures on the permafrost slab (disabled on potato)
  if (!isPotato) {
    ctx.save();
    ctx.strokeStyle = '#bae6fd';
    ctx.globalAlpha = isLow ? 0.25 : 0.45;
    ctx.lineWidth = 1.4;
    for (let idx = 0; idx < 16; idx++) {
      const fx = -width * 0.35 + idx * 145 + (idx % 3) * 24;
      const fy = footLineY + 12 + (idx % 2) * 14;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 22, fy + (idx % 2 === 0 ? 9 : -5));
      ctx.lineTo(fx + 44, fy + 4);
      ctx.moveTo(fx + 22, fy + (idx % 2 === 0 ? 9 : -5));
      ctx.lineTo(fx + 31, fy + 22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Frozen Glacier Ice-Pillar Arena Boundaries (tapered crystal height so they never obscure top HUD HP bars)
  const wallWidth = Math.min(30, Math.max(14, wallM * 0.4));
  const pillarTopY = Math.max(145, floorY - 310);

  // Subtle high-altitude boundary guide above pillarTopY
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = Math.max(4, wallWidth * 0.3);
  ctx.beginPath();
  ctx.moveTo(wallM, -height * 3);
  ctx.lineTo(wallM, pillarTopY);
  ctx.moveTo(width - wallM, -height * 3);
  ctx.lineTo(width - wallM, pillarTopY);
  ctx.stroke();

  // Solid Frosted Glacier Pillars
  ctx.fillStyle = isPotato ? '#38bdf8' : '#3b8ec2';
  for (const wx of [wallM, width - wallM]) {
    const halfW = wallWidth * 0.5;
    ctx.beginPath();
    ctx.moveTo(wx - halfW, footLineY);
    ctx.lineTo(wx - halfW, pillarTopY + 26);
    ctx.lineTo(wx, pillarTopY);
    ctx.lineTo(wx + halfW, pillarTopY + 22);
    ctx.lineTo(wx + halfW, footLineY);
    ctx.closePath();
    ctx.fill();

    if (!isLow) {
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(wx - 3, pillarTopY + 18, 5, footLineY - (pillarTopY + 18));
      ctx.fillStyle = isPotato ? '#38bdf8' : '#3b8ec2';
    }
  }

  // Snowdrift mounds at base of glacier walls
  if (!isLow) {
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(wallM - wallWidth * 0.5, footLineY);
    ctx.quadraticCurveTo(wallM + 26, footLineY - 20, wallM + 62, footLineY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width - wallM + wallWidth * 0.5, footLineY);
    ctx.quadraticCurveTo(width - wallM - 26, footLineY - 20, width - wallM - 62, footLineY);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Draws a crisp thumbnail preview of either Classic Arena or Frozen Tundra onto a small canvas
 * (used inside the Ranked Map Vote modal & Training preview).
 */
export function drawMapPreviewThumbnail(
  ctx: CanvasRenderingContext2D,
  mapId: ArenaMapId,
  width: number,
  height: number
): void {
  ctx.clearRect(0, 0, width, height);
  if (mapId === 'lego_world') {
    drawLegoWorldPreviewThumbnail(ctx, width, height);
    return;
  }
  if (mapId === 'miyagi_dojo') {
    drawMiyagiDojoPreviewThumbnail(ctx, width, height);
    return;
  }
  const floorY = Math.round(height * 0.76);

  if (mapId === 'frozen_tundra') {
    renderFrozenTundraStaticBackdrop(ctx, width, height, 'max', floorY);
    ctx.fillStyle = '#0f3a5c';
    ctx.fillRect(0, floorY, width, height - floorY);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, floorY - 3, width, 5);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(10, 0, 8, floorY);
    ctx.fillRect(width - 18, 0, 8, floorY);
    // Tiny falling snow dots for preview
    ctx.fillStyle = 'rgba(224,242,254,0.75)';
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 53 + 17) % 100) / 100 * width;
      const sy = ((i * 37 + 11) % 72) / 100 * height;
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    return;
  }

  // Classic Arena Thumbnail
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(10, 0, 8, floorY);
  ctx.fillRect(width - 18, 0, 8, floorY);
  ctx.fillRect(0, floorY - 3, width, 6);
}
