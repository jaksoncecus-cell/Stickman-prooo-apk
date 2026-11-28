import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GALAXYMAN_FAR_M1_COOLDOWN_FRAMES,
  GALAXYMAN_MAX_HP,
  GALAXYMAN_SCALE,
  GALAXY_COMBO_MAX_HITS,
  GALAXY_COMBO_WINDOW_FRAMES,
  GALAXY_SKINS,
  computeGalaxyManPose,
  createGalaxyMeteor,
  cycleGalaxySkin,
  stepGalaxyBlackHole,
  stepGalaxyBurstVfx,
  stepGalaxyConstellation,
  stepGalaxyMeteors,
  stepGalaxyQuasarBeam,
  stepGalaxySupernova,
} from './galaxyManGraphics';
import { CHARACTER_LIST, PLAYABLE_CHARACTERS, getUnlockedCharacters } from './characters';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  isOffensiveActionState,
} from './combatRules';
import { ALL_BOT_CHARACTER_IDS, OPPONENT_CHARACTERS } from './ranks';

test('Galaxy Man character config, 5 Ultimates, and roster registration are complete', () => {
  const galaxy = PLAYABLE_CHARACTERS.galaxyman;
  assert.ok(galaxy, 'PLAYABLE_CHARACTERS.galaxyman must exist');
  assert.equal(galaxy.id, 'galaxyman');
  assert.equal(galaxy.name, 'Galaxy Man');
  assert.equal(galaxy.comboCount, GALAXY_COMBO_MAX_HITS);
  assert.equal(galaxy.isFree, false);
  assert.equal(galaxy.price, 3250000);
  assert.ok(galaxy.ultimates.ult1);
  assert.ok(galaxy.ultimates.ult2);
  assert.ok(galaxy.ultimates.ult3);
  assert.ok(galaxy.ultimates.ult4);
  assert.ok(galaxy.ultimates.ult5);
  assert.equal(galaxy.ultimates.ult1.damage, 148);
  assert.equal(galaxy.ultimates.ult2.damage, 165);
  assert.equal(galaxy.ultimates.ult3.damage, 182);
  assert.equal(galaxy.ultimates.ult4.damage, 198);
  assert.equal(galaxy.ultimates.ult5.damage, 230);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'galaxyman'));
  assert.ok(OPPONENT_CHARACTERS.some((c) => c.id === 'galaxyman'));
  assert.ok(ALL_BOT_CHARACTER_IDS.includes('galaxyman'));
  assert.equal(getUnlockedCharacters().includes('galaxyman'), false);
});

test('Galaxy Man skins toggle cleanly between Nebula Prime and Void Eclipse', () => {
  assert.equal(GALAXY_SKINS.nebula_prime.name, 'Nebula Prime');
  assert.equal(GALAXY_SKINS.crimson_eclipse.name, 'Void Eclipse');
  assert.notEqual(GALAXY_SKINS.nebula_prime.ringA, GALAXY_SKINS.crimson_eclipse.ringA);
  assert.equal(cycleGalaxySkin('nebula_prime'), 'crimson_eclipse');
  assert.equal(cycleGalaxySkin('crimson_eclipse'), 'nebula_prime');
});

test('Galaxy Man combat rules compute 1200 HP, 5-hit combo, Far M1, uppercut, and 5 Ult reactions', () => {
  assert.equal(GALAXYMAN_SCALE, 1.14);
  assert.equal(GALAXYMAN_MAX_HP, 1200);
  assert.equal(GALAXY_COMBO_WINDOW_FRAMES, 85);
  assert.equal(GALAXYMAN_FAR_M1_COOLDOWN_FRAMES, 84);
  assert.equal(computeFighterMaxHp('galaxyman'), 1200);

  assert.equal(isOffensiveActionState('far_m1_galaxyman'), true);
  assert.equal(isOffensiveActionState('galaxy_ult1_supernova'), true);
  assert.equal(isOffensiveActionState('galaxy_ult2_blackhole'), true);
  assert.equal(isOffensiveActionState('galaxy_ult3_meteors'), true);
  assert.equal(isOffensiveActionState('galaxy_ult4_constellation'), true);
  assert.equal(isOffensiveActionState('galaxy_ult5_quasar'), true);

  const m1Total =
    calculateHitReaction('galaxy_hit_1', 1).damage +
    calculateHitReaction('galaxy_hit_2', 1).damage +
    calculateHitReaction('galaxy_hit_3', 1).damage +
    calculateHitReaction('galaxy_hit_4', 1).damage +
    calculateHitReaction('galaxy_hit_5', 1).damage;
  assert.equal(m1Total, 107);
  assert.equal(calculateHitReaction('galaxy_hit_5', 1).isHeavy, true);
  assert.equal(calculateHitReaction('galaxy_far_meteor', -1).damage, 24);
  assert.equal(calculateHitReaction('galaxy_uppercut', 1).damage, 28);

  assert.equal(
    calculateHitReaction('galaxy_ult1_pulse', 1).damage * 3 +
      calculateHitReaction('galaxy_ult1_supernova', 1).damage,
    148
  );
  assert.equal(
    calculateHitReaction('galaxy_ult2_crush', 1).damage * 4 +
      calculateHitReaction('galaxy_ult2_collapse', 1).damage,
    165
  );
  assert.equal(
    calculateHitReaction('galaxy_ult3_meteor', 1).damage * 7 +
      calculateHitReaction('galaxy_ult3_comet', 1).damage,
    182
  );
  assert.equal(
    calculateHitReaction('galaxy_ult4_star', 1).damage * 6 +
      calculateHitReaction('galaxy_ult4_finish', 1).damage,
    198
  );
  assert.equal(
    calculateHitReaction('galaxy_ult5_tick', 1).damage * 5 +
      calculateHitReaction('galaxy_ult5_finish', 1).damage,
    230
  );
});

test('computeGalaxyManPose drives idle levitation, 5-hit cosmic strikes, and all 5 Ult poses', () => {
  const zeroAngles = {
    head: 0,
    body: 0,
    lArm: [0, 0] as [number, number],
    rArm: [0, 0] as [number, number],
    lLeg: [0, 0] as [number, number],
    rLeg: [0, 0] as [number, number],
  };

  const idle = computeGalaxyManPose(12, 'idle', zeroAngles);
  assert.ok(idle.bobY < 0, 'Galaxy Man levitates subtly while idle');

  const p5Wind = computeGalaxyManPose(3, 'punch_5', zeroAngles);
  const p5Strike = computeGalaxyManPose(12, 'punch_5', zeroAngles);
  assert.notEqual(p5Wind.smearArc, 'nova');
  assert.equal(p5Strike.smearArc, 'nova');

  const ult3 = computeGalaxyManPose(15, 'galaxy_ult3_meteors', zeroAngles);
  const ult5 = computeGalaxyManPose(15, 'galaxy_ult5_quasar', zeroAngles);
  assert.ok(ult3.bobY < -20);
  assert.equal(ult3.smearArc, 'ult');
  assert.equal(ult5.smearArc, 'ult');
});

test('Galaxy Man world VFX steppers advance and expire meteors, supernova, black hole, constellation, and quasar', () => {
  const meteor = createGalaxyMeteor({
    id: 1,
    ownerIsPlayer: true,
    x: 200,
    y: 260,
    vx: 20,
    vy: 2,
    dir: 1,
    skin: 'crimson_eclipse',
  });
  const steppedMeteors = stepGalaxyMeteors([meteor], 2, 500);
  assert.equal(steppedMeteors.length, 1);
  assert.equal(steppedMeteors[0].x, 240);
  assert.equal(steppedMeteors[0].palette.id, 'crimson_eclipse');

  let nova = stepGalaxySupernova(
    {
      x: 400,
      y: 300,
      radius: 36,
      maxRadius: 240,
      life: 1.0,
      maxLife: 1.0,
      palette: GALAXY_SKINS.nebula_prime,
    },
    10
  );
  assert.ok(nova && nova.radius > 36);
  for (let i = 0; i < 60; i++) nova = stepGalaxySupernova(nova, 1);
  assert.equal(nova, null);

  let bh = stepGalaxyBlackHole(
    {
      ownerIsPlayer: true,
      x: 450,
      y: 300,
      radius: 40,
      spin: 0,
      life: 1.0,
      maxLife: 1.0,
      collapsing: false,
      palette: GALAXY_SKINS.nebula_prime,
    },
    5
  );
  assert.ok(bh && bh.spin > 0);
  for (let i = 0; i < 70; i++) bh = stepGalaxyBlackHole(bh, 1);
  assert.equal(bh, null);

  const constellation = stepGalaxyConstellation(
    {
      x: 500,
      y: 280,
      radius: 100,
      activeNodeIndex: 2,
      spin: 0,
      life: 1.0,
      maxLife: 1.0,
      palette: GALAXY_SKINS.nebula_prime,
    },
    4
  );
  assert.ok(constellation && constellation.spin > 0);

  const quasar = stepGalaxyQuasarBeam(
    {
      x: 240,
      y: 280,
      dir: 1,
      length: 900,
      width: 72,
      phase: 0,
      life: 1.0,
      maxLife: 1.0,
      palette: GALAXY_SKINS.crimson_eclipse,
    },
    3
  );
  assert.ok(quasar && quasar.phase > 0);

  const bursts = stepGalaxyBurstVfx(
    [
      {
        kind: 'aurora_spire',
        x: 300,
        y: 420,
        dir: 1,
        scale: 1.4,
        life: 2,
        maxLife: 12,
        palette: GALAXY_SKINS.nebula_prime,
      },
    ],
    2
  );
  assert.equal(bursts.length, 0);
});
