import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_CHARACTERS, FULL_BODY_CHARACTER_IDS } from './characters';
import { calculateHitReaction, computeFighterMaxHp, isOffensiveActionState } from './combatRules';
import {
  BEACHDUDE_COMBO_MAX_HITS,
  BEACHDUDE_MAX_HP,
  computeBeachDudePose,
  stepBeachDudeWaveShots,
  stepBeachDudeBarrelWave,
  stepBeachDudeSolarMeteor,
} from './beachDudeGraphics';

const BASE_ANGLES = {
  head: 0,
  body: 0,
  lArm: [0, 0] as [number, number],
  rArm: [0, 0] as [number, number],
  lLeg: [0, 0] as [number, number],
  rLeg: [0, 0] as [number, number],
};

test('Beach Dude is registered as a full-body 4-Ultimate surfer fighter', () => {
  const cfg = PLAYABLE_CHARACTERS.beachdude;
  assert.ok(cfg);
  assert.equal(cfg.name, 'Beach Dude');
  assert.equal(cfg.comboCount, BEACHDUDE_COMBO_MAX_HITS);
  assert.ok(cfg.ultimates.ult1 && cfg.ultimates.ult2 && cfg.ultimates.ult3 && cfg.ultimates.ult4);
  assert.equal(FULL_BODY_CHARACTER_IDS.has('beachdude'), true);
  assert.equal(computeFighterMaxHp('beachdude'), BEACHDUDE_MAX_HP);
});

test('Beach Dude poses put surfboard under feet during run/dash/ult1 and swing in heavy combos', () => {
  assert.equal(computeBeachDudePose(10, 'idle', BASE_ANGLES).boardMode, 'back');
  assert.equal(computeBeachDudePose(10, 'run', BASE_ANGLES).boardMode, 'feet');
  assert.equal(computeBeachDudePose(10, 'dash', BASE_ANGLES).boardMode, 'feet');
  assert.equal(computeBeachDudePose(10, 'punch_4', BASE_ANGLES).boardMode, 'swing');
  assert.equal(computeBeachDudePose(10, 'beachdude_ult1_surf', BASE_ANGLES).boardMode, 'feet');
  assert.equal(computeBeachDudePose(10, 'beachdude_ult4_meteor', BASE_ANGLES).smearKind, 'meteor');
});

test('Beach Dude hit reactions and offensive action states resolve accurately', () => {
  const combo1 = calculateHitReaction('beachdude_hit_1', 1);
  const ult4Nova = calculateHitReaction('beachdude_ult4_nova', 1);
  assert.equal(combo1.damage, 15);
  assert.equal(ult4Nova.damage, 134);
  assert.equal(ult4Nova.isHeavy, true);
  assert.equal(isOffensiveActionState('far_m1_beachdude'), true);
  assert.equal(isOffensiveActionState('beachdude_ult3_tsunami'), true);
});

test('Beach Dude projectile and solar meteor steppers advance and expire cleanly', () => {
  const shots = stepBeachDudeWaveShots(
    [
      {
        id: 1,
        ownerIsPlayer: true,
        x: 200,
        y: 300,
        vx: 20,
        vy: 0,
        dir: 1,
        radius: 22,
        life: 1.2,
        maxLife: 1.2,
        hit: false,
        frame: 0,
      },
    ],
    1,
    1200
  );
  assert.equal(shots.length, 1);
  assert.equal(shots[0].x, 220);

  const wave = stepBeachDudeBarrelWave(
    {
      ownerIsPlayer: true,
      x: 150,
      groundY: 440,
      vx: 14,
      dir: 1,
      width: 185,
      height: 165,
      life: 10,
      maxLife: 10,
      frame: 0,
    },
    1,
    1200
  );
  assert.ok(wave && wave.x === 164 && wave.frame === 1);

  const meteor = stepBeachDudeSolarMeteor(
    {
      ownerIsPlayer: true,
      x: 400,
      y: 120,
      targetY: 400,
      vy: 30,
      dir: 1,
      life: 20,
      maxLife: 20,
      impacted: false,
    },
    1
  );
  assert.ok(meteor && meteor.y === 150);
});
