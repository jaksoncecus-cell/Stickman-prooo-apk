import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_LIST, PLAYABLE_CHARACTERS } from './characters';
import { getFighterPresentation } from './uiPresentation';
import {
  AIMBOT_SCALE,
  AIMBOT_MAX_HP,
  AIMBOT_COMBO_MAX_HITS,
  AIMBOT_COMBO_WINDOW_FRAMES,
  AIMBOT_SNAP_DASH_COOLDOWN_FRAMES,
  AIMBOT_MAX_SNAP_DISTANCE,
  AIMBOT_SNAP_TRIGGER_RANGE_PX,
  AIMBOT_BOUNCE_COOLDOWN_FRAMES,
  AIMBOT_UPPERCUT_COOLDOWN_FRAMES,
  AIMBOT_MAX_SIPHON_STACKS,
  AIMBOT_SIPHON_DURATION_FRAMES,
  AIMBOT_STRIKE_GAP,
  AIMBOT_MAX_AIR_SNAP_HEIGHT,
  AIMBOT_SKY_TOTAL_FRAMES,
  canExecuteAimbotSnapDash,
  shouldAimbotM1SnapDash,
  computeAimbotAutoFaceDir,
  computeAimbotAutoLockSnap,
  computeAimbotDamageMultiplier,
  computeAimbotWeakenedMultiplier,
  getAimbotLifestealRate,
  computeAimbotLifestealHeal,
  createAimbotSkyCutscene,
  stepAimbotSkyCutscene,
} from './aimbotGraphics';
import {
  AIMBOT_BOUNCE_COOLDOWN_FRAMES as RULES_BOUNCE_CD,
  AIMBOT_UPPERCUT_COOLDOWN_FRAMES as RULES_UPPERCUT_CD,
  canExecuteAimbotBounce,
  canExecuteAimbotUppercut,
  calculateHitReaction,
  computeFighterMaxHp,
  computeFighterUltimateGainMultiplier,
  addUltimateCharge,
  ULTIMATE_GAINS,
  applyHorizontalFriction,
  isOffensiveActionState,
} from './combatRules';

test('Aimbot roster entry, 1M price, presentation card, and tuned 750 HP', () => {
  const char = PLAYABLE_CHARACTERS.aimbot;
  assert.ok(char);
  assert.equal(char.id, 'aimbot');
  assert.equal(char.name, 'Aimbot');
  assert.equal(char.price, 1000000);
  assert.equal(char.isFree, false);
  assert.equal(char.comboCount, 6);
  assert.equal(AIMBOT_COMBO_MAX_HITS, 6);
  assert.equal(AIMBOT_COMBO_WINDOW_FRAMES, 72);
  assert.equal(AIMBOT_SNAP_DASH_COOLDOWN_FRAMES, 45);
  assert.equal(AIMBOT_MAX_SNAP_DISTANCE, 420);
  assert.equal(AIMBOT_SNAP_TRIGGER_RANGE_PX, 140);
  assert.equal(AIMBOT_SCALE, 1.12);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'aimbot'));

  assert.equal(computeFighterMaxHp('aimbot'), 750);
  assert.equal(AIMBOT_MAX_HP, 750);

  assert.ok(char.ultimates.ult1);
  assert.ok(char.ultimates.ult2);
  assert.ok(char.ultimates.ult3);
  assert.ok(char.ultimates.ult4);
  assert.equal(char.ultimates.ult1.damage, 110);
  assert.equal(char.ultimates.ult2.damage, 130);
  assert.equal(char.ultimates.ult3.damage, 155);
  assert.equal(char.ultimates.ult4.damage, 190);

  const pres = getFighterPresentation('aimbot');
  assert.equal(pres.code, 'AIMB');
  assert.equal(pres.accentHex, '#22d3ee');
  assert.equal(pres.secondaryHex, '#ef4444');
});

test('Aimbot Auto-Lock snap caps regular single-click dash distance, supports uncapped Ult snaps, wraps walls, and caps air pursuit', () => {
  // Default click snap from 150 toward 1050 (target 974) is capped to 150 + 420 = 570
  const cappedRight = computeAimbotAutoLockSnap(150, 600, 1050, 600, 1280, 80, 600);
  assert.equal(cappedRight.targetX, 150 + AIMBOT_MAX_SNAP_DISTANCE);
  assert.equal(cappedRight.targetY, 600);
  assert.equal(cappedRight.dir, 1);
  assert.equal(cappedRight.dashedDistance, AIMBOT_MAX_SNAP_DISTANCE);

  // Uncapped snap (Infinity, used by Ultimates) dashes all the way across the arena
  const snapRight = computeAimbotAutoLockSnap(150, 600, 1050, 600, 1280, 80, 600, AIMBOT_STRIKE_GAP, false, Infinity);
  assert.equal(snapRight.targetX, 1050 - AIMBOT_STRIKE_GAP);
  assert.equal(snapRight.targetY, 600);
  assert.equal(snapRight.dir, 1);
  assert.ok(snapRight.dashedDistance > 800);

  // Mid-range snap from right to left (capped to 420px max)
  const snapLeft = computeAimbotAutoLockSnap(700, 600, 280, 600, 1280, 80, 600);
  assert.equal(snapLeft.targetX, 280 + AIMBOT_STRIKE_GAP);
  assert.equal(snapLeft.dir, -1);

  // Snap dash cooldown guard: blocks >140px gap-closes while on cooldown, allows close melee <=140px and bypasses for Ults
  assert.equal(canExecuteAimbotSnapDash(0, 300), true);
  assert.equal(canExecuteAimbotSnapDash(20, 300), false);
  assert.equal(canExecuteAimbotSnapDash(20, 120), true);
  assert.equal(canExecuteAimbotSnapDash(20, 300, true), true);

  // Opponent pinned against left wall -> wraps to open side on right and faces left (-1)
  const leftWallSnap = computeAimbotAutoLockSnap(80, 600, 100, 600, 1280, 80, 600);
  assert.ok(leftWallSnap.targetX >= 96);
  assert.equal(leftWallSnap.dir, -1);

  // Opponent pinned against right wall -> wraps to open side on left and faces right (1)
  const rightWallSnap = computeAimbotAutoLockSnap(1200, 600, 1180, 600, 1280, 80, 600);
  assert.ok(rightWallSnap.targetX <= 1280 - 96);
  assert.equal(rightWallSnap.dir, 1);

  // Slight hop/near-floor target (<=60px above floor) snaps cleanly to floorY (prevents floating)
  const nearFloorSnap = computeAimbotAutoLockSnap(300, 600, 750, 565, 1280, 80, 600);
  assert.equal(nearFloorSnap.targetY, 600);

  // High airborne enemy pursuit is capped at AIMBOT_MAX_AIR_SNAP_HEIGHT (125px) above floor
  const highAirSnap = computeAimbotAutoLockSnap(300, 600, 750, 200, 1280, 80, 600);
  assert.equal(highAirSnap.targetY, 600 - AIMBOT_MAX_AIR_SNAP_HEIGHT);
  assert.equal(highAirSnap.dir, 1);

  // groundOnly moves (uppercut / lock slam) always snap straight to floorY
  const groundOnlySnap = computeAimbotAutoLockSnap(300, 480, 750, 320, 1280, 80, 600, AIMBOT_STRIKE_GAP, true);
  assert.equal(groundOnlySnap.targetY, 600);
});

test('Aimbot standard M1 does not dash-grind across the map and automatically faces the opponent', () => {
  assert.equal(shouldAimbotM1SnapDash(), false);
  assert.equal(computeAimbotAutoFaceDir(300, 750, -1), 1);
  assert.equal(computeAimbotAutoFaceDir(750, 300, 1), -1);
  assert.equal(computeAimbotAutoFaceDir(500, 500.4, -1), -1);
  assert.equal(computeAimbotAutoFaceDir(500, 500.4, 1), 1);
});

test('Aimbot Uppercut anti-spam cooldown and anti-air launch guards', () => {
  assert.equal(AIMBOT_UPPERCUT_COOLDOWN_FRAMES, 96);
  assert.equal(RULES_UPPERCUT_CD, 96);

  // Grounded, cooldown 0, grounded opponent -> allowed
  assert.equal(canExecuteAimbotUppercut(0, 600, 600, 'idle', 600, false), true);
  // Active cooldown -> blocked
  assert.equal(canExecuteAimbotUppercut(30, 600, 600, 'idle', 600, false), false);
  // Attacker still high in mid-air -> blocked
  assert.equal(canExecuteAimbotUppercut(0, 520, 600, 'idle', 600, false), false);
  // Opponent already launched -> blocked
  assert.equal(canExecuteAimbotUppercut(0, 600, 600, 'hit_launch', 540, true), false);
  // Opponent high in air -> blocked
  assert.equal(canExecuteAimbotUppercut(0, 600, 600, 'hit_1', 420, true), false);
});

test('Aimbot Target-Lock Calibration multipliers and balanced lifesteal conversion', () => {
  assert.equal(AIMBOT_MAX_SIPHON_STACKS, 5);
  assert.equal(AIMBOT_SIPHON_DURATION_FRAMES, 360);

  assert.equal(computeAimbotDamageMultiplier(0), 1.0);
  assert.equal(computeAimbotDamageMultiplier(3), 1.12);
  assert.equal(computeAimbotDamageMultiplier(5), 1.2);
  assert.equal(computeAimbotDamageMultiplier(99), 1.2);

  assert.equal(computeAimbotWeakenedMultiplier(0), 1.0);
  assert.equal(computeAimbotWeakenedMultiplier(5), 0.85);
  assert.equal(computeAimbotWeakenedMultiplier(99), 0.85);

  assert.equal(getAimbotLifestealRate('hit_1'), 0);
  assert.equal(getAimbotLifestealRate('aimbot_punch_1'), 0.15);
  assert.equal(getAimbotLifestealRate('aimbot_ult1_tick'), 0.18);
  assert.equal(getAimbotLifestealRate('aimbot_ult2_finish'), 0.2);
  assert.equal(getAimbotLifestealRate('aimbot_ult3_tick'), 0.25);
  assert.equal(getAimbotLifestealRate('aimbot_ult4_final_slam'), 0.15);

  const heal1 = computeAimbotLifestealHeal(100, 'aimbot_ult3_finish', 500, 750);
  assert.equal(heal1.healAmount, 25);
  assert.equal(heal1.nextHp, 525);

  const cappedHeal = computeAimbotLifestealHeal(200, 'aimbot_ult3_finish', 735, 750);
  assert.equal(cappedHeal.healAmount, 15);
  assert.equal(cappedHeal.nextHp, 750);
});

test('Aimbot balanced multi-hit ultimates, 6-hit combo, bounce CD, and Ult 4 32-hit cutscene', () => {
  assert.equal(AIMBOT_BOUNCE_COOLDOWN_FRAMES, 120);
  assert.equal(RULES_BOUNCE_CD, 120);
  assert.equal(canExecuteAimbotBounce(0, true), true);
  assert.equal(canExecuteAimbotBounce(12, true), false);
  assert.equal(canExecuteAimbotBounce(0, false), false);

  // 6-hit combo sum: 11 + 13 + 15 + 17 + 20 + 26 = 102
  const comboSum = [1, 2, 3, 4, 5, 6]
    .map((n) => calculateHitReaction(`aimbot_punch_${n}`, 1).damage)
    .reduce((a, b) => a + b, 0);
  assert.equal(comboSum, 102);
  assert.equal(calculateHitReaction('aimbot_uppercut', 1).damage, 24);
  assert.equal(calculateHitReaction('aimbot_bounce_slam', 1).damage, 28);

  // Ult 1: 13 ticks (6*13 = 78) + 1 finish (32) = 110 (14 hits)
  const ult1Sum =
    calculateHitReaction('aimbot_ult1_tick', 1).damage * 13 +
    calculateHitReaction('aimbot_ult1_finish', 1).damage;
  assert.equal(ult1Sum, 110);

  // Ult 2: 19 ticks (5*19 = 95) + 1 finish (35) = 130 (20 hits)
  const ult2Sum =
    calculateHitReaction('aimbot_ult2_tick', 1).damage * 19 +
    calculateHitReaction('aimbot_ult2_finish', 1).damage;
  assert.equal(ult2Sum, 130);

  // Ult 3: 23 ticks (5*23 = 115) + 1 finish (40) = 155 (24 hits)
  const ult3Sum =
    calculateHitReaction('aimbot_ult3_tick', 1).damage * 23 +
    calculateHitReaction('aimbot_ult3_finish', 1).damage;
  assert.equal(ult3Sum, 155);

  // Ult 4 cutscene: 1 sky_slam_hit (14) + 30 air_punch_hit (4*30 = 120) + 1 final_slam_hit (56) = 190 (32 hits)
  let scene = createAimbotSkyCutscene({
    casterIsPlayer: true,
    casterX: 300,
    casterY: 600,
    targetX: 800,
    floorY: 600,
    width: 1280,
    height: 720,
    dir: 1,
    defenderColor: '#f8fafc',
  });

  const collectedEvents: string[] = [];
  for (let frame = 0; frame < AIMBOT_SKY_TOTAL_FRAMES; frame++) {
    const stepped = stepAimbotSkyCutscene(scene, 1);
    scene = stepped.state;
    collectedEvents.push(...stepped.events);
  }
  assert.equal(scene.active, false);
  assert.equal(collectedEvents.length, 32);
  assert.equal(collectedEvents.filter((e) => e === 'sky_slam_hit').length, 1);
  assert.equal(collectedEvents.filter((e) => e === 'air_punch_hit').length, 30);
  assert.equal(collectedEvents.filter((e) => e === 'final_slam_hit').length, 1);

  const ult4Sum =
    calculateHitReaction('aimbot_ult4_sky_slam', 1).damage +
    calculateHitReaction('aimbot_ult4_air_punch', 1).damage * 30 +
    calculateHitReaction('aimbot_ult4_final_slam', 1).damage;
  assert.equal(ult4Sum, 190);

  for (const state of [
    'aimbot_ground_bounce',
    'aimbot_ult1_blitz',
    'aimbot_ult2_barrage',
    'aimbot_ult3_siphon',
    'aimbot_ult4_skycutscene',
  ]) {
    assert.equal(isOffensiveActionState(state), true);
  }
  assert.equal(applyHorizontalFriction(20, 'aimbot_ult1_blitz', false), 20 * 0.94);
  assert.equal(applyHorizontalFriction(20, 'aimbot_ult4_skycutscene', true), 20 * 0.94);
});

test('Aimbot ultimate loads significantly slower (0.22x multiplier)', () => {
  assert.equal(computeFighterUltimateGainMultiplier('aimbot'), 0.22);
  assert.equal(computeFighterUltimateGainMultiplier('white'), 1.0);
  assert.equal(computeFighterUltimateGainMultiplier('legoman3'), 1.0);

  // Gaining 100 on standard fighter yields 100
  assert.equal(addUltimateCharge(0, 100, 'legoman'), 100);
  // Gaining 100 on aimbot yields only 22 (more than 4.5x slower)
  assert.equal(addUltimateCharge(0, 100, 'aimbot'), 22);

  // Passive ticks scale down for aimbot
  const aimbotPassive = addUltimateCharge(0, ULTIMATE_GAINS.PASSIVE_TICK, 'aimbot');
  assert.ok(aimbotPassive < ULTIMATE_GAINS.PASSIVE_TICK);
});
