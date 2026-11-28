import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Blocks,
  CheckCircle2,
  Coins,
  ExternalLink,
  Flame,
  Lock,
  Maximize2,
  Minimize2,
  Search,
  Settings,
  Shuffle,
  Sparkles,
  Sun,
  Swords,
  Unlock,
  Wand2,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { getFighterTheme } from './fighterTheme';
import {
  AnyFighterId,
  CustomCharacterBuild,
  isCustomCharacterId,
  resolveCustomCharacterConfig,
} from '../game/customCharacters';
import { drawCustomFighterCanvas } from '../game/customCharacterRenderer';
import { soundFx } from '../game/soundEffects';
import { getFighterMasteryProgress } from '../game/retention';
import {
  CharacterId,
  CHARACTER_LIST,
  PLAYABLE_CHARACTERS,
  CharacterConfig,
  CharacterCategory,
  getUnlockedCharacters,
  unlockCharacter,
  MAX_TRAINING_TRIALS,
  getTrainingTrialsUsed,
  getRemainingTrainingTrials,
  consumeTrainingTrial,
} from '../game/characters';
import { ArenaMapId, ARENA_MAPS, ARENA_MAP_LIST } from '../game/maps';
import { DifficultyMode, DIFFICULTIES } from '../game/ranks';
import { drawDragonHead } from '../game/dragonGraphics';
import { drawBubbleBun, drawBubblegumBubble, drawGumSword } from '../game/bubblegumGraphics';
import { drawBubblegum2Gear, drawBubblegum2StunCage } from '../game/bubblegum2Graphics';
import { drawTitanArmor } from '../game/titanGraphics';
import { drawCragGear } from '../game/cragGraphics';
import { drawMasterGear, drawKarambitBlade } from '../game/masterGraphics';
import { drawOrbitingGravityPlanet } from '../game/lightGraphics';
import { drawFlashGear } from '../game/flashGraphics';
import {
  drawSupermanCape,
  drawSupermanGear,
  drawSupermanHoverShadow,
} from '../game/supermanGraphics';
import {
  drawBigRobotCompanion,
  drawMechEngineerGear,
} from '../game/mechGraphics';
import {
  drawMeccaGear,
  drawMeccaShowcaseExtra,
} from '../game/meccaGraphics';
import {
  drawClonerGear,
  drawActiveClone,
} from '../game/clonerGraphics';
import { drawQattaraGear } from '../game/qattaraGraphics';
import { drawLightning2Gear } from '../game/lightning2Graphics';
import { drawWhite2Gear } from '../game/white2Graphics';
import { drawSpidermanGear } from '../game/spidermanGraphics';
import { drawFullTentacleManCanvas } from '../game/tentacleGraphics';
import { drawFullTentacleMan2Canvas } from '../game/tentacle2Graphics';
import { BOXER_SCALE, drawBoxerGear } from '../game/boxerGraphics';
import { WARRIOR_SCALE, drawWarriorGear } from '../game/warriorGraphics';
import { WARRIOR2_SCALE, WARRIOR2_LINE_WIDTH, drawWarrior2Gear } from '../game/warrior2Graphics';
import { AIMBOT_SCALE, drawAimbotGear } from '../game/aimbotGraphics';
import { GUNGIRL_SCALE, drawGunGirlGear } from '../game/gunGirlGraphics';
import {
  MONKEYKING_SCALE,
  drawMonkeyKingGear,
  drawRuyiJinguBang,
  computeMonkeyHandCatchReachPose,
} from '../game/monkeyKingGraphics';
import {
  drawFullMonkeyKing2Canvas,
} from '../game/monkeyKing2Graphics';
import { drawFullLegoManCanvas } from '../game/legoManGraphics';
import { drawFullLegoMan2Canvas } from '../game/legoMan2Graphics';
import { drawFullLegoMan3Canvas } from '../game/legoMan3Graphics';
import { drawFullGangsterCanvas } from '../game/gangsterGraphics';
import {
  GalaxySkinId,
  GALAXY_SKINS,
  getSavedGalaxySkin,
  saveGalaxySkin,
  drawFullGalaxyManCanvas,
} from '../game/galaxyManGraphics';
import { drawFullElementalCanvas } from '../game/elementalGraphics';
import {
  NOVA_SCALE,
  computeNovaHoverY,
  drawNovaHoverShadow,
  drawFullNovaCanvas,
} from '../game/novaGraphics';
import {
  WATERBOY_SCALE,
  drawFullWaterBoyCanvas,
} from '../game/waterBoyGraphics';
import {
  NARUTO_SCALE,
  drawFullNarutoCanvas,
} from '../game/narutoGraphics';
import {
  NARUTO_RAGE1_SCALE,
  drawFullNarutoRage1Canvas,
} from '../game/narutoRage1Graphics';
import {
  NARUTOKURAMA_SCALE,
  NarutoKuramaStage,
  drawFullNarutoKuramaCanvas,
} from '../game/narutoKuramaGraphics';
import {
  BEACHDUDE_SCALE,
  drawFullBeachDudeCanvas,
} from '../game/beachDudeGraphics';
import {
  LEGOSPEED_SCALE,
  drawFullLegoManSpeedCanvas,
} from '../game/legoSpeedGraphics';
import { isSummerWindActive, SUMMER_WIND_EVENT } from '../game/summerWindEvent';
import { isLegoUniverseLive, LEGO_EVENT_SEASON_LABEL } from '../game/legoUniverseEvent';
import { SummerWindBackdrop } from './SummerWindBackdrop';
import { DopamineBurst } from './DopamineBurst';
import { Dragon2SvgPreview } from './Dragon2SvgPreview';

interface CharacterSelectScreenProps {
  initialCharacterId: AnyFighterId;
  customBuilds?: CustomCharacterBuild[];
  onOpenBuilder?: () => void;
  matchType: 'ranked' | 'quick' | 'training';
  selectedMapId?: ArenaMapId;
  onTrainingMapChange?: (mapId: ArenaMapId) => void;
  opponentName?: string;
  opponentRank?: string;
  difficulty?: DifficultyMode;
  userCoins?: number;
  fighterMasteryXp?: Record<string, number>;
  selectedGalaxySkin?: GalaxySkinId;
  onGalaxySkinChange?: (skin: GalaxySkinId) => void;
  onCoinsChange?: (newCoins: number) => void;
  onConfirm: (characterId: AnyFighterId) => void;
  onBack: () => void;
  onOpenSettings?: () => void;
  rightDeadZonePx?: number;
  isNarrowSafeArea?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  isInIframe?: boolean;
}

const CATEGORIES: { id: CharacterCategory; label: string; desc: string }[] = [
  { id: 'all', label: 'ALL FIGHTERS', desc: 'Complete Roster' },
  { id: 'elemental', label: 'ELEMENTAL', desc: 'Lightning, Fire & Magic' },
  { id: 'brawlers', label: 'BRAWLERS', desc: 'Hand-to-Hand Martial Arts' },
  { id: 'tech', label: 'TECH & GUNS', desc: 'Ranged & Sci-Fi Tech' },
];

export const CharacterSelectScreen: React.FC<CharacterSelectScreenProps> = ({
  initialCharacterId,
  customBuilds = [],
  onOpenBuilder,
  matchType,
  selectedMapId = 'classic',
  onTrainingMapChange,
  opponentName = 'Opponent',
  opponentRank,
  difficulty = 'medium',
  userCoins = 0,
  fighterMasteryXp,
  selectedGalaxySkin: selectedGalaxySkinProp,
  onGalaxySkinChange,
  onCoinsChange,
  onConfirm,
  onBack,
  onOpenSettings,
  rightDeadZonePx = 0,
  isNarrowSafeArea = false,
  isFullscreen = false,
  onToggleFullscreen,
  isInIframe = false,
}) => {
  const [selectedId, setSelectedId] = useState<AnyFighterId>(initialCharacterId);
  const [activeCategory, setActiveCategory] = useState<CharacterCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [unlockNotice, setUnlockNotice] = useState<string | null>(null);
  const [unlockSuccessNotice, setUnlockSuccessNotice] = useState<string | null>(null);
  const [unlockBurstKey, setUnlockBurstKey] = useState<number>(0);
  const [unlockedList, setUnlockedList] = useState<string[]>(() => getUnlockedCharacters());
  const [trainingTrialsUsed, setTrainingTrialsUsed] = useState<Record<string, number>>(() => getTrainingTrialsUsed());
  const [currentCoins, setCurrentCoins] = useState<number>(userCoins);
  const [galaxySkin, setGalaxySkin] = useState<GalaxySkinId>(
    () => selectedGalaxySkinProp ?? getSavedGalaxySkin()
  );

  useEffect(() => {
    if (selectedGalaxySkinProp) {
      setGalaxySkin(selectedGalaxySkinProp);
    }
  }, [selectedGalaxySkinProp]);

  const handleSelectGalaxySkin = (skin: GalaxySkinId) => {
    setGalaxySkin(skin);
    saveGalaxySkin(skin);
    onGalaxySkinChange?.(skin);
  };

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedCustomBuild = isCustomCharacterId(selectedId)
    ? customBuilds.find((b) => b.id === selectedId) || null
    : null;
  const selectedChar: CharacterConfig = selectedCustomBuild
    ? (resolveCustomCharacterConfig(selectedCustomBuild) as unknown as CharacterConfig)
    : PLAYABLE_CHARACTERS[selectedId as CharacterId] || PLAYABLE_CHARACTERS.white;

  useEffect(() => {
    setCurrentCoins(userCoins);
  }, [userCoins]);

  useEffect(() => {
    setUnlockNotice(null);
    setUnlockSuccessNotice(null);
  }, [selectedId]);

  const matchesCategory = (char: CharacterConfig, cat: CharacterCategory) => {
    if (cat === 'all') return true;
    if (cat === 'elemental') return char.category === 'elemental';
    if (cat === 'brawlers') return char.category === 'brawlers' || char.category === 'martial';
    if (cat === 'tech') return char.category === 'tech';
    return true;
  };

  // Filter roster based on category tab and quick search
  const q = searchQuery.trim().toLowerCase();
  const filteredList = CHARACTER_LIST.filter((char) => {
    if (!matchesCategory(char, activeCategory)) return false;
    if (!q) return true;
    return (
      char.name.toLowerCase().includes(q) ||
      char.title.toLowerCase().includes(q) ||
      char.tagline.toLowerCase().includes(q) ||
      char.category.toLowerCase().includes(q)
    );
  });

  const handleUnlock = (char: CharacterConfig) => {
    if (currentCoins < char.price) {
      soundFx.playDoubleFail();
      setUnlockSuccessNotice(null);
      setUnlockNotice(`Need ${(char.price - currentCoins).toLocaleString()} more Coins to unlock ${char.name}. Win matches or crack Mystery Crates!`);
      return;
    }
    const newCoins = currentCoins - char.price;
    setCurrentCoins(newCoins);
    if (onCoinsChange) onCoinsChange(newCoins);
    const updatedUnlocked = unlockCharacter(char.id);
    setUnlockedList(updatedUnlocked);
    setUnlockNotice(null);
    setUnlockSuccessNotice(`UNLOCKED ${char.name.toUpperCase()}! READY FOR COMBAT!`);
    setUnlockBurstKey((k) => k + 1);
    soundFx.playCharacterUnlock();
  };

  const handlePickRandom = () => {
    const pool = filteredList.filter(
      (c) =>
        unlockedList.includes(c.id) ||
        c.isFree ||
        (matchType === 'training' && getRemainingTrainingTrials(c.id, trainingTrialsUsed) > 0)
    );
    const source = pool.length > 0 ? pool : filteredList;
    if (source.length === 0) return;
    const candidates = source.length > 1 ? source.filter((c) => c.id !== selectedId) : source;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (pick) setSelectedId(pick.id);
  };

  // Animated live preview on canvas (skipped when Drag On 2 renders its live SVG dragon)
  useEffect(() => {
    if (selectedChar.id === 'dragon2') return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    let animId: number;

    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const centerX = w / 2;
      const centerY = h / 2 + 35;

      // Glow podium (Warrior, Warrior 2 & Gun Girl use subtle matte slate floor shadow with zero neon glow)
      const glowColor =
        selectedChar.id === 'warrior' || selectedChar.id === 'warrior2' || selectedChar.id === 'gungirl'
          ? 'rgba(71, 85, 105, 0.35)'
          : selectedChar.id === 'aimbot'
          ? 'rgba(34, 211, 238, 0.54)'
          : selectedChar.id === 'monkeyking'
          ? 'rgba(245, 158, 11, 0.52)'
          : selectedChar.id === 'monkeyking2'
          ? 'rgba(250, 204, 21, 0.64)'
          : selectedChar.id === 'gangster'
          ? 'rgba(245, 158, 11, 0.56)'
          : selectedChar.id === 'legomanspeed'
          ? 'rgba(245, 205, 47, 0.62)'
          : selectedChar.id === 'legoman3'
          ? 'rgba(250, 204, 21, 0.58)'
          : selectedChar.id === 'legoman2'
          ? 'rgba(220, 38, 38, 0.54)'
          : selectedChar.id === 'legoman'
          ? 'rgba(250, 204, 21, 0.5)'
          : selectedChar.id === 'galaxyman'
          ? galaxySkin === 'crimson_eclipse'
            ? 'rgba(251, 113, 133, 0.55)'
            : 'rgba(56, 189, 248, 0.55)'
          : selectedChar.id === 'elemental'
          ? 'rgba(245, 158, 11, 0.54)'
          : selectedChar.id === 'nova'
          ? 'rgba(253, 224, 71, 0.56)'
          : selectedChar.id === 'beachdude'
          ? 'rgba(6, 182, 212, 0.62)'
          : selectedChar.id === 'waterboy'
          ? 'rgba(14, 165, 233, 0.56)'
          : selectedChar.id === 'naruto'
          ? 'rgba(249, 115, 22, 0.56)'
          : selectedChar.id === 'narutorage1'
          ? 'rgba(239, 68, 68, 0.58)'
          : selectedChar.id === 'narutokurama'
          ? 'rgba(250, 204, 21, 0.62)'
          : selectedChar.id === 'boxer'
          ? 'rgba(239, 68, 68, 0.52)'
          : selectedChar.id === 'tentacle'
          ? 'rgba(16, 185, 129, 0.52)'
          : selectedChar.id === 'tentacle2'
          ? 'rgba(220, 38, 38, 0.54)'
          : selectedChar.id === 'spiderman'
          ? 'rgba(239, 68, 68, 0.5)'
          : selectedChar.id === 'white2'
          ? 'rgba(251, 191, 36, 0.5)'
          : selectedChar.id === 'qattara'
          ? 'rgba(244, 63, 94, 0.46)'
          : selectedChar.id === 'cloner'
          ? 'rgba(16, 185, 129, 0.48)'
          : selectedChar.id === 'mech'
          ? 'rgba(249, 115, 22, 0.45)'
          : selectedChar.id === 'mecca'
          ? 'rgba(34, 211, 238, 0.5)'
          : selectedChar.id === 'superman'
          ? 'rgba(37, 99, 235, 0.45)'
          : selectedChar.id === 'crag'
          ? 'rgba(34, 211, 238, 0.45)'
          : selectedChar.id === 'titan'
          ? 'rgba(245, 158, 11, 0.45)'
          : selectedChar.id === 'bubblegum'
          ? 'rgba(236, 72, 153, 0.45)'
          : selectedChar.id === 'dragon'
          ? 'rgba(239, 68, 68, 0.4)'
          : selectedChar.id === 'lightning2'
          ? 'rgba(56, 189, 248, 0.52)'
          : selectedChar.id === 'lightning'
          ? 'rgba(250, 204, 21, 0.42)'
          : 'rgba(245, 158, 11, 0.3)';
      ctx.fillStyle = glowColor;
      ctx.beginPath();
      const podiumShift = selectedChar.id === 'crag' ? 70 : selectedChar.id === 'tentacle' || selectedChar.id === 'tentacle2' ? 76 : selectedChar.id === 'monkeyking2' ? 46 : selectedChar.id === 'elemental' ? 70 : selectedChar.id === 'nova' || selectedChar.id === 'waterboy' || selectedChar.id === 'beachdude' || selectedChar.id === 'naruto' || selectedChar.id === 'narutorage1' || selectedChar.id === 'narutokurama' ? 70 : selectedChar.id === 'galaxyman' ? 72 : selectedChar.id === 'legoman' || selectedChar.id === 'legoman2' || selectedChar.id === 'legoman3' || selectedChar.id === 'legomanspeed' || selectedChar.id === 'gangster' ? 70 : selectedChar.id === 'titan' ? 68 : selectedChar.id === 'lightning2' || selectedChar.id === 'boxer' ? 64 : selectedChar.id === 'warrior2' ? 72 : selectedChar.id === 'warrior' || selectedChar.id === 'aimbot' || selectedChar.id === 'gungirl' || selectedChar.id === 'monkeyking' ? 66 : 58;
      const podiumRx = selectedChar.id === 'crag' || selectedChar.id === 'tentacle' || selectedChar.id === 'tentacle2' ? 84 : selectedChar.id === 'titan' || selectedChar.id === 'warrior2' ? 76 : selectedChar.id === 'galaxyman' ? 74 : selectedChar.id === 'elemental' || selectedChar.id === 'nova' || selectedChar.id === 'waterboy' || selectedChar.id === 'beachdude' || selectedChar.id === 'legomanspeed' || selectedChar.id === 'naruto' || selectedChar.id === 'narutorage1' || selectedChar.id === 'narutokurama' || selectedChar.id === 'monkeyking2' ? 72 : selectedChar.id === 'lightning2' || selectedChar.id === 'boxer' ? 70 : selectedChar.id === 'legoman' || selectedChar.id === 'legoman2' || selectedChar.id === 'legoman3' || selectedChar.id === 'gangster' ? 68 : selectedChar.id === 'warrior' || selectedChar.id === 'aimbot' || selectedChar.id === 'gungirl' || selectedChar.id === 'monkeyking' ? 64 : 58;
      ctx.ellipse(centerX, centerY + podiumShift, podiumRx, selectedChar.id === 'monkeyking2' ? 11 : (selectedChar.id === 'titan' || selectedChar.id === 'crag' || selectedChar.id === 'tentacle' || selectedChar.id === 'tentacle2' || selectedChar.id === 'elemental' || selectedChar.id === 'nova' || selectedChar.id === 'waterboy' || selectedChar.id === 'beachdude' || selectedChar.id === 'legomanspeed' || selectedChar.id === 'naruto' || selectedChar.id === 'narutorage1' || selectedChar.id === 'narutokurama' || selectedChar.id === 'warrior2') ? 18 : 15, 0, 0, Math.PI * 2);
      ctx.fill();

      if (selectedCustomBuild) {
        const cycle = frame % 160;
        const previewState = cycle >= 60 && cycle < 96 ? 'attack' : cycle >= 110 && cycle < 138 ? 'uppercut' : 'idle';
        const swing = previewState === 'attack' ? Math.sin(cycle * 0.45) * 32 : 0;
        ctx.save();
        ctx.translate(centerX, centerY + 58 - 58 * selectedCustomBuild.scaleMultiplier);
        ctx.scale(0.88 * selectedCustomBuild.scaleMultiplier, 0.88 * selectedCustomBuild.scaleMultiplier);
        drawCustomFighterCanvas(
          ctx,
          selectedCustomBuild,
          frame,
          previewState,
          {
            head: Math.sin(frame * 0.08) * 2,
            body: previewState === 'attack' ? 14 : Math.sin(frame * 0.08) * 2 + 4,
            lArm: [-35, -80],
            rArm: previewState === 'attack' ? [85 + swing, -8] : previewState === 'uppercut' ? [142, -14] : [30, -86],
            lLeg: [-20, 15],
            rLeg: [24, 10],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'legomanspeed') {
        const cycle = frame % 220;
        const previewState =
          cycle < 40
            ? 'idle'
            : cycle < 78
            ? 'run'
            : cycle < 102
            ? 'punch_1'
            : cycle < 126
            ? 'punch_3'
            : cycle < 152
            ? 'punch_5'
            : cycle < 180
            ? 'uppercut'
            : 'legospeed_ult1_cannon';
        const stateFrame =
          previewState === 'run'
            ? cycle - 40
            : previewState === 'punch_1'
            ? cycle - 78
            : previewState === 'punch_3'
            ? cycle - 102
            : previewState === 'punch_5'
            ? cycle - 126
            : previewState === 'uppercut'
            ? cycle - 152
            : previewState === 'legospeed_ult1_cannon'
            ? cycle - 180
            : frame;
        ctx.save();
        ctx.translate(centerX, centerY + 68);
        ctx.scale(0.86 * LEGOSPEED_SCALE, 0.86 * LEGOSPEED_SCALE);
        drawFullLegoManSpeedCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: 0,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'beachdude') {
        const cycle = frame % 210;
        const previewState =
          cycle < 45
            ? 'idle'
            : cycle < 88
            ? 'run'
            : cycle < 112
            ? 'punch_1'
            : cycle < 138
            ? 'punch_4'
            : cycle < 166
            ? 'uppercut'
            : 'beachdude_ult1_barrel';
        const stateFrame =
          previewState === 'run'
            ? cycle - 45
            : previewState === 'punch_1'
            ? cycle - 88
            : previewState === 'punch_4'
            ? cycle - 112
            : previewState === 'uppercut'
            ? cycle - 138
            : previewState === 'beachdude_ult1_barrel'
            ? cycle - 166
            : frame;
        ctx.save();
        ctx.translate(centerX, centerY + 68);
        ctx.scale(0.84 * BEACHDUDE_SCALE, 0.84 * BEACHDUDE_SCALE);
        drawFullBeachDudeCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: 0,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'tentacle') {
        ctx.save();
        ctx.translate(centerX - 4, centerY + 72);
        ctx.scale(0.84, 0.84);
        drawFullTentacleManCanvas(
          ctx,
          frame,
          'idle',
          {
            head: 0,
            body: Math.sin(frame * 0.06) * 2.5,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'tentacle2') {
        const cycle = frame % 210;
        const previewState =
          cycle >= 25 && cycle < 48
            ? 'punch_1'
            : cycle >= 48 && cycle < 72
            ? 'punch_2'
            : cycle >= 72 && cycle < 98
            ? 'punch_3'
            : cycle >= 98 && cycle < 126
            ? 'punch_4'
            : cycle >= 126 && cycle < 154
            ? 'punch_5'
            : cycle >= 154 && cycle < 180
            ? 'uppercut'
            : cycle >= 180
            ? 'tentacle2_ult1_billy_bounce'
            : 'idle';
        const stateFrame =
          previewState === 'punch_1'
            ? cycle - 25
            : previewState === 'punch_2'
            ? cycle - 48
            : previewState === 'punch_3'
            ? cycle - 72
            : previewState === 'punch_4'
            ? cycle - 98
            : previewState === 'punch_5'
            ? cycle - 126
            : previewState === 'uppercut'
            ? cycle - 154
            : previewState === 'tentacle2_ult1_billy_bounce'
            ? cycle - 180
            : frame;
        const previewLock = cycle >= 145 && cycle < 195;
        ctx.save();
        ctx.translate(centerX - 4, centerY + 72);
        ctx.scale(0.84, 0.84);
        drawFullTentacleMan2Canvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: Math.sin(frame * 0.06) * 2.5,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false,
          0.18,
          true,
          null,
          {
            cooldownFrames: previewLock ? 12 : 210 - (cycle % 210),
            lockTargetX: 0,
            lockTargetY: 0,
            phase: previewLock ? 'locking' : 'charging',
            salvoCount: 2,
            hatchOpen: previewLock ? 1 : 0.25,
          }
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'legoman') {
        const cycle = frame % 156;
        const previewState =
          cycle >= 20 && cycle < 46
            ? 'punch_1'
            : cycle >= 46 && cycle < 78
            ? 'punch_3'
            : cycle >= 78 && cycle < 116
            ? 'punch_4'
            : cycle >= 116 && cycle < 148
            ? 'uppercut'
            : 'idle';
        const stateFrame =
          previewState === 'punch_1'
            ? cycle - 20
            : previewState === 'punch_3'
            ? cycle - 46
            : previewState === 'punch_4'
            ? cycle - 78
            : previewState === 'uppercut'
            ? cycle - 116
            : frame;
        ctx.save();
        ctx.translate(centerX - 4, centerY + 68);
        ctx.scale(0.92, 0.92);
        drawFullLegoManCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: Math.sin(frame * 0.05) * 2,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'legoman2') {
        const cycle = frame % 168;
        const previewState =
          cycle >= 22 && cycle < 44
            ? 'punch_1'
            : cycle >= 44 && cycle < 70
            ? 'punch_3'
            : cycle >= 70 && cycle < 102
            ? 'punch_4'
            : cycle >= 102 && cycle < 130
            ? 'uppercut'
            : cycle >= 130 && cycle < 150
            ? 'hit'
            : 'idle';
        const stateFrame =
          previewState === 'punch_1'
            ? cycle - 22
            : previewState === 'punch_3'
            ? cycle - 44
            : previewState === 'punch_4'
            ? cycle - 70
            : previewState === 'uppercut'
            ? cycle - 102
            : previewState === 'hit'
            ? cycle - 130
            : frame;
        ctx.save();
        ctx.translate(centerX - 4, centerY + 72);
        ctx.scale(0.86, 0.86);
        drawFullLegoMan2Canvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: Math.sin(frame * 0.06) * 2,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'gangster') {
        const cycle = frame % 250;
        const previewState =
          cycle >= 120 && cycle < 142
            ? 'punch_1'
            : cycle >= 142 && cycle < 166
            ? 'punch_2'
            : cycle >= 166 && cycle < 192
            ? 'punch_4'
            : cycle >= 192 && cycle < 218
            ? 'uppercut'
            : cycle >= 218 && cycle < 236
            ? 'far_m1_gangster'
            : 'idle';
        const stateFrame =
          previewState === 'punch_1'
            ? cycle - 120
            : previewState === 'punch_2'
            ? cycle - 142
            : previewState === 'punch_4'
            ? cycle - 166
            : previewState === 'uppercut'
            ? cycle - 192
            : previewState === 'far_m1_gangster'
            ? cycle - 218
            : frame;
        ctx.save();
        ctx.translate(centerX - 4, centerY + 70);
        ctx.scale(0.92, 0.92);
        drawFullGangsterCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: Math.sin(frame * 0.06) * 1.8,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'legoman3') {
        const cycle = frame % 240;
        const previewState =
          cycle >= 96 && cycle < 118
            ? 'punch_1'
            : cycle >= 118 && cycle < 140
            ? 'punch_2'
            : cycle >= 140 && cycle < 164
            ? 'punch_3'
            : cycle >= 164 && cycle < 192
            ? 'punch_4'
            : cycle >= 192 && cycle < 218
            ? 'uppercut'
            : cycle >= 218
            ? 'hit'
            : 'idle';
        const stateFrame =
          previewState === 'punch_1'
            ? cycle - 96
            : previewState === 'punch_2'
            ? cycle - 118
            : previewState === 'punch_3'
            ? cycle - 140
            : previewState === 'punch_4'
            ? cycle - 164
            : previewState === 'uppercut'
            ? cycle - 192
            : previewState === 'hit'
            ? cycle - 218
            : frame;
        ctx.save();
        ctx.translate(centerX - 4, centerY + 70);
        ctx.scale(0.88, 0.88);
        drawFullLegoMan3Canvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: Math.sin(frame * 0.06) * 2.2,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'galaxyman') {
        const cycle = frame % 160;
        const previewState =
          cycle >= 20 && cycle < 44
            ? 'punch_1'
            : cycle >= 44 && cycle < 72
            ? 'punch_3'
            : cycle >= 72 && cycle < 108
            ? 'punch_5'
            : cycle >= 108 && cycle < 144
            ? 'uppercut'
            : 'idle';
        const stateFrame =
          previewState === 'punch_1'
            ? cycle - 20
            : previewState === 'punch_3'
            ? cycle - 44
            : previewState === 'punch_5'
            ? cycle - 72
            : previewState === 'uppercut'
            ? cycle - 108
            : frame;
        ctx.save();
        ctx.translate(centerX - 4, centerY + 70);
        ctx.scale(0.92, 0.92);
        drawFullGalaxyManCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: Math.sin(frame * 0.05) * 2,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          galaxySkin,
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'elemental') {
        const cycle = frame % 168;
        const previewState =
          cycle >= 18 && cycle < 44
            ? 'punch_1'
            : cycle >= 44 && cycle < 74
            ? 'punch_3'
            : cycle >= 74 && cycle < 108
            ? 'punch_4'
            : cycle >= 108 && cycle < 136
            ? 'uppercut'
            : cycle >= 136
            ? 'elemental_ult3_outer_earth'
            : 'idle';
        const stateFrame =
          previewState === 'punch_1'
            ? cycle - 18
            : previewState === 'punch_3'
            ? cycle - 44
            : previewState === 'punch_4'
            ? cycle - 74
            : previewState === 'uppercut'
            ? cycle - 108
            : previewState === 'elemental_ult3_outer_earth'
            ? cycle - 136
            : frame;
        ctx.save();
        ctx.translate(centerX - 4, centerY + 68);
        ctx.scale(0.86, 0.86);
        drawFullElementalCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: Math.sin(frame * 0.05) * 2,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'nova') {
        const cycle = frame % 210;
        const previewState =
          cycle < 45
            ? 'idle'
            : cycle < 78
            ? 'run'
            : cycle < 98
            ? 'punch_1'
            : cycle < 118
            ? 'punch_4'
            : cycle < 142
            ? 'punch_5'
            : cycle < 168
            ? 'uppercut'
            : 'nova_ult2_laser';
        const stateFrame =
          previewState === 'run'
            ? cycle - 45
            : previewState === 'punch_1'
            ? cycle - 78
            : previewState === 'punch_4'
            ? cycle - 98
            : previewState === 'punch_5'
            ? cycle - 118
            : previewState === 'uppercut'
            ? cycle - 142
            : previewState === 'nova_ult2_laser'
            ? cycle - 168
            : frame;
        const { hoverOffset } = computeNovaHoverY(0, frame, previewState);
        drawNovaHoverShadow(
          ctx,
          centerX,
          centerY + 68,
          hoverOffset,
          frame,
          previewState.startsWith('nova_'),
          false
        );
        ctx.save();
        ctx.translate(centerX, centerY + 68 - hoverOffset * 0.42);
        ctx.scale(0.84 * NOVA_SCALE, 0.84 * NOVA_SCALE);
        drawFullNovaCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: 0,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'waterboy') {
        const cycle = frame % 210;
        const previewState =
          cycle < 45
            ? 'idle'
            : cycle < 78
            ? 'run'
            : cycle < 98
            ? 'punch_1'
            : cycle < 118
            ? 'punch_4'
            : cycle < 142
            ? 'punch_5'
            : cycle < 168
            ? 'uppercut'
            : 'waterboy_ult1_wave';
        const stateFrame =
          previewState === 'run'
            ? cycle - 45
            : previewState === 'punch_1'
            ? cycle - 78
            : previewState === 'punch_4'
            ? cycle - 98
            : previewState === 'punch_5'
            ? cycle - 118
            : previewState === 'uppercut'
            ? cycle - 142
            : previewState === 'waterboy_ult1_wave'
            ? cycle - 168
            : frame;
        ctx.save();
        ctx.translate(centerX, centerY + 68);
        ctx.scale(0.84 * WATERBOY_SCALE, 0.84 * WATERBOY_SCALE);
        drawFullWaterBoyCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: 0,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'naruto') {
        const cycle = frame % 240;
        const previewState =
          cycle < 45
            ? 'idle'
            : cycle < 82
            ? 'run'
            : cycle < 110
            ? 'punch_1'
            : cycle < 146
            ? 'punch_5'
            : cycle < 192
            ? 'naruto_ult3_rasenshuriken'
            : 'naruto_ult4_kurama';
        const stateFrame =
          previewState === 'run'
            ? cycle - 45
            : previewState === 'punch_1'
            ? cycle - 82
            : previewState === 'punch_5'
            ? cycle - 110
            : previewState === 'naruto_ult3_rasenshuriken'
            ? cycle - 146
            : previewState === 'naruto_ult4_kurama'
            ? cycle - 192
            : frame;
        ctx.save();
        ctx.translate(centerX, centerY + 68);
        ctx.scale(0.84 * NARUTO_SCALE, 0.84 * NARUTO_SCALE);
        drawFullNarutoCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: 0,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'narutorage1') {
        const cycle = frame % 250;
        const previewState =
          cycle < 35
            ? 'idle'
            : cycle < 105
            ? 'run'
            : cycle < 135
            ? 'punch_3'
            : cycle < 168
            ? 'narutorage1_roar'
            : cycle < 208
            ? 'narutorage1_ult1_vermilion'
            : 'narutorage1_ult4_rampage';
        const stateFrame =
          previewState === 'run'
            ? cycle - 35
            : previewState === 'punch_3'
            ? cycle - 105
            : previewState === 'narutorage1_roar'
            ? cycle - 135
            : previewState === 'narutorage1_ult1_vermilion'
            ? cycle - 168
            : previewState === 'narutorage1_ult4_rampage'
            ? cycle - 208
            : frame;
        ctx.save();
        ctx.translate(centerX, centerY + 68);
        ctx.scale(0.82 * NARUTO_RAGE1_SCALE, 0.82 * NARUTO_RAGE1_SCALE);
        drawFullNarutoRage1Canvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: 0,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'narutokurama') {
        const cycle = frame % 280;
        const previewState =
          cycle < 45
            ? 'idle'
            : cycle < 105
            ? 'run'
            : cycle < 140
            ? 'punch_4'
            : cycle < 178
            ? 'narutokurama_roar'
            : cycle < 226
            ? 'narutokurama_ult4_colossus'
            : 'narutokurama_ult8_ashura';
        const previewStage: NarutoKuramaStage =
          cycle < 75 ? 1 : cycle < 150 ? 2 : cycle < 220 ? 3 : 4;
        const stateFrame =
          previewState === 'run'
            ? cycle - 45
            : previewState === 'punch_4'
            ? cycle - 105
            : previewState === 'narutokurama_roar'
            ? cycle - 140
            : previewState === 'narutokurama_ult4_colossus'
            ? cycle - 178
            : previewState === 'narutokurama_ult8_ashura'
            ? cycle - 226
            : frame;
        ctx.save();
        ctx.translate(centerX, centerY + 68);
        ctx.scale(0.80 * NARUTOKURAMA_SCALE, 0.80 * NARUTOKURAMA_SCALE);
        drawFullNarutoKuramaCanvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: 0,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false,
          previewStage
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      if (selectedChar.id === 'monkeyking2') {
        const cycle = frame % 260;
        const previewState =
          cycle < 40
            ? 'idle'
            : cycle < 82
            ? 'punch_3'
            : cycle < 122
            ? 'punch_5'
            : cycle < 164
            ? 'monkeyking2_transform'
            : cycle < 212
            ? 'idle'
            : 'monkeyking2_ult4_nirvana';
        const isTransformedPreview = cycle >= 145;
        const stateFrame =
          previewState === 'punch_3'
            ? cycle - 40
            : previewState === 'punch_5'
            ? cycle - 82
            : previewState === 'monkeyking2_transform'
            ? cycle - 122
            : previewState === 'monkeyking2_ult4_nirvana'
            ? cycle - 212
            : frame;
        ctx.save();
        ctx.translate(centerX, centerY + 46);
        ctx.scale(0.84, 0.84);
        drawFullMonkeyKing2Canvas(
          ctx,
          stateFrame,
          previewState,
          {
            head: 0,
            body: 0,
            lArm: [0, 0],
            rArm: [0, 0],
            lLeg: [0, 0],
            rLeg: [0, 0],
          },
          false,
          isTransformedPreview
        );
        ctx.restore();
        animId = requestAnimationFrame(render);
        return;
      }

      // Breathing / Levitation stance animation
      const breath = Math.sin(frame * 0.08) * 3;
      const armSwing = Math.cos(frame * 0.08) * 0.15;
      const isSupesPreview = selectedChar.id === 'superman';
      const supesHover = isSupesPreview ? 20 + Math.sin(frame * 0.09) * 5 : 0;

      if (isSupesPreview) {
        drawSupermanHoverShadow(ctx, centerX, centerY + 58 - 72, supesHover, frame, false);
      }

      // Draw Goliath MK-IV Big Robot behind Forge in preview
      if (selectedChar.id === 'mech') {
        drawBigRobotCompanion(ctx, centerX - 36, centerY + 54, 1, 'idle', frame, 0.72, false);
      }

      // Draw flanking autonomous Holo-Clone behind Cloner in preview
      if (selectedChar.id === 'cloner') {
        drawActiveClone(
          ctx,
          {
            id: 99,
            ownerIsPlayer: true,
            x: centerX - 38,
            y: centerY + 46,
            vx: 0,
            vy: 0,
            dir: 1,
            state: frame % 90 < 30 ? 'attack' : 'chase',
            animFrame: frame,
            life: 100,
            maxLife: 100,
            attackCooldown: 0,
            tint: '#22d3ee',
          },
          false
        );
      }

      ctx.save();
      ctx.translate(
        centerX + (selectedChar.id === 'mech' ? 22 : selectedChar.id === 'cloner' ? 18 : 0),
        centerY + (isSupesPreview ? -supesHover : breath) + (selectedChar.id === 'crag' ? -18 : selectedChar.id === 'titan' ? -15 : selectedChar.id === 'lightning2' || selectedChar.id === 'boxer' ? -10 : selectedChar.id === 'warrior2' ? -2 : selectedChar.id === 'warrior' || selectedChar.id === 'aimbot' || selectedChar.id === 'gungirl' || selectedChar.id === 'monkeyking' ? -6 : 0)
      );
      if (selectedChar.id === 'crag') {
        ctx.scale(1.5, 1.5);
      } else if (selectedChar.id === 'titan') {
        ctx.scale(1.4, 1.4);
      } else if (selectedChar.id === 'lightning2') {
        ctx.scale(1.24, 1.24);
      } else if (selectedChar.id === 'boxer') {
        ctx.scale(BOXER_SCALE, BOXER_SCALE);
      } else if (selectedChar.id === 'warrior2') {
        ctx.scale(WARRIOR2_SCALE * 0.9, WARRIOR2_SCALE * 0.9);
      } else if (selectedChar.id === 'warrior') {
        ctx.scale(WARRIOR_SCALE, WARRIOR_SCALE);
      } else if (selectedChar.id === 'aimbot') {
        ctx.scale(AIMBOT_SCALE, AIMBOT_SCALE);
      } else if (selectedChar.id === 'gungirl') {
        ctx.scale(GUNGIRL_SCALE, GUNGIRL_SCALE);
      } else if (selectedChar.id === 'monkeyking') {
        ctx.scale(MONKEYKING_SCALE, MONKEYKING_SCALE);
      }

      // Billowing cape renders behind Superman's skeleton
      if (isSupesPreview) {
        drawSupermanCape(ctx, 0, -45, { body: 0 }, 'idle', frame, false);
      }

      // Draw stickman
      if (selectedChar.id === 'warrior2') {
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
      }
      ctx.strokeStyle = selectedChar.color;
      ctx.lineWidth = selectedChar.id === 'warrior2' ? WARRIOR2_LINE_WIDTH : selectedChar.id === 'crag' ? 14 : selectedChar.id === 'titan' ? 12 : selectedChar.id === 'boxer' || selectedChar.id === 'warrior' || selectedChar.id === 'aimbot' ? 10 : selectedChar.id === 'gungirl' || selectedChar.id === 'monkeyking' ? 9 : 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const isWarriorPreview = selectedChar.id === 'warrior';
      const isWarrior2Preview = selectedChar.id === 'warrior2';
      const isAimbotPreview = selectedChar.id === 'aimbot';
      const isGunGirlPreview = selectedChar.id === 'gungirl';
      const isMonkeyKingPreview = selectedChar.id === 'monkeyking';
      const isPosePreview = isWarriorPreview || isWarrior2Preview || isAimbotPreview || isGunGirlPreview || isMonkeyKingPreview;
      const wTorsoX = isPosePreview ? 6 : 0;
      const wTorsoY = isPosePreview ? -54 : -45;
      const wHeadX = isPosePreview ? 8 : 0;
      const wHeadY = isPosePreview ? -74 : -62;

      // Torso
      ctx.beginPath();
      ctx.moveTo(0, isPosePreview ? 0 : 5);
      ctx.lineTo(wTorsoX, wTorsoY);
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.arc(wHeadX, wHeadY, isPosePreview ? 15 : 16, 0, Math.PI * 2);
      ctx.stroke();

      // Eye
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wHeadX + 4, wHeadY - 3);
      ctx.lineTo(wHeadX + 10, wHeadY - 3);
      ctx.stroke();
      ctx.lineWidth = selectedChar.id === 'warrior2' ? WARRIOR2_LINE_WIDTH : selectedChar.id === 'crag' ? 14 : selectedChar.id === 'titan' ? 12 : selectedChar.id === 'boxer' || selectedChar.id === 'warrior' || selectedChar.id === 'aimbot' ? 10 : selectedChar.id === 'gungirl' || selectedChar.id === 'monkeyking' ? 9 : 8;

      // Arms
      const warriorBreath = Math.sin(frame * 0.08) * 3;
      const mkCycle = frame % 160;
      const mkStaffAirborne = isMonkeyKingPreview && mkCycle >= 52 && mkCycle < 118;
      const mkReachT = !isMonkeyKingPreview
        ? 0
        : mkCycle >= 52 && mkCycle < 118
        ? Math.min(1, (mkCycle - 68) / 28)
        : mkCycle >= 118 && mkCycle < 138
        ? 1 - (mkCycle - 118) / 20
        : 0;
      const mkBaseAngles = {
        head: 0,
        body: 8,
        lArm: [34 + warriorBreath, -58] as [number, number],
        rArm: [-44 - warriorBreath, 72] as [number, number],
        lLeg: [-22, 16] as [number, number],
        rLeg: [22, -16] as [number, number],
      };
      const warriorPreviewAngles = isMonkeyKingPreview
        ? computeMonkeyHandCatchReachPose(mkBaseAngles, Math.max(0, mkReachT))
        : isGunGirlPreview
        ? {
            head: 2,
            body: 8,
            lArm: [72 + warriorBreath, 26] as [number, number],
            rArm: [78 - warriorBreath, 14] as [number, number],
            lLeg: [-22, 16] as [number, number],
            rLeg: [20, -14] as [number, number],
          }
        : isWarrior2Preview
        ? {
            head: 3,
            body: 14,
            lArm: [48 + warriorBreath * 0.7, 82] as [number, number],
            rArm: [-30 - warriorBreath * 0.7, 94] as [number, number],
            lLeg: [-25, 20] as [number, number],
            rLeg: [25, -18] as [number, number],
          }
        : isAimbotPreview
        ? {
            head: -2,
            body: 6,
            lArm: [76 + warriorBreath, 18] as [number, number],
            rArm: [12 - warriorBreath, 108] as [number, number],
            lLeg: [16, -12] as [number, number],
            rLeg: [-18, 12] as [number, number],
          }
        : {
            head: 2,
            body: 10,
            lArm: [46 + warriorBreath, 86] as [number, number],
            rArm: [-24 - warriorBreath, 96] as [number, number],
            lLeg: [-20, 16] as [number, number],
            rLeg: [22, -16] as [number, number],
          };

      const lArmAngle = -0.4 + armSwing;
      const rArmAngle = 0.5 - armSwing;
      const isBoxerPreview = selectedChar.id === 'boxer';
      const boxerWeave = Math.sin(frame * 0.08) * 2.5;
      const lElbowX = isBoxerPreview ? 16 : -20 * Math.cos(lArmAngle);
      const lElbowY = isBoxerPreview ? -22 + boxerWeave : -40 + 20 * Math.sin(lArmAngle);
      const lHandX = isBoxerPreview ? 27 : lElbowX - 12;
      const lHandY = isBoxerPreview ? -44 + boxerWeave : lElbowY + 18;
      const rElbowX = isBoxerPreview ? 6 : 20 * Math.cos(rArmAngle);
      const rElbowY = isBoxerPreview ? -20 - boxerWeave : -40 + 20 * Math.sin(rArmAngle);
      const rHandX = isBoxerPreview ? 18 : rElbowX + 16;
      const rHandY = isBoxerPreview ? -40 - boxerWeave : rElbowY + 16;

      if (isPosePreview) {
        const drawLimb = (sx: number, sy: number, ang: [number, number], l1: number, l2: number) => {
          const a1 = (ang[0] * Math.PI) / 180;
          const a2 = ((ang[0] + ang[1]) * Math.PI) / 180;
          const m1x = sx + Math.sin(a1) * l1;
          const m1y = sy + Math.cos(a1) * l1;
          const m2x = m1x + Math.sin(a2) * l2;
          const m2y = m1y + Math.cos(a2) * l2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(m1x, m1y);
          ctx.lineTo(m2x, m2y);
          ctx.stroke();
        };
        drawLimb(wTorsoX, wTorsoY, warriorPreviewAngles.lArm, 28, 28);
        drawLimb(wTorsoX, wTorsoY, warriorPreviewAngles.rArm, 28, 28);
        drawLimb(0, 0, warriorPreviewAngles.lLeg, 35, 35);
        drawLimb(0, 0, warriorPreviewAngles.rLeg, 35, 35);
      } else {
        // Left arm
        ctx.beginPath();
        ctx.moveTo(0, -40);
        ctx.lineTo(lElbowX, lElbowY);
        ctx.lineTo(lHandX, lHandY);
        ctx.stroke();

        // Right arm
        ctx.beginPath();
        ctx.moveTo(0, -40);
        ctx.lineTo(rElbowX, rElbowY);
        ctx.lineTo(rHandX, rHandY);
        ctx.stroke();

        // Legs
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.lineTo(-18, 32);
        ctx.lineTo(-20, 58);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.lineTo(18, 32);
        ctx.lineTo(22, 58);
        ctx.stroke();
      }

      // Drag On special effects: Dragon Horns, Orbiting Mini Dragon Spirit, Foot Embers
      if (selectedChar.id === 'dragon') {
        ctx.save();
        // Golden fiery brow horns on head
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -75);
        ctx.quadraticCurveTo(-14, -86, -18, -94);
        ctx.quadraticCurveTo(-8, -82, 4, -76);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(6, -74);
        ctx.quadraticCurveTo(18, -85, 24, -92);
        ctx.quadraticCurveTo(14, -80, 8, -72);
        ctx.closePath();
        ctx.fill();

        // Orbiting fiery mini dragon spirit
        const orbitAngle = frame * 0.05;
        const orbitX = Math.cos(orbitAngle) * 36;
        const orbitY = -35 + Math.sin(orbitAngle) * 22;
        const facingDir = Math.cos(orbitAngle + 0.1) >= 0 ? 1 : -1;
        drawDragonHead(ctx, orbitX, orbitY, 22, Math.sin(frame * 0.1) * 0.2, facingDir, 0.9, '#ef4444', '#fbbf24');

        // Flame embers skatering around feet
        for (let p = 0; p < 6; p++) {
          const skaterAngle = frame * 0.12 + (p * Math.PI * 2) / 6;
          const sx = Math.cos(skaterAngle) * (26 + (frame % 8));
          const sy = 56 + Math.sin(skaterAngle) * 8;
          ctx.fillStyle = p % 2 === 0 ? '#fbbf24' : '#ef4444';
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.5 + Math.sin(frame * 0.2 + p), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Flash special effect: Speedforce Scarlet Cowl, Ear-Wings, Chest Bolt, Gauntlets, Speed Boots & Afterimage Sparks
      if (selectedChar.id === 'lightning') {
        ctx.save();
        // Translucent scarlet speedster afterimage ghost behind Flash
        ctx.save();
        ctx.globalAlpha = 0.25 + Math.sin(frame * 0.2) * 0.1;
        ctx.translate(-12 - Math.sin(frame * 0.15) * 4, 0);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.lineTo(0, -45);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -62, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawFlashGear(
          ctx,
          0,
          -40,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [25, 45],
            rArm: [-25, 45],
            lLeg: [-20, 20],
            rLeg: [20, -20],
          },
          'idle',
          frame,
          false
        );

        // Speedforce ground sparks racing around boots
        ctx.fillStyle = frame % 2 === 0 ? '#fef08a' : '#38bdf8';
        for (let p = 0; p < 6; p++) {
          const sparkAngle = frame * 0.18 + (p * Math.PI * 2) / 6;
          const sx = Math.cos(sparkAngle) * (30 + (frame % 12));
          const sy = 56 + Math.sin(sparkAngle) * 7;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // Lightning V2 special effect: Larger Storm-God Halo, Pauldrons, Gold Crown Horns & Crackling Cage
      if (selectedChar.id === 'lightning2') {
        ctx.save();
        drawLightning2Gear(
          ctx,
          0,
          -40,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [25, 45],
            rArm: [-25, 45],
            lLeg: [-20, 20],
            rLeg: [20, -20],
          },
          'idle',
          frame,
          false
        );
        ctx.restore();
      }

      // Bubblegum Girl special effect: Cute bubble bun, floating bubble, translucent Gum Sword
      if (selectedChar.id === 'bubblegum') {
        ctx.save();
        // 1. Cute bubble bun with star hair clip on head
        drawBubbleBun(ctx, 0, -62, 1);

        // 2. Floating glossy translucent bubblegum bubble
        const bubbleWobble = frame * 0.05;
        const bubbleY = -55 + Math.sin(frame * 0.1) * 8;
        drawBubblegumBubble(ctx, 28, bubbleY, 13, bubbleWobble);

        // 3. Translucent pink Gum Sword held in hand
        drawGumSword(
          ctx,
          rElbowX + 16,
          rElbowY + 16,
          Math.PI / 4 + Math.sin(frame * 0.08) * 0.12,
          false,
          0,
          false
        );

        // 4. Popping candy sparkle & bubble particles around feet
        ctx.fillStyle = frame % 2 === 0 ? '#f472b6' : '#ec4899';
        for (let p = 0; p < 6; p++) {
          const sparkAngle = frame * 0.12 + (p * Math.PI * 2) / 6;
          const sx = Math.cos(sparkAngle) * (26 + (frame % 8));
          const sy = 56 + Math.sin(sparkAngle) * 6;
          ctx.beginPath();
          ctx.arc(sx, sy, 2 + Math.sin(frame * 0.2 + p), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // Bubblegum 2 special effect: Twin Candy Space-Buns, chewing bubble, glowing trap bubble & puddle spark
      if (selectedChar.id === 'bubblegum2') {
        ctx.save();
        drawBubblegum2Gear(ctx, 0, -45, 0, -62, 1, 'bg2_ult1_cage', frame, false);
        drawBubblegum2StunCage(
          ctx,
          {
            active: true,
            targetIsPlayer: false,
            x: 34,
            y: -52 + Math.sin(frame * 0.1) * 6,
            radius: 17,
            life: 1,
            maxLife: 1,
          },
          false
        );
        ctx.restore();
      }

      // Titan Colossal special effect: Stone pauldrons, chestplate, knuckle gauntlets & ground cracks
      if (selectedChar.id === 'titan') {
        ctx.save();
        drawTitanArmor(
          ctx,
          0,
          -40,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [25, 45],
            rArm: [-25, 45],
            lLeg: [-20, 20],
            rLeg: [20, -20],
          },
          'idle',
          frame,
          false
        );

        // Ground fracture fissures beneath Titan's feet
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(-25, 60);
        ctx.lineTo(-40, 68);
        ctx.moveTo(25, 60);
        ctx.lineTo(42, 66);
        ctx.moveTo(-10, 62);
        ctx.lineTo(-5, 72);
        ctx.moveTo(10, 62);
        ctx.lineTo(15, 70);
        ctx.stroke();
        ctx.restore();
      }

      // Crag Colossal SPG Rock Golem: Monolith crown, boulder gauntlets, stomp boots & seismic cracks
      if (selectedChar.id === 'crag') {
        ctx.save();
        drawCragGear(
          ctx,
          0,
          -45,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [28, 48],
            rArm: [-28, 48],
            lLeg: [-22, 22],
            rLeg: [22, -22],
          },
          'idle',
          frame,
          false
        );

        // Glowing cyan & magma seismic floor fractures beneath Crag's stomp boots
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(-28, 58);
        ctx.lineTo(-46, 68);
        ctx.moveTo(28, 58);
        ctx.lineTo(48, 66);
        ctx.moveTo(-12, 60);
        ctx.lineTo(-4, 72);
        ctx.moveTo(12, 60);
        ctx.lineTo(18, 70);
        ctx.stroke();
        ctx.restore();
      }

      // Master special effect: Tactical headband ribbons, chest harness, Karambit blade & energy aura
      if (selectedChar.id === 'master') {
        ctx.save();
        drawMasterGear(
          ctx,
          0,
          -40,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [25, 45],
            rArm: [-25, 45],
            lLeg: [-20, 20],
            rLeg: [20, -20],
          },
          'idle',
          frame,
          false
        );

        // Display Karambit blade in Master's hand on character select
        drawKarambitBlade(ctx, rElbowX + 16, rElbowY + 16, Math.PI / 4 + Math.sin(frame * 0.1) * 0.1, false);

        // Subtle violet shadow aura around feet
        ctx.fillStyle = frame % 2 === 0 ? '#c084fc' : '#8b5cf6';
        ctx.shadowColor = '#8b5cf6';
        ctx.shadowBlur = 10;
        for (let p = 0; p < 5; p++) {
          const auraAngle = frame * 0.15 + (p * Math.PI * 2) / 5;
          const sx = Math.cos(auraAngle) * (24 + (frame % 8));
          const sy = 56 + Math.sin(auraAngle) * 6;
          ctx.beginPath();
          ctx.arc(sx, sy, 2 + Math.sin(frame * 0.2 + p), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Light Luminous Sovereign special effect: Orbiting Gravity Planet Ball & Solar Rays
      if (selectedChar.id === 'light') {
        ctx.save();
        drawOrbitingGravityPlanet(ctx, 0, -40, frame, false);

        // Radiant Solar Crown Rays around Head
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 12;
        for (let r = 0; r < 6; r++) {
          const rayAngle = (r * Math.PI * 2) / 6 + frame * 0.02;
          const rx1 = Math.cos(rayAngle) * 18;
          const ry1 = -62 + Math.sin(rayAngle) * 18;
          const rx2 = Math.cos(rayAngle) * 26;
          const ry2 = -62 + Math.sin(rayAngle) * 26;
          ctx.beginPath();
          ctx.moveTo(rx1, ry1);
          ctx.lineTo(rx2, ry2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Superman Man of Steel special effect: Kryptonian Diamond 'S' Suit, Crimson Boots/Trunks, Hair Curl & Anti-Gravity Sparks
      if (selectedChar.id === 'superman') {
        ctx.save();
        drawSupermanGear(
          ctx,
          0,
          -45,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [25, 45],
            rArm: [-25, 45],
            lLeg: [-12, 12],
            rLeg: [12, -12],
          },
          'idle',
          frame,
          false
        );
        ctx.restore();
      }

      // Forge (Mech Engineer): Industrial Exo-Suit, Arc-Welder Visor & Hydraulic Gauntlets
      if (selectedChar.id === 'mech') {
        ctx.save();
        drawMechEngineerGear(
          ctx,
          0,
          -45,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [35, -80],
            rArm: [-30, 50],
            lLeg: [-18, 12],
            rLeg: [20, -10],
          },
          'idle',
          frame,
          false
        );
        ctx.restore();
      }

      // Mecca: Full-Tech Modular Cyber-Body & Orbiting Detached Limbs
      if (selectedChar.id === 'mecca') {
        ctx.save();
        drawMeccaGear(
          ctx,
          0,
          -45,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [-24, 48],
            rArm: [28, -42],
            lLeg: [-18, 12],
            rLeg: [20, -10],
          },
          'idle',
          frame,
          {},
          false
        );
        drawMeccaShowcaseExtra(ctx, frame, false);
        ctx.restore();
      }

      // Cloner: Emerald-Cyan Holographic Ninja-Tech Armor & Trailing Holo-Ribbons
      if (selectedChar.id === 'cloner') {
        ctx.save();
        drawClonerGear(
          ctx,
          0,
          -45,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [30, -70],
            rArm: [-25, 45],
            lLeg: [-16, 12],
            rLeg: [18, -10],
          },
          'idle',
          frame,
          false
        );
        ctx.restore();
      }

      // Qattara: Twin Back Scabbards, Crimson Ronin Sash & Dual Damascus Swords
      if (selectedChar.id === 'qattara') {
        ctx.save();
        drawQattaraGear(
          ctx,
          0,
          -45,
          0,
          -62,
          {
            head: 0,
            body: 0,
            lArm: [28, -68],
            rArm: [-35, 55],
            lLeg: [-18, 12],
            rLeg: [20, -10],
          },
          'idle',
          frame,
          false
        );
        ctx.restore();
      }

      // Stickman Pro V2 special effect: Platinum Headband Ribbons, Kinetic Sash & Golden Knuckle Wraps
      if (selectedChar.id === 'white2') {
        ctx.save();
        drawWhite2Gear(
          ctx,
          0,
          -45,
          0,
          -62,
          {
            lArm: [-24, 48],
            rArm: [28, -42],
            lLeg: [-18, 12],
            rLeg: [20, -10],
          },
          'idle',
          frame,
          true,
          false
        );
        ctx.restore();
      }

      // Spider-Man: Angled White Eyes, Chest Spider, Wrist Web-Shooters & Ceiling Web Line
      if (selectedChar.id === 'spiderman') {
        ctx.save();
        // Overhead taut web-line from Spider-Man's raised wrist in preview
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.8)';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rElbowX + 16, rElbowY + 16);
        ctx.lineTo(52, -98);
        ctx.stroke();
        drawSpidermanGear(ctx, 0, -45, 0, -62, 1, 'idle', frame, false);
        ctx.restore();
      }

      // Boxer: Championship Headband, Heavyweight Belt & Sculpted Boxing Gloves
      if (selectedChar.id === 'boxer') {
        drawBoxerGear(ctx, {
          headX: 0,
          headY: -62,
          hipX: 0,
          hipY: 5,
          shoulderX: 0,
          shoulderY: -40,
          lHandX,
          lHandY,
          lElbowX,
          lElbowY,
          rHandX,
          rHandY,
          rElbowX,
          rElbowY,
          dir: 1,
          animFrame: frame,
          state: 'idle',
          isMadness: false,
          isBatActive: false,
          isLowQuality: false,
        });
      }

      // Warrior: Matte Iron Pauldron, Crimson Cloth Headband/Sash & Hand Wraps (Strictly Zero VFX)
      if (selectedChar.id === 'warrior') {
        drawWarriorGear(ctx, wTorsoX, wTorsoY, wHeadX, wHeadY, warriorPreviewAngles, 'idle', frame);
      }

      // Aimbot: Cyber-Targeting Visor, Cyan Shoulder Core, Crimson/Cyan Wraps & Targeting Reticle
      if (selectedChar.id === 'aimbot') {
        drawAimbotGear(ctx, wTorsoX, wTorsoY, wHeadX, wHeadY, warriorPreviewAngles, 'idle', frame);
      }

      // Warrior 2: Bulky Warlord Cuirass, Spiked Iron Pauldrons, Horned Helm & Heavy Gauntlets (Strictly Zero VFX)
      if (selectedChar.id === 'warrior2') {
        drawWarrior2Gear(ctx, wTorsoX, wTorsoY, wHeadX, wHeadY, warriorPreviewAngles, 'idle', frame);
      }

      // Gun Girl: Cycles visually between Dual Pistols, AK-47, and RPG Launcher in preview (Strictly Zero VFX)
      if (selectedChar.id === 'gungirl') {
        const previewWeapons = ['pistol', 'ak47', 'rpg'] as const;
        const previewWeapon = previewWeapons[Math.floor(frame / 110) % 3];
        drawGunGirlGear(ctx, wTorsoX, wTorsoY, wHeadX, wHeadY, warriorPreviewAngles, previewWeapon, 'idle', frame);
      }

      // Monkey King: Spins Ruyi Jingu Bang up in the air and raises his hand to catch it cleanly!
      if (selectedChar.id === 'monkeyking') {
        drawMonkeyKingGear(
          ctx,
          wTorsoX,
          wTorsoY,
          wHeadX,
          wHeadY,
          warriorPreviewAngles,
          mkStaffAirborne ? 'punch_3' : 'idle',
          frame,
          mkStaffAirborne,
          false
        );
        if (mkStaffAirborne) {
          const airP = (mkCycle - 52) / 66;
          const arcY = -108 - Math.sin(airP * Math.PI) * 58;
          const arcX = 18 - airP * 4;
          drawRuyiJinguBang(ctx, arcX, arcY, frame * 0.36, 98, 6, 0.72, false, false);
        } else if (mkCycle >= 118 && mkCycle < 130) {
          const flashT = 1 - (mkCycle - 118) / 12;
          ctx.save();
          ctx.globalAlpha = flashT * 0.85;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(16, -98, 14 + (1 - flashT) * 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [selectedChar, selectedCustomBuild, galaxySkin]);

  const isSelectedUnlocked = Boolean(selectedCustomBuild) || unlockedList.includes(selectedChar.id) || selectedChar.isFree;
  const isTrainingMode = matchType === 'training';
  const selectedRemainingTrials = selectedCustomBuild ? 0 : getRemainingTrainingTrials(selectedChar.id as CharacterId, trainingTrialsUsed);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (e.key === 'Escape') {
        if (isTyping && searchQuery) {
          e.preventDefault();
          setSearchQuery('');
          return;
        }
        e.preventDefault();
        soundFx.playUiClick();
        onBack();
      } else if (e.key === 'Enter' && !isTyping && isSelectedUnlocked) {
        e.preventDefault();
        soundFx.playUiClick();
        onConfirm(selectedId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, onConfirm, selectedId, isSelectedUnlocked, searchQuery]);

  const handleStartTrainingTrial = (char: CharacterConfig) => {
    const result = consumeTrainingTrial(char.id, trainingTrialsUsed);
    setTrainingTrialsUsed(result.usedMap);
    if (!result.allowed) {
      setUnlockNotice(`You've already used both Training trials (0/${MAX_TRAINING_TRIALS}) for ${char.name}. Unlock with Coins to keep playing!`);
      return;
    }
    setUnlockNotice(null);
    onConfirm(char.id);
  };

  const selectedTheme = getFighterTheme(selectedChar);

  const showcaseUltimates = [
    { key: 'C', data: selectedChar.ultimates.ult1, color: '#fbbf24' },
    { key: 'V', data: selectedChar.ultimates.ult2, color: '#38bdf8' },
    selectedChar.ultimates.ult3 && {
      key: selectedChar.id === 'elemental' ? 'B · 18S CD' : 'B',
      data: selectedChar.ultimates.ult3,
      color: selectedChar.id === 'elemental' ? '#34d399' : '#fde047',
    },
    selectedChar.ultimates.ult4 && { key: 'N', data: selectedChar.ultimates.ult4, color: '#c084fc' },
    selectedChar.ultimates.ult5 && { key: 'M', data: selectedChar.ultimates.ult5, color: '#a3e635' },
    selectedChar.ultimates.ult6 && { key: 'G', data: selectedChar.ultimates.ult6, color: '#fbbf24' },
    selectedChar.ultimates.ult7 && { key: 'H', data: selectedChar.ultimates.ult7, color: '#fef08a' },
    selectedChar.ultimates.ult8 && { key: 'Y', data: selectedChar.ultimates.ult8, color: '#facc15' },
  ].filter(Boolean) as {
    key: string;
    data: NonNullable<typeof selectedChar.ultimates.ult1>;
    color: string;
  }[];

  const getStanceCaption = (char: CharacterConfig) => {
    if (char.id === 'galaxyman') return `Galaxy Man · ${GALAXY_SKINS[galaxySkin].name} Skin`;
    return `${char.name} · ${getFighterTheme(char).shortTrait}`;
  };

  if (!isSummerWindActive()) {
    return (
      <div
        className={`relative w-full h-full bg-[#05060a] text-slate-100 flex flex-col overflow-y-auto ${
          isNarrowSafeArea ? '' : 'lg:overflow-hidden'
        } select-none box-border`}
        style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx}px` } : undefined}
      >
      {/* Dynamic Fighter Backdrop Glow */}
      <div
        className="fixed inset-0 pointer-events-none transition-colors duration-300"
        style={{
          background: `radial-gradient(circle at 75% 32%, ${selectedTheme.glow}, rgba(5, 6, 10, 0) 58%)`,
        }}
      />

      {/* Top Arcade Selection Header */}
      <header className="px-3 sm:px-6 py-2.5 border-b border-slate-800/90 bg-[#090c15]/95 flex flex-wrap items-center justify-between gap-2 z-10 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            className="px-3 py-1.5 arcade-chamfer-sm bg-slate-900 border border-slate-700/90 hover:bg-slate-800 text-slate-200 font-display font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5"
            onClick={onBack}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>MENU</span>
          </button>
          <button
            type="button"
            className="p-2 arcade-chamfer-sm bg-slate-900 border border-slate-700/90 hover:bg-slate-800 text-slate-300 hover:text-amber-300 cursor-pointer transition-colors"
            onClick={onOpenSettings}
            title="Open Settings"
            aria-label="Open Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          {isInIframe && (
            <a
              href={typeof window !== 'undefined' ? window.location.href : '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 arcade-chamfer-sm border border-sky-500/40 bg-sky-950/60 hover:bg-sky-900/80 text-sky-300 font-num font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
              title="Open directly in a new tab for native Chrome fullscreen"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>TAB</span>
            </a>
          )}
          {onToggleFullscreen && (
            <button
              type="button"
              className={`px-2.5 py-1.5 arcade-chamfer-sm border font-num font-bold text-xs cursor-pointer transition-colors flex items-center gap-1 ${
                isFullscreen
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                  : 'bg-slate-900 border-slate-700/90 hover:bg-slate-800 text-slate-300'
              }`}
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {isFullscreen && <span>EXIT</span>}
            </button>
          )}
          <div className="pl-1">
            <h1 className="font-display font-black italic text-lg sm:text-2xl tracking-wider text-amber-300 uppercase leading-none">
              SELECT FIGHTER
            </h1>
            <p className="text-[10px] sm:text-[11px] font-num text-slate-400 leading-tight mt-0.5">
              {matchType === 'ranked' && (
                <span>
                  Ranked vs <strong className="text-white">{opponentName}</strong> ({opponentRank || 'Challenger'}) · Stage:{' '}
                  <strong
                    className={
                      selectedMapId === 'miyagi_dojo'
                        ? 'text-emerald-300'
                        : selectedMapId === 'frozen_tundra'
                        ? 'text-sky-300'
                        : 'text-amber-300'
                    }
                  >
                    {ARENA_MAPS[selectedMapId].name}
                  </strong>
                </span>
              )}
              {matchType === 'quick' && (
                <span>
                  Quick ·{' '}
                  <strong style={{ color: DIFFICULTIES[difficulty].color }}>
                    {difficulty === 'god' ? 'God Mode' : DIFFICULTIES[difficulty].label}
                  </strong>
                </span>
              )}
              {matchType === 'training' && (
                <span>
                  Training Dojo ·{' '}
                  <strong className={selectedMapId === 'miyagi_dojo' ? 'text-emerald-300' : 'text-sky-300'}>
                    {ARENA_MAPS[selectedMapId].name} (Free)
                  </strong>
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {matchType === 'training' && onTrainingMapChange && (
            <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-700/90 p-1 arcade-chamfer-sm">
              {ARENA_MAP_LIST.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-testid={`select-training-map-${m.id}`}
                  onClick={() => onTrainingMapChange(m.id)}
                  className={`px-2.5 py-1 font-num font-bold text-[10px] sm:text-[11px] cursor-pointer transition-colors whitespace-nowrap ${
                    selectedMapId === m.id
                      ? m.id === 'miyagi_dojo'
                        ? 'bg-emerald-400 text-slate-950'
                        : m.id === 'frozen_tundra'
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {m.shortName}
                </button>
              ))}
            </div>
          )}
          {onOpenBuilder && (
            <button
              type="button"
              data-testid="btn-charselect-open-builder"
              onClick={() => {
                soundFx.playUiClick();
                onOpenBuilder();
              }}
              className="px-3 py-1.5 arcade-chamfer-sm bg-purple-950/90 hover:bg-purple-800 border border-purple-400/60 text-purple-200 font-display font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>BUILD FIGHTER</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePickRandom}
            className="px-3 py-1.5 arcade-chamfer-sm bg-slate-900/95 hover:bg-slate-800 border border-slate-700 text-sky-300 font-display font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5"
            title="Pick a random unlocked fighter"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>RANDOM</span>
          </button>
          <div className="flex items-center gap-1.5 bg-[#111623] border border-amber-400/45 arcade-chamfer-sm px-3 py-1.5">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs sm:text-sm font-black font-num text-white">
              {currentCoins.toLocaleString()}
            </span>
          </div>
        </div>
      </header>

      {/* Category Tabs & Fighter Search */}
      <div className="bg-[#070910]/95 border-b border-slate-800/90 px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 z-10 shrink-0">
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto scrollbar-none w-full sm:w-auto">
          {CATEGORIES.map((tab) => {
            const isActive = activeCategory === tab.id;
            const count = CHARACTER_LIST.filter((c) => matchesCategory(c, tab.id)).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`relative px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-display font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 sm:gap-1.5 ${
                  isActive ? 'text-slate-950' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="roster-category-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 arcade-chamfer-sm bg-gradient-to-r from-amber-300 to-amber-500"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className={`relative z-10 text-[10px] font-num ${isActive ? 'text-slate-900 font-black' : 'text-slate-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search fighter or style..."
            aria-label="Search fighters"
            className="w-full bg-slate-900/90 border border-slate-800 focus:border-amber-400/70 arcade-chamfer-sm pl-8 pr-7 py-1.5 text-xs font-num text-slate-100 placeholder:text-slate-500 outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split Arena: Roster Grid (Left) + Fighter Spotlight Stage (Right) */}
      <div
        className={`relative z-10 flex-1 max-w-[1400px] w-full mx-auto p-3 sm:p-4 grid grid-cols-1 ${
          isNarrowSafeArea ? '' : 'lg:grid-cols-12 lg:min-h-0'
        } gap-4 items-stretch`}
      >
        {/* Left Column: 3-Column Chamfered Arcade Grid */}
        <div className={`${isNarrowSafeArea ? '' : 'lg:col-span-6 lg:min-h-0'} flex flex-col gap-2`}>
          <div className="flex items-center justify-between px-0.5 shrink-0">
            <h2 className="font-display font-bold text-sm tracking-widest text-slate-300 uppercase flex items-center gap-2">
              <Swords className="w-3.5 h-3.5 text-amber-400" />
              <span>FIGHTER ROSTER ({filteredList.length}/{CHARACTER_LIST.length})</span>
            </h2>
            <span className="text-[10px] font-num text-slate-500 uppercase tracking-wider">
              SELECT CHAMPION
            </span>
          </div>

          {customBuilds.length > 0 && (
            <div className="rounded-xl border border-purple-400/45 bg-purple-950/25 p-2 shrink-0">
              <div className="flex items-center justify-between text-[10px] font-num font-black uppercase tracking-wider text-purple-200 mb-1.5 px-1">
                <span>MY CUSTOM FIGHTERS ({customBuilds.length})</span>
                {onOpenBuilder && (
                  <button
                    type="button"
                    onClick={onOpenBuilder}
                    className="text-amber-300 hover:underline cursor-pointer"
                  >
                    EDIT IN BUILDER →
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {customBuilds.map((cb) => {
                  const active = selectedId === cb.id;
                  return (
                    <button
                      key={cb.id}
                      type="button"
                      data-testid={`select-custom-${cb.id}`}
                      onClick={() => {
                        soundFx.playUiClick();
                        setSelectedId(cb.id);
                      }}
                      className={`text-left p-2 arcade-chamfer-sm border transition-colors cursor-pointer ${
                        active
                          ? 'bg-purple-900/75 border-white shadow-md'
                          : 'bg-[#090c14]/95 border-purple-400/35 hover:border-purple-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9px] font-num font-black text-purple-300">
                          SLOT #{cb.slotIndex}
                        </span>
                        <span className="text-[8px] font-num font-black px-1 bg-purple-400 text-slate-950">
                          CUSTOM
                        </span>
                      </div>
                      <div className="font-display font-black text-xs text-white uppercase truncate mt-0.5">
                        {cb.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredList.length === 0 ? (
            <div className="flex-1 arcade-chamfer border border-dashed border-slate-800 bg-slate-950/70 p-8 flex flex-col items-center justify-center text-center gap-3">
              <p className="text-sm font-display font-bold uppercase tracking-wide text-slate-300">
                No fighters match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-4 py-2 arcade-skew-cta bg-amber-400 text-slate-950 font-display font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                <span>SHOW ALL FIGHTERS</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 auto-rows-max gap-2 lg:overflow-y-auto pr-1 content-start pb-2">
              {filteredList.map((char) => {
                const isSelected = char.id === selectedId;
                const isUnlocked = unlockedList.includes(char.id) || char.isFree;
                const canAfford = !isUnlocked && currentCoins >= char.price;
                const theme = getFighterTheme(char);
                const trialsLeft = isTrainingMode ? getRemainingTrainingTrials(char.id, trainingTrialsUsed) : 0;
                const masteryLvl = getFighterMasteryProgress(fighterMasteryXp?.[char.id] || 0).level;

                return (
                  <motion.button
                    type="button"
                    key={char.id}
                    onClick={() => {
                      soundFx.playUiClick();
                      setSelectedId(char.id);
                    }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.12 }}
                    aria-label={`${char.name} - ${char.title}`}
                    className={`group text-left p-2.5 arcade-chamfer-sm border transition-colors cursor-pointer relative flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'bg-[#121829]'
                        : canAfford
                        ? 'border-emerald-500/45 bg-[#091215]/90 hover:bg-[#0f1c1e] hover:border-emerald-400'
                        : 'border-slate-800/90 bg-[#090c14]/90 hover:bg-[#0f1422] hover:border-slate-600'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: theme.primary,
                            boxShadow: `0 10px 24px -10px ${theme.glow}, inset 0 0 0 1px ${theme.primary}55`,
                          }
                        : undefined
                    }
                  >
                    {/* Top Row: Emblem + Status */}
                    <div className="flex items-start justify-between gap-1.5 shrink-0">
                      <div
                        className="w-7 h-7 arcade-chamfer-sm border flex items-center justify-center font-display font-black italic text-[11px] shrink-0"
                        style={{
                          borderColor: theme.primary,
                          backgroundColor: `${theme.primary}22`,
                          color: theme.primary,
                        }}
                      >
                        {theme.code}
                      </div>

                      {isSelected ? (
                        isUnlocked ? (
                          <span className="text-[9px] font-num font-black px-1.5 py-0.5 bg-white text-slate-950 uppercase tracking-wide">
                            ACTIVE
                          </span>
                        ) : isTrainingMode ? (
                          trialsLeft > 0 ? (
                            <span className="text-[9px] font-num font-black px-1.5 py-0.5 bg-sky-400 text-slate-950 uppercase tracking-wide">
                              TRY {trialsLeft}/{MAX_TRAINING_TRIALS}
                            </span>
                          ) : (
                            <span className="text-[9px] font-num font-black px-1.5 py-0.5 bg-rose-500 text-white uppercase tracking-wide">
                              0/{MAX_TRAINING_TRIALS} LEFT
                            </span>
                          )
                        ) : (
                          <span className={`text-[9px] font-num font-black px-1.5 py-0.5 uppercase tracking-wide tabular-nums whitespace-nowrap shrink-0 ${canAfford ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400 text-slate-950'}`}>
                            {canAfford ? 'UNLOCK!' : `${char.price.toLocaleString()}C`}
                          </span>
                        )
                      ) : isUnlocked ? (
                        <span className="text-[9px] font-num font-bold text-emerald-400 uppercase flex items-center gap-1">
                          {masteryLvl > 1 && (
                            <span className="text-cyan-300">LV.{masteryLvl}</span>
                          )}
                          <span>READY</span>
                        </span>
                      ) : isTrainingMode ? (
                        trialsLeft > 0 ? (
                          <span className="text-[9px] font-num font-bold text-sky-300">
                            TRY {trialsLeft}/{MAX_TRAINING_TRIALS}
                          </span>
                        ) : (
                          <span className="text-[9px] font-num font-bold text-slate-500">
                            0/{MAX_TRAINING_TRIALS} USED
                          </span>
                        )
                      ) : canAfford ? (
                        <span className="text-[9px] font-num font-black px-1.5 py-0.5 bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 flex items-center gap-0.5">
                          <Unlock className="w-2.5 h-2.5" />
                          <span>NOW!</span>
                        </span>
                      ) : (
                        <span className="text-[9px] font-num font-bold flex items-center gap-0.5 text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                          <Lock className="w-2.5 h-2.5 opacity-80 shrink-0" />
                          {char.price.toLocaleString()}C
                        </span>
                      )}
                    </div>

                    {/* Middle: Fighter Name & Archetype */}
                    <div className="shrink-0">
                      <div className="font-display font-black text-[15px] uppercase tracking-wide text-white leading-tight truncate">
                        {char.name}
                      </div>
                      <div className="text-[10px] font-body text-slate-400 leading-tight truncate mt-0.5">
                        {char.title}
                      </div>
                    </div>

                    {/* Bottom Clean Telemetry */}
                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800/80 text-[9px] font-num shrink-0">
                      <span
                        className="font-bold truncate uppercase"
                        style={{ color: isSelected ? theme.primary : '#94a3b8' }}
                      >
                        {theme.badgeText || `${char.comboCount}-HIT`}
                      </span>
                      <span className="text-slate-500 shrink-0 tabular-nums">SPD {char.speed}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Spotlight Showcase Stage & Action Lock-In */}
        <div
          className={`${
            isNarrowSafeArea ? '' : 'lg:col-span-6 lg:min-h-0 lg:overflow-hidden'
          } flex flex-col justify-between gap-3 bg-[#0a0d17]/95 border border-slate-800/90 arcade-chamfer p-3.5 sm:p-4 shadow-2xl relative`}
          style={{
            borderTopColor: `${selectedTheme.primary}99`,
          }}
        >
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3">
            {/* Top Preview Stage + Core Stats */}
            <div className={`grid grid-cols-1 ${isNarrowSafeArea ? '' : 'sm:grid-cols-12'} gap-3.5 items-center`}>
              {/* Live Animated Stage */}
              <div
                className={`${
                  isNarrowSafeArea ? '' : 'sm:col-span-5'
                } arcade-chamfer-sm border border-slate-800/90 flex flex-col items-center justify-center p-2 relative overflow-hidden min-h-[168px]`}
                style={{
                  background: `radial-gradient(circle at 50% 62%, ${selectedTheme.glow}, #070910 72%)`,
                }}
              >
                <div className="absolute inset-0 arena-scan-grid opacity-55 pointer-events-none" />
                <div className="relative z-10 w-full flex flex-col items-center">
                  {selectedChar.id === 'dragon2' ? (
                    <Dragon2SvgPreview />
                  ) : (
                    <canvas
                      ref={previewCanvasRef}
                      width={200}
                      height={185}
                      className="w-full h-auto max-w-[162px]"
                    />
                  )}
                  <div className="text-[10px] font-num text-slate-300 text-center pb-0.5 px-1 leading-tight">
                    {getStanceCaption(selectedChar)}
                  </div>
                  {selectedChar.id === 'galaxyman' && (
                    <div className="flex items-center gap-1.5 mt-1.5 pb-1" role="group" aria-label="Galaxy Man Skin">
                      {(['nebula_prime', 'crimson_eclipse'] as GalaxySkinId[]).map((skinId) => {
                        const active = galaxySkin === skinId;
                        const pal = GALAXY_SKINS[skinId];
                        return (
                          <button
                            key={skinId}
                            type="button"
                            data-testid={`galaxy-skin-${skinId}`}
                            onClick={() => handleSelectGalaxySkin(skinId)}
                            className={`px-2 py-0.5 arcade-chamfer-sm text-[10px] font-num font-bold border transition-colors cursor-pointer ${
                              active
                                ? skinId === 'crimson_eclipse'
                                  ? 'bg-rose-600/40 border-rose-400 text-rose-100'
                                  : 'bg-sky-500/35 border-cyan-300 text-cyan-100'
                                : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                          >
                            {pal.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Fighter Bio & Stat Bars */}
              <div className={`${isNarrowSafeArea ? '' : 'sm:col-span-7'} flex flex-col gap-2`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rotate-45 shrink-0"
                      style={{ backgroundColor: selectedTheme.primary }}
                    />
                    <h3 className="font-display font-black italic text-2xl sm:text-3xl text-white uppercase tracking-wide leading-none">
                      {selectedChar.name}
                    </h3>
                  </div>
                  <span className="text-[10px] font-num uppercase text-slate-400 shrink-0 font-bold">
                    {selectedChar.category} · {selectedChar.comboCount}-HIT
                  </span>
                </div>

                <p className="text-xs font-body text-slate-300 leading-relaxed line-clamp-3">
                  {selectedChar.tagline}
                </p>

                {/* Animated Stat Gauges */}
                <div className="space-y-2 mt-1 text-[10px] font-num">
                  {[
                    { label: 'SPEED', val: selectedChar.stats.speed, color: selectedTheme.primary },
                    { label: 'COMBO FLOW', val: selectedChar.stats.combos, color: selectedChar.accentColor },
                    { label: 'POWER & KNOCKBACK', val: selectedChar.stats.power, color: '#ef4444' },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <div className="flex justify-between text-slate-400 mb-0.5">
                        <span>{stat.label}</span>
                        <span className="font-bold text-slate-100">{stat.val}/10</span>
                      </div>
                      <div className="w-full bg-slate-900 border border-slate-800 h-2 overflow-hidden">
                        <motion.div
                          key={`${selectedChar.id}-${stat.label}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${stat.val * 10}%` }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full"
                          style={{ backgroundColor: stat.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Ultimate Arts Grid */}
            <div className="border-t border-slate-800/80 pt-3 space-y-2">
              <h4 className="font-display font-bold text-sm tracking-widest text-amber-300 uppercase flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {selectedChar.id === 'elemental'
                    ? 'ALL-CUTSCENE ULTIMATES (C/V: 100% METER · B: 18S COOLDOWN)'
                    : selectedChar.ultimates.ult6
                    ? '8 EVOLVING ULTIMATES (100% METER)'
                    : 'DEDICATED ULTIMATE ARTS (100% METER)'}
                </span>
              </h4>

              <div
                className={`grid grid-cols-1 ${
                  selectedChar.ultimates.ult4
                    ? 'sm:grid-cols-2'
                    : selectedChar.ultimates.ult3
                    ? 'sm:grid-cols-3'
                    : 'sm:grid-cols-2'
                } gap-2`}
              >
                {showcaseUltimates.map((ult, idx) => (
                  <div
                    key={ult.key}
                    className={`p-2.5 arcade-chamfer-sm bg-[#070910] border flex flex-col justify-between ${
                      selectedChar.ultimates.ult5 && !selectedChar.ultimates.ult6 && idx === 4 ? 'sm:col-span-2' : ''
                    }`}
                    style={{ borderColor: `${ult.color}44` }}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1 gap-1.5">
                        <span className="font-display font-black text-sm uppercase tracking-wide leading-tight" style={{ color: ult.color }}>
                          {ult.data.name}
                        </span>
                        <span
                          className="text-[9px] font-num font-bold border px-1.5 py-0.5 shrink-0"
                          style={{
                            color: ult.color,
                            borderColor: `${ult.color}66`,
                            backgroundColor: `${ult.color}18`,
                          }}
                        >
                          {ult.key}
                        </span>
                      </div>
                      <p className="text-[11px] font-body text-slate-300 leading-snug">
                        {ult.data.description}
                      </p>
                    </div>
                    <div className="mt-1.5 text-[10px] font-num font-bold" style={{ color: ult.color }}>
                      {selectedChar.id === 'elemental' && idx === 2
                        ? `18s Cooldown · No Meter · ${ult.data.damage} DMG`
                        : `${ult.data.badge} · ${ult.data.damage} DMG`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Lock-In / Unlock / Training Trial Bar */}
          <div className="pt-2 border-t border-slate-800/80 space-y-2 shrink-0">
            <AnimatePresence>
              {unlockSuccessNotice && (
                <motion.div
                  data-testid="unlock-success-banner"
                  initial={{ opacity: 0, scale: 0.96, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="px-3 py-2 arcade-chamfer-sm bg-gradient-to-r from-emerald-950/90 via-amber-950/70 to-emerald-950/90 border border-emerald-400 text-emerald-200 text-xs font-display font-black tracking-wider uppercase text-center flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{unlockSuccessNotice}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                </motion.div>
              )}
              {unlockNotice && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="px-3 py-2 arcade-chamfer-sm bg-rose-950/85 border border-rose-500/60 text-rose-200 text-xs font-num text-center"
                >
                  {unlockNotice}
                </motion.div>
              )}
            </AnimatePresence>

            {isSelectedUnlocked ? (
              <button
                type="button"
                className="w-full py-3 arcade-skew-cta font-display font-black italic text-lg sm:text-xl tracking-wider uppercase transition-transform hover:scale-[1.015] active:scale-[0.985] shadow-xl cursor-pointer flex items-center justify-center gap-2"
                style={{
                  background: `linear-gradient(135deg, ${selectedTheme.primary}, ${selectedTheme.secondary})`,
                  color: selectedTheme.textOnPrimary,
                  boxShadow: `0 12px 28px -8px ${selectedTheme.glow}`,
                }}
                onClick={() => onConfirm(selectedId)}
              >
                <Flame className="w-5 h-5" />
                <span>LOCK IN {selectedChar.name.toUpperCase()}</span>
              </button>
            ) : isTrainingMode ? (
              <div className="flex flex-col sm:flex-row gap-2">
                {selectedRemainingTrials > 0 ? (
                  <button
                    type="button"
                    data-testid="btn-training-trial"
                    className="flex-1 py-3 arcade-skew-cta font-display font-black text-sm sm:text-base tracking-wider uppercase transition-transform hover:scale-[1.015] active:scale-[0.985] shadow-xl cursor-pointer flex items-center justify-center gap-2 bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 text-slate-950"
                    onClick={() => handleStartTrainingTrial(selectedChar)}
                  >
                    <span>
                      TRY IN TRAINING ({selectedRemainingTrials}/{MAX_TRAINING_TRIALS} LEFT)
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    data-testid="btn-training-trial-exhausted"
                    className="flex-1 py-3 arcade-chamfer-sm font-display font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2 bg-slate-900 border border-rose-500/40 text-rose-300/80 cursor-not-allowed opacity-80"
                  >
                    <span>
                      TRAINING TRIALS USED (0/{MAX_TRAINING_TRIALS})
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  className="sm:w-auto px-5 py-3 arcade-skew-cta font-display font-black text-sm sm:text-base tracking-wider uppercase transition-transform hover:scale-[1.015] active:scale-[0.985] shadow-xl cursor-pointer flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950"
                  onClick={() => handleUnlock(selectedChar)}
                >
                  <Coins className="w-4 h-4" />
                  <span>UNLOCK · {selectedChar.price.toLocaleString()}C</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="w-full py-3 arcade-skew-cta font-display font-black italic text-lg tracking-wider uppercase transition-transform hover:scale-[1.015] active:scale-[0.985] shadow-xl cursor-pointer flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 shadow-amber-500/25"
                onClick={() => handleUnlock(selectedChar)}
              >
                <Coins className="w-5 h-5" />
                <span>UNLOCK FOR {selectedChar.price.toLocaleString()} COINS</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
    );
  }

  const isLegoLive = isLegoUniverseLive();

  return (
    <div
      className={`relative w-full h-full ${isLegoLive ? 'lego-baseplate' : 'bg-[#041c2e]'} text-slate-50 flex flex-col overflow-y-auto overflow-x-hidden ${
        isNarrowSafeArea ? '' : 'lg:overflow-hidden'
      } select-none box-border`}
      style={rightDeadZonePx > 0 ? { paddingRight: `${rightDeadZonePx}px` } : undefined}
    >
      <SummerWindBackdrop variant="roster" />

      {/* Top Roster Header */}
      <header
        className={`px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 z-20 shrink-0 ${
          isLegoLive
            ? 'bg-[#0B1628]/95 border-b-2 border-[#09111F] shadow-[0_4px_0_#09111F]'
            : 'border-b border-cyan-300/25 bg-[#052339]/95'
        }`}
      >
        <div className="flex items-center gap-2 sm:gap-3">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            className={`px-3 py-1.5 font-display font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 ${
              isLegoLive
                ? 'rounded-lg lego-brick-dark text-white hover:border-[#F5CD2F]'
                : 'rounded-xl bg-[#041d30] border border-cyan-300/35 hover:bg-cyan-950 text-cyan-100'
            }`}
            onClick={onBack}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>MENU</span>
          </motion.button>
          <button
            type="button"
            className={`p-2 cursor-pointer transition-colors ${
              isLegoLive
                ? 'rounded-lg lego-brick-dark text-amber-200 hover:text-[#F5CD2F]'
                : 'rounded-xl bg-[#041d30] border border-cyan-300/35 hover:bg-cyan-950 text-cyan-200 hover:text-amber-300'
            }`}
            onClick={onOpenSettings}
            title="Open Settings"
            aria-label="Open Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          {isInIframe && (
            <a
              href={typeof window !== 'undefined' ? window.location.href : '#'}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-2.5 py-1.5 font-num font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors ${
                isLegoLive
                  ? 'rounded-lg lego-brick-blue text-white'
                  : 'rounded-xl border border-cyan-400/40 bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-200'
              }`}
              title="Open directly in a new tab for native Chrome fullscreen"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>TAB</span>
            </a>
          )}
          {onToggleFullscreen && (
            <button
              type="button"
              className={`px-2.5 py-1.5 font-num font-bold text-xs cursor-pointer transition-colors flex items-center gap-1 ${
                isLegoLive
                  ? isFullscreen
                    ? 'rounded-lg lego-brick-yellow text-slate-950'
                    : 'rounded-lg lego-brick-dark text-slate-100'
                  : `rounded-xl border ${
                      isFullscreen
                        ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                        : 'bg-[#041d30] border-cyan-300/35 hover:bg-cyan-950 text-cyan-100'
                    }`
              }`}
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {isFullscreen && <span>EXIT</span>}
            </button>
          )}
          <div className="pl-1">
            <div className="flex items-center gap-1.5 text-[10px] font-num font-black uppercase tracking-widest text-[#F5CD2F] leading-none mb-0.5">
              {isLegoLive ? <Blocks className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
              <span>{isLegoLive ? LEGO_EVENT_SEASON_LABEL : SUMMER_WIND_EVENT.seasonLabel}</span>
            </div>
            <h1 className="font-display font-black italic text-lg sm:text-2xl tracking-wider text-white uppercase leading-none">
              SELECT FIGHTER
            </h1>
            <p className={`text-[10px] sm:text-[11px] font-num leading-tight mt-0.5 ${isLegoLive ? 'text-amber-100/85' : 'text-cyan-200/85'}`}>
              {matchType === 'ranked' && (
                <span>
                  Ranked vs <strong className="text-white">{opponentName}</strong> ({opponentRank || 'Challenger'}) · Stage:{' '}
                  <strong className="text-[#F5CD2F]">{ARENA_MAPS[selectedMapId].name}</strong>
                </span>
              )}
              {matchType === 'quick' && (
                <span>
                  Quick ·{' '}
                  <strong style={{ color: DIFFICULTIES[difficulty].color }}>
                    {difficulty === 'god' ? 'God Mode' : DIFFICULTIES[difficulty].label}
                  </strong>
                </span>
              )}
              {matchType === 'training' && (
                <span>
                  Training Dojo ·{' '}
                  <strong className="text-emerald-300">
                    {ARENA_MAPS[selectedMapId].name} (Free)
                  </strong>
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {matchType === 'training' && onTrainingMapChange && (
            <div
              className={`flex items-center gap-1 p-1 ${
                isLegoLive
                  ? 'bg-[#09111F] border-2 border-[#1e3a6d] rounded-lg'
                  : 'bg-[#041d30] border border-cyan-300/35 rounded-xl'
              }`}
            >
              {ARENA_MAP_LIST.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-testid={`select-training-map-${m.id}`}
                  onClick={() => onTrainingMapChange(m.id)}
                  className={`px-2.5 py-1 font-num font-bold text-[10px] sm:text-[11px] cursor-pointer transition-colors whitespace-nowrap ${
                    isLegoLive ? 'rounded-md' : 'rounded-lg'
                  } ${
                    selectedMapId === m.id
                      ? m.id === 'lego_world'
                        ? 'bg-[#F5CD2F] text-[#09111F] font-black border border-[#09111F]'
                        : m.id === 'miyagi_dojo'
                        ? 'bg-emerald-400 text-slate-950'
                        : m.id === 'frozen_tundra'
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-amber-300 text-slate-950'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {m.shortName}
                </button>
              ))}
            </div>
          )}
          {onOpenBuilder && (
            <button
              type="button"
              data-testid="btn-charselect-open-builder"
              onClick={() => {
                soundFx.playUiClick();
                onOpenBuilder();
              }}
              className={`px-3 py-1.5 font-display font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 ${
                isLegoLive
                  ? 'rounded-lg bg-[#6b21a8] hover:bg-[#7e22ce] border-2 border-[#09111F] shadow-[0_3px_0_#3b0764] text-purple-100'
                  : 'rounded-xl bg-purple-950/90 hover:bg-purple-800 border border-purple-300/60 text-purple-100'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>BUILD FIGHTER</span>
            </button>
          )}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handlePickRandom}
            className={`px-3 py-1.5 font-display font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 ${
              isLegoLive
                ? 'rounded-lg lego-brick-blue text-white'
                : 'rounded-xl bg-[#041d30] hover:bg-cyan-950 border border-cyan-300/40 text-cyan-200'
            }`}
            title="Pick a random unlocked fighter"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>RANDOM</span>
          </motion.button>
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 ${
              isLegoLive
                ? 'lego-brick-yellow rounded-lg text-slate-950'
                : 'bg-[#041d30] border border-amber-300/55 rounded-xl shadow-[0_0_16px_rgba(251,191,36,0.2)]'
            }`}
          >
            <Coins className={`w-3.5 h-3.5 ${isLegoLive ? 'text-slate-950' : 'text-amber-300'}`} />
            <span className={`text-xs sm:text-sm font-black font-num tabular-nums ${isLegoLive ? 'text-slate-950' : 'text-amber-100'}`}>
              {currentCoins.toLocaleString()}
            </span>
          </div>
        </div>
      </header>

      {/* Category Tabs & Fighter Search */}
      <div
        className={`px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 z-10 shrink-0 ${
          isLegoLive
            ? 'bg-[#0E1E38]/95 border-b-2 border-[#09111F]'
            : 'bg-[#041d30]/90 border-b border-cyan-300/20'
        }`}
      >
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto scrollbar-none w-full sm:w-auto">
          {CATEGORIES.map((tab) => {
            const isActive = activeCategory === tab.id;
            const count = CHARACTER_LIST.filter((c) => matchesCategory(c, tab.id)).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`relative px-3 py-1.5 text-[11px] sm:text-xs font-display font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  isActive ? 'text-slate-950' : isLegoLive ? 'text-slate-200 hover:text-white' : 'text-cyan-100/75 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="roster-category-active-sw"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className={`absolute inset-0 ${
                      isLegoLive
                        ? 'rounded-lg bg-[#F5CD2F] border-2 border-[#09111F] shadow-[0_2px_0_#9b7a00]'
                        : 'rounded-xl bg-gradient-to-r from-cyan-300 via-amber-300 to-rose-300'
                    }`}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className={`relative z-10 text-[10px] font-num ${isActive ? 'text-slate-900 font-black' : isLegoLive ? 'text-slate-400' : 'text-cyan-300/60'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${isLegoLive ? 'text-amber-300' : 'text-cyan-300/70'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search fighter or style..."
            aria-label="Search fighters"
            className={`w-full pl-8 pr-7 py-1.5 text-xs font-num text-white outline-none transition-colors ${
              isLegoLive
                ? 'bg-[#09111F] border-2 border-[#1e3a6d] focus:border-[#F5CD2F] rounded-lg placeholder:text-slate-400'
                : 'bg-[#031726]/90 border border-cyan-300/30 focus:border-amber-300 rounded-xl placeholder:text-cyan-200/45'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-200 hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split Roster Stage */}
      <div
        className={`relative z-10 flex-1 max-w-[1400px] w-full mx-auto p-3 sm:p-4 grid grid-cols-1 ${
          isNarrowSafeArea ? '' : 'lg:grid-cols-12 lg:min-h-0'
        } gap-4 items-stretch`}
      >
        {/* Left Column: Roster Grid */}
        <div className={`${isNarrowSafeArea ? '' : 'lg:col-span-6 lg:min-h-0'} flex flex-col gap-2`}>
          <div className="flex items-center justify-between px-0.5 shrink-0">
            <h2 className="font-display font-bold text-sm tracking-widest text-white uppercase flex items-center gap-2">
              {isLegoLive ? <Blocks className="w-3.5 h-3.5 text-[#F5CD2F]" /> : <Waves className="w-3.5 h-3.5 text-cyan-300" />}
              <span>FIGHTER ROSTER ({filteredList.length}/{CHARACTER_LIST.length})</span>
            </h2>
            <span className="text-[10px] font-num font-bold text-[#F5CD2F] uppercase tracking-wider">
              {isLegoLive ? 'SEASON 2 · LEGO UNIVERSE' : 'SUMMER WIND · CH. 1'}
            </span>
          </div>

          {customBuilds.length > 0 && (
            <div className="rounded-xl border-2 border-purple-400/55 bg-purple-950/35 p-2 shrink-0">
              <div className="flex items-center justify-between text-[10px] font-num font-black uppercase tracking-wider text-purple-200 mb-1.5 px-1">
                <span>MY CUSTOM FIGHTERS ({customBuilds.length})</span>
                {onOpenBuilder && (
                  <button
                    type="button"
                    onClick={onOpenBuilder}
                    className="text-amber-300 hover:underline cursor-pointer"
                  >
                    EDIT IN BUILDER →
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {customBuilds.map((cb) => {
                  const active = selectedId === cb.id;
                  return (
                    <button
                      key={cb.id}
                      type="button"
                      data-testid={`select-custom-${cb.id}`}
                      onClick={() => {
                        soundFx.playUiClick();
                        setSelectedId(cb.id);
                      }}
                      className={`text-left p-2 rounded-lg border-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-purple-900/85 border-white shadow-md'
                          : 'bg-[#0B1628]/95 border-purple-400/40 hover:border-purple-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9px] font-num font-black text-purple-200">
                          SLOT #{cb.slotIndex}
                        </span>
                        <span className="text-[8px] font-num font-black px-1 rounded bg-purple-300 text-slate-950">
                          CUSTOM
                        </span>
                      </div>
                      <div className="font-display font-black text-xs text-white uppercase truncate mt-0.5">
                        {cb.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredList.length === 0 ? (
            <div className="flex-1 rounded-xl border-2 border-dashed border-[#1e3a6d] bg-[#0B1628]/85 p-8 flex flex-col items-center justify-center text-center gap-3">
              <p className="text-sm font-display font-bold uppercase tracking-wide text-slate-100">
                No fighters match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className={`px-4 py-2 rounded-lg font-display font-black text-xs uppercase tracking-wider cursor-pointer ${
                  isLegoLive ? 'lego-cta-brick' : 'sw-wave-cta'
                }`}
              >
                <span>SHOW ALL FIGHTERS</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 auto-rows-max gap-2 lg:overflow-y-auto pr-1 content-start pb-2">
              {filteredList.map((char) => {
                const isSelected = char.id === selectedId;
                const isUnlocked = unlockedList.includes(char.id) || char.isFree;
                const canAfford = !isUnlocked && currentCoins >= char.price;
                const isLegoSpeedFighter = char.id === 'legomanspeed';
                const isBeachEventFighter = char.id === 'beachdude';
                const theme = getFighterTheme(char);
                const trialsLeft = isTrainingMode ? getRemainingTrainingTrials(char.id, trainingTrialsUsed) : 0;
                const masteryLvl = getFighterMasteryProgress(fighterMasteryXp?.[char.id] || 0).level;

                return (
                  <motion.button
                    type="button"
                    key={char.id}
                    onClick={() => {
                      soundFx.playUiClick();
                      setSelectedId(char.id);
                    }}
                    whileHover={{ y: -3, scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                    aria-label={`${char.name} - ${char.title}`}
                    className={`group text-left p-2.5 border-2 transition-colors cursor-pointer relative flex flex-col justify-between gap-1.5 ${
                      isLegoLive ? 'rounded-lg' : 'rounded-xl'
                    } ${
                      isSelected
                        ? isLegoLive
                          ? 'bg-[#122647] shadow-[0_4px_0_#09111F]'
                          : 'bg-[#08385a]'
                        : isLegoSpeedFighter
                        ? 'border-[#F5CD2F] bg-gradient-to-br from-[#2a120a] via-[#17284a] to-[#0B1628] shadow-[0_3px_0_#09111F] hover:border-yellow-200'
                        : isBeachEventFighter
                        ? 'border-amber-300/80 bg-gradient-to-br from-cyan-950/95 via-[#073452]/95 to-amber-950/55 hover:border-amber-200'
                        : canAfford
                        ? isLegoLive
                          ? 'border-emerald-400 bg-[#0d2a24] shadow-[0_3px_0_#09111F] hover:border-emerald-300'
                          : 'border-emerald-300/60 bg-[#052940]/90 hover:bg-[#073652] hover:border-emerald-200'
                        : isLegoLive
                        ? 'border-[#1e3a6d] bg-[#0B1628]/95 shadow-[0_3px_0_#09111F] hover:bg-[#11223d] hover:border-[#3b82f6]'
                        : 'border-cyan-300/20 bg-[#042034]/90 hover:bg-[#062d48] hover:border-cyan-300/50'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: theme.primary,
                            boxShadow: `0 12px 26px -10px ${theme.glow}, inset 0 0 0 1px ${theme.primary}66`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-start justify-between gap-1.5 shrink-0">
                      <div
                        className="w-7 h-7 rounded-md border-2 flex items-center justify-center font-display font-black italic text-[11px] shrink-0"
                        style={{
                          borderColor: theme.primary,
                          backgroundColor: `${theme.primary}25`,
                          color: theme.primary,
                        }}
                      >
                        {theme.code}
                      </div>

                      {isSelected ? (
                        isUnlocked ? (
                          <span className="text-[9px] font-num font-black px-1.5 py-0.5 rounded bg-white text-slate-950 uppercase tracking-wide">
                            ACTIVE
                          </span>
                        ) : isTrainingMode ? (
                          trialsLeft > 0 ? (
                            <span className="text-[9px] font-num font-black px-1.5 py-0.5 rounded bg-[#F5CD2F] text-slate-950 uppercase tracking-wide">
                              TRY {trialsLeft}/{MAX_TRAINING_TRIALS}
                            </span>
                          ) : (
                            <span className="text-[9px] font-num font-black px-1.5 py-0.5 rounded bg-rose-500 text-white uppercase tracking-wide">
                              0/{MAX_TRAINING_TRIALS} LEFT
                            </span>
                          )
                        ) : (
                          <span className={`text-[9px] font-num font-black px-1.5 py-0.5 rounded uppercase tracking-wide tabular-nums whitespace-nowrap shrink-0 ${canAfford ? 'bg-emerald-300 text-slate-950' : 'bg-[#F5CD2F] text-slate-950'}`}>
                            {canAfford ? 'UNLOCK!' : `${char.price.toLocaleString()}C`}
                          </span>
                        )
                      ) : isUnlocked ? (
                        <span className="text-[9px] font-num font-bold text-emerald-300 uppercase flex items-center gap-1">
                          {masteryLvl > 1 && <span className="text-cyan-200">LV.{masteryLvl}</span>}
                          <span>READY</span>
                        </span>
                      ) : isTrainingMode ? (
                        trialsLeft > 0 ? (
                          <span className="text-[9px] font-num font-bold text-[#F5CD2F]">
                            TRY {trialsLeft}/{MAX_TRAINING_TRIALS}
                          </span>
                        ) : (
                          <span className="text-[9px] font-num font-bold text-slate-400">
                            0/{MAX_TRAINING_TRIALS} USED
                          </span>
                        )
                      ) : canAfford ? (
                        <span className="text-[9px] font-num font-black px-1.5 py-0.5 rounded bg-emerald-400/20 border border-emerald-300/70 text-emerald-200 flex items-center gap-0.5">
                          <Unlock className="w-2.5 h-2.5" />
                          <span>NOW!</span>
                        </span>
                      ) : (
                        <span className="text-[9px] font-num font-bold flex items-center gap-0.5 text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                          <Lock className="w-2.5 h-2.5 opacity-80 shrink-0" />
                          {char.price.toLocaleString()}C
                        </span>
                      )}
                    </div>

                    <div className="shrink-0">
                      <div className="font-display font-black text-[15px] uppercase tracking-wide text-white leading-tight truncate flex items-center gap-1">
                        <span className="truncate">{char.name}</span>
                        {isLegoSpeedFighter && (
                          <span className="text-[8px] font-num font-black px-1 py-0.5 rounded bg-[#D01012] border border-[#F5CD2F] text-[#F5CD2F] shrink-0">
                            NEW · S2
                          </span>
                        )}
                        {!isLegoSpeedFighter && isBeachEventFighter && (
                          <span className="text-[8px] font-num font-black px-1 py-0.5 rounded bg-amber-300 text-slate-950 shrink-0">
                            EVENT
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-body text-slate-300 leading-tight truncate mt-0.5">
                        {char.title}
                      </div>
                    </div>

                    <div className={`flex items-center justify-between gap-1 pt-1 border-t text-[9px] font-num shrink-0 ${isLegoLive ? 'border-[#1e3a6d]' : 'border-cyan-300/15'}`}>
                      <span
                        className="font-bold truncate uppercase"
                        style={{ color: isSelected ? theme.primary : isLegoLive ? '#cbd5e1' : '#a5f3fc' }}
                      >
                        {theme.badgeText || `${char.comboCount}-HIT`}
                      </span>
                      <span className="text-slate-400 shrink-0 tabular-nums">SPD {char.speed}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Spotlight Brick Showcase & Action Lock-In */}
        <div
          className={`${
            isNarrowSafeArea ? '' : 'lg:col-span-6 lg:min-h-0 lg:overflow-hidden'
          } flex flex-col justify-between gap-3 ${
            isLegoLive ? 'lego-brick-card rounded-xl' : 'sw-ocean-glass rounded-2xl'
          } p-3.5 sm:p-4 relative overflow-hidden`}
          style={{
            borderTopColor: `${selectedTheme.primary}aa`,
          }}
        >
          {isLegoLive && (
            <div className="lego-stud-bar bg-[#F5CD2F] border-b-2 border-[#09111F] -mx-3.5 -mt-3.5 sm:-mx-4 sm:-mt-4 mb-1 shrink-0" />
          )}

          <DopamineBurst
            triggerKey={unlockBurstKey}
            label={`${selectedChar.name.toUpperCase()} UNLOCKED!`}
            sublabel={isLegoLive ? 'LEGO UNIVERSE CHAMPION READY' : 'SUMMER WIND CHAMPION READY'}
            particleCount={28}
            radius={150}
            accent="gold"
          />

          <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3">
            {/* Top Preview Stage + Core Stats */}
            <div className={`grid grid-cols-1 ${isNarrowSafeArea ? '' : 'sm:grid-cols-12'} gap-3.5 items-center`}>
              <div
                className={`${
                  isNarrowSafeArea ? '' : 'sm:col-span-5'
                } ${isLegoLive ? 'rounded-xl border-2 border-[#09111F]' : 'rounded-2xl border border-cyan-300/35'} flex flex-col items-center justify-center p-2 relative overflow-hidden min-h-[168px]`}
                style={{
                  background: `radial-gradient(circle at 50% 62%, ${selectedTheme.glow}, ${isLegoLive ? '#09111F' : '#041d30'} 74%)`,
                }}
              >
                <div className="relative z-10 w-full flex flex-col items-center">
                  {selectedChar.id === 'dragon2' ? (
                    <Dragon2SvgPreview />
                  ) : (
                    <canvas
                      ref={previewCanvasRef}
                      width={200}
                      height={185}
                      className="w-full h-auto max-w-[162px]"
                    />
                  )}
                  <div className="text-[10px] font-num text-amber-100 text-center pb-0.5 px-1 leading-tight">
                    {getStanceCaption(selectedChar)}
                  </div>
                  {selectedChar.id === 'galaxyman' && (
                    <div className="flex items-center gap-1.5 mt-1.5 pb-1" role="group" aria-label="Galaxy Man Skin">
                      {(['nebula_prime', 'crimson_eclipse'] as GalaxySkinId[]).map((skinId) => {
                        const active = galaxySkin === skinId;
                        const pal = GALAXY_SKINS[skinId];
                        return (
                          <button
                            key={skinId}
                            type="button"
                            data-testid={`galaxy-skin-${skinId}`}
                            onClick={() => handleSelectGalaxySkin(skinId)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-num font-bold border transition-colors cursor-pointer ${
                              active
                                ? skinId === 'crimson_eclipse'
                                  ? 'bg-rose-500/40 border-rose-300 text-rose-100'
                                  : 'bg-cyan-500/35 border-cyan-300 text-cyan-100'
                                : 'bg-[#0B1628]/90 border-slate-600 text-slate-300 hover:text-white'
                            }`}
                          >
                            {pal.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className={`${isNarrowSafeArea ? '' : 'sm:col-span-7'} flex flex-col gap-2`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rotate-45 shrink-0"
                      style={{ backgroundColor: selectedTheme.primary }}
                    />
                    <h3 className="font-display font-black italic text-2xl sm:text-3xl text-white uppercase tracking-wide leading-none">
                      {selectedChar.name}
                    </h3>
                  </div>
                  <span className="text-[10px] font-num uppercase text-[#F5CD2F] shrink-0 font-bold">
                    {selectedChar.category} · {selectedChar.comboCount}-HIT
                  </span>
                </div>

                <p className="text-xs font-body text-slate-200 leading-relaxed line-clamp-3">
                  {selectedChar.tagline}
                </p>

                <div className="space-y-2 mt-1 text-[10px] font-num">
                  {[
                    { label: 'SPEED', val: selectedChar.stats.speed, color: selectedTheme.primary },
                    { label: 'COMBO FLOW', val: selectedChar.stats.combos, color: selectedChar.accentColor },
                    { label: 'POWER & KNOCKBACK', val: selectedChar.stats.power, color: '#ef4444' },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <div className="flex justify-between text-slate-300 mb-0.5">
                        <span>{stat.label}</span>
                        <span className="font-bold text-white">{stat.val}/10</span>
                      </div>
                      <div className={`w-full h-2 overflow-hidden ${isLegoLive ? 'bg-[#09111F] border border-[#1e3a6d] rounded-sm' : 'bg-[#021422] border border-cyan-300/25 rounded-full'}`}>
                        <motion.div
                          key={`${selectedChar.id}-${stat.label}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${stat.val * 10}%` }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className={`h-full ${isLegoLive ? 'rounded-sm' : 'rounded-full'}`}
                          style={{ backgroundColor: stat.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Ultimate Arts Grid */}
            <div className={`border-t pt-3 space-y-2 ${isLegoLive ? 'border-[#1e3a6d]' : 'border-cyan-300/20'}`}>
              <h4 className="font-display font-bold text-sm tracking-widest text-[#F5CD2F] uppercase flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#F5CD2F]" />
                <span>
                  {selectedChar.id === 'elemental'
                    ? 'ALL-CUTSCENE ULTIMATES (C/V: 100% METER · B: 18S COOLDOWN)'
                    : selectedChar.ultimates.ult6
                    ? '8 EVOLVING ULTIMATES (100% METER)'
                    : 'DEDICATED ULTIMATE ARTS (100% METER)'}
                </span>
              </h4>

              <div
                className={`grid grid-cols-1 ${
                  selectedChar.ultimates.ult4
                    ? 'sm:grid-cols-2'
                    : selectedChar.ultimates.ult3
                    ? 'sm:grid-cols-3'
                    : 'sm:grid-cols-2'
                } gap-2`}
              >
                {showcaseUltimates.map((ult, idx) => (
                  <div
                    key={ult.key}
                    className={`p-2.5 flex flex-col justify-between ${
                      isLegoLive ? 'rounded-lg bg-[#09111F]/95 border-2' : 'rounded-xl bg-[#041d30]/90 border'
                    } ${
                      selectedChar.ultimates.ult5 && !selectedChar.ultimates.ult6 && idx === 4 ? 'sm:col-span-2' : ''
                    }`}
                    style={{ borderColor: `${ult.color}66` }}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1 gap-1.5">
                        <span className="font-display font-black text-sm uppercase tracking-wide leading-tight" style={{ color: ult.color }}>
                          {ult.data.name}
                        </span>
                        <span
                          className="text-[9px] font-num font-bold rounded border px-1.5 py-0.5 shrink-0"
                          style={{
                            color: ult.color,
                            borderColor: `${ult.color}66`,
                            backgroundColor: `${ult.color}20`,
                          }}
                        >
                          {ult.key}
                        </span>
                      </div>
                      <p className="text-[11px] font-body text-slate-200 leading-snug">
                        {ult.data.description}
                      </p>
                    </div>
                    <div className="mt-1.5 text-[10px] font-num font-bold" style={{ color: ult.color }}>
                      {selectedChar.id === 'elemental' && idx === 2
                        ? `18s Cooldown · No Meter · ${ult.data.damage} DMG`
                        : `${ult.data.badge} · ${ult.data.damage} DMG`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Lock-In / Unlock / Training Trial Bar */}
          <div className={`pt-2 border-t space-y-2 shrink-0 ${isLegoLive ? 'border-[#1e3a6d]' : 'border-cyan-300/20'}`}>
            <AnimatePresence>
              {unlockSuccessNotice && (
                <motion.div
                  data-testid="unlock-success-banner"
                  initial={{ opacity: 0, scale: 0.96, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="px-3 py-2 rounded-lg bg-emerald-950/90 border-2 border-emerald-300 text-emerald-100 text-xs font-display font-black tracking-wider uppercase text-center flex items-center justify-center gap-2 shadow-lg"
                >
                  <Sparkles className="w-4 h-4 text-[#F5CD2F] shrink-0" />
                  <span>{unlockSuccessNotice}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                </motion.div>
              )}
              {unlockNotice && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="px-3 py-2 rounded-lg bg-rose-950/90 border-2 border-rose-400/70 text-rose-100 text-xs font-num text-center"
                >
                  {unlockNotice}
                </motion.div>
              )}
            </AnimatePresence>

            {isSelectedUnlocked ? (
              <button
                type="button"
                className={`w-full py-3 font-display font-black italic text-lg sm:text-xl tracking-wider uppercase transition-transform hover:scale-[1.015] active:scale-[0.985] shadow-xl cursor-pointer flex items-center justify-center gap-2 ${
                  isLegoLive ? 'rounded-lg border-2 border-[#09111F]' : 'rounded-xl'
                }`}
                style={{
                  background: `linear-gradient(135deg, ${selectedTheme.primary}, ${selectedTheme.secondary})`,
                  color: selectedTheme.textOnPrimary,
                  boxShadow: isLegoLive ? '0 4px 0 #09111F' : `0 12px 28px -8px ${selectedTheme.glow}`,
                }}
                onClick={() => onConfirm(selectedId)}
              >
                <Flame className="w-5 h-5" />
                <span>LOCK IN {selectedChar.name.toUpperCase()}</span>
              </button>
            ) : isTrainingMode ? (
              <div className="flex flex-col sm:flex-row gap-2">
                {selectedRemainingTrials > 0 ? (
                  <button
                    type="button"
                    data-testid="btn-training-trial"
                    className={`flex-1 py-3 font-display font-black text-sm sm:text-base tracking-wider uppercase transition-transform hover:scale-[1.015] active:scale-[0.985] shadow-xl cursor-pointer flex items-center justify-center gap-2 ${
                      isLegoLive
                        ? 'rounded-lg lego-brick-blue text-white'
                        : 'rounded-xl bg-gradient-to-r from-cyan-300 to-sky-400 text-slate-950'
                    }`}
                    onClick={() => handleStartTrainingTrial(selectedChar)}
                  >
                    <span>
                      TRY IN TRAINING ({selectedRemainingTrials}/{MAX_TRAINING_TRIALS} LEFT)
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    data-testid="btn-training-trial-exhausted"
                    className="flex-1 py-3 rounded-lg font-display font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2 bg-[#09111F] border-2 border-rose-400/50 text-rose-200/80 cursor-not-allowed opacity-80"
                  >
                    <span>
                      TRAINING TRIALS USED (0/{MAX_TRAINING_TRIALS})
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  className={`sm:w-auto px-5 py-3 font-display font-black text-sm sm:text-base tracking-wider uppercase cursor-pointer flex items-center justify-center gap-1.5 ${
                    isLegoLive ? 'rounded-lg lego-cta-brick' : 'rounded-xl sw-wave-cta'
                  }`}
                  onClick={() => handleUnlock(selectedChar)}
                >
                  <Coins className="w-4 h-4" />
                  <span>UNLOCK · {selectedChar.price.toLocaleString()}C</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={`w-full py-3 font-display font-black italic text-lg tracking-wider uppercase cursor-pointer flex items-center justify-center gap-2 ${
                  isLegoLive ? 'rounded-lg lego-cta-brick' : 'rounded-xl sw-wave-cta'
                }`}
                onClick={() => handleUnlock(selectedChar)}
              >
                <Coins className="w-5 h-5" />
                <span>UNLOCK FOR {selectedChar.price.toLocaleString()} COINS</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
