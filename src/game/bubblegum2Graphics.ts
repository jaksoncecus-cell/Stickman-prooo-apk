/**
 * Bubblegum 2 ("Ultra-Sticky Stun Menace") procedural Canvas 2D graphics & pure kinematics
 * Distinct visual design: Twin neon pink/cyan space-buns, candy scarf collar, chewing bubble,
 * oozing Sticky Gum Floor Puddles, floating Bubble-Trap Cages, Candy Gumball Swarm,
 * and Colossal Bouncing Mega-Bubble Suffocation Ult!
 */

export interface Bubblegum2TrapShot {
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

export interface Bubblegum2Puddle {
  id: number;
  ownerIsPlayer: boolean;
  x: number;
  y: number;
  width: number;
  life: number; // frames remaining
  maxLife: number;
  triggeredCooldown: number;
}

export interface Bubblegum2StunCage {
  active: boolean;
  targetIsPlayer: boolean;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface Bubblegum2Gumball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  bounces: number;
}

export interface Bubblegum2MegaBubble {
  active: boolean;
  casterIsPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: 'growing' | 'bouncing' | 'popped';
  elapsed: number;
}

export function stepBubblegum2TrapShotState(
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

export function stepBubblegum2PuddleState(
  life: number,
  triggeredCooldown: number,
  ts: number
): { life: number; triggeredCooldown: number; active: boolean } {
  const nextLife = Math.max(0, life - ts);
  const nextCd = Math.max(0, triggeredCooldown - ts);
  return {
    life: nextLife,
    triggeredCooldown: nextCd,
    active: nextLife > 0,
  };
}

export function stepBubblegum2MegaBubbleState(
  x: number,
  vx: number,
  radius: number,
  arenaWidth: number,
  ts: number
): { x: number; vx: number; bounced: boolean } {
  let nextX = x + vx * ts;
  let nextVx = vx;
  let bounced = false;
  const margin = Math.max(90, radius + 30);
  if (nextX < margin) {
    nextX = margin;
    nextVx = Math.abs(vx);
    bounced = true;
  } else if (nextX > arenaWidth - margin) {
    nextX = arenaWidth - margin;
    nextVx = -Math.abs(vx);
    bounced = true;
  }
  return { x: nextX, vx: nextVx, bounced };
}

function drawStarSpark(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fill();
}

/**
 * Distinct Bubblegum 2 Character Gear:
 * - Twin glowing neon-pink & cyan Candy Space-Buns
 * - Candy-swirl scarf/collar & sticky wrist cuffs
 * - Animated chewing bubble puffing near her mouth!
 */
export function drawBubblegum2Gear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  headX: number,
  headY: number,
  dir: number,
  state: string,
  animFrame: number,
  isLowQuality: boolean = false
): void {
  ctx.save();

  const isStunMove =
    state.startsWith('bg2_') ||
    state === 'far_m1_bubblegum2' ||
    state === 'uppercut' ||
    state === 'dash';

  // 1. Candy-Swirl Collar & Flowing Bubble Ribbon Tails behind neck
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 12;
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  const wave = Math.sin(animFrame * 0.16) * 5;
  ctx.beginPath();
  ctx.moveTo(torsoX - dir * 3, torsoY - 2);
  ctx.quadraticCurveTo(torsoX - dir * 18, torsoY + 4 + wave, torsoX - dir * 30, torsoY + 12 - wave * 0.6);
  ctx.stroke();

  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(torsoX - 7, torsoY - 3);
  ctx.lineTo(torsoX + 7, torsoY - 3);
  ctx.stroke();
  ctx.restore();

  // 2. Twin Neon Candy Space-Buns (Front-top & Back-top of head)
  const buns = [
    { x: headX - dir * 13, y: headY - 14, r: 9.5, main: '#f43f5e', rim: '#38bdf8' },
    { x: headX + dir * 4, y: headY - 17, r: 8.2, main: '#ec4899', rim: '#fef08a' },
  ];
  for (const bun of buns) {
    ctx.save();
    if (!isLowQuality) {
      ctx.shadowColor = bun.main;
      ctx.shadowBlur = 11;
    }
    const g = ctx.createRadialGradient(bun.x - 2, bun.y - 2, 1.5, bun.x, bun.y, bun.r);
    g.addColorStop(0, '#fdf2f8');
    g.addColorStop(0.45, bun.main);
    g.addColorStop(1, '#be185d');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bun.x, bun.y, bun.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = bun.rim;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    drawStarSpark(ctx, bun.x + dir * 2, bun.y - 3, 3.2);
    ctx.restore();
  }

  // 3. Expressive Cyan Candy Sunglasses / Visor Eyes + Chewing Bubble
  ctx.save();
  const eyeX = headX + dir * 7;
  const eyeY = headY - 2;
  ctx.fillStyle = '#38bdf8';
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 8;
  }
  ctx.beginPath();
  ctx.roundRect(eyeX - 5, eyeY - 3.5, 11, 5.5, 2.5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(eyeX - 2, eyeY - 2, 4, 1.5);

  // Chewing pink bubble at mouth (grows huge during stun/far moves!)
  const chewScale = isStunMove
    ? 8.5 + Math.sin(animFrame * 0.45) * 2.5
    : 4.5 + Math.abs(Math.sin(animFrame * 0.08)) * 3.5;
  const bubbleX = headX + dir * 16 + dir * (chewScale * 0.45);
  const bubbleY = headY + 4;
  const bg = ctx.createRadialGradient(
    bubbleX - chewScale * 0.3,
    bubbleY - chewScale * 0.3,
    1,
    bubbleX,
    bubbleY,
    chewScale
  );
  bg.addColorStop(0, 'rgba(255, 240, 248, 0.95)');
  bg.addColorStop(0.5, 'rgba(244, 114, 182, 0.78)');
  bg.addColorStop(1, 'rgba(244, 63, 94, 0.92)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(bubbleX, bubbleY, chewScale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // 4. Electric Candy Wrist Spark Ring during stun attacks & ult states
  if (isStunMove) {
    ctx.save();
    ctx.strokeStyle = animFrame % 4 < 2 ? '#38bdf8' : '#f472b6';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(torsoX + dir * 14, torsoY + 12, 7 + Math.sin(animFrame * 0.4) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws oozing Sticky Bubblegum Floor Trap Puddles
 */
export function drawBubblegum2Puddles(
  ctx: CanvasRenderingContext2D,
  puddles: Bubblegum2Puddle[],
  isLowQuality: boolean = false
): void {
  const now = Date.now() * 0.006;
  for (const p of puddles) {
    const fade = Math.min(1, p.life / 45);
    ctx.save();
    ctx.globalAlpha = 0.85 * fade;
    if (!isLowQuality) {
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 16;
    }

    // Outer goo puddle ellipse
    const grad = ctx.createRadialGradient(p.x, p.y - 2, 6, p.x, p.y, p.width * 0.55);
    grad.addColorStop(0, '#f472b6');
    grad.addColorStop(0.6, '#f43f5e');
    grad.addColorStop(1, '#9d174d');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 2, p.width * 0.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Neon rim
    ctx.strokeStyle = '#fbcfe8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Popping sticky bubbles rising on puddle surface
    for (let b = -2; b <= 2; b++) {
      const bx = p.x + b * (p.width * 0.16);
      const bob = Math.abs(Math.sin(now + b * 1.4 + p.id));
      const br = 3 + bob * 4.5;
      ctx.fillStyle = b % 2 === 0 ? '#fce7f3' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(bx, p.y - 5 - bob * 7, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * Draws Far M1 Bubble-Cage Trap Orb projectiles
 */
export function drawBubblegum2TrapShots(
  ctx: CanvasRenderingContext2D,
  shots: Bubblegum2TrapShot[],
  isLowQuality: boolean = false
): void {
  const t = Date.now() * 0.008;
  for (const s of shots) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, s.life / s.maxLife));
    if (!isLowQuality) {
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 18;
    }

    const rx = s.radius * (1 + Math.sin(t * 2) * 0.1);
    const ry = s.radius * (1 - Math.sin(t * 2) * 0.1);
    const grad = ctx.createRadialGradient(s.x - rx * 0.3, s.y - ry * 0.3, 3, s.x, s.y, rx);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.45, 'rgba(244, 114, 182, 0.78)');
    grad.addColorStop(0.85, 'rgba(244, 63, 94, 0.85)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.9)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Electric stun ring around trap orb
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius + 4, t, t + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

/**
 * Draws the annoying Giant Translucent Trap Bubble encasing a stunned opponent
 */
export function drawBubblegum2StunCage(
  ctx: CanvasRenderingContext2D,
  cage: Bubblegum2StunCage,
  isLowQuality: boolean = false
): void {
  if (!cage.active || cage.life <= 0) return;
  const t = Date.now() * 0.01;
  ctx.save();
  ctx.globalAlpha = Math.min(0.92, (cage.life / cage.maxLife) * 1.4);
  if (!isLowQuality) {
    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = 24;
  }

  const rx = cage.radius * (1 + Math.sin(t) * 0.06);
  const ry = cage.radius * (1 - Math.sin(t) * 0.06);
  const grad = ctx.createRadialGradient(cage.x - rx * 0.3, cage.y - ry * 0.3, 8, cage.x, cage.y, rx);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(0.6, 'rgba(244, 114, 182, 0.28)');
  grad.addColorStop(1, 'rgba(244, 63, 94, 0.72)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cage.x, cage.y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fbcfe8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Specular highlight arc
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.ellipse(cage.x - rx * 0.4, cage.y - ry * 0.4, rx * 0.26, ry * 0.14, -Math.PI / 5, 0, Math.PI * 2);
  ctx.fill();

  // Orbiting dizzy stun candy sparks
  for (let i = 0; i < 4; i++) {
    const a = t * 1.3 + (i * Math.PI) / 2;
    const sx = cage.x + Math.cos(a) * (rx + 6);
    const sy = cage.y + Math.sin(a) * (ry * 0.65);
    ctx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#fef08a';
    drawStarSpark(ctx, sx, sy, 6);
  }

  ctx.restore();
}

/**
 * Draws Ult 2 Swarm Candy Gumballs
 */
export function drawBubblegum2Gumballs(
  ctx: CanvasRenderingContext2D,
  balls: Bubblegum2Gumball[],
  isLowQuality: boolean = false
): void {
  for (const b of balls) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, b.life / 25));
    if (!isLowQuality) {
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 12;
    }
    const g = ctx.createRadialGradient(b.x - b.radius * 0.3, b.y - b.radius * 0.3, 1.5, b.x, b.y, b.radius);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, b.color);
    g.addColorStop(1, '#831843');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Draws Ult 3 Colossal Bouncing Mega-Bubble
 */
export function drawBubblegum2MegaBubble(
  ctx: CanvasRenderingContext2D,
  mega: Bubblegum2MegaBubble,
  isLowQuality: boolean = false
): void {
  if (!mega.active || mega.phase === 'popped') return;
  const t = Date.now() * 0.012;
  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 32;
  }

  const rx = mega.radius * (1 + Math.sin(t) * 0.07);
  const ry = mega.radius * (1 - Math.sin(t) * 0.07);

  const grad = ctx.createRadialGradient(mega.x - rx * 0.35, mega.y - ry * 0.35, 12, mega.x, mega.y, rx);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
  grad.addColorStop(0.5, 'rgba(244, 114, 182, 0.35)');
  grad.addColorStop(0.85, 'rgba(244, 63, 94, 0.65)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0.85)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(mega.x, mega.y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Giant glossy shine & rainbow shimmer ring
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.ellipse(mega.x - rx * 0.38, mega.y - ry * 0.38, rx * 0.25, ry * 0.14, -Math.PI / 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(mega.x, mega.y, mega.radius + 10, t, t + Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}
