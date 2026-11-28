/**
 * Custom Character Builder progression, shard wallet, Young Girl tutorial steps,
 * full-roster part/move/ultimate catalogs, and AI opponent integration.
 */

import {
  CharacterConfig,
  CharacterId,
  CHARACTER_LIST,
  PLAYABLE_CHARACTERS,
  UltimateMoveConfig,
} from './characters';
import { DifficultyMode, DIFFICULTIES } from './ranks';

export type CustomCharacterId = 'custom_1' | 'custom_2' | 'custom_3' | 'custom_4';
export type AnyFighterId = CharacterId | CustomCharacterId;

export const CUSTOM_CHARACTER_IDS: CustomCharacterId[] = [
  'custom_1',
  'custom_2',
  'custom_3',
  'custom_4',
];

export const MAX_CUSTOM_SLOTS = 4;
export const BUILDER_CHAPTER_ID = 'summer_wind_ch1';
export const BUILDER_CHAPTER_BADGE = 'CHAPTER 1 EXCLUSIVE · SUMMER WIND';
export const BUILDER_UNLOCK_PURPLE_SHARDS = 160;

export const STARTER_BLUEPRINT_IDS: CharacterId[] = [
  'white',
  'white2',
  'boxer',
  'lightning',
  'dragon',
  'bubblegum',
];

export const SKIN_TONE_PRESETS: { id: string; label: string; color: string }[] = [
  { id: 'warm_tan', label: 'Warm Tan', color: '#e0ac69' },
  { id: 'peach', label: 'Fair Peach', color: '#ffdbac' },
  { id: 'amber_bronze', label: 'Bronze', color: '#c68642' },
  { id: 'deep_umber', label: 'Deep Umber', color: '#8d5524' },
  { id: 'pale_porcelain', label: 'Porcelain', color: '#f8e2d4' },
  { id: 'crimson_oni', label: 'Oni Red', color: '#ef4444' },
  { id: 'abyssal_jade', label: 'Bio Jade', color: '#10b981' },
  { id: 'astral_violet', label: 'Void Violet', color: '#a855f7' },
  { id: 'cyber_chrome', label: 'Cyber Steel', color: '#cbd5e1' },
  { id: 'gold_sage', label: 'Kurama Gold', color: '#facc15' },
];

export const SLOT_UNLOCK_COSTS: Record<number, { coins: number; diamondShards: number }> = {
  2: { coins: 3_500_000, diamondShards: 25 },
  3: { coins: 6_000_000, diamondShards: 50 },
  4: { coins: 10_000_000, diamondShards: 90 },
};

export type M1VisualStyleId =
  | 'kinetic'
  | 'slash'
  | 'fire'
  | 'lightning'
  | 'water'
  | 'cosmic'
  | 'shadow'
  | 'candy'
  | 'brick'
  | 'heavy';

export interface M1VisualStyleOption {
  id: M1VisualStyleId;
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  trailShape: 'ring' | 'arc' | 'flame' | 'bolt' | 'splash' | 'star' | 'tendril' | 'bubble' | 'stud' | 'shock';
}

export const M1_VISUAL_STYLES: M1VisualStyleOption[] = [
  {
    id: 'kinetic',
    name: 'Golden Kinetic Shock',
    description: 'Crisp shock-rings and golden punch aftershocks on every strike.',
    primaryColor: '#fbbf24',
    secondaryColor: '#ffffff',
    trailShape: 'ring',
  },
  {
    id: 'slash',
    name: 'Crimson Blade Arcs',
    description: 'Razor steel crescent waves slicing cleanly through each swing.',
    primaryColor: '#f43f5e',
    secondaryColor: '#e2e8f0',
    trailShape: 'arc',
  },
  {
    id: 'fire',
    name: 'Infernal Dragon Flame',
    description: 'Roaring ember bursts and scorched orange impact flares.',
    primaryColor: '#f97316',
    secondaryColor: '#fde047',
    trailShape: 'flame',
  },
  {
    id: 'lightning',
    name: 'Speedforce Volt Bolts',
    description: 'Crackling cyan & gold lightning arcs tearing around your fists.',
    primaryColor: '#38bdf8',
    secondaryColor: '#facc15',
    trailShape: 'bolt',
  },
  {
    id: 'water',
    name: 'Hydro Pressure Splash',
    description: 'Pressurized aqua jets and foamy tidal crests on contact.',
    primaryColor: '#0ea5e9',
    secondaryColor: '#67e8f9',
    trailShape: 'splash',
  },
  {
    id: 'cosmic',
    name: 'Nebula Starlight',
    description: 'Radiant 4-point star bursts and astral violet nebula trails.',
    primaryColor: '#a855f7',
    secondaryColor: '#38bdf8',
    trailShape: 'star',
  },
  {
    id: 'shadow',
    name: 'Abyssal Bio-Tendril',
    description: 'Dark violet-emerald whip arcs and eerie energy sparks.',
    primaryColor: '#10b981',
    secondaryColor: '#c084fc',
    trailShape: 'tendril',
  },
  {
    id: 'candy',
    name: 'Bubble Pop Burst',
    description: 'Glossy pink & cyan candy bubbles popping off every M1.',
    primaryColor: '#ec4899',
    secondaryColor: '#38bdf8',
    trailShape: 'bubble',
  },
  {
    id: 'brick',
    name: 'Stud Brick Shatter',
    description: 'Flying ABS plastic studs & colorful block bursts on hit.',
    primaryColor: '#facc15',
    secondaryColor: '#ef4444',
    trailShape: 'stud',
  },
  {
    id: 'heavy',
    name: 'Tectonic Seismic Crush',
    description: 'Heavy matte rock impact dust & deep earth-shaker shockwaves.',
    primaryColor: '#94a3b8',
    secondaryColor: '#f59e0b',
    trailShape: 'shock',
  },
];

export type UltSlotNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface UltimateSelection {
  charId: CharacterId;
  slot: UltSlotNumber;
}

export type BodyBuildStyle = 'flesh' | 'armored' | 'stick';

export interface PartTransform {
  offsetX: number;
  offsetY: number;
  scale: number;
  angleDeg: number;
}

export interface PartPlacements {
  head: PartTransform;
  torso: PartTransform;
  arms: PartTransform;
  legs: PartTransform;
}

export function createDefaultPartPlacements(): PartPlacements {
  return {
    head: { offsetX: 0, offsetY: 0, scale: 1.0, angleDeg: 0 },
    torso: { offsetX: 0, offsetY: 0, scale: 1.0, angleDeg: 0 },
    arms: { offsetX: 0, offsetY: 0, scale: 1.0, angleDeg: 0 },
    legs: { offsetX: 0, offsetY: 0, scale: 1.0, angleDeg: 0 },
  };
}

export interface CustomCharacterBuild {
  id: CustomCharacterId;
  slotIndex: number;
  name: string;
  description: string;
  bodyStyle: BodyBuildStyle;
  skinTone: string;
  limbBulk: number;
  powerFocus: number;
  agilityFocus: number;
  headPartId: CharacterId;
  torsoPartId: CharacterId;
  armsPartId: CharacterId;
  legsPartId: CharacterId;
  partPlacements: PartPlacements;
  primaryColor: string;
  accentColor: string;
  m1VisualStyle: M1VisualStyleId;
  m1TrailColorOverride?: string;
  scaleMultiplier: number;
  m1SourceId: CharacterId;
  farM1SourceId: CharacterId;
  uppercutSourceId: CharacterId;
  ult1Source: UltimateSelection;
  ult2Source: UltimateSelection;
  ult3Source?: UltimateSelection;
  ult4Source?: UltimateSelection;
  updatedAt: number;
}

export interface ShardWallet {
  purpleShards: number;
  diamondShards: number;
  builderUnlocked: boolean;
  unlockedSlots: number;
  tutorialCompleted: boolean;
  unlockedBlueprintIds: CharacterId[];
  builds: CustomCharacterBuild[];
}

export type YoungGirlPose = 'wave' | 'point' | 'think' | 'cheer' | 'proud';

export interface TutorialStep {
  id: 'welcome' | 'identity' | 'parts' | 'm1_style' | 'specials_ults' | 'ready';
  title: string;
  pose: YoungGirlPose;
  speaker: string;
  dialogue: string;
  hint: string;
  targetTab?: 'identity' | 'parts' | 'm1' | 'attacks' | 'vault';
}

export const YOUNG_GIRL_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Chapter 1 Exclusive · Fighter Forge!',
    pose: 'wave',
    speaker: 'Young Girl',
    dialogue:
      "You actually grinded out 160 Purple Shards! This Flesh Fighter Forge is ONLY open during Chapter 1: Summer Wind. I'm Young Girl, and I'll walk you through assembling a full flesh warrior!",
    hint: 'Click Next to begin sculpting your flesh fighter body.',
    targetTab: 'identity',
  },
  {
    id: 'identity',
    title: 'Step 1 · Flesh Body, Skin & Stats',
    pose: 'point',
    speaker: 'Young Girl',
    dialogue:
      "Name your fighter, write their lore, and sculpt their real flesh build—pick Flesh, Armored, or Stick, tune muscle bulk, skin tone, and trade Power vs Speed while watching your stat increases & decreases live!",
    hint: 'Customize Body Style, Skin Tone, Scale, Bulk, and Power/Agility sliders.',
    targetTab: 'identity',
  },
  {
    id: 'parts',
    title: 'Step 2 · Drag & Place Parts Directly!',
    pose: 'think',
    speaker: 'Young Girl',
    dialogue:
      "Want Tentacle Man's 6 tentacles, Dragon wings, or Lego claws? Grab any unlocked Fighter Piece and literally DRAG & PLACE them directly on your character on the left—shift position, scale, and angle!",
    hint: 'Drag parts directly on the preview canvas or tweak X/Y/Angle.',
    targetTab: 'parts',
  },
  {
    id: 'm1_style',
    title: 'Step 3 · Choose M1s & Visual Effects',
    pose: 'point',
    speaker: 'Young Girl',
    dialogue:
      "Now pick whose M1 combo string your fighter uses AND style how every hit looks—crimson slash waves, bio-tendrils, fire bursts, or custom trail colors!",
    hint: 'Select an M1 Combo Source and an M1 Visual Look.',
    targetTab: 'm1',
  },
  {
    id: 'specials_ults',
    title: 'Step 4 · Preview & Equip Ultimates!',
    pose: 'cheer',
    speaker: 'Young Girl',
    dialogue:
      "Don't guess what an Ultimate does! Click any Far M1, Uppercut, or any of all 138 Ultimates to watch an animated Live Ultimate Preview right here before equipping it!",
    hint: 'Click any Ultimate to preview its animation and damage breakdown.',
    targetTab: 'attacks',
  },
  {
    id: 'ready',
    title: 'Grind Matches · Collect All 39 Pieces!',
    pose: 'proud',
    speaker: 'Young Girl',
    dialogue:
      "Keep playing Ranked and Quick matches to drop more Fighter Pieces from the 39-fighter roster before Chapter 1 ends! Beware: AIs can copy your custom fighter too. Extra slots cost massive Coins & Diamond Shards!",
    hint: 'Save your build and jump into a Match or Training Dojo!',
    targetTab: 'vault',
  },
];

export interface PartSourceEntry {
  id: CharacterId;
  name: string;
  color: string;
  accentColor: string;
  headLabel: string;
  torsoLabel: string;
  armsLabel: string;
  legsLabel: string;
}

const PART_OVERRIDE_LABELS: Partial<
  Record<CharacterId, { head: string; torso: string; arms: string; legs: string }>
> = {
  white: { head: 'Classic Pro Band', torso: 'White Stickman Core', arms: 'Kinetic Wraps', legs: 'Balanced Stride' },
  white2: { head: 'Platinum Headband', torso: 'Apex Kinetic Sash', arms: 'Golden Knuckle Wraps', legs: 'Flow Step Wraps' },
  lightning: { head: 'Flash Winged Cowl', torso: 'Scarlet Bolt Chest', arms: 'Speedforce Gauntlets', legs: 'Golden Speed Boots' },
  dragon: { head: 'Infernal Horn Helm', torso: 'Dragon Crest Gi', arms: 'Ember Fist Wraps', legs: 'Dragon Skater Feet' },
  dragon2: { head: 'Elder Wyrm Skull', torso: 'Winged Dragon Core', arms: 'Molten Dragon Claws', legs: 'Wyrm Talons & Tail' },
  bubblegum: { head: 'Pink Bubble Hair', torso: 'Pop Star Vest', arms: 'Gum Sword Hands', legs: 'Pop Bounce Boots' },
  bubblegum2: { head: 'Twin Space-Buns & Visor', torso: 'Candy Collar Jacket', arms: 'Taffy Pop Gloves', legs: 'Candy Dash Sneakers' },
  titan: { head: 'Colossal Titan Brow', torso: 'Goliath Iron Chestplate', arms: 'Giant Crusher Fists', legs: 'Earthshaker Greaves' },
  master: { head: 'Tactical Ops Mask', torso: 'Spec-Ops Rig & Harness', arms: 'Karambit & Tactical Gloves', legs: 'Combat Boots' },
  light: { head: 'Solar Halo Crown', torso: 'Luminous Mantle & Planet', arms: 'Radiant Photon Hands', legs: 'Celestial Hover Aura' },
  superman: { head: 'Kryptonian Curl & Laser Eyes', torso: 'S-Crest Suit & Crimson Cape', arms: 'Man of Steel Cuffs', legs: 'Crimson Flight Boots' },
  mech: { head: 'Arc-Welder Visor', torso: 'Forge Exo-Pack & Reactor', arms: 'Hydraulic Piston Gauntlets', legs: 'Thruster Servo Boots' },
  cloner: { head: 'Holo-Tracker Visor', torso: 'Emerald Mirage Rig', arms: 'Phase Emitter Blades', legs: 'Holo-Ribbon Stride' },
  qattara: { head: 'Ronin Hairband', torso: 'Twin Back Scabbards & Sash', arms: 'Damascus Qattara Sabres', legs: 'Swift Ronin Sandals' },
  lightning2: { head: 'Storm God Crown & Visor', torso: '6-Orb Thunder Halo', arms: 'Storm Plasma Bracers', legs: 'Ascended Warp Greaves' },
  spiderman: { head: 'Spider-Lens Mask', torso: 'Classic Web Suit & Spider', arms: 'Web-Shooters & Waldoes', legs: 'Acrobat Web Boots' },
  crag: { head: 'Granite Monolith Brow', torso: 'SPG Runic Rock Torso', arms: 'Colossal Boulder Fists', legs: 'Seismic Stomp Boots' },
  boxer: { head: 'Ring Champion Headband', torso: 'Championship Gold Belt', arms: 'Heavy Crimson Boxing Gloves', legs: 'Heavyweight Ring Boots' },
  mecca: { head: 'Detachable Sensor Head', torso: 'Modular Cyber Core', arms: 'Magnetic Detach Gauntlets', legs: 'Hover Mag-Boots' },
  tentacle: { head: 'Abyssal Glowing Eyes', torso: 'Bio-Harness & 6 Tentacles', arms: 'Slimy Whip Tendrils', legs: 'Slithering Tentacle Base' },
  tentacle2: { head: 'Iron-Spider Mask', torso: '6 Crimson-Gold Waldoes', arms: 'Armored Spider Claws', legs: 'Iron-Web Greaves' },
  warrior: { head: 'Iron-Knuckle Brow', torso: 'Battle-Scarred Vest', arms: 'Heavy Iron Knuckles', legs: 'Brawler Stance Boots' },
  warrior2: { head: 'Dreadnought War Helm', torso: 'Spiked Iron Pauldrons', arms: 'Dread Gauntlet Clubs', legs: 'Siege Tank Greaves' },
  aimbot: { head: 'HUD Target-Lock Visor', torso: 'Cyber Precision Core', arms: 'Auto-Lock Gauntlets', legs: 'Zero-Lag Sprint Boots' },
  gungirl: { head: 'Tactical Hair & Ear-Com', torso: 'Ammo Bandolier Vest', arms: 'Dual Pistols / AK-47 / RPG', legs: 'Spec-Ops Combat Boots' },
  monkeyking: { head: 'Golden Diadem Crown', torso: 'Imperial Sage Armor', arms: 'Ruyi Jingu Bang Staff', legs: 'Nimbus Cloud Footwork' },
  monkeyking2: { head: 'Celestial Buddha Crown', torso: 'Dharma Halo & Red Cape', arms: 'Blazing Extending Staff', legs: 'Golden Nimbus Hover' },
  legoman: { head: 'Classic Yellow Minifig Head', torso: 'Studded Brick Torso', arms: 'C-Claw Brick Hands', legs: 'Articulated Brick Legs' },
  legoman2: { head: 'Animated Spider-Lego Mask', torso: 'Web-Printed Brick Torso', arms: 'Web-Slinging C-Claws', legs: 'Dual-Molded Brick Boots' },
  legoman3: { head: 'Propeller Cap & 12 Moods', torso: 'Audacity Overalls Brick', arms: 'Prop-Wielding C-Claws', legs: 'Goofy Stomp Bricks' },
  legomanspeed: { head: 'Scarlet Flash Cowl & Stud', torso: 'Lightning Bolt Brick Torso', arms: 'Gold-Cuff Speed C-Claws', legs: 'Yellow Flash Speed Boots' },
  gangster: { head: 'Fedora, Shades & Lit Blunt', torso: 'Mafia Pinstripe Suit & Tie', arms: 'Gold Signet & Tommy Gun', legs: 'Syndicate Dress Shoes' },
  galaxyman: { head: 'Starlight Void Helm', torso: 'Swirling Nebula Wings & Cape', arms: 'Astral Gauntlets', legs: 'Orbiting Moon Aura' },
  elemental: { head: 'Magma-Vein Crag Crown', torso: 'Basalt Earth Golem Chest', arms: 'Giant Tectonic Boulders', legs: 'Volcanic Pillar Boots' },
  nova: { head: 'Radiant Starlight Hair', torso: 'Solar Valkyrie Cape', arms: 'Starlight Fury Fists', legs: 'Anti-Gravity Star Hover' },
  waterboy: { head: 'Tidal Crest Hair', torso: 'Flowing Liquid Ocean Cape', arms: 'Hydro Whip Bracers', legs: 'Ocean Surf Aura' },
  beachdude: { head: 'Surfer Shades & Sun Hair', torso: 'Summer Board Shorts & Lei', arms: 'Tidal Surfboard Hands', legs: 'Wave Rider Flip-Flops' },
  naruto: { head: 'Hidden Leaf Headband', torso: 'Orange Shinobi Jumpsuit', arms: 'Rasengan & Kunai Hands', legs: 'Shinobi Sandals' },
  narutorage1: { head: 'Kyuubi Ears & Feral Glare', torso: 'Bubbling 1-Tail Chakra Cloak', arms: 'Serrated Red Chakra Claws', legs: 'All-Fours Beast Stance' },
  narutokurama: { head: 'Golden Chakra Horns', torso: 'Six-Paths Cloak & Truth Orbs', arms: 'Golden Kurama Claws', legs: 'Kurama Flame Aura' },
};

export const ALL_PART_SOURCES: PartSourceEntry[] = CHARACTER_LIST.map((char) => {
  const labels = PART_OVERRIDE_LABELS[char.id];
  return {
    id: char.id,
    name: char.name,
    color: char.color,
    accentColor: char.accentColor,
    headLabel: labels?.head ?? `${char.name} Head`,
    torsoLabel: labels?.torso ?? `${char.name} Torso`,
    armsLabel: labels?.arms ?? `${char.name} Arms`,
    legsLabel: labels?.legs ?? `${char.name} Legs`,
  };
});

export interface M1CatalogEntry {
  charId: CharacterId;
  charName: string;
  moveName: string;
  comboCount: number;
  damage: number;
  description: string;
  color: string;
  recommendedVisualStyle: M1VisualStyleId;
}

const VISUAL_STYLE_BY_CHAR: Partial<Record<CharacterId, M1VisualStyleId>> = {
  white: 'kinetic',
  white2: 'kinetic',
  lightning: 'lightning',
  lightning2: 'lightning',
  dragon: 'fire',
  dragon2: 'fire',
  bubblegum: 'candy',
  bubblegum2: 'candy',
  titan: 'heavy',
  crag: 'heavy',
  master: 'slash',
  qattara: 'slash',
  light: 'cosmic',
  galaxyman: 'cosmic',
  nova: 'cosmic',
  superman: 'fire',
  mech: 'heavy',
  mecca: 'lightning',
  cloner: 'shadow',
  tentacle: 'shadow',
  tentacle2: 'shadow',
  spiderman: 'slash',
  boxer: 'heavy',
  warrior: 'heavy',
  warrior2: 'heavy',
  aimbot: 'lightning',
  gungirl: 'slash',
  monkeyking: 'fire',
  monkeyking2: 'fire',
  legoman: 'brick',
  legoman2: 'brick',
  legoman3: 'brick',
  legomanspeed: 'lightning',
  gangster: 'kinetic',
  elemental: 'heavy',
  waterboy: 'water',
  beachdude: 'water',
  naruto: 'fire',
  narutorage1: 'fire',
  narutokurama: 'lightning',
};

export const ALL_M1_CATALOG: M1CatalogEntry[] = CHARACTER_LIST.map((char) => {
  const closeMove =
    char.moves.find((m) => /hit|punch|jab|combo|claw|blade|taijutsu|gloves|crusher|prop|mobster|surf/i.test(m.name) && !/far/i.test(m.name)) ||
    char.moves[0];
  return {
    charId: char.id,
    charName: char.name,
    moveName: closeMove?.name ?? `${char.name} ${char.comboCount}-Hit Combo`,
    comboCount: char.comboCount,
    damage: closeMove?.damage || 45,
    description: closeMove?.description ?? char.tagline,
    color: char.color,
    recommendedVisualStyle: VISUAL_STYLE_BY_CHAR[char.id] ?? 'kinetic',
  };
});

export interface SpecialCatalogEntry {
  charId: CharacterId;
  charName: string;
  moveName: string;
  damage: number;
  description: string;
  color: string;
}

export const ALL_FAR_M1_CATALOG: SpecialCatalogEntry[] = CHARACTER_LIST.map((char) => {
  const farMove = char.moves.find((m) => /far/i.test(m.name) || /far/i.test(m.command));
  return {
    charId: char.id,
    charName: char.name,
    moveName: farMove?.name ?? `${char.name} Dash Strike`,
    damage: farMove?.damage ?? 22,
    description:
      farMove?.description ??
      `Closes distance rapidly with ${char.name}'s signature long-range burst or rush punch.`,
    color: char.accentColor || char.color,
  };
});

export const ALL_UPPERCUT_CATALOG: SpecialCatalogEntry[] = CHARACTER_LIST.map((char) => {
  const upMove = char.moves.find((m) => /up/i.test(m.command) && !/far/i.test(m.name));
  return {
    charId: char.id,
    charName: char.name,
    moveName: upMove?.name ?? `${char.name} Rising Uppercut`,
    damage: upMove?.damage ?? 26,
    description:
      upMove?.description ?? `Launches opponents skyward with ${char.name}'s signature rising attack.`,
    color: char.color,
  };
});

export interface UltimateCatalogEntry {
  key: string;
  charId: CharacterId;
  charName: string;
  slot: UltSlotNumber;
  name: string;
  badge: string;
  damage: number;
  description: string;
  color: string;
}

const ULT_SLOTS: UltSlotNumber[] = [1, 2, 3, 4, 5, 6, 7, 8];

export const ALL_ULTIMATE_CATALOG: UltimateCatalogEntry[] = CHARACTER_LIST.flatMap((char) => {
  const entries: UltimateCatalogEntry[] = [];
  for (const slot of ULT_SLOTS) {
    const ultKey = `ult${slot}` as keyof CharacterConfig['ultimates'];
    const ult = char.ultimates[ultKey] as UltimateMoveConfig | undefined;
    if (ult) {
      entries.push({
        key: `${char.id}:ult${slot}`,
        charId: char.id,
        charName: char.name,
        slot,
        name: ult.name,
        badge: ult.badge,
        damage: ult.damage,
        description: ult.description,
        color: char.accentColor || char.color,
      });
    }
  }
  return entries;
});

const STORAGE_KEY = 'stickman_custom_builder_v1';

export function isCustomCharacterId(id: string | null | undefined): id is CustomCharacterId {
  return typeof id === 'string' && CUSTOM_CHARACTER_IDS.includes(id as CustomCharacterId);
}

export function createDefaultCustomBuild(slotIndex: number): CustomCharacterBuild {
  const safeSlot = Math.max(1, Math.min(MAX_CUSTOM_SLOTS, Math.floor(slotIndex)));
  const id = `custom_${safeSlot}` as CustomCharacterId;
  return {
    id,
    slotIndex: safeSlot,
    name: safeSlot === 1 ? 'Shadow Striker' : `Custom Fighter ${safeSlot}`,
    description: 'Forged in Chapter 1: Summer Wind with mixed flesh parts, M1s, and ultimates.',
    bodyStyle: 'flesh',
    skinTone: '#e0ac69',
    limbBulk: 1.08,
    powerFocus: 0,
    agilityFocus: 0,
    headPartId: 'lightning',
    torsoPartId: 'dragon',
    armsPartId: 'boxer',
    legsPartId: 'white2',
    partPlacements: createDefaultPartPlacements(),
    primaryColor: '#a855f7',
    accentColor: '#38bdf8',
    m1VisualStyle: 'lightning',
    scaleMultiplier: 1.0,
    m1SourceId: 'white2',
    farM1SourceId: 'dragon',
    uppercutSourceId: 'dragon',
    ult1Source: { charId: 'white', slot: 1 },
    ult2Source: { charId: 'lightning', slot: 3 },
    ult3Source: { charId: 'dragon', slot: 1 },
    updatedAt: Date.now(),
  };
}

export function createDefaultShardWallet(): ShardWallet {
  return {
    purpleShards: 0,
    diamondShards: 0,
    builderUnlocked: false,
    unlockedSlots: 1,
    tutorialCompleted: false,
    unlockedBlueprintIds: [...STARTER_BLUEPRINT_IDS],
    builds: [],
  };
}

function sanitizeUltimateSelection(
  raw: unknown,
  fallback: UltimateSelection
): UltimateSelection {
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as { charId?: string; slot?: number };
  const charId = obj.charId && PLAYABLE_CHARACTERS[obj.charId as CharacterId]
    ? (obj.charId as CharacterId)
    : fallback.charId;
  const slotNum = typeof obj.slot === 'number' && obj.slot >= 1 && obj.slot <= 8
    ? (Math.floor(obj.slot) as UltSlotNumber)
    : fallback.slot;
  const cfg = PLAYABLE_CHARACTERS[charId];
  const ultKey = `ult${slotNum}` as keyof CharacterConfig['ultimates'];
  if (!cfg.ultimates[ultKey]) {
    return { charId, slot: 1 };
  }
  return { charId, slot: slotNum };
}

function sanitizePartTransform(raw: unknown): PartTransform {
  if (!raw || typeof raw !== 'object') {
    return { offsetX: 0, offsetY: 0, scale: 1.0, angleDeg: 0 };
  }
  const o = raw as Partial<PartTransform>;
  const clamp = (v: unknown, min: number, max: number, fb: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Number(v.toFixed(2)))) : fb;
  return {
    offsetX: clamp(o.offsetX, -36, 36, 0),
    offsetY: clamp(o.offsetY, -36, 36, 0),
    scale: clamp(o.scale, 0.65, 1.75, 1.0),
    angleDeg: clamp(o.angleDeg, -60, 60, 0),
  };
}

function sanitizePartPlacements(raw: unknown): PartPlacements {
  const def = createDefaultPartPlacements();
  if (!raw || typeof raw !== 'object') return def;
  const obj = raw as Partial<PartPlacements>;
  return {
    head: sanitizePartTransform(obj.head),
    torso: sanitizePartTransform(obj.torso),
    arms: sanitizePartTransform(obj.arms),
    legs: sanitizePartTransform(obj.legs),
  };
}

function sanitizeCustomBuild(raw: unknown, fallbackSlot: number): CustomCharacterBuild | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CustomCharacterBuild>;
  const slotIndex =
    typeof obj.slotIndex === 'number' && obj.slotIndex >= 1 && obj.slotIndex <= MAX_CUSTOM_SLOTS
      ? Math.floor(obj.slotIndex)
      : fallbackSlot;
  const def = createDefaultCustomBuild(slotIndex);
  const validChar = (id: unknown, fb: CharacterId): CharacterId =>
    typeof id === 'string' && PLAYABLE_CHARACTERS[id as CharacterId] ? (id as CharacterId) : fb;
  const validStyle = M1_VISUAL_STYLES.some((s) => s.id === obj.m1VisualStyle)
    ? (obj.m1VisualStyle as M1VisualStyleId)
    : def.m1VisualStyle;
  const validBody: BodyBuildStyle =
    obj.bodyStyle === 'stick' || obj.bodyStyle === 'armored' || obj.bodyStyle === 'flesh'
      ? obj.bodyStyle
      : def.bodyStyle;
  const clampInt = (v: unknown, min: number, max: number, fb: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : fb;
  return {
    id: `custom_${slotIndex}` as CustomCharacterId,
    slotIndex,
    name:
      typeof obj.name === 'string' && obj.name.trim().length > 0
        ? obj.name.trim().slice(0, 26)
        : def.name,
    description:
      typeof obj.description === 'string'
        ? obj.description.slice(0, 180)
        : def.description,
    bodyStyle: validBody,
    skinTone: typeof obj.skinTone === 'string' && obj.skinTone ? obj.skinTone : def.skinTone,
    limbBulk:
      typeof obj.limbBulk === 'number' && !Number.isNaN(obj.limbBulk)
        ? Math.max(0.75, Math.min(1.45, Number(obj.limbBulk.toFixed(2))))
        : def.limbBulk,
    powerFocus: clampInt(obj.powerFocus, -3, 3, 0),
    agilityFocus: clampInt(obj.agilityFocus, -3, 3, 0),
    headPartId: validChar(obj.headPartId, def.headPartId),
    torsoPartId: validChar(obj.torsoPartId, def.torsoPartId),
    armsPartId: validChar(obj.armsPartId, def.armsPartId),
    legsPartId: validChar(obj.legsPartId, def.legsPartId),
    partPlacements: sanitizePartPlacements(obj.partPlacements),
    primaryColor: typeof obj.primaryColor === 'string' && obj.primaryColor ? obj.primaryColor : def.primaryColor,
    accentColor: typeof obj.accentColor === 'string' && obj.accentColor ? obj.accentColor : def.accentColor,
    m1VisualStyle: validStyle,
    m1TrailColorOverride:
      typeof obj.m1TrailColorOverride === 'string' && obj.m1TrailColorOverride
        ? obj.m1TrailColorOverride
        : undefined,
    scaleMultiplier:
      typeof obj.scaleMultiplier === 'number' && !Number.isNaN(obj.scaleMultiplier)
        ? Math.max(0.85, Math.min(1.4, Number(obj.scaleMultiplier.toFixed(2))))
        : 1.0,
    m1SourceId: validChar(obj.m1SourceId, def.m1SourceId),
    farM1SourceId: validChar(obj.farM1SourceId, def.farM1SourceId),
    uppercutSourceId: validChar(obj.uppercutSourceId, def.uppercutSourceId),
    ult1Source: sanitizeUltimateSelection(obj.ult1Source, def.ult1Source),
    ult2Source: sanitizeUltimateSelection(obj.ult2Source, def.ult2Source),
    ult3Source: obj.ult3Source
      ? sanitizeUltimateSelection(obj.ult3Source, { charId: 'dragon', slot: 1 })
      : undefined,
    ult4Source: obj.ult4Source
      ? sanitizeUltimateSelection(obj.ult4Source, { charId: 'naruto', slot: 4 })
      : undefined,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
  };
}

export function loadShardWallet(): ShardWallet {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (!raw) return createDefaultShardWallet();
    const parsed = JSON.parse(raw) as Partial<ShardWallet>;
    const builds: CustomCharacterBuild[] = Array.isArray(parsed.builds)
      ? parsed.builds
          .map((b, idx) => sanitizeCustomBuild(b, idx + 1))
          .filter((b): b is CustomCharacterBuild => b !== null)
      : [];
    const parsedBlueprints = Array.isArray(parsed.unlockedBlueprintIds)
      ? parsed.unlockedBlueprintIds.filter(
          (id): id is CharacterId => typeof id === 'string' && Boolean(PLAYABLE_CHARACTERS[id as CharacterId])
        )
      : [];
    const unlockedBlueprintIds = Array.from(
      new Set<CharacterId>([...STARTER_BLUEPRINT_IDS, ...parsedBlueprints])
    );
    return {
      purpleShards: Math.max(0, Math.floor(Number(parsed.purpleShards) || 0)),
      diamondShards: Math.max(0, Math.floor(Number(parsed.diamondShards) || 0)),
      builderUnlocked: Boolean(parsed.builderUnlocked),
      unlockedSlots: Math.max(1, Math.min(MAX_CUSTOM_SLOTS, Math.floor(Number(parsed.unlockedSlots) || 1))),
      tutorialCompleted: Boolean(parsed.tutorialCompleted),
      unlockedBlueprintIds,
      builds,
    };
  } catch {
    return createDefaultShardWallet();
  }
}

export function saveShardWallet(wallet: ShardWallet): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
    }
  } catch {
    // ignore storage errors
  }
}

export function resetShardWallet(): ShardWallet {
  const clean = createDefaultShardWallet();
  saveShardWallet(clean);
  return clean;
}

export function getCustomBuildById(
  wallet: ShardWallet,
  id: string | null | undefined
): CustomCharacterBuild | null {
  if (!isCustomCharacterId(id)) return null;
  return wallet.builds.find((b) => b.id === id) || null;
}

export interface ShardRewardResult {
  purpleShardsEarned: number;
  diamondShardsEarned: number;
  blueprintDroppedId?: CharacterId;
}

export function getBlueprintCraftCost(charId: CharacterId): {
  purpleShards: number;
  diamondShards: number;
} {
  if (STARTER_BLUEPRINT_IDS.includes(charId)) {
    return { purpleShards: 0, diamondShards: 0 };
  }
  const price = PLAYABLE_CHARACTERS[charId]?.price ?? 50000;
  if (price <= 25_000) {
    return { purpleShards: 14, diamondShards: 0 };
  }
  if (price <= 300_000) {
    return { purpleShards: 22, diamondShards: 2 };
  }
  return { purpleShards: 32, diamondShards: 4 };
}

export function isBlueprintUnlocked(wallet: ShardWallet, charId: CharacterId): boolean {
  return STARTER_BLUEPRINT_IDS.includes(charId) || wallet.unlockedBlueprintIds.includes(charId);
}

export function craftBlueprintPiece(
  wallet: ShardWallet,
  charId: CharacterId
): { crafted: boolean; wallet: ShardWallet; reason?: string } {
  if (isBlueprintUnlocked(wallet, charId)) {
    return { crafted: true, wallet };
  }
  const cost = getBlueprintCraftCost(charId);
  const name = PLAYABLE_CHARACTERS[charId]?.name || charId;
  if (wallet.purpleShards < cost.purpleShards) {
    return {
      crafted: false,
      wallet,
      reason: `Need ${cost.purpleShards - wallet.purpleShards} more Purple Shards for ${name} Piece!`,
    };
  }
  if (wallet.diamondShards < cost.diamondShards) {
    return {
      crafted: false,
      wallet,
      reason: `Need ${cost.diamondShards - wallet.diamondShards} more Diamond Shards for ${name} Piece!`,
    };
  }
  const next: ShardWallet = {
    ...wallet,
    purpleShards: wallet.purpleShards - cost.purpleShards,
    diamondShards: wallet.diamondShards - cost.diamondShards,
    unlockedBlueprintIds: Array.from(new Set([...wallet.unlockedBlueprintIds, charId])),
  };
  saveShardWallet(next);
  return { crafted: true, wallet: next };
}

export function calculateMatchShardRewards(params: {
  mode: 'ranked' | 'quick' | 'training';
  won: boolean;
  maxCombo: number;
  difficulty: DifficultyMode;
  unlockedBlueprintIds?: CharacterId[];
  randomRoll?: number;
}): ShardRewardResult {
  const { mode, won, maxCombo, difficulty, unlockedBlueprintIds, randomRoll = Math.random() } = params;
  if (mode === 'training') {
    return { purpleShardsEarned: 0, diamondShardsEarned: 0 };
  }
  const diffStep = DIFFICULTIES[difficulty]?.step ?? 1;
  const owned = new Set(unlockedBlueprintIds ?? STARTER_BLUEPRINT_IDS);
  const lockedPool = CHARACTER_LIST.map((c) => c.id).filter((id) => !owned.has(id));

  let blueprintDroppedId: CharacterId | undefined;
  if (lockedPool.length > 0) {
    const dropChance = mode === 'ranked' ? (won ? 1.0 : 0.35) : won ? 0.6 : 0.15;
    if (randomRoll < dropChance) {
      const pickIdx = Math.floor((randomRoll / Math.max(0.01, dropChance)) * lockedPool.length) % lockedPool.length;
      blueprintDroppedId = lockedPool[Math.max(0, pickIdx)];
    }
  }

  if (mode === 'quick') {
    const purple = won ? 8 + Math.min(4, Math.floor(maxCombo / 5)) : 4;
    const diamond = won && diffStep >= 5 ? 1 : 0;
    return { purpleShardsEarned: purple, diamondShardsEarned: diamond, blueprintDroppedId };
  }

  // Ranked matches give strong Purple Shard progression & rare Diamond Shards
  if (won) {
    const comboBonus = Math.min(6, Math.floor(maxCombo / 4));
    const purple = 14 + comboBonus;
    const diamond = 2 + Math.floor((diffStep - 1) / 3) + (maxCombo >= 10 ? 1 : 0);
    return { purpleShardsEarned: purple, diamondShardsEarned: diamond, blueprintDroppedId };
  }

  return {
    purpleShardsEarned: 7 + (maxCombo >= 5 ? 2 : 0),
    diamondShardsEarned: diffStep >= 4 ? 1 : 0,
    blueprintDroppedId,
  };
}

export function applyShardRewards(
  wallet: ShardWallet,
  rewards: ShardRewardResult
): ShardWallet {
  const nextBlueprints = rewards.blueprintDroppedId
    ? Array.from(new Set([...wallet.unlockedBlueprintIds, rewards.blueprintDroppedId]))
    : wallet.unlockedBlueprintIds;
  const next: ShardWallet = {
    ...wallet,
    purpleShards: wallet.purpleShards + Math.max(0, Math.floor(rewards.purpleShardsEarned)),
    diamondShards: wallet.diamondShards + Math.max(0, Math.floor(rewards.diamondShardsEarned)),
    unlockedBlueprintIds: nextBlueprints,
  };
  saveShardWallet(next);
  return next;
}

export function canUnlockBuilder(wallet: ShardWallet): boolean {
  return !wallet.builderUnlocked && wallet.purpleShards >= BUILDER_UNLOCK_PURPLE_SHARDS;
}

export function unlockBuilderWithPurpleShards(wallet: ShardWallet): {
  unlocked: boolean;
  wallet: ShardWallet;
  reason?: string;
} {
  if (wallet.builderUnlocked) {
    return { unlocked: true, wallet };
  }
  if (wallet.purpleShards < BUILDER_UNLOCK_PURPLE_SHARDS) {
    return {
      unlocked: false,
      wallet,
      reason: `Need ${BUILDER_UNLOCK_PURPLE_SHARDS - wallet.purpleShards} more Purple Shards from matches!`,
    };
  }
  const next: ShardWallet = {
    ...wallet,
    purpleShards: wallet.purpleShards - BUILDER_UNLOCK_PURPLE_SHARDS,
    builderUnlocked: true,
    unlockedSlots: Math.max(1, wallet.unlockedSlots),
  };
  saveShardWallet(next);
  return { unlocked: true, wallet: next };
}

export function getNextSlotUnlockCost(
  unlockedSlots: number
): { slotNumber: number; coins: number; diamondShards: number } | null {
  const nextSlot = unlockedSlots + 1;
  if (nextSlot > MAX_CUSTOM_SLOTS) return null;
  const cost = SLOT_UNLOCK_COSTS[nextSlot];
  if (!cost) return null;
  return { slotNumber: nextSlot, ...cost };
}

export function unlockExtraCustomSlot(
  wallet: ShardWallet,
  currentCoins: number
): {
  success: boolean;
  wallet: ShardWallet;
  remainingCoins: number;
  reason?: string;
} {
  const nextCost = getNextSlotUnlockCost(wallet.unlockedSlots);
  if (!nextCost) {
    return {
      success: false,
      wallet,
      remainingCoins: currentCoins,
      reason: 'All custom character slots are already unlocked!',
    };
  }
  if (currentCoins < nextCost.coins) {
    return {
      success: false,
      wallet,
      remainingCoins: currentCoins,
      reason: `Need ${(nextCost.coins - currentCoins).toLocaleString()} more Coins for Slot ${nextCost.slotNumber}!`,
    };
  }
  if (wallet.diamondShards < nextCost.diamondShards) {
    return {
      success: false,
      wallet,
      remainingCoins: currentCoins,
      reason: `Need ${nextCost.diamondShards - wallet.diamondShards} more Diamond Shards for Slot ${nextCost.slotNumber}!`,
    };
  }

  const nextWallet: ShardWallet = {
    ...wallet,
    diamondShards: wallet.diamondShards - nextCost.diamondShards,
    unlockedSlots: nextCost.slotNumber,
  };
  saveShardWallet(nextWallet);
  return {
    success: true,
    wallet: nextWallet,
    remainingCoins: currentCoins - nextCost.coins,
  };
}

export function upsertCustomBuild(
  wallet: ShardWallet,
  build: CustomCharacterBuild
): ShardWallet {
  const clean = sanitizeCustomBuild(build, build.slotIndex) ?? createDefaultCustomBuild(build.slotIndex);
  const existingIdx = wallet.builds.findIndex((b) => b.id === clean.id);
  const builds = [...wallet.builds];
  const updated: CustomCharacterBuild = { ...clean, updatedAt: Date.now() };
  if (existingIdx >= 0) {
    builds[existingIdx] = updated;
  } else {
    builds.push(updated);
  }
  builds.sort((a, b) => a.slotIndex - b.slotIndex);
  const next: ShardWallet = {
    ...wallet,
    builds,
  };
  saveShardWallet(next);
  return next;
}

export function markBuilderTutorialCompleted(wallet: ShardWallet): ShardWallet {
  if (wallet.tutorialCompleted) return wallet;
  const next: ShardWallet = { ...wallet, tutorialCompleted: true };
  saveShardWallet(next);
  return next;
}

export interface CustomBuildStats {
  maxHp: number;
  deltaHp: number;
  damageMultiplier: number;
  deltaDamagePct: number;
  attackSpeedMultiplier: number;
  deltaAttackSpeedPct: number;
  moveSpeed: number;
  deltaMovePct: number;
  reachPx: number;
  deltaReachPx: number;
  evadeCharges: number;
  deltaEvades: number;
  m1ComboDamage: number;
  deltaM1Damage: number;
  avgUltDamage: number;
  deltaUltDamage: number;
}

const HEAVY_ARMOR_PARTS = new Set<CharacterId>(['crag', 'titan', 'warrior2', 'elemental', 'legoman3', 'mech']);
const LONG_REACH_ARMS = new Set<CharacterId>(['tentacle', 'tentacle2', 'qattara', 'monkeyking', 'monkeyking2', 'spiderman', 'narutokurama', 'dragon2']);
const SPEED_LEGS = new Set<CharacterId>(['lightning', 'lightning2', 'spiderman', 'nova', 'white2', 'aimbot', 'monkeyking2']);

export const BASELINE_BUILD_STATS = {
  maxHp: 1200,
  damageMultiplier: 1.0,
  attackSpeedMultiplier: 1.0,
  moveSpeed: 8.2,
  reachPx: 95,
  evadeCharges: 3,
  m1ComboDamage: 75,
  avgUltDamage: 115,
};

export function computeCustomBuildStats(build: CustomCharacterBuild): CustomBuildStats {
  const m1Char = PLAYABLE_CHARACTERS[build.m1SourceId] || PLAYABLE_CHARACTERS.white;
  const m1Entry = ALL_M1_CATALOG.find((m) => m.charId === m1Char.id);
  const scaleDelta = build.scaleMultiplier - 1.0;
  const bulkDelta = (build.limbBulk ?? 1.08) - 1.0;

  let hpBonus = Math.round(scaleDelta * 440 + bulkDelta * 220);
  let dmgMult = 1.0 + scaleDelta * 0.22 + bulkDelta * 0.18 + (build.powerFocus ?? 0) * 0.06;
  let atkSpeedMult = 1.0 - scaleDelta * 0.18 - bulkDelta * 0.12 - (build.powerFocus ?? 0) * 0.05;
  let moveSpd = m1Char.speed * 0.45 + 4.4 - scaleDelta * 1.4 + (build.agilityFocus ?? 0) * 0.55;
  let reach = 92 + Math.round(scaleDelta * 26) + Math.round(((build.partPlacements?.arms?.scale ?? 1) - 1) * 24);
  let evades = 3;

  // Body style tradeoffs
  if (build.bodyStyle === 'flesh') {
    hpBonus += 50;
    dmgMult += 0.04;
  } else if (build.bodyStyle === 'armored') {
    hpBonus += 120;
    dmgMult += 0.05;
    moveSpd -= 0.45;
    atkSpeedMult -= 0.04;
  } else {
    // stick
    hpBonus -= 30;
    moveSpd += 0.55;
    atkSpeedMult += 0.06;
  }

  // Part bonuses & tradeoffs
  if (HEAVY_ARMOR_PARTS.has(build.torsoPartId)) {
    hpBonus += 125;
    dmgMult += 0.05;
    moveSpd -= 0.4;
  } else if (build.torsoPartId === 'narutokurama' || build.torsoPartId === 'dragon2') {
    hpBonus += 85;
    dmgMult += 0.07;
  } else {
    hpBonus += 35;
  }

  if (LONG_REACH_ARMS.has(build.armsPartId)) {
    reach += build.armsPartId === 'tentacle' || build.armsPartId === 'tentacle2' ? 28 : 20;
    dmgMult += 0.04;
    atkSpeedMult -= 0.03;
  } else if (build.armsPartId === 'boxer' || build.armsPartId === 'warrior' || build.armsPartId === 'warrior2') {
    dmgMult += 0.09;
    reach -= 4;
  }

  if (SPEED_LEGS.has(build.legsPartId)) {
    moveSpd += 0.85;
    atkSpeedMult += 0.05;
  } else if (HEAVY_ARMOR_PARTS.has(build.legsPartId)) {
    hpBonus += 55;
    moveSpd -= 0.35;
  }

  if ((build.agilityFocus ?? 0) >= 2 && build.bodyStyle !== 'armored') {
    evades = 4;
    hpBonus -= 80;
  } else if ((build.agilityFocus ?? 0) <= -2) {
    evades = 2;
    hpBonus += 110;
  } else {
    hpBonus -= (build.agilityFocus ?? 0) * 45;
  }

  const maxHp = Math.max(1020, Math.min(1620, BASELINE_BUILD_STATS.maxHp + hpBonus));
  const clampedDmgMult = Number(Math.max(0.8, Math.min(1.42, dmgMult)).toFixed(2));
  const clampedAtkSpd = Number(Math.max(0.78, Math.min(1.35, atkSpeedMult)).toFixed(2));
  const clampedMove = Number(Math.max(6.2, Math.min(11.4, moveSpd)).toFixed(1));
  const clampedReach = Math.max(76, Math.min(148, reach));

  const m1ComboDamage = Math.round((m1Entry?.damage ?? 75) * clampedDmgMult);
  const ults = [build.ult1Source, build.ult2Source, build.ult3Source, build.ult4Source].filter(
    (u): u is UltimateSelection => Boolean(u)
  );
  const avgRawUlt =
    ults.length > 0
      ? ults.reduce((sum, u) => sum + getUltimateConfigFromSelection(u).damage, 0) / ults.length
      : 115;
  const avgUltDamage = Math.round(avgRawUlt * clampedDmgMult);

  return {
    maxHp,
    deltaHp: maxHp - BASELINE_BUILD_STATS.maxHp,
    damageMultiplier: clampedDmgMult,
    deltaDamagePct: Math.round((clampedDmgMult - 1.0) * 100),
    attackSpeedMultiplier: clampedAtkSpd,
    deltaAttackSpeedPct: Math.round((clampedAtkSpd - 1.0) * 100),
    moveSpeed: clampedMove,
    deltaMovePct: Math.round(((clampedMove - BASELINE_BUILD_STATS.moveSpeed) / BASELINE_BUILD_STATS.moveSpeed) * 100),
    reachPx: clampedReach,
    deltaReachPx: clampedReach - BASELINE_BUILD_STATS.reachPx,
    evadeCharges: evades,
    deltaEvades: evades - BASELINE_BUILD_STATS.evadeCharges,
    m1ComboDamage,
    deltaM1Damage: m1ComboDamage - BASELINE_BUILD_STATS.m1ComboDamage,
    avgUltDamage,
    deltaUltDamage: avgUltDamage - BASELINE_BUILD_STATS.avgUltDamage,
  };
}

export function computeCustomFighterMaxHp(build: CustomCharacterBuild): number {
  return computeCustomBuildStats(build).maxHp;
}

export function getUltimateConfigFromSelection(sel: UltimateSelection): UltimateMoveConfig {
  const src = PLAYABLE_CHARACTERS[sel.charId] || PLAYABLE_CHARACTERS.white;
  const ultKey = `ult${sel.slot}` as keyof CharacterConfig['ultimates'];
  return (src.ultimates[ultKey] as UltimateMoveConfig | undefined) || src.ultimates.ult1;
}

export interface CustomCharacterResolvedConfig extends Omit<CharacterConfig, 'id'> {
  id: CustomCharacterId;
  isCustom: true;
  customBuild: CustomCharacterBuild;
  computedStats: CustomBuildStats;
}

export function resolveCustomCharacterConfig(
  build: CustomCharacterBuild
): CustomCharacterResolvedConfig {
  const m1Char = PLAYABLE_CHARACTERS[build.m1SourceId] || PLAYABLE_CHARACTERS.white;
  const farChar = PLAYABLE_CHARACTERS[build.farM1SourceId] || PLAYABLE_CHARACTERS.white;
  const upChar = PLAYABLE_CHARACTERS[build.uppercutSourceId] || PLAYABLE_CHARACTERS.white;
  const ult1 = getUltimateConfigFromSelection(build.ult1Source);
  const ult2 = getUltimateConfigFromSelection(build.ult2Source);
  const ult3 = build.ult3Source ? getUltimateConfigFromSelection(build.ult3Source) : undefined;
  const ult4 = build.ult4Source ? getUltimateConfigFromSelection(build.ult4Source) : undefined;

  const visualOption =
    M1_VISUAL_STYLES.find((s) => s.id === build.m1VisualStyle) ?? M1_VISUAL_STYLES[0];
  const m1Entry = ALL_M1_CATALOG.find((m) => m.charId === m1Char.id);
  const farEntry = ALL_FAR_M1_CATALOG.find((m) => m.charId === farChar.id);
  const upEntry = ALL_UPPERCUT_CATALOG.find((m) => m.charId === upChar.id);
  const computedStats = computeCustomBuildStats(build);

  return {
    id: build.id,
    isCustom: true,
    customBuild: build,
    computedStats,
    name: build.name || `Custom Fighter ${build.slotIndex}`,
    title: `Ch.1 Slot #${build.slotIndex} · ${visualOption.name}`,
    tagline: build.description || 'Chapter 1 player-forged flesh fighter with custom parts & movesets.',
    color: build.primaryColor || '#a855f7',
    accentColor: build.accentColor || '#38bdf8',
    speed: computedStats.moveSpeed,
    dashSpeed: Math.max(26, Math.min(44, m1Char.dashSpeed * (computedStats.moveSpeed / 8.5))),
    comboCount: m1Char.comboCount,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 0,
    isFree: true,
    ultimates: {
      ult1: { ...ult1, command: 'ULT 1 (Key C)' },
      ult2: { ...ult2, command: 'ULT 2 (Key V)' },
      ...(ult3 ? { ult3: { ...ult3, command: 'ULT 3 (Key B)' } } : {}),
      ...(ult4 ? { ult4: { ...ult4, command: 'ULT 4 (Key N)' } } : {}),
    },
    moves: [
      {
        name: `${m1Entry?.moveName || m1Char.name} (${visualOption.name})`,
        command: `Hit (1-${m1Char.comboCount})`,
        description: m1Entry?.description || 'Custom selected M1 combo chain.',
        damage: m1Entry?.damage ?? 70,
      },
      {
        name: `Far M1: ${farEntry?.moveName || farChar.name}`,
        command: 'Hit (Far > 130px)',
        description: farEntry?.description || 'Custom selected Far M1 attack.',
        damage: farEntry?.damage ?? 24,
      },
      {
        name: `Uppercut: ${upEntry?.moveName || upChar.name}`,
        command: 'Up',
        description: upEntry?.description || 'Custom selected rising launch attack.',
        damage: upEntry?.damage ?? 28,
      },
      {
        name: 'Custom Burst Dash',
        command: 'Dash / Shift',
        description: 'High-speed evade & hitstun breakout.',
        damage: 0,
      },
    ],
    stats: {
      speed: Number(Math.min(10, Math.max(5, m1Char.stats.speed)).toFixed(1)),
      power: Number(Math.min(10, Math.max(6, (m1Char.stats.power + upChar.stats.power) / 2)).toFixed(1)),
      combos: Number(Math.min(10, Math.max(5, m1Char.stats.combos)).toFixed(1)),
      range: Number(Math.min(10, Math.max(5, farChar.stats.range)).toFixed(1)),
    },
  };
}

/**
 * Allows AI opponents in Ranked / Quick Match to occasionally spawn using
 * one of the player's newly forged custom characters (~22% chance when available).
 */
export function pickCustomBuildForAi(
  builds: CustomCharacterBuild[],
  randomRoll: number = Math.random()
): CustomCharacterBuild | null {
  if (!builds || builds.length === 0) return null;
  if (randomRoll >= 0.24) return null;
  const idx = Math.floor(((randomRoll / 0.24) * builds.length)) % builds.length;
  return builds[Math.max(0, idx)] || builds[0];
}
