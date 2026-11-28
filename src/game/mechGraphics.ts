/**
 * Visual graphics, exo-rig gear, Goliath MK-IV Big Robot companion,
 * projectiles (Frag Grenade, Homing Rockets, Carpet Bombs), bomber drone,
 * and explosive machinery VFX for Forge (Heavy Ordnance & Mech Engineer).
 */

export interface MechProjectile {
  id: number;
  type: 'grenade' | 'rocket' | 'bomb';
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  angle: number;
  rotSpeed: number;
  bouncesLeft: number;
  fuseTimer: number;
  life: number;
  maxLife: number;
  trail: Array<{ x: number; y: number }>;
}

export interface MechDroneStrike {
  x: number;
  y: number;
  targetX: number;
  groundY: number;
  dir: number;
  life: number;
  maxLife: number;
  bombsDropped: number;
  bombs: Array<{
    x: number;
    y: number;
    vy: number;
    vx: number;
    exploded: boolean;
    delay: number;
  }>;
}

export interface MechExplosion {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface MechRobotOverdrive {
  x: number;
  y: number;
  targetX: number;
  groundY: number;
  dir: number;
  phase: 'charge' | 'smash' | 'beam' | 'detonate';
  life: number;
  maxLife: number;
  scale: number;
  beamProgress: number;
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
 * Draws the towering Goliath MK-IV Big Robot companion synced behind/with Forge!
 * Drawn in world space (facing dir), with optional overdrive scale & lunge pose.
 */
export function drawBigRobotCompanion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  state: string,
  animFrame: number,
  scale: number = 1.0,
  isLowQuality: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);

  const bob = Math.sin(animFrame * 0.1) * 3;
  const isAttacking =
    state === 'punch_3' ||
    state === 'punch_4' ||
    state === 'uppercut' ||
    state === 'mech_gatling_ult' ||
    state === 'mech_robot_overdrive' ||
    state === 'far_m1_mech';
  const armRaise = state === 'uppercut' ? -1.1 : isAttacking ? -0.45 : Math.sin(animFrame * 0.08) * 0.08;
  const podOpen = state === 'far_m1_mech' || state === 'mech_carpet_bomb' || state === 'mech_gatling_ult';

  // Ground hover/servo shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Thruster glow under boots
  if (!isLowQuality) {
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = isAttacking ? 18 : 8;
  }
  ctx.fillStyle = isAttacking ? '#fef08a' : '#f97316';
  ctx.beginPath();
  ctx.ellipse(-12, -2 + Math.sin(animFrame * 0.4) * 2, 7, 3.5, 0, 0, Math.PI * 2);
  ctx.ellipse(14, -2 + Math.cos(animFrame * 0.4) * 2, 7, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.translate(0, bob);

  // 1. Heavy Hydraulic Mech Legs
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const legX of [-13, 13]) {
    // Upper armored thigh
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(legX, -44);
    ctx.lineTo(legX + (legX < 0 ? -4 : 4), -22);
    ctx.stroke();

    // Knee servo piston
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(legX + (legX < 0 ? -4 : 4), -22, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Heavy armored shin & steel stomp boot
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(legX + (legX < 0 ? -4 : 4), -22);
    ctx.lineTo(legX, -4);
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(legX - 9, -8, 20, 8, 2);
    ctx.fill();
    ctx.stroke();
  }

  // 2. Back Shoulder Rocket Pod (Opens on Far M1 / Ults)
  ctx.save();
  ctx.translate(-22, -96 + (podOpen ? -8 : 0));
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-12, -16, 20, 22, 3);
  ctx.fill();
  ctx.stroke();
  // Missile warhead tips inside pod
  ctx.fillStyle = podOpen ? '#ef4444' : '#64748b';
  for (let m = 0; m < 3; m++) {
    ctx.beginPath();
    ctx.arc(4, -11 + m * 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Hulking Armored Mech Torso Chassis
  const bodyGrad = ctx.createLinearGradient(-26, -104, 26, -42);
  bodyGrad.addColorStop(0, '#475569');
  bodyGrad.addColorStop(0.5, '#1e293b');
  bodyGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-26, -98);
  ctx.lineTo(28, -98);
  ctx.lineTo(22, -46);
  ctx.lineTo(-20, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hazard caution stripes on chest plate edge
  ctx.fillStyle = '#f97316';
  ctx.fillRect(-16, -54, 34, 6);

  // Glowing Cyan Arc-Reactor Chest Core
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = isAttacking ? 22 : 12;
  }
  const corePulse = 1 + Math.sin(animFrame * 0.2) * 0.12;
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(6, -74, 11 * corePulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(6, -74, 5.5 * corePulse, 0, Math.PI * 2);
  ctx.fill();
  // Spinning reactor ring ticks
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const ra = animFrame * 0.08 + (r * Math.PI) / 2;
    ctx.beginPath();
    ctx.arc(6, -74, 13.5, ra, ra + 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Armored Head & Glowing Cyan Visor
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-10, -118, 24, 18, 4);
  ctx.fill();
  ctx.stroke();
  // Antenna fin
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-6, -118);
  ctx.lineTo(-10, -130);
  ctx.stroke();
  // Glowing visor slit
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
  }
  ctx.fillStyle = state === 'mech_robot_overdrive' ? '#ef4444' : '#38bdf8';
  ctx.fillRect(0, -112, 13, 5);
  ctx.shadowBlur = 0;

  // 5. Massive Front Hydraulic Power-Arm & Rotary Arm Cannon
  ctx.save();
  ctx.translate(14, -90);
  ctx.rotate(armRaise);

  // Heavy shoulder pauldron
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-10, -10, 22, 18, 5);
  ctx.fill();
  ctx.stroke();

  // Piston forearm + Siege Fist / Cannon barrel
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(4, -5, 34, 14, 4);
  ctx.fill();
  ctx.stroke();

  // Rotary cannon muzzle / Hydraulic claw knuckles
  ctx.fillStyle = isAttacking ? '#fbbf24' : '#64748b';
  ctx.fillRect(36, -6, 9, 16);
  if (isAttacking) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(47, 2, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Draws Forge's industrial Mech Engineer exo-suit over the stickman skeleton:
 * arc-welding visor helmet, thruster backpack, hydraulic gauntlets, ammo belt, and steel boots.
 */
export function drawMechEngineerGear(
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
  const bRad = (angles.body * Math.PI) / 180;
  const hRad = ((angles.head + angles.body) * Math.PI) / 180;

  // 1. Jetpack Thruster & Ammo Backpack (on back of torso)
  ctx.save();
  ctx.translate(torsoX * 0.72, torsoY * 0.72);
  ctx.rotate(bRad);
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-16, -12, 12, 26, 3);
  ctx.fill();
  ctx.stroke();

  // Thruster exhaust sparks when dashing or moving
  if (state === 'dash' || state === 'run' || state === 'uppercut') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.lineTo(-10, 26 + (animFrame % 5) * 2);
    ctx.lineTo(-6, 14);
    ctx.closePath();
    ctx.fill();
  }

  // Chest tech vest & cyan micro-core
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-6, -10, 14, 22, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
  }
  ctx.beginPath();
  ctx.arc(2, -1, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Utility Grenade & Ammo Belt around waist
  ctx.save();
  ctx.rotate(bRad);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(-9, -8, 18, 4.5);
  // Mini grenade canisters clipped to belt
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(-5, -3, 3.2, 0, Math.PI * 2);
  ctx.arc(4, -3, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Armored Steel Mech-Boots
  const lLeg = getLimbJoints(0, 0, angles.lLeg, 35, 35);
  const rLeg = getLimbJoints(0, 0, angles.rLeg, 35, 35);
  for (const joint of [lLeg, rLeg]) {
    const midX = joint.elbowX + (joint.endX - joint.elbowX) * 0.48;
    const midY = joint.elbowY + (joint.endY - joint.elbowY) * 0.48;
    ctx.save();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(joint.endX, joint.endY);
    ctx.stroke();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(midX - 4, midY);
    ctx.lineTo(midX + 4, midY);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Hydraulic Power Gauntlets + Point-Blank Plasma Blaster on punch_2 / far_m1_mech
  const lArm = getLimbJoints(torsoX, torsoY, angles.lArm, 28, 28);
  const rArm = getLimbJoints(torsoX, torsoY, angles.rArm, 28, 28);
  for (const joint of [lArm, rArm]) {
    const cuffX = joint.elbowX + (joint.endX - joint.elbowX) * 0.65;
    const cuffY = joint.elbowY + (joint.endY - joint.elbowY) * 0.65;
    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cuffX, cuffY);
    ctx.lineTo(joint.endX, joint.endY);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(joint.endX, joint.endY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Arm-mounted Ordnance Blaster when shooting (punch_2, punch_4, far_m1_mech)
  if (state === 'punch_2' || state === 'punch_4' || state === 'far_m1_mech') {
    ctx.save();
    ctx.translate(rArm.endX, rArm.endY);
    ctx.rotate(rArm.a2 - Math.PI * 0.5);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-4, -7, 26, 13, 3);
    ctx.fill();
    ctx.stroke();

    // Barrel tip glow
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(22, -4, 6, 7);
    ctx.restore();
  }

  // 5. Armored Engineer Helmet & Arc-Welder Visor
  ctx.save();
  ctx.translate(hX, hY);
  ctx.rotate(hRad);

  // Outer helmet shell
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -2, 15.5, Math.PI * 0.9, Math.PI * 2.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Orange crest & side comm-earpiece
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.roundRect(-5, -18, 12, 5, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-4, -2, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Glowing cyan tech visor
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
  }
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(2, -7, 13, 6, 2);
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(5, -6, 8, 2);
  ctx.restore();

  ctx.restore();
}

/**
 * Draws spinning Frag Grenades, Homing Rockets, and Proximity Bombs.
 */
export function drawMechProjectile(
  ctx: CanvasRenderingContext2D,
  proj: MechProjectile,
  animFrame: number,
  isLowQuality: boolean = false
) {
  ctx.save();

  // Trail
  if (proj.trail.length > 1) {
    ctx.strokeStyle =
      proj.type === 'rocket'
        ? 'rgba(249, 115, 22, 0.55)'
        : proj.type === 'bomb'
        ? 'rgba(239, 68, 68, 0.45)'
        : 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = proj.type === 'rocket' ? 6 : 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    proj.trail.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
  }

  ctx.translate(proj.x, proj.y);
  ctx.rotate(proj.angle);

  if (proj.type === 'grenade') {
    // High-detail Tactical Frag Grenade with blinking LED fuse
    if (!isLowQuality) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = '#15803d';
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fragmentation grid ridges
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, 2);
    ctx.lineTo(9, 2);
    ctx.moveTo(-8, -3);
    ctx.lineTo(8, -3);
    ctx.moveTo(-8, 7);
    ctx.lineTo(8, 7);
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 14);
    ctx.stroke();

    // Fuse spoon & blinking armed LED
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-4, -14, 8, 5);
    const blinkOn = Math.floor(animFrame * 0.4) % 2 === 0;
    ctx.fillStyle = blinkOn ? '#ef4444' : '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -15, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.type === 'rocket') {
    // Goliath Armor-Piercing Homing Rocket
    if (!isLowQuality) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 16;
    }
    // Exhaust flame cone
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(-28 - (animFrame % 4) * 3, 0);
    ctx.lineTo(-14, 4);
    ctx.closePath();
    ctx.fill();

    // Rocket fuselage
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-14, -5, 22, 10, 2);
    ctx.fill();
    ctx.stroke();

    // Red warhead nose cone
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(8, -5.5);
    ctx.lineTo(19, 0);
    ctx.lineTo(8, 5.5);
    ctx.closePath();
    ctx.fill();

    // Tail stabilizers
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-15, -8, 6, 3);
    ctx.fillRect(-15, 5, 6, 3);
  } else {
    // Proximity Cluster Bomb
    if (!isLowQuality) {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 16;
    }
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = animFrame % 6 < 3 ? '#ef4444' : '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws Ult 2: Aerial Bomber Drone & Dropping Carpet Cluster Bombs.
 */
export function drawMechDroneStrike(
  ctx: CanvasRenderingContext2D,
  strike: MechDroneStrike,
  animFrame: number,
  isLowQuality: boolean = false
) {
  ctx.save();

  // 1. Stealth Bomber Mech-Drone overhead
  ctx.save();
  ctx.translate(strike.x, strike.y);
  ctx.scale(strike.dir, 1);

  if (!isLowQuality) {
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 18;
  }

  // Rotor thruster glow
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(-28, 6, 14 + (animFrame % 3) * 3, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(24, 6, 14 + (animFrame % 3) * 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Drone fuselage
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-14, -14);
  ctx.lineTo(38, -6);
  ctx.lineTo(48, 4);
  ctx.lineTo(-34, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red targeting eye
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(30, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Red laser bomb-zone indicator on floor
  ctx.save();
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.ellipse(strike.targetX, strike.groundY, 80, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 2. Dropping Aerial Carpet Bombs
  for (const b of strike.bombs) {
    if (b.delay > 0 || b.exploded) continue;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (!isLowQuality) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red blinking tip
    ctx.fillStyle = animFrame % 4 < 2 ? '#ef4444' : '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 9, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws fiery radial shrapnel & shockwave explosions from Grenades, Rockets & Bombs.
 */
export function drawMechExplosions(
  ctx: CanvasRenderingContext2D,
  explosions: MechExplosion[],
  isLowQuality: boolean = false
) {
  for (const exp of explosions) {
    const ratio = Math.max(0, exp.life / exp.maxLife);
    if (ratio <= 0) continue;
    ctx.save();
    ctx.globalAlpha = ratio;

    if (!isLowQuality) {
      ctx.shadowColor = exp.color;
      ctx.shadowBlur = 28;
    }

    const r = exp.radius;
    const grad = ctx.createRadialGradient(exp.x, exp.y, 4, exp.x, exp.y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, '#fef08a');
    grad.addColorStop(0.65, exp.color);
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(exp.x, exp.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Shockwave ring
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 5 * ratio;
    ctx.beginPath();
    ctx.arc(exp.x, exp.y, r * 1.15, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Draws Ult 3: Goliath MK-IV Overdrive Beam & Megaton Core Detonation!
 */
export function drawMechOverdriveEffects(
  ctx: CanvasRenderingContext2D,
  overdrive: MechRobotOverdrive,
  animFrame: number,
  isLowQuality: boolean = false
) {
  ctx.save();

  if (overdrive.phase === 'beam') {
    const pulse = Math.sin(animFrame * 0.6) * 8;
    if (!isLowQuality) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 32;
    }
    const startX = overdrive.x + overdrive.dir * 26;
    const startY = overdrive.y - 108;
    const endX = overdrive.targetX;
    const endY = overdrive.groundY - 58;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
    ctx.lineWidth = 34 + pulse;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12 + pulse * 0.35;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }

  ctx.restore();
}
