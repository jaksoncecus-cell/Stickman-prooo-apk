import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Blocks, CheckCircle2, Map, Scale, Sun, Swords, Waves } from 'lucide-react';
import { isSummerWindActive } from '../game/summerWindEvent';
import { isLegoUniverseLive } from '../game/legoUniverseEvent';
import {
  ArenaMapId,
  ARENA_MAP_LIST,
  ARENA_MAPS,
  RankedMapVoteResult,
  RankedVotePriority,
  pickAiMapVote,
  resolveRankedMapVote,
} from '../game/maps';
import { drawMapPreviewThumbnail } from '../game/frozenTundraGraphics';
import { RankedOpponent } from '../game/ranks';

interface RankedMapVoteModalProps {
  isOpen: boolean;
  opponent: RankedOpponent | null;
  tiePriority?: RankedVotePriority;
  rightDeadZonePx?: number;
  onConfirmMap: (result: RankedMapVoteResult) => void;
  onCancel: () => void;
}

const MapPreviewThumb: React.FC<{ mapId: ArenaMapId }> = ({ mapId }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawMapPreviewThumbnail(ctx, mapId, canvas.width, canvas.height);
  }, [mapId]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={148}
      className="w-full h-32 sm:h-36 object-cover border border-slate-800 bg-[#050508]"
    />
  );
};

export const RankedMapVoteModal: React.FC<RankedMapVoteModalProps> = ({
  isOpen,
  opponent,
  tiePriority = 'player',
  rightDeadZonePx = 0,
  onConfirmMap,
  onCancel,
}) => {
  const [playerVote, setPlayerVote] = useState<ArenaMapId | null>(null);
  const [voteResult, setVoteResult] = useState<RankedMapVoteResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPlayerVote(null);
      setVoteResult(null);
    }
  }, [isOpen, opponent?.username, tiePriority]);

  const handleVote = (chosen: ArenaMapId) => {
    if (voteResult) return;
    setPlayerVote(chosen);
    const aiVote = pickAiMapVote();
    const resolved = resolveRankedMapVote(chosen, aiVote, tiePriority);
    setVoteResult(resolved);
  };

  if (!isSummerWindActive()) {
    return (
      <AnimatePresence>
        {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ranked-map-vote-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/88 box-border overflow-y-auto"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 14}px` } : undefined}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-5xl bg-[#0a0d16] border border-slate-700/90 arcade-chamfer p-5 sm:p-6 shadow-2xl text-white relative overflow-hidden"
          >
            {/* Header Row */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800/90">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-num font-bold text-emerald-400 uppercase tracking-wider">
                  <Swords className="w-3.5 h-3.5" />
                  <span>
                    RANKED ARENA VOTE · {opponent ? `${opponent.username} (${opponent.botRank.name})` : 'Ranked Bot'}
                  </span>
                </div>
                <h2
                  id="ranked-map-vote-title"
                  className="font-display font-black italic text-2xl sm:text-3xl tracking-wide uppercase text-white mt-1 leading-none"
                >
                  SELECT BATTLEGROUND
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="font-body text-slate-300">
                    Each fighter casts 1 ballot. Ranked opponents lean toward dynamic stages.
                  </span>
                  <span
                    data-testid="map-vote-priority-indicator"
                    className={`inline-flex items-center gap-1.5 font-num text-[11px] font-bold ${
                      tiePriority === 'player' ? 'text-amber-300' : 'text-sky-300'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    {tiePriority === 'player'
                      ? 'Tiebreak: Your Vote Wins Splits'
                      : 'Tiebreak: AI Decides Splits This Match'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Cancel Ranked Map Vote"
                className="px-3.5 py-2 arcade-chamfer-sm bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-display font-bold uppercase tracking-wider text-slate-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            </div>

            {/* Map Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
              {ARENA_MAP_LIST.map((map, idx) => {
                const isPlayerPick = playerVote === map.id;
                const isAiPick = voteResult?.aiVote === map.id;
                const isWinner = voteResult?.winner === map.id;
                const voteCount = voteResult ? voteResult.votes[map.id] : 0;

                const accentColor =
                  map.id === 'lego_world'
                    ? '#F5CD2F'
                    : map.id === 'miyagi_dojo'
                    ? '#34d399'
                    : map.id === 'frozen_tundra'
                    ? '#38bdf8'
                    : '#fbbf24';

                const voteBtnClass =
                  map.id === 'lego_world'
                    ? 'bg-[#F5CD2F] hover:bg-yellow-300 text-slate-950'
                    : map.id === 'miyagi_dojo'
                    ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                    : map.id === 'frozen_tundra'
                    ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950';

                return (
                  <motion.div
                    key={map.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.2 }}
                    whileHover={!voteResult ? { y: -3 } : undefined}
                    className={`arcade-chamfer-sm border p-3.5 transition-all flex flex-col justify-between ${
                      isWinner
                        ? 'bg-[#11192a] shadow-xl'
                        : voteResult
                        ? 'bg-slate-950/60 border-slate-800/70 opacity-55'
                        : 'bg-[#0d1220] border-slate-800 hover:border-slate-600'
                    }`}
                    style={
                      isWinner
                        ? { borderColor: accentColor, boxShadow: `0 12px 28px -12px ${accentColor}66` }
                        : undefined
                    }
                  >
                    <div>
                      <div className="relative overflow-hidden arcade-chamfer-sm">
                        <MapPreviewThumb mapId={map.id} />
                        {isWinner && (
                          <div
                            className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-display font-black uppercase tracking-wider text-slate-950 flex items-center gap-1"
                            style={{ backgroundColor: accentColor }}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>LOCKED</span>
                          </div>
                        )}
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <h3 className="font-display font-black text-xl uppercase tracking-wide text-white leading-none">
                          {map.name}
                        </h3>
                        <span
                          className="text-[10px] font-num font-bold whitespace-nowrap shrink-0 uppercase tracking-wider"
                          style={{ color: map.isNew ? accentColor : '#94a3b8' }}
                        >
                          {map.id === 'lego_world'
                            ? 'NEW S2'
                            : map.id === 'miyagi_dojo'
                            ? 'DOJO'
                            : map.isNew
                            ? 'NEW MAP'
                            : map.subtitle}
                        </span>
                      </div>
                      <p className="text-xs font-body text-slate-300 mt-1.5 leading-relaxed">
                        {map.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80">
                      {voteResult ? (
                        <div className="flex items-center justify-between gap-2 text-xs font-num">
                          <span className="text-slate-300">
                            {isPlayerPick && isAiPick
                              ? 'Votes: You & AI (2)'
                              : isPlayerPick
                              ? 'Vote: You (1)'
                              : isAiPick
                              ? `Vote: ${opponent?.username || 'AI'} (1)`
                              : 'Votes: 0'}
                          </span>
                          <span
                            className="font-black tabular-nums"
                            style={{ color: isWinner ? accentColor : '#64748b' }}
                          >
                            {isWinner ? `SELECTED (${voteCount}/2)` : `${voteCount}/2`}
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`vote-map-${map.id}`}
                          onClick={() => handleVote(map.id)}
                          className={`w-full py-2.5 px-4 arcade-chamfer-sm font-display font-black text-sm uppercase tracking-wider transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap ${voteBtnClass}`}
                        >
                          Vote {map.name}
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Vote Resolution Summary & Proceed CTA */}
            <div className="mt-5 pt-4 border-t border-slate-800/90 flex flex-col sm:flex-row items-center justify-between gap-3">
              {voteResult ? (
                <>
                  <div className="text-xs sm:text-sm font-num text-slate-200" data-testid="map-vote-summary">
                    <span>
                      You voted <strong className="text-white">{ARENA_MAPS[voteResult.playerVote].name}</strong>
                      {' · '}
                      {opponent?.username || 'AI Bot'} voted{' '}
                      <strong
                        className={
                          voteResult.aiVote === 'lego_world'
                            ? 'text-[#F5CD2F]'
                            : voteResult.aiVote === 'miyagi_dojo'
                            ? 'text-emerald-300'
                            : voteResult.aiVote === 'frozen_tundra'
                            ? 'text-sky-300'
                            : 'text-amber-300'
                        }
                      >
                        {ARENA_MAPS[voteResult.aiVote].name}
                      </strong>
                      {' · '}
                      <strong
                        className={
                          voteResult.winner === 'lego_world'
                            ? 'text-[#F5CD2F]'
                            : voteResult.winner === 'miyagi_dojo'
                            ? 'text-emerald-300'
                            : voteResult.winner === 'frozen_tundra'
                            ? 'text-sky-300'
                            : 'text-amber-300'
                        }
                      >
                        {!voteResult.wasTie
                          ? `${ARENA_MAPS[voteResult.winner].name} Wins (2-0)`
                          : voteResult.tieWinnerSource === 'player'
                          ? `Your Vote Decided -> ${ARENA_MAPS[voteResult.winner].name}`
                          : `AI Vote Decided -> ${ARENA_MAPS[voteResult.winner].name}`}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="btn-proceed-ranked-match"
                    onClick={() => onConfirmMap(voteResult)}
                    className={`px-7 py-3 arcade-skew-cta font-display font-black text-sm sm:text-base uppercase tracking-wider transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 ${
                      voteResult.winner === 'lego_world'
                        ? 'bg-[#F5CD2F] hover:bg-yellow-300 text-slate-950'
                        : voteResult.winner === 'miyagi_dojo'
                        ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                        : voteResult.winner === 'frozen_tundra'
                        ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    <span>Choose Fighter ({ARENA_MAPS[voteResult.winner].shortName})</span>
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2 text-xs font-num text-slate-400">
                  <Map className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>
                    {tiePriority === 'player'
                      ? 'Select a stage above — your vote breaks any 1-1 split this match.'
                      : 'Select a stage above — AI holds tiebreak vote this match unless you both agree.'}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    );
  }

  if (isLegoUniverseLive()) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ranked-map-vote-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#050a14]/90 box-border overflow-y-auto"
            style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 14}px` } : undefined}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="w-full max-w-6xl lego-brick-card rounded-xl shadow-2xl text-white relative overflow-hidden"
            >
              <div className="lego-stud-bar bg-[#D01012] border-b-2 border-[#09111F]" />
              <div className="p-4 sm:p-6">
                <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#1e3a6d]">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-num font-black text-[#F5CD2F] uppercase tracking-wider">
                      <Blocks className="w-4 h-4 text-[#F5CD2F]" />
                      <span>
                        LEGO UNIVERSE RANKED VOTE · {opponent ? `${opponent.username} (${opponent.botRank.name})` : 'Ranked Bot'}
                      </span>
                    </div>
                    <h2
                      id="ranked-map-vote-title"
                      className="font-display font-black italic text-2xl sm:text-3xl tracking-wide uppercase text-white mt-1 leading-none drop-shadow-[0_2px_0_#09111F]"
                    >
                      SELECT BRICK BATTLEGROUND
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="font-body text-slate-200">
                        Each fighter casts 1 ballot across 4 battlegrounds including Lego Man World.
                      </span>
                      <span
                        data-testid="map-vote-priority-indicator"
                        className={`inline-flex items-center gap-1.5 font-num text-[11px] font-black px-2 py-0.5 rounded border border-[#09111F] ${
                          tiePriority === 'player'
                            ? 'bg-[#F5CD2F] text-slate-950'
                            : 'bg-[#0055BF] text-white'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                        {tiePriority === 'player'
                          ? 'Tiebreak: Your Vote Wins Splits'
                          : 'Tiebreak: AI Decides Splits This Match'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onCancel}
                    aria-label="Cancel Ranked Map Vote"
                    className="px-3.5 py-2 rounded-md bg-[#D01012] hover:brightness-110 border-2 border-[#09111F] shadow-[0_3px_0_#66070a] text-xs font-display font-black uppercase tracking-wider text-white cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                </div>

                {/* 4-Map Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-4">
                  {ARENA_MAP_LIST.map((map, idx) => {
                    const isPlayerPick = playerVote === map.id;
                    const isAiPick = voteResult?.aiVote === map.id;
                    const isWinner = voteResult?.winner === map.id;
                    const voteCount = voteResult ? voteResult.votes[map.id] : 0;

                    const accentColor =
                      map.id === 'lego_world'
                        ? '#F5CD2F'
                        : map.id === 'miyagi_dojo'
                        ? '#22C55E'
                        : map.id === 'frozen_tundra'
                        ? '#38BDF8'
                        : '#FB923C';

                    const voteBtnClass =
                      map.id === 'lego_world'
                        ? 'lego-cta-brick'
                        : map.id === 'miyagi_dojo'
                        ? 'bg-[#16A34A] hover:brightness-110 text-white border-2 border-[#09111F] shadow-[0_4px_0_#0a421f]'
                        : map.id === 'frozen_tundra'
                        ? 'bg-[#0055BF] hover:brightness-110 text-white border-2 border-[#09111F] shadow-[0_4px_0_#002352]'
                        : 'bg-[#D01012] hover:brightness-110 text-white border-2 border-[#09111F] shadow-[0_4px_0_#66070a]';

                    return (
                      <motion.div
                        key={map.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.2 }}
                        className={`rounded-lg border-2 p-3 transition-all flex flex-col justify-between ${
                          isWinner
                            ? 'bg-[#132a4f] shadow-xl'
                            : voteResult
                            ? 'bg-[#08101d] border-[#132544] opacity-55'
                            : 'lego-brick-dark lego-brick-hover hover:border-[#F5CD2F]'
                        }`}
                        style={
                          isWinner
                            ? { borderColor: accentColor, boxShadow: `0 6px 0 #050a14, 0 12px 24px -8px ${accentColor}88` }
                            : undefined
                        }
                      >
                        <div>
                          <div className="relative overflow-hidden rounded border-2 border-[#09111F]">
                            <MapPreviewThumb mapId={map.id} />
                            {isWinner && (
                              <div
                                className="absolute top-2 right-2 px-2 py-0.5 rounded border border-[#09111F] text-[10px] font-display font-black uppercase tracking-wider text-slate-950 flex items-center gap-1"
                                style={{ backgroundColor: accentColor }}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>LOCKED</span>
                              </div>
                            )}
                            {map.id === 'lego_world' && !isWinner && (
                              <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#D01012] border border-[#09111F] text-[10px] font-num font-black uppercase text-white">
                                NEW S2 MAP
                              </div>
                            )}
                          </div>
                          <div className="mt-2.5 flex items-baseline justify-between gap-2">
                            <h3 className="font-display font-black text-lg uppercase tracking-wide text-white leading-none">
                              {map.name}
                            </h3>
                            <span
                              className="text-[10px] font-num font-black whitespace-nowrap shrink-0 uppercase tracking-wider"
                              style={{ color: accentColor }}
                            >
                              {map.id === 'lego_world' ? 'LEGO S2' : map.subtitle}
                            </span>
                          </div>
                          <p className="text-xs font-body text-slate-200 mt-1.5 leading-relaxed">
                            {map.description}
                          </p>
                        </div>

                        <div className="mt-3.5 pt-2.5 border-t border-[#1e3a6d]">
                          {voteResult ? (
                            <div className="flex items-center justify-between gap-2 text-xs font-num">
                              <span className="text-slate-200">
                                {isPlayerPick && isAiPick
                                  ? 'Votes: You & AI (2)'
                                  : isPlayerPick
                                  ? 'Vote: You (1)'
                                  : isAiPick
                                  ? `Vote: ${opponent?.username || 'AI'} (1)`
                                  : 'Votes: 0'}
                              </span>
                              <span
                                className="font-black tabular-nums"
                                style={{ color: isWinner ? accentColor : '#94a3b8' }}
                              >
                                {isWinner ? `SELECTED (${voteCount}/2)` : `${voteCount}/2`}
                              </span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              data-testid={`vote-map-${map.id}`}
                              onClick={() => handleVote(map.id)}
                              className={`w-full py-2.5 px-3 rounded-md font-display font-black text-sm uppercase tracking-wider cursor-pointer whitespace-nowrap active:translate-y-0.5 ${voteBtnClass}`}
                            >
                              Vote {map.name}
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Summary & Proceed CTA */}
                <div className="mt-5 pt-4 border-t-2 border-[#1e3a6d] flex flex-col sm:flex-row items-center justify-between gap-3">
                  {voteResult ? (
                    <>
                      <div className="text-xs sm:text-sm font-num text-slate-100" data-testid="map-vote-summary">
                        <span>
                          You voted <strong className="text-white">{ARENA_MAPS[voteResult.playerVote].name}</strong>
                          {' · '}
                          {opponent?.username || 'AI Bot'} voted{' '}
                          <strong className="text-[#F5CD2F]">
                            {ARENA_MAPS[voteResult.aiVote].name}
                          </strong>
                          {' · '}
                          <strong className="text-emerald-300">
                            {!voteResult.wasTie
                              ? `${ARENA_MAPS[voteResult.winner].name} Wins (2-0)`
                              : voteResult.tieWinnerSource === 'player'
                              ? `Your Vote Decided -> ${ARENA_MAPS[voteResult.winner].name}`
                              : `AI Vote Decided -> ${ARENA_MAPS[voteResult.winner].name}`}
                          </strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        data-testid="btn-proceed-ranked-match"
                        onClick={() => onConfirmMap(voteResult)}
                        className="px-7 py-3 rounded-md lego-cta-brick font-display font-black text-sm sm:text-base uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
                      >
                        <Blocks className="w-4 h-4" />
                        <span>Choose Fighter ({ARENA_MAPS[voteResult.winner].shortName})</span>
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-num text-amber-200">
                      <Map className="w-4 h-4 text-[#F5CD2F] shrink-0" />
                      <span>
                        {tiePriority === 'player'
                          ? 'Pick any arena brick above — your vote breaks any 1-1 tie.'
                          : 'Pick any arena brick above — AI breaks 1-1 ties this match.'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ranked-map-vote-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#021424]/82 backdrop-blur-sm box-border overflow-y-auto"
          style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 14}px` } : undefined}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-5xl sw-ocean-glass rounded-2xl p-5 sm:p-6 shadow-2xl text-white relative overflow-hidden"
          >
            {/* Sun & Ocean Rim Glow */}
            <div
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-35"
              style={{ background: 'radial-gradient(circle, #fde047 0%, #06b6d4 52%, transparent 74%)' }}
              aria-hidden="true"
            />

            {/* Header Row */}
            <div className="relative flex items-start justify-between gap-4 pb-4 border-b border-cyan-300/20">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-num font-bold text-cyan-300 uppercase tracking-wider">
                  <Waves className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    SUMMER WIND RANKED VOTE · {opponent ? `${opponent.username} (${opponent.botRank.name})` : 'Ranked Bot'}
                  </span>
                </div>
                <h2
                  id="ranked-map-vote-title"
                  className="font-display font-black italic text-2xl sm:text-3xl tracking-wide uppercase text-white mt-1 leading-none drop-shadow-[0_2px_10px_rgba(6,182,212,0.35)]"
                >
                  SELECT COASTAL BATTLEGROUND
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="font-body text-cyan-100/85">
                    Each fighter casts 1 ballot. Ranked rivals favor dynamic stages.
                  </span>
                  <span
                    data-testid="map-vote-priority-indicator"
                    className={`inline-flex items-center gap-1.5 font-num text-[11px] font-bold ${
                      tiePriority === 'player' ? 'text-amber-300' : 'text-cyan-300'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    {tiePriority === 'player'
                      ? 'Tiebreak: Your Vote Wins Splits'
                      : 'Tiebreak: AI Decides Splits This Match'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Cancel Ranked Map Vote"
                className="px-3.5 py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-300/30 text-xs font-display font-bold uppercase tracking-wider text-cyan-100 hover:text-white cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            </div>

            {/* Map Options Grid */}
            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
              {ARENA_MAP_LIST.map((map, idx) => {
                const isPlayerPick = playerVote === map.id;
                const isAiPick = voteResult?.aiVote === map.id;
                const isWinner = voteResult?.winner === map.id;
                const voteCount = voteResult ? voteResult.votes[map.id] : 0;

                const accentColor =
                  map.id === 'miyagi_dojo'
                    ? '#34d399'
                    : map.id === 'frozen_tundra'
                    ? '#38bdf8'
                    : '#fbbf24';

                const voteBtnClass =
                  map.id === 'miyagi_dojo'
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-slate-950'
                    : map.id === 'frozen_tundra'
                    ? 'bg-gradient-to-r from-cyan-300 to-sky-400 hover:brightness-110 text-slate-950'
                    : 'bg-gradient-to-r from-amber-300 to-orange-400 hover:brightness-110 text-slate-950';

                return (
                  <motion.div
                    key={map.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.22 }}
                    className={`rounded-xl border p-3.5 transition-all flex flex-col justify-between ${
                      isWinner
                        ? 'bg-[#083857]/95 shadow-xl'
                        : voteResult
                        ? 'bg-[#031b2d]/65 border-cyan-400/15 opacity-55'
                        : 'sw-sun-card'
                    }`}
                    style={
                      isWinner
                        ? { borderColor: accentColor, boxShadow: `0 14px 30px -10px ${accentColor}77` }
                        : undefined
                    }
                  >
                    <div>
                      <div className="relative overflow-hidden rounded-lg border border-cyan-300/20">
                        <MapPreviewThumb mapId={map.id} />
                        {isWinner && (
                          <div
                            className="absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-display font-black uppercase tracking-wider text-slate-950 flex items-center gap-1 shadow-md"
                            style={{ backgroundColor: accentColor }}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>LOCKED</span>
                          </div>
                        )}
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <h3 className="font-display font-black text-xl uppercase tracking-wide text-white leading-none">
                          {map.name}
                        </h3>
                        <span
                          className="text-[10px] font-num font-bold whitespace-nowrap shrink-0 uppercase tracking-wider"
                          style={{ color: map.isNew ? accentColor : '#7dd3fc' }}
                        >
                          {map.id === 'miyagi_dojo' ? 'NEW DOJO' : map.isNew ? 'NEW MAP' : map.subtitle}
                        </span>
                      </div>
                      <p className="text-xs font-body text-cyan-100/85 mt-1.5 leading-relaxed">
                        {map.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-cyan-300/15">
                      {voteResult ? (
                        <div className="flex items-center justify-between gap-2 text-xs font-num">
                          <span className="text-cyan-100">
                            {isPlayerPick && isAiPick
                              ? 'Votes: You & AI (2)'
                              : isPlayerPick
                              ? 'Vote: You (1)'
                              : isAiPick
                              ? `Vote: ${opponent?.username || 'AI'} (1)`
                              : 'Votes: 0'}
                          </span>
                          <span
                            className="font-black tabular-nums"
                            style={{ color: isWinner ? accentColor : '#7dd3fc' }}
                          >
                            {isWinner ? `SELECTED (${voteCount}/2)` : `${voteCount}/2`}
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`vote-map-${map.id}`}
                          onClick={() => handleVote(map.id)}
                          className={`relative overflow-hidden w-full py-2.5 px-4 rounded-xl font-display font-black text-sm uppercase tracking-wider transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shadow-lg ${voteBtnClass}`}
                        >
                          Vote {map.name}
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Vote Resolution Summary & Proceed CTA */}
            <div className="relative mt-5 pt-4 border-t border-cyan-300/20 flex flex-col sm:flex-row items-center justify-between gap-3">
              {voteResult ? (
                <>
                  <div className="text-xs sm:text-sm font-num text-cyan-50" data-testid="map-vote-summary">
                    <span>
                      You voted <strong className="text-white">{ARENA_MAPS[voteResult.playerVote].name}</strong>
                      {' · '}
                      {opponent?.username || 'AI Bot'} voted{' '}
                      <strong
                        className={
                          voteResult.aiVote === 'miyagi_dojo'
                            ? 'text-emerald-300'
                            : voteResult.aiVote === 'frozen_tundra'
                            ? 'text-cyan-300'
                            : 'text-amber-300'
                        }
                      >
                        {ARENA_MAPS[voteResult.aiVote].name}
                      </strong>
                      {' · '}
                      <strong
                        className={
                          voteResult.winner === 'miyagi_dojo'
                            ? 'text-emerald-300'
                            : voteResult.winner === 'frozen_tundra'
                            ? 'text-cyan-300'
                            : 'text-amber-300'
                        }
                      >
                        {!voteResult.wasTie
                          ? `${ARENA_MAPS[voteResult.winner].name} Wins (2-0)`
                          : voteResult.tieWinnerSource === 'player'
                          ? `Your Vote Decided -> ${ARENA_MAPS[voteResult.winner].name}`
                          : `AI Vote Decided -> ${ARENA_MAPS[voteResult.winner].name}`}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="btn-proceed-ranked-match"
                    onClick={() => onConfirmMap(voteResult)}
                    className="relative overflow-hidden px-7 py-3 rounded-xl sw-wave-cta font-display font-black text-sm sm:text-base uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
                  >
                    <span
                      className="sw-gleam pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                      aria-hidden="true"
                    />
                    <Sun className="w-4 h-4 relative" />
                    <span className="relative">Choose Fighter ({ARENA_MAPS[voteResult.winner].shortName})</span>
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2 text-xs font-num text-cyan-200/80">
                  <Map className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    {tiePriority === 'player'
                      ? 'Select a stage above — your vote breaks any 1-1 split this match.'
                      : 'Select a stage above — AI holds tiebreak vote this match unless you both agree.'}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
