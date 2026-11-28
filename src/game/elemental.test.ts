import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLAYABLE_CHARACTERS,
  CHARACTER_LIST,
  FREE_CHARACTER_IDS,
  getUnlockedCharacters,
} from './characters';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  canUseElementalOuterEarth,
  ELEMENTAL_FAR_M1_COOLDOWN_FRAMES,
  ELEMENTAL_OUTER_EARTH_COOLDOWN_FRAMES,
  isOffensiveActionState,
} from './combatRules';
import { ALL_BOT_CHARACTER_IDS } from './ranks';
import {
  ELEMENTAL_SCALE,
  ELEMENTAL_MAX_HP,
  computeElementalPose,
  createElementalBoulder,
  stepElementalBoulders,
  createOuterEarthZoomCutscene,
  stepOuterEarthZoomCutscene,
  computeOuterEarthArenaTransform,
  OUTER_EARTH_ZOOM_OUT_END,
  OUTER_EARTH_SPACE_HOLD_END,
  OUTER_EARTH_ZOOM_IN_END,
  OUTER_EARTH_TOTAL_FRAMES,
  createElementalUltCutscene,
  stepElementalUltCutscene,
  computeElementalUltArenaTransform,
  AVALANCHE_TOTAL_FRAMES,
  CRUST_TOTAL_FRAMES,
} from './elementalGraphics';

test('Elemental is registered in playable roster as paid unlock and bot pool with 1350 HP, while starter characters remain free', () => {
  const elemental = PLAYABLE_CHARACTERS.elemental;
  assert.ok(elemental);
  assert.equal(elemental.name, 'Elemental');
  assert.equal(elemental.category, 'elemental');
  assert.equal(elemental.isFree, false);
  assert.equal(elemental.price, 3500000);
  assert.equal(elemental.comboCount, 4);
  assert.equal(computeFighterMaxHp('elemental'), ELEMENTAL_MAX_HP);
  assert.equal(ELEMENTAL_MAX_HP, 1350);
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'elemental'));
  assert.ok((ALL_BOT_CHARACTER_IDS as readonly string[]).includes('elemental'));

  // Only curated starter characters are free; most fighters require spending coins
  assert.equal(FREE_CHARACTER_IDS.length, 4);
  assert.deepEqual(getUnlockedCharacters(), FREE_CHARACTER_IDS);
  const paidFighters = CHARACTER_LIST.filter((c) => !c.isFree && c.price > 0);
  assert.equal(paidFighters.length, CHARACTER_LIST.length - FREE_CHARACTER_IDS.length);

  assert.equal(elemental.ultimates.ult1.name, 'Boulder Avalanche');
  assert.equal(elemental.ultimates.ult2.name, 'Tectonic Crust Crush');
  assert.equal(elemental.ultimates.ult3?.name, 'Outer Earth Zoom');
  assert.equal(elemental.ultimates.ult3?.damage, 320);
  assert.ok(ELEMENTAL_SCALE > 1.1);
});

test('Elemental boulder attacks and Outer Earth Zoom independent cooldown behave deterministically', () => {
  assert.equal(canUseElementalOuterEarth(0), true);
  assert.equal(canUseElementalOuterEarth(1), false);
  assert.equal(ELEMENTAL_OUTER_EARTH_COOLDOWN_FRAMES, 1080);
  assert.equal(ELEMENTAL_FAR_M1_COOLDOWN_FRAMES, 84);

  const farBoulder = calculateHitReaction('elemental_far_boulder', 1);
  assert.equal(farBoulder.damage, 34);
  assert.equal(farBoulder.isHeavy, true);

  const meteorHit = calculateHitReaction('elemental_outer_earth_meteor', 1);
  assert.equal(meteorHit.damage, 320);
  assert.equal(meteorHit.isHeavy, true);
  assert.ok(meteorHit.velX >= 60);

  assert.equal(isOffensiveActionState('far_m1_elemental'), true);
  assert.equal(isOffensiveActionState('elemental_ult1_avalanche'), true);
  assert.equal(isOffensiveActionState('elemental_ult2_crush'), true);
  assert.equal(isOffensiveActionState('elemental_ult3_outer_earth'), true);
});

test('Elemental pose & giant boulder physics step cleanly', () => {
  const zeroAngles = {
    head: 0,
    body: 0,
    lArm: [0, 0] as [number, number],
    rArm: [0, 0] as [number, number],
    lLeg: [0, 0] as [number, number],
    rLeg: [0, 0] as [number, number],
  };

  const summonPose = computeElementalPose(20, 'elemental_ult3_outer_earth', zeroAngles);
  assert.equal(summonPose.smearKind, 'summon');
  assert.ok(summonPose.fArmRaise < -2.0);

  const boulder = createElementalBoulder({
    id: 1,
    ownerIsPlayer: true,
    kind: 'far_boulder',
    x: 200,
    y: 360,
    vx: 18,
    vy: -4,
  });
  const stepped = stepElementalBoulders([boulder], 2, 520);
  assert.equal(stepped.boulders.length, 1);
  assert.ok(stepped.boulders[0].x > 200);
  assert.ok(stepped.boulders[0].angle > 0);
});

test('Outer Earth Zoom cutscene transitions through zoom_out -> space_earth -> zoom_in -> impact and triggers damage once', () => {
  let state = createOuterEarthZoomCutscene({
    casterIsPlayer: true,
    casterX: 280,
    casterY: 460,
    targetX: 680,
    floorY: 460,
    width: 1000,
    height: 620,
  });

  assert.equal(state.phase, 'zoom_out');
  assert.equal(state.hasImpacted, false);

  const initialXform = computeOuterEarthArenaTransform(state, 1000, 620);
  assert.equal(initialXform.arenaScale, 1);
  assert.equal(initialXform.spaceVisibility, 0);

  let impactCount = 0;
  let sawSpacePhase = false;
  let minObservedScale = 1;

  for (let f = 0; f < OUTER_EARTH_TOTAL_FRAMES + 5; f++) {
    const res = stepOuterEarthZoomCutscene(state, 1);
    state = res.state;
    if (res.impactTriggered) impactCount++;
    if (state.phase === 'space_earth') {
      sawSpacePhase = true;
      const xform = computeOuterEarthArenaTransform(state, 1000, 620);
      minObservedScale = Math.min(minObservedScale, xform.arenaScale);
      assert.ok(xform.spaceVisibility > 0.9);
    }
    if (!res.active) break;
  }

  assert.equal(sawSpacePhase, true);
  assert.ok(minObservedScale < 0.1, `expected deep outer-space zoom scale, got ${minObservedScale}`);
  assert.equal(impactCount, 1);
  assert.equal(state.hasImpacted, true);
  assert.equal(state.active, false);
  assert.ok(OUTER_EARTH_ZOOM_OUT_END < OUTER_EARTH_SPACE_HOLD_END);
  assert.ok(OUTER_EARTH_SPACE_HOLD_END < OUTER_EARTH_ZOOM_IN_END);
});

test('Elemental Ult 1 Avalanche & Ult 2 Crust Crush execute full animated zoom cutscenes and emit exact hit events', () => {
  // Ult 1 Avalanche Cutscene
  let av = createElementalUltCutscene({
    kind: 'avalanche',
    casterIsPlayer: true,
    casterX: 280,
    casterY: 460,
    targetX: 700,
    floorY: 460,
    width: 1000,
    height: 620,
  });
  assert.equal(av.phase, 'zoom_sky');

  const avEvents: string[] = [];
  let minAvScale = 1;
  for (let f = 0; f < AVALANCHE_TOTAL_FRAMES + 5; f++) {
    const res = stepElementalUltCutscene(av, 1);
    av = res.state;
    avEvents.push(...res.events);
    if (av.phase === 'boulder_storm') {
      const xform = computeElementalUltArenaTransform(av, 1000, 620);
      minAvScale = Math.min(minAvScale, xform.arenaScale);
      assert.ok(xform.backdropVisibility > 0.9);
    }
    if (!res.active) break;
  }
  assert.ok(minAvScale < 0.55);
  assert.equal(avEvents.filter((e) => e === 'boulder_hit').length, 4);
  assert.equal(avEvents.filter((e) => e === 'finisher_hit').length, 1);
  assert.equal(av.active, false);

  // Ult 2 Crust Crush Cutscene
  let cc = createElementalUltCutscene({
    kind: 'crust_crush',
    casterIsPlayer: true,
    casterX: 280,
    casterY: 460,
    targetX: 700,
    floorY: 460,
    width: 1000,
    height: 620,
  });
  assert.equal(cc.phase, 'rift_open');

  const ccEvents: string[] = [];
  let minCcScale = 1;
  for (let f = 0; f < CRUST_TOTAL_FRAMES + 5; f++) {
    const res = stepElementalUltCutscene(cc, 1);
    cc = res.state;
    ccEvents.push(...res.events);
    if (cc.phase === 'plates_close') {
      const xform = computeElementalUltArenaTransform(cc, 1000, 620);
      minCcScale = Math.min(minCcScale, xform.arenaScale);
      assert.ok(xform.backdropVisibility > 0.9);
    }
    if (!res.active) break;
  }
  assert.ok(minCcScale < 0.55);
  assert.equal(ccEvents.filter((e) => e === 'crush_hit').length, 1);
  assert.equal(ccEvents.filter((e) => e === 'geyser_hit').length, 1);
  assert.equal(cc.active, false);
});

