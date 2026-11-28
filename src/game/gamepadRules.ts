/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Standard W3C Gamepad API Button Indices for PlayStation Controllers
 * (DualShock 4, DualSense PS5, and standard PC Gamepad mapping)
 */
export const PS_BUTTONS = {
  CROSS: 0,       // ✕ (Bottom action button) - Dash / Confirm / Select
  CIRCLE: 1,      // ◯ (Right action button) - Cancel / Back / Secondary Ult
  SQUARE: 2,      // ▢ (Left action button) - Punch / Hit / Light Attack
  TRIANGLE: 3,    // △ (Top action button) - Uppercut / Launcher / Heavy
  L1: 4,          // Left Shoulder - Ult 3 / Cycle weapon left
  R1: 5,          // Right Shoulder - Ult 1
  L2: 6,          // Left Trigger - Ult 4 / Alt Dash
  R2: 7,          // Right Trigger - Ult 2
  SHARE: 8,       // Share / Create button - Toggle Moves / Character info
  OPTIONS: 9,     // Options / Start button - Reset Round / Pause
  L3: 10,         // Left Stick Click - Switch Weapon / Special
  R3: 11,         // Right Stick Click - Ult 5 (Nuke / Max Super)
  DPAD_UP: 12,    // D-Pad Up
  DPAD_DOWN: 13,  // D-Pad Down - Crouch / Ground Attack
  DPAD_LEFT: 14,  // D-Pad Left - Move Left
  DPAD_RIGHT: 15, // D-Pad Right - Move Right
  PS_HOME: 16,    // PlayStation Home button
  TOUCHPAD: 17,   // DualShock 4 / DualSense Touchpad Click
} as const;

export type PSButtonName = keyof typeof PS_BUTTONS;

export interface GamepadStickState {
  x: number;
  y: number;
  left: boolean;
  right: boolean;
  down: boolean;
  up: boolean;
  magnitude: number;
}

export interface GamepadActionState {
  left: boolean;
  right: boolean;
  down: boolean;
  up: boolean;
  punch: boolean;
  uppercut: boolean;
  dash: boolean;
  ultimate1: boolean;
  ultimate2: boolean;
  ultimate3: boolean;
  ultimate4: boolean;
  ultimate5: boolean;
  switchWeapon: boolean;
  resetRound: boolean;
  toggleMoves: boolean;
  confirm: boolean;
  back: boolean;
}

export interface GamepadButtonEdgeTracker {
  prevButtons: boolean[];
  update: (currentButtons: boolean[]) => {
    isDown: (index: number) => boolean;
    justPressed: (index: number) => boolean;
    justReleased: (index: number) => boolean;
  };
  reset: () => void;
}

/**
 * Creates a button state edge tracker for one-shot vs held input distinction
 */
export function createGamepadEdgeTracker(buttonCount = 18): GamepadButtonEdgeTracker {
  let prev = new Array(buttonCount).fill(false);

  return {
    get prevButtons() {
      return prev;
    },
    update(currentButtons: boolean[]) {
      const current = currentButtons.slice(0, buttonCount);
      while (current.length < buttonCount) current.push(false);

      const isDownMap = current.map((val) => Boolean(val));
      const justPressedMap = current.map((val, idx) => Boolean(val && !prev[idx]));
      const justReleasedMap = current.map((val, idx) => Boolean(!val && prev[idx]));

      // Update prev for the next call
      prev = current;

      return {
        isDown: (index: number) => Boolean(isDownMap[index]),
        justPressed: (index: number) => Boolean(justPressedMap[index]),
        justReleased: (index: number) => Boolean(justReleasedMap[index]),
      };
    },
    reset() {
      prev = new Array(buttonCount).fill(false);
    },
  };
}

/**
 * Checks if a connected gamepad device string corresponds to a Sony PlayStation controller
 */
export function isPlayStationGamepad(id: string): boolean {
  if (!id) return false;
  const lower = id.toLowerCase();
  return (
    lower.includes('playstation') ||
    lower.includes('dualsense') ||
    lower.includes('dualshock') ||
    lower.includes('sony') ||
    lower.includes('054c') || // Sony USB Vendor ID
    lower.includes('ps4') ||
    lower.includes('ps5') ||
    lower.includes('ps3') ||
    lower.includes('wireless controller') // standard macOS/iOS name for DualShock & DualSense
  );
}

/**
 * Returns a friendly display name for the connected gamepad
 */
export function getFriendlyGamepadName(id: string): string {
  if (!id) return 'Gamepad';
  const lower = id.toLowerCase();
  if (lower.includes('dualsense') || lower.includes('ps5')) {
    return 'PlayStation DualSense (PS5)';
  }
  if (lower.includes('dualshock') || lower.includes('ps4')) {
    return 'PlayStation DualShock 4 (PS4)';
  }
  if (lower.includes('ps3')) {
    return 'PlayStation 3 Controller';
  }
  if (lower.includes('sony') || lower.includes('054c')) {
    return 'Sony PlayStation Controller';
  }
  return 'PlayStation / Gamepad Controller';
}

/**
 * Computes deadzone-clamped directional intents from an analog stick
 */
export function computeGamepadStickState(
  axisX: number,
  axisY: number,
  deadzone = 0.22
): GamepadStickState {
  const x = Math.abs(axisX) < deadzone ? 0 : axisX;
  const y = Math.abs(axisY) < deadzone ? 0 : axisY;
  const magnitude = Math.min(1, Math.hypot(x, y));

  return {
    x,
    y,
    left: x < -deadzone,
    right: x > deadzone,
    down: y > deadzone,
    up: y < -deadzone,
    magnitude,
  };
}

/**
 * Maps standard PlayStation buttons & stick values to high-level game combat actions
 */
export function mapGamepadToCombatActions(
  buttons: boolean[],
  leftStick: GamepadStickState,
  justPressed: (btnIndex: number) => boolean
): GamepadActionState {
  const isDown = (idx: number) => Boolean(buttons[idx]);

  // Movement: Left Stick or D-Pad
  const left = leftStick.left || isDown(PS_BUTTONS.DPAD_LEFT);
  const right = leftStick.right || isDown(PS_BUTTONS.DPAD_RIGHT);
  const down = leftStick.down || isDown(PS_BUTTONS.DPAD_DOWN);
  const up = leftStick.up || isDown(PS_BUTTONS.DPAD_UP);

  // Combat Verbs:
  // Punch: Square (▢)
  const punch = isDown(PS_BUTTONS.SQUARE);

  // Uppercut: Triangle (△)
  const uppercut = isDown(PS_BUTTONS.TRIANGLE);

  // Dash: Cross (✕) or Left Trigger (L2)
  const dash = isDown(PS_BUTTONS.CROSS) || isDown(PS_BUTTONS.L2);

  // Ultimates (edge triggered or held):
  // Ult 1: R1 or Circle (◯)
  const ultimate1 = justPressed(PS_BUTTONS.R1) || justPressed(PS_BUTTONS.CIRCLE);

  // Ult 2: R2
  const ultimate2 = justPressed(PS_BUTTONS.R2);

  // Ult 3: L1
  const ultimate3 = justPressed(PS_BUTTONS.L1);

  // Ult 4: L2 (if tapped while not dashing) or R1+L1 combination
  const ultimate4 = justPressed(PS_BUTTONS.L2) || (isDown(PS_BUTTONS.L1) && justPressed(PS_BUTTONS.R1));

  // Ult 5: R3 (Right Stick Click)
  const ultimate5 = justPressed(PS_BUTTONS.R3);

  // Weapon switch (for Gun Girl): L3 or D-Pad Up
  const switchWeapon = justPressed(PS_BUTTONS.L3) || justPressed(PS_BUTTONS.DPAD_UP);

  // System controls:
  const resetRound = justPressed(PS_BUTTONS.OPTIONS);
  const toggleMoves = justPressed(PS_BUTTONS.SHARE) || justPressed(PS_BUTTONS.TOUCHPAD);

  // Menu navigation:
  const confirm = justPressed(PS_BUTTONS.CROSS);
  const back = justPressed(PS_BUTTONS.CIRCLE);

  return {
    left,
    right,
    down,
    up,
    punch,
    uppercut,
    dash,
    ultimate1,
    ultimate2,
    ultimate3,
    ultimate4,
    ultimate5,
    switchWeapon,
    resetRound,
    toggleMoves,
    confirm,
    back,
  };
}

export interface RumbleOptions {
  duration?: number;
  strongMagnitude?: number;
  weakMagnitude?: number;
}

/**
 * Triggers DualSense / DualShock haptic rumble safely if supported by the browser
 */
export function triggerGamepadRumble(gamepad: Gamepad | null, options: RumbleOptions = {}): void {
  if (!gamepad) return;

  const duration = options.duration ?? 120;
  const strongMagnitude = options.strongMagnitude ?? 0.6;
  const weakMagnitude = options.weakMagnitude ?? 0.4;

  try {
    const actuator = (gamepad as any).vibrationActuator;
    if (actuator && typeof actuator.playEffect === 'function') {
      actuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration,
        weakMagnitude,
        strongMagnitude,
      }).catch(() => {
        // Silently catch unsupported effects
      });
    }
  } catch {
    // Unsupported or permission error
  }
}

/**
 * PlayStation visual button symbol data
 */
export const PS_SYMBOLS = {
  SQUARE: {
    label: '▢',
    name: 'Square',
    color: '#f43f5e', // Pinkish Red (PS Square)
    glow: 'rgba(244, 63, 94, 0.5)',
  },
  TRIANGLE: {
    label: '△',
    name: 'Triangle',
    color: '#10b981', // Emerald Green (PS Triangle)
    glow: 'rgba(16, 185, 129, 0.5)',
  },
  CROSS: {
    label: '✕',
    name: 'Cross',
    color: '#38bdf8', // Cyan Blue (PS Cross)
    glow: 'rgba(56, 189, 248, 0.5)',
  },
  CIRCLE: {
    label: '◯',
    name: 'Circle',
    color: '#ef4444', // Red (PS Circle)
    glow: 'rgba(239, 68, 68, 0.5)',
  },
  R1: {
    label: 'R1',
    name: 'R1 Bumper',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.4)',
  },
  R2: {
    label: 'R2',
    name: 'R2 Trigger',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.4)',
  },
  L1: {
    label: 'L1',
    name: 'L1 Bumper',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.4)',
  },
  L2: {
    label: 'L2',
    name: 'L2 Trigger',
    color: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.4)',
  },
  L3: {
    label: 'L3',
    name: 'Left Stick Click',
    color: '#cbd5e1',
    glow: 'rgba(203, 213, 225, 0.3)',
  },
  R3: {
    label: 'R3',
    name: 'Right Stick Click',
    color: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.4)',
  },
  OPTIONS: {
    label: 'OPTIONS',
    name: 'Options',
    color: '#e2e8f0',
    glow: 'rgba(226, 232, 240, 0.3)',
  },
  SHARE: {
    label: 'SHARE',
    name: 'Share / Create',
    color: '#94a3b8',
    glow: 'rgba(148, 163, 184, 0.3)',
  },
  DPAD: {
    label: 'D-PAD',
    name: 'Directional Pad',
    color: '#cbd5e1',
    glow: 'rgba(203, 213, 225, 0.3)',
  },
  STICK: {
    label: 'L-STICK',
    name: 'Left Analog Stick',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.3)',
  },
} as const;
