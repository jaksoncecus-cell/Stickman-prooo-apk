import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HOURLY_DROP_COOLDOWN_MS,
  PIGGY_VAULT_SMASH_MIN_COINS,
  claimBountyContract,
  claimHourlySupplyDrop,
  countReadyArcadeActions,
  createInitialAddictingHubState,
  isHourlyDropReady,
  recordMatchAddictingProgress,
  scratchCardTile,
  smashPiggyVault,
  startNewScratchCard,
} from './addictingFeatures';

test('scratch card starts cleanly, pays out on 3-match or full board consolation', () => {
  const state = createInitialAddictingHubState(new Date('2026-05-10T12:00:00Z'));
  assert.equal(state.scratchTickets, 2);

  // Force a winner board (random < 0.58)
  const started = startNewScratchCard(state, () => 0.1);
  assert.equal(started.started, true);
  assert.equal(started.nextState.scratchTickets, 1);
  assert.ok(started.nextState.activeScratchCard);

  let cur = started.nextState;
  for (let i = 0; i < 9 && cur.activeScratchCard && !cur.activeScratchCard.isResolved; i++) {
    const step = scratchCardTile(cur, i);
    assert.equal(step.changed, true);
    cur = step.nextState;
  }

  assert.equal(cur.activeScratchCard?.isResolved, true);
  assert.ok((cur.activeScratchCard?.payoutCoins ?? 0) >= 450);
  assert.equal(cur.totalScratches, 1);
});

test('piggy vault charges during matches and smashes once above minimum threshold', () => {
  let state = createInitialAddictingHubState(new Date('2026-05-10T12:00:00Z'));
  const tooEarly = smashPiggyVault(state);
  assert.equal(tooEarly.smashed, false);

  for (let m = 0; m < 3; m++) {
    const out = recordMatchAddictingProgress(
      state,
      {
        mode: 'ranked',
        won: true,
        maxCombo: 12,
        ultimatesUsed: 2,
        playerHpRatio: 0.35,
        orbsCollectedInMatch: 3,
      },
      new Date('2026-05-10T12:00:00Z')
    );
    state = out.nextState;
  }

  assert.ok(state.piggyCoins >= PIGGY_VAULT_SMASH_MIN_COINS);
  const smashed = smashPiggyVault(state);
  assert.equal(smashed.smashed, true);
  assert.ok(smashed.coinsAwarded >= PIGGY_VAULT_SMASH_MIN_COINS);
  assert.ok(smashed.purpleShardsAwarded > 0);
  assert.equal(smashed.nextState.piggyCoins, 0);
  assert.equal(smashed.nextState.piggySmashesCount, 1);
});

test('hourly drop cooldown & daily bounty claiming work end-to-end', () => {
  const t0 = 1_700_000_000_000;
  let state = createInitialAddictingHubState(new Date(t0));
  assert.equal(isHourlyDropReady(state, t0), true);

  const drop = claimHourlySupplyDrop(state, t0);
  assert.equal(drop.claimed, true);
  assert.equal(drop.coinsAwarded, 1500);
  assert.equal(drop.purpleShardsAwarded, 5);
  assert.equal(drop.scratchTicketsAwarded, 1);
  state = drop.nextState;

  assert.equal(isHourlyDropReady(state, t0 + 1000), false);
  assert.equal(isHourlyDropReady(state, t0 + HOURLY_DROP_COOLDOWN_MS), true);

  // Complete a couple ranked matches and claim any ready bounties
  for (let i = 0; i < 3; i++) {
    state = recordMatchAddictingProgress(
      state,
      {
        mode: 'ranked',
        won: true,
        maxCombo: 15,
        ultimatesUsed: 3,
        playerHpRatio: 0.3,
        orbsCollectedInMatch: 4,
      },
      new Date(t0)
    ).nextState;
  }

  const readyBounties = state.bounties.filter((b) => b.progress >= b.target && !b.claimed);
  assert.ok(readyBounties.length >= 1);
  assert.ok(countReadyArcadeActions(state, t0 + 1000) >= 2);

  const claimRes = claimBountyContract(state, readyBounties[0].id);
  assert.equal(claimRes.claimed, true);
  assert.ok(claimRes.coinsAwarded > 0);
});
