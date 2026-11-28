/**
 * Lego Man World Arena Stage, interactive ABS Brick Crate physics,
 * studded baseplate floor & boundary pillars, modular brick cityscape backdrop,
 * and Ranked Vote Map thumbnail renderer.
 */

import { GraphicsQuality, getGraphicsQualityConfig } from './graphicsSettings';
import { createLegoBrickBurst, LegoBrickParticle, stepLegoBrickParticles } from './legoManGraphics';

export interface LegoWorldCrate {
  id: string;
  homeX: number;
  x: number;
  yOffset: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  width: number;
  height: number;
  color: string;
  accentColor: string;
  smashed: boolean;
  hitCooldown: number;
  respawnTimer: number;
}

export interface LegoWorldAmbientStud {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
}

export interface LegoWorldState {
  crates: LegoWorldCrate[];
  ambientStuds: LegoWorldAmbientStud[];
  brickDebris: LegoBrickParticle[];
  totalBrickSmashes: number;
}

export interface LegoWorldBgCache {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  quality: GraphicsQuality;
}

export interface LegoWorldFighterSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  state: string;
  isKO?: boolean;
}

const LEGO_WORLD_COLORS = ['#D01012', '#F5CD2F', '#0055BF', '#16A34A'] as const;

export function getLegoWorldAmbientBudget(quality: GraphicsQuality): number {
  const cfg = getGraphicsQualityConfig(quality);
  if (!cfg.allowAmbientParticles || cfg.particleMultiplier <= 0) return 0;
  if (quality === 'ultra') return 36;
  if (quality === 'max') return 22;
  if (quality === 'medium') return 12;
  return 0;
}

function makeCrate(
  id: string,
  homeX: number,
  width: number,
  height: number,
  color: string,
  accentColor: string
): LegoWorldCrate {
  return {
    id,
    homeX,
    x: homeX,
    yOffset: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    va: 0,
    width,
    height,
    color,
    accentColor,
    smashed: false,
    hitCooldown: 0,
    respawnTimer: 0,
  };
}

export function createLegoWorldState(width: number, wallM: number): LegoWorldState {
  const safeW = Math.max(480, width);
  return {
    crates: [
      makeCrate('brick_stack_left', Math.round(wallM + 108), 54, 42, '#D01012', '#F5CD2F'),
      makeCrate('brick_arch_mid_l', Math.round(safeW * 0.34), 60, 38, '#0055BF', '#F5CD2F'),
      makeCrate('brick_arch_mid_r', Math.round(safeW * 0.66), 60, 38, '#F5CD2F', '#D01012'),
      makeCrate('brick_stack_right', Math.round(safeW - wallM - 108), 54, 42, '#16A34A', '#F5CD2F'),
    ],
    ambientStuds: [],
    brickDebris: [],
    totalBrickSmashes: 0,
  };
}

export function resetLegoWorldState(state: LegoWorldState, width: number, wallM: number): void {
  const fresh = createLegoWorldState(width, wallM);
  state.crates = fresh.crates;
  state.ambientStuds = [];
  state.brickDebris = [];
  state.totalBrickSmashes = 0;
}

export function stepLegoWorldState(
  state: LegoWorldState,
  fighters: LegoWorldFighterSnapshot[],
  ts: number,
  width: number,
  floorY: number,
  wallM: number,
  quality: GraphicsQuality,
  rng: () => number = Math.random
): number {
  let smashesThisStep = 0;
  const ambientBudget = getLegoWorldAmbientBudget(quality);
  const cfg = getGraphicsQualityConfig(quality);

  // Sync falling/drifting ambient stud sparkles
  if (ambientBudget === 0) {
    state.ambientStuds.length = 0;
  } else {
    while (state.ambientStuds.length < ambientBudget) {
      state.ambientStuds.push({
        x: rng() * width,
        y: rng() * Math.max(200, floorY - 20),
        vx: (rng() - 0.5) * 0.6,
        vy: 0.35 + rng() * 0.75,
        size: 3 + rng() * 3.5,
        color: LEGO_WORLD_COLORS[Math.floor(rng() * LEGO_WORLD_COLORS.length)],
        alpha: 0.25 + rng() * 0.35,
      });
    }
    if (state.ambientStuds.length > ambientBudget) {
      state.ambientStuds.length = ambientBudget;
    }
    for (const s of state.ambientStuds) {
      s.x += s.vx * ts;
      s.y += s.vy * ts;
      if (s.y > floorY - 8) {
        s.y = -10;
        s.x = rng() * width;
      }
    }
  }

  // Interactive ABS brick crates: fighters dashing or attacking knock crates flying!
  const minX = wallM + 36;
  const maxX = Math.max(minX + 60, width - wallM - 36);

  for (const crate of state.crates) {
    if (crate.hitCooldown > 0) crate.hitCooldown = Math.max(0, crate.hitCooldown - ts);

    if (crate.smashed) {
      crate.respawnTimer += ts;
      if (crate.respawnTimer >= 360) {
        crate.smashed = false;
        crate.respawnTimer = 0;
        crate.x = crate.homeX;
        crate.yOffset = -28;
        crate.vx = 0;
        crate.vy = 0;
        crate.angle = 0;
        crate.va = 0;
      }
    }

    // Physics integration when airborne/sliding
    crate.vy += 0.65 * ts;
    crate.x += crate.vx * ts;
    crate.yOffset += crate.vy * ts;
    crate.angle += crate.va * ts;

    if (crate.yOffset >= 0) {
      crate.yOffset = 0;
      if (Math.abs(crate.vy) > 3.5) {
        crate.vy = -crate.vy * 0.36;
        crate.vx *= 0.72;
      } else {
        crate.vy = 0;
        crate.vx *= 0.82;
        crate.va *= 0.75;
        if (Math.abs(crate.vx) < 0.2) crate.vx = 0;
      }
    }

    if (crate.x < minX) {
      crate.x = minX;
      crate.vx = Math.abs(crate.vx) * 0.55;
    } else if (crate.x > maxX) {
      crate.x = maxX;
      crate.vx = -Math.abs(crate.vx) * 0.55;
    }

    // Fighter collision check
    if (crate.hitCooldown <= 0) {
      for (const f of fighters) {
        if (f.isKO) continue;
        const dx = crate.x - f.x;
        const absDx = Math.abs(dx);
        const nearGround = Math.abs(f.y - floorY) < 65;
        const speed = Math.abs(f.vx);
        const isOffensive =
          f.state === 'dash' ||
          f.state.startsWith('punch') ||
          f.state === 'uppercut' ||
          f.state.includes('_ult') ||
          speed >= 7.5;

        if (nearGround && isOffensive && absDx < crate.width * 0.65 + 24) {
          const knockDir = f.vx !== 0 ? Math.sign(f.vx) : f.dir || 1;
          crate.vx = knockDir * Math.max(9.5, speed * 0.95);
          crate.vy = -6.5;
          crate.va = knockDir * 0.14;
          crate.hitCooldown = 28;
          crate.smashed = true;
          crate.respawnTimer = 0;
          state.totalBrickSmashes += 1;
          smashesThisStep += 1;

          if (cfg.allowHitSparks && cfg.maxDebrisItems > 0) {
            const burst = createLegoBrickBurst(
              crate.x,
              floorY - crate.height * 0.5,
              knockDir,
              quality === 'ultra' ? 7 : 4,
              true,
              Math.round(crate.x)
            );
            state.brickDebris.push(...burst);
            const cap = quality === 'ultra' ? 44 : 24;
            if (state.brickDebris.length > cap) {
              state.brickDebris.splice(0, state.brickDebris.length - cap);
            }
          }
          break;
        }
      }
    }
  }

  if (cfg.allowHitSparks && cfg.maxDebrisItems > 0) {
    state.brickDebris = stepLegoBrickParticles(state.brickDebris, ts, floorY);
  } else {
    state.brickDebris.length = 0;
  }

  return smashesThisStep;
}

function drawBrickBuilding(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  bodyColor: string,
  studColor: string,
  windowColor: string
) {
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 2;
  ctx.fillRect(x, baseY - h, w, h);
  ctx.strokeRect(x, baseY - h, w, h);

  // Stud caps across roof
  const studCount = Math.max(2, Math.floor(w / 22));
  const studW = 12;
  const gap = (w - studCount * studW) / (studCount + 1);
  ctx.fillStyle = studColor;
  for (let i = 0; i < studCount; i++) {
    const sx = x + gap + i * (studW + gap);
    ctx.fillRect(sx, baseY - h - 6, studW, 6);
    ctx.strokeRect(sx, baseY - h - 6, studW, 6);
  }

  // Modular Brick Windows
  ctx.fillStyle = windowColor;
  const cols = Math.max(1, Math.floor(w / 28));
  const rows = Math.max(2, Math.floor(h / 32));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 10 + c * 24;
      const wy = baseY - h + 16 + r * 26;
      if (wx + 12 < x + w - 6 && wy + 14 < baseY - 12) {
        ctx.fillRect(wx, wy, 12, 14);
      }
    }
  }
}

export function renderLegoWorldStaticBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  quality: GraphicsQuality,
  floorScreenY: number
): void {
  const horizonY = Math.max(180, Math.min(height * 0.78, floorScreenY));
  const isPotato = quality === 'potato';

  // 1. Deep Baseplate Night-Sky Backdrop
  if (isPotato) {
    ctx.fillStyle = '#0B1628';
    ctx.fillRect(0, 0, width, height);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, '#071122');
    skyGrad.addColorStop(0.55, '#0D2144');
    skyGrad.addColorStop(1, '#123366');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle Baseplate Stud Pattern across deep sky
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    const step = quality === 'ultra' ? 42 : 56;
    for (let x = 24; x < width; x += step) {
      for (let y = 24; y < horizonY - 40; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crisp Yellow LEGO Moon Stud
    const moonX = width * 0.84;
    const moonY = Math.max(64, horizonY * 0.22);
    ctx.fillStyle = '#F5CD2F';
    ctx.strokeStyle = '#09111F';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.arc(moonX - 7, moonY - 7, 11, 0, Math.PI * 2);
    ctx.fill();

    // Blocky LEGO Clouds
    const clouds = [
      { x: width * 0.18, y: horizonY * 0.2, w: 92 },
      { x: width * 0.52, y: horizonY * 0.14, w: 112 },
    ];
    for (const c of clouds) {
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#09111F';
      ctx.lineWidth = 2;
      ctx.fillRect(c.x, c.y, c.w, 22);
      ctx.strokeRect(c.x, c.y, c.w, 22);
      ctx.fillRect(c.x + 18, c.y - 14, c.w * 0.56, 14);
      ctx.strokeRect(c.x + 18, c.y - 14, c.w * 0.56, 14);
    }
  }

  // 2. Modular Primary-Color LEGO City Skyline Silhouettes
  if (!isPotato) {
    const skylineY = horizonY - 14;
    drawBrickBuilding(ctx, width * 0.05, skylineY, 82, 136, '#003C88', '#0055BF', '#F5CD2F');
    drawBrickBuilding(ctx, width * 0.15, skylineY, 64, 98, '#8E0E10', '#D01012', '#FEF08A');
    drawBrickBuilding(ctx, width * 0.26, skylineY, 74, 152, '#0F7636', '#16A34A', '#BAE6FD');
    drawBrickBuilding(ctx, width * 0.64, skylineY, 78, 142, '#003C88', '#0055BF', '#F5CD2F');
    drawBrickBuilding(ctx, width * 0.74, skylineY, 68, 108, '#9A7D10', '#F5CD2F', '#FFFFFF');
    drawBrickBuilding(ctx, width * 0.85, skylineY, 84, 158, '#8E0E10', '#D01012', '#FEF08A');

    // Iconic Center LEGO Monolith Arch
    ctx.fillStyle = '#0055BF';
    ctx.strokeStyle = '#09111F';
    ctx.lineWidth = 2;
    const archX = width * 0.5;
    ctx.fillRect(archX - 58, skylineY - 94, 24, 94);
    ctx.strokeRect(archX - 58, skylineY - 94, 24, 94);
    ctx.fillRect(archX + 34, skylineY - 94, 24, 94);
    ctx.strokeRect(archX + 34, skylineY - 94, 24, 94);
    ctx.fillStyle = '#D01012';
    ctx.fillRect(archX - 66, skylineY - 118, 132, 24);
    ctx.strokeRect(archX - 66, skylineY - 118, 132, 24);
    ctx.fillStyle = '#F5CD2F';
    for (let sx = -52; sx <= 44; sx += 24) {
      ctx.fillRect(archX + sx, skylineY - 125, 14, 7);
      ctx.strokeRect(archX + sx, skylineY - 125, 14, 7);
    }
  }

  // Sub-horizon solid LEGO Navy floor foundation
  ctx.fillStyle = '#081224';
  ctx.fillRect(0, horizonY, width, Math.max(0, height - horizonY));
}

export function getOrBuildLegoWorldCache(
  existing: LegoWorldBgCache | null,
  width: number,
  height: number,
  quality: GraphicsQuality,
  floorScreenY: number
): LegoWorldBgCache {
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
    renderLegoWorldStaticBackdrop(bCtx, safeW, safeH, quality, floorScreenY);
  }
  return { canvas, width: safeW, height: safeH, quality };
}

/**
 * Draws the studded Green & Yellow LEGO Baseplate Arena Floor, Red & Blue LEGO Brick Boundary Pillars,
 * ambient studs, and knockable ABS Brick Crates.
 */
export function drawLegoWorldStage(
  ctx: CanvasRenderingContext2D,
  state: LegoWorldState,
  width: number,
  height: number,
  floorY: number,
  wallM: number,
  quality: GraphicsQuality
): void {
  const isPotato = quality === 'potato';
  const isLow = quality === 'low' || isPotato;
  const footLineY = floorY;

  // 1. Ambient floating LEGO studs (behind fighters)
  if (!isLow && state.ambientStuds.length > 0) {
    ctx.save();
    for (const s of state.ambientStuds) {
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, s.size, s.size * 0.72);
    }
    ctx.restore();
  }

  // 2. Classic Green LEGO Baseplate Floor + Studded Top Rail aligned flush with floorY
  const deckTopY = floorY - 18;
  ctx.fillStyle = '#14532D';
  ctx.fillRect(-width, deckTopY, width * 3, footLineY - deckTopY);

  // Under-plate plastic cross-section & stacked brick foundation courses
  ctx.fillStyle = '#0B1628';
  ctx.fillRect(-width, footLineY, width * 3, height * 2);
  if (!isPotato) {
    const courseH = 26;
    const brickW = 68;
    ctx.strokeStyle = '#070D19';
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 4; row++) {
      const cy = footLineY + 14 + row * courseH;
      const offsetX = (row % 2) * (brickW * 0.5);
      ctx.fillStyle = row % 2 === 0 ? '#11223E' : '#0D1B33';
      for (let bx = -width + offsetX; bx < width * 2; bx += brickW) {
        ctx.fillRect(bx, cy, brickW - 2, courseH - 2);
        ctx.strokeRect(bx, cy, brickW - 2, courseH - 2);
      }
    }
  }
  ctx.fillStyle = '#16A34A';
  ctx.fillRect(-width, footLineY - 2, width * 3, 10);
  ctx.fillStyle = '#F5CD2F';
  ctx.fillRect(-width, footLineY + 8, width * 3, 4);

  // Raised Stud Caps along the baseplate top edge!
  const studStep = isLow ? 40 : 28;
  const startX = -Math.floor(width / studStep) * studStep;
  const endX = width * 2;
  ctx.fillStyle = '#22C55E';
  ctx.strokeStyle = '#09111F';
  ctx.lineWidth = 1.4;
  for (let sx = startX; sx < endX; sx += studStep) {
    ctx.fillRect(sx, footLineY - 7, 14, 5);
    if (!isPotato) {
      ctx.strokeRect(sx, footLineY - 7, 14, 5);
    }
  }

  // 3. Stacked Red & Blue LEGO Boundary Brick Walls (left and right arena edges)
  const wallWidth = Math.min(34, Math.max(18, wallM * 0.44));
  const pillarTopY = Math.max(145, floorY - 320);

  // Boundary guide line above pillars
  ctx.strokeStyle = 'rgba(245, 205, 47, 0.25)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wallM, -height * 3);
  ctx.lineTo(wallM, pillarTopY);
  ctx.moveTo(width - wallM, -height * 3);
  ctx.lineTo(width - wallM, pillarTopY);
  ctx.stroke();

  const brickH = 26;
  const halfW = wallWidth * 0.5;
  for (const [idxWall, wx] of [wallM, width - wallM].entries()) {
    let row = 0;
    for (let y = footLineY - brickH; y >= pillarTopY; y -= brickH) {
      const color =
        row % 3 === 0
          ? idxWall === 0
            ? '#D01012'
            : '#0055BF'
          : row % 3 === 1
          ? '#F5CD2F'
          : idxWall === 0
          ? '#0055BF'
          : '#D01012';
      ctx.fillStyle = color;
      ctx.strokeStyle = '#09111F';
      ctx.lineWidth = 1.8;
      ctx.fillRect(wx - halfW, y, wallWidth, brickH);
      ctx.strokeRect(wx - halfW, y, wallWidth, brickH);
      if (!isLow) {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(wx - halfW + 3, y + 3, 5, brickH - 6);
      }
      row++;
    }
    // Top Cap Studs on the LEGO Boundary Pillar
    ctx.fillStyle = '#F5CD2F';
    ctx.strokeStyle = '#09111F';
    ctx.lineWidth = 1.6;
    ctx.fillRect(wx - halfW + 4, pillarTopY - 6, wallWidth - 8, 6);
    ctx.strokeRect(wx - halfW + 4, pillarTopY - 6, wallWidth - 8, 6);
  }

  // 4. Knockable Arena ABS LEGO Crates
  for (const crate of state.crates) {
    if (crate.smashed && crate.yOffset === 0 && Math.abs(crate.vx) < 0.2) continue;
    const drawY = footLineY - crate.height * 0.5 + crate.yOffset;
    ctx.save();
    ctx.translate(crate.x, drawY);
    ctx.rotate(crate.angle);
    ctx.globalAlpha = crate.smashed ? 0.72 : 1;

    ctx.fillStyle = crate.color;
    ctx.strokeStyle = '#09111F';
    ctx.lineWidth = 2.2;
    ctx.fillRect(-crate.width * 0.5, -crate.height * 0.5, crate.width, crate.height);
    ctx.strokeRect(-crate.width * 0.5, -crate.height * 0.5, crate.width, crate.height);

    // Top 3 Studs on Crate
    ctx.fillStyle = crate.accentColor;
    const studW = 10;
    for (const sx of [-crate.width * 0.28, 0, crate.width * 0.28]) {
      ctx.fillRect(sx - studW * 0.5, -crate.height * 0.5 - 6, studW, 6);
      ctx.strokeRect(sx - studW * 0.5, -crate.height * 0.5 - 6, studW, 6);
    }

    // Center stripe
    ctx.fillStyle = crate.accentColor;
    ctx.fillRect(-crate.width * 0.38, -5, crate.width * 0.76, 10);
    ctx.strokeRect(-crate.width * 0.38, -5, crate.width * 0.76, 10);
    ctx.restore();
  }

  // 5. Flying Brick Smash Debris
  for (const p of state.brickDebris) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life / 12);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#09111F';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-p.width * 0.5, -p.height * 0.5, p.width, p.height);
    ctx.strokeRect(-p.width * 0.5, -p.height * 0.5, p.width, p.height);
    ctx.restore();
  }
}

export function drawLegoWorldPreviewThumbnail(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const floorY = Math.round(height * 0.76);
  renderLegoWorldStaticBackdrop(ctx, width, height, 'max', floorY);

  // Studded green baseplate floor
  ctx.fillStyle = '#16A34A';
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.fillStyle = '#F5CD2F';
  ctx.fillRect(0, floorY + 6, width, 4);
  ctx.fillStyle = '#22C55E';
  for (let x = 14; x < width; x += 22) {
    ctx.fillRect(x, floorY - 4, 10, 4);
  }

  // Red & Blue Brick Wall Columns
  ctx.fillStyle = '#D01012';
  ctx.fillRect(10, 12, 10, floorY - 12);
  ctx.fillStyle = '#0055BF';
  ctx.fillRect(width - 20, 12, 10, floorY - 12);
}
