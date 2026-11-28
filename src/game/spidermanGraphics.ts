/**
 * Spider-Man (spiderman) — Dedicated Canvas Artwork, Web Projectiles, Iron Spider Waldoes,
 * Spider-Sense FX, Web-Blossom Nets, and Symbiote Tendril Overdrive Rendering.
 */

export const SPIDERMAN_FAR_M1_COOLDOWN_FRAMES = 75; // 1.25s rapid Web-Snare Grapple

export interface SpidermanWebShot {
  id: number;
  ownerIsPlayer: boolean;
  startX: number;
  startY: number;
  x: number;
  y: number;
  vx: number;
  dir: number;
  radius: number;
  life: number;
  maxLife: number;
  hasHit: boolean;
}

export interface SpidermanWebNet {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
  isSymbiote?: boolean;
}

export interface SpidermanAfterimage {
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

export interface SpidermanSwingAnchor {
  anchorX: number;
  anchorY: number;
  attachX: number;
  attachY: number;
  active: boolean;
}

export interface SpidermanSwingTrailPoint {
  x: number;
  y: number;
  life: number;
  color: string;
}

export interface SpidermanSwingVisual {
  active: boolean;
  anchorX: number;
  anchorY: number;
  handX: number;
  handY: number;
  tetherTargetX: number | null;
  tetherTargetY: number | null;
  trail: SpidermanSwingTrailPoint[];
  phase: 'swing1' | 'swing2' | 'lasso' | 'slam' | 'done';
  life: number;
  maxLife: number;
}

export interface SpidermanSwingImpact {
  x: number;
  groundY: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

export function computePendulumSwingPoint(
  anchorX: number,
  anchorY: number,
  ropeLength: number,
  angleFromDownRad: number
): { x: number; y: number; tangentAngleRad: number } {
  const x = anchorX + Math.sin(angleFromDownRad) * ropeLength;
  const y = anchorY + Math.cos(angleFromDownRad) * ropeLength;
  return {
    x,
    y,
    tangentAngleRad: angleFromDownRad === 0 ? 0 : -angleFromDownRad * 0.65,
  };
}

export function stepSpidermanSwingArc(
  anchorX: number,
  anchorY: number,
  ropeLength: number,
  startAngleRad: number,
  endAngleRad: number,
  progress: number
): { x: number; y: number; rollAngle: number; easedProgress: number } {
  const clamped = Math.max(0, Math.min(1, progress));
  // Smooth ease-in-out pendulum acceleration through bottom of arc
  const eased =
    clamped < 0.5
      ? 2 * clamped * clamped
      : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
  const angle = startAngleRad + (endAngleRad - startAngleRad) * eased;
  const pt = computePendulumSwingPoint(anchorX, anchorY, ropeLength, angle);
  return {
    x: pt.x,
    y: pt.y,
    rollAngle: pt.tangentAngleRad,
    easedProgress: eased,
  };
}

export function stepSpidermanWebShotState(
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

export function computeIronSpiderArmTip(
  torsoX: number,
  torsoY: number,
  dir: number,
  armIndex: number,
  animFrame: number,
  extendFactor: number = 1
): {
  elbowX: number;
  elbowY: number;
  tipX: number;
  tipY: number;
} {
  const baseAngles = [-0.95, -0.35, 0.25, 0.85];
  const base = baseAngles[armIndex % 4] ?? 0;
  const wave = Math.sin(animFrame * 0.24 + armIndex * 1.4) * 0.22;
  const angle = base + wave;
  const reach1 = 36 * extendFactor;
  const reach2 = 44 * extendFactor;
  const elbowX = torsoX + dir * Math.cos(angle - 0.45) * reach1;
  const elbowY = torsoY - 12 + Math.sin(angle - 0.45) * reach1;
  const tipX = elbowX + dir * Math.cos(angle + 0.15) * reach2;
  const tipY = elbowY + Math.sin(angle + 0.15) * reach2;
  return { elbowX, elbowY, tipX, tipY };
}

export function drawSpidermanGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  headX: number,
  headY: number,
  dir: number,
  state: string,
  animFrame: number,
  isSymbiote: boolean = false
): void {
  ctx.save();

  const primarySuit = isSymbiote ? '#0f172a' : '#ef4444';
  const secondarySuit = isSymbiote ? '#4c1d95' : '#2563eb';
  const trimColor = isSymbiote ? '#c084fc' : '#f8fafc';

  // 1. Spider-Sense Golden/Symbiote Zig-Zag Tingle Waves around crown during specials/dashes
  const showTingle =
    isSymbiote ||
    state === 'dash' ||
    state === 'uppercut' ||
    state.startsWith('spider_ult') ||
    state === 'far_m1_spiderman';
  if (showTingle) {
    ctx.save();
    ctx.strokeStyle = isSymbiote ? '#c084fc' : '#facc15';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = isSymbiote ? '#a855f7' : '#facc15';
    ctx.shadowBlur = 12;
    for (let s = -1; s <= 1; s += 2) {
      const sideX = headX + s * 20;
      const baseY = headY - 8 + Math.sin(animFrame * 0.45 + s) * 2;
      ctx.beginPath();
      ctx.moveTo(sideX, baseY - 6);
      ctx.lineTo(sideX + s * 7, baseY - 11);
      ctx.lineTo(sideX + s * 3, baseY - 15);
      ctx.lineTo(sideX + s * 10, baseY - 21);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Crimson / Blue Suit Torso Stripes & Chest Spider Emblem
  ctx.save();
  ctx.strokeStyle = secondarySuit;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(torsoX * 0.45 - dir * 5, torsoY * 0.45);
  ctx.lineTo(torsoX * 0.8 + dir * 2, torsoY * 0.8);
  ctx.stroke();

  // Waist belt accent
  ctx.strokeStyle = primarySuit;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(7, 0);
  ctx.stroke();

  // Chest Spider Emblem positioned cleanly on upper chest
  const chestX = torsoX * 0.65 + dir * 2;
  const chestY = torsoY * 0.65;
  ctx.fillStyle = isSymbiote ? '#f8fafc' : '#090d16';
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(chestX, chestY, 4.2, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Spider legs on emblem
  ctx.strokeStyle = isSymbiote ? '#f8fafc' : '#090d16';
  ctx.lineWidth = 1.5;
  for (let side = -1; side <= 1; side += 2) {
    for (let leg = 0; leg < 3; leg++) {
      const ly = chestY - 3 + leg * 3;
      ctx.beginPath();
      ctx.moveTo(chestX + side * 3, ly);
      ctx.lineTo(chestX + side * 8, ly + (leg - 1) * 3.5);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 3. Mask Webbing Accent & Iconic Angled White Spider-Eyes
  ctx.save();
  ctx.strokeStyle = isSymbiote ? 'rgba(192,132,252,0.55)' : 'rgba(15,23,42,0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(headX, headY, 13, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  // Iconic sharp expressive white lenses (pointing in facing dir)
  const eyeCenterX = headX + dir * 6.5;
  const eyeCenterY = headY - 1.5;

  // Outer dark rim around Spider-Eye
  ctx.fillStyle = isSymbiote ? '#6b21a8' : '#090d16';
  ctx.beginPath();
  ctx.moveTo(eyeCenterX - dir * 5, eyeCenterY + 2.5);
  ctx.quadraticCurveTo(eyeCenterX + dir * 1, eyeCenterY - 7, eyeCenterX + dir * 8, eyeCenterY - 4);
  ctx.quadraticCurveTo(eyeCenterX + dir * 4, eyeCenterY + 4, eyeCenterX - dir * 5, eyeCenterY + 2.5);
  ctx.closePath();
  ctx.fill();

  // Bright white inner lens
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = isSymbiote ? '#c084fc' : state === 'spider_ult3_swing' ? '#38bdf8' : '#ffffff';
  ctx.shadowBlur = state === 'spider_ult3_swing' ? 12 : 6;
  ctx.beginPath();
  ctx.moveTo(eyeCenterX - dir * 3.5, eyeCenterY + 1.6);
  ctx.quadraticCurveTo(eyeCenterX + dir * 1.2, eyeCenterY - 4.8, eyeCenterX + dir * 6.2, eyeCenterY - 2.6);
  ctx.quadraticCurveTo(eyeCenterX + dir * 3, eyeCenterY + 2.5, eyeCenterX - dir * 3.5, eyeCenterY + 1.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Web-Shooter Wrist Cuffs (glowing cyan/silver nozzles)
  ctx.save();
  ctx.fillStyle = isSymbiote ? '#c084fc' : '#38bdf8';
  ctx.shadowColor = isSymbiote ? '#a855f7' : '#38bdf8';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(torsoX + dir * 12, torsoY + 12, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. Iron Spider 4 Mechanical Gold-Crimson Waldoes during Ult 2!
  if (state === 'spider_ult2_iron') {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const { elbowX, elbowY, tipX, tipY } = computeIronSpiderArmTip(
        torsoX,
        torsoY,
        dir,
        i,
        animFrame,
        1.18
      );
      ctx.strokeStyle = '#f59e0b';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(torsoX - dir * 3, torsoY - 4);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(torsoX - dir * 3, torsoY - 4);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tipX, tipY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 6. Symbiote Tendrils whipping out during Ult 4!
  if (isSymbiote) {
    ctx.save();
    for (let t = 0; t < 6; t++) {
      const ang = -Math.PI * 0.8 + t * 0.34 + Math.sin(animFrame * 0.3 + t) * 0.25;
      const len = 48 + Math.sin(animFrame * 0.35 + t * 1.5) * 16;
      const midX = torsoX - dir * 10 + Math.cos(ang) * len * 0.55;
      const midY = torsoY - 6 + Math.sin(ang) * len * 0.55;
      const endX = torsoX + dir * 24 + Math.cos(ang * 0.6) * len;
      const endY = torsoY - 10 + Math.sin(ang) * len;
      ctx.strokeStyle = t % 2 === 0 ? '#0f172a' : '#7e22ce';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(torsoX - dir * 4, torsoY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();

      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(torsoX - dir * 4, torsoY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Spider-Verse Swing Kinetic Halo during Ult 3
  if (state === 'spider_ult3_swing') {
    ctx.save();
    ctx.strokeStyle = animFrame % 4 < 2 ? '#38bdf8' : '#f8fafc';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(torsoX * 0.6, torsoY * 0.6, 36 + Math.sin(animFrame * 0.5) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawSpidermanSwingVisual(
  ctx: CanvasRenderingContext2D,
  swing: SpidermanSwingVisual,
  isLowQuality: boolean
): void {
  const alpha = Math.max(0, Math.min(1, swing.life / swing.maxLife));
  ctx.save();
  ctx.globalAlpha = alpha;

  // 1. Wide multi-strand Spider-Verse swing arc silk & crimson-blue ribbon trail
  if (swing.trail.length > 1) {
    for (let i = 1; i < swing.trail.length; i++) {
      const prev = swing.trail[i - 1];
      const curr = swing.trail[i];
      const segAlpha = Math.max(0, curr.life) * alpha;
      if (segAlpha <= 0.02) continue;

      ctx.save();
      ctx.globalAlpha = segAlpha * 0.85;
      ctx.strokeStyle = curr.color;
      ctx.lineWidth = 10 * segAlpha + 2;
      ctx.lineCap = 'round';
      if (!isLowQuality) {
        ctx.shadowColor = curr.color;
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();

      // White glowing silk core filament
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * segAlpha + 1;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y - 6);
      ctx.lineTo(curr.x, curr.y - 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2. Taut overhead skyline pendulum web-line from Spider-Man's wrist to ceiling anchor
  if (swing.phase === 'swing1' || swing.phase === 'swing2' || swing.phase === 'lasso') {
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 16;
    }
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(swing.handX, swing.handY);
    ctx.lineTo(swing.anchorX, swing.anchorY);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(swing.handX, swing.handY);
    ctx.lineTo(swing.anchorX, swing.anchorY);
    ctx.stroke();

    // Glowing anchor web node at sky/ceiling
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(swing.anchorX, swing.anchorY + 6, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Twin silk lasso tether cables locking onto the opponent during swing pass & piledriver
  if (swing.tetherTargetX !== null && swing.tetherTargetY !== null) {
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 14;
    }
    for (let strand = -1; strand <= 1; strand += 2) {
      ctx.strokeStyle = strand < 0 ? '#ffffff' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(swing.handX, swing.handY);
      ctx.quadraticCurveTo(
        (swing.handX + swing.tetherTargetX) * 0.5 + strand * 16,
        (swing.handY + swing.tetherTargetY) * 0.5 - 12,
        swing.tetherTargetX,
        swing.tetherTargetY
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawSpidermanSwingImpact(
  ctx: CanvasRenderingContext2D,
  impact: SpidermanSwingImpact,
  isLowQuality: boolean
): void {
  const pct = Math.max(0, impact.life / impact.maxLife);
  ctx.save();
  ctx.globalAlpha = pct;
  ctx.translate(impact.x, impact.groundY - 4);
  if (!isLowQuality) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 24;
  }

  // Giant radial spider-web ground shockwave rings
  const colors = ['#ffffff', '#38bdf8', '#ef4444'];
  for (let ring = 0; ring < 3; ring++) {
    const r = impact.radius * (1 - ring * 0.24);
    if (r <= 4) continue;
    ctx.strokeStyle = colors[ring];
    ctx.lineWidth = (5 - ring * 1.2) * pct + 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 12 radial Spider-Verse ground web spokes
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4 * pct + 1;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * impact.radius * 1.1, Math.sin(a) * impact.radius * 0.3);
    ctx.stroke();
  }

  // Skyward crimson-cyan shockwave pillar burst
  const grad = ctx.createLinearGradient(0, 0, 0, -240);
  grad.addColorStop(0, 'rgba(239, 68, 68, 0.55)');
  grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.35)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, -100, impact.radius * 0.38, 120, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawSpidermanWebShots(
  ctx: CanvasRenderingContext2D,
  shots: SpidermanWebShot[]
): void {
  for (const s of shots) {
    const alpha = Math.max(0, Math.min(1, s.life / s.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;

    // Taut silk tether line back to shooter wrist
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(s.startX, s.startY);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();

    // Multi-strand silk net burst at projectile head
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let r = 0; r < 6; r++) {
      const ang = (r * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + Math.cos(ang) * (s.radius + 7), s.y + Math.sin(ang) * (s.radius + 7));
      ctx.stroke();
    }

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawSpidermanWebNets(
  ctx: CanvasRenderingContext2D,
  nets: SpidermanWebNet[]
): void {
  for (const n of nets) {
    const alpha = Math.max(0, Math.min(1, n.life / n.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    ctx.translate(n.x, n.y);

    ctx.strokeStyle = n.isSymbiote ? '#c084fc' : n.color;
    ctx.shadowColor = n.isSymbiote ? '#9333ea' : '#38bdf8';
    ctx.shadowBlur = 16;

    // Concentric octagonal spider-web rings
    for (let ring = 1; ring <= 3; ring++) {
      const r = (n.radius * ring) / 3;
      ctx.lineWidth = ring === 3 ? 2.8 : 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const ang = (i * Math.PI * 2) / 8;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // 8 radial silk spokes
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI * 2) / 8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * n.radius * 1.12, Math.sin(ang) * n.radius * 1.12);
      ctx.stroke();
    }

    ctx.restore();
  }
}

export function drawSpidermanAfterimages(
  ctx: CanvasRenderingContext2D,
  afterimages: SpidermanAfterimage[]
): void {
  for (const ghost of afterimages) {
    const alpha = Math.max(0, (ghost.life / ghost.maxLife) * 0.48);
    if (alpha <= 0.01) continue;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ghost.x, ghost.y - 72);
    ctx.rotate(ghost.rollAngle);
    ctx.scale(ghost.dir, 1);

    const torsoLen = 55;
    const upperLen = 28;
    const lowerLen = 28;
    const thighLen = 35;
    const shinLen = 35;
    const hipX = 0;
    const hipY = 0;
    const torsoRad = (ghost.angles.body * Math.PI) / 180;
    const torsoX = hipX + Math.sin(torsoRad) * torsoLen;
    const torsoY = hipY - Math.cos(torsoRad) * torsoLen;
    const headRad = ((ghost.angles.body + ghost.angles.head) * Math.PI) / 180;
    const headX = torsoX + Math.sin(headRad) * 20;
    const headY = torsoY - Math.cos(headRad) * 20;

    ctx.strokeStyle = ghost.tint;
    ctx.shadowColor = ghost.tint;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(torsoX, torsoY);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(headX, headY, 15, 0, Math.PI * 2);
    ctx.stroke();

    const drawLimb = (ox: number, oy: number, a1Deg: number, a2Deg: number, l1: number, l2: number) => {
      const r1 = (a1Deg * Math.PI) / 180;
      const jx = ox + Math.sin(r1) * l1;
      const jy = oy + Math.cos(r1) * l1;
      const r2 = ((a1Deg + a2Deg) * Math.PI) / 180;
      const ex = jx + Math.sin(r2) * l2;
      const ey = jy + Math.cos(r2) * l2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(jx, jy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    };

    drawLimb(torsoX, torsoY, ghost.angles.lArm[0], ghost.angles.lArm[1], upperLen, lowerLen);
    drawLimb(torsoX, torsoY, ghost.angles.rArm[0], ghost.angles.rArm[1], upperLen, lowerLen);
    drawLimb(hipX, hipY, ghost.angles.lLeg[0], ghost.angles.lLeg[1], thighLen, shinLen);
    drawLimb(hipX, hipY, ghost.angles.rLeg[0], ghost.angles.rLeg[1], thighLen, shinLen);

    ctx.restore();
  }
}
