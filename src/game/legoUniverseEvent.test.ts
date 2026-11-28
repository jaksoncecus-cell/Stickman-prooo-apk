import assert from 'node:assert/strict';
import test from 'node:test';
import {
  OVERTIME_AUTO_DEPLOY_MS,
  activateLegoUniverseUpdate,
  claimLegoPrelaunchGift,
  computeLegoCountdownSnapshot,
  createInitialLegoEventState,
  getTomorrowThreePmTimestamp,
  shouldAutoDeployLegoUpdate,
  stackLegoTeaserBrick,
  toggleLegoPreviewMode,
} from './legoUniverseEvent';

test('getTomorrowThreePmTimestamp targets tomorrow at 15:00:00.000 local time', () => {
  const base = new Date(2026, 4, 10, 11, 22, 33, 0).getTime();
  const target = new Date(getTomorrowThreePmTimestamp(base));
  assert.equal(target.getFullYear(), 2026);
  assert.equal(target.getMonth(), 4);
  assert.equal(target.getDate(), 11);
  assert.equal(target.getHours(), 15);
  assert.equal(target.getMinutes(), 0);
  assert.equal(target.getSeconds(), 0);
});

test('computeLegoCountdownSnapshot counts down before 3:00 PM tomorrow', () => {
  const start = new Date(2026, 4, 10, 15, 0, 0, 0).getTime();
  const state = createInitialLegoEventState(start);
  const sixHoursLater = start + 6 * 3600 * 1000;
  const snap = computeLegoCountdownSnapshot(state, sixHoursLater);

  assert.equal(snap.phase, 'COUNTDOWN');
  assert.equal(snap.isLegoThemeActive, false);
  assert.equal(snap.formattedMainClock, '18:00:00');
  assert.equal(snap.overtimeElapsedMs, 0);
});

test('missed 3:00 PM triggers OVERTIME where time increases and rolling countdown goes down', () => {
  const start = new Date(2026, 4, 10, 15, 0, 0, 0).getTime();
  const state = createInitialLegoEventState(start);

  const past35Sec = state.targetLaunchAt + 35 * 1000;
  const snap1 = computeLegoCountdownSnapshot(state, past35Sec);
  assert.equal(snap1.phase, 'OVERTIME');
  assert.equal(snap1.formattedOvertimeClock, '+00:35');
  assert.equal(snap1.formattedRollingClock, '04:25');

  const past75Sec = state.targetLaunchAt + 75 * 1000;
  const snap2 = computeLegoCountdownSnapshot(state, past75Sec);
  assert.equal(snap2.phase, 'OVERTIME');
  assert.ok(snap2.overtimeElapsedMs > snap1.overtimeElapsedMs);
  assert.ok(snap2.overtimeRollingMs < snap1.overtimeRollingMs);
  assert.equal(snap2.formattedOvertimeClock, '+01:15');
  assert.equal(snap2.formattedRollingClock, '03:45');
});

test('auto-deploys LEGO UI past overtime threshold and supports preview & prelaunch gift', () => {
  const start = new Date(2026, 4, 10, 15, 0, 0, 0).getTime();
  let state = createInitialLegoEventState(start);

  assert.equal(shouldAutoDeployLegoUpdate(state, state.targetLaunchAt + 1000), false);
  assert.equal(
    shouldAutoDeployLegoUpdate(state, state.targetLaunchAt + OVERTIME_AUTO_DEPLOY_MS),
    true
  );

  // Preview toggle flips LEGO UI immediately without prematurely locking activation
  state = toggleLegoPreviewMode(state);
  assert.equal(computeLegoCountdownSnapshot(state, start + 1000).isLegoThemeActive, true);
  state = toggleLegoPreviewMode(state);
  assert.equal(computeLegoCountdownSnapshot(state, start + 1000).isLegoThemeActive, false);

  // Brick stacking & one-time prelaunch gift
  state = stackLegoTeaserBrick(state);
  assert.equal(state.bricksStacked, 1);

  const gift1 = claimLegoPrelaunchGift(state);
  assert.equal(gift1.claimed, true);
  assert.equal(gift1.coinsAwarded, 1500);
  assert.equal(gift1.purpleShardsAwarded, 6);
  assert.equal(gift1.scratchTicketsAwarded, 1);

  const gift2 = claimLegoPrelaunchGift(gift1.nextState);
  assert.equal(gift2.claimed, false);

  const deployed = activateLegoUniverseUpdate(gift1.nextState);
  const liveSnap = computeLegoCountdownSnapshot(deployed, state.targetLaunchAt + 60000);
  assert.equal(liveSnap.phase, 'LIVE_LEGO');
  assert.equal(liveSnap.isLegoThemeActive, true);
  assert.equal(liveSnap.formattedMainClock, 'LIVE NOW');
});
