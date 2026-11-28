import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUMMER_WIND_EVENT,
  SUMMER_WIND_EVENT_ACTIVE,
  isSummerWindActive,
  computeDopamineBurstParticles,
  computeWaveOffset,
  getSummerWindMatchHeadline,
} from './summerWindEvent';

test('Summer Wind Chapter 1 event metadata and toggle contract', () => {
  assert.equal(SUMMER_WIND_EVENT_ACTIVE, true);
  assert.equal(SUMMER_WIND_EVENT.chapter, 1);
  assert.equal(SUMMER_WIND_EVENT.eventFighterId, 'beachdude');
  assert.equal(isSummerWindActive(true), true);
  assert.equal(isSummerWindActive(false), false);
});

test('Dopamine burst particle generator returns deterministic bounded burst', () => {
  const burst = computeDopamineBurstParticles(20, 7, 140);
  assert.equal(burst.length, 20);
  for (const p of burst) {
    assert.ok(p.distance > 0 && p.distance <= 155);
    assert.ok(p.size >= 5 && p.size <= 12);
    assert.ok(p.color.startsWith('#'));
  }
  assert.equal(computeDopamineBurstParticles(0).length, 0);
});

test('Wave crest offset is periodic and bounded by amplitude', () => {
  const amp = 14;
  for (let t = 0; t < 10; t += 0.37) {
    const val = computeWaveOffset(0.5, amp, 2.0, t);
    assert.ok(val >= -amp - 1e-9 && val <= amp + 1e-9);
  }
});

test('Match celebration headlines cover rank-up, combo victory, standard victory, and wipeout', () => {
  assert.equal(getSummerWindMatchHeadline(true, true, 5).headline, 'TIDAL RANK SURGE!');
  assert.equal(getSummerWindMatchHeadline(true, false, 12).headline, 'PERFECT SWELL VICTORY!');
  assert.equal(getSummerWindMatchHeadline(true, false, 3).headline, 'WAVE VICTORY!');
  assert.equal(getSummerWindMatchHeadline(false, false, 2).headline, 'WIPEOUT · RIDE AGAIN');
});
