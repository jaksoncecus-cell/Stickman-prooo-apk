import { GraphicsQuality, getGraphicsQualityConfig } from './graphicsSettings';

export type DojoPropKind = 'tea_table' | 'craft_table' | 'bonsai_stand' | 'board_rack';

export interface DojoProp {
  id: string;
  kind: DojoPropKind;
  homeX: number;
  x: number;
  yOffset: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  width: number;
  height: number;
  flipped: boolean;
  tiltDir: number;
  shakeTimer: number;
  hitCooldown: number;
  idleResetTimer: number;
  crashCount: number;
  propItemOffsetX: number;
  propItemY: number;
  propItemVy: number;
  propItemAngle: number;
}

export interface DojoLantern {
  xRatio: number;
  angle: number;
  va: number;
}

export interface DojoDustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export interface DojoSplinter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  life: number;
}

export interface MiyagiDojoState {
  props: DojoProp[];
  lanterns: DojoLantern[];
  dust: DojoDustMote[];
  splinters: DojoSplinter[];
  ceilingRattleTimer: number;
  totalCrashes: number;
}

export interface MiyagiDojoBgCache {
  canvas: HTMLCanvasElement;
  arenaWidth: number;
  floorY: number;
  padX: number;
  worldTopY: number;
  quality: GraphicsQuality;
}

export interface DojoFighterSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  state: string;
  isKO?: boolean;
}

export interface DojoCollisionEvent {
  propId: string;
  kind: DojoPropKind;
  hard: boolean;
  impactX: number;
  impactY: number;
}

export function getMiyagiDojoDustBudget(quality: GraphicsQuality): number {
  const cfg = getGraphicsQualityConfig(quality);
  if (!cfg.allowAmbientParticles || cfg.particleMultiplier <= 0) {
    return 0;
  }
  if (quality === 'ultra') return 34;
  if (quality === 'max') return 20;
  if (quality === 'medium') return 10;
  return 0;
}

export function getMiyagiDojoDebrisBudget(quality: GraphicsQuality): number {
  const cfg = getGraphicsQualityConfig(quality);
  if (!cfg.allowHitSparks || cfg.maxDebrisItems <= 0) {
    return 0;
  }
  if (quality === 'ultra') return 44;
  if (quality === 'max') return 28;
  if (quality === 'medium') return 14;
  return 0;
}

export function computeDojoPropAnchors(width: number, wallM: number): {
  bonsaiX: number;
  teaTableX: number;
  craftTableX: number;
  boardRackX: number;
} {
  const safeW = Math.max(480, width);
  return {
    bonsaiX: Math.round(wallM + Math.max(68, safeW * 0.065)),
    teaTableX: Math.round(safeW * 0.375),
    craftTableX: Math.round(safeW * 0.625),
    boardRackX: Math.round(safeW - wallM - Math.max(68, safeW * 0.065)),
  };
}

function makeProp(
  id: string,
  kind: DojoPropKind,
  homeX: number,
  width: number,
  height: number
): DojoProp {
  return {
    id,
    kind,
    homeX,
    x: homeX,
    yOffset: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    va: 0,
    width,
    height,
    flipped: false,
    tiltDir: 1,
    shakeTimer: 0,
    hitCooldown: 0,
    idleResetTimer: 0,
    crashCount: 0,
    propItemOffsetX: 0,
    propItemY: 0,
    propItemVy: 0,
    propItemAngle: 0,
  };
}

export function createMiyagiDojoState(width: number, wallM: number): MiyagiDojoState {
  const anchors = computeDojoPropAnchors(width, wallM);
  return {
    props: [
      makeProp('bonsai_stand', 'bonsai_stand', anchors.bonsaiX, 48, 68),
      makeProp('tea_table', 'tea_table', anchors.teaTableX, 92, 44),
      makeProp('craft_table', 'craft_table', anchors.craftTableX, 106, 52),
      makeProp('board_rack', 'board_rack', anchors.boardRackX, 48, 72),
    ],
    lanterns: [
      { xRatio: 0.22, angle: 0, va: 0 },
      { xRatio: 0.5, angle: 0, va: 0 },
      { xRatio: 0.78, angle: 0, va: 0 },
    ],
    dust: [],
    splinters: [],
    ceilingRattleTimer: 0,
    totalCrashes: 0,
  };
}

export function resetMiyagiDojoState(state: MiyagiDojoState, width: number, wallM: number): void {
  const anchors = computeDojoPropAnchors(width, wallM);
  const targetHomes: Record<string, number> = {
    bonsai_stand: anchors.bonsaiX,
    tea_table: anchors.teaTableX,
    craft_table: anchors.craftTableX,
    board_rack: anchors.boardRackX,
  };
  for (let i = 0; i < state.props.length; i++) {
    const p = state.props[i];
    const hx = targetHomes[p.id] ?? p.homeX;
    p.homeX = hx;
    p.x = hx;
    p.yOffset = 0;
    p.vx = 0;
    p.vy = 0;
    p.angle = 0;
    p.va = 0;
    p.flipped = false;
    p.tiltDir = 1;
    p.shakeTimer = 0;
    p.hitCooldown = 0;
    p.idleResetTimer = 0;
    p.crashCount = 0;
    p.propItemOffsetX = 0;
    p.propItemY = 0;
    p.propItemVy = 0;
    p.propItemAngle = 0;
  }
  for (let i = 0; i < state.lanterns.length; i++) {
    state.lanterns[i].angle = 0;
    state.lanterns[i].va = 0;
  }
  state.splinters.length = 0;
  state.ceilingRattleTimer = 0;
  state.totalCrashes = 0;
}

export function syncDojoDustPool(
  pool: DojoDustMote[],
  quality: GraphicsQuality,
  width: number,
  floorY: number,
  rng: () => number = Math.random
): DojoDustMote[] {
  const target = getMiyagiDojoDustBudget(quality);
  if (target <= 0) {
    pool.length = 0;
    return pool;
  }
  if (pool.length > target) {
    pool.length = target;
    return pool;
  }
  const safeW = Math.max(320, width);
  const safeTop = Math.max(120, Math.round(floorY * 0.44) + 28);
  const safeSpanY = Math.max(80, floorY - 10 - safeTop);
  while (pool.length < target) {
    pool.push({
      x: rng() * safeW,
      y: safeTop + rng() * safeSpanY,
      vx: (rng() - 0.45) * 0.28,
      vy: -0.08 - rng() * 0.22,
      size: 1.6 + rng() * 1.8,
      alpha: 0.16 + rng() * 0.28,
    });
  }
  return pool;
}

function isCrashAttackState(state: string): boolean {
  if (!state || state === 'idle' || state === 'run' || state === 'walk' || state === 'block' || state === 'jump') {
    return false;
  }
  return (
    state === 'dash' ||
    state === 'roll' ||
    state === 'hit_launch' ||
    state.includes('punch') ||
    state.includes('uppercut') ||
    state.includes('slam') ||
    state.includes('kick') ||
    state.includes('swing') ||
    state.includes('rush') ||
    state.includes('ult') ||
    state.includes('far') ||
    state.includes('throw') ||
    state.includes('barrage') ||
    state.includes('combo')
  );
}

function spawnPropDebris(
  state: MiyagiDojoState,
  x: number,
  y: number,
  kind: DojoPropKind,
  dir: number,
  hard: boolean,
  quality: GraphicsQuality,
  rng: () => number
): void {
  const cap = getMiyagiDojoDebrisBudget(quality);
  if (cap <= 0) return;

  const count = hard ? Math.min(10, Math.ceil(cap * 0.32)) : Math.min(4, Math.ceil(cap * 0.14));
  for (let i = 0; i < count; i++) {
    if (state.splinters.length >= cap) {
      state.splinters.shift();
    }
    let color = '#d6a46d';
    if (kind === 'bonsai_stand') {
      color = i % 2 === 0 ? '#22c55e' : '#15803d';
    } else if (kind === 'tea_table') {
      color = i % 3 === 0 ? '#e2e8f0' : '#b47b48';
    } else if (kind === 'craft_table') {
      color = i % 3 === 0 ? '#fef3c7' : '#9a6539';
    } else if (kind === 'board_rack') {
      color = i % 2 === 0 ? '#e7c18e' : '#a16207';
    }
    state.splinters.push({
      x: x + (rng() - 0.5) * 28,
      y: y - 10 - rng() * 18,
      vx: dir * (1.8 + rng() * (hard ? 6.5 : 3.2)) + (rng() - 0.5) * 3.5,
      vy: -(2.4 + rng() * (hard ? 5.6 : 2.8)),
      rot: rng() * Math.PI * 2,
      vr: (rng() - 0.5) * 0.28,
      w: kind === 'bonsai_stand' && i % 2 === 0 ? 5 : 6 + rng() * 5,
      h: kind === 'bonsai_stand' && i % 2 === 0 ? 3 : 2.5 + rng() * 2,
      color,
      life: 0.8 + rng() * 0.45,
    });
  }
}

export function stepMiyagiDojoState(
  state: MiyagiDojoState,
  fighters: DojoFighterSnapshot[],
  ts: number,
  width: number,
  floorY: number,
  wallM: number,
  quality: GraphicsQuality,
  rng: () => number = Math.random
): DojoCollisionEvent[] {
  const events: DojoCollisionEvent[] = [];
  const footLineY = floorY;
  const safeW = Math.max(480, width);
  const minX = wallM + 26;
  const maxX = safeW - wallM - 26;
  const balconyBeamY = Math.round(floorY * 0.44) + 18;

  syncDojoDustPool(state.dust, quality, safeW, floorY, rng);
  for (let i = 0; i < state.dust.length; i++) {
    const m = state.dust[i];
    m.x += m.vx * ts;
    m.y += m.vy * ts;
    if (m.y < balconyBeamY + 6) {
      m.y = footLineY - 8;
      m.x = rng() * safeW;
    }
    if (m.x < 0) m.x = safeW - 2;
    else if (m.x > safeW) m.x = 2;
  }

  const anchors = computeDojoPropAnchors(safeW, wallM);
  const targetHomes: Record<string, number> = {
    bonsai_stand: anchors.bonsaiX,
    tea_table: anchors.teaTableX,
    craft_table: anchors.craftTableX,
    board_rack: anchors.boardRackX,
  };

  for (let i = 0; i < state.lanterns.length; i++) {
    const l = state.lanterns[i];
    l.va += -0.018 * l.angle * ts;
    l.va *= Math.pow(0.955, ts);
    l.angle += l.va * ts;
  }

  if (state.ceilingRattleTimer > 0) {
    state.ceilingRattleTimer = Math.max(0, state.ceilingRattleTimer - ts);
  }

  for (let fIdx = 0; fIdx < fighters.length; fIdx++) {
    const f = fighters[fIdx];
    if (f.isKO) continue;

    if (f.y < floorY - 125) {
      for (let i = 0; i < state.lanterns.length; i++) {
        const l = state.lanterns[i];
        const lx = safeW * l.xRatio;
        if (Math.abs(f.x - lx) < 72 && Math.abs(f.y - 115 - balconyBeamY) < 120) {
          const swingDir = f.vx !== 0 ? Math.sign(f.vx) : f.dir || 1;
          l.va += swingDir * 0.018 * ts;
        }
      }
      if (f.y - 165 <= balconyBeamY + 26) {
        state.ceilingRattleTimer = Math.max(state.ceilingRattleTimer, 12);
      }
    }
  }

  for (let pIdx = 0; pIdx < state.props.length; pIdx++) {
    const prop = state.props[pIdx];
    prop.homeX = targetHomes[prop.id] ?? prop.homeX;
    if (prop.hitCooldown > 0) prop.hitCooldown = Math.max(0, prop.hitCooldown - ts);
    if (prop.shakeTimer > 0) prop.shakeTimer = Math.max(0, prop.shakeTimer - ts);

    if (prop.hitCooldown <= 0) {
      for (let fIdx = 0; fIdx < fighters.length; fIdx++) {
        const f = fighters[fIdx];
        if (f.isKO) continue;

        const fighterFootY = f.y;
        const fighterHeadY = f.y - 165;
        const propTopY = footLineY - prop.height + prop.yOffset;
        const propBottomY = footLineY + prop.yOffset;

        const horizOverlap = Math.abs(f.x - prop.x) < prop.width * 0.56 + 24;
        const vertOverlap = fighterFootY >= propTopY - 8 && fighterHeadY <= propBottomY + 6;

        if (!horizOverlap || !vertOverlap) continue;

        const speed = Math.abs(f.vx) + Math.abs(f.vy) * 0.35;
        const attacking = isCrashAttackState(f.state);
        const hard = attacking || speed >= 5.0;
        const moving = speed >= 0.45;

        if (!hard && !moving) continue;

        const pushDir =
          Math.abs(f.vx) > 0.4
            ? Math.sign(f.vx)
            : prop.x !== f.x
            ? Math.sign(prop.x - f.x)
            : f.dir || 1;

        if (hard) {
          prop.vx = pushDir * (7.2 + Math.min(7.5, speed * 0.65));
          prop.vy = -(4.4 + Math.min(4.8, speed * 0.35));
          prop.tiltDir = pushDir;
          prop.va = pushDir * 0.14;
          prop.flipped = true;
          prop.shakeTimer = 22;
          prop.hitCooldown = 14;
          prop.idleResetTimer = 390;
          prop.crashCount += 1;

          prop.propItemVy = -6.2;
          prop.propItemOffsetX += pushDir * 8;
          prop.propItemAngle = pushDir * 0.55;

          state.totalCrashes += 1;
          spawnPropDebris(state, prop.x, footLineY - prop.height * 0.5, prop.kind, pushDir, true, quality, rng);
          events.push({
            propId: prop.id,
            kind: prop.kind,
            hard: true,
            impactX: prop.x,
            impactY: footLineY - prop.height * 0.5,
          });
        } else {
          prop.vx += pushDir * 2.5;
          prop.tiltDir = pushDir;
          prop.va += pushDir * 0.048;
          prop.shakeTimer = 10;
          prop.hitCooldown = 16;
          prop.idleResetTimer = Math.max(prop.idleResetTimer, 300);
          prop.propItemVy = Math.min(prop.propItemVy, -2.4);

          state.totalCrashes += 1;
          spawnPropDebris(state, prop.x, footLineY - prop.height * 0.6, prop.kind, pushDir, false, quality, rng);
          events.push({
            propId: prop.id,
            kind: prop.kind,
            hard: false,
            impactX: prop.x,
            impactY: footLineY - prop.height * 0.5,
          });
        }
        break;
      }
    }

    prop.x += prop.vx * ts;
    prop.vx *= Math.pow(prop.yOffset < 0 ? 0.96 : 0.88, ts);
    if (Math.abs(prop.vx) < 0.05) prop.vx = 0;

    if (prop.yOffset < 0 || prop.vy !== 0) {
      prop.yOffset += prop.vy * ts;
      prop.vy += 0.55 * ts;
      if (prop.yOffset >= 0) {
        prop.yOffset = 0;
        if (Math.abs(prop.vy) > 2.2) {
          prop.vy *= -0.34;
          prop.shakeTimer = Math.max(prop.shakeTimer, 8);
        } else {
          prop.vy = 0;
        }
      }
    }

    const halfW = prop.width * 0.5;
    if (prop.x - halfW < minX) {
      prop.x = minX + halfW;
      prop.vx = Math.abs(prop.vx) * 0.58;
      prop.va = -prop.va * 0.6;
    } else if (prop.x + halfW > maxX) {
      prop.x = maxX - halfW;
      prop.vx = -Math.abs(prop.vx) * 0.58;
      prop.va = -prop.va * 0.6;
    }

    const targetAngle = prop.flipped ? prop.tiltDir * (Math.PI * 0.46) : 0;
    prop.va += (targetAngle - prop.angle) * (prop.flipped ? 0.045 : 0.11) * ts;
    prop.va *= Math.pow(0.84, ts);
    prop.angle += prop.va * ts;

    if (prop.propItemY < 0 || prop.propItemVy !== 0) {
      prop.propItemY += prop.propItemVy * ts;
      prop.propItemVy += 0.48 * ts;
      prop.propItemOffsetX += prop.tiltDir * 0.45 * ts;
      if (prop.propItemY >= 0) {
        prop.propItemY = 0;
        prop.propItemVy = Math.abs(prop.propItemVy) > 1.8 ? -prop.propItemVy * 0.3 : 0;
      }
    }
    prop.propItemOffsetX = Math.max(-22, Math.min(22, prop.propItemOffsetX));

    const isAtRest = Math.abs(prop.vx) < 0.08 && prop.yOffset === 0;
    if (isAtRest && (prop.flipped || Math.abs(prop.x - prop.homeX) > 3)) {
      if (prop.idleResetTimer > 0) {
        prop.idleResetTimer = Math.max(0, prop.idleResetTimer - ts);
      } else {
        prop.flipped = false;
        prop.x += (prop.homeX - prop.x) * 0.08 * ts;
        prop.propItemOffsetX *= Math.pow(0.88, ts);
        prop.propItemAngle *= Math.pow(0.88, ts);
        if (Math.abs(prop.x - prop.homeX) < 1.5) {
          prop.x = prop.homeX;
          prop.propItemOffsetX = 0;
          prop.propItemAngle = 0;
        }
      }
    }
  }

  if (getMiyagiDojoDebrisBudget(quality) <= 0) {
    state.splinters.length = 0;
  } else {
    for (let i = state.splinters.length - 1; i >= 0; i--) {
      const s = state.splinters[i];
      s.x += s.vx * ts;
      s.y += s.vy * ts;
      s.vy += 0.42 * ts;
      s.rot += s.vr * ts;
      s.life -= 0.026 * ts;
      if (s.life <= 0 || s.y > footLineY + 14) {
        state.splinters.splice(i, 1);
      }
    }
  }

  return events;
}

function drawMiyagiCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, detail: boolean): void {
  ctx.fillStyle = '#ede3c8';
  ctx.fillRect(cx - r * 1.15, cy - r * 1.35, r * 2.3, r * 2.9);
  ctx.strokeStyle = '#5c3a21';
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.strokeRect(cx - r * 1.15, cy - r * 1.35, r * 2.3, r * 2.9);

  ctx.fillStyle = '#064e3b';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.stroke();

  if (detail) {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.06, cy + r * 0.48);
    ctx.quadraticCurveTo(cx - r * 0.14, cy + r * 0.15, cx + r * 0.04, cy - r * 0.06);
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(cx - r * 0.2, cy - r * 0.12, r * 0.24, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.18, cy - r * 0.18, r * 0.28, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.02, cy - r * 0.34, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Renders the static Miyagi-Do's Dojo house interior in WORLD COORDINATES (0..width, worldTopY..floorY)
 * shifted into the offscreen cache by (+padX, -worldTopY) so it locks cleanly to camera zoom & floorY.
 */
export function renderMiyagiDojoWorldBackdrop(
  ctx: CanvasRenderingContext2D,
  arenaWidth: number,
  floorY: number,
  padX: number,
  worldTopY: number,
  quality: GraphicsQuality
): void {
  const cfg = getGraphicsQualityConfig(quality);
  const isPotato = quality === 'potato';
  const totalW = arenaWidth + padX * 2;
  const localFloorY = floorY - worldTopY;
  const upstairsY = Math.round(floorY * 0.44) - worldTopY;
  const roofPeakY = Math.max(20, upstairsY - 290);

  ctx.save();
  // Translate so drawing coordinates align naturally with arena x [0..arenaWidth]
  ctx.translate(padX, -worldTopY);
  const wFloorY = floorY;
  const wUpstairsY = Math.round(floorY * 0.44);
  const wRoofTop = worldTopY;

  // 1. Interior Cedar Wall Base (spans extended sides so camera zoom-out shows full house walls)
  if (isPotato) {
    ctx.fillStyle = '#241710';
    ctx.fillRect(-padX, wRoofTop, totalW, wFloorY - wRoofTop + 4);
  } else {
    const wallGrad = ctx.createLinearGradient(0, wRoofTop, 0, wFloorY);
    wallGrad.addColorStop(0, '#160d08');
    wallGrad.addColorStop(0.45, '#2b1b12');
    wallGrad.addColorStop(1, '#3b2416');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-padX, wRoofTop, totalW, wFloorY - wRoofTop + 4);
  }

  // Subtle vertical cedar planks (skipped on potato)
  if (!isPotato) {
    ctx.strokeStyle = 'rgba(20, 11, 6, 0.48)';
    ctx.lineWidth = 1.2;
    const plankStep = Math.max(38, Math.round(arenaWidth / 26));
    for (let x = -padX + plankStep; x < arenaWidth + padX; x += plankStep) {
      ctx.beginPath();
      ctx.moveTo(x, wUpstairsY + 18);
      ctx.lineTo(x, wFloorY);
      ctx.stroke();
    }
  }

  // Exposed wooden house roof rafters & ridge beam in upper attic above upstairs floor
  ctx.fillStyle = '#23140b';
  ctx.fillRect(-padX, wRoofTop, totalW, Math.max(24, wUpstairsY - 195 - wRoofTop));
  if (!isPotato) {
    ctx.strokeStyle = '#382113';
    ctx.lineWidth = 6;
    for (let rx = -padX + 80; rx < arenaWidth + padX; rx += 160) {
      ctx.beginPath();
      ctx.moveTo(rx, wUpstairsY - 185);
      ctx.lineTo(rx, wRoofTop);
      ctx.stroke();
    }
  }

  // 2. LOWER FLOOR DETAILS (Workspace, Shomen Shoji Bay, Weapon Rack, Locked Staircase)
  const lowerH = wFloorY - (wUpstairsY + 20);
  const shojiW = Math.min(arenaWidth * 0.34, 420);
  const shojiX = arenaWidth * 0.5 - shojiW * 0.5;
  const shojiTop = wUpstairsY + Math.max(28, lowerH * 0.14);
  const shojiH = wFloorY - shojiTop;

  // Center Shoji Garden Windows (rice paper diffused golden-sage outdoor garden light)
  ctx.fillStyle = isPotato ? '#3c4939' : '#4a5c45';
  ctx.fillRect(shojiX, shojiTop, shojiW, shojiH);
  if (!isPotato) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(shojiX, shojiTop, shojiW, shojiH);
    ctx.clip();
    ctx.fillStyle = 'rgba(234, 198, 134, 0.24)';
    ctx.fillRect(shojiX, shojiTop, shojiW, shojiH);
    ctx.strokeStyle = 'rgba(20, 44, 28, 0.45)';
    ctx.lineWidth = 4;
    for (let b = 0; b < 6; b++) {
      const bx = shojiX + (b + 0.6) * (shojiW / 6);
      ctx.beginPath();
      ctx.moveTo(bx, wFloorY);
      ctx.lineTo(bx + (b % 2 === 0 ? 8 : -6), shojiTop);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.strokeStyle = '#2c1b10';
  ctx.lineWidth = 3;
  ctx.strokeRect(shojiX, shojiTop, shojiW, shojiH);
  const cols = 6;
  const rows = isPotato ? 3 : 5;
  ctx.lineWidth = 1.6;
  for (let c = 1; c < cols; c++) {
    const cx = shojiX + (shojiW / cols) * c;
    ctx.beginPath();
    ctx.moveTo(cx, shojiTop);
    ctx.lineTo(cx, shojiTop + shojiH);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r++) {
    const ry = shojiTop + (shojiH / rows) * r;
    ctx.beginPath();
    ctx.moveTo(shojiX, ry);
    ctx.lineTo(shojiX + shojiW, ry);
    ctx.stroke();
  }

  // Central Miyagi-Do Bonsai Crest Scroll Banner
  drawMiyagiCrest(ctx, arenaWidth * 0.5, shojiTop + Math.min(58, shojiH * 0.28), Math.min(28, arenaWidth * 0.025), !isPotato);

  // LEFT BAY: Sensei's Background Dojo Workspace (Workbench flush with floorY + Lamp + Scrolls + Bonsai Tools)
  const workX = Math.max(92, arenaWidth * 0.09);
  const workW = Math.min(arenaWidth * 0.21, shojiX - workX - 24);
  if (workW > 80) {
    // Hanging calligraphy scrolls
    if (!isPotato) {
      ctx.fillStyle = '#e7dcc2';
      ctx.fillRect(workX + 14, shojiTop + 6, 30, 74);
      ctx.fillRect(workX + 56, shojiTop + 14, 28, 62);
      ctx.strokeStyle = '#472c1b';
      ctx.lineWidth = 2;
      ctx.strokeRect(workX + 14, shojiTop + 6, 30, 74);
      ctx.strokeRect(workX + 56, shojiTop + 14, 28, 62);
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(workX + 29, shojiTop + 18);
      ctx.lineTo(workX + 29, shojiTop + 66);
      ctx.moveTo(workX + 21, shojiTop + 34);
      ctx.lineTo(workX + 37, shojiTop + 32);
      ctx.moveTo(workX + 70, shojiTop + 26);
      ctx.lineTo(workX + 70, shojiTop + 62);
      ctx.stroke();
    }

    // Background wooden workshop workbench standing cleanly on wFloorY
    const deskTopY = wFloorY - 68;
    ctx.fillStyle = '#6b4429';
    ctx.fillRect(workX, deskTopY, workW, 10);
    ctx.fillStyle = '#925e39';
    ctx.fillRect(workX + 2, deskTopY, workW - 4, 3);
    ctx.fillStyle = '#472c1a';
    ctx.fillRect(workX + 8, deskTopY + 10, 10, 58);
    ctx.fillRect(workX + workW - 18, deskTopY + 10, 10, 58);
    ctx.fillRect(workX + 18, deskTopY + 24, workW - 36, 12);

    // Workspace tools: brass lamp, bonsai trimmings pot, stacked karate manuals, tool box
    if (!isPotato) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(workX + 18, deskTopY - 28, 4, 28);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(workX + 12, deskTopY - 28);
      ctx.lineTo(workX + 30, deskTopY - 28);
      ctx.lineTo(workX + 36, deskTopY - 17);
      ctx.lineTo(workX + 6, deskTopY - 17);
      ctx.closePath();
      ctx.fill();
      if (cfg.allowGlow) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.beginPath();
        ctx.arc(workX + 21, deskTopY - 12, 46, 0, Math.PI * 2);
        ctx.fill();
      }
      // Small bonsai being pruned on workbench
      const bX = workX + workW * 0.54;
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(bX - 13, deskTopY - 11, 26, 11);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(bX, deskTopY - 23, 13, 0, Math.PI * 2);
      ctx.arc(bX - 10, deskTopY - 18, 9, 0, Math.PI * 2);
      ctx.fill();
      // Tool tray & folded dojo binders
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(workX + workW - 48, deskTopY - 7, 30, 7);
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(workX + workW - 46, deskTopY - 14, 24, 7);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(workX + workW * 0.34, deskTopY - 5, 16, 5);
    }
  }

  // RIGHT BAY: Weapon Rack + Blocked Wooden Staircase Leading to Inaccessible Upstairs
  const rightBayStart = shojiX + shojiW + 22;
  const stairW = Math.min(148, arenaWidth * 0.13);
  const stairX = arenaWidth - Math.max(92, arenaWidth * 0.09) - stairW;

  if (stairX - rightBayStart > 68) {
    const rackX = rightBayStart + 10;
    const rackW = Math.min(104, stairX - rightBayStart - 22);
    ctx.strokeStyle = '#5c3a23';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rackX + 12, shojiTop + 18);
    ctx.lineTo(rackX + 12, wFloorY - 24);
    ctx.moveTo(rackX + rackW - 12, shojiTop + 18);
    ctx.lineTo(rackX + rackW - 12, wFloorY - 24);
    ctx.stroke();
    ctx.fillStyle = '#b47b48';
    for (let s = 0; s < 3; s++) {
      ctx.fillRect(rackX, shojiTop + 36 + s * 28, rackW, 5);
    }
  }

  // 3. BLOCKED STAIRCASE & INACCESSIBLE UPSTAIRS LOFT ("an upstairs which you can't go through")
  const stepCount = 8;
  const stairTopY = wUpstairsY + 16;
  const stairHeight = wFloorY - stairTopY;
  const stepH = stairHeight / stepCount;
  const stepW = stairW / stepCount;

  // Recessed stairwell alcove
  ctx.fillStyle = '#120a05';
  ctx.beginPath();
  ctx.moveTo(stairX, wFloorY);
  ctx.lineTo(stairX + stairW, stairTopY);
  ctx.lineTo(stairX + stairW, wFloorY);
  ctx.closePath();
  ctx.fill();

  for (let s = 0; s < stepCount; s++) {
    const sx = stairX + s * stepW;
    const sy = wFloorY - (s + 1) * stepH;
    ctx.fillStyle = s % 2 === 0 ? '#5e3c23' : '#4b2f1b';
    ctx.fillRect(sx, sy, stepW + stairW * 0.14, stepH);
    ctx.fillStyle = '#855836';
    ctx.fillRect(sx - 2, sy, stepW + 6, 4);
  }
  ctx.strokeStyle = '#855836';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(stairX, wFloorY - 50);
  ctx.lineTo(stairX + stairW, stairTopY - 50);
  ctx.stroke();

  // Heavy Locked Cross-Bar Gate at bottom of staircase (clearly blocked off)
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(stairX + 4, wFloorY - 64, 10, 64);
  ctx.fillRect(stairX + 44, wFloorY - 76, 8, 64);
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(stairX - 2, wFloorY - 50, 56, 11);
  ctx.fillRect(stairX - 2, wFloorY - 28, 56, 9);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(stairX - 2, wFloorY - 50, 56, 11);

  // UPSTAIRS LEVEL (Inaccessible 2nd floor veranda, locked shoji rooms, banister railing)
  const upperBandTop = wUpstairsY - 190;
  ctx.fillStyle = isPotato ? '#1a100b' : '#1b100a';
  ctx.fillRect(-padX, upperBandTop, totalW, wUpstairsY - upperBandTop);

  // Upstairs backlit private rooms behind locked shoji doors
  const upperRoomCount = 3;
  const upperRoomW = Math.min(200, arenaWidth * 0.18);
  for (let r = 0; r < upperRoomCount; r++) {
    const rx = arenaWidth * (0.18 + r * 0.32) - upperRoomW * 0.5;
    const ry = wUpstairsY - 156;
    const rh = 114;
    ctx.fillStyle = isPotato ? '#32281c' : '#4a3822';
    ctx.fillRect(rx, ry, upperRoomW, rh);
    if (!isPotato && cfg.allowGlow) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.fillRect(rx + 6, ry + 6, upperRoomW - 12, rh - 12);
    }
    ctx.strokeStyle = '#21140b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(rx, ry, upperRoomW, rh);
    ctx.beginPath();
    ctx.moveTo(rx + upperRoomW * 0.5, ry);
    ctx.lineTo(rx + upperRoomW * 0.5, ry + rh);
    ctx.moveTo(rx, ry + rh * 0.5);
    ctx.lineTo(rx + upperRoomW, ry + rh * 0.5);
    ctx.stroke();
  }

  // Solid Upstairs Balcony Balusters & Handrail
  const railTopY = wUpstairsY - 38;
  ctx.fillStyle = '#5c3921';
  ctx.fillRect(-padX, railTopY, totalW, 7);
  const balusterSpacing = isPotato ? 44 : 26;
  ctx.fillStyle = '#3f2616';
  for (let bx = -padX + 18; bx < arenaWidth + padX; bx += balusterSpacing) {
    ctx.fillRect(bx, railTopY + 7, 5, 31);
  }

  // Thick Inaccessible Upstairs Floor Joist Beam separating 1st & 2nd stories
  ctx.fillStyle = '#472c1a';
  ctx.fillRect(-padX, wUpstairsY, totalW, 20);
  ctx.fillStyle = '#7a4d2b';
  ctx.fillRect(-padX, wUpstairsY, totalW, 4);
  ctx.fillStyle = '#140b06';
  ctx.fillRect(-padX, wUpstairsY + 20, totalW, 4);

  // Structural Timber Corner Columns
  ctx.fillStyle = '#2d1b10';
  ctx.fillRect(-padX, wRoofTop, padX + Math.max(36, arenaWidth * 0.03), wFloorY - wRoofTop);
  ctx.fillRect(arenaWidth - Math.max(36, arenaWidth * 0.03), wRoofTop, padX + Math.max(36, arenaWidth * 0.03), wFloorY - wRoofTop);

  ctx.restore();
  void localFloorY;
  void roofPeakY;
}

export function getOrBuildMiyagiDojoCache(
  existing: MiyagiDojoBgCache | null,
  arenaWidth: number,
  floorY: number,
  quality: GraphicsQuality
): MiyagiDojoBgCache {
  const safeW = Math.max(320, Math.round(arenaWidth));
  const safeFloorY = Math.max(200, Math.round(floorY));
  const padX = Math.round(safeW * 0.25);
  const worldTopY = -360;
  if (
    existing &&
    existing.arenaWidth === safeW &&
    existing.floorY === safeFloorY &&
    existing.quality === quality
  ) {
    return existing;
  }

  const canvas = existing?.canvas ?? document.createElement('canvas');
  canvas.width = safeW + padX * 2;
  canvas.height = safeFloorY - worldTopY + 8;
  const bCtx = canvas.getContext('2d');
  if (bCtx) {
    renderMiyagiDojoWorldBackdrop(bCtx, safeW, safeFloorY, padX, worldTopY, quality);
  }
  return {
    canvas,
    arenaWidth: safeW,
    floorY: safeFloorY,
    padX,
    worldTopY,
    quality,
  };
}

function drawHangingLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  anchorY: number,
  angle: number,
  quality: GraphicsQuality
): void {
  const isLow = quality === 'low' || quality === 'potato';
  ctx.save();
  ctx.translate(x, anchorY);
  ctx.rotate(angle);

  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 16);
  ctx.stroke();

  if (!isLow) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
    ctx.beginPath();
    ctx.arc(0, 29, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.ellipse(0, 29, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  if (quality !== 'potato') {
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(0, 29, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#1c1917';
  ctx.fillRect(-7, 15, 14, 3);
  ctx.fillRect(-6, 41, 12, 3);
  ctx.restore();
}

function drawDojoProp(
  ctx: CanvasRenderingContext2D,
  prop: DojoProp,
  footLineY: number,
  quality: GraphicsQuality
): void {
  const isPotato = quality === 'potato';
  const shakeX = prop.shakeTimer > 0 ? Math.sin(prop.shakeTimer * 1.9) * 2.5 : 0;
  const drawX = prop.x + shakeX;
  const drawBaseY = footLineY + prop.yOffset;

  if (!isPotato) {
    ctx.fillStyle = 'rgba(10, 6, 3, 0.38)';
    ctx.beginPath();
    ctx.ellipse(drawX, footLineY + 2, prop.width * 0.56, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(drawX, drawBaseY);
  ctx.rotate(prop.angle);

  if (prop.kind === 'tea_table') {
    const hw = prop.width * 0.5;
    const h = prop.height;
    ctx.fillStyle = '#472c1a';
    ctx.fillRect(-hw + 9, -h + 10, 9, h - 10);
    ctx.fillRect(hw - 18, -h + 10, 9, h - 10);
    ctx.fillStyle = '#8b5a34';
    ctx.fillRect(-hw, -h, prop.width, 10);
    ctx.fillStyle = '#b98253';
    ctx.fillRect(-hw + 2, -h, prop.width - 4, 3);

    ctx.save();
    ctx.translate(prop.propItemOffsetX, -h + prop.propItemY);
    ctx.rotate(prop.propItemAngle);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(-9, -8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(-13, -16, 8, 3);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(11, -8, 9, 8);
    ctx.restore();
  } else if (prop.kind === 'craft_table') {
    const hw = prop.width * 0.5;
    const h = prop.height;
    ctx.fillStyle = '#3b2415';
    ctx.fillRect(-hw + 8, -h + 10, 10, h - 10);
    ctx.fillRect(hw - 18, -h + 10, 10, h - 10);
    ctx.fillRect(-hw + 16, -15, prop.width - 32, 6);
    ctx.fillStyle = '#7a4d2b';
    ctx.fillRect(-hw, -h, prop.width, 11);
    ctx.fillStyle = '#a46d41';
    ctx.fillRect(-hw + 2, -h, prop.width - 4, 3.5);

    ctx.save();
    ctx.translate(prop.propItemOffsetX, -h + prop.propItemY);
    ctx.rotate(prop.propItemAngle);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-22, -5, 26, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-24, -6, 4, 6);
    ctx.fillRect(2, -6, 4, 6);
    ctx.fillStyle = '#065f46';
    ctx.fillRect(13, -13, 11, 13);
    if (!isPotato) {
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, -13);
      ctx.lineTo(14, -22);
      ctx.moveTo(21, -13);
      ctx.lineTo(24, -21);
      ctx.stroke();
    }
    ctx.restore();
  } else if (prop.kind === 'bonsai_stand') {
    const hw = prop.width * 0.5;
    const h = prop.height;
    ctx.fillStyle = '#5c3921';
    ctx.fillRect(-hw + 6, -h + 26, prop.width - 12, h - 26);
    ctx.fillStyle = '#825231';
    ctx.fillRect(-hw, -h + 19, prop.width, 8);
    ctx.save();
    ctx.translate(prop.propItemOffsetX * 0.5, -h + 19 + prop.propItemY);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(-14, -11, 28, 11);
    ctx.strokeStyle = '#5c3921';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(-8, -24, 4, -33);
    ctx.stroke();
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(4, -36, 13, 0, Math.PI * 2);
    ctx.arc(-9, -30, 10, 0, Math.PI * 2);
    ctx.fill();
    if (!isPotato) {
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(6, -39, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else {
    const hw = prop.width * 0.5;
    const h = prop.height;
    ctx.fillStyle = '#472c1a';
    ctx.fillRect(-hw, -9, prop.width, 9);
    ctx.fillStyle = '#6d4427';
    ctx.fillRect(-5, -h, 10, h - 7);
    ctx.fillStyle = '#d6a46d';
    ctx.fillRect(-15, -h + 10, 30, 13);
    ctx.fillRect(-14, -h + 30, 28, 13);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-15, -h + 16, 30, 3);
  }

  ctx.restore();
}

export function drawMiyagiDojoWorldStage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  floorY: number,
  wallM: number,
  quality: GraphicsQuality,
  dojoState: MiyagiDojoState,
  bgCache: MiyagiDojoBgCache
): void {
  const isPotato = quality === 'potato';
  const isLow = quality === 'low' || isPotato;
  const footLineY = floorY;
  const deckTopY = floorY - 26;
  const upstairsY = Math.round(floorY * 0.44);

  // 0. Blit Cached House Architecture (Workspace, Shoji Bay, Blocked Upstairs & Stairs) locked to world floorY
  ctx.drawImage(bgCache.canvas, -bgCache.padX, bgCache.worldTopY);

  // 1. Hardwood & Woven Tatami Mat Arena Deck (spans rear wall baseboard deckTopY -> front standing floor line footLineY)
  if (isPotato) {
    ctx.fillStyle = '#4a2e1a';
    ctx.fillRect(-width, deckTopY, width * 3, footLineY - deckTopY + 2);
    ctx.fillStyle = '#29190e';
    ctx.fillRect(-width, footLineY, width * 3, height * 2);
  } else {
    const deckGrad = ctx.createLinearGradient(0, deckTopY, 0, footLineY);
    deckGrad.addColorStop(0, '#3e2718');
    deckGrad.addColorStop(1, '#633e24');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(-width, deckTopY, width * 3, footLineY - deckTopY);

    const matLeft = wallM + 24;
    const matW = Math.max(120, width - wallM * 2 - 48);
    ctx.fillStyle = '#4a5d3f';
    ctx.fillRect(matLeft, deckTopY + 4, matW, footLineY - deckTopY - 7);
    ctx.strokeStyle = '#22301b';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(matLeft, deckTopY + 4, matW, footLineY - deckTopY - 7);
    if (!isLow) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(matLeft, deckTopY + 4, matW, 3);
      ctx.fillRect(matLeft, footLineY - 6, matW, 3);
    }

    const slabGrad = ctx.createLinearGradient(0, footLineY, 0, footLineY + 180);
    slabGrad.addColorStop(0, '#4f301b');
    slabGrad.addColorStop(0.28, '#2d1a0e');
    slabGrad.addColorStop(1, '#140b06');
    ctx.fillStyle = slabGrad;
    ctx.fillRect(-width, footLineY, width * 3, height * 2);
  }

  ctx.fillStyle = 'rgba(217, 179, 116, 0.28)';
  ctx.fillRect(-width, deckTopY - 2, width * 3, 2);
  ctx.fillStyle = '#c49a6c';
  ctx.fillRect(-width, footLineY - 2, width * 3, 5);
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(-width, footLineY + 3, width * 3, 3);

  if (!isPotato) {
    ctx.strokeStyle = 'rgba(20, 10, 5, 0.45)';
    ctx.lineWidth = 1.4;
    for (let x = -width * 0.25; x < width * 1.25; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, footLineY + 6);
      ctx.lineTo(x - 24, footLineY + 56);
      ctx.stroke();
    }
  }

  // 2. Timber House Arena Side Columns (tapered below top HUD HP bars)
  const wallWidth = Math.min(30, Math.max(14, wallM * 0.4));
  const pillarTopY = Math.max(145, floorY - 310);

  ctx.strokeStyle = 'rgba(180, 120, 68, 0.25)';
  ctx.lineWidth = Math.max(4, wallWidth * 0.3);
  ctx.beginPath();
  ctx.moveTo(wallM, -height * 3);
  ctx.lineTo(wallM, pillarTopY);
  ctx.moveTo(width - wallM, -height * 3);
  ctx.lineTo(width - wallM, pillarTopY);
  ctx.stroke();

  ctx.fillStyle = isPotato ? '#7c4d2b' : '#633c20';
  for (const wx of [wallM, width - wallM]) {
    const halfW = wallWidth * 0.5;
    ctx.fillRect(wx - halfW, pillarTopY, wallWidth, footLineY - pillarTopY);
    if (!isLow) {
      ctx.fillStyle = '#a46d41';
      ctx.fillRect(wx - halfW + 2, pillarTopY + 6, 4, footLineY - pillarTopY - 12);
      ctx.fillStyle = '#2d1a0e';
      ctx.fillRect(wx - halfW - 3, pillarTopY, wallWidth + 6, 8);
      ctx.fillRect(wx - halfW - 3, footLineY - 8, wallWidth + 6, 8);
      ctx.fillStyle = isPotato ? '#7c4d2b' : '#633c20';
    }
  }

  // 3. Swinging Paper Lanterns suspended from the Inaccessible Upstairs Floor Beam
  const lanternAnchorY =
    upstairsY + 22 + (dojoState.ceilingRattleTimer > 0 ? Math.sin(dojoState.ceilingRattleTimer * 2) * 2 : 0);
  for (let i = 0; i < dojoState.lanterns.length; i++) {
    const l = dojoState.lanterns[i];
    drawHangingLantern(ctx, width * l.xRatio, lanternAnchorY, l.angle, quality);
  }

  // 4. Interactive Dojo Tables, Bonsai Stand & Board Rack
  for (let i = 0; i < dojoState.props.length; i++) {
    drawDojoProp(ctx, dojoState.props[i], footLineY, quality);
  }

  // 5. Floating Dust Motes & Crash Splinters
  if (dojoState.dust.length > 0) {
    ctx.save();
    ctx.fillStyle = '#fde68a';
    for (let i = 0; i < dojoState.dust.length; i++) {
      const m = dojoState.dust[i];
      ctx.globalAlpha = m.alpha;
      ctx.fillRect(m.x, m.y, m.size, m.size);
    }
    ctx.restore();
  }

  if (dojoState.splinters.length > 0) {
    for (let i = 0; i < dojoState.splinters.length; i++) {
      const s = dojoState.splinters[i];
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
      ctx.restore();
    }
  }
}

export function drawMiyagiDojoPreviewThumbnail(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const floorY = Math.round(height * 0.76);
  ctx.fillStyle = '#180e08';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  renderMiyagiDojoWorldBackdrop(ctx, width, floorY, 0, 0, 'max');
  ctx.restore();

  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.fillStyle = '#4a5d3f';
  ctx.fillRect(22, floorY + 2, width - 44, 10);
  ctx.fillStyle = '#c49a6c';
  ctx.fillRect(0, floorY - 3, width, 4);

  ctx.fillStyle = '#633c20';
  ctx.fillRect(10, 12, 8, floorY - 12);
  ctx.fillRect(width - 18, 12, 8, floorY - 12);

  ctx.fillStyle = '#8b5a34';
  ctx.fillRect(width * 0.28, floorY - 16, 34, 5);
  ctx.fillRect(width * 0.28 + 4, floorY - 11, 4, 11);
  ctx.fillRect(width * 0.28 + 26, floorY - 11, 4, 11);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(width * 0.28 + 12, floorY - 21, 7, 5);

  ctx.fillStyle = '#7a4d2b';
  ctx.fillRect(width * 0.58, floorY - 20, 38, 6);
  ctx.fillRect(width * 0.58 + 5, floorY - 14, 4, 14);
  ctx.fillRect(width * 0.58 + 29, floorY - 14, 4, 14);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(width * 0.58 + 8, floorY - 24, 14, 4);

  const upstairsY = Math.round(floorY * 0.44);
  drawHangingLantern(ctx, width * 0.25, upstairsY + 22, 0, 'medium');
  drawHangingLantern(ctx, width * 0.75, upstairsY + 22, 0, 'medium');
}
