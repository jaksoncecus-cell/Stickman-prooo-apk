/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const LEGO_UNIVERSE_LIVE = true;
export const LEGO_EVENT_STORAGE_KEY = 'stickman_lego_universe_event_v1';
export const LEGO_EVENT_SEASON_LABEL = 'SEASON 2 · CHAPTER 1';
export const LEGO_EVENT_TITLE = 'LEGO UNIVERSE';
export const OVERTIME_ROLLING_CYCLE_SEC = 300; // 5-minute rolling deployment countdown past 3:00 PM
export const OVERTIME_AUTO_DEPLOY_MS = 5 * 60 * 1000; // Auto-activates Lego UI 5 mins past 3:00 PM if missed

export const LEGO_THEME_PALETTE = {
  baseplateNavy: '#0B1628',
  legoRed: '#D01012',
  legoYellow: '#F5CD2F',
  legoBlue: '#0055BF',
  legoGreen: '#16A34A',
  inkOutline: '#09111F',
} as const;

export function isLegoUniverseLive(override?: boolean): boolean {
  return override ?? LEGO_UNIVERSE_LIVE;
}

export function getLegoUniverseMatchHeadline(
  won: boolean,
  didRankUp: boolean,
  maxCombo: number
): { headline: string; kicker: string } {
  if (didRankUp) {
    return {
      headline: 'MASTER BUILDER RANK UP!',
      kicker: 'LEGO UNIVERSE S2 · PROMOTION',
    };
  }
  if (won && maxCombo >= 10) {
    return {
      headline: 'SPEED-BRICK KNOCKOUT!',
      kicker: 'UNSTOPPABLE LEGO UNIVERSE COMBO',
    };
  }
  if (won) {
    return {
      headline: 'MASTER BUILDER VICTORY!',
      kicker: 'LEGO UNIVERSE S2 · CLEAR',
    };
  }
  return {
    headline: 'BRICKS SCATTERED · REBUILD!',
    kicker: 'SNAP BACK INTO LEGO MAN WORLD',
  };
}

export type LegoEventPhase = 'COUNTDOWN' | 'OVERTIME' | 'LIVE_LEGO';

export interface LegoUniverseEventState {
  startedAt: number;
  targetLaunchAt: number; // Tomorrow 3:00 PM local time at initial setup
  prelaunchClaimed: boolean;
  legoUiActivated: boolean;
  legoPreviewMode: boolean;
  bricksStacked: number;
}

export interface LegoCountdownSnapshot {
  phase: LegoEventPhase;
  isLegoThemeActive: boolean;
  remainingMs: number;
  overtimeElapsedMs: number;
  overtimeRollingMs: number;
  progressPct: number;
  formattedMainClock: string;
  formattedOvertimeClock: string;
  formattedRollingClock: string;
  targetTimeLabel: string;
}

export function getTomorrowThreePmTimestamp(nowMs: number = Date.now()): number {
  const target = new Date(nowMs);
  target.setDate(target.getDate() + 1);
  target.setHours(15, 0, 0, 0);
  return target.getTime();
}

export function createInitialLegoEventState(nowMs: number = Date.now()): LegoUniverseEventState {
  return {
    startedAt: nowMs,
    targetLaunchAt: getTomorrowThreePmTimestamp(nowMs),
    prelaunchClaimed: false,
    legoUiActivated: false,
    legoPreviewMode: false,
    bricksStacked: 0,
  };
}

export function loadLegoEventState(nowMs: number = Date.now()): LegoUniverseEventState {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(LEGO_EVENT_STORAGE_KEY) : null;
    if (!raw) {
      const initial = createInitialLegoEventState(nowMs);
      saveLegoEventState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<LegoUniverseEventState>;
    if (
      typeof parsed.targetLaunchAt !== 'number' ||
      !Number.isFinite(parsed.targetLaunchAt) ||
      typeof parsed.startedAt !== 'number'
    ) {
      const initial = createInitialLegoEventState(nowMs);
      saveLegoEventState(initial);
      return initial;
    }
    return {
      startedAt: parsed.startedAt,
      targetLaunchAt: parsed.targetLaunchAt,
      prelaunchClaimed: Boolean(parsed.prelaunchClaimed),
      legoUiActivated: Boolean(parsed.legoUiActivated),
      legoPreviewMode: Boolean(parsed.legoPreviewMode),
      bricksStacked: typeof parsed.bricksStacked === 'number' ? Math.max(0, parsed.bricksStacked) : 0,
    };
  } catch {
    return createInitialLegoEventState(nowMs);
  }
}

export function saveLegoEventState(state: LegoUniverseEventState): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LEGO_EVENT_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {}
}

export function formatHms(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Computes real-time countdown snapshot from persistent background timestamps:
 * - Before 3:00 PM tomorrow: counts down HH:MM:SS toward targetLaunchAt.
 * - At/After 3:00 PM if update hasn't activated yet: tracks increasing overtime (+MM:SS)
 *   AND a rolling countdown that keeps cycling down until the Lego update activates.
 * - Once activated (auto past overtime threshold or user deploys / toggles preview):
 *   switches UI & theme into full LEGO UNIVERSE mode!
 */
export function computeLegoCountdownSnapshot(
  state: LegoUniverseEventState,
  nowMs: number = Date.now()
): LegoCountdownSnapshot {
  const totalWindowMs = Math.max(1, state.targetLaunchAt - state.startedAt);
  const targetDate = new Date(state.targetLaunchAt);
  const targetTimeLabel = `${targetDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })} · 3:00 PM`;

  if (state.legoUiActivated) {
    return {
      phase: 'LIVE_LEGO',
      isLegoThemeActive: true,
      remainingMs: 0,
      overtimeElapsedMs: Math.max(0, nowMs - state.targetLaunchAt),
      overtimeRollingMs: 0,
      progressPct: 100,
      formattedMainClock: 'LIVE NOW',
      formattedOvertimeClock: '+00:00',
      formattedRollingClock: '00:00',
      targetTimeLabel,
    };
  }

  if (nowMs < state.targetLaunchAt) {
    const remainingMs = state.targetLaunchAt - nowMs;
    const elapsedMs = Math.max(0, nowMs - state.startedAt);
    const progressPct = Math.min(99, Math.max(2, Math.round((elapsedMs / totalWindowMs) * 100)));
    return {
      phase: 'COUNTDOWN',
      isLegoThemeActive: state.legoPreviewMode,
      remainingMs,
      overtimeElapsedMs: 0,
      overtimeRollingMs: 0,
      progressPct,
      formattedMainClock: formatHms(remainingMs),
      formattedOvertimeClock: '+00:00',
      formattedRollingClock: '05:00',
      targetTimeLabel,
    };
  }

  // Past 3:00 PM tomorrow: time increases (+overtime) while rolling drop clock keeps going down until update activates!
  const overtimeElapsedMs = Math.max(0, nowMs - state.targetLaunchAt);
  const cycleMs = OVERTIME_ROLLING_CYCLE_SEC * 1000;
  const intoCycleMs = overtimeElapsedMs % cycleMs;
  const overtimeRollingMs = Math.max(1000, cycleMs - intoCycleMs);

  return {
    phase: 'OVERTIME',
    isLegoThemeActive: state.legoPreviewMode,
    remainingMs: 0,
    overtimeElapsedMs,
    overtimeRollingMs,
    progressPct: 100,
    formattedMainClock: `+${formatHms(overtimeElapsedMs)}`,
    formattedOvertimeClock: `+${formatMs(overtimeElapsedMs)}`,
    formattedRollingClock: formatMs(overtimeRollingMs),
    targetTimeLabel,
  };
}

export function shouldAutoDeployLegoUpdate(
  state: LegoUniverseEventState,
  nowMs: number = Date.now()
): boolean {
  if (state.legoUiActivated) return false;
  return nowMs >= state.targetLaunchAt + OVERTIME_AUTO_DEPLOY_MS;
}

export function activateLegoUniverseUpdate(state: LegoUniverseEventState): LegoUniverseEventState {
  const next: LegoUniverseEventState = {
    ...state,
    legoUiActivated: true,
    legoPreviewMode: true,
  };
  saveLegoEventState(next);
  return next;
}

export function toggleLegoPreviewMode(state: LegoUniverseEventState): LegoUniverseEventState {
  const next: LegoUniverseEventState = {
    ...state,
    legoPreviewMode: !state.legoPreviewMode,
  };
  saveLegoEventState(next);
  return next;
}

export function stackLegoTeaserBrick(state: LegoUniverseEventState): LegoUniverseEventState {
  const next: LegoUniverseEventState = {
    ...state,
    bricksStacked: state.bricksStacked + 1,
  };
  saveLegoEventState(next);
  return next;
}

export function claimLegoPrelaunchGift(state: LegoUniverseEventState): {
  claimed: boolean;
  nextState: LegoUniverseEventState;
  coinsAwarded: number;
  purpleShardsAwarded: number;
  scratchTicketsAwarded: number;
} {
  if (state.prelaunchClaimed) {
    return {
      claimed: false,
      nextState: state,
      coinsAwarded: 0,
      purpleShardsAwarded: 0,
      scratchTicketsAwarded: 0,
    };
  }
  const nextState: LegoUniverseEventState = {
    ...state,
    prelaunchClaimed: true,
  };
  saveLegoEventState(nextState);
  return {
    claimed: true,
    nextState,
    coinsAwarded: 1500,
    purpleShardsAwarded: 6,
    scratchTicketsAwarded: 1,
  };
}
