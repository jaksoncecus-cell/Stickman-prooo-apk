/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CrackEdge = 'right' | 'left' | 'top' | 'bottom' | 'off';
export type OrientationMode = 'auto' | 'landscape_ccw' | 'landscape_cw';

export interface SafeInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface SafeAreaLayoutInput {
  viewportWidth: number;
  viewportHeight: number;
  portraitEdge: CrackEdge;
  portraitPercent: number;
  landscapeEdge: CrackEdge;
  landscapePercent: number;
  orientationMode: OrientationMode;
}

export interface SafeAreaLayoutResult {
  effectiveWidth: number;
  effectiveHeight: number;
  virtualRotation: 0 | 90 | -90;
  isLandscape: boolean;
  isPhysicallyLandscape: boolean;
  activeEdge: CrackEdge;
  activePercent: number;
  insets: SafeInsets;
  playableWidth: number;
  playableHeight: number;
}

export const MIN_PLAYABLE_WIDTH = 260;
export const MIN_PLAYABLE_HEIGHT = 190;

export function clampCrackPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(65, Math.round(value)));
}

/**
 * When a phone held in portrait with a crack on `portraitEdge` is rotated
 * counter-clockwise (-90deg, Landscape Left) or clockwise (+90deg, Landscape Right),
 * map the physical edge to its natural landscape edge.
 */
export function defaultLandscapeEdgeForPortrait(
  portraitEdge: CrackEdge,
  direction: 'ccw' | 'cw' = 'ccw'
): CrackEdge {
  if (portraitEdge === 'off') return 'off';
  if (direction === 'ccw') {
    if (portraitEdge === 'right') return 'top';
    if (portraitEdge === 'top') return 'left';
    if (portraitEdge === 'left') return 'bottom';
    if (portraitEdge === 'bottom') return 'right';
  } else {
    if (portraitEdge === 'right') return 'bottom';
    if (portraitEdge === 'bottom') return 'left';
    if (portraitEdge === 'left') return 'top';
    if (portraitEdge === 'top') return 'right';
  }
  return 'top';
}

export function computeSafeAreaLayout(input: SafeAreaLayoutInput): SafeAreaLayoutResult {
  const vw = Math.max(260, Math.round(input.viewportWidth || 800));
  const vh = Math.max(200, Math.round(input.viewportHeight || 600));
  const isPhysicallyLandscape = vw > vh;

  let virtualRotation: 0 | 90 | -90 = 0;
  if (!isPhysicallyLandscape) {
    if (input.orientationMode === 'landscape_ccw') virtualRotation = -90;
    else if (input.orientationMode === 'landscape_cw') virtualRotation = 90;
  }

  const effectiveWidth = virtualRotation !== 0 ? vh : vw;
  const effectiveHeight = virtualRotation !== 0 ? vw : vh;
  const isLandscape = effectiveWidth > effectiveHeight;

  const activeEdge = isLandscape ? input.landscapeEdge : input.portraitEdge;
  const activePercent = clampCrackPercent(
    isLandscape ? input.landscapePercent : input.portraitPercent
  );

  const insets: SafeInsets = { top: 0, right: 0, bottom: 0, left: 0 };

  if (activeEdge !== 'off' && activePercent > 0) {
    if (activeEdge === 'right' || activeEdge === 'left') {
      const maxDead = Math.max(0, effectiveWidth - MIN_PLAYABLE_WIDTH);
      const px = Math.min(maxDead, Math.round(effectiveWidth * (activePercent / 100)));
      insets[activeEdge] = px;
    } else if (activeEdge === 'top' || activeEdge === 'bottom') {
      const maxDead = Math.max(0, effectiveHeight - MIN_PLAYABLE_HEIGHT);
      const px = Math.min(maxDead, Math.round(effectiveHeight * (activePercent / 100)));
      insets[activeEdge] = px;
    }
  }

  const playableWidth = Math.max(MIN_PLAYABLE_WIDTH, effectiveWidth - insets.left - insets.right);
  const playableHeight = Math.max(MIN_PLAYABLE_HEIGHT, effectiveHeight - insets.top - insets.bottom);

  return {
    effectiveWidth,
    effectiveHeight,
    virtualRotation,
    isLandscape,
    isPhysicallyLandscape,
    activeEdge,
    activePercent,
    insets,
    playableWidth,
    playableHeight,
  };
}

/**
 * Converts pointer delta from unrotated screen coordinates into the local
 * coordinate frame of a container rotated by `rotationDeg` (0 | 90 | -90).
 */
export function mapRotatedPointerDelta(
  dx: number,
  dy: number,
  rotationDeg: 0 | 90 | -90
): { dx: number; dy: number } {
  if (rotationDeg === -90) {
    return { dx: (-dy) || 0, dy: dx || 0 };
  }
  if (rotationDeg === 90) {
    return { dx: dy || 0, dy: (-dx) || 0 };
  }
  return { dx, dy };
}
