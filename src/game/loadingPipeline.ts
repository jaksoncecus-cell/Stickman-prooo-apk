/**
 * Pure loading-screen stage configuration, multi-artwork fighting showcase metadata,
 * smooth slow progress curve, and What's New release notes for Stickman Pro Combat.
 */

export type LoadingStageId =
  | 'key_art'
  | 'arena_textures'
  | 'fighter_rigs'
  | 'god_ai_ranks'
  | 'audio_sync';

export interface LoadingStageMeta {
  id: LoadingStageId;
  title: string;
  detail: string;
  targetPercent: number;
  assetCount: number;
}

export interface WhatsNewHighlight {
  id: string;
  badge: string;
  tag: string;
  title: string;
  summary: string;
  accentHex: string;
}

export interface LoadingArtworkSceneMeta {
  id: string;
  matchup: string;
  shortLabel: string;
  arena: string;
  tagline: string;
  accentHex: string;
}

export const LOADING_MIN_DURATION_MS = 14000;
export const LOADING_SLIDE_INTERVAL_MS = 2000;

export const LOADING_ARTWORK_SCENES: readonly LoadingArtworkSceneMeta[] = [
  {
    id: 'white_vs_flash',
    matchup: 'Stickman Pro vs Flash',
    shortLabel: 'Pro vs Flash',
    arena: 'Classic Arena',
    tagline: 'Kinetic shockwave guard clashes against scarlet Speedforce bolts.',
    accentHex: '#fbbf24',
  },
  {
    id: 'legoman_vs_gangster',
    matchup: 'Lego Man vs Gangster',
    shortLabel: 'Lego vs Gangster',
    arena: 'Syndicate Yard',
    tagline: 'Master builder hammer-constructs smash into speeding syndicate muscle cars.',
    accentHex: '#f59e0b',
  },
  {
    id: 'aimbot_vs_galaxy',
    matchup: 'Aimbot vs Galaxy Man',
    shortLabel: 'Aimbot vs Galaxy',
    arena: 'Void Platform',
    tagline: 'Precision auto-face cyber optics lock onto swirling nebula singularities.',
    accentHex: '#22d3ee',
  },
  {
    id: 'kurama_vs_monkeyking',
    matchup: 'Kurama Mode vs Monkey King',
    shortLabel: 'Kurama vs Sage',
    arena: 'Mountain Shrine',
    tagline: 'Nine-Tails chakra claws collide with the golden Ruyi staff guard.',
    accentHex: '#f59e0b',
  },
  {
    id: 'forge_vs_crag',
    matchup: 'Forge vs Crag',
    shortLabel: 'Forge vs Crag',
    arena: 'Frozen Tundra',
    tagline: 'Goliath exo-frame thrusters brace against a molten granite boulder slam.',
    accentHex: '#fb923c',
  },
  {
    id: 'spiderman_vs_qattara',
    matchup: 'Spider-Man vs Qattara',
    shortLabel: 'Spider vs Qattara',
    arena: "Miyagi-Do's Dojo",
    tagline: 'Acrobatic silk web-lines intercept a gleaming crimson iaijutsu crescent.',
    accentHex: '#f43f5e',
  },
  {
    id: 'dojo_duel_classic',
    matchup: 'Apex Aura Showdown',
    shortLabel: 'Apex Duel',
    arena: 'Twilight Dojo',
    tagline: 'Golden lightning & cyan plasma clash at peak competitive sweat.',
    accentHex: '#fde047',
  },
];

export const LOADING_STAGES: readonly LoadingStageMeta[] = [
  {
    id: 'key_art',
    title: '7 Battle Key Arts',
    detail: 'Decoding 7 character fighting-stance illustrations & vector fonts',
    targetPercent: 22,
    assetCount: 10,
  },
  {
    id: 'arena_textures',
    title: 'Arena Textures',
    detail: 'Pre-baking Frozen Tundra glacier & Miyagi-Do Dojo woodwork',
    targetPercent: 48,
    assetCount: 4,
  },
  {
    id: 'fighter_rigs',
    title: '37 Fighter Rigs',
    detail: 'Compiling limb kinematics, slash arcs & ultimate particles',
    targetPercent: 74,
    assetCount: 37,
  },
  {
    id: 'god_ai_ranks',
    title: 'God AI & Ranks',
    detail: 'Loading Sweaty God tactics, Ranks 22–24 & Aimbot auto-face',
    targetPercent: 92,
    assetCount: 24,
  },
  {
    id: 'audio_sync',
    title: 'Combat Bus',
    detail: 'Finalizing hit-stop clocks, SFX channels & arena bounds',
    targetPercent: 100,
    assetCount: 6,
  },
];

export const WHATS_NEW_ITEMS: readonly WhatsNewHighlight[] = [
  {
    id: 'god_sweats',
    badge: '01',
    tag: 'AI Overhaul',
    title: 'Sweaty God Difficulty',
    summary: 'Cross-up corner evades, frame-tight whiff punishes, anti-air reads & zero wasted frames.',
    accentHex: '#fef08a',
  },
  {
    id: 'god_ranks',
    badge: '02',
    tag: 'Ranked Ladder',
    title: 'New God Bot Ranks (22–24)',
    summary: 'Climb past Absolute Rank into God Initiate, God Sovereign & True God ranked matchmaking.',
    accentHex: '#f59e0b',
  },
  {
    id: 'aimbot_rework',
    badge: '03',
    tag: 'Combat Balance',
    title: 'Aimbot 750 HP & Slow Ult',
    summary: 'Aimbot tuned to 750 HP and slow-loading Target-Lock Ultimates with auto-facing precision.',
    accentHex: '#22d3ee',
  },
  {
    id: 'texture_loader',
    badge: '04',
    tag: 'Visual Gallery',
    title: '7-Scene Battle Pre-Bake',
    summary: 'Full fighting-stance art gallery while preloading Tundra, Dojo, fonts & 37 fighter rigs.',
    accentHex: '#f43f5e',
  },
];

/**
 * Computes which artwork scene should be active at a given elapsed time.
 */
export function getActiveShowcaseIndex(
  elapsedMs: number,
  sceneCount: number = LOADING_ARTWORK_SCENES.length,
  intervalMs: number = LOADING_SLIDE_INTERVAL_MS
): number {
  if (sceneCount <= 0) return 0;
  const safeElapsed = Math.max(0, elapsedMs);
  const safeInterval = Math.max(250, intervalMs);
  return Math.floor(safeElapsed / safeInterval) % sceneCount;
}

/**
 * Computes a deliberate, smoothly stepped progress percentage [0..100] over minDurationMs.
 * Holds cleanly at 97% until real texture/asset preloading finishes.
 */
export function computeSmoothLoadingProgress(
  elapsedMs: number,
  minDurationMs: number = LOADING_MIN_DURATION_MS,
  assetsReady: boolean = false
): number {
  const safeDuration = Math.max(1000, minDurationMs);
  const t = Math.max(0, Math.min(1, elapsedMs / safeDuration));

  // Smooth S-curve with gentle mid-stage pauses so each texture step feels tangible
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const waveMicroPause = Math.sin(t * Math.PI * 6) * 0.011;
  const blended = Math.max(0, Math.min(1, eased + waveMicroPause * (1 - t)));

  if (!assetsReady) {
    return Math.min(97, Math.round(blended * 97));
  }
  if (t >= 1) return 100;
  return Math.min(99, Math.round(blended * 99));
}

export function getLoadingStageIndex(progress: number): number {
  const clamped = Math.max(0, Math.min(100, progress));
  for (let i = 0; i < LOADING_STAGES.length; i++) {
    if (clamped < LOADING_STAGES[i].targetPercent) {
      return i;
    }
  }
  return LOADING_STAGES.length - 1;
}

export function shouldBypassLoadingScreen(search: string = ''): boolean {
  if (!search) return false;
  try {
    const normalized = search.startsWith('?') ? search.slice(1) : search;
    const params = new URLSearchParams(normalized);
    return params.get('autostart') === '1' || params.get('skipload') === '1';
  } catch {
    return false;
  }
}
