import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSafeAreaLayout,
  defaultLandscapeEdgeForPortrait,
  mapRotatedPointerDelta,
} from './displaySafeArea';

test('iPhone 15 portrait protects right edge, rotating to landscape switches crack to top for full wide map', () => {
  // Portrait iPhone 15 (393x852) with 45% right crack
  const portrait = computeSafeAreaLayout({
    viewportWidth: 393,
    viewportHeight: 852,
    portraitEdge: 'right',
    portraitPercent: 45,
    landscapeEdge: 'top',
    landscapePercent: 35,
    orientationMode: 'auto',
  });
  assert.equal(portrait.isLandscape, false);
  assert.equal(portrait.virtualRotation, 0);
  assert.equal(portrait.activeEdge, 'right');
  assert.equal(portrait.insets.right, Math.min(393 - 260, Math.round(393 * 0.45)));
  assert.equal(portrait.insets.top, 0);
  assert.equal(portrait.playableHeight, 852);

  // Landscape iPhone 15 (852x393): crack rotates from right to top, giving FULL 852px wide map!
  const landscape = computeSafeAreaLayout({
    viewportWidth: 852,
    viewportHeight: 393,
    portraitEdge: 'right',
    portraitPercent: 45,
    landscapeEdge: 'top',
    landscapePercent: 35,
    orientationMode: 'auto',
  });
  assert.equal(landscape.isLandscape, true);
  assert.equal(landscape.activeEdge, 'top');
  assert.equal(landscape.insets.top, Math.round(393 * 0.35));
  assert.equal(landscape.insets.right, 0);
  assert.equal(landscape.playableWidth, 852);
  assert.equal(landscape.playableHeight, 393 - Math.round(393 * 0.35));
});

test('Landscape crack edge can switch to bottom, left, right, or off cleanly', () => {
  const bottom = computeSafeAreaLayout({
    viewportWidth: 852,
    viewportHeight: 393,
    portraitEdge: 'right',
    portraitPercent: 40,
    landscapeEdge: 'bottom',
    landscapePercent: 30,
    orientationMode: 'auto',
  });
  assert.equal(bottom.insets.bottom, Math.round(393 * 0.3));
  assert.equal(bottom.insets.top, 0);
  assert.equal(bottom.playableWidth, 852);

  const off = computeSafeAreaLayout({
    viewportWidth: 852,
    viewportHeight: 393,
    portraitEdge: 'right',
    portraitPercent: 40,
    landscapeEdge: 'off',
    landscapePercent: 30,
    orientationMode: 'auto',
  });
  assert.deepEqual(off.insets, { top: 0, right: 0, bottom: 0, left: 0 });
  assert.equal(off.playableWidth, 852);
  assert.equal(off.playableHeight, 393);
});

test('Force landscape rotation swaps virtual dimensions when viewport is portrait, and disables double-rotation when physically landscape', () => {
  const forcedFromPortrait = computeSafeAreaLayout({
    viewportWidth: 393,
    viewportHeight: 852,
    portraitEdge: 'right',
    portraitPercent: 40,
    landscapeEdge: 'top',
    landscapePercent: 35,
    orientationMode: 'landscape_ccw',
  });
  assert.equal(forcedFromPortrait.virtualRotation, -90);
  assert.equal(forcedFromPortrait.effectiveWidth, 852);
  assert.equal(forcedFromPortrait.effectiveHeight, 393);
  assert.equal(forcedFromPortrait.isLandscape, true);
  assert.equal(forcedFromPortrait.activeEdge, 'top');
  assert.equal(forcedFromPortrait.playableWidth, 852);

  // If browser later reports actual physical landscape, do not double rotate!
  const alreadyLandscape = computeSafeAreaLayout({
    viewportWidth: 852,
    viewportHeight: 393,
    portraitEdge: 'right',
    portraitPercent: 40,
    landscapeEdge: 'top',
    landscapePercent: 35,
    orientationMode: 'landscape_ccw',
  });
  assert.equal(alreadyLandscape.virtualRotation, 0);
  assert.equal(alreadyLandscape.playableWidth, 852);
});

test('Clamps vertical crack inset so playable height never collapses below 190px', () => {
  const extreme = computeSafeAreaLayout({
    viewportWidth: 852,
    viewportHeight: 320,
    portraitEdge: 'right',
    portraitPercent: 65,
    landscapeEdge: 'top',
    landscapePercent: 65,
    orientationMode: 'auto',
  });
  assert.equal(extreme.playableHeight, 190);
  assert.equal(extreme.insets.top, 130);
});

test('defaultLandscapeEdgeForPortrait maps rotation directions accurately', () => {
  assert.equal(defaultLandscapeEdgeForPortrait('right', 'ccw'), 'top');
  assert.equal(defaultLandscapeEdgeForPortrait('right', 'cw'), 'bottom');
  assert.equal(defaultLandscapeEdgeForPortrait('left', 'ccw'), 'bottom');
  assert.equal(defaultLandscapeEdgeForPortrait('off', 'ccw'), 'off');
});

test('mapRotatedPointerDelta transforms touch deltas accurately for -90 and +90 virtual landscape', () => {
  // -90deg CCW: dragging screen-up (dy = -30) moves joystick local right (+30)
  assert.deepEqual(mapRotatedPointerDelta(0, -30, -90), { dx: 30, dy: 0 });
  // +90deg CW: dragging screen-down (dy = +30) moves joystick local right (+30)
  assert.deepEqual(mapRotatedPointerDelta(0, 30, 90), { dx: 30, dy: 0 });
  // 0deg: identity
  assert.deepEqual(mapRotatedPointerDelta(12, -8, 0), { dx: 12, dy: -8 });
});
