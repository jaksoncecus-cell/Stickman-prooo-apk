import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_CHARACTERS, CHARACTER_LIST } from './characters.ts';
import { OPPONENT_CHARACTERS, ALL_BOT_CHARACTER_IDS, NEWER_BOT_CHARACTER_IDS } from './ranks.ts';
import {
  calculateHitReaction,
  computeFighterMaxHp,
  canDropTentacle2Trap,
  isOffensiveActionState,
  TENTACLE2_TRAP_COOLDOWN_FRAMES,
  TENTACLE2_SMART_SHORT_RANGE_PX,
  TENTACLE2_AI_LOCK_TELEGRAPH_FRAMES,
  evaluateTentacle2SmartStrike,
} from './combatRules.ts';
import {
  TENTACLE2_MAX_WALL_CRAWL_LIFT,
  Tentacle2AutoMissile,
  computeTentacle2WallCrawl,
  computeTentacle2WalkPoint,
  computeTentacle2AttackLimbs,
  createInitialTentacle2SuitAiState,
  stepTentacle2SuitAi,
  stepTentacle2Missiles,
  stepTentacle2DynamicStarState,
  stepTentacle2SwarmDomeState,
} from './tentacle2Graphics.ts';

describe('Tentacle Man 2 character registration & economy', () => {
  it('is registered with 5 ultimates and higher price than Tentacle Man', () => {
    const t2 = PLAYABLE_CHARACTERS.tentacle2;
    const t1 = PLAYABLE_CHARACTERS.tentacle;
    assert.ok(t2, 'tentacle2 must exist in PLAYABLE_CHARACTERS');
    assert.equal(t2.isFree, false);
    assert.equal(t2.price, 4250000);
    assert.ok(t2.price > t1.price, `tentacle2 (${t2.price}) must cost more than tentacle (${t1.price})`);
    assert.equal(computeFighterMaxHp('tentacle2'), 1400);
    assert.ok(t2.ultimates.ult1.name.toLowerCase().includes('billy bounce'));
    assert.ok(t2.ultimates.ult2.name.toLowerCase().includes('4 dynamic stars'));
    assert.ok(t2.ultimates.ult3);
    assert.ok(t2.ultimates.ult4);
    assert.ok(t2.ultimates.ult5);
  });

  it('appears in roster and AI opponent pool', () => {
    assert.ok(CHARACTER_LIST.some((c) => c.id === 'tentacle2'));
    assert.ok(OPPONENT_CHARACTERS.some((o) => o.id === 'tentacle2'));
    assert.ok(NEWER_BOT_CHARACTER_IDS.includes('tentacle2'));
    assert.ok(ALL_BOT_CHARACTER_IDS.includes('tentacle2'));
  });
});

describe('Tentacle Man 2 partial wall-crawl behavior & targetability', () => {
  const arenaWidth = 1000;
  const wallMargin = 80;

  it('partially climbs onto right wall when walking into it, capped at 26px lift', () => {
    let crawl = 0;
    let last = computeTentacle2WallCrawl(920, arenaWidth, wallMargin, 'run', 1, crawl);
    for (let i = 0; i < 40; i++) {
      last = computeTentacle2WallCrawl(920, arenaWidth, wallMargin, 'run', 1, last.crawlAmount);
      crawl = last.crawlAmount;
    }
    assert.equal(last.wallSide, 1);
    assert.ok(last.crawlAmount > 0.9, `expected crawlAmount > 0.9, got ${last.crawlAmount}`);
    assert.ok(
      last.liftY > 0 && last.liftY <= TENTACLE2_MAX_WALL_CRAWL_LIFT,
      `liftY (${last.liftY}) must stay bounded <= ${TENTACLE2_MAX_WALL_CRAWL_LIFT} so fighter stays attackable`
    );
    assert.ok(last.leanDeg > 0 && last.leanDeg <= 14);
  });

  it('partially climbs onto left wall when walking left into it', () => {
    let crawl = 0;
    let last = computeTentacle2WallCrawl(80, arenaWidth, wallMargin, 'run', -1, crawl);
    for (let i = 0; i < 30; i++) {
      last = computeTentacle2WallCrawl(80, arenaWidth, wallMargin, 'run', -1, last.crawlAmount);
    }
    assert.equal(last.wallSide, -1);
    assert.ok(last.liftY > 0 && last.liftY <= TENTACLE2_MAX_WALL_CRAWL_LIFT);
  });

  it('keeps some limbs up the wall and others planted low while crawling', () => {
    const limbLow = computeTentacle2WalkPoint(0, 12, 'idle', 1, true);
    const limbClimb = computeTentacle2WalkPoint(1, 12, 'idle', 1, true);
    const limbClimb2 = computeTentacle2WalkPoint(2, 12, 'idle', 1, true);
    const limbLow2 = computeTentacle2WalkPoint(3, 12, 'idle', 1, true);
    assert.ok(limbClimb.footY < -40, `climbing limb 1 footY (${limbClimb.footY}) should reach up the wall`);
    assert.ok(limbClimb2.footY < -40, `climbing limb 2 footY (${limbClimb2.footY}) should reach up the wall`);
    assert.ok(limbLow.footY > -20, `planted limb 0 footY (${limbLow.footY}) should stay near ground`);
    assert.ok(limbLow2.footY > -20, `planted limb 3 footY (${limbLow2.footY}) should stay near ground`);
  });

  it('drops off wall immediately when hit, KO, or using an ultimate (never untargetable)', () => {
    for (const state of ['hit_1', 'hit_launch', 'stunned', 'KO', 'dash', 'tentacle2_ult1_billy_bounce']) {
      const res = computeTentacle2WallCrawl(920, arenaWidth, wallMargin, state, 1, 1);
      assert.equal(res.crawlAmount, 0, `${state} should reset crawlAmount`);
      assert.equal(res.liftY, 0, `${state} should reset liftY`);
      assert.equal(res.wallSide, 0);
    }
  });

  it('disengages crawl when walking away from wall', () => {
    const res = computeTentacle2WallCrawl(920, arenaWidth, wallMargin, 'run', -1, 0.8);
    assert.ok(res.crawlAmount < 0.8, 'crawlAmount should decrease when moving away from wall');
  });
});

describe('Tentacle Man 2 Smart-Body back-strike, choreographed attacks & Suit AI Missiles', () => {
  it('targets and hits short-range enemies even when Tentacle Man 2 is facing away', () => {
    // Facing right (+1) at x=500, opponent behind at x=360 (140px away <= 225px)
    const behindHit = evaluateTentacle2SmartStrike(500, 440, 1, 360, 440, false, TENTACLE2_SMART_SHORT_RANGE_PX);
    assert.equal(behindHit.inRange, true);
    assert.equal(behindHit.isBehind, true);
    assert.equal(behindHit.knockbackDir, -1);
    assert.equal(behindHit.relX, -140);

    // Facing right (+1) at x=500, opponent in front at x=640
    const frontHit = evaluateTentacle2SmartStrike(500, 440, 1, 640, 440, false, TENTACLE2_SMART_SHORT_RANGE_PX);
    assert.equal(frontHit.inRange, true);
    assert.equal(frontHit.isBehind, false);
    assert.equal(frontHit.knockbackDir, 1);

    // Beyond short range (310px behind) does NOT trigger smart close-range hit
    const farBehind = evaluateTentacle2SmartStrike(500, 440, 1, 190, 440, false, TENTACLE2_SMART_SHORT_RANGE_PX);
    assert.equal(farBehind.inRange, false);

    // KO opponent is never targeted
    const koBehind = evaluateTentacle2SmartStrike(500, 440, 1, 360, 440, true, TENTACLE2_SMART_SHORT_RANGE_PX);
    assert.equal(koBehind.inRange, false);
  });

  it('produces deliberate windup/strike choreography and whips a rear limb during Smart-Body back-strike', () => {
    const p1Windup = computeTentacle2AttackLimbs('punch_1', 1, null);
    const p1Strike = computeTentacle2AttackLimbs('punch_1', 8, null);
    assert.ok(p1Windup[0].x1 < 0, 'punch_1 should coil behind shoulder before slashing');
    assert.ok(p1Strike[0].x1 > 80, 'punch_1 should extend forward on cleave');
    assert.equal(p1Strike[0].bladeTip, true);

    const p5Windup = computeTentacle2AttackLimbs('punch_5', 2, null);
    const p5Strike = computeTentacle2AttackLimbs('punch_5', 10, null);
    assert.ok(p5Windup[0].x1 < 0 && p5Strike[0].x1 > 90);
    assert.ok(p5Strike[0].heavyFistScale >= 1.8);

    const smartLimbs = computeTentacle2AttackLimbs('punch_1', 8, {
      relX: -145,
      relY: -64,
      timer: 10,
      maxTimer: 16,
      isUppercut: false,
    });
    assert.ok(smartLimbs[1].x1 < -90, `rear smart limb should whip behind back (x1=${smartLimbs[1].x1})`);
    assert.equal(smartLimbs[1].smartLockGlow, true);
  });

  it('cycles Suit AI from charging -> locking -> salvo firing -> homing missile impact', () => {
    let ai = createInitialTentacle2SuitAiState();
    let fired = false;
    let salvo = 0;

    for (let f = 0; f < 130; f++) {
      const step = stepTentacle2SuitAi(ai, {
        isOwnerKO: false,
        isOwnerStunned: false,
        isOppKO: false,
        ownerX: 300,
        ownerY: 440,
        oppX: 700,
        oppY: 440,
        oppIsAirborne: false,
        ts: 1,
      });
      ai = step.nextState;
      if (ai.cooldownFrames <= TENTACLE2_AI_LOCK_TELEGRAPH_FRAMES && ai.phase === 'locking') {
        assert.ok(ai.hatchOpen > 0);
      }
      if (step.fireSalvo) {
        fired = true;
        salvo = step.salvoCount;
        break;
      }
    }

    assert.equal(fired, true, 'Suit AI must automatically fire after initial arming');
    assert.equal(salvo, 3, 'distant opponent triggers 3-missile salvo');

    // Step homing missile until it hits target
    let missiles: Tentacle2AutoMissile[] = [
      {
        id: 1,
        owner: 'p1',
        x: 300,
        y: 316,
        vx: -2,
        vy: -8,
        angle: -Math.PI / 2,
        armingFrames: 6,
        life: 160,
        maxLife: 160,
        trail: [],
      },
    ];
    let hitCount = 0;
    for (let tick = 0; tick < 90; tick++) {
      const res = stepTentacle2Missiles(missiles, 640, 440, false, false, 440, 1200, 1);
      missiles = res.missiles;
      hitCount += res.hits.length;
      if (hitCount > 0) break;
    }
    assert.equal(hitCount, 1, 'autonomous homing missile should guide and strike opponent');

    const missileHit = calculateHitReaction('tentacle2_ai_missile', 1);
    assert.equal(missileHit.damage, 12);
    assert.equal(missileHit.color, '#38bdf8');
  });
});

describe('Tentacle Man 2 combat moves, cooldowns & 5 Ultimates', () => {
  it('enforces S+K web-mine trap cooldown & offensive state flags', () => {
    assert.equal(canDropTentacle2Trap(0, true), true);
    assert.equal(canDropTentacle2Trap(TENTACLE2_TRAP_COOLDOWN_FRAMES, true), false);
    assert.equal(canDropTentacle2Trap(0, false), false);
    assert.equal(isOffensiveActionState('tentacle2_ult1_billy_bounce'), true);
    assert.equal(isOffensiveActionState('tentacle2_ult2_stars'), true);
    assert.equal(isOffensiveActionState('tentacle2_ult5_ironswarm'), true);
  });

  it('computes accurate total damage for Billy Bounce (210) & 4 Dynamic Stars (215)', () => {
    const billyTotal =
      calculateHitReaction('tentacle2_billy_smash', 1).damage +
      calculateHitReaction('tentacle2_billy_slice', 1).damage * 4 +
      calculateHitReaction('tentacle2_billy_finisher', 1).damage;
    assert.equal(billyTotal, 210);
    assert.ok(calculateHitReaction('tentacle2_billy_smash', 1).velY > 0, 'heavy fist smash should slam downward');

    const starsTotal =
      calculateHitReaction('tentacle2_star_uppercut', 1).damage +
      calculateHitReaction('tentacle2_star_slam', 1).damage +
      calculateHitReaction('tentacle2_star_squish', 1).damage +
      calculateHitReaction('tentacle2_star_nova', 1).damage;
    assert.equal(starsTotal, 215);
    assert.ok(calculateHitReaction('tentacle2_star_uppercut', 1).velY < 0, 'star uppercut should launch up');
    assert.ok(calculateHitReaction('tentacle2_star_squish', 1).velY > 0, 'star squish should press downward');
  });

  it('computes accurate total damage for Ults 3, 4, and 5', () => {
    const ult3Total =
      calculateHitReaction('tentacle2_web_zip', 1).damage * 5 +
      calculateHitReaction('tentacle2_web_burst', 1).damage;
    assert.equal(ult3Total, 205);

    const ult4Total =
      calculateHitReaction('tentacle2_orbital_tick', 1).damage * 3 +
      calculateHitReaction('tentacle2_orbital_slam', 1).damage;
    assert.equal(ult4Total, 220);

    const ult5Total =
      calculateHitReaction('tentacle2_swarm_tick', 1).damage * 6 +
      calculateHitReaction('tentacle2_swarm_crush', 1).damage;
    assert.equal(ult5Total, 250);
  });

  it('steps Dynamic Stars and Iron Swarm Dome animations cleanly', () => {
    const s0 = {
      id: 1,
      x: 400,
      y: 300,
      size: 16,
      maxSize: 80,
      points: 6,
      rotation: 0,
      rotSpeed: 0.2,
      life: 10,
      maxLife: 10,
      color: '#fbbf24',
      coreColor: '#ffffff',
    };
    const s1 = stepTentacle2DynamicStarState(s0, 1);
    assert.equal(s1.active, true);
    assert.ok(s1.star.size > s0.size);
    assert.ok(s1.star.rotation > 0);

    const d0 = {
      owner: 'p1' as const,
      centerX: 500,
      centerY: 320,
      floorY: 440,
      radius: 158,
      rotation: 0,
      collapsing: true,
      collapseProgress: 0.1,
      life: 20,
      maxLife: 20,
    };
    const d1 = stepTentacle2SwarmDomeState(d0, 1);
    assert.equal(d1.active, true);
    assert.ok(d1.dome.collapseProgress > d0.collapseProgress);
    assert.ok(d1.dome.rotation > 0);
  });
});
