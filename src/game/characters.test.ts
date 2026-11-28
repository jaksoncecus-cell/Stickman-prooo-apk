import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHARACTER_LIST,
  FREE_CHARACTER_IDS,
  MAX_TRAINING_TRIALS,
  STICKMAN_GROUND_HIP_OFFSET,
  canTryCharacterInTraining,
  consumeTrainingTrial,
  getRemainingTrainingTrials,
  getStickmanGroundHipOffset,
  isFullBodyGroundedCharacter,
} from './characters';

test('every character can be tried in training up to 2 times, and 3rd trial is blocked unless unlocked', () => {
  assert.equal(MAX_TRAINING_TRIALS, 2);

  let usedMap: Record<string, number> = {};
  for (const char of CHARACTER_LIST) {
    assert.equal(getRemainingTrainingTrials(char.id, usedMap), 2);
    assert.equal(canTryCharacterInTraining(char.id, [...FREE_CHARACTER_IDS], usedMap), true);
  }

  // First trial for locked character (e.g. elemental)
  const first = consumeTrainingTrial('elemental', usedMap);
  assert.equal(first.allowed, true);
  assert.equal(first.remaining, 1);
  usedMap = first.usedMap;
  assert.equal(canTryCharacterInTraining('elemental', [...FREE_CHARACTER_IDS], usedMap), true);

  // Second trial succeeds with 0 remaining
  const second = consumeTrainingTrial('elemental', usedMap);
  assert.equal(second.allowed, true);
  assert.equal(second.remaining, 0);
  usedMap = second.usedMap;
  assert.equal(canTryCharacterInTraining('elemental', [...FREE_CHARACTER_IDS], usedMap), false);

  // Third trial is blocked while still locked
  const third = consumeTrainingTrial('elemental', usedMap);
  assert.equal(third.allowed, false);
  assert.equal(third.remaining, 0);

  // Once unlocked, training access is unlimited again
  assert.equal(canTryCharacterInTraining('elemental', [...FREE_CHARACTER_IDS, 'elemental'], usedMap), true);

  // Other characters still have their own 2 trials intact
  assert.equal(getRemainingTrainingTrials('galaxyman', usedMap), 2);
  assert.equal(canTryCharacterInTraining('galaxyman', [...FREE_CHARACTER_IDS], usedMap), true);
});

test('all skeleton stickmen lift hips to stand cleanly on floorY alongside full-body characters', () => {
  assert.equal(isFullBodyGroundedCharacter('naruto'), true);
  assert.equal(isFullBodyGroundedCharacter('legoman2'), true);
  assert.equal(isFullBodyGroundedCharacter('gangster'), true);
  assert.equal(isFullBodyGroundedCharacter('white'), false);
  assert.equal(isFullBodyGroundedCharacter('titan'), false);

  // Full-body fighters already place soles at local (0, 0), so zero hip lift is added
  assert.equal(getStickmanGroundHipOffset('naruto'), 0);
  assert.equal(getStickmanGroundHipOffset('gangster', 1.1), 0);

  // Skeleton stickmen shift upward by exact leg height * scale so soles touch floorY instead of hanging below
  assert.equal(getStickmanGroundHipOffset('white', 1), STICKMAN_GROUND_HIP_OFFSET);
  assert.equal(getStickmanGroundHipOffset('titan', 1.5), STICKMAN_GROUND_HIP_OFFSET * 1.5);
  assert.equal(getStickmanGroundHipOffset('warrior', 1.24), STICKMAN_GROUND_HIP_OFFSET * 1.24);
});

