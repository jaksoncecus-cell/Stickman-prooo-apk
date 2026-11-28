/**
 * Custom full-body Iron-Spider Tentacle Sovereign rendering engine,
 * articulated 6-waldo attack choreography, Smart-Body back-attack limb targeting,
 * autonomous Suit AI Micro-Missile system, wall-crawl math, and 5-Ultimate VFX
 * for TENTACLE MAN 2 (`tentacle2`).
 */

import {
  TENTACLE2_AI_LOCK_TELEGRAPH_FRAMES,
  TENTACLE2_AI_MISSILE_CYCLE_FRAMES,
  TENTACLE2_AI_MISSILE_INITIAL_FRAMES,
} from './combatRules';

export const TENTACLE2_SCALE = 1.12;
export const TENTACLE2_MAX_WALL_CRAWL_LIFT = 26;

export interface Tentacle2Angles {
  head: number;
  body: number;
  lArm: [number, number];
  rArm: [number, number];
  lLeg: [number, number];
  rLeg: [number, number];
}

export interface Tentacle2WallCrawlState {
  crawlAmount: number; // 0..1
  wallSide: -1 | 0 | 1; // -1 = left wall, 1 = right wall, 0 = none
  liftY: number; // 0..TENTACLE2_MAX_WALL_CRAWL_LIFT (kept low so always attackable)
  leanDeg: number; // slight lean onto wall
}

export interface Tentacle2SmartStrikePose {
  relX: number; // relative to attacker in facing space (< 0 = behind attacker)
  relY: number; // relative to attacker floor baseline (usually ~ -64)
  timer: number;
  maxTimer: number;
  isUppercut?: boolean;
}

export interface Tentacle2SuitAiState {
  cooldownFrames: number;
  lockTargetX: number;
  lockTargetY: number;
  phase: 'charging' | 'locking' | 'firing';
  salvoCount: number;
  hatchOpen: number; // 0..1 animation state for dorsal missile pods
}

export interface Tentacle2AutoMissile {
  id: number;
  owner: 'p1' | 'p2';
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  armingFrames: number;
  life: number;
  maxLife: number;
  trail: { x: number; y: number }[];
}

export interface Tentacle2LimbTarget {
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  heavyFistScale: number;
  bladeTip: boolean;
  spearTip?: boolean;
  accentGold?: boolean;
  smartLockGlow?: boolean;
}

export interface Tentacle2SliceArc {
  id: number;
  x: number;
  y: number;
  angle: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
  coreColor: string;
}

export interface Tentacle2DynamicStar {
  id: number;
  x: number;
  y: number;
  size: number;
  maxSize: number;
  points: number;
  rotation: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
  color: string;
  coreColor: string;
  label?: string;
}

export interface Tentacle2WebMatrix {
  owner: 'p1' | 'p2';
  centerX: number;
  centerY: number;
  radius: number;
  rotation: number;
  pulse: number;
  life: number;
  maxLife: number;
}

export interface Tentacle2SwarmDome {
  owner: 'p1' | 'p2';
  centerX: number;
  centerY: number;
  floorY: number;
  radius: number;
  rotation: number;
  collapsing: boolean;
  collapseProgress: number;
  life: number;
  maxLife: number;
}

export function createInitialTentacle2SuitAiState(): Tentacle2SuitAiState {
  return {
    cooldownFrames: TENTACLE2_AI_MISSILE_INITIAL_FRAMES,
    lockTargetX: 0,
    lockTargetY: 0,
    phase: 'charging',
    salvoCount: 2,
    hatchOpen: 0,
  };
}

/**
 * Steps Tentacle Man 2's built-in autonomous Suit AI system.
 * Periodically acquires an optical target lock and launches homing micro-missiles from his dorsal shoulder pods.
 */
export function stepTentacle2SuitAi(
  aiState: Tentacle2SuitAiState,
  params: {
    isOwnerKO: boolean;
    isOwnerStunned: boolean;
    isOppKO: boolean;
    ownerX: number;
    ownerY: number;
    oppX: number;
    oppY: number;
    oppIsAirborne: boolean;
    ts: number;
  }
): {
  nextState: Tentacle2SuitAiState;
  fireSalvo: boolean;
  salvoCount: number;
} {
  if (params.isOwnerKO || params.isOppKO) {
    return {
      nextState: {
        ...aiState,
        phase: 'charging',
        hatchOpen: Math.max(0, aiState.hatchOpen - 0.1 * params.ts),
      },
      fireSalvo: false,
      salvoCount: 0,
    };
  }

  const pauseCountdown = params.isOwnerStunned;
  const nextCooldown = pauseCountdown
    ? aiState.cooldownFrames
    : Math.max(0, aiState.cooldownFrames - params.ts);

  const absDist = Math.abs(params.oppX - params.ownerX);
  const salvoCount = params.oppIsAirborne || absDist > 260 ? 3 : 2;
  const lockX = params.oppX;
  const lockY = params.oppY - 62;

  if (!pauseCountdown && nextCooldown <= 0) {
    return {
      nextState: {
        cooldownFrames: TENTACLE2_AI_MISSILE_CYCLE_FRAMES,
        lockTargetX: lockX,
        lockTargetY: lockY,
        phase: 'firing',
        salvoCount,
        hatchOpen: 1,
      },
      fireSalvo: true,
      salvoCount,
    };
  }

  const isLocking = nextCooldown <= TENTACLE2_AI_LOCK_TELEGRAPH_FRAMES;
  const targetHatch = isLocking ? 1 : 0;
  const nextHatch =
    aiState.hatchOpen + (targetHatch - aiState.hatchOpen) * Math.min(1, 0.22 * params.ts);

  return {
    nextState: {
      cooldownFrames: nextCooldown,
      lockTargetX: lockX,
      lockTargetY: lockY,
      phase: isLocking ? 'locking' : 'charging',
      salvoCount,
      hatchOpen: nextHatch < 0.02 ? 0 : nextHatch,
    },
    fireSalvo: false,
    salvoCount: 0,
  };
}

/**
 * Steps Tentacle Man 2's autonomous homing micro-missiles.
 */
export function stepTentacle2Missiles(
  missiles: Tentacle2AutoMissile[],
  oppX: number,
  oppY: number,
  oppIsKO: boolean,
  oppInvulnerable: boolean,
  floorY: number,
  arenaWidth: number,
  ts: number
): {
  missiles: Tentacle2AutoMissile[];
  hits: { missile: Tentacle2AutoMissile; impactX: number; impactY: number }[];
  floorImpacts: { x: number; y: number }[];
} {
  const remaining: Tentacle2AutoMissile[] = [];
  const hits: { missile: Tentacle2AutoMissile; impactX: number; impactY: number }[] = [];
  const floorImpacts: { x: number; y: number }[] = [];

  for (const m of missiles) {
    const nextLife = m.life - ts;
    if (nextLife <= 0) continue;

    const nextArming = Math.max(0, m.armingFrames - ts);
    let vx = m.vx;
    let vy = m.vy;

    if (nextArming > 0) {
      // Initial pod ejection upward arc before thruster ignition
      vy += 0.22 * ts;
      vx *= Math.pow(0.96, ts);
    } else if (!oppIsKO) {
      const targetX = oppX;
      const targetY = oppY - 58;
      const desiredAngle = Math.atan2(targetY - m.y, targetX - m.x);
      const curAngle = Math.atan2(vy, vx);
      let diff = desiredAngle - curAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const maxTurn = 0.16 * ts;
      const nextAngle = curAngle + Math.max(-maxTurn, Math.min(maxTurn, diff));
      const speed = Math.min(15.2, Math.hypot(vx, vy) + 0.9 * ts);
      vx = Math.cos(nextAngle) * speed;
      vy = Math.sin(nextAngle) * speed;
    }

    const nextX = m.x + vx * ts;
    const nextY = m.y + vy * ts;
    const nextAngle = Math.atan2(vy, vx);
    const nextTrail = [...m.trail, { x: m.x, y: m.y }].slice(-8);

    const updated: Tentacle2AutoMissile = {
      ...m,
      x: nextX,
      y: nextY,
      vx,
      vy,
      angle: nextAngle,
      armingFrames: nextArming,
      life: nextLife,
      trail: nextTrail,
    };

    // Hit detection against target torso
    const distToOpp = Math.hypot(nextX - oppX, nextY - (oppY - 58));
    if (!oppIsKO && !oppInvulnerable && distToOpp < 38) {
      hits.push({ missile: updated, impactX: nextX, impactY: nextY });
      continue;
    }

    // Floor or far boundary detonate
    if (nextY >= floorY - 4 || nextX < 18 || nextX > arenaWidth - 18) {
      floorImpacts.push({ x: nextX, y: Math.min(floorY - 4, nextY) });
      continue;
    }

    remaining.push(updated);
  }

  return { missiles: remaining, hits, floorImpacts };
}

/**
 * Computes partial wall-crawl state when Tentacle Man 2 walks into or idles against an arena wall.
 * Strictly capped at TENTACLE2_MAX_WALL_CRAWL_LIFT (26px) so he leans partially onto the wall
 * with upper limbs climbing while remaining completely targetable & hit-confirmable by all fighters.
 */
export function computeTentacle2WallCrawl(
  posX: number,
  arenaWidth: number,
  wallMargin: number,
  state: string,
  moveIntentDir: -1 | 0 | 1,
  currentCrawl: number
): Tentacle2WallCrawlState {
  const disallowedStates = [
    'hit_1',
    'hit_2',
    'hit_3',
    'hit_launch',
    'roll',
    'getup',
    'stunned',
    'wall_slide',
    'wall_slam',
    'KO',
    'dash',
  ];
  const isBusyUlt = state.startsWith('tentacle2_');
  if (disallowedStates.includes(state) || isBusyUlt) {
    return { crawlAmount: 0, wallSide: 0, liftY: 0, leanDeg: 0 };
  }

  const distLeft = Math.max(0, posX - wallMargin);
  const distRight = Math.max(0, arenaWidth - wallMargin - posX);
  const nearLeft = distLeft <= 28;
  const nearRight = distRight <= 28;

  let wallSide: -1 | 0 | 1 = 0;
  if (nearLeft && (!nearRight || distLeft <= distRight)) {
    wallSide = -1;
  } else if (nearRight) {
    wallSide = 1;
  }

  const pushingIntoWall =
    (wallSide === -1 && (moveIntentDir === -1 || (state === 'idle' && distLeft <= 12))) ||
    (wallSide === 1 && (moveIntentDir === 1 || (state === 'idle' && distRight <= 12)));

  const targetCrawl = wallSide !== 0 && pushingIntoWall ? 1 : 0;
  const rate = targetCrawl > currentCrawl ? 0.14 : 0.22;
  const nextCrawl = Math.max(0, Math.min(1, currentCrawl + (targetCrawl - currentCrawl) * rate));
  const cleanCrawl = nextCrawl < 0.02 ? 0 : nextCrawl;

  return {
    crawlAmount: cleanCrawl,
    wallSide: cleanCrawl > 0 ? wallSide : 0,
    liftY: cleanCrawl * TENTACLE2_MAX_WALL_CRAWL_LIFT,
    leanDeg: cleanCrawl * 13,
  };
}

export function computeTentacle2WalkPoint(
  tentacleIndex: number,
  animFrame: number,
  state: string,
  wallCrawlAmount: number = 0,
  facingTowardWall: boolean = false
): { footX: number; footY: number; midX: number; midY: number } {
  const side = tentacleIndex % 2 === 0 ? -1 : 1;
  const pairIndex = Math.floor(tentacleIndex / 2); // 0 = inner stilt pair, 1 = outer stilt pair
  const baseSpread = pairIndex === 0 ? 44 : 74;

  // Partial wall-crawl: 2 limbs climb partway onto the wall pillar while 2 stay planted low near floor
  if (wallCrawlAmount > 0.05 && (state === 'idle' || state === 'run')) {
    const wallX = facingTowardWall ? 10 : -10;
    const inboardDir = facingTowardWall ? -1 : 1;
    const isClimbingLimb = tentacleIndex === 1 || tentacleIndex === 2;
    const stepWave = Math.sin(animFrame * 0.16 + tentacleIndex * 1.7);
    if (isClimbingLimb) {
      const climbY = -74 - pairIndex * 30 + stepWave * 9;
      const normalX = side * baseSpread;
      const normalY = 0;
      const footX = normalX + (wallX - normalX) * wallCrawlAmount;
      const footY = normalY + (climbY - normalY) * wallCrawlAmount;
      return {
        footX,
        footY,
        midX: footX * 0.65 + inboardDir * 16 * wallCrawlAmount,
        midY: -136 - pairIndex * 16 + stepWave * 5,
      };
    } else {
      const lowY = -4 - pairIndex * 8 + Math.max(0, stepWave) * 6;
      const lowX = inboardDir * (26 + pairIndex * 24) + side * 12;
      return {
        footX: side * baseSpread + (lowX - side * baseSpread) * wallCrawlAmount,
        footY: lowY * wallCrawlAmount,
        midX:
          inboardDir * (38 + pairIndex * 18) * wallCrawlAmount +
          side * baseSpread * (1 - wallCrawlAmount),
        midY: -116 - pairIndex * 14,
      };
    }
  }

  if (state === 'dash') {
    const skitter = Math.sin(animFrame * 0.48 + tentacleIndex * 1.45) * 19;
    const footX = -32 + side * (baseSpread * 0.74) + skitter * 0.45;
    const footY = -4 - (pairIndex * 8 + Math.max(0, Math.sin(animFrame * 0.48 + tentacleIndex)) * 12);
    return {
      footX,
      footY,
      midX: footX * 0.84 - 24,
      midY: -128 - pairIndex * 12,
    };
  }

  if (state === 'run') {
    const phase = animFrame * 0.25 + tentacleIndex * 1.55;
    const strideX = Math.cos(phase) * (pairIndex === 0 ? 30 : 36);
    const liftY = Math.max(0, Math.sin(phase)) * 22;
    const footX = side * baseSpread + strideX;
    const footY = -liftY;
    return {
      footX,
      footY,
      midX: side * (baseSpread * 1.08) + strideX * 0.35,
      midY: -128 - pairIndex * 14 - liftY * 0.6,
    };
  }

  // Deliberate combat stance bracing during specific attacks
  if (state === 'punch_3' && pairIndex === 1) {
    // Outer front/rear stilts lift slightly to clamp inward during 4-limb scissor
    const t = Math.min(1, animFrame / 6);
    const lift = Math.sin(t * Math.PI) * 32;
    const reach = side > 0 ? 92 : -58;
    return {
      footX: reach,
      footY: -lift,
      midX: side * 78,
      midY: -140,
    };
  }

  if (state === 'punch_5') {
    // Deep planted siege-ram anchor stance
    const lunge = animFrame < 5 ? -10 : 18;
    return {
      footX: side * (baseSpread + 24) + lunge * 0.4,
      footY: 0,
      midX: side * (baseSpread * 1.15) - 10,
      midY: -118 - pairIndex * 16,
    };
  }

  if (state === 'uppercut') {
    // Low coiled crouch on frame 0-3, explosive tall stilt extension afterward
    const spring = Math.min(1, animFrame / 5);
    return {
      footX: side * (baseSpread + 12),
      footY: 0,
      midX: side * (baseSpread * 1.08),
      midY: -112 - spring * 24 - pairIndex * 14,
    };
  }

  const sway = Math.sin(animFrame * 0.08 + tentacleIndex * 1.3) * 4;
  const braceExtra =
    state.startsWith('punch') ||
    state.startsWith('tentacle2_') ||
    state === 'far_m1_tentacle2'
      ? 14
      : 0;
  const footX = side * (baseSpread + braceExtra) + sway;
  return {
    footX,
    footY: 0,
    midX: side * (baseSpread * 1.1 + braceExtra * 0.68) + sway * 1.1,
    midY: -128 - pairIndex * 16 + Math.cos(animFrame * 0.09 + tentacleIndex) * 3.5,
  };
}

/**
 * Pure, choreographed attack-pose solver for Tentacle Man 2's 2 upper combat waldos.
 * Every move has explicit Windup -> Strike -> Follow-through curves (zero random sine spam),
 * plus Smart-Body back-attack limb targeting when attacking an enemy behind his back.
 */
export function computeTentacle2AttackLimbs(
  state: string,
  animFrame: number,
  smartStrike: Tentacle2SmartStrikePose | null = null
): [Tentacle2LimbTarget, Tentacle2LimbTarget] {
  const f = animFrame;

  const computeForwardPair = (): [Tentacle2LimbTarget, Tentacle2LimbTarget] => {
    // Ult 1: The Billy Bounce
    if (state === 'tentacle2_ult1_billy_bounce') {
      if (f >= 26 && f < 58) {
        const windup = f < 40;
        const slamT = windup ? 0 : Math.min(1, (f - 40) / 10);
        return [
          {
            cx: windup ? -26 : 64,
            cy: windup ? -212 : -154 + slamT * 24,
            x1: windup ? 14 : 78,
            y1: windup ? -220 : -14,
            heavyFistScale: 2.2,
            bladeTip: false,
            accentGold: true,
          },
          {
            cx: -20,
            cy: -148,
            x1: -44,
            y1: -112,
            heavyFistScale: 1.25,
            bladeTip: false,
          },
        ];
      }
      if (f >= 58) {
        const sliceSweep = Math.sin((f - 58) * 0.16) * 38;
        return [
          {
            cx: 48,
            cy: -152,
            x1: 94 + sliceSweep,
            y1: -24 + Math.cos((f - 58) * 0.16) * 16,
            heavyFistScale: 0,
            bladeTip: true,
            accentGold: true,
          },
          {
            cx: 24,
            cy: -144,
            x1: 58,
            y1: -98,
            heavyFistScale: 1.15,
            bladeTip: false,
          },
        ];
      }
      // Vault leap stage (f < 26)
      return [
        { cx: 28, cy: -186, x1: 66, y1: -146, heavyFistScale: 1.45, bladeTip: false, accentGold: true },
        { cx: -14, cy: -176, x1: -34, y1: -136, heavyFistScale: 1.35, bladeTip: false },
      ];
    }

    // Ult 2: The 4 Dynamic Stars
    if (state === 'tentacle2_ult2_stars') {
      if (f < 24) {
        // Skyward uppercut hook
        const t = Math.min(1, f / 9);
        return [
          { cx: 48, cy: -142 - t * 34, x1: 86, y1: -56 - t * 144, heavyFistScale: 0, bladeTip: true, accentGold: true },
          { cx: 26, cy: -148, x1: 54, y1: -120, heavyFistScale: 1.25, bladeTip: false },
        ];
      }
      if (f < 56) {
        // Grab & slam downward
        const slamT = Math.min(1, (f - 24) / 14);
        return [
          { cx: 58, cy: -158 + slamT * 36, x1: 96, y1: -148 + slamT * 130, heavyFistScale: 1.6, bladeTip: false, accentGold: true },
          { cx: 42, cy: -152 + slamT * 28, x1: 82, y1: -134 + slamT * 116, heavyFistScale: 1.45, bladeTip: false },
        ];
      }
      // Jump-squish & quad star nova
      return [
        { cx: 52, cy: -162, x1: 92, y1: -32, heavyFistScale: 1.75, bladeTip: false, accentGold: true },
        { cx: -42, cy: -162, x1: -84, y1: -36, heavyFistScale: 1.75, bladeTip: false },
      ];
    }

    // Ult 3: Nano-Web Cataclysm
    if (state === 'tentacle2_ult3_webmatrix') {
      const zipFlip = Math.floor(f / 12) % 2 === 0 ? 1 : -1;
      return [
        { cx: 44 * zipFlip, cy: -152, x1: 102 * zipFlip, y1: -84, heavyFistScale: 0, bladeTip: true, accentGold: true },
        { cx: -32 * zipFlip, cy: -160, x1: -78 * zipFlip, y1: -116, heavyFistScale: 0, bladeTip: true },
      ];
    }

    // Ult 4: Orbital Arachnid Drop
    if (state === 'tentacle2_ult4_orbitaldrop') {
      const diving = f >= 48;
      return [
        { cx: 46, cy: diving ? -112 : -178, x1: 84, y1: diving ? -18 : -162, heavyFistScale: diving ? 1.85 : 0, bladeTip: !diving, accentGold: true },
        { cx: 28, cy: diving ? -120 : -184, x1: 68, y1: diving ? -24 : -170, heavyFistScale: diving ? 1.75 : 0, bladeTip: !diving },
      ];
    }

    // Ult 5: 6-Waldo Iron Swarm
    if (state === 'tentacle2_ult5_ironswarm') {
      const pulse = Math.sin(f * 0.35) * 14;
      return [
        { cx: 52, cy: -158 + pulse * 0.4, x1: 106, y1: -98 + pulse, heavyFistScale: 0, bladeTip: true, accentGold: true },
        { cx: -46, cy: -158 - pulse * 0.4, x1: -98, y1: -98 - pulse, heavyFistScale: 0, bladeTip: true },
      ];
    }

    // Far M1: Tactical Rail-Web Spire Aim
    if (state === 'far_m1_tentacle2') {
      const extend = Math.min(1, f / 5);
      return [
        {
          cx: 48,
          cy: -138,
          x1: 52 + extend * 68,
          y1: -116,
          heavyFistScale: 0,
          bladeTip: false,
          spearTip: true,
          accentGold: true,
        },
        {
          cx: 12,
          cy: -156,
          x1: 38,
          y1: -134,
          heavyFistScale: 1.15,
          bladeTip: false,
        },
      ];
    }

    // S+K: Drone Web-Mine Deploy
    if (state === 'tentacle2_trap_drop') {
      return [
        { cx: 34, cy: -118, x1: 66, y1: -44, heavyFistScale: 1.2, bladeTip: false, accentGold: true },
        { cx: -14, cy: -152, x1: 24, y1: -124, heavyFistScale: 1.1, bladeTip: false },
      ];
    }

    // Uppercut: Arachnid Sky-Hook (deep crouch windup -> towering overhead crescent slash)
    if (state === 'uppercut') {
      if (f < 3) {
        return [
          { cx: 18, cy: -98, x1: 42, y1: -28, heavyFistScale: 0, bladeTip: true, accentGold: true },
          { cx: 8, cy: -104, x1: 28, y1: -34, heavyFistScale: 0, bladeTip: true },
        ];
      }
      const arcT = Math.min(1, (f - 3) / 6);
      const tipY = -28 - arcT * 176;
      const tipX = 56 + Math.sin(arcT * Math.PI) * 44;
      return [
        { cx: 52, cy: -142 - arcT * 26, x1: tipX, y1: tipY, heavyFistScale: 0, bladeTip: true, accentGold: true },
        { cx: 34, cy: -138 - arcT * 20, x1: tipX - 18, y1: tipY + 18, heavyFistScale: 1.35, bladeTip: false },
      ];
    }

    // M1 Hit 1: Precision Right-Waldo Cross-Slash (coil back f<3 -> horizontal razor cleave)
    if (state === 'punch_1') {
      if (f < 3) {
        // Distinct windup behind right shoulder
        return [
          { cx: -16, cy: -164, x1: -46, y1: -132, heavyFistScale: 0, bladeTip: true, accentGold: true },
          { cx: 20, cy: -152, x1: 42, y1: -118, heavyFistScale: 1.1, bladeTip: false },
        ];
      }
      const snap = Math.min(1, (f - 3) / 4);
      return [
        {
          cx: 54,
          cy: -134,
          x1: -20 + snap * 136, // sweeps cleanly from -20 to +116
          y1: -120 + snap * 36,
          heavyFistScale: 0,
          bladeTip: true,
          accentGold: true,
        },
        {
          cx: 22,
          cy: -154,
          x1: 46,
          y1: -124,
          heavyFistScale: 1.15,
          bladeTip: false,
        },
      ];
    }

    // M1 Hit 2: Alternating Twin Pincer Piercer (Left high spear -> Right low rising spear)
    if (state === 'punch_2') {
      const thrustA = Math.min(1, f / 4);
      const thrustB = Math.min(1, Math.max(0, (f - 3) / 4));
      return [
        {
          cx: 48,
          cy: -124,
          x1: 30 + thrustB * 92,
          y1: -64 - thrustB * 30,
          heavyFistScale: 0,
          bladeTip: false,
          spearTip: true,
          accentGold: true,
        },
        {
          cx: 42,
          cy: -156,
          x1: 24 + thrustA * 96,
          y1: -128 + thrustA * 18,
          heavyFistScale: 0,
          bladeTip: false,
          spearTip: true,
        },
      ];
    }

    // M1 Hit 3: Twin Claw Scissor Clamp (flare wide f<4 -> clamp inward together)
    if (state === 'punch_3') {
      const clamp = f < 4 ? 0 : Math.min(1, (f - 4) / 4);
      return [
        {
          cx: 58,
          cy: -168 + clamp * 34,
          x1: 86 + clamp * 32,
          y1: -158 + clamp * 64,
          heavyFistScale: 0,
          bladeTip: true,
          accentGold: true,
        },
        {
          cx: 58,
          cy: -92 - clamp * 12,
          x1: 86 + clamp * 32,
          y1: -32 - clamp * 48,
          heavyFistScale: 0,
          bladeTip: true,
        },
      ];
    }

    // M1 Hit 4: Nano-Web Tether Yank (left fires & pulls back, right cocks siege hammer)
    if (state === 'punch_4') {
      const yankBack = f >= 6 ? Math.min(1, (f - 6) / 5) : 0;
      const extend = Math.min(1, f / 4);
      return [
        {
          cx: -12,
          cy: -182,
          x1: -44,
          y1: -166,
          heavyFistScale: 1.65,
          bladeTip: false,
          accentGold: true,
        },
        {
          cx: 50 - yankBack * 20,
          cy: -140,
          x1: 42 + extend * 84 - yankBack * 68,
          y1: -98,
          heavyFistScale: 1.25,
          bladeTip: false,
        },
      ];
    }

    // M1 Hit 5: All-Six Siege Piston Haymaker (coil back f<4 -> twin heavy fist impact)
    if (state === 'punch_5') {
      if (f < 4) {
        return [
          { cx: -22, cy: -166, x1: -54, y1: -128, heavyFistScale: 1.75, bladeTip: false, accentGold: true },
          { cx: -14, cy: -148, x1: -42, y1: -102, heavyFistScale: 1.55, bladeTip: false },
        ];
      }
      const punchT = Math.min(1, (f - 4) / 4);
      return [
        {
          cx: 56,
          cy: -136,
          x1: 12 + punchT * 116,
          y1: -96,
          heavyFistScale: 1.85,
          bladeTip: false,
          accentGold: true,
        },
        {
          cx: 48,
          cy: -148,
          x1: 8 + punchT * 102,
          y1: -112,
          heavyFistScale: 1.6,
          bladeTip: false,
        },
      ];
    }

    // Dash pose
    if (state === 'dash') {
      return [
        { cx: -28, cy: -162, x1: -58, y1: -134, heavyFistScale: 1.25, bladeTip: false, accentGold: true },
        { cx: -18, cy: -148, x1: -46, y1: -112, heavyFistScale: 1.15, bladeTip: false },
      ];
    }

    // Idle / Run: Poised Iron-Spider sentinel stance (calm breathing, zero erratic jitter)
    const breatheX = Math.sin(f * 0.07) * 5;
    const breatheY = Math.cos(f * 0.07) * 4;
    return [
      {
        cx: 22 + breatheX * 0.5,
        cy: -162 + breatheY,
        x1: 52 + breatheX,
        y1: -118 + breatheY,
        heavyFistScale: 1.2,
        bladeTip: false,
        accentGold: true,
      },
      {
        cx: 32 - breatheX * 0.5,
        cy: -172 - breatheY,
        x1: 64 - breatheX,
        y1: -128 - breatheY,
        heavyFistScale: 1.12,
        bladeTip: false,
      },
    ];
  };

  const limbs = computeForwardPair();

  // SMART-BODY OVERRIDE:
  // If an opponent is within short range BEHIND Tentacle Man 2 while he attacks,
  // his rear combat waldo (limbs[1]) whips directly behind his back toward the enemy!
  if (smartStrike && smartStrike.timer > 0) {
    const progress = 1 - smartStrike.timer / Math.max(1, smartStrike.maxTimer);
    const snap = Math.min(1, progress / 0.35);
    const clampedX = Math.max(-235, Math.min(235, smartStrike.relX));
    const clampedY = Math.max(-210, Math.min(-18, smartStrike.relY));
    const midX = clampedX * 0.45;
    const midY = Math.min(-148, clampedY - 46);
    limbs[1] = {
      cx: midX,
      cy: midY,
      x1: -12 + (clampedX + 12) * snap,
      y1: -126 + (clampedY + 126) * snap,
      heavyFistScale: smartStrike.isUppercut ? 1.5 : 0,
      bladeTip: !smartStrike.isUppercut,
      accentGold: true,
      smartLockGlow: true,
    };
  }

  return limbs;
}

export function stepTentacle2DynamicStarState(
  star: Tentacle2DynamicStar,
  ts: number
): { star: Tentacle2DynamicStar; active: boolean } {
  const nextSize = star.size + (star.maxSize - star.size) * 0.26 * ts;
  const nextLife = star.life - ts;
  return {
    star: {
      ...star,
      size: nextSize,
      rotation: star.rotation + star.rotSpeed * ts,
      life: nextLife,
    },
    active: nextLife > 0,
  };
}

export function stepTentacle2SwarmDomeState(
  dome: Tentacle2SwarmDome,
  ts: number
): { dome: Tentacle2SwarmDome; active: boolean } {
  const nextCollapse = dome.collapsing
    ? Math.min(1, dome.collapseProgress + 0.08 * ts)
    : dome.collapseProgress;
  const nextLife = dome.life - ts;
  return {
    dome: {
      ...dome,
      rotation: dome.rotation + 0.19 * ts,
      collapseProgress: nextCollapse,
      life: nextLife,
    },
    active: nextLife > 0,
  };
}

/**
 * Draws one articulated mechanical 3-segment Iron-Spider waldo arm:
 * shoulder gimbal -> upper armored strut -> hydraulic elbow servo & piston ->
 * beveled crimson-gold forearm -> detailed pincer / spear / razor blade / heavy siege fist.
 */
function drawIronWaldoTentacle(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  baseWidth: number,
  tipWidth: number,
  animFrame: number,
  phaseOffset: number,
  isLowQuality: boolean,
  options?: {
    heavyFistScale?: number;
    bladeTip?: boolean;
    spearTip?: boolean;
    accentGold?: boolean;
    smartLockGlow?: boolean;
  }
) {
  const steps = isLowQuality ? 6 : 10;
  const pts: { x: number; y: number; tx: number; ty: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const x = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
    const y = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
    const tx = 2 * inv * (cx - x0) + 2 * t * (x1 - cx);
    const ty = 2 * inv * (cy - y0) + 2 * t * (y1 - cy);
    pts.push({ x, y, tx, ty });
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Smart-body optical aura when whipping behind to target an unseen foe
  if (options?.smartLockGlow && !isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 16;
  }

  // Hydraulic actuator piston spanning across inner elbow bend
  const pStart = pts[Math.max(1, Math.floor(steps * 0.2))];
  const pEnd = pts[Math.min(steps - 1, Math.floor(steps * 0.72))];
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pStart.x, pStart.y + 3);
  ctx.lineTo(pEnd.x, pEnd.y + 3);
  ctx.stroke();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo((pStart.x + pEnd.x) * 0.5, (pStart.y + pEnd.y) * 0.5 + 3);
  ctx.lineTo(pEnd.x, pEnd.y + 3);
  ctx.stroke();

  // Dark gunmetal-crimson chassis under-frame
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const w = baseWidth * (1 - t) + tipWidth * t;
    ctx.strokeStyle = '#3b0712';
    ctx.lineWidth = w + 3.6;
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();
  }

  // Segmented titanium crimson & gold armor plates with bevel ridges
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const w = baseWidth * (1 - t) + tipWidth * t;
    const isGoldSegment = i % 3 === 1 || (options?.accentGold && i % 2 === 1);
    ctx.strokeStyle = isGoldSegment ? '#f59e0b' : '#b91c1c';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();

    // Specular highlight ridge
    ctx.strokeStyle = options?.smartLockGlow
      ? '#7dd3fc'
      : isGoldSegment
      ? '#fef08a'
      : '#f87171';
    ctx.lineWidth = Math.max(1.2, w * 0.28);
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y - w * 0.16);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y - w * 0.16);
    ctx.stroke();
  }

  // Central mechanical elbow servo joint
  const elbow = pts[Math.floor(steps * 0.5)];
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = options?.smartLockGlow ? '#38bdf8' : '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(elbow.x, elbow.y, Math.max(5, baseWidth * 0.52), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = options?.smartLockGlow ? '#7dd3fc' : '#fde047';
  ctx.beginPath();
  ctx.arc(elbow.x, elbow.y, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Glowing nano-conduit nodes along segments
  if (!isLowQuality) {
    const pulse = 0.72 + Math.sin(animFrame * 0.18 + phaseOffset) * 0.28;
    for (let i = 2; i < steps; i += 2) {
      if (i === Math.floor(steps * 0.5)) continue;
      const p = pts[i];
      const len = Math.hypot(p.tx, p.ty) || 1;
      const nx = -p.ty / len;
      const ny = p.tx / len;
      const t = i / steps;
      const w = baseWidth * (1 - t) + tipWidth * t;
      ctx.fillStyle = options?.smartLockGlow
        ? `rgba(56, 189, 248, ${0.95 * pulse})`
        : `rgba(250, 204, 21, ${0.85 * pulse})`;
      ctx.beginPath();
      ctx.arc(
        p.x + nx * (w * 0.42),
        p.y + ny * (w * 0.42),
        Math.max(2, w * 0.24),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // Tip weapon / claw attachment
  const last = pts[pts.length - 1];
  const tipAng = Math.atan2(last.ty, last.tx);
  ctx.translate(last.x, last.y);
  ctx.rotate(tipAng);

  if (options?.heavyFistScale && options.heavyFistScale > 1) {
    const s = options.heavyFistScale;
    // Heavy hydraulic Siege Piston Fist
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-7 * s, -11.5 * s, 23 * s, 23 * s, 5 * s);
    ctx.fill();
    ctx.stroke();
    // Armoured knuckle plate & glowing power core
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, -8 * s, 11 * s, 16 * s);
    ctx.fillStyle = options.smartLockGlow ? '#38bdf8' : '#fef08a';
    for (let k = -1; k <= 1; k++) {
      ctx.fillRect(11 * s, k * 6 * s - 2 * s, 6 * s, 3.5 * s);
    }
  } else if (options?.spearTip) {
    // Long needle-lance Iron-Spider stinger
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(30, 0);
    ctx.lineTo(-2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(4, -2.5);
    ctx.lineTo(26, 0);
    ctx.lineTo(4, 2.5);
    ctx.closePath();
    ctx.fill();
  } else if (options?.bladeTip) {
    // Swept crimson-gold plasma razor edge
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, -7);
    ctx.lineTo(28, -2);
    ctx.lineTo(22, 5);
    ctx.lineTo(-4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = options.smartLockGlow ? '#38bdf8' : '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -5.5);
    ctx.lineTo(27, -1.5);
    ctx.stroke();
  } else {
    // Iron-Spider 3-prong mechanical claw pincer
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(3.8, tipWidth * 0.85), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    for (const prong of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(2, prong * 6);
      ctx.lineTo(12, prong * 11);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Full-body custom renderer for Tentacle Man 2 (Iron-Spider Tentacle Sovereign).
 * Coordinates assume (0,0) is floor baseline and +x is facing direction.
 */
export function drawFullTentacleMan2Canvas(
  ctx: CanvasRenderingContext2D,
  animFrame: number,
  state: string,
  angles: Tentacle2Angles,
  isLowQuality: boolean,
  wallCrawlAmount: number = 0,
  facingTowardWall: boolean = false,
  smartStrike: Tentacle2SmartStrikePose | null = null,
  suitAi: Tentacle2SuitAiState | null = null
) {
  const f = animFrame;
  const bodyLeanRad = (angles.body * Math.PI) / 180;
  const hoverBob =
    state === 'dash'
      ? -4
      : state === 'run'
      ? Math.sin(f * 0.25) * 3.5
      : Math.sin(f * 0.08) * 2.2;

  let extraBodyOffsetY = 0;
  let legDragProgress = 0;
  let squishStompPose = false;

  if (state === 'tentacle2_ult1_billy_bounce') {
    if (f < 26) {
      const arc = Math.sin((f / 26) * Math.PI);
      extraBodyOffsetY = f < 8 ? 14 : -arc * 88;
    } else if (f < 58) {
      const slamT = Math.min(1, Math.max(0, (f - 40) / 14));
      extraBodyOffsetY = -56 * (1 - slamT) + slamT * 12;
    } else {
      legDragProgress = Math.min(1, (f - 58) / 28);
      extraBodyOffsetY = 8;
    }
  } else if (state === 'tentacle2_ult2_stars') {
    if (f >= 56 && f < 94) {
      const jumpT = (f - 56) / 38;
      if (jumpT < 0.55) {
        extraBodyOffsetY = -Math.sin((jumpT / 0.55) * (Math.PI / 2)) * 96;
      } else {
        const dropT = (jumpT - 0.55) / 0.45;
        extraBodyOffsetY = -96 * (1 - dropT * dropT) + dropT * 18;
        squishStompPose = dropT > 0.65;
      }
    } else if (f >= 94) {
      extraBodyOffsetY = 14;
      squishStompPose = true;
    }
  } else if (state === 'tentacle2_ult4_orbitaldrop') {
    if (f < 48) {
      extraBodyOffsetY = -Math.sin((f / 48) * (Math.PI / 2)) * 94;
    } else if (f < 82) {
      const diveT = (f - 48) / 34;
      extraBodyOffsetY = -94 * (1 - diveT * diveT) + diveT * 14;
    }
  } else if (state === 'uppercut') {
    extraBodyOffsetY = f < 3 ? 12 : -Math.min(1, (f - 3) / 6) * 14;
  }

  const wallLeanOffset = wallCrawlAmount * (facingTowardWall ? -22 : 22);
  const pelvisX = Math.sin(bodyLeanRad) * 14 + wallLeanOffset;
  const pelvisY = -90 + hoverBob + extraBodyOffsetY;
  const shoulderX = pelvisX + Math.sin(bodyLeanRad) * 34;
  const shoulderY = pelvisY - Math.cos(bodyLeanRad) * 36;
  const harnessX = shoulderX - 9;
  const harnessY = shoulderY + 10;

  const isAiAlert =
    (suitAi && (suitAi.phase === 'locking' || suitAi.phase === 'firing')) ||
    Boolean(smartStrike && smartStrike.timer > 0);

  ctx.save();
  if (!isLowQuality) {
    ctx.shadowColor = isAiAlert ? '#38bdf8' : '#f59e0b';
    ctx.shadowBlur = 12;
  }

  // 1. BACK 2 WALKING TENTACLES (behind humanoid body)
  for (const idx of [0, 2]) {
    const pt = computeTentacle2WalkPoint(idx, f, state, wallCrawlAmount, facingTowardWall);
    drawIronWaldoTentacle(
      ctx,
      harnessX,
      harnessY,
      pt.midX,
      pt.midY + extraBodyOffsetY * 0.4,
      pt.footX,
      pt.footY,
      11.5,
      5.5,
      f,
      idx * 1.4,
      isLowQuality
    );
  }

  // 2. DORSAL AUTONOMOUS AI MISSILE PODS (behind shoulders, hatch opens on lock/fire)
  const hatchLift = suitAi ? suitAi.hatchOpen : 0;
  for (const podSide of [-1, 1]) {
    ctx.save();
    ctx.translate(harnessX + podSide * 6 - 4, harnessY - 12);
    ctx.rotate(-0.35 - hatchLift * 0.45);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = isAiAlert ? '#38bdf8' : '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-8, -12, 16, 14, 3);
    ctx.fill();
    ctx.stroke();

    // Missile warhead tips visible inside open pod tubes
    ctx.fillStyle = hatchLift > 0.2 ? '#ef4444' : '#64748b';
    for (const tubeX of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.arc(tubeX, -8, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // AI readiness LED strip
    ctx.fillStyle = isAiAlert ? '#38bdf8' : '#facc15';
    ctx.fillRect(-5, -2, 10, 2.2);
    ctx.restore();
  }

  // 3. HUMAN BODY IN DETAILED IRON-SPIDER NANO-ARMOR (suspended on stilts)
  const legSway = state === 'run' ? Math.sin(f * 0.22) * 8 : Math.sin(f * 0.08) * 3.5;
  const legSpread = squishStompPose ? 26 : 11;
  const lFootX = pelvisX - legSpread - legSway * 0.5;
  const rFootX = pelvisX + legSpread + legSway * 0.5 + legDragProgress * 44;
  const footHangY = squishStompPose ? -10 : pelvisY + 46;

  for (const [fx, isFront] of [
    [lFootX, false],
    [rFootX, true],
  ] as const) {
    // Under-suit dark slate thigh & shin
    ctx.strokeStyle = isFront ? '#b91c1c' : '#7f1d1d';
    ctx.lineWidth = 8.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pelvisX + (isFront ? 5 : -5), pelvisY);
    ctx.lineTo(fx + (isFront ? 4 : -4), pelvisY + 24);
    ctx.lineTo(fx, footHangY);
    ctx.stroke();

    // Gold armor seam along shin
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(fx + (isFront ? 4 : -4), pelvisY + 24);
    ctx.lineTo(fx, footHangY - 4);
    ctx.stroke();

    // Gold knee guard
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(fx + (isFront ? 4 : -4), pelvisY + 24, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iron-Spider armored boot with thruster sole
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(fx - 5, footHangY - 4, 16, 8.5, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Layered Metallic Iron-Spider Torso & Cybernetic Chest Emblem
  ctx.save();
  ctx.translate(pelvisX, pelvisY);
  ctx.rotate(bodyLeanRad * 0.72 + wallCrawlAmount * (facingTowardWall ? 0.16 : -0.16));

  const suitGrad = ctx.createLinearGradient(-15, -42, 16, 4);
  suitGrad.addColorStop(0, '#ef4444');
  suitGrad.addColorStop(0.55, '#991b1b');
  suitGrad.addColorStop(1, '#450a0a');
  ctx.fillStyle = suitGrad;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.lineTo(-17, -38);
  ctx.lineTo(17, -38);
  ctx.lineTo(12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark carbon-slate abdomen V-armor panel
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.lineTo(-10, -14);
  ctx.lineTo(10, -14);
  ctx.lineTo(8, 1);
  ctx.closePath();
  ctx.fill();

  // Golden Iron-Spider chest spider crest & glowing cyan arc-node
  ctx.strokeStyle = '#fde047';
  ctx.fillStyle = '#fbbf24';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(2, -23, 4.2, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isAiAlert ? '#38bdf8' : '#fef08a';
  ctx.beginPath();
  ctx.arc(2, -23, 2, 0, Math.PI * 2);
  ctx.fill();
  for (const sy of [-27, -23, -19]) {
    ctx.beginPath();
    ctx.moveTo(2, sy);
    ctx.lineTo(-10, sy - 5);
    ctx.moveTo(2, sy);
    ctx.lineTo(13, sy - 5);
    ctx.stroke();
  }
  ctx.restore();

  // Humanoid arms with shoulder pauldrons & nano-web wrist gauntlets
  const armSway = Math.sin(f * 0.09) * 3;
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 6.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 11, shoulderY + 3);
  ctx.lineTo(shoulderX - 17, shoulderY + 21 + armSway);
  ctx.lineTo(shoulderX - 8, shoulderY + 34 + armSway);
  ctx.stroke();

  ctx.strokeStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(shoulderX + 11, shoulderY + 3);
  ctx.lineTo(shoulderX + 18, shoulderY + 20 - armSway);
  ctx.lineTo(shoulderX + 10, shoulderY + 33 - armSway);
  ctx.stroke();

  // Shoulder pauldrons
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(shoulderX - 11, shoulderY + 3, 5, 0, Math.PI * 2);
  ctx.arc(shoulderX + 11, shoulderY + 3, 5, 0, Math.PI * 2);
  ctx.fill();

  // Golden Iron-Spider wrist gauntlets
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#450a0a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(shoulderX - 12, shoulderY + 30 + armSway, 8, 8, 2.5);
  ctx.roundRect(shoulderX + 6, shoulderY + 29 - armSway, 8, 8, 2.5);
  ctx.fill();
  ctx.stroke();

  // Contoured Iron-Spider Helmet / Cybernetic Visor Mask
  const headX = shoulderX + 2;
  const headY = shoulderY - 21;
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate((angles.head * Math.PI) / 180);

  // Ear stabilizer fins
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-16, -4, 4, 9);

  const maskGrad = ctx.createRadialGradient(-3, -4, 2, 0, 0, 16);
  maskGrad.addColorStop(0, '#ef4444');
  maskGrad.addColorStop(0.7, '#991b1b');
  maskGrad.addColorStop(1, '#450a0a');
  ctx.fillStyle = maskGrad;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 14.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!isLowQuality) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 1;
    for (const a of [-0.8, -0.35, 0.35, 0.8]) {
      ctx.beginPath();
      ctx.moveTo(2, -1);
      ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.stroke();
    }
  }

  // Sharp glowing angled HUD eye lenses (flash bright cyan when Suit AI locks or smart-strikes!)
  ctx.fillStyle = isAiAlert ? '#e0f2fe' : '#fef9c3';
  ctx.strokeStyle = isAiAlert ? '#38bdf8' : '#f59e0b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(2, -1);
  ctx.lineTo(13.5, -7.2);
  ctx.lineTo(12.2, 0.2);
  ctx.lineTo(4, 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-1, -1);
  ctx.lineTo(-9.5, -6.2);
  ctx.lineTo(-8.2, 0.2);
  ctx.lineTo(-2, 1.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // 4. IRON-SPIDER DORSAL NANO-AI REACTOR HARNESS (with live AI charge progress ring)
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(harnessX, harnessY, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (suitAi) {
    const aiRatio = Math.max(
      0,
      Math.min(1, 1 - suitAi.cooldownFrames / TENTACLE2_AI_MISSILE_CYCLE_FRAMES)
    );
    ctx.strokeStyle = isAiAlert ? '#38bdf8' : 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(harnessX, harnessY, 10, -Math.PI / 2, -Math.PI / 2 + aiRatio * Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = isAiAlert || state.startsWith('tentacle2_') ? '#38bdf8' : '#fde047';
  ctx.beginPath();
  ctx.arc(harnessX, harnessY, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // 5. FRONT 2 WALKING TENTACLES (in front of torso)
  for (const idx of [1, 3]) {
    const pt = computeTentacle2WalkPoint(idx, f, state, wallCrawlAmount, facingTowardWall);
    drawIronWaldoTentacle(
      ctx,
      harnessX,
      harnessY,
      pt.midX,
      pt.midY + extraBodyOffsetY * 0.4,
      pt.footX,
      pt.footY,
      12,
      6,
      f,
      idx * 1.4,
      isLowQuality
    );
  }

  // 6. TWO UPPER COMBAT WALDOS (Thought-out choreographed attacks + Smart-Body back strike)
  const upperConfigs = computeTentacle2AttackLimbs(state, f, smartStrike);
  upperConfigs.forEach((cfg, u) => {
    drawIronWaldoTentacle(
      ctx,
      harnessX,
      harnessY - 4,
      cfg.cx,
      cfg.cy,
      cfg.x1,
      cfg.y1,
      11.5,
      6.2,
      f,
      4.5 + u * 1.5,
      isLowQuality,
      {
        heavyFistScale: cfg.heavyFistScale,
        bladeTip: cfg.bladeTip,
        spearTip: cfg.spearTip,
        accentGold: cfg.accentGold,
        smartLockGlow: cfg.smartLockGlow,
      }
    );
  });

  ctx.restore();
}

/**
 * Draws holographic cyan-gold Suit AI target-lock reticle around locked opponent.
 */
export function drawTentacle2AiReticle(
  ctx: CanvasRenderingContext2D,
  targetX: number,
  targetY: number,
  lockProgress: number,
  animFrame: number,
  isLowQuality: boolean
) {
  ctx.save();
  ctx.translate(targetX, targetY);
  const rot = animFrame * 0.09;
  const r = 34 - Math.min(1, lockProgress) * 10;
  ctx.rotate(rot);
  if (!isLowQuality) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
  }
  ctx.strokeStyle = lockProgress > 0.75 ? '#ef4444' : '#38bdf8';
  ctx.lineWidth = 2.4;

  // 4 corner lock brackets
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(r * 0.55, -r);
    ctx.lineTo(r, -r);
    ctx.lineTo(r, -r * 0.55);
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws Tentacle Man 2's autonomous Iron-Spider homing micro-missiles and contrails.
 */
export function drawTentacle2Missiles(
  ctx: CanvasRenderingContext2D,
  missiles: Tentacle2AutoMissile[],
  isLowQuality: boolean
) {
  for (const m of missiles) {
    // Exhaust smoke & plasma trail
    if (m.trail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < m.trail.length; i++) {
        const t = i / m.trail.length;
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(251, 191, 36, ${t * 0.65})`
            : `rgba(220, 38, 38, ${t * 0.55})`;
        ctx.lineWidth = 2 + t * 3.5;
        ctx.beginPath();
        ctx.moveTo(m.trail[i - 1].x, m.trail[i - 1].y);
        ctx.lineTo(m.trail[i].x, m.trail[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle);
    if (!isLowQuality) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 12;
    }

    // Thruster flame cone
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-9, -2.5);
    ctx.lineTo(-19 - Math.random() * 5, 0);
    ctx.lineTo(-9, 2.5);
    ctx.closePath();
    ctx.fill();

    // Swept stabilizer fins
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-8, -3);
    ctx.lineTo(-12, -7.5);
    ctx.lineTo(-3, -3);
    ctx.moveTo(-8, 3);
    ctx.lineTo(-12, 7.5);
    ctx.lineTo(-3, 3);
    ctx.fill();

    // Crimson metallic missile body & glowing warhead nose
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-9, -3.5, 16, 7, 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(7, -3.5);
    ctx.lineTo(14, 0);
    ctx.lineTo(7, 3.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}

export function drawTentacle2SliceArcs(
  ctx: CanvasRenderingContext2D,
  arcs: Tentacle2SliceArc[],
  isLowQuality: boolean
) {
  for (const arc of arcs) {
    const ratio = Math.max(0, arc.life / arc.maxLife);
    ctx.save();
    ctx.translate(arc.x, arc.y);
    ctx.rotate(arc.angle);
    ctx.globalAlpha = Math.min(1, ratio * 1.2);
    if (!isLowQuality) {
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 18;
    }
    ctx.strokeStyle = arc.color;
    ctx.lineWidth = 10 * ratio + 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius, -0.85, 0.85);
    ctx.stroke();

    ctx.strokeStyle = arc.coreColor;
    ctx.lineWidth = 4 * ratio + 1;
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius * 0.96, -0.78, 0.78);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawTentacle2DynamicStars(
  ctx: CanvasRenderingContext2D,
  stars: Tentacle2DynamicStar[],
  isLowQuality: boolean
) {
  for (const star of stars) {
    const ratio = Math.max(0, star.life / star.maxLife);
    const outerR = Math.max(8, star.size);
    const innerR = outerR * 0.36;
    ctx.save();
    ctx.translate(star.x, star.y);
    ctx.rotate(star.rotation);
    ctx.globalAlpha = Math.min(1, ratio * 1.35);
    if (!isLowQuality) {
      ctx.shadowColor = star.color;
      ctx.shadowBlur = 24;
    }

    ctx.strokeStyle = star.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.85, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = star.color;
    ctx.strokeStyle = star.coreColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const totalVerts = star.points * 2;
    for (let i = 0; i < totalVerts; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const ang = (i * Math.PI) / star.points;
      const sx = Math.cos(ang) * r;
      const sy = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawTentacle2WebMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: Tentacle2WebMatrix,
  isLowQuality: boolean
) {
  const ratio = Math.max(0, matrix.life / matrix.maxLife);
  ctx.save();
  ctx.translate(matrix.centerX, matrix.centerY);
  ctx.rotate(matrix.rotation);
  ctx.globalAlpha = Math.min(0.95, ratio * 1.4);
  if (!isLowQuality) {
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 16;
  }

  const spokes = 8;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * matrix.radius, Math.sin(a) * matrix.radius);
    ctx.stroke();
  }
  for (const ring of [0.35, 0.65, 0.95]) {
    ctx.strokeStyle = ring > 0.8 ? '#ef4444' : '#fde047';
    ctx.lineWidth = ring > 0.8 ? 3.2 : 2;
    ctx.beginPath();
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      const rx = Math.cos(a) * matrix.radius * ring;
      const ry = Math.sin(a) * matrix.radius * ring;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTentacle2SwarmDome(
  ctx: CanvasRenderingContext2D,
  dome: Tentacle2SwarmDome,
  animFrame: number,
  isLowQuality: boolean
) {
  const ratio = Math.max(0, dome.life / dome.maxLife);
  const scale = dome.collapsing ? Math.max(0.28, 1 - dome.collapseProgress * 0.72) : 1;
  const r = dome.radius * scale;
  ctx.save();
  ctx.globalAlpha = Math.min(1, ratio * 1.5);
  if (!isLowQuality) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 20;
  }

  const grad = ctx.createRadialGradient(dome.centerX, dome.centerY, 8, dome.centerX, dome.centerY, r);
  grad.addColorStop(0, 'rgba(251, 191, 36, 0.25)');
  grad.addColorStop(0.6, 'rgba(220, 38, 38, 0.22)');
  grad.addColorStop(1, 'rgba(153, 27, 27, 0.02)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(dome.centerX, dome.centerY, r, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    const a = dome.rotation + (i / 8) * Math.PI * 2;
    const x0 = dome.centerX + Math.cos(a) * r * 1.15;
    const y0 = Math.min(dome.floorY, dome.centerY + Math.sin(a) * r * 1.15);
    const x1 = dome.centerX + Math.cos(a + 0.55) * (r * 0.34);
    const y1 = dome.centerY + Math.sin(a + 0.55) * (r * 0.34);
    drawIronWaldoTentacle(
      ctx,
      x0,
      y0,
      dome.centerX + Math.cos(a + 0.25) * r * 0.9,
      dome.centerY + Math.sin(a + 0.25) * r * 0.9,
      x1,
      y1,
      9,
      4.5,
      animFrame,
      i * 0.8,
      isLowQuality,
      { bladeTip: true, accentGold: i % 2 === 0 }
    );
  }
  ctx.restore();
}
