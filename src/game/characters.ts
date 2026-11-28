export type CharacterId = 'white' | 'white2' | 'beachdude' | 'warrior' | 'warrior2' | 'aimbot' | 'gungirl' | 'tentacle' | 'tentacle2' | 'boxer' | 'lightning' | 'lightning2' | 'dragon' | 'dragon2' | 'bubblegum' | 'bubblegum2' | 'titan' | 'crag' | 'master' | 'light' | 'superman' | 'mech' | 'mecca' | 'cloner' | 'qattara' | 'spiderman' | 'monkeyking' | 'monkeyking2' | 'legoman' | 'legoman2' | 'legoman3' | 'legomanspeed' | 'gangster' | 'galaxyman' | 'elemental' | 'nova' | 'waterboy' | 'naruto' | 'narutorage1' | 'narutokurama';

export interface MoveInfo {
  name: string;
  command: string;
  description: string;
  damage: number;
}

export type CharacterCategory = 'all' | 'elemental' | 'brawlers' | 'tech' | 'martial';

export interface UltimateMoveConfig {
  name: string;
  command: string;
  description: string;
  damage: number;
  badge: string;
}

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  title: string;
  tagline: string;
  color: string;
  accentColor: string;
  speed: number;
  dashSpeed: number;
  comboCount: number;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  category: CharacterCategory;
  price: number;
  isFree?: boolean;
  ultimates: {
    ult1: UltimateMoveConfig;
    ult2: UltimateMoveConfig;
    ult3?: UltimateMoveConfig;
    ult4?: UltimateMoveConfig;
    ult5?: UltimateMoveConfig;
    ult6?: UltimateMoveConfig;
    ult7?: UltimateMoveConfig;
    ult8?: UltimateMoveConfig;
  };
  moves: MoveInfo[];
  stats: {
    speed: number;
    power: number;
    combos: number;
    range: number;
  };
}

export const PLAYABLE_CHARACTERS: Record<CharacterId, CharacterConfig> = {
  white: {
    id: 'white',
    name: 'Stickman Pro (White)',
    title: 'Grandmaster Brawler',
    tagline: 'Balanced martial arts mastery with high-impact kinetic force.',
    color: '#ffffff',
    accentColor: '#f59e0b',
    speed: 8.0,
    dashSpeed: 28,
    comboCount: 3,
    difficulty: 'Easy',
    category: 'brawlers',
    price: 0,
    isFree: true,
    ultimates: {
      ult1: {
        name: 'Mega Punch',
        command: 'ULT 1 (Key C)',
        description: 'Swings arm back into a heavy stance, charges glowing energy rings, and unleashes a massive shockwave punch!',
        damage: 95,
        badge: 'Kinetic Blast',
      },
      ult2: {
        name: 'Lock-on Rush Combo',
        command: 'ULT 2 (Key V)',
        description: 'Hypersonic lock-on dash -> Stun punch -> Wall slam launch -> Teleport mega uppercut finisher!',
        damage: 95,
        badge: 'Lock-on Beatdown',
      },
    },
    moves: [
      { name: 'Jab & Cross', command: 'Hit (1-2)', description: 'Fast 2-hit punch setup', damage: 20 },
      { name: 'Heavy Blow', command: 'Hit (3)', description: '3rd punch launching opponent backward', damage: 18 },
      { name: 'Uppercut', command: 'Up', description: 'Launches opponent into the air for juggles', damage: 24 },
      { name: 'Burst Dash', command: 'Dash / Shift', description: 'Fast horizontal dash & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 7,
      power: 8,
      combos: 7,
      range: 6,
    },
  },
  white2: {
    id: 'white2',
    name: 'Stickman Pro V2',
    title: 'Apex Combo Sovereign · Endless Chain',
    tagline: 'True V2 evolution! Every move extends your combo endlessly — 6-Hit Tether Loop, Vacuum Hook, Ground-Bounce, Free Flow Dash & 3 Ultimates.',
    color: '#ffffff',
    accentColor: '#f59e0b',
    speed: 9.8,
    dashSpeed: 38,
    comboCount: 6,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 1750000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Infinite Chain Barrage',
        command: 'ULT 1 (Key C)',
        description: 'Hypersonic blitz locking onto the opponent for a 10-hit flurry into a Kinetic Snapback Crumple right in front of you so your combo continues immediately!',
        damage: 148,
        badge: 'Combo-Linker · 11-Hit Blitz',
      },
      ult2: {
        name: 'Kinetic Domain: Endless Echo',
        command: 'ULT 2 (Key V)',
        description: 'Manifests a 5s Kinetic Domain speed & echo ring while 5 phantom shadows blitz into a Twin-Palm Burst that keeps enemies trapped inside combo range!',
        damage: 156,
        badge: '5s Echo Domain + 5-Shadow Blitz',
      },
      ult3: {
        name: 'Grandmaster 100-Strike Ascension',
        command: 'ULT 3 (Key B)',
        description: 'Seals the target inside a golden octagonal martial matrix, slashes from all 8 angles, and detonates an Apex Megaton Fist Cataclysm!',
        damage: 195,
        badge: '3rd Ultimate · Matrix Cataclysm',
      },
    },
    moves: [
      { name: '6-Hit Endless Tether Loop', command: 'Hit (Close 1-6)', description: 'Rapid 6-hit combo with tight vacuum stun; Hit 6 (Snapback Palm) pulls the foe right back into Hit 1 while Combo Momentum scales damage up to 1.45x!', damage: 106 },
      { name: 'Far M1: Kinetic Vacuum Hook', command: 'Hit (Far > 130px, 1.25s CD)', description: 'Fires a golden-white crescent wave that reels distant enemies straight back into melee range!', damage: 20 },
      { name: 'Ground-Bounce Palm', command: 'Down + Up (S+K, 1.5s CD)', description: 'Slams standing or airborne foes into the floor, bouncing them right back to chest height to extend endless strings!', damage: 26 },
      { name: 'Endless Cyclone Launch', command: 'Up (Normal)', description: 'Fast rising spin kick that tracks skyward for seamless aerial juggles!', damage: 24 },
      { name: 'Free Flow Phantom Step', command: 'Dash / Shift (Mid-Combo · 2x Chain)', description: 'Dash forward during combos or toward stunned foes at ZERO evade cost to snap-tap (7 DMG), capped at 2 extensions per combo (0.67s CD).', damage: 7 },
    ],
    stats: {
      speed: 9.8,
      power: 9.6,
      combos: 10.0,
      range: 9.2,
    },
  },
  lightning: {
    id: 'lightning',
    name: 'Flash',
    title: 'Scarlet Speedforce Sovereign',
    tagline: 'Cowl-winged scarlet speedster leaving blazing afterimage trails, 5-hit Mach combos, Rising Bolt Tornado, and 3 devastating Speedforce Ultimates!',
    color: '#ef4444',
    accentColor: '#facc15',
    speed: 11.0,
    dashSpeed: 42,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'elemental',
    price: 0,
    isFree: true,
    ultimates: {
      ult1: {
        name: 'Speedforce Volt Cannon',
        command: 'ULT 1 (Key C)',
        description: 'Spins arm in a hyper-kinetic windmill pitch, ignites a Speedforce plasma orb, and hurls a multi-braided lightning cannon beam!',
        damage: 115,
        badge: 'Braided Lightning Cannon',
      },
      ult2: {
        name: 'Mirage Blitz & Thunder Slam',
        command: 'ULT 2 (Key V)',
        description: 'Splits into 3 hypersonic scarlet speed-mirages slashing from every angle before meteor-slamming into a seismic thunderclap crater!',
        damage: 126,
        badge: 'Speed-Mirage Crater',
      },
      ult3: {
        name: 'Speedforce Vortex & Infinite Mass Punch',
        command: 'ULT 3 (Key B)',
        description: 'Orbits the target at Mach-10 to trap them in a spinning Speedforce Lightning Tornado, then rockets back for a reality-shattering Infinite Mass Punch!',
        damage: 155,
        badge: '3rd Ultimate · Infinite Mass',
      },
    },
    moves: [
      { name: 'Speedforce Jab & Cross (1-3)', command: 'Hit (1-3)', description: 'Blistering 3-hit afterimage punch flurry sparking golden & cyan bolts', damage: 35 },
      { name: 'Thunder Roundhouse Kick', command: 'Hit (4)', description: '4th hit: arcing golden-cyan electric roundhouse kick that launches back', damage: 24 },
      { name: 'Mach-5 Sonic Boom Palm', command: 'Hit (5)', description: '5th hit: supersonic shockwave palm strike blasting enemy across the arena!', damage: 30 },
      { name: 'Rising Speed-Tornado', command: 'Up', description: 'Crisp Speedforce vortex uppercut summoning a twin-helix lightning tornado', damage: 26 },
      { name: 'Speedforce Phase Dash', command: 'Dash / Shift', description: 'Near-instant scarlet afterimage phase dash & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 10,
      power: 9,
      combos: 10,
      range: 9,
    },
  },
  dragon: {
    id: 'dragon',
    name: 'Drag On',
    title: 'Infernal Dragon Master',
    tagline: 'Fiery dragon spirit arts master. Summons ascending dragons on uppercut, dragon skaters on dash, El Dragon Punch slam, and Gigan Barrage.',
    color: '#ef4444',
    accentColor: '#f97316',
    speed: 8.5,
    dashSpeed: 34,
    comboCount: 3,
    difficulty: 'Medium',
    category: 'elemental',
    price: 0,
    isFree: true,
    ultimates: {
      ult1: {
        name: 'El Dragon Punch',
        command: 'ULT 1 (Key C)',
        description: 'Jumps high into the sky and summons a colossal fat dragon that roars and power-slams straight into the enemy with seismic crater destruction!',
        damage: 115,
        badge: 'Fat Dragon Meteor Slam',
      },
      ult2: {
        name: 'Gigan Barrage',
        command: 'ULT 2 (Key V)',
        description: 'Hypersonic lock-on dash into dragon stun, summoning a relentless swarm of dragons that strike the enemy repeatedly from every angle!',
        damage: 120,
        badge: 'Swarm Dragon Barrage',
      },
    },
    moves: [
      { name: 'Fast Punch', command: 'Hit (1)', description: 'Lightning-swift dragon jab discharging red dragon sparks', damage: 10 },
      { name: 'Dragon Punch', command: 'Hit (2)', description: 'Fiery straight punch wreathed in a roaring dragon head spirit aura', damage: 16 },
      { name: 'Dragon Push Away', command: 'Hit (3)', description: 'Colossal gut punch sending the enemy flying across screen into the wall with craters!', damage: 24 },
      { name: 'Flying Dragon Uppercut', command: 'Up', description: 'Uppercut launching a fiery serpentine dragon that flies skyward with the fist', damage: 26 },
      { name: 'Dragon Dash', command: 'Dash / Shift', description: 'Fiery dragon burst dash with small dragon spirit particles and embers skating around feet', damage: 0 },
    ],
    stats: {
      speed: 8.5,
      power: 9.5,
      combos: 8,
      range: 8.5,
    },
  },
  dragon2: {
    id: 'dragon2',
    name: 'Drag On 2',
    title: 'True Sovereign Wyrm · Full SVG Dragon',
    tagline: 'Full-on winged SVG Elder Dragon! Unleashes 5-hit Claw & Tail combos, Far M1 Infernal Fireball Breath, Sky-Ascent Wing Launch, and 3 Cataclysmic Wyrm Ultimates.',
    color: '#f97316',
    accentColor: '#fbbf24',
    speed: 9.4,
    dashSpeed: 37,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'elemental',
    price: 1600000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Cataclysmic Flame Breath',
        command: 'ULT 1 (Key C)',
        description: 'Spreads colossal wings, ignites his molten chest core, and unleashes a sweeping plasma-fire dragon breath torrent across the arena!',
        damage: 142,
        badge: 'Molten Breath Torrent',
      },
      ult2: {
        name: 'Apex Sky Dive & Tail Crater',
        command: 'ULT 2 (Key V)',
        description: 'Rockets into the clouds on blazing wings, locks onto the opponent, and meteor-dives claws-first into a seismic wall-crater slam!',
        damage: 148,
        badge: 'Sky-Dive Crater Slam',
      },
      ult3: {
        name: 'Elder Wyrm Meteor Apocalypse',
        command: 'ULT 3 (Key B)',
        description: 'Channels Sovereign Wyrm radiance to rain 6 blazing dragon meteors from orbit before detonating a colossal Wyrm Supernova Roar!',
        damage: 175,
        badge: '3rd Ultimate · Wyrm Meteor',
      },
    },
    moves: [
      { name: '5-Hit Wyrm Claw & Tail Combo', command: 'Hit (Close 1-5)', description: 'Razor Claw -> Backhand Talon -> Tail Whip -> Wing Slam -> Infernal Roar Finisher!', damage: 90 },
      { name: 'Far M1: Infernal Fireball Breath', command: 'Hit (Far > 130px, 2s CD)', description: 'Opens his hinged jaws and hurls a blazing comet fireball across the arena!', damage: 26 },
      { name: 'Sky-Ascent Wing Launch', command: 'Up', description: 'Sweeps both massive wings skyward, launching the enemy into orbit in a vortex of embers!', damage: 30 },
      { name: 'Wyrm Glide Dash', command: 'Dash / Shift', description: 'Folds wings for a blazing jet-dash with trailing flame sparks & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.4,
      power: 10.0,
      combos: 9.5,
      range: 10.0,
    },
  },
  bubblegum: {
    id: 'bubblegum',
    name: 'Bubblegum Girl',
    title: 'Sweet Pop Prodigy',
    tagline: 'Chews bubblegum, blows long-range popping bubbles with Far M1, hurls cluster-exploding Gum Packs, and transforms into 6s heavy Gum Sword mode!',
    color: '#ec4899',
    accentColor: '#f472b6',
    speed: 9.0,
    dashSpeed: 34,
    comboCount: 3,
    difficulty: 'Easy',
    category: 'brawlers',
    price: 0,
    isFree: true,
    ultimates: {
      ult1: {
        name: 'Bubblegum Pack Bomb',
        command: 'ULT 1 (Key C)',
        description: 'Grabs a full pack of bubblegum and hurls it straight at the enemy\'s face! Sticks to their face, launches mini gum balls skyward, and explodes in a multi-burst barrage!',
        damage: 110,
        badge: 'Gum Pack Cluster Bomb',
      },
      ult2: {
        name: 'Gum Sword Transformation',
        command: 'ULT 2 (Key V)',
        description: 'Bubblegum transformation lasting 6 SECONDS! Move with heavy sword weight and slice for massive 50 DAMAGE with 360-degree rolling crescent waves!',
        damage: 150,
        badge: '6s Gum Sword (50 DMG)',
      },
    },
    moves: [
      { name: 'Bubble Jab & Snap', command: 'Hit (Close M1)', description: 'Fast snappy punches popping mini pink bubble particles', damage: 10 },
      { name: 'Far M1: Bubble Blow Snipe', command: 'Hit (Far, 1s CD)', description: 'Pops a gum into mouth and blows a long-range bubble projectile that bursts directly on the enemy!', damage: 28 },
      { name: 'Gum Sword Slash Combo', command: 'Hit (Gum Sword Mode)', description: 'Heavy translucent pink blade slashes dealing a massive 50 DAMAGE per strike!', damage: 50 },
      { name: 'Gum Blade Swirl Slicer', command: 'Up (Gum Sword Mode)', description: 'Stationary 360-degree upward slice rolling glowing pink crescent waves around the enemy!', damage: 55 },
      { name: 'Bubble Popper Dash', command: 'Dash / Shift', description: 'Nimble dash releasing popping pink bubble spheres along the floor', damage: 0 },
    ],
    stats: {
      speed: 9.0,
      power: 8.8,
      combos: 8.5,
      range: 9.5,
    },
  },
  bubblegum2: {
    id: 'bubblegum2',
    name: 'Bubblegum 2',
    title: 'Pop-Trap Candy Brawler · 3 Ultimates',
    tagline: 'Agile V2 candy brawler with a single 5s Sticky Floor Trap stun, 5-Hit Pop combos, Bubble-Pull snipes, and 3 balanced Candy Ultimates!',
    color: '#f43f5e',
    accentColor: '#38bdf8',
    speed: 8.8,
    dashSpeed: 33,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 1400000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Gum-Cage Triple Pop',
        command: 'ULT 1 (Key C)',
        description: 'Encases the foe in a spinning Candy Bubble for 6 rapid pop hits before launching them clear with an explosive pop finisher!',
        damage: 115,
        badge: '6-Hit Pop Launch',
      },
      ult2: {
        name: 'Hyper-Sticky Candy Storm',
        command: 'ULT 2 (Key V)',
        description: 'Unleashes a volley of 8 bouncing Candy Gumballs followed by a high-impact Super Taffy Hammer launch!',
        damage: 128,
        badge: '8-Ball Candy Volley',
      },
      ult3: {
        name: 'Colossal Mega-Bubble Pop',
        command: 'ULT 3 (Key B)',
        description: 'Traps the target inside a giant bouncing Mega-Bubble across the arena before bursting in a Candy Nova launch!',
        damage: 136,
        badge: '3rd Ultimate · Mega Bubble',
      },
    },
    moves: [
      { name: '5-Hit Candy Pop Combo', command: 'Hit (Close 1-5)', description: 'Sticky Slap -> Cheek-Pop -> Triple Burst -> Taffy Knee -> Knockback Finisher (no M1 stun-lock!)', damage: 66 },
      { name: 'Far M1: Bubble-Pull Snipe', command: 'Hit (Far > 130px, 1.6s CD)', description: 'Blows a fast pink-cyan bubble shot that pops on distant foes and tugs them toward you without stun-locking!', damage: 18 },
      { name: 'Sticky Floor Trap Puddle (5s CD)', command: 'Down + Up (S+K)', description: 'Hold Down + Uppercut to drop her signature Sticky Gum Puddle that briefly snags & stuns opponents who step on it! (0.6s stun)', damage: 10 },
      { name: 'Sticky Geyser Pop-Up', command: 'Up (Normal)', description: 'Crisp bubblegum geyser uppercut launching the opponent cleanly into the air', damage: 22 },
      { name: 'Pop-Taunt Warp Dash', command: 'Dash / Shift', description: 'Agile gum-pop dash leaving candy sparks & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 8.8,
      power: 8.2,
      combos: 8.4,
      range: 8.8,
    },
  },
  titan: {
    id: 'titan',
    name: 'Titan',
    title: 'Colossal Health Taker',
    tagline: '1.5x Colossal giant with 1200 HP (+200 HP). Devastating slow heavy M1 blows, Slam Down Grab uppercut, The Throw & Rock Hurler, and 4-Stage Mega Smash.',
    color: '#f59e0b',
    accentColor: '#d97706',
    speed: 8.5,
    dashSpeed: 35,
    comboCount: 3,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 425000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'The Throw & Rock Hurl',
        command: 'ULT 1 (Key C)',
        description: 'Hypersonic dash grab -> 720° centrifugal spin swing -> Hurls enemy violently into wall crater -> Rips a massive boulder and hurls it for an explosive finish!',
        damage: 130,
        badge: 'Centrifugal Throw & Rock',
      },
      ult2: {
        name: 'Mega Smash Cataclysm',
        command: 'ULT 2 (Key V)',
        description: 'Sky jump ground smash (launches enemy up) -> Aerial leap smash -> Mid-air body twist -> Ground-shattering slamdown finisher!',
        damage: 145,
        badge: '4-Stage Mega Smash',
      },
    },
    moves: [
      { name: 'Tectonic Overhand', command: 'Hit (1)', description: 'Crushing heavy overhead smash dealing massive damage with seismic crunch', damage: 38 },
      { name: 'Earthshaker Cross', command: 'Hit (2)', description: 'Explosive heavy body cross punch that shakes the arena floor', damage: 45 },
      { name: 'Colossal Pulverizer', command: 'Hit (3)', description: 'Megaton two-handed ground hammer strike hurling enemy backwards', damage: 58 },
      { name: 'Slam Down Grab', command: 'Up (Uppercut)', description: 'Does not launch Titan up: grabs the opponent, hoists them high, and violently slams them straight down into the floor!', damage: 60 },
      { name: 'Earthquake Dash', command: 'Dash / Shift', description: 'Armored heavy freight-train dash with ground fissure sparks & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 7.5,
      power: 10,
      combos: 6,
      range: 9.5,
    },
  },
  master: {
    id: 'master',
    name: 'Master',
    title: 'Elite Arms & Combat Specialist',
    tagline: 'Fighter with ultra-quick 5-hit combos (3 speedy punches, big blow & push away), lethal Karambit knife slice, Gut Buster rush, and 150 DMG Aerial Minigun.',
    color: '#8b5cf6',
    accentColor: '#c084fc',
    speed: 9.2,
    dashSpeed: 36,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'martial',
    price: 525000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Gut Buster & Rising Finisher',
        command: 'ULT 1 (Key C)',
        description: 'Dashes to enemy with a brutal gut punch stun -> Body barrage lift -> Mega launching uppercut finisher!',
        damage: 120,
        badge: 'Gut Buster & Finisher',
      },
      ult2: {
        name: 'Aerial Minigun Barrage',
        command: 'ULT 2 (Key V)',
        description: 'Jumps high in the air, summons a heavy motorized rotary Minigun, and unleashes a torrential 3-second bullet storm dealing 150 damage total!',
        damage: 150,
        badge: '150 DMG Sky Minigun',
      },
    },
    moves: [
      { name: 'Speedy Punches (1-3)', command: 'Hit (1-3)', description: '3 lightning-fast rapid punches that pressure and stagger the enemy', damage: 32 },
      { name: 'Big Heavy Punch', command: 'Hit (4)', description: 'Chambered high-impact power blow cracking enemy defenses', damage: 22 },
      { name: 'Push Away Blast', command: 'Hit (5)', description: 'Colossal shockwave strike launching the opponent across the arena into the wall!', damage: 32 },
      { name: 'Karambit Sky Slice', command: 'Up (Uppercut)', description: 'Draws a curved tactical Karambit knife and delivers an explosive upward crescent slice launching the enemy skyward!', damage: 30 },
      { name: 'Tactical Burst Dash', command: 'Dash / Shift', description: 'Fast evasive tactical slide dash & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.2,
      power: 9.0,
      combos: 10,
      range: 8.5,
    },
  },
  light: {
    id: 'light',
    name: 'Light',
    title: 'Luminous Sovereign',
    tagline: 'Solar radiance deity with an orbiting Gravity Planet ball, 5s Far M1 Mini Light Beam, Bone-Fracture Light Slice uppercut, 4-Point Zigzag Beam, and 6s Celestial Solar Beam into Supernova explosion!',
    color: '#fef08a',
    accentColor: '#f59e0b',
    speed: 9.5,
    dashSpeed: 36,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'elemental',
    price: 900000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Zigzag Light Flash Barrage',
        command: 'ULT 1 (Key C)',
        description: 'Hypersonic 4-point zigzag flash dashes around opponent with photon slashes, concluding with a skyward teleport and concentrated Divine Light Beam blast!',
        damage: 135,
        badge: '4-Point Zigzag Beam',
      },
      ult2: {
        name: 'Solar Celestial Judgment Beam & Gravity Planet Bomb',
        command: 'ULT 2 (Key V)',
        description: 'Raises hand as twin celestial helices swirl in the sky, summoning a colossal 6-second Divine Light Beam dealing devastating multi-hits, followed by throwing his orbiting Gravity Planet Ball for a screen-clearing supernova explosion!',
        damage: 165,
        badge: '6s Solar Beam & Supernova',
      },
    },
    moves: [
      { name: 'Radiant Light Punches (1-5)', command: 'Hit (1-5)', description: 'Fast radiant light punches discharging solar energy flashes and pushing the target back', damage: 45 },
      { name: 'Far M1: Mini Light Beam Summon', command: 'Hit (Far, 5s CD)', description: 'Summons a high-precision mini light laser beam from the heavens that pierces the enemy from anywhere on screen!', damage: 32 },
      { name: 'Light Slice (Bone Fracture)', command: 'Up (Uppercut)', description: 'Close-range light blade uppercut causing Bone Fracture stun (2.5s CD, single launch)', damage: 30 },
      { name: 'Photon Burst Dash', command: 'Dash / Shift', description: 'Blinding light-speed flash dash leaving a luminous photon afterimage', damage: 0 },
    ],
    stats: {
      speed: 9.8,
      power: 9.8,
      combos: 9.5,
      range: 10.0,
    },
  },
  superman: {
    id: 'superman',
    name: 'Superman',
    title: 'Man of Steel',
    tagline: 'Levitating Kryptonian champion who glides above the arena floor, strikes with supersonic flight combos, and commands 3 iconic Kryptonian Ultimates!',
    color: '#2563eb',
    accentColor: '#ef4444',
    speed: 9.8,
    dashSpeed: 36,
    comboCount: 4,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 750000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Twin Crimson Heat Vision',
        command: 'ULT 1 (Key C)',
        description: 'Hovers higher into the air as eyes ignite, sweeping twin crimson-white laser beams across the target before triggering a thermal detonation!',
        damage: 118,
        badge: 'Laser Eye Sweep',
      },
      ult2: {
        name: 'Arctic Freeze & Meteor Slam',
        command: 'ULT 2 (Key V)',
        description: 'Freezes the opponent solid inside a crystalline Kryptonian ice prison with sub-zero breath, rockets skyward, and meteor-dives to shatter the ice!',
        damage: 130,
        badge: 'Ice Prison Shatter',
      },
      ult3: {
        name: 'Yellow-Sun Solar Nova',
        command: 'ULT 3 (Key B)',
        description: 'Ascends into golden yellow-sun radiance, blitzes the target with 2 supersonic scarlet-gold streaks, and unleashes a screen-shaking Solar Nova blast!',
        damage: 160,
        badge: '3rd Ultimate · Solar Nova',
      },
    },
    moves: [
      { name: 'Anti-Gravity Levitation', command: 'Passive / Move', description: 'Floats effortlessly above the arena floor and pitches into horizontal heroic flight when moving', damage: 0 },
      { name: 'Steel Jab & Double Smash (1-3)', command: 'Hit (1-3)', description: 'Levitating Kryptonian jab, cross, and overhead double-fist crash', damage: 41 },
      { name: 'Supersonic Boom Haymaker', command: 'Hit (4)', description: '4th hit: shattering Mach-cone haymaker blasting the opponent across the stage into wall craters!', damage: 28 },
      { name: 'Solar Rising Uppercut', command: 'Up', description: 'Soars upward in a golden-crimson Mach cone launching the enemy skyward', damage: 30 },
      { name: 'Supersonic Flight Dash', command: 'Dash / Shift', description: 'Horizontal Mach-cone flight burst & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.5,
      power: 10.0,
      combos: 8.5,
      range: 9.0,
    },
  },
  mech: {
    id: 'mech',
    name: 'Forge',
    title: 'Heavy Ordnance & Mech Engineer',
    tagline: 'Commanding the towering Goliath MK-IV Big Robot, twin Far M1 gun & rocket attacks, Down+Uppercut Frag Grenades (10s CD), and explosive 3-Ultimate artillery!',
    color: '#f97316',
    accentColor: '#38bdf8',
    speed: 8.4,
    dashSpeed: 33,
    comboCount: 4,
    difficulty: 'Medium',
    category: 'tech',
    price: 1000000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Twin Gatling & Rail Barrage',
        command: 'ULT 1 (Key C)',
        description: 'Forge and Goliath deploy rotary Gatling cannons, unleashing a blistering storm of tracers, shell casings, and an armor-piercing Railgun finisher!',
        damage: 125,
        badge: 'Rotary Gunship Storm',
      },
      ult2: {
        name: 'Bomber Drone Carpet Strike',
        command: 'ULT 2 (Key V)',
        description: 'Summons a stealth bomber mech-drone overhead to carpet-bomb the target zone with 5 cluster bombs and a massive thermobaric crater blast!',
        damage: 138,
        badge: 'Carpet Bombing Drone',
      },
      ult3: {
        name: 'Goliath MK-IV Overdrive',
        command: 'ULT 3 (Key B)',
        description: 'Supercharges the Goliath Big Robot to 1.85x siege scale for a rocket piston smash, point-blank arc-reactor laser beam, and megaton core detonation!',
        damage: 165,
        badge: '3rd Ultimate · Big Robot Siege',
      },
    },
    moves: [
      { name: 'Mech Custom 4-Hit M1', command: 'Hit (Close 1-4)', description: 'Wrench piston jab -> Point-blank scattergun -> Goliath Robot Smash -> Shoulder concussion cannon!', damage: 74 },
      { name: '2 Far Attacks: Railgun & Rockets', command: 'Hit (Far > 130px)', description: 'Alternates between a 3-round Twin Rail-Cannon Volley and Goliath Homing Shoulder Rockets! (Down+Hit fires Proximity Bomb)', damage: 24 },
      { name: 'Frag Grenade Toss (10s CD)', command: 'Down + Up (S+K)', description: 'Hold Joystick Down + Uppercut to hurl a bouncing tactical Frag Grenade that explodes for massive blast launch! (10s cooldown)', damage: 48 },
      { name: 'Hydraulic Piledriver Uppercut', command: 'Up (Normal)', description: 'Rocket-boosted piston uppercut synced with Goliath MK-IV skyward smash', damage: 28 },
      { name: 'Jet-Thruster Servo Dash', command: 'Dash / Shift', description: 'Arc-thruster burst dash & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 8.2,
      power: 9.8,
      combos: 9.0,
      range: 10.0,
    },
  },
  cloner: {
    id: 'cloner',
    name: 'Cloner',
    title: 'Phantom Mirage & Holo-Duplicate Master',
    tagline: 'Strikes with precision emerald Holo-Decoy bursts, swaps places with exploding illusions, and summons autonomous fighting clones during his 3 Hive-Mind Ultimates!',
    color: '#10b981',
    accentColor: '#22d3ee',
    speed: 9.4,
    dashSpeed: 36,
    comboCount: 4,
    difficulty: 'Medium',
    category: 'tech',
    price: 1150000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Clone Army Ambush',
        command: 'ULT 1 (Key C)',
        description: 'Summons 4 flanking emerald Holo-Clones around the target for rapid cross-strikes and a synchronized slash finisher, leaving 2 live clones in the arena!',
        damage: 137,
        badge: '4-Clone Pincer Swarm',
      },
      ult2: {
        name: 'Mirage Decoy Swap',
        command: 'ULT 2 (Key V)',
        description: 'Locks the enemy in mirage echoes, spawns 2 diving hologram clones while swapping positions, and detonates all emerald decoys in a massive shockwave!',
        damage: 127,
        badge: 'Teleport Decoy Blast',
      },
      ult3: {
        name: 'Hive-Mind Convergence',
        command: 'ULT 3 (Key B)',
        description: 'Opens a swirling emerald Holo-Vortex above and beneath the target as 6 clones strike from every angle into a reality-crushing Singularity Convergence!',
        damage: 168,
        badge: '3rd Ultimate · Hive Vortex',
      },
    },
    moves: [
      { name: 'Sync Clone 4-Hit M1', command: 'Hit (Close 1-4)', description: 'Mirage Jab -> Double-Team Cross -> Twin-Pincer Kick (emerald decoy burst!) -> Synchronized Finisher!', damage: 69 },
      { name: 'Far M1: Phantom Mirage Strike', command: 'Hit (Far > 130px, 3s CD)', description: 'Projects a high-speed holographic mirage slash straight into the distant opponent with an emerald decoy burst!', damage: 20 },
      { name: 'Twin-Mirror Scissor Uppercut', command: 'Up', description: 'Launches opponent skyward in a synchronized emerald Holo-Decoy burst!', damage: 26 },
      { name: 'Decoy Swap Dash', command: 'Dash / Shift', description: 'Leaves behind an emerald Holo-Decoy burst at your dash origin while breaking out of hitstun', damage: 0 },
    ],
    stats: {
      speed: 9.4,
      power: 8.8,
      combos: 10.0,
      range: 9.5,
    },
  },
  qattara: {
    id: 'qattara',
    name: 'Qattara',
    title: 'Grandmaster Blade Sovereign',
    tagline: 'Pure steel virtuoso wielding twin Damascus Qattara blades & back-mounted scabbards — 5-hit sword combos, Crescent Sword Wave, Heaven-Splitter cleave, and 3 Blade Ultimates!',
    color: '#e2e8f0',
    accentColor: '#f43f5e',
    speed: 9.6,
    dashSpeed: 37,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'martial',
    price: 1250000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Crimson Blade Tempest',
        command: 'ULT 1 (Key C)',
        description: 'Locks onto the enemy and unleashes a blinding 6-slash twin-sword whirlwind barrage before cleaving them skyward with a crimson tornado arc!',
        damage: 135,
        badge: 'Twin-Sword Whirlwind',
      },
      ult2: {
        name: 'Phantom Iaijutsu Flash',
        command: 'ULT 2 (Key V)',
        description: 'Sheathes his blade in a flash stance, slices through the target in 3 hypersonic crisscrossing Iai streaks, and detonates dimensional sword-cuts on sheath!',
        damage: 140,
        badge: '3-Stroke Iai Detonation',
      },
      ult3: {
        name: 'Thousand-Blade Sky Rain',
        command: 'ULT 3 (Key B)',
        description: 'Summons an overhead fan of spectral Damascus swords that rain down relentlessly onto the target before descending with an Emperor\'s Judgment Cross-Cleave!',
        damage: 170,
        badge: '3rd Ultimate · Blade Rain',
      },
    },
    moves: [
      { name: '5-Hit Qattara Sword Combo', command: 'Hit (Close 1-5)', description: 'Draw Slash -> Rising Cross Cut -> Twin Whirlwind -> Helm-Splitter -> Grand Cross Finisher!', damage: 87 },
      { name: 'Far M1: Crescent Sword Wave', command: 'Hit (Far > 130px, 2s CD)', description: 'Slashes the air to launch a fast crimson-steel crescent sword wave across the arena!', damage: 24 },
      { name: 'Heaven-Splitter Slash', command: 'Up', description: 'Sweeping upward crescent sword cleave launching the opponent high into the sky', damage: 28 },
      { name: 'Phantom Blade Step', command: 'Dash / Shift', description: 'Hypersonic sword-step dash leaving gleaming blade sparks & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.5,
      power: 9.5,
      combos: 10.0,
      range: 10.0,
    },
  },
  lightning2: {
    id: 'lightning2',
    name: 'Lightning V2',
    title: 'Apex Storm God · Cutscene Sovereign',
    tagline: 'Towering 1.34x Storm-God form with 1150 HP, floating thunder halo, Ball Lightning Cannon, and 3 literal widescreen Cutscene Ultimates of massive arena-filling scale!',
    color: '#38bdf8',
    accentColor: '#facc15',
    speed: 9.8,
    dashSpeed: 40,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'elemental',
    price: 1900000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Omega Rail-Volt',
        command: 'ULT 1 (Key C)',
        description: 'CUTSCENE: Enters widescreen eye-glare cut-in before firing a colossal half-screen-tall Omega plasma rail beam with sky-to-ground thunder pillars!',
        damage: 130,
        badge: 'Cutscene · Mega Beam',
      },
      ult2: {
        name: 'Thunder God Descent',
        command: 'ULT 2 (Key V)',
        description: 'CUTSCENE: Triggers a storm-king awakening cut-in, carves 4 arena-wide lightning X-slashes, and slams down with a colossal Sky-Pillar Storm Fist!',
        damage: 155,
        badge: 'Cutscene · Colossus Slam',
      },
      ult3: {
        name: 'Storm Singularity',
        command: 'ULT 3 (Key B)',
        description: 'CUTSCENE: Awakens Domain of Infinite Thunder, opens a massive sky vortex dropping 6 orbital thunder spears, and detonates a Supermassive Nova!',
        damage: 185,
        badge: 'Cutscene · Domain Nova',
      },
    },
    moves: [
      { name: '5-Hit Storm God Combo', command: 'Hit (Close 1-5)', description: 'Thunder Jab -> Cross Bolt -> Storm Backfist -> Crackling Roundhouse -> Giant Thunderclap Palm!', damage: 93 },
      { name: 'Far M1: Ball Lightning Cannon', command: 'Hit (Far > 130px, 2s CD)', description: 'Fires a giant orbiting plasma Ball Lightning sphere that detonates across the arena!', damage: 26 },
      { name: 'Thunder-Pillar Sky Eruption', command: 'Up', description: 'Summons a roaring cyan-gold thunder pillar beneath the foe launching them high!', damage: 30 },
      { name: 'Ascended Warp Flash', command: 'Dash / Shift', description: 'Larger 1.34x cyan-gold lightning warp dash with hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.8,
      power: 10.0,
      combos: 9.5,
      range: 10.0,
    },
  },
  spiderman: {
    id: 'spiderman',
    name: 'Spider-Man',
    title: 'Web-Slinging Acrobat · 4 Ultimates',
    tagline: 'Iconic web-slinger with Spider-Sense reflexes, Web-Snare grapples, 6-hit acrobatic combos, Iron Spider waldoes & 4 distinct Ultimates!',
    color: '#ef4444',
    accentColor: '#2563eb',
    speed: 10.4,
    dashSpeed: 39,
    comboCount: 6,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 2100000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Web-Blossom Barrage',
        command: 'ULT 1 (Key C)',
        description: 'Vaults onto an overhead silk line and fires 8 piercing web-dart strands in a spinning fan, locking the enemy inside a glowing Spider-Web Net!',
        damage: 150,
        badge: 'Web-Net Snare · 9-Hit',
      },
      ult2: {
        name: 'Iron Spider: Nano-Waldo Blitz',
        command: 'ULT 2 (Key V)',
        description: 'Deploys 4 golden Iron Spider mechanical waldo arms from his armor for a blistering 7-hit piercing rush into a 4-arm Golden Surge Slam!',
        damage: 168,
        badge: '4 Gold Waldoes · Blitz',
      },
      ult3: {
        name: 'Spider-Verse Swing Slam',
        command: 'ULT 3 (Key B)',
        description: 'Tethers the foe with twin silk lines, swings sky-high across the arena ceiling, and meteor-slams them into a giant cratering Web Shockwave!',
        damage: 185,
        badge: 'Ceiling Swing Meteor',
      },
      ult4: {
        name: 'Symbiote: Maximum Carnage',
        command: 'ULT 4 (Key N)',
        description: 'Shifts into Black-Suit Symbiote overdrive, whipping 8 obsidian-violet tendrils from every angle before unleashing an Abyssal Symbiote Nova!',
        damage: 210,
        badge: '4th Ultimate · Symbiote',
      },
    },
    moves: [
      { name: '6-Hit Spider-Fu Acrobatics', command: 'Hit (Close 1-6)', description: 'Jab -> Spin Kick -> Web-Snap Pull -> Flip Axe-Kick -> Rising Lunge -> Web-Tether Backflip Slam!', damage: 102 },
      { name: 'Far M1: Web-Snare Grapple', command: 'Hit (Far > 130px, 1.25s CD)', description: 'Fires a taut silk web-shot that snares distant foes and yanks them straight into melee range!', damage: 22 },
      { name: 'Web-Zip Rising Kick', command: 'Up', description: 'Shoots an overhead web-line and rockets skyward in an acrobatic launch kick', damage: 26 },
      { name: 'Web-Zip Dash', command: 'Dash / Shift', description: 'Lightning-fast silk web-zip dash with Spider-Sense flare & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 10.0,
      power: 9.4,
      combos: 9.8,
      range: 9.8,
    },
  },
  crag: {
    id: 'crag',
    name: 'Crag',
    title: 'Colossal SPG Rock Golem · 4 Ultimates',
    tagline: 'Towering 1.65x granite juggernaut with 1500 HP and 4 MASSIVE Ultimates. Slow windups, only 2 Evades (easy to combo), and his Uppercut is a Seismic Stomp!',
    color: '#475569',
    accentColor: '#22d3ee',
    speed: 6.0,
    dashSpeed: 24,
    comboCount: 3,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 2250000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Tectonic Meteor Haymaker',
        command: 'ULT 1 (Key C)',
        description: 'Charges a colossal 2.2x SPG granite energy fist projection that lunges across the arena with a massive 420px shockwave and wall-cratering punch!',
        damage: 165,
        badge: 'Giant Fist · 420px Blast',
      },
      ult2: {
        name: 'Cataclysmic Double-Stomp Quake',
        command: 'ULT 2 (Key V)',
        description: 'Shakes the entire arena with colossal alternating stomps before slamming both fists to erupt 7 towering 255px granite pillars across a 540px shockwave!',
        damage: 175,
        badge: 'Double Stomp · 7 Pillars',
      },
      ult3: {
        name: 'Monolith Extinction Slam',
        command: 'ULT 3 (Key B)',
        description: 'Rips a gigantic 2.35x runic monolith slab from the earth, leaps skyward, and meteor-slams it down with 8 towering spires and a 560px shock dome!',
        damage: 215,
        badge: 'Colossal Monolith · 560px',
      },
      ult4: {
        name: 'Planetary Colossus Cataclysm',
        command: 'ULT 4 (Key N)',
        description: 'Traps foes in towering 270px titan pillars, leaps for a colossal boulder crush, and drops a massive 155px Planetary SPG Meteor with a 720px shockwave & 9 spires!',
        damage: 240,
        badge: 'Planetary Meteor · 720px',
      },
    },
    moves: [
      { name: '3-Hit Tectonic Fist Combo', command: 'Hit (Close 1-3)', description: 'Slow heavy Jab (34) -> Winding Granite Hook (44) -> Crushing Wall-Crater Smash (62)!', damage: 140 },
      { name: 'Far M1: Seismic Boulder Hurl', command: 'Hit (Far > 130px, 2.2s CD)', description: 'Heaves a massive spinning runic granite boulder across the arena for heavy knockback', damage: 36 },
      { name: 'Seismic Earth-Stomp (Uppercut)', command: 'Up', description: 'Grounded stomp! Raises his stone boot and slams the floor to erupt jagged rock spikes that launch foes skyward', damage: 48 },
      { name: 'Granite Shoulder Charge (2 Evades Max)', command: 'Dash / Shift', description: 'Heavy armored shoulder barge. Crag only carries 2 Evade charges, making him easy to combo once out!', damage: 0 },
    ],
    stats: {
      speed: 4.5,
      power: 10.0,
      combos: 7.2,
      range: 8.8,
    },
  },
  boxer: {
    id: 'boxer',
    name: 'Boxer',
    title: 'Heavyweight Ring Champion',
    tagline: 'Padded crimson-gold boxing gloves delivering heavy crushing blows, leg-swing wall-throw Boxing Combo, Slugger Bat Beatdown, and Boxing Madness transformation!',
    color: '#ef4444',
    accentColor: '#fbbf24',
    speed: 8.2,
    dashSpeed: 31,
    comboCount: 4,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 625000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Boxing Combo',
        command: 'ULT 1 (Key C)',
        description: 'Heavy 4-punch boxing flurry -> straight launching uppercut -> leaps up to down-slam the foe -> grabs their leg, spins, and hurls them into the wall!',
        damage: 162,
        badge: 'Uppercut · Slam · Wall Throw',
      },
      ult2: {
        name: 'The Beatdown',
        command: 'ULT 2 (Key V)',
        description: 'Draws a heavy Championship Slugger Bat to unleash an epic 5-swing beatdown barrage before winding up a Home-Run Grand Slam crater blast!',
        damage: 170,
        badge: 'Epic Bat Beatdown',
      },
      ult3: {
        name: 'Boxing Madness',
        command: 'ULT 3 (Key B)',
        description: '8-second Golden-Crimson Champion Transformation! Unleashes an activation shockwave, supercharges heavy punches (+45% DMG), and launches golden sonic glove waves on every swing!',
        damage: 195,
        badge: '8s Madness Transformation',
      },
    },
    moves: [
      { name: '4-Hit Heavyweight Gloves', command: 'Hit (Close 1-4)', description: 'Heavy Lead Jab (22) -> Body Ripper Hook (26) -> Overhand Cross (30) -> KO Haymaker Blast (38)!', damage: 116 },
      { name: 'Far M1: Dempsey Sonic Glove', command: 'Hit (Far > 130px, 1.8s CD)', description: 'Rips a compressed crimson-gold shockwave glove blast across the arena!', damage: 26 },
      { name: 'Championship Rising Uppercut', command: 'Up', description: 'Crushing heavyweight uppercut blasting the enemy skyward in a golden-crimson shock cone', damage: 32 },
      { name: 'Bob & Weave Footwork Dash', command: 'Dash / Shift', description: 'Heavyweight ring dash with golden ember trails & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 7.8,
      power: 9.8,
      combos: 8.8,
      range: 8.6,
    },
  },
  mecca: {
    id: 'mecca',
    name: 'Mecca',
    title: 'Modular Full-Tech Automaton · Forge Counterpart',
    tagline: 'Forge’s full-tech rival whose entire body is built from modular cyber-parts — every arm, boot, torso core, and sensor head detaches for weird, tricky ambushes and 4 all-body Ultimates!',
    color: '#22d3ee',
    accentColor: '#a855f7',
    speed: 9.0,
    dashSpeed: 35,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'tech',
    price: 2400000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Disassembly Blitz (6-Part Swarm)',
        command: 'ULT 1 (Key C)',
        description: 'Detaches all limbs and his head simultaneously! Boots kick from overhead, fists uppercut from below, and his head-drone zaps before snapping together in a Reassembly Slam!',
        damage: 145,
        badge: '6-Part Swarm · Weird Angles',
      },
      ult2: {
        name: 'Decoy Switcheroo & Orbital Head-Laser',
        command: 'ULT 2 (Key V)',
        description: 'Tricky mind-game! Leaves his detached torso & limbs in front as a glowing fake decoy while his head teleports overhead behind the foe, beaming them into a decoy explosion!',
        damage: 158,
        badge: 'Decoy Bait · Orbital Head',
      },
      ult3: {
        name: 'Full-Body Siege Rail-Cannon',
        command: 'ULT 3 (Key B)',
        description: 'Transforms ALL 6 body parts mid-air into a hovering Cyber Rail-Cannon (legs brace as tripod, arms form twin barrels, head locks on as scope) firing a zigzagging plasma beam!',
        damage: 175,
        badge: 'All-Body Transform Cannon',
      },
      ult4: {
        name: 'Singularity Scrap-Vortex & Omega Crash',
        command: 'ULT 4 (Key N)',
        description: 'Scatters spinning detached body parts into a magnetic grinder cage around the enemy before rocketing all limbs inward simultaneously for a devastating Omega Reassembly Crash!',
        damage: 205,
        badge: '4th Ultimate · Omega Crash',
      },
    },
    moves: [
      { name: '5-Hit Body-Part M1 Chain', command: 'Hit (Close 1-5)', description: 'Rocket-Tether Fist (14) -> Detached Spring Boot (17) -> Buzzing Head-Drone Ram (20) -> Magnetic Torso Back-Pull (22) -> All-Limb Scatter Finisher (29)!', damage: 102 },
      { name: 'Far M1: Boomerang Back-Ambush Limb', command: 'Hit (Far > 130px, 1.4s CD)', description: 'Detaches his right gauntlet to curve high OVER blocking foes and strike them from behind!', damage: 24 },
      { name: 'Crawling Limb-Snare Mine (6s CD)', command: 'Down + Up (S+K)', description: 'Detaches a sneaky crawling cyber-claw mine onto the arena floor that stalks approaching enemies and snaps shut with an upward shock!', damage: 22 },
      { name: 'Head-Eject Laser Uppercut', command: 'Up (Normal)', description: 'Uppercuts skyward while popping his cyber-head off to boost launch force!', damage: 28 },
      { name: 'Disassemble Glitch Dash', command: 'Dash / Shift', description: 'Explodes into 6 hovering cyber-parts across the arena and snaps back together on arrival', damage: 0 },
    ],
    stats: {
      speed: 9.0,
      power: 9.4,
      combos: 9.8,
      range: 9.6,
    },
  },
  tentacle: {
    id: 'tentacle',
    name: 'Tentacle Man',
    title: 'Tall 6-Tentacle Stilt-Walking Mastermind',
    tagline: 'Towers high above the arena walking on 4 long back-mounted tentacles (normal legs suspended off the floor!) — wraps and batters foes from huge range with all 6 slimy tentacles, never his calm visored face!',
    color: '#10b981',
    accentColor: '#c084fc',
    speed: 8.4,
    dashSpeed: 33,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 2600000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Long-Arm Coil & Six-Tentacle Barrage',
        command: 'ULT 1 (Key C)',
        description: 'Fires a long tentacle across the stage to wrap & reel the foe into mid-air, whips them 7 times with all 6 tentacles, then launches them on a giant floor spire!',
        damage: 155,
        badge: 'Wrap & 7-Whip Barrage',
      },
      ult2: {
        name: 'Cross-Arena Tentacle Lasso & Pinball Slam',
        command: 'ULT 2 (Key V)',
        description: 'Coils long tentacles tightly around the enemy, hoists them high, whips them side-to-side across the arena 4 times, then hurls them into the far wall!',
        damage: 168,
        badge: '4-Slam Coil Lasso',
      },
      ult3: {
        name: 'Deep-Abyss Arena Tentacle Forest',
        command: 'ULT 3 (Key B)',
        description: 'Braces tall on his stilts and plunges 4 long tentacles deep underground to unleash 3 sweeping waves of 12 giant arena-wide floor tentacles!',
        damage: 180,
        badge: '12-Spire Sweeping Forest',
      },
      ult4: {
        name: 'Tall Titan Wrap & Abyssal Cage Crush',
        command: 'ULT 4 (Key N)',
        description: 'Coils & suspends the foe inside a giant spinning 8-tentacle Abyssal Cage dome, slashes 6 times from every angle, then constricts and crushes them!',
        damage: 210,
        badge: '4th Ultimate · Coil Cage',
      },
    },
    moves: [
      { name: '5-Hit Long-Tentacle Wrap Chain', command: 'Hit (Close 1-5)', description: 'Long Whip x2 (14) -> Cross-Sucker Flurry x3 (18) -> Twin Floor Spike x2 (20) -> Long-Arm Coil Wrap & Yank (22) -> All-Six Whip Catapult (30)!', damage: 104 },
      { name: 'Far M1: Cross-Stage Wrap Burrow', command: 'Hit (Far > 225px, 1.6s CD)', description: 'Shoots tentacles underground to erupt 3 tall wrapping spires and constrict distant foes in slime coils!', damage: 27 },
      { name: 'Creeping Slime Snare-Patch (5.5s CD)', command: 'Down + Up (S+K)', description: 'Drops a creeping floor slime-pit whose tentacles stalk foes and coil upward to snare-launch them!', damage: 24 },
      { name: 'Sky-Hook Coil Wrap Uppercut', command: 'Up (Normal)', description: 'Balances tall on his 4 walking tentacles while upper tentacles wrap around the enemy and hoist them skyward in a 2-hit lift!', damage: 28 },
      { name: 'Four-Tentacle Stilt Skitter', command: 'Dash / Shift', description: 'Skims swiftly across the floor on 4 towering sweeping tentacles', damage: 0 },
    ],
    stats: {
      speed: 8.4,
      power: 9.5,
      combos: 10.0,
      range: 10.0,
    },
  },
  tentacle2: {
    id: 'tentacle2',
    name: 'Tentacle Man 2',
    title: 'Smart-Body Iron-Spider · Autonomous Suit AI · 5 Ultimates',
    tagline: 'Rebuilt from the ground up with articulated hydraulic waldo choreography, a Smart-Body defense system that automatically whips rear limbs at close foes even behind your back, and an Autonomous Suit AI that locks on and launches homing micro-missiles!',
    color: '#dc2626',
    accentColor: '#fbbf24',
    speed: 9.2,
    dashSpeed: 35,
    comboCount: 5,
    difficulty: 'Advanced',
    category: 'tech',
    price: 4250000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'The Billy Bounce',
        command: 'ULT 1 (Key C)',
        description: 'Launches off the floor with his tentacle limbs, crushes the enemy down with a massive Iron-Spider fist smash, drags his leg over, and summons a razor tentacle for a slow, drawn-out slicing execution!',
        damage: 210,
        badge: 'Heavy Fist + Slow Slice',
      },
      ult2: {
        name: 'The 4 Dynamic Stars',
        command: 'ULT 2 (Key V)',
        description: 'Uppercuts the foe skyward with a golden waldo, grabs them with a tentacle tether to slam them into the mat, then leaps high and squishes them flat beneath 4 blazing dynamic star bursts!',
        damage: 215,
        badge: 'Grab Slam + Jump Squish',
      },
      ult3: {
        name: 'Nano-Web Cataclysm',
        command: 'ULT 3 (Key B)',
        description: 'Fires an octagonal crimson-gold Iron-Web matrix across the arena, zips across 5 web nodes piercing from every angle, and detonates the lattice in a golden nano-pulse!',
        damage: 205,
        badge: '3rd Ultimate · Web Zip',
      },
      ult4: {
        name: 'Orbital Arachnid Drop',
        command: 'ULT 4 (Key N)',
        description: 'Coils all 6 Iron-Spider waldos around the enemy, slings them sky-high onto an overhead web anchor, and dives straight down with a 6-tentacle Meteor Arachnid Driver!',
        damage: 220,
        badge: '4th Ultimate · Sky Dive',
      },
      ult5: {
        name: '6-Waldo Iron Swarm',
        command: 'ULT 5 (Key M)',
        description: 'Overcharges his Iron-Spider reactor to trap the foe inside a spinning 8-waldo crimson-gold dome, slices 6 times with laser-claw precision, and collapses it in an Iron Nova!',
        damage: 250,
        badge: '5th Ultimate · Iron Dome',
      },
    },
    moves: [
      { name: 'Passive: Smart-Body Back-Strike', command: 'Attack (Short Range)', description: 'Even when facing away, attacking within short range automatically whips a rear combat waldo behind your back directly into the enemy!', damage: 0 },
      { name: 'Passive: Autonomous Suit AI Missiles', command: 'Auto (Every 3.75s)', description: 'Built-in dorsal AI locks onto opponents with a cyan reticle and automatically launches 2-3 homing micro-missiles from shoulder pods!', damage: 12 },
      { name: '5-Hit Articulated Waldo Chain', command: 'Hit (Close 1-5)', description: 'Cross Razor Cleave x2 (16) -> Alternating Lance Piercer x3 (21) -> Scissor Claw Clamp x2 (22) -> Web Snare Yank (24) -> Siege Piston Haymaker (32)!', damage: 115 },
      { name: 'Far M1: Iron-Web Spire Burrow', command: 'Hit (Far > 225px, 1.5s CD)', description: 'Fires golden Iron-Web tethers and erupts 3 crimson-gold waldo spires beneath distant opponents!', damage: 30 },
      { name: 'Iron-Spider Web-Mine Pod (5.5s CD)', command: 'Down + Up (S+K)', description: 'Deploys a creeping crimson-gold spider-pod that stalks foes and springs crimson-gold snare claws upward!', damage: 26 },
      { name: 'Arachnid Sky-Hook Uppercut', command: 'Up (Normal)', description: 'Crouches onto hydraulic stilts and drives dual upper waldos (or rear Smart-Limb if behind) skyward in a 2-hit launch!', damage: 30 },
      { name: '6-Waldo Nano-Skitter', command: 'Dash / Shift', description: 'Darts across the arena on 4 metallic Iron-Spider waldos with crimson-gold sparks', damage: 0 },
    ],
    stats: {
      speed: 9.2,
      power: 10.0,
      combos: 10.0,
      range: 10.0,
    },
  },
  warrior: {
    id: 'warrior',
    name: 'Warrior',
    title: 'Ironclad Strength & Damage-Steal Duelist',
    tagline: 'Pure strength, zero visual effects, 4 Ultimates, and relentless 6-hit combos! Every strike steals strength (+8% DMG & -5% enemy attack, max 5x), drains HP back, and his 4th Ultimate triggers an animated sky cutscene for 500 DMG!',
    color: '#e2e8f0',
    accentColor: '#b91c1c',
    speed: 8.8,
    dashSpeed: 31,
    comboCount: 6,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 550000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Iron German Suplex & Ground-and-Pound',
        command: 'ULT 1 (Key C)',
        description: 'Punchy zero-VFX grapple! Closes in fast, arches backward to slam the foe overhead in a shattering German Suplex, drops 3 heavy mounted hammer punches, and soccer-kicks them through the wall while draining 45% of damage dealt!',
        damage: 170,
        badge: 'Punchy Grapple · 45% Drain',
      },
      ult2: {
        name: 'Relentless 8-Hit Martial Blitz',
        command: 'ULT 2 (Key V)',
        description: 'Pure physical martial fury! Instantly caps 5 Damage-Steal stacks (+40% DMG), blitzes forward with 7 heavy snapping punches & knees into an explosive skull-crumple wall slam while draining 40% HP!',
        damage: 190,
        badge: '8-Hit Heavy Blitz · 40% Drain',
      },
      ult3: {
        name: "Warlord's Life-Drain Crush",
        command: 'ULT 3 (Key B)',
        description: 'Crushing non-visual strength finisher! Caps 5 Damage-Steal stacks, folds the gut with a heavy knee, hoists the enemy one-handed overhead, slams them into the mat, and delivers a wall-throwing haymaker with 60% life steal!',
        damage: 200,
        badge: 'Choke-Slam · 60% Drain',
      },
      ult4: {
        name: 'Skybound Warlord Slam',
        command: 'ULT 4 (Key N)',
        description: 'Animated sky cutscene! Grabs the opponent and slings them high into the clouds, leaps up for a brutal sky slam, keeps punching them mid-air (6 relentless punches!), then grabs and power-slams them back down into the arena for 500 damage!',
        damage: 500,
        badge: 'Sky Cutscene · 25% Drain',
      },
    },
    moves: [
      { name: '6-Hit Martial Combo & Damage Steal', command: 'Hit (Close 1-6)', description: 'Left Jab (14) -> Heavy Hook (16) -> Rising Knee (18) -> Spinning Elbow (22) -> Pop-Up Slam (24) -> Wall-Throw Breaker (34). Every hit steals strength (+8% DMG / -5% enemy DMG, max 5x) & heals 30% of damage dealt!', damage: 128 },
      { name: 'Far M1: Bull-Charge Shoulder Tackle', command: 'Hit (Far > 130px, 1.4s CD)', description: 'Pure physical forward charge that closes the gap instantly and slams into the enemy, putting you straight into M1 combo range with 30% life steal!', damage: 24 },
      { name: 'Spine-Crusher Ground Bounce (1.8s CD)', command: 'Down + Up (S+K)', description: 'Slams nearby foes into the floor so they bounce straight back up for effortless 6-hit combo extensions!', damage: 26 },
      { name: 'Iron Uppercut', command: 'Up (Normal)', description: 'Heavy rising martial uppercut launching foes high for aerial juggling and HP siphon.', damage: 30 },
      { name: 'Tight Martial Footwork', command: 'Dash / Shift', description: 'Clean particle-free martial burst dash with zero visual clutter', damage: 0 },
    ],
    stats: {
      speed: 8.8,
      power: 9.8,
      combos: 10.0,
      range: 8.0,
    },
  },
  warrior2: {
    id: 'warrior2',
    name: 'Warrior 2',
    title: 'Dreadnought Warlord · Zero VFX · Marathon Melee',
    tagline: 'Colossal 1.38x armored warlord with 1550 HP and strictly ZERO visual effects! Slow, dreadful windups deal crushing damage (208-DMG 4-hit combo), and his 3 grapple Ultimates are the longest pure-melee beatdowns in the game!',
    color: '#cbd5e1',
    accentColor: '#991b1b',
    speed: 6.4,
    dashSpeed: 25,
    comboCount: 4,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 750000,
    isFree: false,
    ultimates: {
      ult1: {
        name: '12-Hit Dreadnought Execution Marathon',
        command: 'ULT 1 (Key C)',
        description: '2.85s zero-VFX melee marathon! Clinches with 3 gut-knees, arches into a towering German Suplex, drops 6 mounted hammerfists, breaks the spine over a knee, and lariats the foe through the far wall!',
        damage: 260,
        badge: '2.85s · 12-Hit Marathon',
      },
      ult2: {
        name: 'Coast-to-Coast Siege Toss & 14-Hit Maul',
        command: 'ULT 2 (Key V)',
        description: '3.15s cross-arena rampage! Chains 4 armored shoulder rams, giant-swings the foe across the stage into the wall, rushes in for a 7-hit corner maul, overhead-presses, and double-sledgehammer craters them!',
        damage: 285,
        badge: '3.15s · 14-Hit Siege Maul',
      },
      ult3: {
        name: "Warlord's Endless Grapple Symphony",
        command: 'ULT 3 (Key B)',
        description: 'The longest melee ultimate in the game (3.55s, 16 hits)! 3 clinch knees -> choke-lift backbreaker -> 8-hit warlord rampage -> spinning shoulder powerbomb -> collar uppercut into a wall-shattering haymaker!',
        damage: 320,
        badge: '3.55s · 16-Hit Longest Ult',
      },
    },
    moves: [
      { name: '4-Hit Slow & Dreadful Crusher', command: 'Hit (Close 1-4)', description: 'Deliberate, bone-rattling swings: Dread Forearm Club (34) -> Crushing Rib Cleaver (42) -> Skull-Breaker Hammer (54) -> Titanbreaker Wall Haymaker (78)! Zero VFX, massive raw impact!', damage: 208 },
      { name: 'Far M1: Dreadnought Siege Ram', command: 'Hit (Far > 130px, 2.0s CD)', description: 'Lowers spiked iron pauldrons and charges forward to pulverize distant foes straight into melee range!', damage: 42 },
      { name: 'Bone-Crusher Ground Bounce (1.9s CD)', command: 'Down + Up (S+K)', description: 'Drives both heavy iron gauntlets downward, bouncing the enemy off the floor to set up slow dreadful finishers!', damage: 40 },
      { name: 'Colossal Spine-Lifter Uppercut', command: 'Up (Normal)', description: 'Slow heavy rising gauntlet uppercut rocketing foes high into the air!', damage: 46 },
      { name: 'Ironclad Dread-Rush', command: 'Dash / Shift', description: 'Heavy armored dash with zero particles or glow trails', damage: 0 },
    ],
    stats: {
      speed: 4.8,
      power: 10.0,
      combos: 8.6,
      range: 9.0,
    },
  },
  gungirl: {
    id: 'gungirl',
    name: 'Gun Girl',
    title: 'Human Arsenal & Tactical Nuke Specialist',
    tagline: 'Pure human firepower with zero glowing visual effects! Swap freely between Dual Pistols, AK-47, and RPG Rocket Launcher — plus 5 grounded gun & tactical nuke ultimates!',
    color: '#e2e8f0',
    accentColor: '#65a30d',
    speed: 8.8,
    dashSpeed: 31,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'tech',
    price: 2750000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Dual Pistol Gun-Kata',
        command: 'ULT 1 (Key C)',
        description: 'Pure human gun-fu! Closes into lethal range with dual handguns, firing 7 rapid pistol rounds into a double magnum execution blast!',
        damage: 148,
        badge: 'Dual Pistols · Zero VFX',
      },
      ult2: {
        name: 'AK-47 Full-Auto Mag Dump',
        command: 'ULT 2 (Key V)',
        description: 'Braces her wooden-stock AK-47 and sprays an 11-round armor-piercing rifle stream followed by a heavy full-auto wall-launch finisher!',
        damage: 168,
        badge: 'AK-47 Barrage',
      },
      ult3: {
        name: 'RPG Salvo Barrage',
        command: 'ULT 3 (Key B)',
        description: 'Shoulders her olive RPG launcher and fires a staggered 3-rocket salvo across the arena that blasts foes into heavy smoke and wall craters!',
        damage: 174,
        badge: '3x RPG Rockets',
      },
      ult4: {
        name: 'Gunship Autocannon Strafing Run',
        command: 'ULT 4 (Key N)',
        description: 'Calls in a matte gunship silhouette overhead that sweeps the sky and drops 6 heavy 30mm autocannon shells directly onto the enemy!',
        damage: 186,
        badge: 'Gunship Airstrike',
      },
      ult5: {
        name: 'Tactical Nuke Drop',
        command: 'ULT 5 (Key M)',
        description: 'Human ordnance supreme! Pops her tactical radio, leaps clear, and drops a physical Tactical Nuke casing that detonates in a massive non-glowing smoke mushroom cloud!',
        damage: 215,
        badge: '5th Ultimate · Nuke',
      },
    },
    moves: [
      { name: 'Switch Weapons: Dual Pistols / AK-47 / RPG', command: 'Key Q / E or Down+Up (S+K)', description: 'Instantly swaps active firearm mid-fight! Dual Pistols fire fast 2-taps (0.45s CD), AK-47 sprays 3-round bursts (0.8s CD), and RPG fires heavy explosive warheads (1.4s CD).', damage: 38 },
      { name: '5-Hit Gun-Fu Close Combo', command: 'Hit (Close <= 125px)', description: 'Pistol-Whip (11) -> Cross Stock Strike (13) -> Spinning Butt Smash (15) -> Point-Blank Shot (18) -> Weapon Finisher Blast (28).', damage: 85 },
      { name: 'Far M1: Fire Equipped Firearm', command: 'Hit (Far > 125px)', description: 'Fires your currently selected weapon across the arena: Dual Pistols 2-Shot (24 DMG), AK-47 3-Round Burst (30 DMG), or RPG Warhead Launch (38 DMG)!', damage: 38 },
      { name: 'Tactical Rifle-Stock Uppercut', command: 'Up (Normal)', description: 'Crushing upward weapon-stock strike that launches opponents high into range for follow-up gunfire.', damage: 24 },
      { name: 'Combat Roll Dash', command: 'Dash / Shift', description: 'Crisp human tactical dash with zero glowing trails or particle clutter', damage: 0 },
    ],
    stats: {
      speed: 8.8,
      power: 9.6,
      combos: 9.2,
      range: 10.0,
    },
  },
  monkeyking: {
    id: 'monkeyking',
    name: 'Monkey King',
    title: 'Great Sage, Equal of Heaven · Ruyi Staff Master',
    tagline: 'Imperial staff acrobat wielding Ruyi Jingu Bang! Spins his staff high into the air during combos and ultimates before raising his hand to catch it cleanly mid-strike.',
    color: '#ef4444',
    accentColor: '#fbbf24',
    speed: 9.2,
    dashSpeed: 33,
    comboCount: 4,
    difficulty: 'Medium',
    category: 'martial',
    price: 2900000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Heavenly Staff Toss & Hand-Catch Slam',
        command: 'ULT 1 (Key C)',
        description: 'Tosses Ruyi Jingu Bang spinning high into the air, strikes the enemy with 2 deliberate flying martial kicks, reaches up to catch his descending staff by hand, and crashes down with an extending golden slam!',
        damage: 175,
        badge: 'Air Spin · Hand Catch Slam',
      },
      ult2: {
        name: 'Jingu Bang Pillar Rush & Sky Catch',
        command: 'ULT 2 (Key V)',
        description: 'Vaults and spins his staff overhead into an extending golden pillar sweep, pops the foe skyward, catches his spinning staff mid-air, and drives a giant cross-arena wall smash!',
        damage: 195,
        badge: 'Extending Pillar · Hand Catch',
      },
      ult3: {
        name: 'Great Sage Cloud-Drop Cataclysm',
        command: 'ULT 3 (Key B)',
        description: 'Leaps onto his golden Nimbus Cloud while hurling his colossal Ruyi Jingu Bang through 3 sweeping sky cleaves, catches the descending titan staff with both hands, and drops a cratering Sage Finisher!',
        damage: 230,
        badge: '3rd Ultimate · Nimbus Drop',
      },
    },
    moves: [
      { name: '4-Hit Staff Trick & Hand-Catch Combo', command: 'Hit (Close 1-4)', description: 'Wrist Twirl Jab (14) -> Overhead Staff Toss & Somersault Kick (18) -> Mid-Air Hand-Catch Counter (24) -> Extending Ruyi Bang Ground Slam (34)!', damage: 90 },
      { name: 'Far M1: Spinning Staff Boomerang & Catch', command: 'Hit (Far > 130px, 1.6s CD)', description: 'Hurls Ruyi Jingu Bang spinning across the arena to batter distant foes before arcing high so Monkey King catches it cleanly by hand!', damage: 28 },
      { name: 'Sky-Whirl Staff Launch', command: 'Up (Uppercut)', description: 'Helicopter-spins his staff beneath the opponent to launch them skyward, flicks it airborne, and catches it back into stance!', damage: 28 },
      { name: 'Nimbus Cloud Somersault', command: 'Dash / Shift', description: 'Agile golden Nimbus Cloud somersault burst & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.2,
      power: 9.4,
      combos: 9.6,
      range: 9.5,
    },
  },
  monkeyking2: {
    id: 'monkeyking2',
    name: 'Monkey King 2',
    title: 'Victorious Fighting Buddha · 5 Ults & Transformation',
    tagline: 'Aerobatic Sovereign far surpassing the original! Flips, handstands, corkscrew-spins through 6-hit Nimbus combos, awakens Celestial Sage Transformation [Q] (+25% DMG, speed & Dharma halo), and commands 5 colossal Ultimates.',
    color: '#facc15',
    accentColor: '#dc2626',
    speed: 10.4,
    dashSpeed: 40,
    comboCount: 6,
    difficulty: 'Medium',
    category: 'martial',
    price: 3600000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Cloud-Vault Staff Cyclone',
        command: 'ULT 1 (Key C)',
        description: 'Tosses two spinning Nimbus Discs to juggle the foe mid-air while executing 4 blazing corkscrew flips, finishing with an extending Ruyi Meteor Slam!',
        damage: 195,
        badge: 'Aerobatic Cyclone · 195 DMG',
      },
      ult2: {
        name: '72-Flip Mirage Clone Barrage',
        command: 'ULT 2 (Key V)',
        description: 'Backflips high onto his Nimbus Cloud and rains down 6 somersaulting Monkey Clones from every angle before a synchronized double-staff dive smash!',
        damage: 225,
        badge: '72-Clone Aerial Swarm',
      },
      ult3: {
        name: 'Heaven-Splitting Jingu Bang Pillars',
        command: 'ULT 3 (Key B)',
        description: 'Rockets skyward on a double-tuck flip, transforms his staff into 3 falling celestial golden pillars, then drops a giant Heaven-Splitting Crush!',
        damage: 255,
        badge: '3 Falling Heaven Pillars',
      },
      ult4: {
        name: 'Somersault Nirvana Blitz',
        command: 'ULT 4 (Key N)',
        description: 'Ignites Celestial Sage Dharma Aura, blitzing the arena in 5 blazing golden zig-zag flips around the target before detonating a Radiant Lotus Nova!',
        damage: 290,
        badge: '4th Ult · Sage Blitz',
      },
      ult5: {
        name: 'Great Sage Cosmic Pillar Cataclysm',
        command: 'ULT 5 (Key M)',
        description: 'Ascends in full Celestial Form above a Golden Nimbus Lotus as 5 orbiting Heaven Pillars trap the foe beneath a descending planetary Ruyi Jingu Bang!',
        damage: 350,
        badge: '5th Ult · Cosmic Cutscene',
      },
    },
    moves: [
      { name: 'Celestial Great Sage Form (14s)', command: 'Key Q / HUD Button', description: 'Radial golden shockwave burst (+25% all DMG, +25% speed, Nimbus Cloud hover, Dharma Halo & extended blazing staff for 14s)!', damage: 18 },
      { name: '6-Hit Aerobatic Nimbus Chain', command: 'Hit (Close 1-6)', description: 'Cloud-Flip Palm (15) -> Helicopter Staff Spin (18) -> Handstand Split Kick (21) -> Triple-Somersault Flurry (25) -> Nimbus Backflip Cleave (28) -> Giant Meteor Slam (38)!', damage: 145 },
      { name: 'Far M1: Nimbus Disc & Somersault Lance', command: 'Hit (Far > 135px, 1.1s CD)', description: 'Vaults forward through a mid-air flip, launching a spinning Nimbus Staff Disc and extending lance thrust across the arena!', damage: 28 },
      { name: '72-Flip Nimbus Cyclone Dive', command: 'Down + Up (2.0s CD)', description: 'Tucks into a high-speed spinning cyclone dive that rebounds targets upward for relentless aerial combo extensions!', damage: 34 },
      { name: 'Sky-Corkscrew Vault Uppercut', command: 'Up (Uppercut)', description: 'Explodes into a vertical corkscrew spin with Ruyi Jingu Bang to hoist enemies high into juggle range!', damage: 32 },
    ],
    stats: {
      speed: 10.4,
      power: 9.9,
      combos: 10.0,
      range: 9.8,
    },
  },
  legoman: {
    id: 'legoman',
    name: 'Lego Man',
    title: 'Master Builder · Brick Weapons & Heavy Brawler',
    tagline: 'An actual LEGO minifigure! Basic attacks are slow, heavy C-claw hit combos only, while Ultimates 3 & 4 snap together colossal LEGO weapon systems!',
    color: '#facc15',
    accentColor: '#dc2626',
    speed: 6.4,
    dashSpeed: 25,
    comboCount: 4,
    difficulty: 'Easy',
    category: 'brawlers',
    price: 3100000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Brickyard 5-Hit Combo',
        command: 'ULT 1 (Key C)',
        description: 'Closes in and delivers a punishing 5-hit slow & heavy C-claw punch combo ending in a bone-rattling two-handed brick slam that launches foes into the wall!',
        damage: 196,
        badge: 'Pure Hit Combo · Wall Slam',
      },
      ult2: {
        name: 'Master Builder Heavy Beatdown',
        command: 'ULT 2 (Key V)',
        description: 'Locks the opponent in place with slow, devastating windup hooks—four colossal minifigure punches followed by an earth-shaking overhead double-claw finisher!',
        damage: 242,
        badge: 'Slow & Heavy Beatdown',
      },
      ult3: {
        name: 'Colossal LEGO Hammer Construct',
        command: 'ULT 3 (Key B)',
        description: 'Loose colored LEGO bricks fly in and snap stud-by-stud into a giant LEGO War Hammer overhead, then Lego Man brings it crashing straight down onto the enemy!',
        damage: 225,
        badge: 'Brick Build · Giant Hammer',
      },
      ult4: {
        name: 'Master Builder Weapon System',
        command: 'ULT 4 (Key N)',
        description: 'Snaps together a twin-barrel LEGO Stud Turret firing rapid bolts while constructing a colossal LEGO Wrecking Anvil above the enemy for a crushing dual-weapon smash!',
        damage: 250,
        badge: 'Brick Build · Turret & Anvil',
      },
    },
    moves: [
      { name: '4-Hit Slow & Heavy Brick Combo', command: 'Hit (1-4)', description: 'Heavy Claw Chop (24) -> Brick Shoulder Ram (28) -> Stud Haymaker (34) -> Two-Hand Brick Slam (44)! Pure heavy physical brick force.', damage: 130 },
      { name: 'Rising Brick Uppercut', command: 'Up (Uppercut)', description: 'Slow windup upward C-claw strike that rockets the opponent skyward in a burst of loose ABS bricks.', damage: 32 },
      { name: 'Heavy Plastic Stomp Dash', command: 'Dash / Shift', description: 'Weighted plastic dash step & hitstun breakout.', damage: 0 },
    ],
    stats: {
      speed: 5.2,
      power: 10.0,
      combos: 8.6,
      range: 7.4,
    },
  },
  legoman2: {
    id: 'legoman2',
    name: 'LEGO Man 2',
    title: 'Spider-LEGO Acrobat · Rank & Coin Grinder',
    tagline: 'Classic LEGO minifigure in Spider-Man suit! Every attack fires a real web-swing + acrobatic stunt with ultra-animated mask lenses. Grinder Passive: +35% Rank XP & +50% Coins in Ranked!',
    color: '#dc2626',
    accentColor: '#2563eb',
    speed: 9.0,
    dashSpeed: 38,
    comboCount: 4,
    difficulty: 'Easy',
    category: 'brawlers',
    price: 1500000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Web-Swing Acrobatic Blitz',
        command: 'ULT 1 (Key C)',
        description: 'Fires overhead webs and chains 5 high-flying stunt swings—front flips, corkscrew kicks, and a double-web brick slam—racketing up massive combo hits!',
        damage: 195,
        badge: '5-Stunt Web Blitz',
      },
      ult2: {
        name: 'Ceiling-Hang Web Piledriver',
        command: 'ULT 2 (Key V)',
        description: 'Web-lassos the opponent skyward while LEGO Man 2 hangs upside-down with a cocky wink, then slingshots down into a seismic Spider-Brick Slam!',
        damage: 235,
        badge: 'Inverted Stunt · Piledriver',
      },
      ult3: {
        name: 'LEGO Spider-Catapult Launch',
        command: 'ULT 3 (Key B)',
        description: 'Snaps together a twin-tower red & blue LEGO Web-Catapult, stretches back on elastic silk cables, and launches himself like a supersonic cannonball!',
        damage: 240,
        badge: 'Brick Build · Web Catapult',
      },
      ult4: {
        name: 'Spider-Verse Portal Finale',
        command: 'ULT 4 (Key N)',
        description: 'Opens a comic halftone Spider-Verse portal overhead, swings across triple ceiling anchors with rapid-fire flips, and drops a colossal web-wrapped brick smash!',
        damage: 265,
        badge: 'Spider-Verse · THWIP Smash',
      },
    },
    moves: [
      { name: '4-Hit Web-Swing Stunt Combo', command: 'Hit (1-4)', description: 'Web-Zip Front Flip (18) -> Pendulum Corkscrew Kick (21) -> Upside-Down Spider Drop (24) -> Twin-Web Slingshot Slam (34). Every hit web-swings!', damage: 97 },
      { name: 'Web-Zip Barrel Uppercut', command: 'Up (Uppercut)', description: 'Fires a vertical sky-web and barrel-rolls upward, launching foes high with a burst of red/blue bricks.', damage: 28 },
      { name: 'Far Web-Snare Pendulum', command: 'Far Hit (>130px)', description: 'Shoots a silk web tether from afar, snapping enemies in while swinging across on a flying stunt kick.', damage: 24 },
      { name: 'Grinder Passive: Rank & Coin Boost', command: 'Ranked Passive', description: 'Built for climbing all 24 ranks fast: earns +35% Rank XP & +50% Coins in every Ranked Battle!', damage: 0 },
    ],
    stats: {
      speed: 9.2,
      power: 8.9,
      combos: 9.8,
      range: 8.8,
    },
  },
  legoman3: {
    id: 'legoman3',
    name: 'Lego Man 3 Audacity',
    title: 'Goofy OP Brawler · 5 Mental Ultimates',
    tagline: 'Pure classic LEGO chaos with a spinning propeller hat, 12 goofy animated expressions (including steam-out-ears!), absurdly OP prop M1s, and 5 mental brick-built contraptions that crush foes flat.',
    color: '#fde047',
    accentColor: '#22c55e',
    speed: 8.4,
    dashSpeed: 30,
    comboCount: 4,
    difficulty: 'Easy',
    category: 'brawlers',
    price: 4400000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Mental Brick Toilet & Plunger Crush',
        command: 'ULT 1 (Key C)',
        description: 'Speed-builds a colossal porcelain-brick toilet right under the enemy, swirls them with splashy plunger blasts, and slams the giant brick lid shut!',
        damage: 295,
        badge: 'Brick Build · Toilet Crush',
      },
      ult2: {
        name: 'Colossal LEGO Steamroller Dozer',
        command: 'ULT 2 (Key V)',
        description: 'Assembles a monstrous yellow-and-black LEGO Steamroller from thin air and bulldozes the opponent flat across the arena floor!',
        damage: 320,
        badge: 'Brick Build · Steamroller',
      },
      ult3: {
        name: 'Orbital Brick Piano & 1000-Ton Safe',
        command: 'ULT 3 (Key B)',
        description: 'Snaps together an oversized brick grand piano overhead for a discordant squash, followed immediately by a 1000-Ton Audacity Brick Safe!',
        damage: 310,
        badge: 'Brick Build · Piano + Safe',
      },
      ult4: {
        name: 'Twin-Track LEGO Mega-Train Wreck',
        command: 'ULT 4 (Key N)',
        description: 'Constructs a runaway red-and-blue LEGO locomotive on brick tracks that barrels through at full whistle before derailing in a massive brick explosion!',
        damage: 350,
        badge: 'Brick Build · Mega-Train',
      },
      ult5: {
        name: "Audacity's Mental Omega Pyramid-Mech",
        command: 'ULT 5 (Key M)',
        description: 'Builds an absurd towering brick pyramid-mech complete with giant goofy eyes and dual brick crushers for an arena-shaking mega obliteration!',
        damage: 425,
        badge: '5th Ultimate · Omega Mech',
      },
    },
    moves: [
      { name: '4-Hit Goofy Prop Combo (OP)', command: 'Hit (1-4)', description: 'Rubber-Chicken Slap (28) -> Giant Plunger Bonk (34) -> Frying-Pan Egg Wallop (44) -> 1000-Ton Brick Safe Smash (72)!', damage: 178 },
      { name: 'Jack-in-the-Box Spring Uppercut', command: 'Up (Uppercut)', description: 'Pops an accordion spring-fist underneath the foe for a comical sky-high launch.', damage: 48 },
      { name: 'Catapulted Rubber Duck', command: 'Far Hit (>130px)', description: 'Fires a high-velocity spinning LEGO rubber duck that squeaks & blasts opponents backward.', damage: 38 },
      { name: '12+ Goofy Expressions Passive', command: 'Idle / Combat', description: 'Cycles 12 animated expressions (smile, angry, steam blasting out of ears, juggling bricks, maniacal laugh, dizzy studs & more) with 1,650 HP!', damage: 0 },
    ],
    stats: {
      speed: 8.4,
      power: 10.0,
      combos: 9.8,
      range: 9.2,
    },
  },
  galaxyman: {
    id: 'galaxyman',
    name: 'Galaxy Man',
    title: 'Cosmic Sovereign · 5 Ultimates',
    tagline: 'Ultra-detailed celestial warrior with a swirling nebula core, orbiting moons, cosmic wings & 5 devastating space Ultimates. Swap into his Void Eclipse skin anytime [Q]!',
    color: '#38bdf8',
    accentColor: '#a855f7',
    speed: 9.4,
    dashSpeed: 36,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'elemental',
    price: 3250000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Big Bang Supernova',
        command: 'ULT 1 (Key C)',
        description: 'Charges a primordial star inside his nebula core before detonating a blinding supernova shockwave across the arena!',
        damage: 148,
        badge: '1st Ultimate · Supernova',
      },
      ult2: {
        name: 'Event Horizon Black Hole',
        command: 'ULT 2 (Key V)',
        description: 'Summons a rotating singularity black hole that drags the enemy inward under crushing gravity before imploding!',
        damage: 165,
        badge: '2nd Ultimate · Singularity',
      },
      ult3: {
        name: 'Meteor Shower Apocalypse',
        command: 'ULT 3 (Key B)',
        description: 'Rises into orbit and rains seven blazing cosmic meteors followed by a massive apocalyptic planet-killer comet!',
        damage: 182,
        badge: '3rd Ultimate · Meteor Rain',
      },
      ult4: {
        name: 'Constellation Astral Blitz',
        command: 'ULT 4 (Key N)',
        description: 'Traces a celestial hexagram constellation around the opponent and warps between every star node for six rapid astral strikes!',
        damage: 198,
        badge: '4th Ultimate · Star Warp',
      },
      ult5: {
        name: 'Galactic Quasar Beam',
        command: 'ULT 5 (Key M)',
        description: 'Unleashes a dual-helix cosmic quasar hyper-beam spanning the entire battlefield, obliterating everything in its path!',
        damage: 230,
        badge: '5th Ultimate · Quasar Beam',
      },
    },
    moves: [
      { name: '5-Hit Celestial Combo', command: 'Hit (Close 1-5)', description: 'Starlight Jab (14) -> Nebula Cross (17) -> Comet Spin Kick (20) -> Eclipse Chop (24) -> Nova Palm Blast (32)!', damage: 107 },
      { name: 'Far M1: Shooting Star Meteor', command: 'Hit (Far > 130px, 1.4s CD)', description: 'Launches a blazing star meteor across the arena to snipe distant opponents.', damage: 24 },
      { name: 'Aurora Constellation Launch', command: 'Up (Uppercut)', description: 'Tears open a vertical cosmic aurora spire that launches enemies high into orbit.', damage: 28 },
      { name: 'Nebula Warp & Skin Swap', command: 'Dash / Shift / Key Q', description: 'Phase-warp dash breakout, plus press [Q] to switch between Nebula Prime & Void Eclipse skins!', damage: 0 },
    ],
    stats: {
      speed: 9.4,
      power: 9.8,
      combos: 9.5,
      range: 9.3,
    },
  },
  elemental: {
    id: 'elemental',
    name: 'Elemental',
    title: 'Ancient Earth Elemental · Boulder & Outer Earth',
    tagline: 'Colossal earth-spirit juggernaut fighting with huge tectonic boulders and rock slams — plus Outer Earth Zoom, an independent-cooldown ultimate that zooms out into outer space past Earth and crashes a giant meteor onto the map!',
    color: '#d97706',
    accentColor: '#10b981',
    speed: 7.4,
    dashSpeed: 29,
    comboCount: 4,
    difficulty: 'Medium',
    category: 'elemental',
    price: 3500000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Boulder Avalanche',
        command: 'ULT 1 (Key C)',
        description: 'CUTSCENE: Zooms out beneath shattering volcanic peaks while massive boulders plunge from the crest before a colossal magma boulder crashes onto the map!',
        damage: 168,
        badge: 'Cutscene · Skyfall Avalanche',
      },
      ult2: {
        name: 'Tectonic Crust Crush',
        command: 'ULT 2 (Key V)',
        description: 'CUTSCENE: Fractures the arena into a glowing magma abyss as two continental cliff plates grind shut in a vise and erupt a towering jade mantle geyser!',
        damage: 190,
        badge: 'Cutscene · Tectonic Rift',
      },
      ult3: {
        name: 'Outer Earth Zoom',
        command: 'ULT 3 (Key B · 18s Cooldown)',
        description: 'INDEPENDENT 18s COOLDOWN (NO METER NEEDED): Zooms the camera all the way outside the map into outer space showing Planet Earth while a huge flaming meteor plunges straight down onto the enemy for massive damage!',
        damage: 320,
        badge: '18s Cooldown · Outer Space Meteor',
      },
    },
    moves: [
      { name: '4-Hit Giant Boulder Slam', command: 'Hit (Close 1-4)', description: 'Boulder Fist Jab (20) -> Stone Hook (24) -> Granite Crush (30) -> Double-Boulder Smash (40)!', damage: 114 },
      { name: 'Far M1: Giant Boulder Hurl', command: 'Hit (Far > 130px, 1.4s CD)', description: 'Rips a huge jagged boulder from the earth and hurls it spinning across the arena.', damage: 34 },
      { name: 'Crag-Eruption Rock Toss', command: 'Up (Uppercut)', description: 'Heaves a giant jagged rock pillar beneath the enemy to launch them skyward.', damage: 30 },
      { name: 'Tectonic Surge Dash', command: 'Dash / Shift', description: 'Heavy stone-quake dash & hitstun breakout.', damage: 0 },
    ],
    stats: {
      speed: 7.2,
      power: 10.0,
      combos: 8.4,
      range: 9.6,
    },
  },
  nova: {
    id: 'nova',
    name: 'Nova',
    title: 'Furious Starlight Sovereign · Floats',
    tagline: 'Bright, angry, and brutal floating powerhouse! Soars effortlessly in Supergirl flight, hurls blinding Star Bolts, and unleashes Starlight Blitzes, Eye-Lasers & Falling Star Pillars.',
    color: '#fde047',
    accentColor: '#f472b6',
    speed: 9.8,
    dashSpeed: 37,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'elemental',
    price: 750000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Starlight Hyper-Blitz',
        command: 'ULT 1 (Key C)',
        description: 'Ignites bright golden-magenta starlight and blitzes the target with 3 vicious aerial strikes before blasting them across the arena in a Star Burst!',
        damage: 160,
        badge: 'Brutal Aerial Blitz',
      },
      ult2: {
        name: 'Crimson Eye-Laser & Dive',
        command: 'ULT 2 (Key V)',
        description: 'Ascends high overhead with furious glowing eyes, scorching the enemy with twin Supergirl starlight eye-lasers before diving straight down for a crushing crater slam!',
        damage: 185,
        badge: 'Eye-Laser & Meteor Dive',
      },
      ult3: {
        name: 'Starfall Cataclysm',
        command: 'ULT 3 (Key B)',
        description: 'Hovers in blinding radiance to rain down 3 colossal pillars of falling starlight before crashing down in a screen-shaking Starlight Cataclysm!',
        damage: 187,
        badge: '3rd Ultimate · Falling Stars',
      },
    },
    moves: [
      { name: 'Anti-Gravity Starlight Float', command: 'Passive / Move', description: 'Floats continuously above the floor and pitches into fierce horizontal Supergirl flight when moving!', damage: 0 },
      { name: '5-Hit Brutal Star Combo', command: 'Hit (Close 1-5)', description: 'Fierce Jab (16) -> Rose Hook (19) -> Star Kick (23) -> Double-Fist Slam (27) -> Supernova Wall Blast (36)!', damage: 121 },
      { name: 'Far M1: Blinding Star Bolt', command: 'Hit (Far > 130px, 1.3s CD)', description: 'Hurls a blinding 4-point starlight lance bolt across the arena to snipe distant foes!', damage: 26 },
      { name: 'Solar Fury Uppercut', command: 'Up (Uppercut)', description: 'Soars upward with a furious starlight uppercut that launches enemies sky-high!', damage: 30 },
      { name: 'Supernova Flight Dash', command: 'Dash / Shift', description: 'High-speed bright starlight dash & hitstun breakout.', damage: 0 },
    ],
    stats: {
      speed: 9.8,
      power: 9.7,
      combos: 9.5,
      range: 9.6,
    },
  },
  waterboy: {
    id: 'waterboy',
    name: 'Water Boy',
    title: 'Hydro-Tidal Prodigy · Full Water Arsenal',
    tagline: 'Master of ocean pressure and liquid fury! Unleashes 5-hit Tidal Whip combos, Far M1 Hydro Pressure Bolts, Hydro Geyser launches, and 3 devastating Water Ultimates.',
    color: '#0ea5e9',
    accentColor: '#67e8f9',
    speed: 9.4,
    dashSpeed: 36,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'elemental',
    price: 700000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Tidal Surge Wave',
        command: 'ULT 1 (Key C)',
        description: 'Summons a roaring towering ocean tidal wave that surges across the arena floor, battering the foe 3 times before crashing them into the arena wall!',
        damage: 155,
        badge: 'Ocean Wave · 155 DMG',
      },
      ult2: {
        name: 'Abyssal Whirlpool Vortex',
        command: 'ULT 2 (Key V)',
        description: 'Traps the enemy inside a raging spinning abyssal whirlpool funnel, thrashing them 4 times before erupting skyward in a pressurized hydro detonation!',
        damage: 175,
        badge: 'Whirlpool Eruption',
      },
      ult3: {
        name: 'Oceanic Tsunami Cataclysm',
        command: 'ULT 3 (Key B)',
        description: 'Calls down 3 towering pressurized ocean geyser columns beneath the foe and crashes from above with a colossal screen-shaking Tsunami Cataclysm!',
        damage: 196,
        badge: '3rd Ultimate · Tsunami',
      },
    },
    moves: [
      { name: '5-Hit Hydro Whip Combo', command: 'Hit (Close 1-5)', description: 'Fluid 5-hit water combat chain: Liquid Whip -> Surge Cross -> Tidal Kick -> Twin Pressure Slam -> Tsunami Palm Blast!', damage: 111 },
      { name: 'Far M1: Hydro Pressure Bolt', command: 'Hit (Far > 130px, 1.2s CD)', description: 'Fires a high-velocity pressurized hydro spear bolt across the arena that splashes on impact!', damage: 24 },
      { name: 'Hydro Geyser Launch', command: 'Up', description: 'Erupts a pressurized water geyser column straight beneath the enemy to launch them skyward!', damage: 28 },
      { name: 'Tidal Surf Dash', command: 'Dash / Shift', description: 'High-speed ocean-surf dash leaving foaming water droplets & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.4,
      power: 9.2,
      combos: 9.5,
      range: 9.4,
    },
  },
  naruto: {
    id: 'naruto',
    name: 'Naruto',
    title: 'Shinobi Prodigy · Shadow Clones & Rasengan',
    tagline: 'Hidden Leaf ninja powerhouse! Chains 5-hit Taijutsu & Shadow Clone assists into Rasengan blasts, throws Far M1 Kunai/Demon Shuriken, summons Clone Traps (▼+Up), and unleashes Sage Rasenshuriken & Kurama Bijuudama!',
    color: '#f97316',
    accentColor: '#38bdf8',
    speed: 9.6,
    dashSpeed: 37,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'martial',
    price: 700000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Rasengan Blitz',
        command: 'ULT 1 (Key C)',
        description: 'Spawns a Shadow Clone assist to form a spiraling chakra Rasengan, blitzing forward to grind the foe 3 times before detonating in an explosive shockwave!',
        damage: 160,
        badge: 'Chakra Spiral',
      },
      ult2: {
        name: 'Multi-Shadow Clone Barrage',
        command: 'ULT 2 (Key V)',
        description: 'Summons 4 flanking Shadow Clones that juggle the enemy skyward across 5 rapid shinobi strikes before Naruto crashes down with an Uzumaki Barrage heel slam!',
        damage: 180,
        badge: 'Uzumaki Barrage · 4 Clones',
      },
      ult3: {
        name: 'Sage Art: Wind Rasenshuriken',
        command: 'ULT 3 (Key B)',
        description: 'Enters Toad Sage Mode and hurls a howling 4-blade Wind Style Rasenshuriken that expands into a razor chakra dome, shredding the foe 4 times before erupting!',
        damage: 205,
        badge: 'Sage Mode · Wind Vortex',
      },
      ult4: {
        name: 'Kurama Tailed Beast Bomb',
        command: 'ULT 4 (Key N)',
        description: 'Ignites the golden Nine-Tails Chakra Cloak with 6 swaying tails and fires a colossal Bijuudama beam across the arena!',
        damage: 240,
        badge: '4th Ultimate · Kurama Cloak',
      },
    },
    moves: [
      { name: '5-Hit Shinobi Taijutsu + Rasengan', command: 'Hit (Close 1-5)', description: 'Rapid ninja chain with a Hit-3 Shadow Clone assist, Kunai slash, and heavy Rasengan finisher!', damage: 108 },
      { name: 'Far M1: Kunai & Demon Shuriken', command: 'Hit (Far > 130px, 1.2s CD)', description: 'Hurls spinning shinobi Kunai and Demon Wind Shuriken across the arena!', damage: 24 },
      { name: 'Shadow Clone Uppercut / Clone Trap', command: 'Up / ▼ + Up (5s CD)', description: 'Up launches with a clone assist boost; ▼ + Up drops an autonomous chasing Shadow Clone ambush!', damage: 28 },
      { name: 'Body Flicker (Shunshin)', command: 'Dash / Shift', description: 'High-speed ninja Shunshin dash with leaf-smoke vanish & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.6,
      power: 9.4,
      combos: 9.7,
      range: 9.2,
    },
  },
  narutorage1: {
    id: 'narutorage1',
    name: 'Naruto Rage One',
    title: 'One-Tailed Kyuubi Cloak · Feral Ninja Storm',
    tagline: 'Version-1 Demon Fox chakra cloak! Crawls on all fours whenever he walks or runs, stretches crimson chakra arms, and unleashes brutal Ninja Storm Vermilion Rasengan & Tailed Beast Rampage arts!',
    color: '#ef4444',
    accentColor: '#f97316',
    speed: 10.3,
    dashSpeed: 40,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'martial',
    price: 1200000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Vermilion Rasengan',
        command: 'ULT 1 (Key C)',
        description: 'Ninja Storm signature! Channels dark crimson-violet Nine-Tails chakra into a roaring Vermilion Rasengan, grinding the target 3 times before blasting them across the arena!',
        damage: 185,
        badge: 'Ninja Storm · Vermilion Spiral',
      },
      ult2: {
        name: 'Demon Fox Chakra Arm Slam',
        command: 'ULT 2 (Key V)',
        description: 'Stretches twin serrated crimson chakra arms to snare the opponent, violently slamming them into the floor 4 times before a crushing feral pounce crash!',
        damage: 210,
        badge: 'Chakra Arm Grapple · 5 Slams',
      },
      ult3: {
        name: 'Nine-Tails Crawling Frenzy',
        command: 'ULT 3 (Key B)',
        description: 'Drops into hyper-speed four-legged beast crawl, blitzing back and forth across the enemy with 5 razor crimson claw-tears before an explosive overhead dive!',
        damage: 235,
        badge: 'Feral Crawl Blitz · 6 Hits',
      },
      ult4: {
        name: 'Tailed Beast Rampage Roar',
        command: 'ULT 4 (Key N)',
        description: 'Erupts a towering One-Tail crimson pillar and fires a massive roaring Demon Fox chakra wave across the arena for catastrophic multi-hit devastation!',
        damage: 275,
        badge: '4th Ultimate · Demon Fox Roar',
      },
    },
    moves: [
      { name: '5-Hit Feral Claw & Chakra Arm Chain', command: 'Hit (Close 1-5)', description: 'Savage 5-hit Ninja Storm beast combo with a Hit-3 stretchy Chakra Arm yank and explosive ground-slam finisher!', damage: 118 },
      { name: 'Far M1: Chakra Arm Grapple', command: 'Hit (Far > 130px, 1.0s CD)', description: 'Launches an extendable crimson Nine-Tails chakra arm across the arena to snag and yank distant foes right into claw range!', damage: 26 },
      { name: 'Beast Pounce / Demon Fox Roar', command: 'Up / ▼ + Up (3.5s CD)', description: 'Up springs from an all-fours pounce; ▼ + Up unleashes a radial Crimson Chakra Roar shockwave!', damage: 30 },
      { name: 'Quadruped Beast Crawl & Dash', command: 'Move / Shift', description: 'Always crawls on all fours while walking or running; Shift erupts into a crimson beast lunge & hitstun breakout!', damage: 0 },
    ],
    stats: {
      speed: 10.3,
      power: 10.0,
      combos: 9.8,
      range: 9.7,
    },
  },
  narutokurama: {
    id: 'narutokurama',
    name: 'Naruto Kurama Mode',
    title: 'Nine-Tails Chakra Sovereign · 8 Evolving Ultimates',
    tagline: 'Radiant golden Nine-Tails Chakra Stickman! Evolves Kurama from 3-Tail Cloak to 3-Headed Ashura Titan across 8 devastating cinematic Ultimates.',
    color: '#facc15',
    accentColor: '#f97316',
    speed: 10.8,
    dashSpeed: 42,
    comboCount: 6,
    difficulty: 'Advanced',
    category: 'martial',
    price: 5000000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Kurama Fang Rush',
        command: 'Key C (100% Meter)',
        description: 'Stage 1->2 Link! Blasts across the arena in golden Shunshin slashes with spectral Kurama fangs clamping the target.',
        damage: 190,
        badge: 'Stage 2 · Golden Fang Blitz',
      },
      ult2: {
        name: 'Planetary Rasengan Barrage',
        command: 'Key V (100% Meter)',
        description: 'Manifests golden chakra arms and orbits an enormous Planetary Rasengan spiral while a spectral Kurama upper body crushes the arena.',
        damage: 215,
        badge: 'Stage 2 · Orbital Spiral',
      },
      ult3: {
        name: 'Tailed Beast Bomb Volley',
        command: 'Key B (100% Meter)',
        description: 'Summons Stage-3 Full Nine-Tails Kurama behind Naruto, firing 3 dense violet-black Bijuudamas and a massive core detonation.',
        damage: 240,
        badge: 'Stage 3 · 3x Bijuudama',
      },
      ult4: {
        name: 'Kurama Avatar Colossus Smash',
        command: 'Key N (100% Meter)',
        description: 'Cinematic Zoom! Full Nine-Tails Kurama Colossus leaps skyward in a darkened domain and slams twin golden fists down in earth-shattering pillars.',
        damage: 270,
        badge: 'Stage 3 · Cutscene Smash',
      },
      ult5: {
        name: 'Giant Sage Super-Rasenshuriken',
        command: 'Key M (100% Meter)',
        description: 'Cinematic Zoom! Towering Kurama gathers sage chakra into a colossal spinning Tailed Beast Rasenshuriken hurricane.',
        damage: 300,
        badge: 'Stage 3 · Sage Hurricane',
      },
      ult6: {
        name: 'Six Paths Truth-Seeking Barrage',
        command: 'Key G (100% Meter)',
        description: 'Stage 4 Awakening! Ascends with 6 black Truth-Seeking Orbs orbiting his halo while Kurama rains cosmic shock spears.',
        damage: 330,
        badge: 'Stage 4 · Truth-Seekers',
      },
      ult7: {
        name: 'Twin Bijuudama Cataclysm',
        command: 'Key H (100% Meter)',
        description: 'Cinematic Zoom! Evolving Kurama splits golden avatar power to unleash a continuous arena-wide Bijuudama Chakra Cannon.',
        damage: 370,
        badge: 'Stage 4 · Twin Cannon',
      },
      ult8: {
        name: 'Ashura Kurama: Six-Paths Ultra Big Ball',
        command: 'Key Y (100% Meter)',
        description: 'APEX EVOLUTION CUTSCENE! Three-Headed Six-Armed Ashura Kurama gathers twin apocalyptic Bijuudama Rasenshurikens and obliterates the sky.',
        damage: 450,
        badge: 'Stage 4 · Apex 8th Ult',
      },
    },
    moves: [
      { name: '6-Hit Kurama Chakra Stickman Chain', command: 'Hit (Close 1-6)', description: 'Blazing 6-hit stickman combo weaving tail sweeps, a Hit-4 Chakra Arm yank, and a Bijuudama burst finisher!', damage: 150 },
      { name: 'Far M1: Golden Chakra Arm Snatch', command: 'Hit (Far > 130px, 1.0s CD)', description: 'Extends a radiant golden Nine-Tails chakra arm across the arena to snag and yank foes straight into combo range!', damage: 30 },
      { name: 'Kurama Roar & Evolution Surge', command: 'Up / ▼ + Up (4.0s CD)', description: 'Up launches with a golden chakra uppercut; ▼ + Up unleashes Kurama Roar and evolves Kurama Avatar Stage (1 -> 4)!', damage: 36 },
      { name: '8 Evolving Cinematic Ultimates', command: 'Keys C / V / B / N / M / G / H / Y', description: 'Unmatched arsenal of 8 devastating Kurama & Six-Paths Ultimates featuring full camera-zoom evolving Kurama cutscenes!', damage: 0 },
    ],
    stats: {
      speed: 10.0,
      power: 10.0,
      combos: 10.0,
      range: 10.0,
    },
  },
  gangster: {
    id: 'gangster',
    name: 'Gangster',
    title: 'Godfather Stickman · Vans & Gang Crew',
    tagline: 'Pure articulated stickman (no SVG) in a pinstripe suit, fedora, dark shades & smoking a fat blunt! Calls in black gangster vans with sliding doors, teams up with armed stickman homies, and drops 4 Syndicate Ultimates!',
    color: '#f59e0b',
    accentColor: '#dc2626',
    speed: 9.2,
    dashSpeed: 34,
    comboCount: 5,
    difficulty: 'Medium',
    category: 'brawlers',
    price: 1800000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Black Van Drive-By',
        command: 'ULT 1 (Key C)',
        description: 'Calls in a black gangster van with its sliding door open and armed stickman homies leaning out spraying Tommy Guns before Gangster flicks his lit blunt for an explosion!',
        damage: 245,
        badge: 'Gang Van · Drive-By',
      },
      ult2: {
        name: 'Crew Jump-In Beatdown',
        command: 'ULT 2 (Key V)',
        description: 'Drops a noir spotlight and whistles in 2 stickman gang homies to team up and jump the opponent in a 4-hit Gold Cane & Brass Knuckle beatdown into a cash-vault slam!',
        damage: 265,
        badge: 'Gang Teaming · 4-Hit',
      },
      ult3: {
        name: 'Cement Shoes & Safe Drop',
        command: 'ULT 3 (Key B)',
        description: 'Homie locks the target in heavy wet concrete shoes before Gangster drops a massive syndicate steel safe straight onto their head!',
        damage: 280,
        badge: 'Concrete Lock · Safe Crush',
      },
      ult4: {
        name: 'Syndicate Van Swarm',
        command: 'ULT 4 (Key N)',
        description: 'Twin black gangster vans box the arena while 3 stickman gang homies hop out and team up in a crossfire beatdown, ending with Gangster hitting & flicking his blunt!',
        damage: 330,
        badge: 'Twin Vans · Full Crew',
      },
    },
    moves: [
      { name: '5-Hit Mobster Beatdown', command: 'Hit (Close 1-5)', description: 'Brass Knuckle Jab (19) -> Golden Cane Hook (23) -> Signet Ring Backhand (26) -> Tommy-Gun Pistol Whip (30) -> Crew-Assist Concrete-Boot Finisher (42)!', damage: 140 },
      { name: 'Far M1: Drum-Mag Tommy Gun', command: 'Hit (Far > 130px, 0.7s CD)', description: 'Puffs his blunt and whips out a drum-magazine Tommy Gun to fire a rapid 3-round tracer burst across the stage!', damage: 28 },
      { name: 'Don Cane Sky-Hook', command: 'Up', description: 'Swings a heavy golden mobster cane upward through curling blunt smoke to launch foes skyward!', damage: 36 },
      { name: 'Blunt Smoke Sidestep', command: 'Dash / Shift', description: 'Exhales a thick blunt smoke cloud and glides through flying dollar bills with hitstun breakout!', damage: 0 },
    ],
    stats: {
      speed: 9.2,
      power: 9.8,
      combos: 9.5,
      range: 9.4,
    },
  },
  aimbot: {
    id: 'aimbot',
    name: 'Aimbot',
    title: 'Auto-Face Cyber Tactician · Precision Edition',
    tagline:
      'Precision martial cyber-fighter with 750 HP and slow-loading Target-Lock Ultimates — every Hit and Uppercut automatically faces the opponent!',
    color: '#e2e8f0',
    accentColor: '#22d3ee',
    speed: 9.2,
    dashSpeed: 35,
    comboCount: 6,
    difficulty: 'Easy',
    category: 'tech',
    price: 1000000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Auto-Lock Blitz',
        command: 'ULT 1 (Key C)',
        description:
          'Cross-arena cyber beam snap directly into a 14-hit rapid laser-flurry for clean multi-hit grinding and 18% Lifesteal!',
        damage: 110,
        badge: '14 Hits · Auto-Lock · 18% Heal',
      },
      ult2: {
        name: 'Target-Lock Overdrive',
        command: 'ULT 2 (Key V)',
        description:
          'Locks onto the enemy anywhere on stage for a snappy 20-hit overdrive barrage, granting max Target-Lock stacks + 20% Lifesteal!',
        damage: 130,
        badge: '20 Hits · Max Lock · 20% Heal',
      },
      ult3: {
        name: 'Target-Lock Execution',
        command: 'ULT 3 (Key B)',
        description:
          'Pins the target inside a crimson sniper reticle for a 24-hit rapid barrage that calibrates max lock (+20% DMG / -15% Enemy DMG) and heals 25% of damage dealt!',
        damage: 155,
        badge: '24 Hits · 25% Lifesteal',
      },
      ult4: {
        name: 'Orbital Matrix Barrage',
        command: 'ULT 4 (Key N)',
        description:
          'Locks enemy inside a satellite targeting matrix for a 32-hit aerial laser-strike barrage ending in an Orbital Laser Drop!',
        damage: 190,
        badge: '32 Hits · Matrix Cutscene',
      },
    },
    moves: [
      {
        name: '6-Hit Auto-Face Combo',
        command: 'Hit (Auto-Faces Enemy)',
        description:
          'Automatically turns to face your opponent on every Hit without teleport-dashing across the stage, chaining 6 crisp precision strikes (11 -> 13 -> 15 -> 17 -> 20 -> 26)!',
        damage: 102,
      },
      {
        name: 'Auto-Face Rising Uppercut',
        command: 'Up (Grounded · 1.6s CD)',
        description:
          'Automatically faces the enemy and launches them skyward at close range (1.6s anti-spam cooldown).',
        damage: 24,
      },
      {
        name: 'Lock-On Vector Slam',
        command: 'Down + Up (2.0s CD)',
        description:
          'Auto-faces and lunges into a close-range cyber-kinetic slam with brief shockwave knockback!',
        damage: 28,
      },
      {
        name: 'Target-Lock Calibration & Lifesteal',
        command: 'Passive / Shift',
        description:
          'Hits calibrate up to 5 Target-Lock stacks (+4% DMG / -3% Enemy DMG per stack) with 15%-25% tactical Lifesteal.',
        damage: 0,
      },
    ],
    stats: {
      speed: 9.2,
      power: 7.8,
      combos: 10.0,
      range: 10.0,
    },
  },
  beachdude: {
    id: 'beachdude',
    name: 'Beach Dude',
    title: 'Summer Wind Chapter 1 · Pro Surfer',
    tagline: 'Headliner of Summer Wind Chapter 1! Rides barrel-wave swells into melee, hurls curling turquoise waves, and unleashes 4 coastal Ultimates!',
    color: '#06b6d4',
    accentColor: '#ff5e5b',
    speed: 9.8,
    dashSpeed: 37,
    comboCount: 5,
    difficulty: 'Easy',
    category: 'elemental',
    price: 150000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Hang-Ten Barrel Blitz',
        command: 'ULT 1 (Key C)',
        description: 'Carves across a roaring turquoise barrel wave for 3 hydro-slices before smashing the surfboard into a sunlit seafoam blast!',
        damage: 162,
        badge: 'Barrel Surf · 4-Hit Blitz',
      },
      ult2: {
        name: 'Tropical Cyclone Whirlpool',
        command: 'ULT 2 (Key V)',
        description: 'Summons a golden-coral coastal vortex spinning the enemy 4 times before erupting a sky-high Reef Geyser!',
        damage: 178,
        badge: 'Cyclone Vortex · Reef Geyser',
      },
      ult3: {
        name: 'Chapter 1: Endless Summer Tsunami',
        command: 'ULT 3 (Key B)',
        description: 'Calls 3 rolling beach-break geyser swells followed by a colossal sunlit Endless Summer Tsunami wall crash!',
        damage: 198,
        badge: 'Endless Summer · Tsunami',
      },
      ult4: {
        name: 'Solar Surfboard Meteor Drop',
        command: 'ULT 4 (Key N)',
        description: 'Launches skyward atop a blazing solar-gold surfboard and meteor-dives into a shimmering tropical shockwave!',
        damage: 218,
        badge: '4th Ultimate · Solar Meteor',
      },
    },
    moves: [
      { name: '5-Hit Surfboard Reef Combo', command: 'Hit (Close 1-5)', description: 'Palm Strike (15) -> Sand Kick (18) -> Surfboard Spin-Slash (22) -> Overhead Board Slam (27) -> Breaking Wave Crash (36)!', damage: 118 },
      { name: 'Far M1: Barrel Wave Crescent', command: 'Hit (Far > 130px, 1.1s CD)', description: 'Rides forward and hurls a fast curling turquoise wave crescent across the shoreline!', damage: 25 },
      { name: 'Reef Geyser Launch', command: 'Up', description: 'Swings surfboard upward in a turquoise reef geyser that launches foes skyward', damage: 29 },
      { name: 'Hang-Ten Surf Carve', command: 'Dash / Shift', description: 'Glides smoothly atop his striped surfboard with seafoam wake & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 9.7,
      power: 9.5,
      combos: 9.4,
      range: 9.6,
    },
  },
  legomanspeed: {
    id: 'legomanspeed',
    name: 'Lego Man Speed',
    title: 'LEGO Universe S2 · Scarlet Speedforce Builder',
    tagline: 'Lego Man fused with Scarlet Speedforce Flash! Blazing 5-hit Speed-Brick combos, Far M1 Volt Brick Blitz, and 4 high-voltage ABS Plastic Ultimates!',
    color: '#D01012',
    accentColor: '#F5CD2F',
    speed: 10.8,
    dashSpeed: 44,
    comboCount: 5,
    difficulty: 'Easy',
    category: 'elemental',
    price: 95000,
    isFree: false,
    ultimates: {
      ult1: {
        name: 'Volt Brick Cannon',
        command: 'ULT 1 (Key C)',
        description: 'Spins both C-claw fists in a Speedforce whirlwind and fires a multi-braided scarlet-gold Volt Brick Beam bursting with ABS bricks!',
        damage: 145,
        badge: 'Speedforce Brick Beam',
      },
      ult2: {
        name: 'Speed-Stud Mirage Blitz',
        command: 'ULT 2 (Key V)',
        description: 'Splits into 4 Mach-10 LEGO ghost mirages slashing from every angle before meteor-slamming into a studded Thunder Crater!',
        damage: 162,
        badge: '4-Mirage Thunder Slam',
      },
      ult3: {
        name: 'Speedforce Brick Tornado',
        command: 'ULT 3 (Key B)',
        description: 'Orbits the opponent at hypersonic speed inside an ABS Brick Tornado Vortex before slamming them skyward with a Mach Bolt!',
        damage: 185,
        badge: 'Brick Vortex Trap',
      },
      ult4: {
        name: 'Infinite Master-Build Punch',
        command: 'ULT 4 (Key N)',
        description: 'Charges orbital Speedforce LEGO rings across the arena and rockets forward into a screen-shaking Infinite Master-Build Punch!',
        damage: 215,
        badge: '4th Ultimate · Infinite Punch',
      },
    },
    moves: [
      { name: '5-Hit Speed-Brick Flurry', command: 'Hit (Close 1-5)', description: 'Volt Claw Jab (12) -> Speed-Stud Cross (14) -> Flash Brick Flurry (18) -> Thunder Boot Kick (24) -> Mach-10 Brick Boom Palm (32)!', damage: 100 },
      { name: 'Far M1: Speed-Brick Blitz', command: 'Hit (Far > 130px, 1.0s CD)', description: 'Hurls a lightning-charged 2x1 ABS Brick Bolt at supersonic speed across the stage!', damage: 26 },
      { name: 'Rising Speed-Bolt Uppercut', command: 'Up', description: 'Crackling Flash-LEGO uppercut launching enemies skyward in golden lightning & studs', damage: 28 },
      { name: 'Speedforce Brick Phase Dash', command: 'Dash / Shift', description: 'Ultra-fast scarlet-yellow LEGO ghost afterimage dash & hitstun breakout', damage: 0 },
    ],
    stats: {
      speed: 10.0,
      power: 9.4,
      combos: 10.0,
      range: 9.5,
    },
  },
};

export const CHARACTER_LIST: CharacterConfig[] = [
  PLAYABLE_CHARACTERS.legomanspeed,
  PLAYABLE_CHARACTERS.beachdude,
  PLAYABLE_CHARACTERS.white,
  PLAYABLE_CHARACTERS.white2,
  PLAYABLE_CHARACTERS.naruto,
  PLAYABLE_CHARACTERS.narutorage1,
  PLAYABLE_CHARACTERS.narutokurama,
  PLAYABLE_CHARACTERS.nova,
  PLAYABLE_CHARACTERS.waterboy,
  PLAYABLE_CHARACTERS.warrior,
  PLAYABLE_CHARACTERS.warrior2,
  PLAYABLE_CHARACTERS.aimbot,
  PLAYABLE_CHARACTERS.gungirl,
  PLAYABLE_CHARACTERS.monkeyking,
  PLAYABLE_CHARACTERS.monkeyking2,
  PLAYABLE_CHARACTERS.gangster,
  PLAYABLE_CHARACTERS.legoman,
  PLAYABLE_CHARACTERS.legoman2,
  PLAYABLE_CHARACTERS.legoman3,
  PLAYABLE_CHARACTERS.galaxyman,
  PLAYABLE_CHARACTERS.elemental,
  PLAYABLE_CHARACTERS.boxer,
  PLAYABLE_CHARACTERS.tentacle,
  PLAYABLE_CHARACTERS.tentacle2,
  PLAYABLE_CHARACTERS.spiderman,
  PLAYABLE_CHARACTERS.lightning,
  PLAYABLE_CHARACTERS.lightning2,
  PLAYABLE_CHARACTERS.dragon,
  PLAYABLE_CHARACTERS.dragon2,
  PLAYABLE_CHARACTERS.bubblegum,
  PLAYABLE_CHARACTERS.bubblegum2,
  PLAYABLE_CHARACTERS.titan,
  PLAYABLE_CHARACTERS.crag,
  PLAYABLE_CHARACTERS.master,
  PLAYABLE_CHARACTERS.light,
  PLAYABLE_CHARACTERS.superman,
  PLAYABLE_CHARACTERS.mech,
  PLAYABLE_CHARACTERS.mecca,
  PLAYABLE_CHARACTERS.cloner,
  PLAYABLE_CHARACTERS.qattara,
];

export const FREE_CHARACTER_IDS: CharacterId[] = [
  'white',
  'lightning',
  'dragon',
  'bubblegum',
];

const SELECTED_CHAR_KEY = 'stickman_pro_combat_selected_char';
const UNLOCKED_CHARS_KEY = 'stickman_pro_combat_unlocked_chars';

export function getUnlockedCharacters(): string[] {
  try {
    const raw = localStorage.getItem(UNLOCKED_CHARS_KEY);
    if (!raw) return [...FREE_CHARACTER_IDS];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return Array.from(new Set([...FREE_CHARACTER_IDS, ...parsed]));
    }
  } catch {}
  return [...FREE_CHARACTER_IDS];
}

export function getSavedCharacter(): CharacterId | `custom_${1 | 2 | 3 | 4}` {
  try {
    const saved = localStorage.getItem(SELECTED_CHAR_KEY);
    if (saved && /^custom_[1-4]$/.test(saved)) {
      return saved as `custom_${1 | 2 | 3 | 4}`;
    }
    const unlocked = getUnlockedCharacters();
    if (saved && saved in PLAYABLE_CHARACTERS && unlocked.includes(saved)) {
      return saved as CharacterId;
    }
  } catch {}
  return 'white';
}

export function saveSelectedCharacter(charId: string): void {
  try {
    localStorage.setItem(SELECTED_CHAR_KEY, charId);
  } catch {}
}

export function unlockCharacter(charId: string): string[] {
  try {
    const current = getUnlockedCharacters();
    if (!current.includes(charId)) {
      const updated = [...current, charId];
      localStorage.setItem(UNLOCKED_CHARS_KEY, JSON.stringify(updated));
      return updated;
    }
    return current;
  } catch {
    return [...FREE_CHARACTER_IDS];
  }
}

export function resetUnlockedCharacters(): string[] {
  try {
    localStorage.setItem(UNLOCKED_CHARS_KEY, JSON.stringify(FREE_CHARACTER_IDS));
    localStorage.setItem(SELECTED_CHAR_KEY, 'white');
  } catch {}
  return [...FREE_CHARACTER_IDS];
}

export const MAX_TRAINING_TRIALS = 2;
const TRAINING_TRIALS_KEY = 'stickman_pro_combat_training_trials_v1';

export function getTrainingTrialsUsed(): Record<string, number> {
  try {
    const raw = localStorage.getItem(TRAINING_TRIALS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const cleaned: Record<string, number> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          cleaned[k] = Math.min(MAX_TRAINING_TRIALS, Math.floor(v));
        }
      }
      return cleaned;
    }
  } catch {}
  return {};
}

export function getTrainingTrialsUsedCount(
  charId: string,
  usedMap?: Record<string, number>
): number {
  const map = usedMap ?? getTrainingTrialsUsed();
  const count = map[charId];
  if (typeof count !== 'number' || !Number.isFinite(count) || count <= 0) return 0;
  return Math.min(MAX_TRAINING_TRIALS, Math.floor(count));
}

export function getRemainingTrainingTrials(
  charId: string,
  usedMap?: Record<string, number>
): number {
  return Math.max(0, MAX_TRAINING_TRIALS - getTrainingTrialsUsedCount(charId, usedMap));
}

export function canTryCharacterInTraining(
  charId: string,
  unlockedIds?: string[],
  usedMap?: Record<string, number>
): boolean {
  const unlocked = unlockedIds ?? getUnlockedCharacters();
  const cfg = PLAYABLE_CHARACTERS[charId as CharacterId];
  if (cfg?.isFree || unlocked.includes(charId)) return true;
  return getRemainingTrainingTrials(charId, usedMap) > 0;
}

export function consumeTrainingTrial(
  charId: string,
  usedMap?: Record<string, number>
): { allowed: boolean; remaining: number; usedMap: Record<string, number> } {
  const current = { ...(usedMap ?? getTrainingTrialsUsed()) };
  const used = getTrainingTrialsUsedCount(charId, current);
  if (used >= MAX_TRAINING_TRIALS) {
    return { allowed: false, remaining: 0, usedMap: current };
  }
  const nextUsed = used + 1;
  current[charId] = nextUsed;
  try {
    localStorage.setItem(TRAINING_TRIALS_KEY, JSON.stringify(current));
  } catch {}
  return {
    allowed: true,
    remaining: Math.max(0, MAX_TRAINING_TRIALS - nextUsed),
    usedMap: current,
  };
}

export function resetTrainingTrials(): Record<string, number> {
  try {
    localStorage.removeItem(TRAINING_TRIALS_KEY);
  } catch {}
  return {};
}

export const STICKMAN_GROUND_HIP_OFFSET = 72;

export const FULL_BODY_CHARACTER_IDS: ReadonlySet<string> = new Set([
  'tentacle',
  'tentacle2',
  'legoman',
  'legoman2',
  'legoman3',
  'legomanspeed',
  'gangster',
  'galaxyman',
  'elemental',
  'nova',
  'waterboy',
  'beachdude',
  'naruto',
  'narutorage1',
  'narutokurama',
  'dragon2',
  'monkeyking2',
]);

export function isFullBodyGroundedCharacter(characterId: string): boolean {
  return FULL_BODY_CHARACTER_IDS.has(characterId);
}

export function getStickmanGroundHipOffset(characterId: string, scale = 1): number {
  if (isFullBodyGroundedCharacter(characterId)) {
    return 0;
  }
  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
  return STICKMAN_GROUND_HIP_OFFSET * safeScale;
}
