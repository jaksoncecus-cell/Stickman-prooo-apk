import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHitReaction,
  isOffensiveActionState,
  interpolateAngle,
  clampWallBounce,
  computeComboScale,
  computeJoystickState,
  addUltimateCharge,
  computeFighterUltimateGainMultiplier,
  updateEvadeCharges,
  computeFlashVortexOrbitPoint,
  canExecuteLightUppercut,
  computeSupermanHoverY,
  canThrowMechGrenade,
  MECH_GRENADE_COOLDOWN_FRAMES,
  canSpawnActiveClone,
  MAX_ACTIVE_CLONES,
  CLONER_FAR_M1_COOLDOWN_FRAMES,
  QATTARA_FAR_M1_COOLDOWN_FRAMES,
  DRAGON2_FAR_M1_COOLDOWN_FRAMES,
  LIGHTNING2_FAR_M1_COOLDOWN_FRAMES,
  WHITE2_FAR_M1_COOLDOWN_FRAMES,
  WHITE2_GROUND_BOUNCE_COOLDOWN_FRAMES,
  WHITE2_FLOW_STEP_COOLDOWN_FRAMES,
  WHITE2_MAX_FLOW_EXTENDS_PER_COMBO,
  WHITE2_FLOW_ULT_GAIN,
  canExecuteWhite2FlowStep,
  computeFighterMaxHp,
  stepQattaraSwordWaveState,
  isClonerCloneSpawnAllowed,
  ULTIMATE_GAINS,
  BUBBLEGUM2_FAR_M1_COOLDOWN_FRAMES,
  BUBBLEGUM2_TRAP_COOLDOWN_FRAMES,
  canDropBubblegum2Trap,
  CRAG_FAR_M1_COOLDOWN_FRAMES,
  BOXER_FAR_M1_COOLDOWN_FRAMES,
  computeFighterMaxEvades,
  applyHorizontalFriction,
  MECCA_FAR_M1_COOLDOWN_FRAMES,
  MECCA_TRAP_COOLDOWN_FRAMES,
  canDropMeccaTrap,
  TENTACLE_FAR_M1_COOLDOWN_FRAMES,
  TENTACLE_TRAP_COOLDOWN_FRAMES,
  canDropTentacleTrap,
  WARRIOR_FAR_M1_COOLDOWN_FRAMES,
  WARRIOR_BOUNCE_COOLDOWN_FRAMES,
  canExecuteWarriorBounce,
  GUNGIRL_SWITCH_COOLDOWN_FRAMES,
  canSwitchGunGirlWeapon,
  MONKEYKING_FAR_M1_COOLDOWN_FRAMES,
  isCinematicUltState,
  isCutsceneOrUltGrabLock,
  shouldAiBreakoutEvade,
  computeSmartEvadeDashDir,
  isProjectileThreateningAi,
  isOpponentFacingTarget,
} from './combatRules';
import {
  GUNGIRL_SCALE,
  GUNGIRL_WEAPONS,
  GUNGIRL_WEAPON_SPECS,
  cycleGunGirlWeapon,
} from './gunGirlGraphics';
import {
  MONKEYKING_SCALE,
  createMonkeyAerialStaff,
  stepMonkeyAerialStaffState,
  computeMonkeyHandCatchReachPose,
} from './monkeyKingGraphics';
import {
  WARRIOR_SCALE,
  WARRIOR_MAX_SIPHON_STACKS,
  WARRIOR_SIPHON_DURATION_FRAMES,
  computeWarriorDamageMultiplier,
  computeWarriorWeakenedMultiplier,
  getWarriorLifestealRate,
  computeWarriorLifestealHeal,
  computeWarriorGrapplePoint,
  WARRIOR_SKY_PUNCH_FRAMES,
  WARRIOR_SKY_TOTAL_FRAMES,
  createWarriorSkyCutscene,
  stepWarriorSkyCutscene,
  computeWarriorSkyArenaTransform,
} from './warriorGraphics';
import {
  MECCA_SCALE,
  computeMeccaHiddenPartsForState,
  computeMeccaSwarmPoint,
  stepMeccaDetachedPartState,
  stepMeccaTrapState,
} from './meccaGraphics';
import {
  TENTACLE_SCALE,
  computeTentacleWalkPoint,
  stepTentacleFloorSpikeState,
  stepTentacleSlimeTrapState,
  stepTentacleWrapCoilState,
  stepTentacleCageState,
} from './tentacleGraphics';
import { computeDragon2Pose, stepDragon2FireballState } from './dragon2Graphics';
import {
  stepSpidermanWebShotState,
  computeIronSpiderArmTip,
  computePendulumSwingPoint,
  stepSpidermanSwingArc,
  SPIDERMAN_FAR_M1_COOLDOWN_FRAMES,
} from './spidermanGraphics';
import {
  stepBubblegum2TrapShotState,
  stepBubblegum2PuddleState,
  stepBubblegum2MegaBubbleState,
} from './bubblegum2Graphics';
import {
  CRAG_SCALE,
  stepCragBoulderState,
  stepCragShockwaveState,
  stepCragPlanetaryMeteorState,
} from './cragGraphics';
import {
  LIGHTNING2_SCALE,
  stepLightning2CutsceneState,
  stepLightning2OrbState,
} from './lightning2Graphics';
import {
  computeWhite2ComboMultiplier,
  stepWhite2VacuumWaveState,
} from './white2Graphics';
import {
  BOXER_SCALE,
  BOXER_MADNESS_SCALE,
  BOXER_MADNESS_DURATION_FRAMES,
  stepBoxerShockwaveState,
  computeBoxerLegSwingPoint,
} from './boxerGraphics';

test('hit reactions compute correct damage and knockback', () => {
  const hit1 = calculateHitReaction('hit_1', 1);
  assert.equal(hit1.damage, 8);
  assert.equal(hit1.velX, 6);
  assert.equal(hit1.isHeavy, false);

  const hitLaunch = calculateHitReaction('hit_launch', -1);
  assert.equal(hitLaunch.damage, 24);
  assert.equal(hitLaunch.velX, -12);
  assert.equal(hitLaunch.velY, -34);
  assert.equal(hitLaunch.isHeavy, true);

  const megaPunch = calculateHitReaction('mega_punch', 1);
  assert.equal(megaPunch.damage, 95);
  assert.equal(megaPunch.velX, 40);
  assert.equal(megaPunch.velY, -18);
  assert.equal(megaPunch.isHeavy, true);

  // Lightning Boy legacy reactions (kept compatible)
  const kickHeavy = calculateHitReaction('kick_heavy', 1);
  assert.equal(kickHeavy.damage, 28);
  assert.equal(kickHeavy.velX, 32);
  assert.equal(kickHeavy.isHeavy, true);

  const lightningStrike = calculateHitReaction('lightning_strike', -1);
  assert.equal(lightningStrike.damage, 105);
  assert.equal(lightningStrike.velX, -48);
  assert.equal(lightningStrike.isHeavy, true);

  const thunderSlam = calculateHitReaction('thunder_slam', 1);
  assert.equal(thunderSlam.damage, 70);
  assert.equal(thunderSlam.velY, -24);
  assert.equal(thunderSlam.isHeavy, true);

  // Reworked Flash reactions & 3 Ultimates
  const flashJab = calculateHitReaction('flash_jab_1', 1);
  assert.equal(flashJab.damage, 9);
  assert.equal(flashJab.isHeavy, false);

  const flashSonic = calculateHitReaction('flash_sonic_5', 1);
  assert.equal(flashSonic.damage, 30);
  assert.equal(flashSonic.velX, 42);
  assert.equal(flashSonic.isHeavy, true);

  const flashCannon = calculateHitReaction('flash_cannon_beam', -1);
  assert.equal(flashCannon.damage, 115);
  assert.equal(flashCannon.velX, -48);
  assert.equal(flashCannon.isHeavy, true);

  const flashImp = calculateHitReaction('flash_infinite_mass_punch', 1);
  assert.equal(flashImp.damage, 95);
  assert.equal(flashImp.velX, 54);
  assert.equal(flashImp.velY, -20);
  assert.equal(flashImp.isHeavy, true);

  // Drag On reactions
  const dragonPunch = calculateHitReaction('dragon_punch', 1);
  assert.equal(dragonPunch.damage, 16);
  assert.equal(dragonPunch.velX, 10);
  assert.equal(dragonPunch.isHeavy, false);

  const dragonPushAway = calculateHitReaction('dragon_push_away', 1);
  assert.equal(dragonPushAway.damage, 24);
  assert.equal(dragonPushAway.velX, 42);
  assert.equal(dragonPushAway.isHeavy, true);

  const fatDragonSlam = calculateHitReaction('fat_dragon_slam', -1);
  assert.equal(fatDragonSlam.damage, 115);
  assert.equal(fatDragonSlam.velX, -14);
  assert.equal(fatDragonSlam.velY, -26);
  assert.equal(fatDragonSlam.isHeavy, true);

  const giganStrike = calculateHitReaction('gigan_dragon_strike', 1);
  assert.equal(giganStrike.damage, 10);
  assert.equal(giganStrike.velX, 4);

  // Titan Colossal reactions
  const titanM1 = calculateHitReaction('titan_heavy_1', 1);
  assert.equal(titanM1.damage, 38);
  assert.equal(titanM1.velX, 8);
  assert.equal(titanM1.isHeavy, true);

  const titanSlam = calculateHitReaction('titan_ground_slam', 1);
  assert.equal(titanSlam.damage, 60);
  assert.equal(titanSlam.velY, 22);
  assert.equal(titanSlam.isHeavy, true);

  const titanThrow = calculateHitReaction('titan_wall_throw', 1);
  assert.equal(titanThrow.damage, 45);
  assert.equal(titanThrow.velX, 50);

  const titanRock = calculateHitReaction('titan_rock_explosion', -1);
  assert.equal(titanRock.damage, 85);
  assert.equal(titanRock.velX, -22);

  const titanMega = calculateHitReaction('titan_mega_slamdown', 1);
  assert.equal(titanMega.damage, 65);
  assert.equal(titanMega.velY, 28);

  // Master reactions
  const masterFast1 = calculateHitReaction('master_fast_1', 1);
  assert.equal(masterFast1.damage, 8);
  assert.equal(masterFast1.velX, 3);
  assert.equal(masterFast1.isHeavy, false);

  const masterHeavy4 = calculateHitReaction('master_heavy_4', 1);
  assert.equal(masterHeavy4.damage, 22);
  assert.equal(masterHeavy4.velX, 18);
  assert.equal(masterHeavy4.isHeavy, true);

  const masterPush5 = calculateHitReaction('master_push_away_5', 1);
  assert.equal(masterPush5.damage, 32);
  assert.equal(masterPush5.velX, 44);
  assert.equal(masterPush5.isHeavy, true);

  const masterSlice = calculateHitReaction('master_karambit_slice', 1);
  assert.equal(masterSlice.damage, 30);
  assert.equal(masterSlice.velY, -36);
  assert.equal(masterSlice.isHeavy, true);

  const masterGut = calculateHitReaction('master_gut_punch', 1);
  assert.equal(masterGut.damage, 30);
  assert.equal(masterGut.isHeavy, true);

  const masterBullet = calculateHitReaction('master_minigun_bullet', 1);
  assert.equal(masterBullet.damage, 6);

  const masterMiniFinish = calculateHitReaction('master_minigun_finish', 1);
  assert.equal(masterMiniFinish.damage, 25);
  assert.equal(masterMiniFinish.isHeavy, true);

  // Light Sovereign reactions
  const lightM1 = calculateHitReaction('light_fast_1', 1);
  assert.equal(lightM1.damage, 8);
  assert.equal(lightM1.velX, 3.5);

  const lightBurst = calculateHitReaction('light_burst_5', 1);
  assert.equal(lightBurst.damage, 26);
  assert.equal(lightBurst.velX, 42);
  assert.equal(lightBurst.isHeavy, true);

  const lightUpper = calculateHitReaction('light_uppercut_slice', 1);
  assert.equal(lightUpper.damage, 30);
  assert.equal(lightUpper.velY, -32);
  assert.equal(lightUpper.isHeavy, true);

  const lightZigzagFinish = calculateHitReaction('light_zigzag_finish', -1);
  assert.equal(lightZigzagFinish.damage, 65);
  assert.equal(lightZigzagFinish.velX, -36);

  const lightSupernova = calculateHitReaction('light_supernova_blast', 1);
  assert.equal(lightSupernova.damage, 80);
  assert.equal(lightSupernova.velX, 46);
  assert.equal(lightSupernova.isHeavy, true);

  // Superman Man of Steel reactions & 3 Ultimates
  const supesJab = calculateHitReaction('superman_jab_1', 1);
  assert.equal(supesJab.damage, 10);
  assert.equal(supesJab.isHeavy, false);

  const supesBoom = calculateHitReaction('superman_boom_4', 1);
  assert.equal(supesBoom.damage, 28);
  assert.equal(supesBoom.velX, 44);
  assert.equal(supesBoom.isHeavy, true);

  const supesUpper = calculateHitReaction('superman_uppercut', 1);
  assert.equal(supesUpper.damage, 30);
  assert.equal(supesUpper.velY, -35);
  assert.equal(supesUpper.isHeavy, true);

  const supesArctic = calculateHitReaction('superman_arctic_shatter', -1);
  assert.equal(supesArctic.damage, 130);
  assert.equal(supesArctic.velX, -40);
  assert.equal(supesArctic.isHeavy, true);

  const supesNova = calculateHitReaction('superman_solar_nova', 1);
  assert.equal(supesNova.damage, 110);
  assert.equal(supesNova.velX, 52);
  assert.equal(supesNova.isHeavy, true);

  // Forge (Mech Engineer) reactions, grenade & 3 Ultimates
  const mechWrench = calculateHitReaction('mech_wrench_1', 1);
  assert.equal(mechWrench.damage, 11);
  assert.equal(mechWrench.isHeavy, false);

  const mechCannon = calculateHitReaction('mech_cannon_4', 1);
  assert.equal(mechCannon.damage, 28);
  assert.equal(mechCannon.velX, 44);
  assert.equal(mechCannon.isHeavy, true);

  const mechGrenade = calculateHitReaction('mech_grenade_blast', -1);
  assert.equal(mechGrenade.damage, 48);
  assert.equal(mechGrenade.velX, -36);
  assert.equal(mechGrenade.velY, -28);
  assert.equal(mechGrenade.isHeavy, true);

  const mechRail = calculateHitReaction('mech_rail_snipe', 1);
  assert.equal(mechRail.damage, 22);
  assert.equal(mechRail.isHeavy, true);

  const mechOverdrive = calculateHitReaction('mech_overdrive_finish', 1);
  assert.equal(mechOverdrive.damage, 95);
  assert.equal(mechOverdrive.velX, 52);
  assert.equal(mechOverdrive.isHeavy, true);

  // Cloner reactions
  const clonerJab = calculateHitReaction('cloner_jab_1', 1);
  assert.equal(clonerJab.damage, 11);
  assert.equal(clonerJab.isHeavy, false);

  const clonerSync = calculateHitReaction('cloner_sync_4', 1);
  assert.equal(clonerSync.damage, 26);
  assert.equal(clonerSync.velX, 44);
  assert.equal(clonerSync.isHeavy, true);

  const clonerAmbush = calculateHitReaction('cloner_far_ambush', -1);
  assert.equal(clonerAmbush.damage, 20);
  assert.equal(clonerAmbush.velX, -18);
  assert.equal(clonerAmbush.isHeavy, true);

  const clonerCloneHit = calculateHitReaction('cloner_clone_hit', 1);
  assert.equal(clonerCloneHit.damage, 12);
  assert.equal(clonerCloneHit.isHeavy, false);

  const clonerHive = calculateHitReaction('cloner_hive_finish', 1);
  assert.equal(clonerHive.damage, 68);
  assert.equal(clonerHive.velX, 54);
  assert.equal(clonerHive.isHeavy, true);

  // Qattara Swordmaster reactions
  const qSlash1 = calculateHitReaction('qattara_slash_1', 1);
  assert.equal(qSlash1.damage, 10);
  assert.equal(qSlash1.isHeavy, false);

  const qSlash5 = calculateHitReaction('qattara_slash_5', 1);
  assert.equal(qSlash5.damage, 30);
  assert.equal(qSlash5.velX, 46);
  assert.equal(qSlash5.isHeavy, true);

  const qUpper = calculateHitReaction('qattara_uppercut', 1);
  assert.equal(qUpper.damage, 28);
  assert.equal(qUpper.velY, -36);
  assert.equal(qUpper.isHeavy, true);

  const qWave = calculateHitReaction('qattara_wave_slash', -1);
  assert.equal(qWave.damage, 24);
  assert.equal(qWave.velX, -24);
  assert.equal(qWave.isHeavy, true);

  const qIai = calculateHitReaction('qattara_iai_detonate', 1);
  assert.equal(qIai.damage, 65);
  assert.equal(qIai.velX, 48);
  assert.equal(qIai.isHeavy, true);

  const qRain = calculateHitReaction('qattara_rain_finish', 1);
  assert.equal(qRain.damage, 80);
  assert.equal(qRain.velX, 54);
  assert.equal(qRain.isHeavy, true);

  // Drag On 2 (Full SVG Dragon) reactions
  const d2Claw = calculateHitReaction('dragon2_claw_1', 1);
  assert.equal(d2Claw.damage, 11);
  assert.equal(d2Claw.isHeavy, false);

  const d2Roar = calculateHitReaction('dragon2_roar_5', 1);
  assert.equal(d2Roar.damage, 30);
  assert.equal(d2Roar.velX, 48);
  assert.equal(d2Roar.isHeavy, true);

  const d2Upper = calculateHitReaction('dragon2_uppercut', 1);
  assert.equal(d2Upper.damage, 30);
  assert.equal(d2Upper.velY, -38);
  assert.equal(d2Upper.isHeavy, true);

  const d2Fire = calculateHitReaction('dragon2_fireball', -1);
  assert.equal(d2Fire.damage, 26);
  assert.equal(d2Fire.velX, -26);
  assert.equal(d2Fire.isHeavy, true);

  const d2Dive = calculateHitReaction('dragon2_dive_finish', 1);
  assert.equal(d2Dive.damage, 92);
  assert.equal(d2Dive.velX, 52);
  assert.equal(d2Dive.isHeavy, true);

  const d2Meteor = calculateHitReaction('dragon2_meteor_finish', 1);
  assert.equal(d2Meteor.damage, 85);
  assert.equal(d2Meteor.velX, 56);
  assert.equal(d2Meteor.isHeavy, true);

  // Lightning V2 (Apex Storm God) reactions
  const l2Jab = calculateHitReaction('lightning2_jab_1', 1);
  assert.equal(l2Jab.damage, 11);
  assert.equal(l2Jab.isHeavy, false);

  const l2Palm = calculateHitReaction('lightning2_palm_5', 1);
  assert.equal(l2Palm.damage, 32);
  assert.equal(l2Palm.velX, 48);
  assert.equal(l2Palm.isHeavy, true);

  const l2Upper = calculateHitReaction('lightning2_uppercut', 1);
  assert.equal(l2Upper.damage, 30);
  assert.equal(l2Upper.velY, -37);
  assert.equal(l2Upper.isHeavy, true);

  const l2Orb = calculateHitReaction('lightning2_orb', -1);
  assert.equal(l2Orb.damage, 26);
  assert.equal(l2Orb.velX, -26);
  assert.equal(l2Orb.isHeavy, true);

  const l2Omega = calculateHitReaction('lightning2_omega_finish', 1);
  assert.equal(l2Omega.damage, 95);
  assert.equal(l2Omega.velX, 58);
  assert.equal(l2Omega.isHeavy, true);

  const l2Colossus = calculateHitReaction('lightning2_colossus_slam', 1);
  assert.equal(l2Colossus.damage, 95);
  assert.equal(l2Colossus.velY, -28);
  assert.equal(l2Colossus.isHeavy, true);

  const l2Nova = calculateHitReaction('lightning2_singularity_nova', 1);
  assert.equal(l2Nova.damage, 105);
  assert.equal(l2Nova.velX, 60);
  assert.equal(l2Nova.isHeavy, true);

  // Stickman Pro V2 (white2) Endless Combo Extender reactions
  const w2Reset = calculateHitReaction('white2_reset_palm_6', 1);
  assert.equal(w2Reset.damage, 26);
  assert.equal(w2Reset.velX, -9); // pulls back toward V2!
  assert.equal(w2Reset.isHeavy, true);

  const w2Hook = calculateHitReaction('white2_vacuum_hook', 1);
  assert.equal(w2Hook.damage, 20);
  assert.equal(w2Hook.velX, -24); // reels distant foe in!
  assert.equal(w2Hook.isHeavy, true);

  const w2Bounce = calculateHitReaction('white2_ground_bounce', 1);
  assert.equal(w2Bounce.damage, 26);
  assert.equal(w2Bounce.velY, -22);
  assert.equal(w2Bounce.isHeavy, true);

  const w2Ult1 = calculateHitReaction('white2_ult1_crumple', 1);
  assert.equal(w2Ult1.damage, 38);
  assert.equal(w2Ult1.velX, -6);

  const w2Ult3 = calculateHitReaction('white2_ult3_finish', 1);
  assert.equal(w2Ult3.damage, 83);
  assert.equal(w2Ult3.velX, 52);
});

test('canThrowMechGrenade enforces down-joystick input and 10s cooldown', () => {
  assert.equal(MECH_GRENADE_COOLDOWN_FRAMES, 600);
  assert.equal(canThrowMechGrenade(0, true), true);
  assert.equal(canThrowMechGrenade(0, false), false);
  assert.equal(canThrowMechGrenade(120, true), false);
  assert.equal(canThrowMechGrenade(600, true), false);
});

test('canSpawnActiveClone caps simultaneous autonomous clones at MAX_ACTIVE_CLONES', () => {
  assert.equal(MAX_ACTIVE_CLONES, 4);
  assert.equal(canSpawnActiveClone(0), true);
  assert.equal(canSpawnActiveClone(3), true);
  assert.equal(canSpawnActiveClone(4), false);
  assert.equal(canSpawnActiveClone(6), false);
});

test('isClonerCloneSpawnAllowed restricts live clone spawning strictly to ultimates', () => {
  assert.equal(CLONER_FAR_M1_COOLDOWN_FRAMES, 180);
  assert.equal(isClonerCloneSpawnAllowed('m1'), false);
  assert.equal(isClonerCloneSpawnAllowed('far_m1'), false);
  assert.equal(isClonerCloneSpawnAllowed('uppercut'), false);
  assert.equal(isClonerCloneSpawnAllowed('ultimate'), true);
});

test('stepQattaraSwordWaveState advances wave and deactivates out-of-bounds or expired waves', () => {
  assert.equal(QATTARA_FAR_M1_COOLDOWN_FRAMES, 120);
  const mid = stepQattaraSwordWaveState(300, 18, 1.0, 1, 1000);
  assert.equal(mid.x, 318);
  assert.equal(mid.active, true);

  const outRight = stepQattaraSwordWaveState(950, 20, 1.0, 1, 1000);
  assert.equal(outRight.active, false);

  const expired = stepQattaraSwordWaveState(300, 18, 0.01, 1, 1000);
  assert.equal(expired.active, false);
});

test('stepDragon2FireballState and computeDragon2Pose handle fireball bounds and roaring wing kinematics', () => {
  assert.equal(DRAGON2_FAR_M1_COOLDOWN_FRAMES, 120);
  const fbMid = stepDragon2FireballState(300, 420, 22, -1, 1.2, 1, 1200);
  assert.equal(fbMid.x, 322);
  assert.equal(fbMid.y, 419);
  assert.equal(fbMid.active, true);

  const fbOut = stepDragon2FireballState(1175, 420, 22, 0, 1.0, 1, 1200);
  assert.equal(fbOut.active, false);

  const idlePose = computeDragon2Pose(10, 'idle');
  const breathPose = computeDragon2Pose(10, 'dragon2_breath_ult');
  assert.ok(breathPose.jawOpen > idlePose.jawOpen);
  assert.equal(breathPose.breathGlow, 1.0);
});

test('Lightning V2 scales larger, gets 1150 HP, steps ball lightning orbs and advances cutscene timeline', () => {
  assert.equal(LIGHTNING2_FAR_M1_COOLDOWN_FRAMES, 120);
  assert.ok(LIGHTNING2_SCALE > 1.25);
  assert.equal(computeFighterMaxHp('titan'), 1200);
  assert.equal(computeFighterMaxHp('lightning2'), 1150);
  assert.equal(computeFighterMaxHp('white2'), 1100);
  assert.equal(computeFighterMaxHp('white'), 1000);

  const orbMid = stepLightning2OrbState(300, 420, 24, 0, 1.2, 1, 1200);
  assert.equal(orbMid.x, 324);
  assert.equal(orbMid.active, true);

  const orbOut = stepLightning2OrbState(1180, 420, 24, 0, 1.2, 1, 1200);
  assert.equal(orbOut.active, false);

  const cs0 = {
    active: true,
    ultIndex: 1 as const,
    casterIsPlayer: true,
    casterX: 250,
    casterY: 440,
    casterDir: 1,
    title: 'OMEGA RAIL-VOLT',
    subtitle: 'LIMIT RELEASE: 100 MILLION VOLTS',
    accentColor: '#38bdf8',
    secondaryColor: '#facc15',
    progress: 0,
    durationFrames: 40,
    elapsedFrames: 0,
  };
  const csHalf = stepLightning2CutsceneState(cs0, 20);
  assert.equal(csHalf.active, true);
  assert.equal(csHalf.progress, 0.5);

  const csEnd = stepLightning2CutsceneState(csHalf, 20);
  assert.equal(csEnd.active, false);
  assert.equal(csEnd.progress, 1);
});

test('Stickman Pro V2 scales combo damage up to 1.45x and steps vacuum hook waves', () => {
  assert.equal(WHITE2_FAR_M1_COOLDOWN_FRAMES, 75);
  assert.equal(WHITE2_GROUND_BOUNCE_COOLDOWN_FRAMES, 90);
  assert.equal(computeWhite2ComboMultiplier(1), 1.0);
  assert.equal(computeWhite2ComboMultiplier(5), 1.09);
  assert.equal(computeWhite2ComboMultiplier(25), 1.45);

  const waveMid = stepWhite2VacuumWaveState(300, 22, 1.0, 1, 1200);
  assert.equal(waveMid.x, 322);
  assert.equal(waveMid.active, true);

  const waveOut = stepWhite2VacuumWaveState(1175, 22, 1.0, 1, 1200);
  assert.equal(waveOut.active, false);
});

test('computeSupermanHoverY levitates during idle/flight/ults and drops during knockback/KO', () => {
  const idleHover = computeSupermanHoverY(500, 0, 'idle');
  assert.ok(idleHover.hoverOffset >= 23 && idleHover.hoverOffset <= 33);
  assert.equal(idleHover.targetY, 500 - idleHover.hoverOffset);

  const flightHover = computeSupermanHoverY(500, 10, 'run');
  assert.ok(flightHover.hoverOffset >= 28 && flightHover.hoverOffset <= 36);

  const ascendHover = computeSupermanHoverY(500, 0, 'superman_solar_ascend');
  assert.ok(ascendHover.hoverOffset >= 190);

  const koDrop = computeSupermanHoverY(500, 15, 'KO');
  assert.equal(koDrop.hoverOffset, 0);
  assert.equal(koDrop.targetY, 500);

  const launchDrop = computeSupermanHoverY(500, 5, 'hit_launch');
  assert.equal(launchDrop.hoverOffset, 0);
  assert.equal(launchDrop.targetY, 500);
});

test('computeFlashVortexOrbitPoint computes elliptical orbit and tangent facing direction', () => {
  const rightSide = computeFlashVortexOrbitPoint(200, 300, 0, 60, 20);
  assert.equal(Math.round(rightSide.x), 260);
  assert.equal(Math.round(rightSide.y), 300);

  const bottomSide = computeFlashVortexOrbitPoint(200, 300, Math.PI / 2, 60, 20);
  assert.equal(Math.round(bottomSide.x), 200);
  assert.equal(Math.round(bottomSide.y), 320);
  assert.equal(bottomSide.facingDir, -1);

  const topSide = computeFlashVortexOrbitPoint(200, 300, -Math.PI / 2, 60, 20);
  assert.equal(Math.round(topSide.x), 200);
  assert.equal(Math.round(topSide.y), 280);
  assert.equal(topSide.facingDir, 1);
});

test('canExecuteLightUppercut blocks spam cooldown and prevents relaunching floating enemies', () => {
  assert.equal(canExecuteLightUppercut(0, 'idle', false), true);
  assert.equal(canExecuteLightUppercut(0, 'hit_1', false), true);
  assert.equal(canExecuteLightUppercut(120, 'idle', false), false);
  assert.equal(canExecuteLightUppercut(0, 'hit_launch', true), false);
  assert.equal(canExecuteLightUppercut(0, 'hit_launch', false), false);
  assert.equal(canExecuteLightUppercut(0, 'hit_2', true), false);
});

test('updateEvadeCharges recharges charges on cooldown timer completion', () => {
  const full = updateEvadeCharges(3, 0, 3, 480);
  assert.equal(full.currentCharges, 3);
  assert.equal(full.timer, 0);

  const ticking = updateEvadeCharges(1, 10, 3, 480);
  assert.equal(ticking.currentCharges, 1);
  assert.equal(ticking.timer, 11);

  const recharged = updateEvadeCharges(1, 479, 3, 480);
  assert.equal(recharged.currentCharges, 2);
  assert.equal(recharged.timer, 0);
  assert.equal(recharged.didRecharge, true);
});

test('interpolateAngle smoothly moves towards target', () => {
  const next = interpolateAngle(0, 100, 0.2);
  assert.equal(Math.round(next), 20);
});

test('clampWallBounce limits within margin and bounces high velocity', () => {
  const leftBounce = clampWallBounce(50, -10, 1000, 80);
  assert.equal(leftBounce.posX, 80);
  assert.equal(leftBounce.velX, 4);
  assert.equal(leftBounce.newDir, 1);

  const rightBounce = clampWallBounce(950, 10, 1000, 80);
  assert.equal(rightBounce.posX, 920);
  assert.equal(rightBounce.velX, -4);
  assert.equal(rightBounce.newDir, -1);
});

test('computeComboScale scales up smoothly with max cap', () => {
  assert.equal(computeComboScale(1), 1);
  assert.ok(computeComboScale(5) > 1);
  assert.ok(computeComboScale(100) <= 2.5);
});

test('computeJoystickState handles center deadzone and directional drags', () => {
  // Center: in deadzone
  const center = computeJoystickState(2, -3, 36, 0.25);
  assert.equal(center.left, false);
  assert.equal(center.right, false);

  // Dragging right
  const rightDrag = computeJoystickState(30, 0, 36, 0.25);
  assert.equal(rightDrag.right, true);
  assert.equal(rightDrag.left, false);
  assert.ok(rightDrag.knobX > 0);

  // Dragging left beyond maxRadius (clamped)
  const leftFar = computeJoystickState(-80, 0, 36, 0.25);
  assert.equal(leftFar.left, true);
  assert.equal(leftFar.right, false);
  assert.equal(Math.round(leftFar.knobX), -36);

  // Dragging down
  const downDrag = computeJoystickState(0, 25, 36, 0.25);
  assert.equal(downDrag.down, true);
  assert.equal(downDrag.left, false);
  assert.equal(downDrag.right, false);

  // Dragging diagonal down-right
  const diagDown = computeJoystickState(20, 20, 36, 0.25);
  assert.equal(diagDown.down, true);
  assert.equal(diagDown.right, true);
});

test('addUltimateCharge clamps to max 100 and min 0, and scales by characterId multiplier', () => {
  assert.equal(addUltimateCharge(80, ULTIMATE_GAINS.LAND_HIT), 98);
  assert.equal(addUltimateCharge(95, ULTIMATE_GAINS.LAND_HIT), 100);
  assert.equal(addUltimateCharge(0, -10), 0);

  // Aim Bot 750 HP and slow-loading ultimate (0.22x multiplier)
  assert.equal(computeFighterMaxHp('aimbot'), 750);
  assert.equal(computeFighterUltimateGainMultiplier('aimbot'), 0.22);
  assert.equal(computeFighterUltimateGainMultiplier('naruto'), 1.0);
  assert.equal(addUltimateCharge(0, 50, 'aimbot'), 11);
  assert.equal(addUltimateCharge(0, 50, 'naruto'), 50);
});

test('Spider-Man has 1150 HP, Web-Snare pull reactions, 4 Ultimates, and Iron Spider kinematics', () => {
  assert.equal(computeFighterMaxHp('spiderman'), 1150);
  assert.equal(SPIDERMAN_FAR_M1_COOLDOWN_FRAMES, 75);

  const webSnare = calculateHitReaction('spider_web_snare', 1);
  assert.equal(webSnare.damage, 22);
  assert.equal(webSnare.velX, -28); // pulls opponent toward Spider-Man
  assert.equal(webSnare.isHeavy, true);

  const ult1Burst = calculateHitReaction('spider_ult1_burst', 1);
  assert.equal(ult1Burst.damage, 46);
  const ult2Slam = calculateHitReaction('spider_ult2_slam', 1);
  assert.equal(ult2Slam.damage, 56);
  const ult3Crash = calculateHitReaction('spider_ult3_crash', 1);
  assert.equal(ult3Crash.damage, 150);
  const ult4Nova = calculateHitReaction('spider_ult4_nova', 1);
  assert.equal(ult4Nova.damage, 90);

  const activeShot = stepSpidermanWebShotState(300, 32, 1.0, 1, 1400);
  assert.equal(activeShot.x, 332);
  assert.equal(activeShot.active, true);

  const outOfBoundsShot = stepSpidermanWebShotState(1380, 25, 1.0, 1, 1400);
  assert.equal(outOfBoundsShot.active, false);

  const arm0 = computeIronSpiderArmTip(100, 200, 1, 0, 0, 1);
  const arm3 = computeIronSpiderArmTip(100, 200, 1, 3, 0, 1);
  assert.notEqual(arm0.tipY, arm3.tipY);

  // Pendulum Web-Swing kinematics for Ult 3
  const swingBottom = computePendulumSwingPoint(500, 0, 300, 0);
  assert.equal(Math.round(swingBottom.x), 500);
  assert.equal(Math.round(swingBottom.y), 300);
  assert.equal(swingBottom.tangentAngleRad, 0);

  const swingStart = stepSpidermanSwingArc(500, 0, 300, -Math.PI / 3, Math.PI / 3, 0);
  const swingMid = stepSpidermanSwingArc(500, 0, 300, -Math.PI / 3, Math.PI / 3, 0.5);
  const swingEnd = stepSpidermanSwingArc(500, 0, 300, -Math.PI / 3, Math.PI / 3, 1);
  assert.ok(swingStart.x < 500);
  assert.equal(Math.round(swingMid.x), 500);
  assert.ok(swingMid.y > swingStart.y); // Bottom of swing arc is lowest point
  assert.ok(swingEnd.x > 500);
});

test('Bubblegum 2 is rebalanced to 1000 HP, longer cooldowns, reduced damage, and floor-trap stun only', () => {
  assert.equal(computeFighterMaxHp('bubblegum2'), 1000);
  assert.equal(BUBBLEGUM2_FAR_M1_COOLDOWN_FRAMES, 96);
  assert.equal(BUBBLEGUM2_TRAP_COOLDOWN_FRAMES, 300);
  assert.equal(canDropBubblegum2Trap(0, true), true);
  assert.equal(canDropBubblegum2Trap(60, true), false);
  assert.equal(canDropBubblegum2Trap(0, false), false);

  const m1Hit3 = calculateHitReaction('bg2_taunt_stun_3', 1);
  assert.equal(m1Hit3.damage, 12);
  assert.equal(m1Hit3.isHeavy, false);
  assert.equal(m1Hit3.velX, 3);

  const pullShot = calculateHitReaction('bg2_trap_bubble', 1);
  assert.equal(pullShot.damage, 18);
  assert.equal(pullShot.velX, -12); // pulls foe toward Bubblegum 2 without stun-locking

  const floorTrap = calculateHitReaction('bg2_floor_trap', 1);
  assert.equal(floorTrap.damage, 10);
  assert.equal(floorTrap.velX, 0);
  assert.equal(floorTrap.isHeavy, false);

  const ult1Pop = calculateHitReaction('bg2_ult1_pop', 1);
  assert.equal(ult1Pop.damage, 49);
  assert.equal(ult1Pop.velX, 28); // clean knockback launch instead of post-ult dizzy stun

  const ult3Detonate = calculateHitReaction('bg2_ult3_detonate', 1);
  assert.equal(ult3Detonate.damage, 88);

  const shotActive = stepBubblegum2TrapShotState(300, 20, 1.0, 1, 1200);
  assert.equal(shotActive.x, 320);
  assert.equal(shotActive.active, true);

  const puddleTick = stepBubblegum2PuddleState(120, 25, 1);
  assert.equal(puddleTick.life, 119);
  assert.equal(puddleTick.triggeredCooldown, 24);
  assert.equal(puddleTick.active, true);

  const puddleExpired = stepBubblegum2PuddleState(1, 0, 1);
  assert.equal(puddleExpired.active, false);

  const wallBounce = stepBubblegum2MegaBubbleState(1050, 24, 105, 1200, 1);
  assert.equal(wallBounce.bounced, true);
  assert.equal(wallBounce.vx, -24);
});

test('applyHorizontalFriction stops idle movement crisply without slipperiness while preserving knockback arcs', () => {
  // Releasing movement at max run speed (~10 px/frame) brakes sharply and snaps to 0 within 2 frames
  const frame1 = applyHorizontalFriction(10, 'idle', false);
  assert.ok(frame1 <= 2.5);
  const frame2 = applyHorizontalFriction(frame1, 'idle', false);
  assert.equal(frame2, 0);

  // Even airborne idle velocity damps to 0 quickly rather than gliding at 0.99
  assert.equal(applyHorizontalFriction(2, 'idle', true), 0);

  // Ground attack lunges brake tightly instead of sliding 40px
  const punchFrame1 = applyHorizontalFriction(8, 'punch_1', false);
  assert.ok(punchFrame1 < 5.5);

  // Airborne launch knockback & roll preserve momentum cleanly
  const launchAir = applyHorizontalFriction(40, 'hit_launch', true);
  assert.ok(launchAir > 39);
  const rollSlide = applyHorizontalFriction(20, 'roll', false);
  assert.ok(rollSlide > 18);
});

test('Crag has 1500 HP, only 2 max evades, colossal 1.65x scale, heavy punchy hits, grounded stomp uppercut, and boulder/shockwave kinematics', () => {
  assert.equal(computeFighterMaxHp('crag'), 1500);
  assert.equal(computeFighterMaxEvades('crag'), 2);
  assert.equal(computeFighterMaxEvades('titan'), 3);
  assert.equal(CRAG_SCALE, 1.65);
  assert.equal(CRAG_FAR_M1_COOLDOWN_FRAMES, 132);

  // Evade recharge caps cleanly at 2 for Crag
  const cragAtMax = updateEvadeCharges(2, 100, computeFighterMaxEvades('crag'));
  assert.equal(cragAtMax.currentCharges, 2);
  assert.equal(cragAtMax.didRecharge, false);

  const cragRecharge = updateEvadeCharges(1, 479, computeFighterMaxEvades('crag'));
  assert.equal(cragRecharge.currentCharges, 2);
  assert.equal(cragRecharge.didRecharge, true);

  // Heavy punchy 3-hit M1 + Boulder + Grounded Stomp Uppercut + 3 Ultimates
  const p1 = calculateHitReaction('crag_punch_1', 1);
  const p2 = calculateHitReaction('crag_punch_2', 1);
  const p3 = calculateHitReaction('crag_punch_3', 1);
  assert.equal(p1.damage + p2.damage + p3.damage, 140);
  assert.equal(p3.isHeavy, true);
  assert.ok(p3.velX >= 45);

  const stompUppercut = calculateHitReaction('crag_stomp_uppercut', 1);
  assert.equal(stompUppercut.damage, 48);
  assert.equal(stompUppercut.velY, -34);
  assert.equal(stompUppercut.isHeavy, true);

  const ult1 = calculateHitReaction('crag_ult1_haymaker', 1);
  assert.equal(ult1.damage, 165);

  const ult2Tick = calculateHitReaction('crag_ult2_quake_tick', 1);
  const ult2Finish = calculateHitReaction('crag_ult2_quake_finish', 1);
  assert.equal(ult2Tick.damage * 2 + ult2Finish.damage, 175);

  const ult3Hit = calculateHitReaction('crag_ult3_monolith_hit', 1);
  const ult3Slam = calculateHitReaction('crag_ult3_monolith_slam', 1);
  assert.equal(ult3Hit.damage + ult3Slam.damage, 215);

  const ult4Trap = calculateHitReaction('crag_ult4_pillar_trap', 1);
  const ult4Crush = calculateHitReaction('crag_ult4_titan_crush', 1);
  const ult4Slam = calculateHitReaction('crag_ult4_meteor_slam', 1);
  assert.equal(ult4Trap.damage + ult4Crush.damage + ult4Slam.damage, 240);
  assert.equal(ult4Slam.isHeavy, true);
  assert.ok(ult4Slam.velX >= 60);

  // Boulder projectile stepper
  const boulderActive = stepCragBoulderState(300, 420, 26, -6, 0, 0.25, 1.0, 1, 1400, 620);
  assert.equal(boulderActive.active, true);
  assert.equal(boulderActive.x, 326);
  assert.ok(boulderActive.vy > -6);

  const boulderOut = stepCragBoulderState(1395, 420, 26, 0, 0, 0.25, 1.0, 1, 1400, 620);
  assert.equal(boulderOut.active, false);

  // Stomp shockwave stepper
  const waveStep = stepCragShockwaveState(30, 220, 1.0, 1);
  assert.equal(waveStep.active, true);
  assert.ok(waveStep.radius > 30);

  // Planetary meteor descent & floor impact stepper
  const meteorFalling = stepCragPlanetaryMeteorState(-160, 540, 10, 0, false, 1.0, 1);
  assert.equal(meteorFalling.impacted, false);
  assert.ok(meteorFalling.y > -160);
  assert.equal(meteorFalling.active, true);

  const meteorImpact = stepCragPlanetaryMeteorState(535, 540, 18, 0.4, false, 1.0, 1);
  assert.equal(meteorImpact.impacted, true);
  assert.equal(meteorImpact.y, 540);
  assert.equal(meteorImpact.vy, 0);
});

test('Boxer has 1150 HP, heavy boxing glove M1s, Madness transformation scaling, leg-swing kinematics, and shockwave stepper', () => {
  assert.equal(computeFighterMaxHp('boxer'), 1150);
  assert.equal(computeFighterMaxEvades('boxer'), 3);
  assert.equal(BOXER_FAR_M1_COOLDOWN_FRAMES, 108);
  assert.equal(BOXER_SCALE, 1.18);
  assert.ok(BOXER_MADNESS_SCALE > BOXER_SCALE);
  assert.equal(BOXER_MADNESS_DURATION_FRAMES, 480);

  // Heavy 4-punch M1 + Madness upgraded hits
  const b1 = calculateHitReaction('boxer_heavy_1', 1);
  const b4 = calculateHitReaction('boxer_haymaker_4', 1);
  const m1 = calculateHitReaction('boxer_madness_heavy_1', 1);
  const m4 = calculateHitReaction('boxer_madness_haymaker_4', 1);
  assert.equal(b1.isHeavy, true);
  assert.equal(b4.isHeavy, true);
  assert.ok(m1.damage > b1.damage);
  assert.ok(m4.damage > b4.damage);
  assert.ok(m4.velX > b4.velX);

  // Uppercut, Sonic Glove projectiles, and 3 Ultimates
  const up = calculateHitReaction('boxer_uppercut', 1);
  assert.equal(up.damage, 32);
  assert.equal(up.velY, -36);

  const cannon = calculateHitReaction('boxer_air_cannon', -1);
  assert.equal(cannon.damage, 26);
  assert.equal(cannon.velX, -28);

  const madnessWave = calculateHitReaction('boxer_madness_wave', 1);
  assert.equal(madnessWave.damage, 34);

  const u1Combo = calculateHitReaction('boxer_ult1_combo', 1);
  const u1Up = calculateHitReaction('boxer_ult1_uppercut', 1);
  const u1Slam = calculateHitReaction('boxer_ult1_slam', 1);
  const u1Wall = calculateHitReaction('boxer_ult1_wallthrow', 1);
  assert.equal(u1Combo.damage, 14);
  assert.equal(u1Up.velY, -30);
  assert.equal(u1Slam.velY, 26);
  assert.equal(u1Wall.damage, 58);
  assert.ok(u1Wall.velX >= 50);

  const u2Bat = calculateHitReaction('boxer_ult2_bat_hit', 1);
  const u2Home = calculateHitReaction('boxer_ult2_homerun', 1);
  assert.equal(u2Bat.damage, 20);
  assert.equal(u2Home.damage, 70);
  assert.ok(u2Home.velX >= 55);

  const u3Burst = calculateHitReaction('boxer_ult3_burst', 1);
  assert.equal(u3Burst.damage, 45);
  assert.equal(u3Burst.isHeavy, true);

  // Leg-swing orbit math
  const rightPt = computeBoxerLegSwingPoint(300, 400, 0, 76, 24);
  assert.equal(Math.round(rightPt.x), 376);
  assert.equal(Math.round(rightPt.y), 366);

  // Shockwave stepper
  const waveBase = {
    id: 1,
    owner: 'p1' as const,
    x: 300,
    y: 420,
    vx: 24,
    dir: 1,
    life: 1.0,
    maxLife: 1.0,
    radius: 26,
    hit: false,
    isMadness: false,
    damageType: 'boxer_air_cannon' as const,
  };
  const stepped = stepBoxerShockwaveState(waveBase, 1.0, 1200);
  assert.equal(stepped.x, 324);
  assert.equal(stepped.active, true);

  const oob = stepBoxerShockwaveState({ ...waveBase, x: 1170 }, 1.0, 1200);
  assert.equal(oob.active, false);
});

test('isOffensiveActionState detects all fighter attacks, specials, and ultimates', () => {
  assert.equal(isOffensiveActionState('punch_1'), true);
  assert.equal(isOffensiveActionState('uppercut'), true);
  assert.equal(isOffensiveActionState('far_m1_crag'), true);
  assert.equal(isOffensiveActionState('far_m1_boxer'), true);
  assert.equal(isOffensiveActionState('boxer_ult1_wallthrow'), true);
  assert.equal(isOffensiveActionState('boxer_ult2_homerun'), true);
  assert.equal(isOffensiveActionState('white2_ground_bounce'), true);
  assert.equal(isOffensiveActionState('spider_ult3_swing'), true);
  assert.equal(isOffensiveActionState('qattara_iai_ult'), true);
  assert.equal(isOffensiveActionState('far_m1_mecca'), true);
  assert.equal(isOffensiveActionState('mecca_trap_drop'), true);
  assert.equal(isOffensiveActionState('mecca_ult1_swarm'), true);
  assert.equal(isOffensiveActionState('mecca_ult2_switcheroo'), true);
  assert.equal(isOffensiveActionState('mecca_ult3_cannon'), true);
  assert.equal(isOffensiveActionState('mecca_ult4_vortex'), true);
  assert.equal(isOffensiveActionState('far_m1_tentacle'), true);
  assert.equal(isOffensiveActionState('tentacle_trap_drop'), true);
  assert.equal(isOffensiveActionState('tentacle_ult1_barrage'), true);
  assert.equal(isOffensiveActionState('tentacle_ult2_bind'), true);
  assert.equal(isOffensiveActionState('tentacle_ult3_forest'), true);
  assert.equal(isOffensiveActionState('tentacle_ult4_cage'), true);
  assert.equal(isOffensiveActionState('idle'), false);
  assert.equal(isOffensiveActionState('run'), false);
  assert.equal(isOffensiveActionState('hit_launch'), false);
});

test('Mecca full-body modular tech stats, reactions, detachment, boomerang ambush, and crawling snare trap', () => {
  assert.equal(computeFighterMaxHp('mecca'), 1100);
  assert.equal(computeFighterMaxEvades('mecca'), 3);
  assert.equal(MECCA_SCALE, 1.04);
  assert.equal(MECCA_FAR_M1_COOLDOWN_FRAMES, 84);
  assert.equal(MECCA_TRAP_COOLDOWN_FRAMES, 360);

  // S+K trap drop availability gate
  assert.equal(canDropMeccaTrap(0, true), true);
  assert.equal(canDropMeccaTrap(10, true), false);
  assert.equal(canDropMeccaTrap(0, false), false);

  // 5-hit close M1 reactions (total 102 DMG) + pull on hit 4
  const m1 = calculateHitReaction('mecca_fist_1', 1);
  const m2 = calculateHitReaction('mecca_kick_2', 1);
  const m3 = calculateHitReaction('mecca_headbutt_3', 1);
  const m4 = calculateHitReaction('mecca_torso_4', 1);
  const m5 = calculateHitReaction('mecca_reassembly_5', 1);
  assert.equal(m1.damage + m2.damage + m3.damage + m4.damage + m5.damage, 102);
  assert.equal(m4.velX, -9); // pulls opponent IN!
  assert.equal(m5.isHeavy, true);

  // Far M1, trap, uppercut, and 4 Ultimates
  assert.equal(calculateHitReaction('mecca_boomerang_far', -1).damage, 24);
  assert.equal(calculateHitReaction('mecca_trap_snare', 1).velY, -22);
  assert.equal(calculateHitReaction('mecca_uppercut', 1).damage, 28);
  assert.equal(calculateHitReaction('mecca_ult1_tick', 1).damage, 16);
  assert.equal(calculateHitReaction('mecca_ult1_slam', 1).damage, 49);
  assert.equal(calculateHitReaction('mecca_ult2_laser', 1).damage, 24);
  assert.equal(calculateHitReaction('mecca_ult2_decoy_blast', 1).damage, 86);
  assert.equal(calculateHitReaction('mecca_ult3_beam_tick', 1).damage, 25);
  assert.equal(calculateHitReaction('mecca_ult3_cannon_blast', 1).damage, 100);
  assert.equal(calculateHitReaction('mecca_ult4_slice', 1).damage, 22);
  assert.equal(calculateHitReaction('mecca_ult4_reassembly', 1).damage, 95);

  // Detached part visibility mask
  assert.deepEqual(computeMeccaHiddenPartsForState('punch_1', 8), { rArm: true });
  assert.deepEqual(computeMeccaHiddenPartsForState('punch_2', 8), { lLeg: true });
  assert.deepEqual(computeMeccaHiddenPartsForState('punch_3', 8), { head: true });
  assert.deepEqual(computeMeccaHiddenPartsForState('punch_4', 8), { lArm: true, rArm: true });
  assert.deepEqual(computeMeccaHiddenPartsForState('punch_5', 8), {
    lArm: true,
    rArm: true,
    lLeg: true,
    rLeg: true,
  });
  assert.deepEqual(computeMeccaHiddenPartsForState('uppercut', 10), { head: true });
  assert.deepEqual(computeMeccaHiddenPartsForState('mecca_ult3_cannon', 20), {
    head: true,
    torso: true,
    lArm: true,
    rArm: true,
    lLeg: true,
    rLeg: true,
  });

  // Swarm orbit helper
  const swarmPt = computeMeccaSwarmPoint(500, 300, 0, 100);
  assert.equal(Math.round(swarmPt.x), 600);
  assert.equal(Math.round(swarmPt.y), 300);

  // Boomerang Far M1 curves overhead and strikes from BEHIND (-dir)
  const boomerangBase = {
    id: 1,
    owner: 'p1' as const,
    part: 'rArm' as const,
    mode: 'boomerang_behind' as const,
    x: 200,
    y: 350,
    startX: 200,
    startY: 420,
    targetX: 520,
    targetY: 350,
    vx: 0,
    vy: 0,
    angle: 0,
    spin: 0.45,
    life: 20, // progress = 28/48 = 0.583 -> inside strike phase (0.45..0.68) near target
    maxLife: 48,
    phase: 'outbound' as const,
    dir: 1,
    damageType: 'mecca_boomerang_far',
    hasHit: false,
    orbitAngle: 0,
    orbitRadius: 0,
  };
  const boomStep = stepMeccaDetachedPartState(boomerangBase, 200, 420, 520, 420, 1);
  assert.equal(boomStep.part.phase, 'strike');
  assert.equal(boomStep.hitTriggered, true);
  assert.equal(boomStep.hitDir, -1);

  // Crawling Limb-Snare Mine tracks nearby enemy & snaps cleanly
  const trapArmed = {
    id: 2,
    owner: 'p1' as const,
    x: 400,
    y: 420,
    vx: 0,
    life: 400,
    maxLife: 480,
    armed: true,
    armTimer: 0,
    snapped: false,
    snapLife: 0,
    dir: 1,
  };
  const trapCrawl = stepMeccaTrapState(trapArmed, 520, 420, 'idle', 420, 1);
  assert.ok(trapCrawl.trap.x > 400);
  assert.equal(trapCrawl.triggeredHit, false);

  const trapSnap = stepMeccaTrapState({ ...trapArmed, x: 500 }, 510, 420, 'idle', 420, 1);
  assert.equal(trapSnap.triggeredHit, true);
  assert.equal(trapSnap.trap.snapped, true);
});

test('Tentacle Man 6-tentacle kit stats, multi-attack reactions, walk kinematics, floor spikes, slime traps, and abyss cage', () => {
  assert.equal(computeFighterMaxHp('tentacle'), 1250);
  assert.equal(computeFighterMaxEvades('tentacle'), 3);
  assert.equal(TENTACLE_SCALE, 1.08);
  assert.equal(TENTACLE_FAR_M1_COOLDOWN_FRAMES, 96);
  assert.equal(TENTACLE_TRAP_COOLDOWN_FRAMES, 330);

  assert.equal(canDropTentacleTrap(0, true), true);
  assert.equal(canDropTentacleTrap(12, true), false);
  assert.equal(canDropTentacleTrap(0, false), false);

  // Multi-attack 5-hit chain (14 + 18 + 20 + 22 + 30 = 104 DMG) + pull on hit 4
  const lash1 = calculateHitReaction('tentacle_lash_1', 1);
  const flurry2 = calculateHitReaction('tentacle_flurry_2', 1);
  const erupt3 = calculateHitReaction('tentacle_erupt_3', 1);
  const squeeze4 = calculateHitReaction('tentacle_squeeze_4', 1);
  const catapult5 = calculateHitReaction('tentacle_catapult_5', 1);
  assert.equal(lash1.damage * 2 + flurry2.damage * 3 + erupt3.damage * 2 + squeeze4.damage + catapult5.damage, 104);
  assert.equal(squeeze4.velX, -10); // yanks foe back in with all 6 tentacles!
  assert.equal(catapult5.isHeavy, true);
  assert.ok(catapult5.velX >= 45);

  // Uppercut, Far M1, Slime Trap, and 4 Ultimates
  const tUpper = calculateHitReaction('tentacle_uppercut', 1);
  assert.equal(tUpper.damage * 2, 28);
  assert.equal(tUpper.velY, -19);
  assert.equal(calculateHitReaction('tentacle_far_spear', -1).damage * 3, 27);
  assert.equal(calculateHitReaction('tentacle_slime_snare', 1).damage, 24);
  assert.equal(calculateHitReaction('tentacle_ult1_tick', 1).damage * 7 + calculateHitReaction('tentacle_ult1_finisher', 1).damage, 155);
  assert.equal(calculateHitReaction('tentacle_ult2_whip', 1).damage * 4 + calculateHitReaction('tentacle_ult2_slam', 1).damage, 168);
  assert.equal(calculateHitReaction('tentacle_ult3_forest', 1).damage, 30);
  assert.equal(calculateHitReaction('tentacle_ult4_cage', 1).damage * 6 + calculateHitReaction('tentacle_ult4_crush', 1).damage, 210);

  // Walks tall on 4 long sweeping tentacles (high Doc-Ock arches carrying body well above ground)
  const walkA = computeTentacleWalkPoint(0, 0, 'run');
  const walkB = computeTentacleWalkPoint(0, 12, 'run');
  const dashPt = computeTentacleWalkPoint(2, 6, 'dash');
  assert.notEqual(Math.round(walkA.footX), Math.round(walkB.footX));
  assert.ok(walkA.midY < -110);
  assert.ok(dashPt.footX < 0);

  // Floor spike emergence and hit detection
  const spikeWaiting = stepTentacleFloorSpikeState(
    {
      id: 1,
      owner: 'p1',
      x: 500,
      y: 420,
      width: 24,
      height: 6,
      maxHeight: 120,
      tilt: 0,
      life: 36,
      maxLife: 36,
      delayFrames: 4,
      hasHit: false,
      damageType: 'tentacle_far_spear',
      color: '#10b981',
      suckerColor: '#c084fc',
    },
    505,
    420,
    1
  );
  assert.equal(spikeWaiting.spike.delayFrames, 3);
  assert.equal(spikeWaiting.triggeredHit, false);

  const spikeErupting = stepTentacleFloorSpikeState(
    {
      id: 2,
      owner: 'p1',
      x: 500,
      y: 420,
      width: 24,
      height: 85,
      maxHeight: 120,
      tilt: 0,
      life: 30,
      maxLife: 36,
      delayFrames: 0,
      hasHit: false,
      damageType: 'tentacle_far_spear',
      color: '#10b981',
      suckerColor: '#c084fc',
    },
    505,
    420,
    1
  );
  assert.equal(spikeErupting.triggeredHit, true);
  assert.equal(spikeErupting.spike.hasHit, true);

  // Creeping slime-pit trap slithers and snaps
  const slimeTrapBase = {
    id: 3,
    owner: 'p1' as const,
    x: 400,
    y: 420,
    vx: 0,
    life: 320,
    maxLife: 360,
    armed: true,
    armTimer: 0,
    snapped: false,
    snapLife: 0,
    dir: 1,
  };
  const slimeCreep = stepTentacleSlimeTrapState(slimeTrapBase, 520, 420, 'idle', 420, 1);
  assert.ok(slimeCreep.trap.x > 400);
  assert.equal(slimeCreep.triggeredHit, false);

  const slimeSnap = stepTentacleSlimeTrapState({ ...slimeTrapBase, x: 500 }, 510, 420, 'idle', 420, 1);
  assert.equal(slimeSnap.triggeredHit, true);
  assert.equal(slimeSnap.trap.snapped, true);

  // Abyssal cage spins and collapses
  const cageStep = stepTentacleCageState(
    {
      owner: 'p1',
      centerX: 500,
      centerY: 360,
      floorY: 420,
      radius: 138,
      rotation: 0,
      collapsing: true,
      collapseProgress: 0.1,
      life: 40,
      maxLife: 96,
    },
    1
  );
  assert.equal(cageStep.active, true);
  assert.ok(cageStep.cage.rotation > 0);
  assert.ok(cageStep.cage.collapseProgress > 0.1);

  // Wrap-around constriction coils track opponent and tighten radius
  const coilStep = stepTentacleWrapCoilState(
    {
      id: 4,
      owner: 'p1',
      targetX: 480,
      targetY: 360,
      radius: 40,
      minRadius: 19,
      loops: 4,
      life: 40,
      maxLife: 40,
      phaseOffset: 0.4,
      tightening: true,
      color: '#10b981',
      suckerColor: '#c084fc',
    },
    520,
    420,
    2
  );
  assert.equal(coilStep.active, true);
  assert.ok(coilStep.coil.radius < 40);
  assert.ok(coilStep.coil.targetX > 480);
});

test('Warrior: stats, cooldowns, 17 hit reactions, damage stealing & non-visual grapple curves', () => {
  assert.equal(WARRIOR_SCALE, 1.14);
  assert.equal(WARRIOR_MAX_SIPHON_STACKS, 5);
  assert.equal(WARRIOR_SIPHON_DURATION_FRAMES, 360);
  assert.equal(computeFighterMaxHp('warrior'), 1250);
  assert.equal(computeFighterMaxEvades('warrior'), 3);
  assert.equal(WARRIOR_FAR_M1_COOLDOWN_FRAMES, 84);
  assert.equal(WARRIOR_BOUNCE_COOLDOWN_FRAMES, 108);

  assert.equal(canExecuteWarriorBounce(0, true), true);
  assert.equal(canExecuteWarriorBounce(1, true), false);
  assert.equal(canExecuteWarriorBounce(0, false), false);

  for (const state of [
    'far_m1_warrior',
    'warrior_ground_bounce',
    'warrior_ult1_suplex',
    'warrior_ult2_blitz',
    'warrior_ult3_crush',
  ]) {
    assert.equal(isOffensiveActionState(state), true);
  }

  const warriorReactions = [
    'warrior_jab_1',
    'warrior_hook_2',
    'warrior_knee_3',
    'warrior_elbow_4',
    'warrior_slam_5',
    'warrior_breaker_6',
    'warrior_tackle',
    'warrior_uppercut',
    'warrior_bounce_slam',
    'warrior_ult1_suplex',
    'warrior_ult1_pound',
    'warrior_ult1_finish',
    'warrior_ult2_strike',
    'warrior_ult2_finish',
    'warrior_ult3_knee',
    'warrior_ult3_slam',
    'warrior_ult3_crush',
  ];
  for (const r of warriorReactions) {
    const res = calculateHitReaction(r, 1);
    assert.ok(res.damage > 0, `${r} should deal positive damage`);
  }
  assert.equal(calculateHitReaction('warrior_ult3_crush', 1).damage, 84);
  assert.equal(calculateHitReaction('warrior_ult3_crush', 1).isHeavy, true);

  // Strength steal multipliers (outgoing +8%/stack up to +40%, incoming -5%/stack up to -25%)
  assert.equal(computeWarriorDamageMultiplier(0), 1);
  assert.equal(computeWarriorDamageMultiplier(3), 1.24);
  assert.equal(computeWarriorDamageMultiplier(9), 1.4);
  assert.equal(computeWarriorWeakenedMultiplier(0), 1);
  assert.equal(computeWarriorWeakenedMultiplier(3), 0.85);
  assert.equal(computeWarriorWeakenedMultiplier(9), 0.75);

  // Lifesteal conversion rates & HP cap
  assert.equal(getWarriorLifestealRate('hit_1'), 0);
  assert.equal(getWarriorLifestealRate('warrior_jab_1'), 0.3);
  assert.equal(getWarriorLifestealRate('warrior_ult2_strike'), 0.4);
  assert.equal(getWarriorLifestealRate('warrior_ult1_suplex'), 0.45);
  assert.equal(getWarriorLifestealRate('warrior_ult3_crush'), 0.6);

  const healMid = computeWarriorLifestealHeal(100, 'warrior_ult3_crush', 900, 1250);
  assert.equal(healMid.healAmount, 60);
  assert.equal(healMid.nextHp, 960);

  const healCap = computeWarriorLifestealHeal(100, 'warrior_ult3_crush', 1230, 1250);
  assert.equal(healCap.healAmount, 20);
  assert.equal(healCap.nextHp, 1250);

  // Grapple curves: suplex arches overhead from front to behind; chokelift hoists then slams down
  const suplexPeak = computeWarriorGrapplePoint(500, 540, 1, 0.5, 'suplex');
  const suplexEnd = computeWarriorGrapplePoint(500, 540, 1, 1, 'suplex');
  assert.ok(suplexPeak.y < 540 - 100);
  assert.ok(suplexEnd.x < 500);

  const chokePeak = computeWarriorGrapplePoint(500, 540, 1, 0.55, 'chokelift');
  const chokeSlam = computeWarriorGrapplePoint(500, 540, 1, 1, 'chokelift');
  assert.ok(chokePeak.y < 540 - 95);
  assert.ok(chokeSlam.y > chokePeak.y);
});

test('Gun Girl: 1150 HP, 3 evades, switchable Pistols/AK-47/RPG, 16 reactions, 5 Ultimates, and friction preservation', () => {
  assert.equal(GUNGIRL_SCALE, 1.04);
  assert.equal(computeFighterMaxHp('gungirl'), 1150);
  assert.equal(computeFighterMaxEvades('gungirl'), 3);
  assert.equal(GUNGIRL_SWITCH_COOLDOWN_FRAMES, 18);

  assert.equal(canSwitchGunGirlWeapon(0), true);
  assert.equal(canSwitchGunGirlWeapon(5), false);
  assert.equal(canSwitchGunGirlWeapon(GUNGIRL_SWITCH_COOLDOWN_FRAMES), false);

  assert.deepEqual(GUNGIRL_WEAPONS, ['pistol', 'ak47', 'rpg']);
  assert.equal(cycleGunGirlWeapon('pistol', 1), 'ak47');
  assert.equal(cycleGunGirlWeapon('ak47', 1), 'rpg');
  assert.equal(cycleGunGirlWeapon('rpg', 1), 'pistol');
  assert.equal(cycleGunGirlWeapon('pistol', -1), 'rpg');

  assert.equal(GUNGIRL_WEAPON_SPECS.pistol.burstCount, 2);
  assert.equal(GUNGIRL_WEAPON_SPECS.ak47.burstCount, 3);
  assert.equal(GUNGIRL_WEAPON_SPECS.rpg.burstCount, 1);

  for (const state of [
    'far_m1_gungirl',
    'gungirl_ult1_gunkata',
    'gungirl_ult2_magdump',
    'gungirl_ult3_rpgsalvo',
    'gungirl_ult4_gunship',
    'gungirl_ult5_nuke',
  ]) {
    assert.equal(isOffensiveActionState(state), true);
  }

  const gunGirlReactions = [
    'gungirl_cqc_1',
    'gungirl_cqc_2',
    'gungirl_cqc_3',
    'gungirl_cqc_4',
    'gungirl_cqc_5',
    'gungirl_uppercut',
    'gungirl_pistol_shot',
    'gungirl_ak_round',
    'gungirl_rpg_blast',
    'gungirl_ult1_shot',
    'gungirl_ult1_finish',
    'gungirl_ult2_round',
    'gungirl_ult2_finish',
    'gungirl_ult3_rocket',
    'gungirl_ult4_shell',
    'gungirl_ult4_finish',
    'gungirl_ult5_nuke',
  ];
  for (const r of gunGirlReactions) {
    const res = calculateHitReaction(r, 1);
    assert.ok(res.damage > 0, `${r} should deal positive damage`);
  }
  const nuke = calculateHitReaction('gungirl_ult5_nuke', 1);
  assert.equal(nuke.damage, 215);
  assert.equal(nuke.isHeavy, true);
  assert.ok(nuke.velX >= 55);

  // Dash/surge states preserve momentum tightly (~0.94) instead of braking at 0.62
  for (const rushState of [
    'far_m1_warrior',
    'warrior_ult1_suplex',
    'warrior_ult3_crush',
    'gungirl_ult1_gunkata',
    'gungirl_ult5_nuke',
  ]) {
    const stepped = applyHorizontalFriction(30, rushState, false);
    assert.ok(stepped >= 28, `${rushState} should preserve surge velocity, got ${stepped}`);
  }
});

test('Monkey King: 1150 HP, aerial Ruyi Jingu Bang staff lifecycle, and hand-catch reach pose', () => {
  assert.equal(computeFighterMaxHp('monkeyking'), 1150);
  assert.equal(computeFighterMaxEvades('monkeyking'), 3);
  assert.equal(MONKEYKING_FAR_M1_COOLDOWN_FRAMES, 96);

  const staff = createMonkeyAerialStaff({
    id: 1,
    ownerIsPlayer: true,
    phase: 'tossed_up',
    x: 300,
    y: 350,
    vx: 2,
    vy: -12,
    dir: 1,
  });
  assert.equal(staff.phase, 'tossed_up');
  assert.equal(staff.ownerIsPlayer, true);

  const stepped = stepMonkeyAerialStaffState(staff, 300, 420, 450, 420, 1);
  assert.equal(stepped.active, true);
  assert.equal(stepped.caught, false);

  const baseAngles = { head: 0, body: 0, lArm: [0, 0] as [number, number], rArm: [0, 0] as [number, number], lLeg: [0, 0] as [number, number], rLeg: [0, 0] as [number, number] };
  const reachPose = computeMonkeyHandCatchReachPose(baseAngles, 1.0);
  assert.equal(reachPose.head, -18);
  assert.equal(reachPose.rArm[0], -156);
});

test('Warrior Ult 4 Skybound Warlord Slam: exact 500 DMG, lifesteal, cutscene phases/events & arena shrink', () => {
  assert.equal(isOffensiveActionState('warrior_ult4_skycutscene'), true);
  assert.equal(applyHorizontalFriction(30, 'warrior_ult4_skycutscene', false) >= 28, true);

  // Exact 500 DMG sum: sky slam (90) + 6 air punches (6*35=210) + air grab (50) + final slam (150) = 500
  const skySlam = calculateHitReaction('warrior_ult4_sky_slam', 1);
  const airPunch = calculateHitReaction('warrior_ult4_air_punch', 1);
  const airGrab = calculateHitReaction('warrior_ult4_air_grab', 1);
  const finalSlam = calculateHitReaction('warrior_ult4_final_slam', 1);

  assert.equal(skySlam.damage, 90);
  assert.equal(airPunch.damage, 35);
  assert.equal(airGrab.damage, 50);
  assert.equal(finalSlam.damage, 150);
  assert.equal(
    skySlam.damage + WARRIOR_SKY_PUNCH_FRAMES.length * airPunch.damage + airGrab.damage + finalSlam.damage,
    500
  );
  assert.equal(finalSlam.isHeavy, true);

  // Punchier Ult 1-3 totals: 170, 190, 200
  const ult1Total =
    calculateHitReaction('warrior_ult1_suplex', 1).damage +
    3 * calculateHitReaction('warrior_ult1_pound', 1).damage +
    calculateHitReaction('warrior_ult1_finish', 1).damage;
  const ult2Total =
    7 * calculateHitReaction('warrior_ult2_strike', 1).damage +
    calculateHitReaction('warrior_ult2_finish', 1).damage;
  const ult3Total =
    calculateHitReaction('warrior_ult3_knee', 1).damage +
    calculateHitReaction('warrior_ult3_slam', 1).damage +
    calculateHitReaction('warrior_ult3_crush', 1).damage;
  assert.equal(ult1Total, 170);
  assert.equal(ult2Total, 190);
  assert.equal(ult3Total, 200);

  assert.equal(getWarriorLifestealRate('warrior_ult4_sky_slam'), 0.25);
  assert.equal(getWarriorLifestealRate('warrior_ult4_final_slam'), 0.25);

  // Step full Sky Cutscene frame by frame and assert exact event sequence and arena zoom-down
  let scene = createWarriorSkyCutscene({
    casterIsPlayer: true,
    casterX: 400,
    casterY: 540,
    targetX: 640,
    floorY: 540,
    width: 1280,
    height: 720,
    dir: 1,
  });
  const collected: string[] = [];
  let minScaleSeen = 1;
  let maxSkyVisSeen = 0;

  for (let f = 0; f < WARRIOR_SKY_TOTAL_FRAMES + 2; f++) {
    const step = stepWarriorSkyCutscene(scene, 1);
    collected.push(...step.events);
    scene = step.state;
    const tr = computeWarriorSkyArenaTransform(scene, 1280, 720);
    minScaleSeen = Math.min(minScaleSeen, tr.arenaScale);
    maxSkyVisSeen = Math.max(maxSkyVisSeen, tr.skyVisibility);
    if (!step.active) break;
  }

  assert.equal(scene.active, false);
  assert.ok(minScaleSeen < 0.42, `expected arena to shrink into sky perspective, got ${minScaleSeen}`);
  assert.equal(maxSkyVisSeen, 1);
  assert.deepEqual(collected, [
    'sky_slam_hit',
    'air_punch_hit',
    'air_punch_hit',
    'air_punch_hit',
    'air_punch_hit',
    'air_punch_hit',
    'air_punch_hit',
    'air_grab_hit',
    'final_slam_hit',
  ]);
});

test('White2 Flow Phantom Step nerf enforces 40f cooldown, max 2 extends per combo, <245px range, and 7 DMG / 8 ult gain', () => {
  assert.equal(WHITE2_FLOW_STEP_COOLDOWN_FRAMES, 40);
  assert.equal(WHITE2_MAX_FLOW_EXTENDS_PER_COMBO, 2);
  assert.equal(WHITE2_FLOW_ULT_GAIN, 8);
  assert.equal(calculateHitReaction('white2_flow_tap', 1).damage, 7);

  // Valid flow step during hitstun within 245px
  assert.equal(canExecuteWhite2FlowStep(0, 0, false, true, 180, 'hit_2'), true);
  assert.equal(canExecuteWhite2FlowStep(0, 1, false, true, 220, 'hit_launch'), true);
  // Blocked after 2 flow extends in one combo
  assert.equal(canExecuteWhite2FlowStep(0, 2, false, true, 150, 'hit_1'), false);
  // Blocked when on cooldown
  assert.equal(canExecuteWhite2FlowStep(12, 0, false, true, 150, 'hit_1'), false);
  // Blocked when enemy is outside 245px range
  assert.equal(canExecuteWhite2FlowStep(0, 0, false, true, 260, 'hit_1'), false);
  // Blocked when enemy is idle
  assert.equal(canExecuteWhite2FlowStep(0, 0, false, true, 150, 'idle'), false);
  // Attack-cancel allowed up to cap
  assert.equal(canExecuteWhite2FlowStep(0, 1, true, true, 500, 'idle'), true);
});

test('smart AI evade never wastes evades in cutscenes, ult grabs, roll/getup, or stray jabs', () => {
  // Cutscene / ult lock detection
  assert.equal(isCinematicUltState('warrior_ult4_skycutscene'), true);
  assert.equal(isCinematicUltState('l2_ult1_cutscene'), true);
  assert.equal(isCinematicUltState('flash_vortex'), true);
  assert.equal(isCinematicUltState('narutokurama_ult8_ashura'), true);
  assert.equal(isCinematicUltState('punch_1'), false);

  assert.equal(
    isCutsceneOrUltGrabLock({
      defenderState: 'stunned',
      defenderStunTimer: 0,
      opponentState: 'idle',
      anyCutsceneRefActive: true,
    }),
    true
  );
  assert.equal(
    isCutsceneOrUltGrabLock({
      defenderState: 'stunned',
      defenderStunTimer: 10,
      opponentState: 'naruto_ult4_kurama',
      anyCutsceneRefActive: false,
    }),
    true
  );
  assert.equal(
    isCutsceneOrUltGrabLock({
      defenderState: 'stunned',
      defenderStunTimer: 35,
      opponentState: 'punch_2',
      anyCutsceneRefActive: false,
    }),
    true
  );

  const baseParams = {
    defenderState: 'hit_1',
    defenderStunTimer: 0,
    opponentState: 'punch_1',
    anyCutsceneRefActive: false,
    evadeCharges: 3,
    dashCooldown: 0,
    aiBreakoutLockout: 0,
    invulnerableTimer: 0,
    aiHitsTakenInCombo: 1,
    aiHitstunFrames: 2,
    hp: 900,
    maxHp: 1000,
    breakoutChance: 1.0,
    rand: 0,
  };

  // Never waste evade on frame 1 of a stray light jab
  assert.equal(shouldAiBreakoutEvade(baseParams), false);

  // Never waste evade during safe recovery states (roll / getup)
  assert.equal(shouldAiBreakoutEvade({ ...baseParams, defenderState: 'roll', aiHitsTakenInCombo: 3 }), false);
  assert.equal(shouldAiBreakoutEvade({ ...baseParams, defenderState: 'getup', aiHitsTakenInCombo: 3 }), false);

  // Never waste evade during an un-evadable cutscene or opponent ult grab
  assert.equal(
    shouldAiBreakoutEvade({
      ...baseParams,
      defenderState: 'stunned',
      aiHitsTakenInCombo: 4,
      anyCutsceneRefActive: true,
    }),
    false
  );
  assert.equal(
    shouldAiBreakoutEvade({
      ...baseParams,
      defenderState: 'hit_2',
      opponentState: 'aimbot_ult4_skycutscene',
      aiHitsTakenInCombo: 5,
    }),
    false
  );

  // Never waste evade while breakout lockout is active (prevents dumping all 3 evades in 3s)
  assert.equal(
    shouldAiBreakoutEvade({
      ...baseParams,
      defenderState: 'hit_launch',
      aiHitsTakenInCombo: 3,
      aiBreakoutLockout: 60,
    }),
    false
  );

  // DO breakout on genuine multi-hit combo or high-threat launch outside cutscenes
  assert.equal(
    shouldAiBreakoutEvade({
      ...baseParams,
      defenderState: 'hit_2',
      aiHitsTakenInCombo: 2,
    }),
    true
  );
  assert.equal(
    shouldAiBreakoutEvade({
      ...baseParams,
      defenderState: 'hit_launch',
      aiHitsTakenInCombo: 1,
    }),
    true
  );

  // Conserve final evade charge against mild 2-hit pokes, but use it on high threat or 3+ hit combo
  assert.equal(
    shouldAiBreakoutEvade({
      ...baseParams,
      evadeCharges: 1,
      defenderState: 'hit_2',
      aiHitsTakenInCombo: 2,
    }),
    false
  );
  assert.equal(
    shouldAiBreakoutEvade({
      ...baseParams,
      evadeCharges: 1,
      defenderState: 'hit_2',
      aiHitsTakenInCombo: 3,
    }),
    true
  );

  // Corner-aware dash direction: cross up toward center when pinned near left/right wall
  assert.equal(computeSmartEvadeDashDir(500, 600, 1280, 80), -1); // mid-arena dashes away
  assert.equal(computeSmartEvadeDashDir(120, 220, 1280, 80), 1); // pinned left -> cross-up right
  assert.equal(computeSmartEvadeDashDir(1160, 1060, 1280, 80), -1); // pinned right -> cross-up left

  // Threatening projectile & facing awareness
  assert.equal(isProjectileThreateningAi(400, 18, 520, 230), true); // approaching from left
  assert.equal(isProjectileThreateningAi(400, -18, 520, 230), false); // flying away
  assert.equal(isProjectileThreateningAi(650, -20, 520, 230), true); // approaching from right
  assert.equal(isProjectileThreateningAi(650, 20, 520, 230), false); // flying away
  assert.equal(isOpponentFacingTarget(300, 1, 450), true);
  assert.equal(isOpponentFacingTarget(300, -1, 450), false);
});


