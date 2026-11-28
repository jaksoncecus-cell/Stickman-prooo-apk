import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOADING_ARTWORK_SCENES,
  LOADING_MIN_DURATION_MS,
  LOADING_SLIDE_INTERVAL_MS,
  LOADING_STAGES,
  WHATS_NEW_ITEMS,
  computeSmoothLoadingProgress,
  getActiveShowcaseIndex,
  getLoadingStageIndex,
  shouldBypassLoadingScreen,
} from './loadingPipeline';

test('loading pipeline defines longer duration, 7 battle art scenes, 5 texture stages, and 4 What\'s New items', () => {
  assert.ok(LOADING_MIN_DURATION_MS >= 12000, 'Loading screen should be deliberately slow (>=12s)');
  assert.equal(LOADING_ARTWORK_SCENES.length, 7);
  assert.equal(LOADING_STAGES.length, 5);
  for (let i = 1; i < LOADING_STAGES.length; i++) {
    assert.ok(LOADING_STAGES[i].targetPercent > LOADING_STAGES[i - 1].targetPercent);
  }
  assert.equal(LOADING_STAGES[LOADING_STAGES.length - 1].targetPercent, 100);
  assert.equal(WHATS_NEW_ITEMS.length, 4);
  assert.ok(WHATS_NEW_ITEMS.some((w) => w.id === 'god_sweats'));
  assert.ok(WHATS_NEW_ITEMS.some((w) => w.id === 'god_ranks'));
  assert.ok(WHATS_NEW_ITEMS.some((w) => w.id === 'aimbot_rework'));
});

test('getActiveShowcaseIndex cycles across all 7 fighting artwork scenes smoothly', () => {
  assert.equal(getActiveShowcaseIndex(0), 0);
  assert.equal(getActiveShowcaseIndex(LOADING_SLIDE_INTERVAL_MS), 1);
  assert.equal(getActiveShowcaseIndex(LOADING_SLIDE_INTERVAL_MS * 6), 6);
  assert.equal(getActiveShowcaseIndex(LOADING_SLIDE_INTERVAL_MS * 7), 0);
});

test('computeSmoothLoadingProgress holds at 97% until textures finish and reaches 100% after minDurationMs', () => {
  assert.equal(computeSmoothLoadingProgress(0, 14000, false), 0);
  assert.equal(computeSmoothLoadingProgress(20000, 14000, false), 97);

  const mid = computeSmoothLoadingProgress(7000, 14000, true);
  assert.ok(mid >= 40 && mid <= 65, `Expected mid-load around ~50%, got ${mid}%`);

  assert.equal(computeSmoothLoadingProgress(13999, 14000, true) <= 99, true);
  assert.equal(computeSmoothLoadingProgress(14000, 14000, true), 100);
});

test('getLoadingStageIndex maps progress across stages cleanly', () => {
  assert.equal(getLoadingStageIndex(0), 0);
  assert.equal(getLoadingStageIndex(25), 1);
  assert.equal(getLoadingStageIndex(55), 2);
  assert.equal(getLoadingStageIndex(80), 3);
  assert.equal(getLoadingStageIndex(95), 4);
  assert.equal(getLoadingStageIndex(100), 4);
});

test('shouldBypassLoadingScreen only skips on autostart=1 or skipload=1', () => {
  assert.equal(shouldBypassLoadingScreen(''), false);
  assert.equal(shouldBypassLoadingScreen('?foo=bar'), false);
  assert.equal(shouldBypassLoadingScreen('?autostart=1'), true);
  assert.equal(shouldBypassLoadingScreen('?skipload=1'), true);
});
