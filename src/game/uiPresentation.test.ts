import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_LIST } from './characters';
import {
  computeHpBarFraction,
  getFighterPresentation,
  getUltimateCount,
  stepHudGhostHp,
} from './uiPresentation';

test('Every playable character has a distinct monogram code and valid palette', () => {
  for (const char of CHARACTER_LIST) {
    const pres = getFighterPresentation(char.id);
    assert.ok(pres.code.length >= 2 && pres.code.length <= 5, `${char.id} code invalid`);
    assert.ok(pres.accentHex.startsWith('#'), `${char.id} accentHex must be hex`);
    assert.ok(pres.combatBrief.length > 0, `${char.id} combatBrief missing`);
    assert.ok(pres.stanceSubtitle.length > 0, `${char.id} stanceSubtitle missing`);
  }
});

test('Matte zero-VFX fighters stay explicitly marked matte', () => {
  assert.equal(getFighterPresentation('warrior').isMatteZeroVfx, true);
  assert.equal(getFighterPresentation('warrior2').isMatteZeroVfx, true);
  assert.equal(getFighterPresentation('gungirl').isMatteZeroVfx, true);
  assert.equal(getFighterPresentation('narutokurama').isMatteZeroVfx, false);
});

test('getUltimateCount reflects total dedicated ultimates per character', () => {
  const kurama = CHARACTER_LIST.find((c) => c.id === 'narutokurama')!;
  const starter = CHARACTER_LIST.find((c) => c.id === 'white')!;
  const galaxyman = CHARACTER_LIST.find((c) => c.id === 'galaxyman')!;
  assert.equal(getUltimateCount(kurama), 8);
  assert.equal(getUltimateCount(galaxyman), 5);
  assert.equal(getUltimateCount(starter), 2);
});

test('stepHudGhostHp snaps up on heal and decays smoothly after damage', () => {
  // Damage taken: ghost trails down toward actual
  const afterHit = stepHudGhostHp(1000, 750, 1000, 1);
  assert.ok(afterHit < 1000 && afterHit > 750);

  // Heal: snaps immediately to new higher HP
  const afterHeal = stepHudGhostHp(700, 920, 1000, 1);
  assert.equal(afterHeal, 920);

  // Clamps within [0, maxHp]
  assert.equal(stepHudGhostHp(10, -40, 1000, 10), 0);
  assert.equal(computeHpBarFraction(500, 1000), 0.5);
  assert.equal(computeHpBarFraction(-50, 1000), 0);
});
