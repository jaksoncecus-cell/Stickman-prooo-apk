/**
 * Visual graphics, orbital physics, and rendering for Light (Luminous Sovereign)
 * Includes:
 * - Orbiting Gravity Planet (with solar flares, orbital ring, micro-satellites, coronal halo)
 * - Light Slice Light Blade on Uppercut with Bone Fracture X-Ray effect
 * - Mini Light Laser Beam from the sky
 * - Hyper-speed Zigzag Photon Trails & Divine Judgement Pillar for Ult 1
 * - 2.8s Cinematic Dual-Hand Solar Celestial Core Beam with rotating rings, spiraling double helices,
 *   launching Gravity Sun Bomb with trail, and Supernova screen shockwave explosion for Ult 2
 */

export interface LightBeamLaser {
  x: number;
  groundY?: number;
  targetX?: number;
  targetY?: number;
  dir?: number;
  life: number;
  maxLife: number;
  beamWidth?: number;
  width?: number;
  hitOpponent?: boolean;
}

export interface BoneFractureEffect {
  x: number;
  y: number;
  dir?: number;
  life: number;
  maxLife: number;
  scale?: number;
}

export interface ZigzagPhotonTrail {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  color?: string;
  width?: number;
}

export interface SolarBeamCast {
  casterX: number;
  casterY: number;
  targetX: number;
  targetY: number;
  life: number;
  maxLife: number;
  durationFrames?: number;
  beamWidth?: number;
  phase: 'beam' | 'planet_throw' | 'explosion';
  helixAngle: number;
  planetThrown: boolean;
  planetPos: { x: number; y: number };
  planetTarget: { x: number; y: number };
  planetRadius: number;
  planetSpeed: number;
  supernovaTimer: number;
  supernovaRadius: number;
  exploded: boolean;
}

/**
 * Draws Light's signature Orbiting Gravity Planet ball circling around his body
 */
export function drawOrbitingGravityPlanet(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  animFrame: number,
  isLowQuality: boolean = false
) {
  ctx.save();

  // Smooth orbital motion
  const orbitSpeed = animFrame * 0.08;
  const radiusX = 36;
  const radiusY = 16;
  const planetX = torsoX + Math.cos(orbitSpeed) * radiusX;
  const planetY = torsoY - 15 + Math.sin(orbitSpeed) * radiusY;
  const planetSize = 9;

  // 1. Orbital Ring Trail with pulsing glow
  ctx.save();
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(torsoX, torsoY - 15, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Secondary glowing angle ring
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(torsoX, torsoY - 15, radiusX + 6, radiusY + 3, 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 2. Planet Outer Glow
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 18;
  }

  // Coronal corona atmosphere
  const grad = ctx.createRadialGradient(planetX, planetY, 2, planetX, planetY, planetSize + 8);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, '#fef08a');
  grad.addColorStop(0.7, '#f59e0b');
  grad.addColorStop(1, 'rgba(245, 158, 11, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(planetX, planetY, planetSize + 8, 0, Math.PI * 2);
  ctx.fill();

  // Solid Core Planet
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(planetX, planetY, planetSize - 2, 0, Math.PI * 2);
  ctx.fill();

  // Orbital Flares & Micro Satellites
  for (let p = 0; p < 4; p++) {
    const fAngle = orbitSpeed * 2.5 + (p * Math.PI * 2) / 4;
    const fx = planetX + Math.cos(fAngle) * (planetSize + 5);
    const fy = planetY + Math.sin(fAngle) * (planetSize + 5);
    ctx.fillStyle = p % 2 === 0 ? '#ffffff' : '#fef08a';
    ctx.beginPath();
    ctx.arc(fx, fy, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Draws the Enchanted Solar Sovereign full body radiance:
 * Blinding golden solar coronal aura, triple orbiting celestial plasma spheres,
 * solar corona crown above head, and ambient photon ember bursts!
 */
export function drawEnchantedSolarAura(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  hX: number,
  hY: number,
  frame: number,
  isLowQuality: boolean = false
) {
  ctx.save();

  // 1. Solar Corona Crown above head
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 24;
  }
  const crownY = hY - 18;
  const crownPulse = Math.sin(frame * 0.2) * 3;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(hX - 16, crownY + 2);
  ctx.lineTo(hX - 10, crownY - 8 - crownPulse);
  ctx.lineTo(hX - 4, crownY);
  ctx.lineTo(hX, crownY - 14 - crownPulse * 1.5);
  ctx.lineTo(hX + 4, crownY);
  ctx.lineTo(hX + 10, crownY - 8 - crownPulse);
  ctx.lineTo(hX + 16, crownY + 2);
  ctx.stroke();

  // Crown Golden Core Glow
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // 2. Full Body Radiant Solar Halo & Corona Rays
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 30;
  }

  // Pulsing body halo gradient
  const haloR = 48 + Math.sin(frame * 0.15) * 6;
  const bodyGrad = ctx.createRadialGradient(torsoX, torsoY - 10, 8, torsoX, torsoY - 10, haloR);
  bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
  bodyGrad.addColorStop(0.4, 'rgba(254, 240, 138, 0.35)');
  bodyGrad.addColorStop(0.8, 'rgba(245, 158, 11, 0.15)');
  bodyGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(torsoX, torsoY - 10, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Radiant Solar Rays shooting outwards
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.5)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 8; i++) {
    const rayAngle = (frame * 0.04) + (i * Math.PI * 2) / 8;
    const rayLen = haloR + 12 + Math.sin(frame * 0.3 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(torsoX + Math.cos(rayAngle) * 22, torsoY - 10 + Math.sin(rayAngle) * 22);
    ctx.lineTo(torsoX + Math.cos(rayAngle) * rayLen, torsoY - 10 + Math.sin(rayAngle) * rayLen);
    ctx.stroke();
  }

  // 3. Triple Orbiting Celestial Spheres in high-speed triangulation
  for (let s = 0; s < 3; s++) {
    const sAngle = (frame * 0.12) + (s * Math.PI * 2) / 3;
    const sx = torsoX + Math.cos(sAngle) * 44;
    const sy = torsoY - 12 + Math.sin(sAngle) * 20;

    // Glowing sphere
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Draws the giant Enchanted Solar Greatsword held by Light in Enchanted Sovereign mode!
 */
export function drawEnchantedLightBlade(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  angle: number,
  isSwinging: boolean,
  animTime: number,
  isUpper: boolean = false,
  isLowQuality: boolean = false
) {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(angle);

  const bladeLen = 92;
  const bladeW = 18;

  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = isSwinging ? 35 : 22;
  }

  // 1. Sweeping Solar Crescent Wave when swinging
  if (isSwinging) {
    ctx.save();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, bladeLen + 15, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, bladeLen + 15, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Solar Hilt & Crossguard
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-6, -7, 12, 14);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  // Crossguard wings
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.lineTo(16, 4);
  ctx.stroke();

  // 3. Outer Radiant Golden Blade Body
  const bladeGrad = ctx.createLinearGradient(0, 0, 0, -bladeLen);
  bladeGrad.addColorStop(0, '#f59e0b');
  bladeGrad.addColorStop(0.3, '#facc15');
  bladeGrad.addColorStop(0.8, '#fef08a');
  bladeGrad.addColorStop(1, '#ffffff');

  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(-bladeW / 2, 0);
  ctx.lineTo(-bladeW / 2 + 2, -bladeLen * 0.85);
  ctx.lineTo(0, -bladeLen);
  ctx.lineTo(bladeW / 2 - 2, -bladeLen * 0.85);
  ctx.lineTo(bladeW / 2, 0);
  ctx.closePath();
  ctx.fill();

  // 4. Pure White Blinding Core Laser Spine
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, -bladeLen + 4);
  ctx.stroke();

  // 5. Pulsing Solar Glyphs along blade
  ctx.fillStyle = '#ffffff';
  for (let g = 0; g < 3; g++) {
    const gy = -18 - g * 22 + Math.sin(animTime * 2 + g) * 2;
    ctx.beginPath();
    ctx.arc(0, gy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws the sweeping Light Slice Blade arc on Light's Uppercut!
 */
export function drawLightBladeArc(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  dir: number,
  animFrame: number,
  isLowQuality: boolean = false
) {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.scale(dir, 1);

  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 24;
  }

  const pulse = Math.sin(animFrame * 0.4) * 3;
  // Outer golden light crescent
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-10, 6, 42 + pulse, -Math.PI * 0.55, Math.PI * 0.25);
  ctx.stroke();

  // Mid pale-gold blade edge
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-10, 6, 44 + pulse, -Math.PI * 0.55, Math.PI * 0.25);
  ctx.stroke();

  // Blinding white razor core
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-10, 6, 46 + pulse, -Math.PI * 0.52, Math.PI * 0.22);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the bone-fracturing X-Ray light flash effect when Light's Uppercut connects!
 */
export function drawBoneFractureEffect(
  ctx: CanvasRenderingContext2D,
  effect: BoneFractureEffect,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, effect.life / effect.maxLife);
  const scale = effect.scale || 1.0;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(effect.x, effect.y);
  ctx.scale(scale, scale);

  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 26;
  }

  // Radiating Fracture Lines / Skeleton Crackle
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();

  // Spine fracture line
  ctx.moveTo(0, -70);
  ctx.lineTo(0, -20);
  // Ribcage fractures
  ctx.moveTo(-15, -60);
  ctx.lineTo(15, -50);
  ctx.moveTo(-18, -45);
  ctx.lineTo(18, -35);
  // Skull cracks
  ctx.moveTo(-8, -85);
  ctx.lineTo(0, -95);
  ctx.lineTo(8, -85);
  ctx.stroke();

  // Blinding white core cracks
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -70);
  ctx.lineTo(0, -20);
  ctx.moveTo(-15, -60);
  ctx.lineTo(15, -50);
  ctx.stroke();

  // Shockwave ring
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.lineWidth = 4 * (1 - alpha);
  ctx.beginPath();
  ctx.arc(0, -50, (1 - alpha) * 90, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the Far M1 Mini Light Beam laser summoned from the sky
 */
export function drawMiniLightBeam(
  ctx: CanvasRenderingContext2D,
  laser: LightBeamLaser,
  isLowQuality: boolean = false
) {
  const alpha = Math.max(0, laser.life / laser.maxLife);
  ctx.save();
  ctx.globalAlpha = alpha;

  const topY = -1000;
  const targetX = laser.targetX ?? laser.x;
  const targetY = laser.targetY ?? laser.groundY ?? 500;
  const width = laser.beamWidth ?? laser.width ?? 50;

  const startX = targetX;
  const endX = targetX;
  const startY = topY;
  const endY = targetY;

  // Outer yellow/amber laser column
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = width * alpha;
  if (!isLowQuality) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 28;
  }
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  // Inner blinding white core beam
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = (width * 0.4) * alpha;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  // Ground Impact Light Crater Ring
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(targetX, targetY, width * 1.2 * alpha, width * 0.4 * alpha, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws Zigzag Dash Photon Trails connecting teleport jump points for Ult 1
 */
export function drawZigzagPhotonTrails(
  ctx: CanvasRenderingContext2D,
  trails: ZigzagPhotonTrail[],
  isLowQuality: boolean = false
) {
  trails.forEach((trail) => {
    const alpha = Math.max(0, trail.life / trail.maxLife);
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 18;
    }

    // Outer amber streak
    ctx.strokeStyle = trail.color || '#facc15';
    ctx.lineWidth = (trail.width || 8) * alpha;
    ctx.beginPath();
    ctx.moveTo(trail.x1, trail.y1);
    ctx.lineTo(trail.x2, trail.y2);
    ctx.stroke();

    // Core white laser line
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, (trail.width || 8) * 0.35 * alpha);
    ctx.beginPath();
    ctx.moveTo(trail.x1, trail.y1);
    ctx.lineTo(trail.x2, trail.y2);
    ctx.stroke();

    ctx.restore();
  });
}

/**
 * Draws the polished Solar Celestial Judgment Beam & Gravity Sun Bomb Supernova (Ult 2)
 */
export function drawSolarCelestialBeam(
  ctx: CanvasRenderingContext2D,
  cast: SolarBeamCast,
  heightArg: number | boolean = 600,
  isLowQualityArg: boolean = false
) {
  const h = typeof heightArg === 'number' ? heightArg : 600;
  const isLowQuality = typeof heightArg === 'boolean' ? heightArg : isLowQualityArg;
  const alpha = Math.max(0, Math.min(1, cast.life / cast.maxLife));
  ctx.save();
  ctx.globalAlpha = alpha;

  const skyCenterX = cast.targetX;
  const topY = -h * 2;
  const groundY = cast.targetY;

  // 1. Double Celestial Helices spiraling downward around the beam
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#fef08a';
    ctx.shadowBlur = 24;
  }

  // Helix 1 (Golden Solar)
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  for (let y = topY; y < groundY; y += 18) {
    const helixX = skyCenterX + Math.sin((y * 0.018) + cast.helixAngle) * 55;
    if (y === topY) ctx.moveTo(helixX, y);
    else ctx.lineTo(helixX, y);
  }
  ctx.stroke();

  // Helix 2 (Azure Celestial Counter-Helix)
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let y = topY; y < groundY; y += 18) {
    const helixX = skyCenterX + Math.sin((y * 0.018) + cast.helixAngle + Math.PI) * 55;
    if (y === topY) ctx.moveTo(helixX, y);
    else ctx.lineTo(helixX, y);
  }
  ctx.stroke();
  ctx.restore();

  // 2. Colossal Central Solar Judgment Pillar
  // Beam dynamically pulses in width with celestial power
  const pulseFactor = 0.85 + Math.sin(cast.helixAngle * 3) * 0.15;
  const baseWidth = (cast.beamWidth || 110) * pulseFactor * alpha;

  // Outer Solar Flare Corona
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 50;
  }
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = baseWidth * 1.3;
  ctx.beginPath();
  ctx.moveTo(skyCenterX, topY);
  ctx.lineTo(skyCenterX, groundY);
  ctx.stroke();

  // Radiant Gold Mid-Layer
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = baseWidth * 0.75;
  ctx.beginPath();
  ctx.moveTo(skyCenterX, topY);
  ctx.lineTo(skyCenterX, groundY);
  ctx.stroke();

  // Pure Blinding White Core
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = baseWidth * 0.35;
  ctx.beginPath();
  ctx.moveTo(skyCenterX, topY);
  ctx.lineTo(skyCenterX, groundY);
  ctx.stroke();
  ctx.restore();

  // Horizontal rotating celestial light rings along beam
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 2.5;
  for (let r = 0; r < 4; r++) {
    const ringY = groundY - 80 - r * 110 + (Math.sin(cast.helixAngle * 2 + r) * 15);
    const ringW = baseWidth * 1.1 + Math.sin(cast.helixAngle * 3 + r) * 20;
    ctx.beginPath();
    ctx.ellipse(skyCenterX, ringY, ringW, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Ground Seismic Light Field & Crater
  ctx.save();
  const gradGround = ctx.createRadialGradient(skyCenterX, groundY - 10, 5, skyCenterX, groundY - 10, baseWidth * 1.6);
  gradGround.addColorStop(0, '#ffffff');
  gradGround.addColorStop(0.4, '#fef08a');
  gradGround.addColorStop(0.8, '#f59e0b');
  gradGround.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = gradGround;
  ctx.beginPath();
  ctx.ellipse(skyCenterX, groundY - 5, baseWidth * 1.6, baseWidth * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Gravity Sun Bomb Throw & Supernova Explosion Phase
  if (cast.planetThrown) {
    const pX = cast.planetPos.x;
    const pY = cast.planetPos.y;
    const pRadius = cast.planetRadius || 30;

    // Glowing comet trail behind the hurled Gravity Sun
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 40;
    }

    // Outer plasma corona
    const sunGrad = ctx.createRadialGradient(pX, pY, 4, pX, pY, pRadius * 1.8);
    sunGrad.addColorStop(0, '#ffffff');
    sunGrad.addColorStop(0.3, '#fef08a');
    sunGrad.addColorStop(0.65, '#f59e0b');
    sunGrad.addColorStop(0.9, '#ef4444');
    sunGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');

    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(pX, pY, pRadius * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Solid core sun
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pX, pY, pRadius, 0, Math.PI * 2);
    ctx.fill();

    // Revolving solar flare rings around the hurled Sun
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(pX, pY, pRadius * 1.6, pRadius * 0.7, cast.helixAngle * 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(pX, pY, pRadius * 1.4, pRadius * 0.5, -cast.helixAngle * 3.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Supernova Explosion Shockwave
  if (cast.exploded && cast.supernovaRadius > 0) {
    ctx.save();
    const expAlpha = Math.max(0, 1 - cast.supernovaRadius / 380);
    ctx.globalAlpha = expAlpha;

    if (!isLowQuality) {
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 45;
    }

    // Expanding Supernova Shockwave Rings
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9 * expAlpha;
    ctx.beginPath();
    ctx.arc(cast.targetX, cast.targetY - 50, cast.supernovaRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 14 * expAlpha;
    ctx.beginPath();
    ctx.arc(cast.targetX, cast.targetY - 50, cast.supernovaRadius * 0.85, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 18 * expAlpha;
    ctx.beginPath();
    ctx.arc(cast.targetX, cast.targetY - 50, cast.supernovaRadius * 0.65, 0, Math.PI * 2);
    ctx.stroke();

    // Starburst cross flares
    const flareLen = cast.supernovaRadius * 1.4;
    ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.9 * expAlpha) + ')';
    ctx.lineWidth = 5 * expAlpha;
    ctx.beginPath();
    ctx.moveTo(cast.targetX - flareLen, cast.targetY - 50);
    ctx.lineTo(cast.targetX + flareLen, cast.targetY - 50);
    ctx.moveTo(cast.targetX, cast.targetY - 50 - flareLen);
    ctx.lineTo(cast.targetX, cast.targetY - 50 + flareLen);
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
}
