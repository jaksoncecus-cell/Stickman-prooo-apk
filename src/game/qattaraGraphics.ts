/**
 * Visual graphics, signature Damascus Qattara blades, twin scabbards,
 * sweeping crescent slash arcs, ranged sword waves, and Thousand-Blade Sky Rain VFX for Qattara.
 */

export interface QattaraAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface QattaraSlashArc {
  x: number;
  y: number;
  dir: number;
  radius: number;
  startAngle: number;
  endAngle: number;
  lineWidth: number;
  color: string;
  coreColor: string;
  life: number;
  maxLife: number;
}

export interface QattaraSwordWave {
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

export interface QattaraSkyBlade {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  angle: number;
  length: number;
  planted: boolean;
  life: number;
  maxLife: number;
  color: string;
}

function getLimbJoints(
  sx: number,
  sy: number,
  angles: [number, number],
  l1: number,
  l2: number
) {
  const a1 = (angles[0] * Math.PI) / 180;
  const a2 = ((angles[0] + angles[1]) * Math.PI) / 180;
  const elbowX = sx + Math.sin(a1) * l1;
  const elbowY = sy + Math.cos(a1) * l1;
  const endX = elbowX + Math.sin(a2) * l2;
  const endY = elbowY + Math.cos(a2) * l2;
  return { elbowX, elbowY, endX, endY, a1, a2 };
}

/**
 * Draws a curved Qattara / Damascus sabre anchored at a fighter's hand.
 */
function drawSwordInHand(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  forearmAngleRad: number,
  bladeLength: number,
  bladeWidth: number,
  glowColor: string,
  isLowQuality: boolean,
  invertCurve: boolean = false
) {
  ctx.save();
  ctx.translate(handX, handY);
  // Hand vector points along (sin(a2), cos(a2)), rotate so +X points along blade extension
  const bladeDirAngle = Math.atan2(Math.cos(forearmAngleRad), Math.sin(forearmAngleRad)) - 0.35;
  ctx.rotate(bladeDirAngle);

  if (!isLowQuality) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 14;
  }

  // Pommel & Crimson-wrapped Hilt
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-12, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#9f1239';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(0, 0);
  ctx.stroke();

  // Ornate Gold Tsuba / Crossguard
  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-1.5, -7.5, 4, 15, 1.5);
  ctx.fill();
  ctx.stroke();

  // Curved Steel Blade
  const curveSign = invertCurve ? -1 : 1;
  const tipX = bladeLength;
  const tipY = -6 * curveSign;
  const midX = bladeLength * 0.56;
  const midY = -3.5 * curveSign;

  // Outer aura edge
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(2, -bladeWidth * 0.5);
  ctx.quadraticCurveTo(midX, midY - bladeWidth * 0.55, tipX, tipY);
  ctx.quadraticCurveTo(midX + 2, midY + bladeWidth * 0.5, 2, bladeWidth * 0.45);
  ctx.closePath();
  ctx.fill();

  // Razor gleam edge
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(3, -bladeWidth * 0.42);
  ctx.quadraticCurveTo(midX, midY - bladeWidth * 0.48, tipX, tipY);
  ctx.stroke();

  // Crimson-Steel fuller spine
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(5, bladeWidth * 0.1);
  ctx.quadraticCurveTo(midX * 0.85, midY + bladeWidth * 0.1, bladeLength * 0.78, tipY * 0.65);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws Qattara's signature swordmaster silhouette:
 * Twin crossed back scabbards, crimson ronin sash & headband, steel-cyan visor,
 * and Damascus sabre(s) wielded in hand.
 */
export function drawQattaraGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: QattaraAngles,
  state: string = 'idle',
  animFrame: number = 0,
  isLowQuality: boolean = false
) {
  ctx.save();
  const bRad = (angles.body * Math.PI) / 180;
  const hRad = ((angles.head + angles.body) * Math.PI) / 180;
  const isUlt = state.startsWith('qattara_');
  const swordGlow = isUlt ? '#f43f5e' : '#38bdf8';

  // 1. Twin Diagonal Scabbards Mounted Behind Torso + Swordsman Vest
  ctx.save();
  ctx.translate(torsoX * 0.62, torsoY * 0.62);
  ctx.rotate(bRad);

  // Twin crossed scabbards extending diagonally behind back
  for (const scabbardAngle of [-0.62, -0.95]) {
    ctx.save();
    ctx.rotate(scabbardAngle);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-26, -2.5, 52, 5, 2);
    ctx.fill();
    ctx.stroke();

    // Gold chape & collar bands
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-26, -2.8, 5, 5.6);
    ctx.fillRect(10, -2.8, 4, 5.6);
    ctx.restore();
  }

  // Crimson-trimmed Swordsman Haori / Chest Sash
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-7.5, -13, 15, 26, 3);
  ctx.fill();
  ctx.stroke();

  // Diagonal crimson sash across chest
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-7, -11);
  ctx.lineTo(7, 11);
  ctx.stroke();

  // Gold belt emblem
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, 8, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Flowing Crimson Ronin Scarf / Headband & Glowing Steel Eyes
  ctx.save();
  ctx.translate(hX, hY);
  ctx.rotate(hRad);

  const waveA = Math.sin(animFrame * 0.24) * 6;
  const waveB = Math.cos(animFrame * 0.2) * 7;
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.quadraticCurveTo(-24, -10 + waveA, -40, -3 + waveB);
  ctx.stroke();

  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, -1);
  ctx.quadraticCurveTo(-21, 4 + waveB, -34, 8 + waveA);
  ctx.stroke();

  // Dark steel headband
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-14, -9.5, 28, 6);
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-14, -9.5, 28, 6);

  // Glowing steel-cyan swordmaster eye slit
  if (!isLowQuality) {
    ctx.shadowColor = isUlt ? '#f43f5e' : '#38bdf8';
    ctx.shadowBlur = 10;
  }
  ctx.fillStyle = isUlt ? '#fda4af' : '#7dd3fc';
  ctx.fillRect(3, -6.5, 10, 3.2);
  ctx.restore();

  // 3. Forearm Bracers & Signature Swords Wielded in Hands
  const rArm = getLimbJoints(torsoX, torsoY, angles.rArm, 28, 28);
  const lArm = getLimbJoints(torsoX, torsoY, angles.lArm, 28, 28);

  for (const joint of [lArm, rArm]) {
    const cuffX = joint.elbowX + (joint.endX - joint.elbowX) * 0.55;
    const cuffY = joint.elbowY + (joint.endY - joint.elbowY) * 0.55;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cuffX, cuffY);
    ctx.lineTo(joint.endX, joint.endY);
    ctx.stroke();
  }

  // Primary Damascus Qattara Sabre in Right Hand (always drawn!)
  const isHeavySwing =
    state === 'punch_3' ||
    state === 'punch_4' ||
    state === 'punch_5' ||
    state === 'uppercut' ||
    state === 'far_m1_qattara' ||
    isUlt;
  drawSwordInHand(
    ctx,
    rArm.endX,
    rArm.endY,
    rArm.a2,
    isHeavySwing ? 64 : 56,
    isHeavySwing ? 6.2 : 5.4,
    swordGlow,
    isLowQuality,
    false
  );

  // Companion Off-hand Wakizashi Blade in Left Hand during twin-blade combos & Ultimates!
  if (
    state === 'punch_3' ||
    state === 'punch_4' ||
    state === 'punch_5' ||
    state === 'idle' ||
    isUlt
  ) {
    drawSwordInHand(
      ctx,
      lArm.endX,
      lArm.endY,
      lArm.a2,
      state === 'idle' ? 42 : 50,
      4.5,
      '#38bdf8',
      isLowQuality,
      true
    );
  }

  ctx.restore();
}

/**
 * Draws sweeping crescent sword slash arcs in world space.
 */
export function drawQattaraSlashArcs(
  ctx: CanvasRenderingContext2D,
  arcs: QattaraSlashArc[],
  isLowQuality: boolean = false
) {
  for (const arc of arcs) {
    const ratio = Math.max(0, arc.life / arc.maxLife);
    if (ratio <= 0) continue;
    ctx.save();
    ctx.translate(arc.x, arc.y);
    ctx.scale(arc.dir, 1);
    ctx.globalAlpha = ratio;

    if (!isLowQuality) {
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 22;
    }

    ctx.strokeStyle = arc.color;
    ctx.lineWidth = arc.lineWidth * ratio;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius, arc.startAngle, arc.endAngle);
    ctx.stroke();

    ctx.strokeStyle = arc.coreColor;
    ctx.lineWidth = Math.max(2, arc.lineWidth * 0.42 * ratio);
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius * 0.96, arc.startAngle + 0.08, arc.endAngle - 0.08);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Draws Qattara's Far M1 Crescent Sword Wave projectile.
 */
export function drawQattaraSwordWave(
  ctx: CanvasRenderingContext2D,
  wave: QattaraSwordWave,
  isLowQuality: boolean = false
) {
  const ratio = Math.max(0, Math.min(1, wave.life / wave.maxLife));
  if (ratio <= 0) return;

  ctx.save();
  ctx.translate(wave.x, wave.y);
  ctx.scale(wave.dir, 1);
  ctx.globalAlpha = Math.min(1, ratio * 1.4);

  if (!isLowQuality) {
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 24;
  }

  // Outer crimson crescent blade wave
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(0, 0, wave.radius, -1.15, 1.15);
  ctx.quadraticCurveTo(wave.radius * 0.25, 0, Math.cos(-1.15) * wave.radius, Math.sin(-1.15) * wave.radius);
  ctx.closePath();
  ctx.fill();

  // Inner razor white-steel edge
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(3, 0, wave.radius * 0.96, -1.0, 1.0);
  ctx.stroke();

  // Trailing azure speed lines
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  for (const yOff of [-22, 0, 22]) {
    ctx.beginPath();
    ctx.moveTo(-10, yOff);
    ctx.lineTo(-34, yOff);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws spectral falling/planted swords for Ultimate 3: Thousand-Blade Sky Rain.
 */
export function drawQattaraSkyBlades(
  ctx: CanvasRenderingContext2D,
  blades: QattaraSkyBlade[],
  isLowQuality: boolean = false
) {
  for (const b of blades) {
    const ratio = Math.max(0, Math.min(1, b.life / b.maxLife));
    if (ratio <= 0) continue;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.globalAlpha = Math.min(1, ratio * 1.3);

    if (!isLowQuality) {
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 16;
    }

    // Spectral blade body pointing +Y downward
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-3.2, -b.length * 0.65);
    ctx.lineTo(3.2, -b.length * 0.65);
    ctx.lineTo(2.4, b.length * 0.25);
    ctx.lineTo(0, b.length * 0.42);
    ctx.lineTo(-2.4, b.length * 0.25);
    ctx.closePath();
    ctx.fill();

    // Glowing blade core
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -b.length * 0.6);
    ctx.lineTo(0, b.length * 0.34);
    ctx.stroke();

    // Crossguard & hilt
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-7.5, -b.length * 0.68, 15, 3.2);
    ctx.fillStyle = '#9f1239';
    ctx.fillRect(-2, -b.length * 0.86, 4, b.length * 0.18);

    ctx.restore();
  }
}
