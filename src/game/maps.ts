export type ArenaMapId = 'classic' | 'frozen_tundra' | 'miyagi_dojo' | 'lego_world';

export interface ArenaMapConfig {
  id: ArenaMapId;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  isNew: boolean;
  aiVoteWeight: number;
  accentColor: string;
  floorColor: string;
}

export const ARENA_MAPS: Record<ArenaMapId, ArenaMapConfig> = {
  classic: {
    id: 'classic',
    name: 'Classic Arena',
    shortName: 'CLASSIC',
    subtitle: 'Midnight Cyber Grid',
    description:
      'Original dark tactical dojo with crisp grid lines, slate steel boundaries, and high-contrast arena lighting.',
    isNew: false,
    aiVoteWeight: 1.0,
    accentColor: '#f59e0b',
    floorColor: '#1e293b',
  },
  frozen_tundra: {
    id: 'frozen_tundra',
    name: 'Frozen Tundra',
    shortName: 'TUNDRA',
    subtitle: 'Sub-Zero Glacier Basin',
    description:
      'Aurora-lit arctic valley framed by snow-capped peaks, frosted pines, ice monoliths, and a slick permafrost floor.',
    isNew: true,
    aiVoteWeight: 2.0,
    accentColor: '#38bdf8',
    floorColor: '#bae6fd',
  },
  miyagi_dojo: {
    id: 'miyagi_dojo',
    name: "Miyagi-Do's Dojo",
    shortName: 'MIYAGI DOJO',
    subtitle: 'Timber House & Workshop',
    description:
      'Inside a traditional wooden dojo house with a craftsman workspace, blocked upstairs loft, and interactive tables you can crash through.',
    isNew: true,
    aiVoteWeight: 3.5,
    accentColor: '#10b981',
    floorColor: '#7c4d2b',
  },
  lego_world: {
    id: 'lego_world',
    name: 'Lego Man World',
    shortName: 'LEGO WORLD',
    subtitle: 'Studded Brick Metropolis',
    description:
      'Season 2 LEGO Universe capital! Studded green ABS baseplate, modular brick skyline, stacked brick walls, and smashable LEGO crates.',
    isNew: true,
    aiVoteWeight: 6.5,
    accentColor: '#F5CD2F',
    floorColor: '#16A34A',
  },
};

export const ARENA_MAP_LIST: ArenaMapConfig[] = [
  ARENA_MAPS.classic,
  ARENA_MAPS.frozen_tundra,
  ARENA_MAPS.miyagi_dojo,
  ARENA_MAPS.lego_world,
];

export const DEFAULT_ARENA_MAP_ID: ArenaMapId = 'classic';

export function isValidArenaMapId(value: unknown): value is ArenaMapId {
  return (
    value === 'classic' ||
    value === 'frozen_tundra' ||
    value === 'miyagi_dojo' ||
    value === 'lego_world'
  );
}

export function getArenaMapConfig(mapId: ArenaMapId): ArenaMapConfig {
  return ARENA_MAPS[mapId] || ARENA_MAPS.classic;
}

/**
 * AI opponents strongly favor voting for newly released maps (Lego Man World, Miyagi-Do's Dojo, Frozen Tundra).
 */
export function pickAiMapVote(rng: () => number = Math.random): ArenaMapId {
  const totalWeight = ARENA_MAP_LIST.reduce((acc, m) => acc + Math.max(0.1, m.aiVoteWeight), 0);
  const roll = Math.max(0, Math.min(0.999999, rng())) * totalWeight;
  let cumulative = 0;
  for (let i = 0; i < ARENA_MAP_LIST.length; i++) {
    cumulative += Math.max(0.1, ARENA_MAP_LIST[i].aiVoteWeight);
    if (roll < cumulative) {
      return ARENA_MAP_LIST[i].id;
    }
  }
  return 'lego_world';
}

export type RankedVotePriority = 'player' | 'ai';

const RANKED_VOTE_MATCH_INDEX_KEY = 'stickman_ranked_vote_match_idx_v1';

/**
 * Grants Your Vote tiebreak priority on ~67% of matches (including Match #1 and never two AI priorities in a row),
 * while making AI votes genuinely carry deciding tiebreak power in periodic matches (every 3rd ranked match).
 */
export function pickRankedMatchVotePriority(matchIndex: number): RankedVotePriority {
  if (!Number.isFinite(matchIndex) || matchIndex < 0) return 'player';
  return Math.floor(matchIndex) % 3 === 2 ? 'ai' : 'player';
}

export function getRankedVoteMatchIndex(): number {
  try {
    const raw = localStorage.getItem(RANKED_VOTE_MATCH_INDEX_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.floor(parsed);
    }
  } catch {}
  return 0;
}

export function advanceRankedVoteMatchIndex(): number {
  const next = getRankedVoteMatchIndex() + 1;
  try {
    localStorage.setItem(RANKED_VOTE_MATCH_INDEX_KEY, String(next));
  } catch {}
  return next;
}

export interface RankedMapVoteResult {
  playerVote: ArenaMapId;
  aiVote: ArenaMapId;
  winner: ArenaMapId;
  wasTie: boolean;
  tieWinnerSource: 'unanimous' | 'player' | 'ai';
  tiePriority: RankedVotePriority;
  votes: Record<ArenaMapId, number>;
}

export function resolveRankedMapVote(
  playerVote: ArenaMapId,
  aiVote: ArenaMapId,
  tiePriorityOrRng: RankedVotePriority | (() => number) = 'player'
): RankedMapVoteResult {
  const votes: Record<ArenaMapId, number> = {
    classic: 0,
    frozen_tundra: 0,
    miyagi_dojo: 0,
    lego_world: 0,
  };
  votes[playerVote] += 1;
  votes[aiVote] += 1;

  const resolvedPriority: RankedVotePriority =
    typeof tiePriorityOrRng === 'function'
      ? tiePriorityOrRng() < 0.5
        ? 'player'
        : 'ai'
      : tiePriorityOrRng;

  if (playerVote === aiVote) {
    return {
      playerVote,
      aiVote,
      winner: playerVote,
      wasTie: false,
      tieWinnerSource: 'unanimous',
      tiePriority: resolvedPriority,
      votes,
    };
  }

  const pickPlayer = resolvedPriority === 'player';
  return {
    playerVote,
    aiVote,
    winner: pickPlayer ? playerVote : aiVote,
    wasTie: true,
    tieWinnerSource: pickPlayer ? 'player' : 'ai',
    tiePriority: resolvedPriority,
    votes,
  };
}

