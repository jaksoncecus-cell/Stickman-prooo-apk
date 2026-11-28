import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coins,
  Dices,
  Flame,
  Gem,
  Hammer,
  Lock,
  Move,
  Play,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { CharacterId } from '../game/characters';
import {
  ALL_FAR_M1_CATALOG,
  ALL_M1_CATALOG,
  ALL_PART_SOURCES,
  ALL_ULTIMATE_CATALOG,
  ALL_UPPERCUT_CATALOG,
  BUILDER_CHAPTER_BADGE,
  BUILDER_UNLOCK_PURPLE_SHARDS,
  BodyBuildStyle,
  CustomCharacterBuild,
  CustomCharacterId,
  M1_VISUAL_STYLES,
  PartTransform,
  SKIN_TONE_PRESETS,
  ShardWallet,
  UltimateSelection,
  computeCustomBuildStats,
  createDefaultCustomBuild,
  createDefaultPartPlacements,
  getBlueprintCraftCost,
  getNextSlotUnlockCost,
  getUltimateConfigFromSelection,
  isBlueprintUnlocked,
} from '../game/customCharacters';
import {
  StickAngles,
  drawCustomFighterCanvas,
  getBuilderPartAnchors,
} from '../game/customCharacterRenderer';
import { YoungGirlPortrait, YoungGirlGuide } from './YoungGirlGuide';
import { MoveShowcaseCanvas, ShowcaseMoveInfo } from './MoveShowcaseCanvas';
import { soundFx } from '../game/soundEffects';

export interface CharacterBuilderScreenProps {
  wallet: ShardWallet;
  userCoins: number;
  initialSlotIndex?: number;
  rightDeadZonePx?: number;
  onUnlockBuilder: () => { unlocked: boolean; reason?: string };
  onUnlockExtraSlot: () => { success: boolean; reason?: string };
  onCraftBlueprint: (charId: CharacterId) => { crafted: boolean; reason?: string };
  onSaveBuild: (build: CustomCharacterBuild) => void;
  onCompleteTutorial: () => void;
  onPlayMatch: (customId: CustomCharacterId) => void;
  onTrain: (customId: CustomCharacterId) => void;
  onBack: () => void;
}

type BuilderTab = 'identity' | 'parts' | 'm1' | 'attacks' | 'vault';
type PartSlotTab = 'head' | 'torso' | 'arms' | 'legs';
type PreviewAction = 'idle' | 'm1' | 'uppercut';

const COLOR_PRESETS = [
  '#a855f7',
  '#38bdf8',
  '#ef4444',
  '#facc15',
  '#10b981',
  '#f97316',
  '#ec4899',
  '#f8fafc',
];

function DeltaBadge({
  value,
  suffix = '',
  compact = false,
}: {
  value: number;
  suffix?: string;
  compact?: boolean;
}) {
  if (value === 0) {
    return (
      <span className="text-slate-400 font-num font-bold text-[10px]">
        (0{suffix})
      </span>
    );
  }
  const pos = value > 0;
  return (
    <span
      className={`font-num font-black ${compact ? 'text-[9.5px]' : 'text-[10.5px]'} ${
        pos ? 'text-emerald-400' : 'text-rose-400'
      }`}
    >
      {pos ? `+${value}${suffix}` : `${value}${suffix}`}
    </span>
  );
}

export const CharacterBuilderScreen: React.FC<CharacterBuilderScreenProps> = ({
  wallet,
  userCoins,
  initialSlotIndex = 1,
  rightDeadZonePx = 0,
  onUnlockBuilder,
  onUnlockExtraSlot,
  onCraftBlueprint,
  onSaveBuild,
  onCompleteTutorial,
  onPlayMatch,
  onTrain,
  onBack,
}) => {
  const [activeSlot, setActiveSlot] = useState<number>(() =>
    Math.min(Math.max(1, initialSlotIndex), wallet.unlockedSlots)
  );

  const loadSlotBuild = (slotNum: number): CustomCharacterBuild => {
    const existing = wallet.builds.find((b) => b.slotIndex === slotNum);
    return existing ? { ...existing } : createDefaultCustomBuild(slotNum);
  };

  const [draft, setDraft] = useState<CustomCharacterBuild>(() => loadSlotBuild(activeSlot));
  const [activeTab, setActiveTab] = useState<BuilderTab>('identity');
  const [partTab, setPartTab] = useState<PartSlotTab>('arms');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewAction, setPreviewAction] = useState<PreviewAction>('idle');
  const [tutorialStep, setTutorialStep] = useState(0);
  const [statusNotice, setStatusNotice] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [activeUltPicker, setActiveUltPicker] = useState<1 | 2 | 3 | 4>(1);
  const [draggingPart, setDraggingPart] = useState<PartSlotTab | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [showcaseMove, setShowcaseMove] = useState<ShowcaseMoveInfo>(() => {
    const u1 = getUltimateConfigFromSelection(draft.ult1Source);
    const src = ALL_PART_SOURCES.find((p) => p.id === draft.ult1Source.charId);
    return {
      kind: 'ultimate',
      charId: draft.ult1Source.charId,
      charName: src?.name || draft.ult1Source.charId,
      slot: draft.ult1Source.slot,
      name: u1.name,
      badge: u1.badge,
      damage: u1.damage,
      description: u1.description,
      color: src?.accentColor || '#a855f7',
    };
  });

  const [customReaction, setCustomReaction] = useState<{
    pose: 'wave' | 'point' | 'think' | 'cheer' | 'proud';
    headline: string;
    line: string;
  } | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleSelectSlot = (slotNum: number) => {
    if (slotNum > wallet.unlockedSlots) return;
    if (slotNum !== activeSlot && activeSlot <= wallet.unlockedSlots) {
      onSaveBuild({
        ...draft,
        name: draft.name.trim() || `Custom Fighter ${activeSlot}`,
        description: draft.description.trim() || 'Chapter 1 player-forged flesh fighter.',
        updatedAt: Date.now(),
      });
    }
    soundFx.playUiClick();
    setActiveSlot(slotNum);
    setDraft(loadSlotBuild(slotNum));
    setStatusNotice(null);
  };

  const updateDraft = (
    patch: Partial<CustomCharacterBuild>,
    reaction?: {
      pose: 'wave' | 'point' | 'think' | 'cheer' | 'proud';
      headline: string;
      line: string;
    }
  ) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    if (reaction) {
      setCustomReaction(reaction);
    }
  };

  const updatePartPlacement = (slot: PartSlotTab, patch: Partial<PartTransform>) => {
    setDraft((prev) => {
      const current = prev.partPlacements ?? createDefaultPartPlacements();
      return {
        ...prev,
        partPlacements: {
          ...current,
          [slot]: {
            ...current[slot],
            ...patch,
          },
        },
      };
    });
  };

  const stats = useMemo(() => computeCustomBuildStats(draft), [draft]);

  // Animated Canvas2D Live Flesh Fighter Preview + Drag-to-Place Gizmos
  useEffect(() => {
    if (!wallet.builderUnlocked) return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const grad = ctx.createRadialGradient(w / 2, h * 0.45, 16, w / 2, h * 0.5, 130);
      grad.addColorStop(0, `${draft.primaryColor}32`);
      grad.addColorStop(1, 'rgba(6, 10, 24, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = `${draft.accentColor}88`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 18, 54, 11, 0, 0, Math.PI * 2);
      ctx.stroke();

      let angles: StickAngles = {
        head: Math.sin(frame * 0.05) * 3,
        body: Math.sin(frame * 0.04) * 2.5,
        lArm: [-24, -46 + Math.sin(frame * 0.08) * 6],
        rArm: [28, -56 + Math.cos(frame * 0.08) * 6],
        lLeg: [-18, 12],
        rLeg: [20, 10],
      };
      let animState = 'idle';

      if (previewAction === 'm1') {
        const phase = Math.floor((frame % 48) / 12);
        animState = phase % 2 === 0 ? 'attack' : 'attack_fast';
        const swing = Math.sin((frame % 12) * 0.5) * 35;
        angles = {
          head: 8,
          body: 16,
          lArm: [-40, -65],
          rArm: [85 + swing, -8],
          lLeg: [-32, 18],
          rLeg: [36, 14],
        };
      } else if (previewAction === 'uppercut') {
        animState = 'uppercut';
        const lift = Math.sin((frame % 36) * 0.17) * 16;
        angles = {
          head: -10,
          body: -12,
          lArm: [-50, -60],
          rArm: [145 + lift, -15],
          lLeg: [-18, 45],
          rLeg: [24, 22],
        };
      }

      const originX = w / 2;
      const originY = h - 22 - 64 * draft.scaleMultiplier;
      const renderScale = draft.scaleMultiplier * 0.88;

      ctx.save();
      ctx.translate(originX, originY);
      ctx.scale(renderScale, renderScale);
      drawCustomFighterCanvas(ctx, draft, frame, animState, angles, false);

      // Interactive Placement Handle Indicator when in Place Parts tab
      if (activeTab === 'parts') {
        const anchors = getBuilderPartAnchors(draft, angles);
        (['head', 'torso', 'arms', 'legs'] as PartSlotTab[]).forEach((slot) => {
          const pt = anchors[slot];
          const isActiveHandle = partTab === slot;
          ctx.save();
          ctx.strokeStyle = isActiveHandle ? '#fde047' : 'rgba(168,85,247,0.55)';
          ctx.fillStyle = isActiveHandle ? 'rgba(250,204,21,0.28)' : 'rgba(15,23,42,0.45)';
          ctx.lineWidth = isActiveHandle ? 2.2 : 1.2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, isActiveHandle ? 10 : 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (isActiveHandle) {
            ctx.fillStyle = '#fde047';
            ctx.font = '900 8px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(slot.toUpperCase(), pt.x, pt.y - 13);
          }
          ctx.restore();
        });
      }

      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [draft, previewAction, wallet.builderUnlocked, activeTab, partTab]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeTab !== 'parts') return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const renderScale = draft.scaleMultiplier * 0.88;
    const originX = canvas.width / 2;
    const originY = canvas.height - 22 - 64 * draft.scaleMultiplier;
    const localX = (cx - originX) / renderScale;
    const localY = (cy - originY) / renderScale;

    const idleAngles: StickAngles = {
      head: 0,
      body: 0,
      lArm: [-24, -46],
      rArm: [28, -56],
      lLeg: [-18, 12],
      rLeg: [20, 10],
    };
    const anchors = getBuilderPartAnchors(draft, idleAngles);
    let closestSlot: PartSlotTab = partTab;
    let bestDist = Infinity;
    (['head', 'torso', 'arms', 'legs'] as PartSlotTab[]).forEach((slot) => {
      const d = Math.hypot(localX - anchors[slot].x, localY - anchors[slot].y);
      if (d < bestDist) {
        bestDist = d;
        closestSlot = slot;
      }
    });

    if (bestDist <= 38) {
      setPartTab(closestSlot);
    }
    const targetSlot = bestDist <= 38 ? closestSlot : partTab;
    const curPl = (draft.partPlacements ?? createDefaultPartPlacements())[targetSlot];
    setDraggingPart(targetSlot);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      origX: curPl.offsetX,
      origY: curPl.offsetY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingPart || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    const nextX = Math.max(-36, Math.min(36, Math.round(dragStartRef.current.origX + dx)));
    const nextY = Math.max(-36, Math.min(36, Math.round(dragStartRef.current.origY + dy)));
    updatePartPlacement(draggingPart, { offsetX: nextX, offsetY: nextY });
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingPart) {
      setDraggingPart(null);
      dragStartRef.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  const handleRandomize = () => {
    soundFx.playUiClick();
    const unlockedParts = ALL_PART_SOURCES.filter((p) => isBlueprintUnlocked(wallet, p.id));
    const pool = unlockedParts.length > 0 ? unlockedParts : ALL_PART_SOURCES.slice(0, 6);
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const head = pick(pool).id;
    const torso = pick(pool).id;
    const arms = pick(pool).id;
    const legs = pick(pool).id;
    const unlockedIds = new Set(pool.map((p) => p.id));
    const m1Pool = ALL_M1_CATALOG.filter((m) => unlockedIds.has(m.charId));
    const farPool = ALL_FAR_M1_CATALOG.filter((f) => unlockedIds.has(f.charId));
    const upPool = ALL_UPPERCUT_CATALOG.filter((u) => unlockedIds.has(u.charId));
    const ultPool = ALL_ULTIMATE_CATALOG.filter((u) => unlockedIds.has(u.charId));

    const m1 = pick(m1Pool.length ? m1Pool : ALL_M1_CATALOG);
    const far = pick(farPool.length ? farPool : ALL_FAR_M1_CATALOG);
    const up = pick(upPool.length ? upPool : ALL_UPPERCUT_CATALOG);
    const u1 = pick(ultPool.length ? ultPool : ALL_ULTIMATE_CATALOG);
    const u2 = pick(ultPool.length ? ultPool : ALL_ULTIMATE_CATALOG);
    const u3 = pick(ultPool.length ? ultPool : ALL_ULTIMATE_CATALOG);
    const u4 = pick(ultPool.length ? ultPool : ALL_ULTIMATE_CATALOG);
    const style = pick(M1_VISUAL_STYLES);

    updateDraft(
      {
        headPartId: head,
        torsoPartId: torso,
        armsPartId: arms,
        legsPartId: legs,
        m1SourceId: m1.charId,
        farM1SourceId: far.charId,
        uppercutSourceId: up.charId,
        m1VisualStyle: style.id,
        primaryColor: pick(COLOR_PRESETS),
        accentColor: pick(COLOR_PRESETS),
        skinTone: pick(SKIN_TONE_PRESETS).color,
        ult1Source: { charId: u1.charId, slot: u1.slot },
        ult2Source: { charId: u2.charId, slot: u2.slot },
        ult3Source: { charId: u3.charId, slot: u3.slot },
        ult4Source: { charId: u4.charId, slot: u4.slot },
      },
      {
        pose: 'cheer',
        headline: 'Wild Flesh Mix Rolled!',
        line: `Nice mix! ${m1.charName}'s M1 with ${style.name} and ${u1.name} from your collected Chapter 1 pieces!`,
      }
    );
  };

  const handleSaveOnly = () => {
    const cleanBuild: CustomCharacterBuild = {
      ...draft,
      name: draft.name.trim() || `Custom Fighter ${activeSlot}`,
      description:
        draft.description.trim() || 'Chapter 1 player-forged flesh fighter.',
      updatedAt: Date.now(),
    };
    setDraft(cleanBuild);
    onSaveBuild(cleanBuild);
    soundFx.playCharacterUnlock();
    setStatusNotice({ text: `Saved "${cleanBuild.name}" to Slot #${activeSlot}!`, tone: 'ok' });
    setCustomReaction({
      pose: 'proud',
      headline: 'Flesh Fighter Saved!',
      line: `"${cleanBuild.name}" is ready for Ranked, Quick Battle, and Training Dojo. Heads up—AIs can borrow your build in battle too!`,
    });
    return cleanBuild;
  };

  const handleCraftPiece = (charId: CharacterId, charName: string) => {
    const res = onCraftBlueprint(charId);
    if (res.crafted) {
      soundFx.playCharacterUnlock();
      setStatusNotice({ text: `Crafted ${charName} Fighter Piece!`, tone: 'ok' });
      setCustomReaction({
        pose: 'cheer',
        headline: `${charName} Piece Unlocked!`,
        line: `Sweet! All of ${charName}'s flesh parts, M1s, and Ultimates are now forged and ready to equip on your build!`,
      });
    } else if (res.reason) {
      soundFx.playDoubleFail();
      setStatusNotice({ text: res.reason, tone: 'err' });
    }
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredParts = useMemo(() => {
    if (!q) return ALL_PART_SOURCES;
    return ALL_PART_SOURCES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.headLabel.toLowerCase().includes(q) ||
        p.torsoLabel.toLowerCase().includes(q) ||
        p.armsLabel.toLowerCase().includes(q) ||
        p.legsLabel.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredM1s = useMemo(() => {
    if (!q) return ALL_M1_CATALOG;
    return ALL_M1_CATALOG.filter(
      (m) =>
        m.charName.toLowerCase().includes(q) ||
        m.moveName.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredFarM1s = useMemo(() => {
    if (!q) return ALL_FAR_M1_CATALOG;
    return ALL_FAR_M1_CATALOG.filter(
      (m) =>
        m.charName.toLowerCase().includes(q) ||
        m.moveName.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredUppercuts = useMemo(() => {
    if (!q) return ALL_UPPERCUT_CATALOG;
    return ALL_UPPERCUT_CATALOG.filter(
      (m) =>
        m.charName.toLowerCase().includes(q) ||
        m.moveName.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredUlts = useMemo(() => {
    if (!q) return ALL_ULTIMATE_CATALOG;
    return ALL_ULTIMATE_CATALOG.filter(
      (u) =>
        u.charName.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.badge.toLowerCase().includes(q) ||
        u.description.toLowerCase().includes(q)
    );
  }, [q]);

  const nextSlotCost = getNextSlotUnlockCost(wallet.unlockedSlots);
  const purplePct = Math.min(
    100,
    Math.round((wallet.purpleShards / BUILDER_UNLOCK_PURPLE_SHARDS) * 100)
  );
  const canUnlockNow = wallet.purpleShards >= BUILDER_UNLOCK_PURPLE_SHARDS;
  const unlockedCount = ALL_PART_SOURCES.filter((p) => isBlueprintUnlocked(wallet, p.id)).length;

  // =========================================================================
  // LOCKED GATE VIEW (Need 160 Purple Shards · Chapter 1 Exclusive)
  // =========================================================================
  if (!wallet.builderUnlocked) {
    return (
      <div
        className="relative w-full h-full bg-[#070917] text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto select-none box-border"
        style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx + 16}px` } : undefined}
      >
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 28% 30%, rgba(168, 85, 247, 0.24), transparent 52%), radial-gradient(circle at 75% 70%, rgba(56, 189, 248, 0.16), transparent 55%)',
          }}
        />

        <div className="relative z-10 w-full max-w-3xl flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              data-testid="btn-builder-back"
              onClick={() => {
                soundFx.playUiClick();
                onBack();
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-display font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK TO MENU</span>
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 font-num text-[10px] font-black uppercase">
                {BUILDER_CHAPTER_BADGE}
              </div>
              <div className="flex items-center gap-1.5 bg-purple-950/80 border border-purple-400/50 rounded-xl px-3 py-1.5 font-num text-xs font-black text-purple-200">
                <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                <span>
                  {wallet.purpleShards} / {BUILDER_UNLOCK_PURPLE_SHARDS} PURPLE SHARDS
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-sky-950/80 border border-sky-400/50 rounded-xl px-3 py-1.5 font-num text-xs font-black text-sky-200">
                <Gem className="w-3.5 h-3.5 text-sky-300" />
                <span>{wallet.diamondShards} DIAMOND SHARDS</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-purple-400/50 bg-[#0d1126]/95 p-5 sm:p-7 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-4 flex flex-col items-center justify-center rounded-2xl bg-[#070918] border border-purple-400/30 p-4">
              <YoungGirlPortrait pose={canUnlockNow ? 'cheer' : 'wave'} />
              <div className="mt-2 text-xs font-num font-black uppercase tracking-widest text-purple-200">
                YOUNG GIRL · COACH
              </div>
              <div className="mt-1 text-[10px] font-num font-bold text-amber-300">
                {unlockedCount}/39 PIECES COLLECTED
              </div>
            </div>

            <div className="md:col-span-8 flex flex-col gap-3.5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10.5px] font-num font-black uppercase tracking-widest text-purple-300">
                  <Lock className="w-3.5 h-3.5" />
                  <span>{BUILDER_CHAPTER_BADGE} · FLESH FIGHTER FORGE</span>
                </div>
                <h1 className="font-display font-black italic text-2xl sm:text-3xl text-white uppercase tracking-wide mt-1">
                  GRIND PURPLE SHARDS TO UNLOCK
                </h1>
              </div>

              <div className="rounded-2xl bg-slate-950/80 border border-purple-400/30 p-3.5 text-sm font-body text-slate-200 leading-relaxed">
                &ldquo;
                {canUnlockNow
                  ? "WHOA! You grinded all 160 Purple Shards in Chapter 1! Tap below and I'll teach you how to build a real Flesh Character—drag Tentacle Man's arms, Dragon wings, M1 effects, and watch live Ultimate demos!"
                  : `This Build Your Own Character mode is exclusive to Chapter 1: Summer Wind! Grind lots of Ranked & Quick matches to earn ${BUILDER_UNLOCK_PURPLE_SHARDS} Purple Shards AND drop Fighter Blueprint Pieces from all 39 characters!`}
                &rdquo;
              </div>

              <div>
                <div className="flex justify-between text-xs font-num font-bold mb-1.5">
                  <span className="text-purple-200">CHAPTER 1 PURPLE SHARDS PROGRESS</span>
                  <span className="text-amber-300">
                    {wallet.purpleShards} / {BUILDER_UNLOCK_PURPLE_SHARDS} ({purplePct}%)
                  </span>
                </div>
                <div className="h-3.5 w-full rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 via-fuchsia-400 to-amber-300 transition-all duration-300"
                    style={{ width: `${purplePct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] font-num">
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-2.5">
                  <div className="text-purple-300 font-black">RANKED WIN</div>
                  <div className="text-slate-300 mt-0.5">+14–20 Purple · +1 Piece Drop</div>
                </div>
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-2.5">
                  <div className="text-sky-300 font-black">QUICK BATTLE</div>
                  <div className="text-slate-300 mt-0.5">+4–12 Purple · Piece Chance</div>
                </div>
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-2.5">
                  <div className="text-amber-300 font-black">CH.1 EXCLUSIVE</div>
                  <div className="text-slate-300 mt-0.5">Flesh Builder · Limited Time</div>
                </div>
              </div>

              <button
                type="button"
                data-testid="btn-unlock-builder"
                disabled={!canUnlockNow}
                onClick={() => {
                  const res = onUnlockBuilder();
                  if (res.unlocked) {
                    soundFx.playCharacterUnlock();
                    setStatusNotice({
                      text: 'Chapter 1 Flesh Fighter Forge Unlocked!',
                      tone: 'ok',
                    });
                  } else if (res.reason) {
                    soundFx.playDoubleFail();
                    setStatusNotice({ text: res.reason, tone: 'err' });
                  }
                }}
                className={`mt-1 w-full py-3 rounded-2xl font-display font-black italic text-base uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  canUnlockNow
                    ? 'bg-gradient-to-r from-purple-400 via-fuchsia-400 to-amber-300 text-slate-950 hover:brightness-110 shadow-xl cursor-pointer'
                    : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-5 h-5" />
                <span>
                  {canUnlockNow
                    ? `UNLOCK CHAPTER 1 BUILDER (${BUILDER_UNLOCK_PURPLE_SHARDS} PURPLE SHARDS)`
                    : `NEED ${BUILDER_UNLOCK_PURPLE_SHARDS - wallet.purpleShards} MORE PURPLE SHARDS`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const maxHp = stats.maxHp;
  const selectedM1 = ALL_M1_CATALOG.find((m) => m.charId === draft.m1SourceId) || ALL_M1_CATALOG[0];
  const selectedVisual =
    M1_VISUAL_STYLES.find((s) => s.id === draft.m1VisualStyle) || M1_VISUAL_STYLES[0];
  const assignedUltSlots: { idx: 1 | 2 | 3 | 4; label: string; key: string; sel?: UltimateSelection }[] = [
    { idx: 1, label: 'ULTIMATE #1', key: 'C', sel: draft.ult1Source },
    { idx: 2, label: 'ULTIMATE #2', key: 'V', sel: draft.ult2Source },
    { idx: 3, label: 'ULTIMATE #3', key: 'B', sel: draft.ult3Source },
    { idx: 4, label: 'ULTIMATE #4', key: 'N', sel: draft.ult4Source },
  ];
  const currentPartPlacement = (draft.partPlacements ?? createDefaultPartPlacements())[partTab];

  // =========================================================================
  // UNLOCKED CHARACTER BUILDER FORGE STUDIO
  // =========================================================================
  return (
    <div
      className="relative w-full h-full bg-[#060918] text-slate-100 flex flex-col overflow-y-auto lg:overflow-hidden select-none box-border"
      style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx}px` } : undefined}
    >
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 22% 35%, ${draft.primaryColor}26, transparent 52%), radial-gradient(circle at 78% 20%, rgba(56,189,248,0.14), transparent 50%)`,
        }}
      />

      {/* Top Studio Header */}
      <header className="relative z-20 px-3 sm:px-5 py-2 border-b border-purple-400/25 bg-[#090d20]/95 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            data-testid="btn-builder-back"
            onClick={() => {
              soundFx.playUiClick();
              onBack();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-display font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>MENU</span>
          </button>

          <div>
            <div className="text-[10px] font-num font-black uppercase tracking-widest text-amber-300 leading-none">
              {BUILDER_CHAPTER_BADGE} · {unlockedCount}/39 PIECES COLLECTED
            </div>
            <h1 className="font-display font-black italic text-lg sm:text-xl text-white uppercase tracking-wide leading-none mt-0.5">
              BUILD YOUR OWN FLESH FIGHTER
            </h1>
          </div>
        </div>

        {/* Slot Switcher + Shard Wallet */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-slate-950/90 border border-slate-800 p-1 rounded-xl">
            {[1, 2, 3, 4].map((slotNum) => {
              const isOwned = slotNum <= wallet.unlockedSlots;
              const isActive = activeSlot === slotNum;
              const saved = wallet.builds.find((b) => b.slotIndex === slotNum);
              return (
                <button
                  key={slotNum}
                  type="button"
                  data-testid={`btn-slot-${slotNum}`}
                  onClick={() => handleSelectSlot(slotNum)}
                  className={`px-2.5 py-1 rounded-lg font-num font-bold text-[11px] flex items-center gap-1 transition-colors ${
                    isActive
                      ? 'bg-purple-400 text-slate-950 cursor-pointer'
                      : isOwned
                      ? 'bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer'
                      : 'bg-slate-900/60 text-slate-500 cursor-not-allowed'
                  }`}
                  title={
                    isOwned
                      ? saved?.name || `Custom Slot #${slotNum}`
                      : `Locked Slot #${slotNum}`
                  }
                >
                  {!isOwned && <Lock className="w-3 h-3" />}
                  <span>SLOT {slotNum}</span>
                </button>
              );
            })}
          </div>

          {nextSlotCost && (
            <button
              type="button"
              data-testid="btn-unlock-extra-slot"
              onClick={() => {
                const res = onUnlockExtraSlot();
                if (res.success) {
                  if (activeSlot <= wallet.unlockedSlots) {
                    onSaveBuild({
                      ...draft,
                      name: draft.name.trim() || `Custom Fighter ${activeSlot}`,
                      description:
                        draft.description.trim() || 'Chapter 1 player-forged flesh fighter.',
                      updatedAt: Date.now(),
                    });
                  }
                  soundFx.playCharacterUnlock();
                  setStatusNotice({
                    text: `Unlocked Custom Slot #${nextSlotCost.slotNumber}!`,
                    tone: 'ok',
                  });
                  setActiveSlot(nextSlotCost.slotNumber);
                  setDraft(loadSlotBuild(nextSlotCost.slotNumber));
                } else if (res.reason) {
                  soundFx.playDoubleFail();
                  setStatusNotice({ text: res.reason, tone: 'err' });
                }
              }}
              className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-400/25 to-amber-400/25 hover:brightness-115 border border-sky-300/60 text-sky-100 font-num font-black text-[10px] uppercase cursor-pointer flex items-center gap-1.5"
              title={`Unlock Slot #${nextSlotCost.slotNumber} for ${nextSlotCost.coins.toLocaleString()} Coins + ${nextSlotCost.diamondShards} Diamond Shards`}
            >
              <Gem className="w-3.5 h-3.5 text-sky-300" />
              <span>
                +SLOT {nextSlotCost.slotNumber}: {(nextSlotCost.coins / 1_000_000).toFixed(1)}M C + {nextSlotCost.diamondShards}D
              </span>
            </button>
          )}

          <div className="flex items-center gap-1.5 bg-slate-900 border border-amber-400/45 rounded-xl px-2.5 py-1 font-num text-xs font-black text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" />
            <span>{userCoins.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1 bg-purple-950/75 border border-purple-400/50 rounded-xl px-2.5 py-1 font-num text-xs font-black text-purple-200 tabular-nums">
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            <span>{wallet.purpleShards}</span>
          </div>
          <div className="flex items-center gap-1 bg-sky-950/75 border border-sky-400/50 rounded-xl px-2.5 py-1 font-num text-xs font-black text-sky-200 tabular-nums">
            <Gem className="w-3.5 h-3.5 text-sky-300" />
            <span>{wallet.diamondShards}</span>
          </div>
        </div>
      </header>

      {/* Main Split Builder Workspace */}
      <div className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto p-2.5 sm:p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:min-h-0">
        {/* LEFT SIDE: Young Girl Guide + Interactive Drag-to-Place Flesh Stage + Live Stat Deltas */}
        <div className="lg:col-span-5 flex flex-col gap-2 lg:overflow-y-auto pr-0.5">
          <YoungGirlGuide
            stepIndex={tutorialStep}
            tutorialCompleted={wallet.tutorialCompleted}
            customReaction={customReaction}
            onStepChange={setTutorialStep}
            onJumpTab={(t) => {
              setActiveTab(t);
              setSearchQuery('');
            }}
            onCompleteTutorial={() => {
              onCompleteTutorial();
              soundFx.playUiClick();
            }}
            onReplayTutorial={() => {
              setTutorialStep(0);
              setCustomReaction(null);
            }}
          />

          {/* Interactive Flesh Fighter Stage */}
          <div className="rounded-2xl border border-slate-700/80 bg-[#090e1f]/95 p-2.5 flex flex-col gap-2 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[9.5px] font-num font-bold uppercase tracking-widest text-cyan-300">
                  {activeTab === 'parts'
                    ? `DRAG TO PLACE ${partTab.toUpperCase()} ON CHARACTER · SLOT #${activeSlot}`
                    : `LIVE FLESH BUILD · SLOT #${activeSlot}`}
                </div>
                <h2 className="font-display font-black italic text-lg text-white uppercase truncate">
                  {draft.name || `Custom Fighter ${activeSlot}`}
                </h2>
              </div>
              <button
                type="button"
                data-testid="btn-randomize-build"
                onClick={handleRandomize}
                className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-purple-500/30 border border-slate-600 hover:border-purple-400 text-purple-200 text-[11px] font-num font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Dices className="w-3.5 h-3.5" />
                <span>RANDOM MIX</span>
              </button>
            </div>

            <div className="relative rounded-xl border border-slate-800 bg-[#050812] flex flex-col items-center justify-center p-1.5 overflow-hidden">
              <canvas
                ref={previewCanvasRef}
                data-testid="builder-flesh-canvas"
                width={260}
                height={180}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className={`w-full max-w-[240px] h-[146px] touch-none ${
                  activeTab === 'parts' ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
              />
              <div className="flex items-center gap-1.5 mt-1">
                {(['idle', 'm1', 'uppercut'] as PreviewAction[]).map((act) => (
                  <button
                    key={act}
                    type="button"
                    onClick={() => setPreviewAction(act)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-num font-bold uppercase border cursor-pointer ${
                      previewAction === act
                        ? 'bg-amber-300 text-slate-950 border-amber-200'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    {act === 'idle' ? 'IDLE STANCE' : act === 'm1' ? 'TEST M1 LOOK' : 'UPPERCUT POSE'}
                  </button>
                ))}
              </div>
            </div>

            {/* Real-Time Stat Delta Panel (Increases & Decreases!) */}
            <div
              data-testid="stat-delta-panel"
              className="grid grid-cols-3 gap-1.5 text-[10px] font-num"
            >
              <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2 py-1">
                <div className="text-slate-400">MAX HP</div>
                <div className="text-white font-black flex items-center gap-1">
                  <span>{maxHp}</span>
                  <DeltaBadge value={stats.deltaHp} compact />
                </div>
              </div>
              <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2 py-1">
                <div className="text-slate-400">POWER DMG</div>
                <div className="text-white font-black flex items-center gap-1">
                  <span>{Math.round(stats.damageMultiplier * 100)}%</span>
                  <DeltaBadge value={stats.deltaDamagePct} suffix="%" compact />
                </div>
              </div>
              <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2 py-1">
                <div className="text-slate-400">ATK TEMPO</div>
                <div className="text-white font-black flex items-center gap-1">
                  <span>{Math.round(stats.attackSpeedMultiplier * 100)}%</span>
                  <DeltaBadge value={stats.deltaAttackSpeedPct} suffix="%" compact />
                </div>
              </div>
              <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2 py-1">
                <div className="text-slate-400">MOVE SPD</div>
                <div className="text-white font-black flex items-center gap-1">
                  <span>{stats.moveSpeed}</span>
                  <DeltaBadge value={stats.deltaMovePct} suffix="%" compact />
                </div>
              </div>
              <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2 py-1">
                <div className="text-slate-400">REACH</div>
                <div className="text-white font-black flex items-center gap-1">
                  <span>{stats.reachPx}px</span>
                  <DeltaBadge value={stats.deltaReachPx} compact />
                </div>
              </div>
              <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2 py-1">
                <div className="text-slate-400">EVADE / ULT</div>
                <div className="text-white font-black flex items-center gap-1">
                  <span>{stats.evadeCharges}E</span>
                  <DeltaBadge value={stats.deltaUltDamage} compact />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: 5 Studio Tabs + Save / Play / Train Footer */}
        <div className="lg:col-span-7 flex flex-col gap-2.5 rounded-2xl border border-slate-700/80 bg-[#090e1f]/95 p-3 sm:p-3.5 lg:min-h-0">
          {/* Studio Tabs + Search */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 shrink-0">
            <div className="flex items-center gap-1 flex-wrap">
              {[
                { id: 'identity' as BuilderTab, label: '1. BODY & BIO' },
                { id: 'parts' as BuilderTab, label: '2. PLACE PARTS' },
                { id: 'm1' as BuilderTab, label: '3. M1 & LOOK' },
                { id: 'attacks' as BuilderTab, label: '4. ULTS & DEMO' },
                { id: 'vault' as BuilderTab, label: `5. VAULT (${unlockedCount}/39)` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`tab-builder-${t.id}`}
                  onClick={() => {
                    soundFx.playUiClick();
                    setActiveTab(t.id);
                    setSearchQuery('');
                  }}
                  className={`px-2.5 py-1.5 rounded-xl font-display font-black text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-gradient-to-r from-purple-400 to-cyan-300 text-slate-950 shadow-md'
                      : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-700/80'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab !== 'identity' && (
              <div className="relative flex-1 min-w-[140px] max-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter 39 fighters..."
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-num text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-400"
                />
              </div>
            )}
          </div>

          {/* Tab Body (Parts & Attacks pin their preview/gizmo controls at top; other tabs scroll cleanly) */}
          <div
            className={`flex-1 lg:min-h-0 ${
              activeTab === 'parts' || activeTab === 'attacks'
                ? 'flex flex-col overflow-hidden'
                : 'overflow-y-auto pr-1 space-y-3'
            }`}
          >
            {/* TAB 1: BODY, FLESH, SKIN & STAT TRADEOFFS */}
            {activeTab === 'identity' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10.5px] font-num font-black uppercase tracking-wider text-purple-300 mb-1">
                      CHARACTER NAME
                    </label>
                    <input
                      type="text"
                      data-testid="input-custom-name"
                      maxLength={26}
                      value={draft.name}
                      onChange={(e) => updateDraft({ name: e.target.value })}
                      placeholder="Enter custom fighter name..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-display font-bold text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-num font-black uppercase tracking-wider text-purple-300 mb-1">
                      BODY ARCHITECTURE (FLESH / ARMOR / STICK)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'flesh', label: 'FLESH', hint: '+50HP +4%DMG' },
                          { id: 'armored', label: 'ARMOR', hint: '+120HP -5%SPD' },
                          { id: 'stick', label: 'STICK', hint: '+6%SPD -30HP' },
                        ] as { id: BodyBuildStyle; label: string; hint: string }[]
                      ).map((bs) => (
                        <button
                          key={bs.id}
                          type="button"
                          data-testid={`pick-body-style-${bs.id}`}
                          onClick={() => {
                            soundFx.playUiClick();
                            updateDraft({ bodyStyle: bs.id });
                          }}
                          className={`px-2 py-1.5 rounded-xl border text-center cursor-pointer transition-all ${
                            draft.bodyStyle === bs.id
                              ? 'bg-purple-500/25 border-purple-300 text-white shadow'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <div className="font-display font-black text-[11px]">{bs.label}</div>
                          <div className="text-[9px] font-num text-cyan-300">{bs.hint}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10.5px] font-num font-black uppercase tracking-wider text-purple-300 mb-1">
                    CHARACTER DESCRIPTION / LORE
                  </label>
                  <textarea
                    data-testid="input-custom-description"
                    maxLength={180}
                    rows={2}
                    value={draft.description}
                    onChange={(e) => updateDraft({ description: e.target.value })}
                    placeholder="Write your custom fighter's story and combat style..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-body text-slate-100 focus:outline-none focus:border-purple-400 resize-none"
                  />
                </div>

                {/* Skin / Flesh Tone & Fighter Colors */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="text-[10px] font-num font-black uppercase tracking-wider text-amber-300 mb-1.5">
                      FLESH / SKIN TONE
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {SKIN_TONE_PRESETS.map((tone) => (
                        <button
                          key={tone.id}
                          type="button"
                          title={tone.label}
                          onClick={() => updateDraft({ skinTone: tone.color })}
                          className={`w-6 h-6 rounded-md border-2 cursor-pointer ${
                            draft.skinTone === tone.color
                              ? 'border-white scale-110'
                              : 'border-slate-700 opacity-85 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: tone.color }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="text-[10px] font-num font-black uppercase tracking-wider text-slate-300 mb-1.5">
                      GEAR / SUIT COLOR
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {COLOR_PRESETS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => updateDraft({ primaryColor: hex })}
                          className={`w-6 h-6 rounded-md border-2 cursor-pointer ${
                            draft.primaryColor === hex
                              ? 'border-white scale-110'
                              : 'border-slate-700 opacity-80 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="text-[10px] font-num font-black uppercase tracking-wider text-slate-300 mb-1.5">
                      AURA / ACCENT COLOR
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {COLOR_PRESETS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => updateDraft({ accentColor: hex })}
                          className={`w-6 h-6 rounded-md border-2 cursor-pointer ${
                            draft.accentColor === hex
                              ? 'border-white scale-110'
                              : 'border-slate-700 opacity-80 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Proportions & Stat Tradeoffs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="flex justify-between text-[10.5px] font-num font-bold mb-1">
                      <span className="text-slate-300">FIGHTER HEIGHT SCALE</span>
                      <span className="text-amber-300">
                        {Math.round(draft.scaleMultiplier * 100)}% ({maxHp} HP)
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.85}
                      max={1.35}
                      step={0.05}
                      value={draft.scaleMultiplier}
                      onChange={(e) => updateDraft({ scaleMultiplier: Number(e.target.value) })}
                      className="w-full accent-purple-400 cursor-pointer"
                    />
                  </div>

                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="flex justify-between text-[10.5px] font-num font-bold mb-1">
                      <span className="text-slate-300">MUSCLE / LIMB BULK</span>
                      <span className="text-emerald-300">
                        {Math.round((draft.limbBulk ?? 1.08) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.45}
                      step={0.05}
                      value={draft.limbBulk ?? 1.08}
                      onChange={(e) => updateDraft({ limbBulk: Number(e.target.value) })}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>

                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="flex justify-between text-[10.5px] font-num font-bold mb-1">
                      <span className="text-slate-300">TEMPO ↔ POWER TRADEOFF</span>
                      <span className="text-cyan-300">
                        {draft.powerFocus > 0
                          ? `+${draft.powerFocus * 6}% DMG / -${draft.powerFocus * 5}% SPD`
                          : draft.powerFocus < 0
                          ? `${draft.powerFocus * 6}% DMG / +${Math.abs(draft.powerFocus) * 5}% SPD`
                          : 'Balanced (0)'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-3}
                      max={3}
                      step={1}
                      value={draft.powerFocus ?? 0}
                      onChange={(e) => updateDraft({ powerFocus: Number(e.target.value) })}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="flex justify-between text-[10.5px] font-num font-bold mb-1">
                      <span className="text-slate-300">TANK ↔ AGILITY TRADEOFF</span>
                      <span className="text-rose-300">
                        {stats.evadeCharges} Evades · <DeltaBadge value={stats.deltaMovePct} suffix="% SPD" />
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-3}
                      max={3}
                      step={1}
                      value={draft.agilityFocus ?? 0}
                      onChange={(e) => updateDraft({ agilityFocus: Number(e.target.value) })}
                      className="w-full accent-rose-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: DRAG & PLACE PARTS FROM ALL 39 FIGHTERS */}
            {activeTab === 'parts' && (
              <div className="flex flex-col h-full min-h-0 gap-2.5">
                <div className="grid grid-cols-4 gap-1.5 shrink-0">
                  {(
                    [
                      { id: 'head', label: 'HEAD', current: draft.headPartId },
                      { id: 'torso', label: 'TORSO / BACK', current: draft.torsoPartId },
                      { id: 'arms', label: 'ARMS / APPENDAGES', current: draft.armsPartId },
                      { id: 'legs', label: 'LEGS / AURA', current: draft.legsPartId },
                    ] as { id: PartSlotTab; label: string; current: CharacterId }[]
                  ).map((pt) => {
                    const src = ALL_PART_SOURCES.find((p) => p.id === pt.current);
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        data-testid={`part-subtab-${pt.id}`}
                        onClick={() => {
                          soundFx.playUiClick();
                          setPartTab(pt.id);
                        }}
                        className={`px-2 py-1.5 rounded-xl border text-center cursor-pointer transition-all ${
                          partTab === pt.id
                            ? 'bg-amber-300 text-slate-950 border-amber-200 font-black'
                            : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-purple-400'
                        }`}
                      >
                        <div className="text-[9.5px] font-num font-black">{pt.label}</div>
                        <div className="text-[10px] font-display font-bold truncate">
                          {src?.name}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Direct Placement Gizmo Bar for Active Part */}
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/5 p-2.5 space-y-2 shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-num font-black uppercase text-amber-200">
                      <Move className="w-3.5 h-3.5 text-amber-300" />
                      <span>
                        PLACE {partTab.toUpperCase()} ON BODY (DRAG LEFT CANVAS OR TWEAK SLIDERS)
                      </span>
                    </div>
                    <button
                      type="button"
                      data-testid="btn-reset-part-placement"
                      onClick={() =>
                        updatePartPlacement(partTab, {
                          offsetX: 0,
                          offsetY: 0,
                          scale: 1.0,
                          angleDeg: 0,
                        })
                      }
                      className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[9.5px] font-num font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>CENTER</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-num">
                    <div>
                      <div className="flex justify-between text-slate-300">
                        <span>X POS</span>
                        <span className="text-amber-300">{currentPartPlacement.offsetX}px</span>
                      </div>
                      <input
                        type="range"
                        min={-36}
                        max={36}
                        step={1}
                        value={currentPartPlacement.offsetX}
                        onChange={(e) =>
                          updatePartPlacement(partTab, { offsetX: Number(e.target.value) })
                        }
                        className="w-full accent-amber-300 cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-300">
                        <span>Y POS</span>
                        <span className="text-amber-300">{currentPartPlacement.offsetY}px</span>
                      </div>
                      <input
                        type="range"
                        min={-36}
                        max={36}
                        step={1}
                        value={currentPartPlacement.offsetY}
                        onChange={(e) =>
                          updatePartPlacement(partTab, { offsetY: Number(e.target.value) })
                        }
                        className="w-full accent-amber-300 cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-300">
                        <span>PART SIZE</span>
                        <span className="text-cyan-300">
                          {Math.round(currentPartPlacement.scale * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.65}
                        max={1.7}
                        step={0.05}
                        value={currentPartPlacement.scale}
                        onChange={(e) =>
                          updatePartPlacement(partTab, { scale: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-300 cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-300">
                        <span>ROTATE</span>
                        <span className="text-purple-300">{currentPartPlacement.angleDeg}°</span>
                      </div>
                      <input
                        type="range"
                        min={-60}
                        max={60}
                        step={3}
                        value={currentPartPlacement.angleDeg}
                        onChange={(e) =>
                          updatePartPlacement(partTab, { angleDeg: Number(e.target.value) })
                        }
                        className="w-full accent-purple-400 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* All 39 Fighter Parts Grid (with Blueprint Lock / Instant Craft!) */}
                <div className="flex-1 min-h-0 overflow-y-auto pr-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {filteredParts.map((part) => {
                    const selectedId =
                      partTab === 'head'
                        ? draft.headPartId
                        : partTab === 'torso'
                        ? draft.torsoPartId
                        : partTab === 'arms'
                        ? draft.armsPartId
                        : draft.legsPartId;
                    const isPicked = selectedId === part.id;
                    const isOwned = isBlueprintUnlocked(wallet, part.id);
                    const craftCost = getBlueprintCraftCost(part.id);
                    const subLabel =
                      partTab === 'head'
                        ? part.headLabel
                        : partTab === 'torso'
                        ? part.torsoLabel
                        : partTab === 'arms'
                        ? part.armsLabel
                        : part.legsLabel;

                    return (
                      <div
                        key={part.id}
                        className={`rounded-xl border p-2 flex flex-col justify-between gap-1.5 transition-all ${
                          isPicked
                            ? 'bg-purple-500/20 border-purple-300 ring-1 ring-purple-300/60'
                            : isOwned
                            ? 'bg-slate-950/90 border-slate-800 hover:border-slate-600'
                            : 'bg-slate-950/60 border-slate-800/70 opacity-85'
                        }`}
                      >
                        <button
                          type="button"
                          data-testid={`pick-part-${partTab}-${part.id}`}
                          onClick={() => {
                            if (!isOwned) {
                              soundFx.playDoubleFail();
                              setStatusNotice({
                                text: `${part.name} Piece locked! Win matches or craft below (${craftCost.purpleShards}P${craftCost.diamondShards ? ` + ${craftCost.diamondShards}D` : ''}).`,
                                tone: 'err',
                              });
                              return;
                            }
                            soundFx.playUiClick();
                            const patch =
                              partTab === 'head'
                                ? { headPartId: part.id }
                                : partTab === 'torso'
                                ? { torsoPartId: part.id }
                                : partTab === 'arms'
                                ? { armsPartId: part.id }
                                : { legsPartId: part.id };
                            updateDraft(patch, {
                              pose: 'think',
                              headline: `Placed ${part.name} ${partTab.toUpperCase()}!`,
                              line: `${subLabel} equipped! Drag it directly on your character canvas or tweak X/Y/Angle to place it perfectly.`,
                            });
                          }}
                          className="text-left w-full cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className="font-display font-black text-[11px] uppercase truncate"
                              style={{ color: part.color }}
                            >
                              {part.name}
                            </span>
                            {isPicked ? (
                              <Check className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                            ) : !isOwned ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>
                          <span className="text-[10px] font-body text-slate-300 leading-tight line-clamp-2 block mt-0.5">
                            {subLabel}
                          </span>
                        </button>

                        {!isOwned && (
                          <button
                            type="button"
                            data-testid={`craft-piece-${part.id}`}
                            onClick={() => handleCraftPiece(part.id, part.name)}
                            className="w-full py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/50 text-[9.5px] font-num font-black text-purple-200 flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Hammer className="w-3 h-3" />
                            <span>
                              FORGE: {craftCost.purpleShards}P
                              {craftCost.diamondShards > 0 ? ` + ${craftCost.diamondShards}D` : ''}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: EVERY M1 & HOW IT LOOKS */}
            {activeTab === 'm1' && (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10.5px] font-num font-black uppercase tracking-wider text-amber-300">
                      1. HOW YOUR M1 LOOKS (VISUAL SWING FX)
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewAction('m1')}
                      className="text-[10px] font-num font-bold text-cyan-300 hover:underline cursor-pointer"
                    >
                      PREVIEW IN STAGE →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {M1_VISUAL_STYLES.map((style) => {
                      const picked = draft.m1VisualStyle === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          data-testid={`pick-m1-visual-${style.id}`}
                          onClick={() => {
                            soundFx.playUiClick();
                            setPreviewAction('m1');
                            updateDraft(
                              { m1VisualStyle: style.id },
                              {
                                pose: 'point',
                                headline: `M1 Visual: ${style.name}`,
                                line: `${style.description} Watch the live preview stage swing with this visual style!`,
                              }
                            );
                          }}
                          className={`rounded-xl border p-2 text-left cursor-pointer transition-all ${
                            picked
                              ? 'bg-amber-400/20 border-amber-300 ring-1 ring-amber-300/60'
                              : 'bg-slate-950/90 border-slate-800 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: style.primaryColor }}
                            />
                            <span className="font-display font-black text-[10.5px] text-white truncate">
                              {style.name.split(' ')[0]}
                            </span>
                          </div>
                          <div className="text-[9.5px] font-body text-slate-400 mt-0.5 line-clamp-1">
                            {style.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom M1 Trail Color Override */}
                  <div className="mt-2 flex items-center gap-2 flex-wrap rounded-xl bg-slate-950/80 border border-slate-800 px-2.5 py-1.5">
                    <span className="text-[10px] font-num font-bold text-slate-300">
                      CUSTOM TRAIL COLOR:
                    </span>
                    <button
                      type="button"
                      onClick={() => updateDraft({ m1TrailColorOverride: undefined })}
                      className={`px-2 py-0.5 rounded text-[9.5px] font-num font-bold cursor-pointer ${
                        !draft.m1TrailColorOverride
                          ? 'bg-purple-400 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      DEFAULT
                    </button>
                    {COLOR_PRESETS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateDraft({ m1TrailColorOverride: hex })}
                        className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                          draft.m1TrailColorOverride === hex
                            ? 'border-white scale-110'
                            : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10.5px] font-num font-black uppercase tracking-wider text-cyan-300 mb-1.5">
                    2. PICK YOUR M1 COMBO STRING (ALL {ALL_M1_CATALOG.length} IN GAME)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredM1s.map((m) => {
                      const picked = draft.m1SourceId === m.charId;
                      const isOwned = isBlueprintUnlocked(wallet, m.charId);
                      const craftCost = getBlueprintCraftCost(m.charId);
                      return (
                        <div
                          key={m.charId}
                          className={`rounded-xl border p-2.5 transition-all flex flex-col justify-between gap-1.5 ${
                            picked
                              ? 'bg-cyan-500/20 border-cyan-300 ring-1 ring-cyan-300/60'
                              : isOwned
                              ? 'bg-slate-950/90 border-slate-800 hover:border-slate-600'
                              : 'bg-slate-950/60 border-slate-800/70 opacity-85'
                          }`}
                        >
                          <button
                            type="button"
                            data-testid={`pick-m1-source-${m.charId}`}
                            onClick={() => {
                              if (!isOwned) {
                                soundFx.playDoubleFail();
                                setStatusNotice({
                                  text: `${m.charName} Piece locked! Win matches or craft it (${craftCost.purpleShards}P).`,
                                  tone: 'err',
                                });
                                return;
                              }
                              soundFx.playUiClick();
                              setPreviewAction('m1');
                              updateDraft(
                                { m1SourceId: m.charId },
                                {
                                  pose: 'point',
                                  headline: `Equipped ${m.charName} M1!`,
                                  line: `${m.moveName} (${m.comboCount}-Hit · ${m.damage} DMG). Your M1 Visual Look renders right on top of this combo!`,
                                }
                              );
                            }}
                            className="text-left w-full cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="font-display font-black text-xs uppercase truncate"
                                style={{ color: m.color }}
                              >
                                {m.charName} · {m.moveName}
                              </span>
                              <span className="text-[10px] font-num font-black text-amber-300 shrink-0">
                                {m.comboCount}-HIT · {m.damage} DMG
                              </span>
                            </div>
                            <div className="text-[10.5px] font-body text-slate-300 mt-0.5 line-clamp-2">
                              {m.description}
                            </div>
                          </button>
                          {!isOwned && (
                            <button
                              type="button"
                              onClick={() => handleCraftPiece(m.charId, m.charName)}
                              className="w-full py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/50 text-[9.5px] font-num font-black text-purple-200 flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Hammer className="w-3 h-3" />
                              <span>
                                FORGE {m.charName.toUpperCase()}: {craftCost.purpleShards}P
                                {craftCost.diamondShards > 0 ? ` + ${craftCost.diamondShards}D` : ''}
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ATTACKS, ULTIMATES & LIVE ANIMATED MOVE DEMO THEATER */}
            {activeTab === 'attacks' && (
              <div className="flex flex-col h-full min-h-0 gap-2.5">
                {/* LIVE ANIMATED SHOWCASE THEATER (Pinned at top so every click shows the Ultimate!) */}
                <div className="shrink-0">
                  <MoveShowcaseCanvas
                    move={showcaseMove}
                    build={draft}
                    keyLabel={
                      showcaseMove.kind === 'ultimate'
                        ? ['C', 'V', 'B', 'N'][activeUltPicker - 1]
                        : showcaseMove.kind === 'farM1'
                        ? 'FAR J'
                        : 'U'
                    }
                  />
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2.5">
                  {/* Far M1 & Uppercut Pickers */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="text-[10.5px] font-num font-black uppercase tracking-wider text-cyan-300 mb-1.5 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />
                      <span>FAR M1 (ALL {ALL_FAR_M1_CATALOG.length})</span>
                    </div>
                    <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
                      {filteredFarM1s.map((f) => {
                        const isPicked = draft.farM1SourceId === f.charId;
                        const isOwned = isBlueprintUnlocked(wallet, f.charId);
                        return (
                          <button
                            key={f.charId}
                            type="button"
                            data-testid={`pick-farm1-${f.charId}`}
                            onClick={() => {
                              setShowcaseMove({
                                kind: 'farM1',
                                charId: f.charId,
                                charName: f.charName,
                                name: f.moveName,
                                damage: f.damage,
                                description: f.description,
                                color: f.color,
                              });
                              if (!isOwned) {
                                soundFx.playDoubleFail();
                                setStatusNotice({
                                  text: `Previewing ${f.charName} Far M1! Unlock its Piece in Vault or matches to equip.`,
                                  tone: 'err',
                                });
                                return;
                              }
                              soundFx.playUiClick();
                              updateDraft({ farM1SourceId: f.charId });
                            }}
                            className={`w-full text-left px-2 py-1 rounded-lg border text-[10.5px] font-num cursor-pointer flex items-center justify-between gap-1 ${
                              isPicked
                                ? 'bg-cyan-400/20 border-cyan-300 text-white font-bold'
                                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white'
                            }`}
                          >
                            <span className="truncate">
                              {!isOwned ? '🔒 ' : ''}
                              <span style={{ color: f.color }}>{f.charName}:</span> {f.moveName}
                            </span>
                            {isPicked && <Check className="w-3 h-3 text-cyan-300 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                    <div className="text-[10.5px] font-num font-black uppercase tracking-wider text-rose-300 mb-1.5 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" />
                      <span>UPPERCUT (ALL {ALL_UPPERCUT_CATALOG.length})</span>
                    </div>
                    <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
                      {filteredUppercuts.map((u) => {
                        const isPicked = draft.uppercutSourceId === u.charId;
                        const isOwned = isBlueprintUnlocked(wallet, u.charId);
                        return (
                          <button
                            key={u.charId}
                            type="button"
                            data-testid={`pick-uppercut-${u.charId}`}
                            onClick={() => {
                              setShowcaseMove({
                                kind: 'uppercut',
                                charId: u.charId,
                                charName: u.charName,
                                name: u.moveName,
                                damage: u.damage,
                                description: u.description,
                                color: u.color,
                              });
                              if (!isOwned) {
                                soundFx.playDoubleFail();
                                setStatusNotice({
                                  text: `Previewing ${u.charName} Uppercut! Unlock its Piece in Vault or matches to equip.`,
                                  tone: 'err',
                                });
                                return;
                              }
                              soundFx.playUiClick();
                              setPreviewAction('uppercut');
                              updateDraft({ uppercutSourceId: u.charId });
                            }}
                            className={`w-full text-left px-2 py-1 rounded-lg border text-[10.5px] font-num cursor-pointer flex items-center justify-between gap-1 ${
                              isPicked
                                ? 'bg-rose-400/20 border-rose-300 text-white font-bold'
                                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white'
                            }`}
                          >
                            <span className="truncate">
                              {!isOwned ? '🔒 ' : ''}
                              <span style={{ color: u.color }}>{u.charName}:</span> {u.moveName}
                            </span>
                            {isPicked && <Check className="w-3 h-3 text-rose-300 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 4 Ultimate Slots + Full 138-Ultimate Selector */}
                <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-[10.5px] font-num font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Swords className="w-3.5 h-3.5" />
                      <span>EQUIP &amp; PREVIEW ULTIMATES ({ALL_ULTIMATE_CATALOG.length} TOTAL)</span>
                    </div>
                    <span className="text-[10px] font-num text-slate-400">
                      Click any Ultimate below to watch its Demo &amp; equip into Slot #{activeUltPicker}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {assignedUltSlots.map((slot) => {
                      const cfg = slot.sel ? getUltimateConfigFromSelection(slot.sel) : null;
                      const src = slot.sel
                        ? ALL_PART_SOURCES.find((p) => p.id === slot.sel?.charId)
                        : null;
                      const isActive = activeUltPicker === slot.idx;
                      return (
                        <div
                          key={slot.idx}
                          onClick={() => {
                            soundFx.playUiClick();
                            setActiveUltPicker(slot.idx);
                            if (slot.sel && cfg) {
                              setShowcaseMove({
                                kind: 'ultimate',
                                charId: slot.sel.charId,
                                charName: src?.name || slot.sel.charId,
                                slot: slot.sel.slot,
                                name: cfg.name,
                                badge: cfg.badge,
                                damage: cfg.damage,
                                description: cfg.description,
                                color: src?.accentColor || '#a855f7',
                              });
                            }
                          }}
                          className={`rounded-xl border p-2 cursor-pointer transition-all ${
                            isActive
                              ? 'bg-amber-400/20 border-amber-300 ring-1 ring-amber-300/60'
                              : 'bg-slate-900/90 border-slate-800 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[9.5px] font-num font-black text-amber-300">
                            <span>
                              {slot.label} [{slot.key}]
                            </span>
                            {slot.idx >= 3 && slot.sel && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateDraft(
                                    slot.idx === 3 ? { ult3Source: undefined } : { ult4Source: undefined }
                                  );
                                }}
                                className="text-rose-300 hover:text-rose-200 cursor-pointer"
                              >
                                CLEAR
                              </button>
                            )}
                          </div>
                          <div className="text-[11px] font-display font-black text-white truncate mt-0.5">
                            {cfg ? cfg.name : 'EMPTY SLOT'}
                          </div>
                          <div className="text-[9.5px] font-num text-slate-400 truncate">
                            {src ? `From ${src.name}` : 'Click to assign'}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* All 138 Ultimates Picker */}
                  <div className="max-h-44 overflow-y-auto pr-1 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {filteredUlts.map((u) => {
                      const activeSelection = assignedUltSlots[activeUltPicker - 1]?.sel;
                      const isAssigned =
                        activeSelection?.charId === u.charId && activeSelection?.slot === u.slot;
                      const isOwned = isBlueprintUnlocked(wallet, u.charId);
                      return (
                        <button
                          key={u.key}
                          type="button"
                          data-testid={`pick-ult-${u.charId}-${u.slot}`}
                          onClick={() => {
                            // Always preview the Ultimate in the Live Demo Theater!
                            setShowcaseMove({
                              kind: 'ultimate',
                              charId: u.charId,
                              charName: u.charName,
                              slot: u.slot,
                              name: u.name,
                              badge: u.badge,
                              damage: u.damage,
                              description: u.description,
                              color: u.color,
                            });
                            if (!isOwned) {
                              soundFx.playDoubleFail();
                              setStatusNotice({
                                text: `Demoing ${u.name}! Unlock ${u.charName}'s Piece in Vault or Matches to equip it.`,
                                tone: 'err',
                              });
                              return;
                            }
                            soundFx.playUiClick();
                            const sel: UltimateSelection = { charId: u.charId, slot: u.slot };
                            const patch =
                              activeUltPicker === 1
                                ? { ult1Source: sel }
                                : activeUltPicker === 2
                                ? { ult2Source: sel }
                                : activeUltPicker === 3
                                ? { ult3Source: sel }
                                : { ult4Source: sel };
                            updateDraft(patch, {
                              pose: 'cheer',
                              headline: `Equipped Ult #${activeUltPicker}: ${u.name}!`,
                              line: `Watch the Live Ultimate Demo above! "${u.name}" deals ${u.damage} DMG—press [${assignedUltSlots[activeUltPicker - 1].key}] in battle!`,
                            });
                          }}
                          className={`rounded-xl border p-2 text-left cursor-pointer transition-all ${
                            isAssigned
                              ? 'bg-amber-400/20 border-amber-300'
                              : isOwned
                              ? 'bg-slate-900/80 border-slate-800 hover:border-purple-400/60'
                              : 'bg-slate-900/45 border-slate-800/70 opacity-85 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className="font-display font-black text-[11px] uppercase truncate flex items-center gap-1"
                              style={{ color: u.color }}
                            >
                              {!isOwned && <Lock className="w-3 h-3 text-slate-400 shrink-0" />}
                              <span>{u.name}</span>
                            </span>
                            <span className="text-[10px] font-num font-black text-amber-300 shrink-0">
                              {u.damage} DMG
                            </span>
                          </div>
                          <div className="text-[9.5px] font-num text-slate-400 truncate">
                            {u.charName} · {u.badge}
                          </div>
                        </button>
                      );
                    })}
                    </div>
                  </div>
                </div>
                </div>
              </div>
            )}

            {/* TAB 5: PIECE VAULT & DETAILED STAT REPORT */}
            {activeTab === 'vault' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-purple-400/40 bg-purple-950/25 p-2.5 flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <div className="text-[10.5px] font-num font-black uppercase text-purple-200">
                      CHAPTER 1 FIGHTER PIECE VAULT · {unlockedCount} / 39 UNLOCKED
                    </div>
                    <div className="text-[11px] font-body text-slate-300">
                      Earn Pieces automatically by winning Ranked &amp; Quick matches, or forge locked Pieces directly with Purple &amp; Diamond Shards!
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {filteredParts.map((part) => {
                    const isOwned = isBlueprintUnlocked(wallet, part.id);
                    const cost = getBlueprintCraftCost(part.id);
                    return (
                      <div
                        key={part.id}
                        className={`rounded-xl border p-2.5 flex flex-col justify-between gap-1.5 ${
                          isOwned
                            ? 'bg-emerald-950/20 border-emerald-400/40'
                            : 'bg-slate-950/90 border-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className="font-display font-black text-xs uppercase truncate"
                              style={{ color: part.color }}
                            >
                              {part.name}
                            </span>
                            {isOwned ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-300 text-[9px] font-num font-black">
                                OWNED
                              </span>
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            )}
                          </div>
                          <div className="text-[9.5px] font-body text-slate-400 mt-0.5 truncate">
                            {part.armsLabel}
                          </div>
                        </div>

                        {!isOwned && (
                          <button
                            type="button"
                            onClick={() => handleCraftPiece(part.id, part.name)}
                            className="w-full py-1 rounded-lg bg-gradient-to-r from-purple-500/30 to-sky-500/30 hover:brightness-120 border border-purple-400/50 text-[10px] font-num font-black text-white flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Hammer className="w-3 h-3" />
                            <span>
                              FORGE: {cost.purpleShards}P
                              {cost.diamondShards > 0 ? ` + ${cost.diamondShards}D` : ''}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Status Feedback & Save / Play / Train Action Bar */}
          <div className="border-t border-slate-800 pt-2.5 flex flex-col gap-2 shrink-0">
            {statusNotice && (
              <div
                data-testid="builder-status-notice"
                className={`px-3 py-1.5 rounded-xl border text-xs font-num font-bold ${
                  statusNotice.tone === 'ok'
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                    : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                }`}
              >
                {statusNotice.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                data-testid="btn-save-custom-fighter"
                onClick={() => {
                  handleSaveOnly();
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-display font-black italic text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4 text-emerald-300" />
                <span>SAVE FIGHTER</span>
              </button>

              <button
                type="button"
                data-testid="btn-save-and-play"
                onClick={() => {
                  const saved = handleSaveOnly();
                  onPlayMatch(saved.id);
                }}
                className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 hover:brightness-110 text-slate-950 font-display font-black italic text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Swords className="w-4 h-4" />
                <span>PLAY MATCH</span>
              </button>

              <button
                type="button"
                data-testid="btn-save-and-train"
                onClick={() => {
                  const saved = handleSaveOnly();
                  onTrain(saved.id);
                }}
                className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-400 hover:brightness-110 text-slate-950 font-display font-black italic text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>TRAIN IN DOJO</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
