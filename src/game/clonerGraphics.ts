/**
 * Visual graphics, holographic armor gear, active autonomous Clones,
 * decoy swap bursts, and 3-Ultimate convergence VFX for Cloner.
 */

export interface ClonerAngles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface ActiveClone {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  state: 'chase' | 'attack' | 'uppercut' | 'vanish';
  animFrame: number;
  life: number;
  maxLife: number;
  attackCooldown: number;
  tint: string;
}

export interface CloneDecoyBurst {
  x: number;
  y: number;
  dir: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface CloneConvergenceVortex {
  centerX: number;
  groundY: number;
  life: number;
  maxLife: number;
  spinAngle: number;
  clones: Array<{
    angle: number;
    dist: number;
    heightOffset: number;
  }>;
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
 * Draws Cloner's emerald-cyan holographic ninja-tech armor,
 * glowing visor headband with trailing ribbons, chest clone core, and dual projector gauntlets.
 */
export function drawClonerGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  angles: ClonerAngles,
  state: string = 'idle',
  animFrame: number = 0,
  isLowQuality: boolean = false
) {
  ctx.save();
  const bRad = (angles.body * Math.PI) / 180;
  const hRad = ((angles.head + angles.body) * Math.PI) / 180;

  // 1. Holographic Projector Spine & Emerald Chest Core
  ctx.save();
  ctx.translate(torsoX * 0.65, torsoY * 0.65);
  ctx.rotate(bRad);

  // Sleek dark-slate chest harness
  ctx.fillStyle = '#064e3b';
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-8, -13, 16, 26, 4);
  ctx.fill();
  ctx.stroke();

  // Glowing Twin-Helix Clone Core
  if (!isLowQuality) {
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 14;
  }
  const pulse = 1 + Math.sin(animFrame * 0.22) * 0.14;
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(0, -1, 4.8 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ecfdf5';
  ctx.beginPath();
  ctx.arc(0, -1, 2.2 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Rotating orbital clone-ring indicator
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, -1, 8.5, 3.6, animFrame * 0.12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 2. Holo-Projector Gauntlets
  const lArm = getLimbJoints(torsoX, torsoY, angles.lArm, 28, 28);
  const rArm = getLimbJoints(torsoX, torsoY, angles.rArm, 28, 28);
  for (const joint of [lArm, rArm]) {
    const cuffX = joint.elbowX + (joint.endX - joint.elbowX) * 0.58;
    const cuffY = joint.elbowY + (joint.endY - joint.elbowY) * 0.58;
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 8;
    }
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cuffX, cuffY);
    ctx.lineTo(joint.endX, joint.endY);
    ctx.stroke();

    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(joint.endX, joint.endY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Holo-Ninja Greaves / Boots
  const lLeg = getLimbJoints(0, 0, angles.lLeg, 35, 35);
  const rLeg = getLimbJoints(0, 0, angles.rLeg, 35, 35);
  for (const joint of [lLeg, rLeg]) {
    const midX = joint.elbowX + (joint.endX - joint.elbowX) * 0.5;
    const midY = joint.elbowY + (joint.endY - joint.elbowY) * 0.5;
    ctx.save();
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(joint.endX, joint.endY);
    ctx.stroke();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(midX - 3, midY);
    ctx.lineTo(midX + 3, midY);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Headband & Trailing Holographic Ribbons + Glowing Emerald Visor
  ctx.save();
  ctx.translate(hX, hY);
  ctx.rotate(hRad);

  // Flowing holo-ribbons behind head
  const wave1 = Math.sin(animFrame * 0.25) * 6;
  const wave2 = Math.cos(animFrame * 0.22) * 7;
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.quadraticCurveTo(-24, -8 + wave1, -38, -2 + wave2);
  ctx.stroke();

  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, -1);
  ctx.quadraticCurveTo(-22, 3 + wave2, -34, 6 + wave1);
  ctx.stroke();

  // Headband wrap
  ctx.fillStyle = '#065f46';
  ctx.fillRect(-14, -9, 28, 6);

  // Glowing cyan-emerald visor eyes
  if (!isLowQuality) {
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 12;
  }
  ctx.fillStyle = state.startsWith('cloner_') ? '#67e8f9' : '#34d399';
  ctx.beginPath();
  ctx.roundRect(2, -7, 13, 5.5, 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(5, -6, 7, 1.8);
  ctx.restore();

  ctx.restore();
}

/**
 * Draws an autonomous holographic Stickman Clone fighting alongside Cloner!
 */
export function drawActiveClone(
  ctx: CanvasRenderingContext2D,
  clone: ActiveClone,
  isLowQuality: boolean = false
) {
  const alpha = Math.min(0.85, Math.max(0.15, (clone.life / clone.maxLife) * 1.3));
  ctx.save();
  ctx.translate(clone.x, clone.y - 72);
  ctx.scale(clone.dir, 1);
  ctx.globalAlpha = alpha;

  const isAttack = clone.state === 'attack' || clone.state === 'uppercut';
  const f = clone.animFrame;
  const bodyDeg = isAttack ? (clone.state === 'uppercut' ? -18 : 38) : 22;
  const bRad = (bodyDeg * Math.PI) / 180;
  const torsoX = Math.sin(bRad) * 52;
  const torsoY = -Math.cos(bRad) * 52;
  const hX = torsoX + Math.sin(bRad) * 18;
  const hY = torsoY - Math.cos(bRad) * 18;

  const lArm: [number, number] = isAttack
    ? [-95, 10]
    : [Math.sin(f * 0.45) * 45, 55];
  const rArm: [number, number] = isAttack
    ? clone.state === 'uppercut'
      ? [-165, 10]
      : [-110, 15]
    : [Math.cos(f * 0.45) * 45, 55];
  const lLeg: [number, number] = [Math.sin(f * 0.45) * 45, -20];
  const rLeg: [number, number] = [Math.sin(f * 0.45 + Math.PI) * 45, -20];

  if (!isLowQuality) {
    ctx.shadowColor = clone.tint;
    ctx.shadowBlur = 16;
  }

  ctx.strokeStyle = clone.tint;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(hX, hY, 13.5, 0, Math.PI * 2);
  ctx.stroke();

  // Visor slash
  ctx.fillStyle = '#ecfdf5';
  ctx.fillRect(hX + 3, hY - 5, 9, 3.5);

  // Torso
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(torsoX, torsoY);
  ctx.stroke();

  // Limbs
  for (const [sx, sy, ang, l1, l2] of [
    [torsoX, torsoY, lArm, 26, 26],
    [torsoX, torsoY, rArm, 26, 26],
    [0, 0, lLeg, 33, 33],
    [0, 0, rLeg, 33, 33],
  ] as Array<[number, number, [number, number], number, number]>) {
    const j = getLimbJoints(sx, sy, ang, l1, l2);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(j.elbowX, j.elbowY);
    ctx.lineTo(j.endX, j.endY);
    ctx.stroke();
  }

  // Holographic scanline flicker bar
  ctx.strokeStyle = 'rgba(236, 253, 245, 0.55)';
  ctx.lineWidth = 1.5;
  const scanY = -((f * 4) % 90);
  ctx.beginPath();
  ctx.moveTo(-18, scanY);
  ctx.lineTo(18, scanY);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws expanding emerald/cyan holographic burst rings when Clones pop or swap!
 */
export function drawCloneDecoyBursts(
  ctx: CanvasRenderingContext2D,
  bursts: CloneDecoyBurst[],
  isLowQuality: boolean = false
) {
  for (const b of bursts) {
    const ratio = Math.max(0, b.life / b.maxLife);
    if (ratio <= 0) continue;
    ctx.save();
    ctx.globalAlpha = ratio;
    if (!isLowQuality) {
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 24;
    }
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 5 * ratio;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 2 * ratio;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draws Ult 3: Hive-Mind Convergence Vortex & Giant Hologram Overlord Silhouette.
 */
export function drawCloneConvergenceVortex(
  ctx: CanvasRenderingContext2D,
  vortex: CloneConvergenceVortex,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, Math.min(1, vortex.life / vortex.maxLife));
  ctx.save();
  ctx.globalAlpha = alpha;

  if (!isLowQuality) {
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 28;
  }

  // Swirling portal ring on floor + overhead nexus
  for (const ringY of [vortex.groundY - 4, vortex.groundY - 190]) {
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(vortex.centerX, ringY, 96, 22, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(vortex.centerX, ringY, 64, 14, vortex.spinAngle, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Orbiting phantom clone silhouettes converging inward
  vortex.clones.forEach((c, idx) => {
    const a = c.angle + vortex.spinAngle;
    const cx = vortex.centerX + Math.cos(a) * c.dist;
    const cy = vortex.groundY - 55 + Math.sin(a) * 20 - c.heightOffset;
    ctx.save();
    ctx.strokeStyle = idx % 2 === 0 ? '#34d399' : '#22d3ee';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 8, 0, Math.PI * 2);
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy + 12);
    ctx.moveTo(cx - 14, cy - 6);
    ctx.lineTo(cx + 14, cy - 6);
    ctx.stroke();
    ctx.restore();
  });

  ctx.restore();
}
