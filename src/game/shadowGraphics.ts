/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ShadowDagger {
  id: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  life: number;
  maxLife: number;
  hasHit: boolean;
}

export interface ShadowVoidRift {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface ShadowClone {
  x: number;
  y: number;
  dir: number;
  life: number;
  maxLife: number;
  animFrame: number;
}

export function drawShadowGear(
  ctx: CanvasRenderingContext2D,
  torsoX: number,
  torsoY: number,
  headX: number,
  headY: number,
  dir: number,
  state: string,
  animFrame: number
): void {
  ctx.save();

  // 1. Void Purple-Violet Shadow Aura & Glowing Eyes
  const showAura = state === 'dash' || state === 'uppercut' || state.startsWith('shadow_ult') || state === 'far_m1_shadow';
  if (showAura) {
    ctx.save();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 14;
    for (let s = -1; s <= 1; s += 2) {
      const sideX = headX + s * 18;
      const baseY = headY - 6 + Math.sin(animFrame * 0.5 + s) * 2;
      ctx.beginPath();
      ctx.moveTo(sideX, baseY - 5);
      ctx.lineTo(sideX + s * 6, baseY - 12);
      ctx.lineTo(sideX + s * 2, baseY - 16);
      ctx.lineTo(sideX + s * 9, baseY - 22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Obsidian Scarf & Chest Void Core Emblem
  ctx.save();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(torsoX * 0.4 - dir * 4, torsoY * 0.4);
  ctx.lineTo(torsoX * 0.75 + dir * 2, torsoY * 0.75);
  ctx.stroke();

  // Chest Void Crystal emblem
  const chestX = torsoX * 0.6 + dir * 2;
  const chestY = torsoY * 0.6;
  ctx.fillStyle = '#581c87';
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(chestX, chestY - 6);
  ctx.lineTo(chestX + 5, chestY);
  ctx.lineTo(chestX, chestY + 6);
  ctx.lineTo(chestX - 5, chestY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Glowing Violet / Cyan Eyes on Mask
  ctx.save();
  const eyeCenterX = headX + dir * 6;
  const eyeCenterY = headY - 1;
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(eyeCenterX - dir * 4, eyeCenterY + 2);
  ctx.quadraticCurveTo(eyeCenterX + dir * 1, eyeCenterY - 5, eyeCenterX + dir * 7, eyeCenterX - 3);
  ctx.quadraticCurveTo(eyeCenterX + dir * 3, eyeCenterY + 3, eyeCenterX - dir * 4, eyeCenterY + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e879f9';
  ctx.shadowColor = '#d946ef';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(eyeCenterX - dir * 3, eyeCenterY + 1.2);
  ctx.quadraticCurveTo(eyeCenterX + dir * 0.8, eyeCenterY - 3.8, eyeCenterX + dir * 5.5, eyeCenterY - 2);
  ctx.quadraticCurveTo(eyeCenterX + dir * 2.5, eyeCenterY + 2, eyeCenterX - dir * 3, eyeCenterY + 1.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Floating Shadow Dagger in Hand during Ult 2 or Dash
  if (state.includes('eclipse') || state === 'dash') {
    ctx.save();
    ctx.strokeStyle = '#e879f9';
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(torsoX + dir * 20, torsoY + 10);
    ctx.lineTo(torsoX + dir * 35, torsoY + 5);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawShadowDaggers(ctx: CanvasRenderingContext2D, daggers: ShadowDagger[]): void {
  ctx.save();
  daggers.forEach((d) => {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(Math.atan2(d.vy, d.vx));
    ctx.strokeStyle = '#c084fc';
    ctx.fillStyle = '#581c87';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(12, 0);
    ctx.lineTo(6, -4);
    ctx.lineTo(6, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

export function drawShadowVoidRifts(ctx: CanvasRenderingContext2D, rifts: ShadowVoidRift[]): void {
  ctx.save();
  rifts.forEach((r) => {
    ctx.save();
    ctx.translate(r.x, r.y);
    const alpha = Math.max(0, r.life / r.maxLife);
    const scale = 1 + (1 - alpha) * 0.8;
    ctx.scale(scale, scale * 0.45);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = r.color || '#c084fc';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 20;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(0, 0, r.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r.radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  });
  ctx.restore();
}
