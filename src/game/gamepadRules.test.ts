/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PS_BUTTONS,
  isPlayStationGamepad,
  getFriendlyGamepadName,
  computeGamepadStickState,
  createGamepadEdgeTracker,
  mapGamepadToCombatActions,
} from './gamepadRules';

test('isPlayStationGamepad identifies PlayStation hardware variants and rejects non-PS controllers', () => {
  // PlayStation hardware
  assert.equal(isPlayStationGamepad('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'), true);
  assert.equal(isPlayStationGamepad('Sony DualSense Wireless Controller'), true);
  assert.equal(isPlayStationGamepad('DualShock 4 USB Wireless Adaptor'), true);
  assert.equal(isPlayStationGamepad('PS5 DualSense Controller'), true);
  assert.equal(isPlayStationGamepad('PS4 Controller (STANDARD GAMEPAD)'), true);
  assert.equal(isPlayStationGamepad('Wireless Controller'), true); // macOS/iOS DualSense label

  // Non-PS
  assert.equal(isPlayStationGamepad('Xbox 360 Controller'), false);
  assert.equal(isPlayStationGamepad('Standard PC USB Gamepad'), false);
  assert.equal(isPlayStationGamepad(''), false);
});

test('getFriendlyGamepadName formats identifiable PS console controllers', () => {
  assert.equal(getFriendlyGamepadName('Sony DualSense (Vendor: 054c)'), 'PlayStation DualSense (PS5)');
  assert.equal(getFriendlyGamepadName('DualShock 4 Controller'), 'PlayStation DualShock 4 (PS4)');
  assert.equal(getFriendlyGamepadName('Sony PS3 Gamepad'), 'PlayStation 3 Controller');
  assert.equal(getFriendlyGamepadName('Standard USB Gamepad'), 'PlayStation / Gamepad Controller');
});

test('computeGamepadStickState clamps deadzones and calculates active directions', () => {
  // Inside center deadzone (0.1, -0.1 < 0.22)
  const idle = computeGamepadStickState(0.1, -0.1, 0.22);
  assert.equal(idle.left, false);
  assert.equal(idle.right, false);
  assert.equal(idle.down, false);
  assert.equal(idle.up, false);
  assert.equal(idle.x, 0);
  assert.equal(idle.y, 0);

  // Moving Right and Down
  const moveRightDown = computeGamepadStickState(0.85, 0.7, 0.22);
  assert.equal(moveRightDown.right, true);
  assert.equal(moveRightDown.left, false);
  assert.equal(moveRightDown.down, true);
  assert.equal(moveRightDown.up, false);
  assert.ok(moveRightDown.magnitude > 0.8);

  // Moving Left and Up
  const moveLeftUp = computeGamepadStickState(-0.9, -0.8, 0.22);
  assert.equal(moveLeftUp.left, true);
  assert.equal(moveLeftUp.right, false);
  assert.equal(moveLeftUp.up, true);
  assert.equal(moveLeftUp.down, false);
});

test('createGamepadEdgeTracker tracks button hold, justPressed edge, and release', () => {
  const tracker = createGamepadEdgeTracker(18);

  // Frame 1: Square (index 2) pressed
  const frame1Buttons = new Array(18).fill(false);
  frame1Buttons[PS_BUTTONS.SQUARE] = true;
  const f1 = tracker.update(frame1Buttons);

  assert.equal(f1.isDown(PS_BUTTONS.SQUARE), true);
  assert.equal(f1.justPressed(PS_BUTTONS.SQUARE), true);
  assert.equal(f1.justReleased(PS_BUTTONS.SQUARE), false);

  // Frame 2: Square held down continuously
  const frame2Buttons = new Array(18).fill(false);
  frame2Buttons[PS_BUTTONS.SQUARE] = true;
  const f2 = tracker.update(frame2Buttons);

  assert.equal(f2.isDown(PS_BUTTONS.SQUARE), true);
  assert.equal(f2.justPressed(PS_BUTTONS.SQUARE), false, 'Held button must not retrigger justPressed');
  assert.equal(f2.justReleased(PS_BUTTONS.SQUARE), false);

  // Frame 3: Square released, Triangle (index 3) pressed
  const frame3Buttons = new Array(18).fill(false);
  frame3Buttons[PS_BUTTONS.TRIANGLE] = true;
  const f3 = tracker.update(frame3Buttons);

  assert.equal(f3.isDown(PS_BUTTONS.SQUARE), false);
  assert.equal(f3.justReleased(PS_BUTTONS.SQUARE), true);
  assert.equal(f3.justPressed(PS_BUTTONS.TRIANGLE), true);

  // Reset
  tracker.reset();
  assert.equal(tracker.prevButtons.every((b) => b === false), true);
});

test('mapGamepadToCombatActions maps PS face buttons, bumpers, triggers, and sticks', () => {
  const idleStick = computeGamepadStickState(0, 0);
  const buttons = new Array(18).fill(false);

  // Press Square -> Punch
  buttons[PS_BUTTONS.SQUARE] = true;
  let actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.SQUARE);
  assert.equal(actions.punch, true);
  assert.equal(actions.uppercut, false);
  assert.equal(actions.dash, false);

  // Press Triangle -> Uppercut
  buttons[PS_BUTTONS.SQUARE] = false;
  buttons[PS_BUTTONS.TRIANGLE] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.TRIANGLE);
  assert.equal(actions.punch, false);
  assert.equal(actions.uppercut, true);

  // Press Cross -> Dash & Confirm
  buttons[PS_BUTTONS.TRIANGLE] = false;
  buttons[PS_BUTTONS.CROSS] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.CROSS);
  assert.equal(actions.dash, true);
  assert.equal(actions.confirm, true);

  // Press R1 -> Ultimate 1
  buttons[PS_BUTTONS.CROSS] = false;
  buttons[PS_BUTTONS.R1] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.R1);
  assert.equal(actions.ultimate1, true);

  // Press R2 -> Ultimate 2
  buttons[PS_BUTTONS.R1] = false;
  buttons[PS_BUTTONS.R2] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.R2);
  assert.equal(actions.ultimate2, true);

  // Press L1 -> Ultimate 3
  buttons[PS_BUTTONS.R2] = false;
  buttons[PS_BUTTONS.L1] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.L1);
  assert.equal(actions.ultimate3, true);

  // Press L2 -> Ultimate 4 / Alt Dash
  buttons[PS_BUTTONS.L1] = false;
  buttons[PS_BUTTONS.L2] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.L2);
  assert.equal(actions.ultimate4, true);
  assert.equal(actions.dash, true);

  // Press R3 -> Ultimate 5
  buttons[PS_BUTTONS.L2] = false;
  buttons[PS_BUTTONS.R3] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.R3);
  assert.equal(actions.ultimate5, true);

  // Press L3 -> Switch Weapon
  buttons[PS_BUTTONS.R3] = false;
  buttons[PS_BUTTONS.L3] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.L3);
  assert.equal(actions.switchWeapon, true);

  // Press Options -> Reset Round
  buttons[PS_BUTTONS.L3] = false;
  buttons[PS_BUTTONS.OPTIONS] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, (idx) => idx === PS_BUTTONS.OPTIONS);
  assert.equal(actions.resetRound, true);

  // D-pad Left + D-pad Down
  buttons[PS_BUTTONS.OPTIONS] = false;
  buttons[PS_BUTTONS.DPAD_LEFT] = true;
  buttons[PS_BUTTONS.DPAD_DOWN] = true;
  actions = mapGamepadToCombatActions(buttons, idleStick, () => false);
  assert.equal(actions.left, true);
  assert.equal(actions.down, true);
  assert.equal(actions.right, false);
});
